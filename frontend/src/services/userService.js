import api from "./api";

const userService = {
  async getMyProfile() {
    const response = await api.get("/users/me");
    return response.data;
  },

  async updateMyProfile(profileData) {
    const response = await api.put(
      "/users/me",
      profileData
    );

    return response.data;
  },

  async getUserProfile(userId) {
    const response = await api.get(
      `/users/${userId}`
    );

    return response.data;
  },

  async uploadMyPhoto(fileOrOptions) {
    const formData = new FormData();
    if (fileOrOptions && !(fileOrOptions instanceof File) && fileOrOptions.verificationSessionToken) {
      formData.append("verificationSessionToken", fileOrOptions.verificationSessionToken);
    } else if (fileOrOptions) {
      formData.append("photo", fileOrOptions);
    }
    const response = await api.post("/users/me/photo", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },
};

export default userService;
