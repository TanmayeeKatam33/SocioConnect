import api from "./api";

const reviewService = {
  async createReview(userId, reviewData) {
    const response = await api.post(
      `/reviews/${userId}`,
      reviewData
    );

    return response.data;
  },

  async getUserReviews(userId) {
    const response = await api.get(
      `/reviews/user/${userId}`
    );

    return response.data;
  },

  async getMyReceivedReviews() {
    const response = await api.get("/reviews/me");

    return response.data;
  },

  async getMyWrittenReviews() {
    const response = await api.get("/reviews/written");

    return response.data;
  },
};

export default reviewService;