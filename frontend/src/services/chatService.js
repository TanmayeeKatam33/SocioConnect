import api from "./api";

const chatService = {
  async getConversation(userId) {
    const response = await api.get(
      `/messages/${userId}`
    );

    return response.data;
  },

  async sendMessage(userId, message) {
    const response = await api.post(
      `/messages/${userId}`,
      {
        message,
      }
    );

    return response.data;
  },

  async getUnreadCount() {
    const response = await api.get(
      "/messages/unread/count"
    );

    return response.data;
  },
};

export default chatService;