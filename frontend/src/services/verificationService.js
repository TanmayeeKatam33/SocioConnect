import api from "./api";

const verificationService = {
  async uploadProfilePhoto(file) {
    const formData = new FormData();
    formData.append("photo", file);

    const response = await api.post("/verification/profile-photo", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  async completeVerification({
    sessionToken,
    consentGiven,
    liveFrames,
  }) {
    if (!Array.isArray(liveFrames) || liveFrames.length === 0) {
      throw new Error("Ordered live frames are required for verification.");
    }

    const formData = new FormData();
    formData.append("sessionToken", sessionToken);
    formData.append("consentGiven", String(Boolean(consentGiven)));
    liveFrames.forEach((frame, index) => {
      formData.append("liveFrames", frame, `live-frame-${index}.jpg`);
    });

    const response = await api.post("/verification/complete", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },
};

export default verificationService;
