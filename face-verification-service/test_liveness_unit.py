import math
import os
import unittest
from unittest.mock import patch

import liveness


def metrics_for_offsets(offsets):
    return [{"nose_offset": offset} for offset in offsets]


class HeadTurnChallengeTests(unittest.TestCase):
    def test_parse_accepts_only_full_left_right_center_permutation(self):
        self.assertEqual(
            ["HEAD_LEFT", "HEAD_RIGHT", "HEAD_CENTER"],
            liveness.parse_head_turn_challenge("HEAD_LEFT,HEAD_RIGHT,HEAD_CENTER"),
        )
        self.assertIsNone(liveness.parse_head_turn_challenge("BLINK"))
        self.assertIsNone(liveness.parse_head_turn_challenge("HEAD_LEFT,HEAD_LEFT,HEAD_CENTER"))
        self.assertIsNone(liveness.parse_head_turn_challenge("HEAD_LEFT,HEAD_CENTER"))

    def test_validate_accepts_ordered_head_turn_offsets(self):
        offsets = [0.12] * 4 + [-0.12] * 4 + [0.0] * 4
        self.assertTrue(
            liveness.validate_head_turn_challenge(
                metrics_for_offsets(offsets),
                "HEAD_LEFT,HEAD_RIGHT,HEAD_CENTER",
            )
        )

    def test_validate_rejects_wrong_pose_order(self):
        offsets = [0.12] * 4 + [-0.12] * 4 + [0.0] * 4
        self.assertFalse(
            liveness.validate_head_turn_challenge(
                metrics_for_offsets(offsets),
                "HEAD_RIGHT,HEAD_LEFT,HEAD_CENTER",
            )
        )

    def test_validate_rejects_static_face(self):
        offsets = [0.0] * 12
        self.assertFalse(
            liveness.validate_head_turn_challenge(
                metrics_for_offsets(offsets),
                "HEAD_LEFT,HEAD_RIGHT,HEAD_CENTER",
            )
        )

    def test_validate_rejects_invalid_frame_count_and_nonfinite_offsets(self):
        self.assertFalse(
            liveness.validate_head_turn_challenge(
                metrics_for_offsets([0.0] * 5),
                "HEAD_LEFT,HEAD_RIGHT,HEAD_CENTER",
            )
        )
        bad = metrics_for_offsets([0.12] * 4 + [-0.12] * 4 + [math.nan] * 4)
        self.assertFalse(
            liveness.validate_head_turn_challenge(
                bad,
                "HEAD_LEFT,HEAD_RIGHT,HEAD_CENTER",
            )
        )

    def test_validate_fails_closed_on_invalid_threshold_env(self):
        offsets = [0.12] * 4 + [-0.12] * 4 + [0.0] * 4
        with patch.dict(os.environ, {"FACE_LIVENESS_TURN_THRESHOLD": "not-a-number"}):
            self.assertFalse(
                liveness.validate_head_turn_challenge(
                    metrics_for_offsets(offsets),
                    "HEAD_LEFT,HEAD_RIGHT,HEAD_CENTER",
                )
            )


if __name__ == "__main__":
    unittest.main()
