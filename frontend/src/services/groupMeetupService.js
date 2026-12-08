import api from "./api";
const groupMeetupService = {
  async discover(){ return (await api.get("/group-meetups/discover")).data; },
  async mine(){ return (await api.get("/group-meetups/mine")).data; },
  async create(payload){ return (await api.post("/group-meetups",payload)).data; },
  async request(id){ return (await api.post(`/group-meetups/${id}/request`)).data; },
  async approve(id,userId){ return (await api.post(`/group-meetups/${id}/requests/${userId}/approve`)).data; },
  async decline(id,userId){ return (await api.post(`/group-meetups/${id}/requests/${userId}/decline`)).data; },
  async cancel(id){ return (await api.post(`/group-meetups/${id}/cancel`)).data; },
};
export default groupMeetupService;
