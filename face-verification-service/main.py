import cv2
import hmac
import logging
import os
import numpy as np
from fastapi import Depends, FastAPI, File, Form, Header, UploadFile, HTTPException
from io import BytesIO
from PIL import Image

import antispoof
import liveness

app = FastAPI(title="SocioConnect Face Verification")
logger = logging.getLogger(__name__)

DETECTOR_PATH = "models/face_detection_yunet_2023mar.onnx"
RECOGNIZER_PATH = "models/face_recognition_sface_2021dec.onnx"

MIN_LIVE_FRAMES = 6
MAX_LIVE_FRAMES = 12
MAX_IMAGE_BYTES = 5 * 1024 * 1024
MAX_FRAME_BYTES = 5 * 1024 * 1024
MAX_TOTAL_FRAME_BYTES = 8 * 1024 * 1024
FACE_MATCH_THRESHOLD = 0.363
FACE_SERVICE_API_KEY = os.environ.get("FACE_SERVICE_API_KEY", "").strip()
INTERNAL_TOKEN_HEADER = "X-Face-Service-Token"

detector = cv2.FaceDetectorYN_create(
    DETECTOR_PATH, "", (320, 320)
)

recognizer = cv2.FaceRecognizerSF_create(
    RECOGNIZER_PATH, ""
)

try:
    ANTISPOOF_SESSION = antispoof.load_antispoof_session(antispoof.ANTISPOOF_MODEL_PATH)
except Exception as exc:
    ANTISPOOF_SESSION = None
    logger.error("Anti-spoof model unavailable; anti_spoof_passed will fail closed: %s", exc)


async def read_limited(upload: UploadFile, limit: int, label: str) -> bytes:
    data = await upload.read(limit + 1)
    if len(data) > limit:
        raise HTTPException(status_code=413, detail=f"{label} is too large")
    if not data:
        raise HTTPException(status_code=400, detail=f"{label} is required")
    return data


def load_image(data: bytes):
    try:
        image = Image.open(BytesIO(data)).convert("RGB")
        return cv2.cvtColor(np.array(image), cv2.COLOR_RGB2BGR)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file")


def detect_single_face(image, label):
    height, width = image.shape[:2]

    detector.setInputSize((width, height))
    detector.setScoreThreshold(0.6)
    detector.setNMSThreshold(0.3)

    _, faces = detector.detect(image)

    count = 0 if faces is None else len(faces)

    if count == 0:
        raise HTTPException(
            status_code=400,
            detail=f"No face detected in {label}. Try a clearer, front-facing photo."
        )

    if count > 1:
        raise HTTPException(
            status_code=400,
            detail=f"Multiple faces detected in {label}. Use a photo with one person."
        )

    return faces[0]


def get_face_feature(image, label, face=None):
    if face is None:
        face = detect_single_face(image, label)

    aligned = recognizer.alignCrop(image, face)
    return recognizer.feature(aligned)


@app.get("/health")
def health():
    return {"status": "running", "face_matching": "available"}


def require_face_service_auth(
    x_face_service_token: str | None = Header(default=None, alias=INTERNAL_TOKEN_HEADER)
):
    if not FACE_SERVICE_API_KEY:
        raise HTTPException(status_code=503, detail="Face service authentication is not configured")
    if not x_face_service_token or not hmac.compare_digest(x_face_service_token, FACE_SERVICE_API_KEY):
        raise HTTPException(status_code=401, detail="Unauthorized")


@app.post("/match", dependencies=[Depends(require_face_service_auth)])
async def match_faces(
    reference_photo: UploadFile = File(...),
    live_frames: list[UploadFile] = File(...),
    challenge: str = Form(...)
):
    if live_frames is None or len(live_frames) < MIN_LIVE_FRAMES or len(live_frames) > MAX_LIVE_FRAMES:
        raise HTTPException(status_code=400, detail="Between 6 and 12 ordered live frames are required")

    reference_bytes = await read_limited(reference_photo, MAX_IMAGE_BYTES, "reference photo")
    reference = load_image(reference_bytes)
    reference_feature = get_face_feature(reference, "registration photo")

    frame_scores = []
    anti_spoof_results = []
    frame_metrics = []
    total_frame_bytes = 0

    for index, upload in enumerate(live_frames):
        frame_bytes = await read_limited(upload, MAX_FRAME_BYTES, f"live frame {index + 1}")
        total_frame_bytes += len(frame_bytes)
        if total_frame_bytes > MAX_TOTAL_FRAME_BYTES:
            raise HTTPException(status_code=413, detail="Live verification frames are too large")

        frame_image = load_image(frame_bytes)
        frame_face = detect_single_face(frame_image, f"live frame {index + 1}")
        frame_feature = get_face_feature(frame_image, f"live frame {index + 1}", frame_face)
        anti_spoof_results.append(
            antispoof.evaluate_anti_spoof(ANTISPOOF_SESSION, frame_image, frame_face)
        )
        frame_metrics.append(liveness.face_metrics(frame_face))

        frame_scores.append(float(
            recognizer.match(
                reference_feature,
                frame_feature,
                cv2.FaceRecognizerSF_FR_COSINE
            )
        ))

    challenge_passed = liveness.validate_head_turn_challenge(frame_metrics, challenge)
    anti_spoof_passed = all(result.get("passed") is True for result in anti_spoof_results)
    face_matched = all(score >= FACE_MATCH_THRESHOLD for score in frame_scores)
    similarity_score = round(min(frame_scores), 4) if frame_scores else 0.0
    liveness_passed = challenge_passed and anti_spoof_passed

    return {
        "face_matched": face_matched,
        "similarity_score": similarity_score,
        "liveness_passed": liveness_passed,
        "challenge_passed": challenge_passed,
        "anti_spoof_passed": anti_spoof_passed,
        "frames_received": len(live_frames),
        "frames_analyzed": len(frame_scores),
        "message": "Ordered head-turn liveness completed. Passive anti-spoof is not proof against all replay attacks."
    }
