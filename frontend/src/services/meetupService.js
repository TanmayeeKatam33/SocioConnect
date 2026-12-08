import api from "./api";

const meetupService = {
  async getMyMeetups() {
    const response = await api.get("/meetups");
    return response.data;
  },

  async getMeetupsWithCompanion(companionId) {
    const response = await api.get(`/meetups/with/${companionId}`);
    return response.data;
  },

  async proposeMeetup(companionId, data) {
    const response = await api.post(`/meetups/with/${companionId}`, data);
    return response.data;
  },

  async acceptMeetup(meetupId) {
    const response = await api.post(`/meetups/${meetupId}/accept`);
    return response.data;
  },

  async declineMeetup(meetupId) {
    const response = await api.post(`/meetups/${meetupId}/decline`);
    return response.data;
  },

  async cancelMeetup(meetupId) {
    const response = await api.post(`/meetups/${meetupId}/cancel`);
    return response.data;
  },

  async submitFeedback(meetupId, data) {
    const response = await api.post(`/meetups/${meetupId}/feedback`, data);
    return response.data;
  },
};

export default meetupService;
