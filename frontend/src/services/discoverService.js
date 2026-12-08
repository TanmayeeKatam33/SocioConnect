import api from "./api";

const discoverService = {
  async getProfiles({ sameGender = false, gender = "", availableNow = false } = {}) {
    const params = {};
    if (sameGender) {
      params.sameGender = true;
    }
    if (gender) {
      params.gender = gender;
    }
    if (availableNow) {
      params.availableNow = true;
    }
    const response = await api.get("/discover", { params });
    return response.data;
  },

  async sendConnectionRequest(userId) {
    const response = await api.post(
      `/connections/${userId}`
    );

    return response.data;
  },

  async skipProfile(userId) {
    const response = await api.post(
      `/skips/${userId}`
    );

    return response.data;
  },

  async removeSkip(userId) {
    const response = await api.delete(
      `/skips/${userId}`
    );

    return response.data;
  },
};

export default discoverService;