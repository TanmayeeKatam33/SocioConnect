import math
import os
import statistics


POSES = {"HEAD_LEFT", "HEAD_RIGHT", "HEAD_CENTER"}
CENTER_THRESHOLD_ENV = "FACE_LIVENESS_CENTER_THRESHOLD"
TURN_THRESHOLD_ENV = "FACE_LIVENESS_TURN_THRESHOLD"
MIN_RANGE_ENV = "FACE_LIVENESS_MIN_RANGE"
DEFAULT_CENTER_THRESHOLD = 0.035
DEFAULT_TURN_THRESHOLD = 0.06
DEFAULT_MIN_RANGE = 0.10
MIN_SEGMENT_MATCH_RATIO = 0.6


def _env_threshold(name, default):
    raw = os.getenv(name)
    if raw is None or raw.strip() == "":
        return default
    try:
        value = float(raw)
    except ValueError:
        return None
    return value if math.isfinite(value) else None


def parse_head_turn_challenge(challenge):
    if not isinstance(challenge, str):
        return None
    parts = [part.strip() for part in challenge.split(",")]
    parts = [part for part in parts if part]
    if len(parts) != 3 or len(set(parts)) != 3:
        return None
    if any(part not in POSES for part in parts):
        return None
    if "HEAD_LEFT" not in parts or "HEAD_RIGHT" not in parts:
        return None
    return parts


def face_metrics(face):
    try:
        eye1_x = float(face[4])
        eye1_y = float(face[5])
        eye2_x = float(face[6])
        eye2_y = float(face[7])
        nose_x = float(face[8])
    except (TypeError, ValueError, IndexError):
        return None

    eye_distance = math.hypot(eye2_x - eye1_x, eye2_y - eye1_y)
    if not math.isfinite(eye_distance) or eye_distance <= 0:
        return None

    eye_mid_x = (eye1_x + eye2_x) / 2.0
    offset = (nose_x - eye_mid_x) / eye_distance
    if not math.isfinite(offset):
        return None
    return {"nose_offset": offset}


def _classify_offset(offset, center_threshold, turn_threshold):
    if offset >= turn_threshold:
        return "HEAD_LEFT"
    if offset <= -turn_threshold:
        return "HEAD_RIGHT"
    if abs(offset) <= center_threshold:
        return "HEAD_CENTER"
    return "UNKNOWN"


def _segment_indices(total, segment_count):
    segments = [[] for _ in range(segment_count)]
    for index in range(total):
        segment_index = min(index * segment_count // total, segment_count - 1)
        segments[segment_index].append(index)
    return segments


def validate_head_turn_challenge(metrics, challenge):
    steps = parse_head_turn_challenge(challenge)
    if steps is None or not isinstance(metrics, (list, tuple)):
        return False
    if len(metrics) < 6 or len(metrics) > 12:
        return False

    center_threshold = _env_threshold(CENTER_THRESHOLD_ENV, DEFAULT_CENTER_THRESHOLD)
    turn_threshold = _env_threshold(TURN_THRESHOLD_ENV, DEFAULT_TURN_THRESHOLD)
    min_range = _env_threshold(MIN_RANGE_ENV, DEFAULT_MIN_RANGE)
    if center_threshold is None or turn_threshold is None or min_range is None:
        return False
    if turn_threshold <= center_threshold or min_range <= 0:
        return False

    offsets = []
    for metric in metrics:
        offset = metric.get("nose_offset") if isinstance(metric, dict) else None
        if offset is None:
            return False
        try:
            offset = float(offset)
        except (TypeError, ValueError):
            return False
        if not math.isfinite(offset):
            return False
        offsets.append(offset)

    if max(offsets) - min(offsets) < min_range:
        return False

    classes = [
        _classify_offset(offset, center_threshold, turn_threshold)
        for offset in offsets
    ]
    segments = _segment_indices(len(offsets), len(steps))

    for step, segment in zip(steps, segments):
        segment_classes = [classes[index] for index in segment]
        required_matches = sum(1 for pose in segment_classes if pose == step)
        required_count = math.ceil(len(segment) * MIN_SEGMENT_MATCH_RATIO)
        if required_matches < required_count:
            return False

        segment_offsets = [offsets[index] for index in segment]
        median_offset = statistics.median(segment_offsets)
        if step == "HEAD_LEFT" and median_offset < turn_threshold:
            return False
        if step == "HEAD_RIGHT" and median_offset > -turn_threshold:
            return False
        if step == "HEAD_CENTER" and abs(median_offset) > center_threshold:
            return False

    return True
