import api from "./api";

const REGISTRATION_TOKEN_KEY = "socioconnect_registration_token";

const authService = {
  async register(data) {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  async verifyOtp(data) {
    const response = await api.post("/auth/verify-otp", data);
    if (response.data?.registrationToken) {
      sessionStorage.setItem(REGISTRATION_TOKEN_KEY, response.data.registrationToken);
    }
    return response.data;
  },

  async resendOtp(data) {
    const response = await api.post("/auth/resend-otp", data);
    return response.data;
  },

  async completeRegistration(data) {
    const response = await api.post("/auth/complete-registration", data);
    if (response.data?.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data));
    }
    sessionStorage.removeItem(REGISTRATION_TOKEN_KEY);
    return response.data;
  },

  getRegistrationToken() {
    return sessionStorage.getItem(REGISTRATION_TOKEN_KEY);
  },
  clearRegistration() {
    sessionStorage.removeItem(REGISTRATION_TOKEN_KEY);
    sessionStorage.removeItem("socioconnect_pending_photo_url");
    sessionStorage.removeItem("socioconnect_pending_registration_email");
  },

  async login(data) {
    const response = await api.post("/auth/login", data);
    if (response.data?.token) {
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data));
    }
    return response.data;
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
  getToken() { return localStorage.getItem("token"); },
  getUser() {
    const user = localStorage.getItem("user");
    if (!user) return null;
    try { return JSON.parse(user); }
    catch { localStorage.removeItem("user"); return null; }
  },
  isAuthenticated() { return Boolean(localStorage.getItem("token")); },
};

export default authService;
