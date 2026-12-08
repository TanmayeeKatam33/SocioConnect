import { useEffect, useRef, useState } from "react";
import * as faceapi from "@vladmandic/face-api";
import {
  Camera,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  Upload,
  AlertCircle,
} from "lucide-react";
import verificationService from "../../services/verificationService";
import { resolveMediaUrl } from "../../utils/media";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const LIVE_FRAME_COUNT = 12;
const FRAMES_PER_CHALLENGE_STEP = 4;
const CAPTURE_INTERVAL_MS = 450;

let modelsLoadedPromise = null;

function ensureModelsLoaded() {
  if (!modelsLoadedPromise) {
    modelsLoadedPromise = faceapi.nets.ssdMobilenetv1
      .loadFromUri(`${import.meta.env.BASE_URL}models`)
      .catch((err) => {
        modelsLoadedPromise = null;
        throw err;
      });
  }
  return modelsLoadedPromise;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function posePrompt(pose) {
  if (pose === "HEAD_LEFT") return "Turn your head to the LEFT and hold.";
  if (pose === "HEAD_RIGHT") return "Turn your head to the RIGHT and hold.";
  if (pose === "HEAD_CENTER") return "Look straight ahead at the camera.";
  return "Follow the head-turn prompt.";
}

export default function FaceVerificationStep({
  onVerified,
  onResetVerification,
  disabled = false,
}) {
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [modelsReady, setModelsReady] = useState(false);
  const [modelsError, setModelsError] = useState("");

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [session, setSession] = useState(null);

  const [consentGiven, setConsentGiven] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraStatus, setCameraStatus] = useState("");
  const [livenessProgress, setLivenessProgress] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifiedResult, setVerifiedResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    ensureModelsLoaded()
      .then(() => {
        if (active) setModelsReady(true);
      })
      .catch((err) => {
        console.error("Face model load error:", err);
        if (active) {
          setModelsError(
            "Unable to load face verification models. Please refresh the page."
          );
        }
      });

    return () => {
      active = false;
      stopCamera();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl && photoPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
    };
  }, [photoPreviewUrl]);

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  async function handlePhotoSelected(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    stopCamera();
    setError("");
    setVerifiedResult(null);
    setSession(null);
    onResetVerification?.();

    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setError("Please upload a valid JPG, JPEG, or PNG image.");
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError("Profile photo must be 5 MB or smaller.");
      return;
    }

    try {
      setUploadingPhoto(true);
      await ensureModelsLoaded();

      const objectUrl = URL.createObjectURL(file);
      const img = await faceapi.fetchImage(objectUrl);
      const detections = await faceapi.detectAllFaces(
        img,
        new faceapi.SsdMobilenetv1Options({ minConfidence: 0.55 })
      );

      if (!detections || detections.length === 0) {
        URL.revokeObjectURL(objectUrl);
        setError(
          "No clear human face was detected in your uploaded photo. Please choose a well-lit front-facing photo."
        );
        return;
      }

      if (detections.length > 1) {
        URL.revokeObjectURL(objectUrl);
        setError(
          "Multiple faces were detected in the uploaded photo. Please upload a solo profile photo."
        );
        return;
      }

      const started = await verificationService.uploadProfilePhoto(file);

      if (photoPreviewUrl && photoPreviewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(photoPreviewUrl);
      }
      setPhotoFile(file);
      setPhotoPreviewUrl(objectUrl);
      setSession(started);
      setCameraStatus("");
      setLivenessProgress("");
    } catch (err) {
      console.error("Photo validation/upload error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to process profile photo. Please try another image."
      );
    } finally {
      setUploadingPhoto(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function startLiveVerification() {
    if (!session) {
      setError("Please upload a valid profile photo first.");
      return;
    }
    if (!consentGiven) {
      setError("Please provide consent for facial verification before starting the camera.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access is not supported in this browser.");
      return;
    }

    stopCamera();
    setError("");
    setVerifiedResult(null);
    setCameraStatus("Requesting camera access...");
    setLivenessProgress("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setCameraStatus("Camera active. Follow the head-turn prompts...");

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
          captureOrderedFrames();
        }
      }, 150);
    } catch (err) {
      console.error("Camera error:", err);
      setCameraActive(false);
      setCameraStatus("");
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        setError(
          "Camera permission was denied. Please allow camera access in your browser settings and click Retry."
        );
      } else {
        setError(
          "Unable to access your webcam. Connect a camera or check browser permissions."
        );
      }
    }
  }

  async function waitForVideoReady() {
    for (let i = 0; i < 60; i++) {
      if (
        videoRef.current &&
        videoRef.current.readyState >= 2 &&
        videoRef.current.videoWidth > 0
      ) {
        return;
      }
      await sleep(50);
    }
  }

  function captureFrameBlob() {
    return new Promise((resolve) => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        resolve(null);
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(resolve, "image/jpeg", 0.85);
    });
  }

  async function captureOrderedFrames() {
    const steps = String(session?.livenessChallenge || "")
      .split(",")
      .map((step) => step.trim())
      .filter(Boolean);

    if (steps.length !== 3) {
      stopCamera();
      setError("Invalid server challenge. Please upload your photo again.");
      return;
    }

    setVerifying(true);
    setCameraStatus("Capturing ordered live frames...");
    const liveFrames = [];

    try {
      for (let i = 0; i < LIVE_FRAME_COUNT; i++) {
        const stepIndex = Math.min(
          Math.floor(i / FRAMES_PER_CHALLENGE_STEP),
          steps.length - 1
        );
        setLivenessProgress(posePrompt(steps[stepIndex]));
        await waitForVideoReady();

        const blob = await captureFrameBlob();
        if (!blob) {
          throw new Error("Unable to capture a camera frame. Please retry.");
        }
        liveFrames.push(blob);
        await sleep(CAPTURE_INTERVAL_MS);
      }

      stopCamera();
      setCameraStatus("Submitting live frames to server...");

      const result = await verificationService.completeVerification({
        sessionToken: session.sessionToken,
        consentGiven,
        liveFrames,
      });

      setVerifiedResult(result);
      setCameraStatus(
        result.verified
          ? "Server face verification complete!"
          : "Verification submitted (pending server check)."
      );
      onVerified?.(result);
    } catch (err) {
      console.error("Live verification error:", err);
      stopCamera();
      setError(
        err.response?.data?.message ||
          err.message ||
          "Face verification failed. Please retry."
      );
    } finally {
      setVerifying(false);
      setLivenessProgress("");
    }
  }

  return (
    <div className="space-y-5">
      {modelsError && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {modelsError}
        </div>
      )}

      {/* Purpose & privacy notice */}
      <div className="rounded-2xl border border-[#DCE8FC] bg-[#F4F8FF] p-4 text-xs leading-6 text-slate-600">
        <div className="mb-1 flex items-center gap-2 font-bold text-[#1D4ED8]">
          <ShieldCheck size={16} />
          Why photo & live face verification is required
        </div>
        <p>
          To prevent fake profiles and keep real-world meetups trustworthy, every new member must upload a real photo and verify it with a live camera check.{" "}
          <strong>Privacy policy:</strong> Your live frames are analyzed in real time and discarded immediately—raw facial embeddings are never stored or exposed publicly.
        </p>
      </div>

      {/* Step 1: Mandatory Photo Upload */}
      <div className="rounded-2xl border border-[#DCE8FC] bg-white p-4">
        <div className="flex flex-col items-center gap-4 sm:flex-row">
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-[#BFD5FF] bg-[#F8FAFF]">
            {photoPreviewUrl || session?.photoUrl ? (
              <img
                src={photoPreviewUrl || resolveMediaUrl(session?.photoUrl)}
                alt="Profile preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <Upload size={26} className="text-[#60A5FA]" />
            )}
          </div>

          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="text-sm font-bold text-slate-800">
              1. Upload profile photo <span className="text-red-500">*</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              JPG, JPEG, or PNG up to 5 MB. Must show one clear front-facing face.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={handlePhotoSelected}
              disabled={disabled || uploadingPhoto || verifying}
              className="sr-only"
              id="reg-profile-photo"
            />

            <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
              <label
                htmlFor="reg-profile-photo"
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  photoFile
                    ? "border-[#CFE0FF] bg-white text-[#2563EB] hover:bg-[#F2F7FF]"
                    : "border-[#2563EB] bg-[#2563EB] text-white hover:bg-[#1D4ED8]"
                }`}
              >
                {uploadingPhoto ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" />
                    Checking face...
                  </>
                ) : photoFile ? (
                  <>
                    <RefreshCw size={14} />
                    Replace photo
                  </>
                ) : (
                  <>
                    <Upload size={14} />
                    Choose photo
                  </>
                )}
              </label>

              {session && (
                <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 size={14} />
                  Face detected
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Step 2: Explicit Biometric Consent */}
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#DCE8FC] bg-white p-4 text-xs leading-5 text-slate-600">
        <input
          type="checkbox"
          checked={consentGiven}
          onChange={(e) => {
            setConsentGiven(e.target.checked);
            setError("");
          }}
          disabled={disabled || verifying || Boolean(verifiedResult)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
        />
        <span>
          <strong>Biometric verification consent:</strong> I explicitly consent to SocioConnect temporarily comparing my live camera frames against my uploaded profile photo and checking a randomized head-turn challenge to confirm my identity.
        </span>
      </label>

      {/* Step 3: Live Camera Verification */}
      <div className="rounded-2xl border border-[#DCE8FC] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-bold text-slate-800">
              2. Live camera & head-turn verification <span className="text-red-500">*</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {session
                ? session.instruction
                : "Upload a profile photo first to unlock live camera verification."}
            </p>
          </div>

          {!verifiedResult && (
            <button
              type="button"
              onClick={startLiveVerification}
              disabled={disabled || !modelsReady || !session || !consentGiven || cameraActive || verifying}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Camera size={15} />
              {cameraActive ? "Camera Active" : "Start Live Check"}
            </button>
          )}
        </div>

        {cameraActive && (
          <div className="mt-4 space-y-3">
            <div className="relative overflow-hidden rounded-2xl border border-[#DCE8FC] bg-slate-900">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="mx-auto max-h-64 w-full -scale-x-100 object-cover"
              />
            </div>
            <p className="text-center text-xs font-semibold text-[#2563EB]">
              {livenessProgress || cameraStatus}
            </p>
          </div>
        )}

        {verifying && (
          <div className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-[#2563EB]">
            <RefreshCw size={14} className="animate-spin" />
            Finalizing face verification...
          </div>
        )}

        {verifiedResult && verifiedResult.verified && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>
              Server face verification passed! You can now continue.
            </span>
          </div>
        )}

        {verifiedResult && !verifiedResult.verified && verifiedResult.pendingServerVerification && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>
              {verifiedResult.message ||
                "Photo and live frames submitted. Trusted server-side face verification is pending configuration, so your profile remains face-unverified until server verification is enabled."}
            </span>
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
