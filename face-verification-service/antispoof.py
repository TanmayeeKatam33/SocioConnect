import math
import os
from pathlib import Path

import numpy as np


ANTISPOOF_MODEL_PATH = "models/face_antispoof.onnx"
ANTISPOOF_THRESHOLD_ENV = "FACE_ANTISPOOF_THRESHOLD"
DEFAULT_ANTISPOOF_THRESHOLD = 0.0
FACE_CROP_EXPANSION = 1.5
MODEL_INPUT_SIZE = 128


def anti_spoof_threshold():
    raw = os.getenv(ANTISPOOF_THRESHOLD_ENV)
    if raw is None or raw.strip() == "":
        return DEFAULT_ANTISPOOF_THRESHOLD
    try:
        value = float(raw)
    except ValueError:
        return math.inf
    return value if math.isfinite(value) else math.inf


def face_crop_bounds(image_shape, face, expansion=FACE_CROP_EXPANSION):
    height, width = int(image_shape[0]), int(image_shape[1])
    values = list(face[:4])
    if len(values) != 4:
        raise ValueError("face bounding box must contain x, y, width, height")

    x, y, face_width, face_height = (int(float(v)) for v in values)
    if face_width <= 0 or face_height <= 0:
        raise ValueError("face bounding box must have positive width and height")

    center_x = x + face_width // 2
    center_y = y + face_height // 2
    size = int(max(face_width, face_height) * expansion)
    if size <= 0:
        raise ValueError("face crop size must be positive")

    x1 = center_x - size // 2
    y1 = center_y - size // 2
    x2 = x1 + size
    y2 = y1 + size

    top = max(0, -y1)
    left = max(0, -x1)
    bottom = max(0, y2 - height)
    right = max(0, x2 - width)

    crop_x1 = max(0, x1)
    crop_y1 = max(0, y1)
    crop_x2 = min(width, x2)
    crop_y2 = min(height, y2)
    if crop_x2 <= crop_x1 or crop_y2 <= crop_y1:
        raise ValueError("face crop does not intersect the image")

    return {
        "x1": x1,
        "y1": y1,
        "x2": x2,
        "y2": y2,
        "top": top,
        "bottom": bottom,
        "left": left,
        "right": right,
        "crop_box": (crop_x1, crop_y1, crop_x2, crop_y2),
        "size": size,
    }


def preprocess_face(image, face, model_img_size=MODEL_INPUT_SIZE):
    if image is None or not hasattr(image, "shape") or len(image.shape) != 3 or image.shape[2] != 3:
        raise ValueError("image must be a 3-channel BGR array")

    bounds = face_crop_bounds(image.shape, face)

    import cv2

    crop_x1, crop_y1, crop_x2, crop_y2 = bounds["crop_box"]
    region = image[crop_y1:crop_y2, crop_x1:crop_x2]
    padded = cv2.copyMakeBorder(
        region,
        bounds["top"],
        bounds["bottom"],
        bounds["left"],
        bounds["right"],
        cv2.BORDER_REFLECT_101,
    )

    crop_y_start = bounds["y1"] - crop_y1 + bounds["top"]
    crop_y_end = bounds["y2"] - crop_y1 + bounds["top"]
    crop_x_start = bounds["x1"] - crop_x1 + bounds["left"]
    crop_x_end = bounds["x2"] - crop_x1 + bounds["left"]
    crop = padded[crop_y_start:crop_y_end, crop_x_start:crop_x_end]

    if crop.shape[0] != bounds["size"] or crop.shape[1] != bounds["size"]:
        raise ValueError("face crop size mismatch")

    old_size = crop.shape[0]
    interpolation = cv2.INTER_LANCZOS4 if model_img_size > old_size else cv2.INTER_AREA
    crop = cv2.resize(crop, (model_img_size, model_img_size), interpolation=interpolation)
    crop = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)

    tensor = crop.astype(np.float32) / np.float32(255.0)
    tensor = tensor.transpose(2, 0, 1)
    tensor = np.expand_dims(tensor, axis=0)
    return np.ascontiguousarray(tensor, dtype=np.float32)


def load_antispoof_session(model_path=ANTISPOOF_MODEL_PATH):
    path = Path(model_path)
    if not path.is_file():
        raise FileNotFoundError(f"Anti-spoof model not found: {path}")

    import onnxruntime as ort

    session_options = ort.SessionOptions()
    session_options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    session_options.execution_mode = ort.ExecutionMode.ORT_SEQUENTIAL

    return ort.InferenceSession(
        str(path),
        sess_options=session_options,
        providers=["CPUExecutionProvider"],
    )


def interpret_anti_spoof_output(logits, threshold=None):
    if threshold is None:
        threshold = anti_spoof_threshold()

    values = np.asarray(logits, dtype=np.float32).reshape(-1)
    if values.size != 2:
        raise ValueError("anti-spoof model must return exactly two logits")

    real_logit = float(values[0])
    spoof_logit = float(values[1])
    if not math.isfinite(real_logit) or not math.isfinite(spoof_logit):
        raise ValueError("anti-spoof model returned non-finite logits")

    score = real_logit - spoof_logit
    return {
        "passed": bool(score >= threshold),
        "score": score,
        "real_logit": real_logit,
        "spoof_logit": spoof_logit,
    }


def run_anti_spoof(session, image, face, threshold=None):
    tensor = preprocess_face(image, face)
    input_name = session.get_inputs()[0].name
    output_name = session.get_outputs()[0].name
    outputs = session.run([output_name], {input_name: tensor})[0]
    logits = outputs[0] if outputs.ndim == 2 and outputs.shape[0] == 1 else outputs
    return interpret_anti_spoof_output(logits, threshold)


def evaluate_anti_spoof(session, image, face, threshold=None):
    if session is None:
        return {"passed": False, "score": None, "error": "anti_spoof_unavailable"}

    try:
        result = run_anti_spoof(session, image, face, threshold)
        return {"passed": result["passed"], "score": result["score"], "error": None}
    except Exception as exc:
        return {"passed": False, "score": None, "error": type(exc).__name__}
