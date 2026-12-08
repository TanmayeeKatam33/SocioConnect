import api from "./api";

const matchService = {
  async getMatches() {
    const response = await api.get("/matches");

    return response.data;
  },
};

export default matchService;