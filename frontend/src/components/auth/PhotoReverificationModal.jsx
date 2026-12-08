import { useState } from "react";
import { ShieldAlert, X } from "lucide-react";
import FaceVerificationStep from "./FaceVerificationStep";
import userService from "../../services/userService";

export default function PhotoReverificationModal({
  faceVerified = false,
  onUpdated,
  onClose,
}) {
  const [verificationResult, setVerificationResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const hasSubmission = Boolean(
    verificationResult?.sessionToken &&
      (verificationResult?.verified || verificationResult?.pendingServerVerification)
  );

  async function handleSavePhoto() {
    if (!hasSubmission || submitting) return;
    try {
      setSubmitting(true);
      setError("");
      const updatedUser = await userService.uploadMyPhoto({
        verificationSessionToken: verificationResult.sessionToken,
      });
      await onUpdated?.(updatedUser);
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update your profile photo. Please complete verification and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Update profile photo with face verification"
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#dbe6fb] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Update Profile Photo
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Upload your new photo and complete the live verification step.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        {faceVerified && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-900">
            <ShieldAlert size={16} className="mt-0.5 shrink-0 text-amber-700" />
            <span>
              <strong>Re-verification notice:</strong> Replacing your profile photo invalidates your previous face verification until your new photo passes server verification.
            </span>
          </div>
        )}

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="mt-4">
          <FaceVerificationStep
            disabled={submitting}
            onVerified={(result) => {
              setVerificationResult(result);
              setError("");
            }}
            onResetVerification={() => setVerificationResult(null)}
          />
        </div>

        <div className="mt-5 flex gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSavePhoto}
            disabled={submitting || !hasSubmission}
            className="flex-1 rounded-xl bg-[#2563eb] py-2.5 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Updating photo..." : "Save Profile Photo"}
          </button>
        </div>
      </div>
    </div>
  );
}
