import api from "./api";

const safetyService = {
  async getEmergencyContact() {
    const response = await api.get("/safety/emergency-contact");
    return response.data;
  },

  async saveEmergencyContact(data) {
    const response = await api.put("/safety/emergency-contact", data);
    return response.data;
  },

  async deleteEmergencyContact() {
    const response = await api.delete("/safety/emergency-contact");
    return response.data;
  },

  async triggerSos(meetupId, data) {
    const response = await api.post(`/safety/sos/${meetupId}`, data);
    return response.data;
  },

  async triggerStandaloneSos(data) {
    const response = await api.post("/safety/sos", data);
    return response.data;
  },

  async getSosHistory(meetupId) {
    const response = await api.get(`/safety/sos/${meetupId}`);
    return response.data;
  },

  async blockUser(userId) {
    const response = await api.post(`/safety/block/${userId}`);
    return response.data;
  },

  async unblockUser(userId) {
    const response = await api.delete(`/safety/block/${userId}`);
    return response.data;
  },

  async getBlockedUsers() {
    const response = await api.get("/safety/blocked");
    return response.data;
  },

  async reportUser(userId, data) {
    const response = await api.post(`/safety/report/${userId}`, data);
    return response.data;
  },
};

export default safetyService;
