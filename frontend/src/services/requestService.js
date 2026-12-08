import api from "./api";

const requestService = {
  async getReceivedRequests() {
    const response = await api.get(
      "/connections/received"
    );

    return response.data;
  },

  async getSentRequests() {
    const response = await api.get(
      "/connections/sent"
    );

    return response.data;
  },

  async sendRequest(userId) {
    const response = await api.post(
      `/connections/${userId}`
    );

    return response.data;
  },

  async acceptRequest(requestId) {
    const response = await api.post(
      `/connections/${requestId}/accept`
    );

    return response.data;
  },

  async rejectRequest(requestId) {
    const response = await api.post(
      `/connections/${requestId}/reject`
    );

    return response.data;
  },
};

export default requestService;