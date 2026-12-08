import api from "./api";

const connectionService = {
  // Get requests other users sent to me
  async getReceivedRequests() {
    const response = await api.get(
      "/connections/received"
    );

    return response.data;
  },

  // Get requests I sent to other users
  async getSentRequests() {
    const response = await api.get(
      "/connections/sent"
    );

    return response.data;
  },

  // Accept a connection request
  async acceptRequest(requestId) {
    const response = await api.post(
      `/connections/${requestId}/accept`
    );

    return response.data;
  },

  // Reject a connection request
  async rejectRequest(requestId) {
    const response = await api.post(
      `/connections/${requestId}/reject`
    );

    return response.data;
  },
};

export default connectionService;