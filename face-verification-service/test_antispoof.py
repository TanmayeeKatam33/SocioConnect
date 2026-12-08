
import cv2
import numpy as np
import onnxruntime as ort

MODEL_PATH = "models/face_antispoof.onnx"
DETECTOR_PATH = "models/face_detection_yunet_2023mar.onnx"

session = ort.InferenceSession(
    MODEL_PATH,
    providers=["CPUExecutionProvider"]
)

detector = cv2.FaceDetectorYN_create(
    DETECTOR_PATH, "", (320, 320)
)

def preprocess_face(image, face):
    x, y, width, height = face[:4].astype(int)

    center_x = x + width // 2
    center_y = y + height // 2

    size = int(max(width, height) * 1.5)

    x1 = center_x - size // 2
    y1 = center_y - size // 2
    x2 = x1 + size
    y2 = y1 + size

    top = max(0, -y1)
    left = max(0, -x1)
    bottom = max(0, y2 - image.shape[0])
    right = max(0, x2 - image.shape[1])

    padded = cv2.copyMakeBorder(
        image, top, bottom, left, right,
        cv2.BORDER_REFLECT
    )

    x1 += left
    x2 += left
    y1 += top
    y2 += top

    crop = padded[y1:y2, x1:x2]

    crop = cv2.resize(crop, (128, 128))
    crop = cv2.cvtColor(crop, cv2.COLOR_BGR2RGB)

    tensor = crop.astype(np.float32) / 255.0
    tensor = np.transpose(tensor, (2, 0, 1))
    tensor = np.expand_dims(tensor, axis=0)

    return tensor

def test_image(image_path):
    image = cv2.imread(image_path)

    if image is None:
        print("Could not read:", image_path)
        return

    detector.setInputSize((image.shape[1], image.shape[0]))
    _, faces = detector.detect(image)

    if faces is None or len(faces) != 1:
        print("Expected exactly one face in:", image_path)
        return

    tensor = preprocess_face(image, faces[0])

    output = session.run(
        ["output"],
        {"input": tensor}
    )[0][0]

    print("\nImage:", image_path)
    print("Raw model output:", output)
    print("Predicted class index:", int(np.argmax(output)))

if __name__ == "__main__":
    image_path = input("Enter image path: ").strip()
    test_image(image_path)
