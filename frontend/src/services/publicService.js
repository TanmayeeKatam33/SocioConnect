import api from "./api";

const publicService = {
  async getStats() {
    const response = await api.get("/public/stats");
    return response.data;
  },
};

export default publicService;
