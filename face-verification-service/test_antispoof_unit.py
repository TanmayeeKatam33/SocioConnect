import math
import os
import unittest

import numpy as np

import antispoof


class AntiSpoofPureTests(unittest.TestCase):
    def test_face_crop_bounds_centered_face_has_no_padding(self):
        bounds = antispoof.face_crop_bounds((100, 100), [40, 40, 20, 20])
        self.assertEqual(bounds["size"], 30)
        self.assertEqual((bounds["x1"], bounds["y1"], bounds["x2"], bounds["y2"]), (35, 35, 65, 65))
        self.assertEqual((bounds["top"], bounds["bottom"], bounds["left"], bounds["right"]), (0, 0, 0, 0))
        self.assertEqual(bounds["crop_box"], (35, 35, 65, 65))

    def test_face_crop_bounds_pads_out_of_bounds_face(self):
        bounds = antispoof.face_crop_bounds((50, 50), [0, 0, 10, 10])
        self.assertEqual(bounds["size"], 15)
        self.assertEqual((bounds["x1"], bounds["y1"], bounds["x2"], bounds["y2"]), (-2, -2, 13, 13))
        self.assertEqual((bounds["top"], bounds["bottom"], bounds["left"], bounds["right"]), (2, 0, 2, 0))
        self.assertEqual(bounds["crop_box"], (0, 0, 13, 13))

    def test_interpret_output_real_logit_wins(self):
        result = antispoof.interpret_anti_spoof_output([2.0, 1.0], threshold=0.0)
        self.assertTrue(result["passed"])
        self.assertAlmostEqual(result["score"], 1.0)

    def test_interpret_output_spoof_logit_wins(self):
        result = antispoof.interpret_anti_spoof_output([0.5, 1.5], threshold=0.0)
        self.assertFalse(result["passed"])
        self.assertAlmostEqual(result["score"], -1.0)

    def test_interpret_output_rejects_wrong_logit_count(self):
        with self.assertRaises(ValueError):
            antispoof.interpret_anti_spoof_output([1.0], threshold=0.0)
        with self.assertRaises(ValueError):
            antispoof.interpret_anti_spoof_output([1.0, 2.0, 3.0], threshold=0.0)

    def test_interpret_output_rejects_non_finite_logits(self):
        with self.assertRaises(ValueError):
            antispoof.interpret_anti_spoof_output([float("nan"), 1.0], threshold=0.0)
        with self.assertRaises(ValueError):
            antispoof.interpret_anti_spoof_output([1.0, float("inf")], threshold=0.0)

    def test_threshold_env_invalid_fails_closed(self):
        old = os.environ.get(antispoof.ANTISPOOF_THRESHOLD_ENV)
        try:
            for raw in ("not-a-number", "nan", "inf", "-inf"):
                os.environ[antispoof.ANTISPOOF_THRESHOLD_ENV] = raw
                self.assertEqual(antispoof.anti_spoof_threshold(), math.inf, raw)
                result = antispoof.interpret_anti_spoof_output([100.0, 0.0])
                self.assertFalse(result["passed"], raw)
        finally:
            if old is None:
                os.environ.pop(antispoof.ANTISPOOF_THRESHOLD_ENV, None)
            else:
                os.environ[antispoof.ANTISPOOF_THRESHOLD_ENV] = old

    def test_missing_model_raises_before_runtime_import(self):
        with self.assertRaises(FileNotFoundError):
            antispoof.load_antispoof_session("does/not/exist.onnx")

    def test_evaluate_without_session_fails_closed(self):
        result = antispoof.evaluate_anti_spoof(None, np.zeros((10, 10, 3), dtype=np.uint8), [0, 0, 5, 5])
        self.assertFalse(result["passed"])
        self.assertIsNone(result["score"])
        self.assertEqual(result["error"], "anti_spoof_unavailable")

    def test_preprocess_rejects_invalid_face_before_cv2_import(self):
        image = np.zeros((20, 20, 3), dtype=np.uint8)
        with self.assertRaises(ValueError):
            antispoof.preprocess_face(image, [0, 0, 0, 5])
        with self.assertRaises(ValueError):
            antispoof.preprocess_face(image, [0, 0, 5])


class AntiSpoofPreprocessTests(unittest.TestCase):
    def setUp(self):
        try:
            import cv2  # noqa: F401
        except Exception as exc:
            self.skipTest(f"cv2 unavailable: {exc}")

    def test_preprocess_face_returns_model_tensor(self):
        image = np.full((80, 80, 3), 127, dtype=np.uint8)
        tensor = antispoof.preprocess_face(image, [20, 20, 40, 40])
        self.assertEqual(tensor.shape, (1, 3, antispoof.MODEL_INPUT_SIZE, antispoof.MODEL_INPUT_SIZE))
        self.assertEqual(tensor.dtype, np.float32)
        self.assertGreaterEqual(float(tensor.min()), 0.0)
        self.assertLessEqual(float(tensor.max()), 1.0)


if __name__ == "__main__":
    unittest.main()
