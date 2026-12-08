import api from "./api";

const availabilityService = {
  async getMyAvailability() {
    const response = await api.get("/availability");
    return response.data;
  },
  async addAvailability({ startAt, endAt, timezoneId }) {
    const response = await api.post("/availability", { startAt, endAt, timezoneId });
    return response.data;
  },
  async deleteAvailability(id) {
    await api.delete(`/availability/${id}`);
  },
};

export default availabilityService;
