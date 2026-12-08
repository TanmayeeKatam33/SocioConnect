import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import authService from "../services/authService";
import userService from "../services/userService";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getUser());
  const [token, setToken] = useState(() => authService.getToken());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const savedToken = authService.getToken();
      const savedUser = authService.getUser();
      if (!savedToken) {
        if (active) { setToken(null); setUser(null); setLoading(false); }
        return;
      }
      if (active) { setToken(savedToken); if (savedUser) setUser(savedUser); }
      try {
        const profile = await userService.getMyProfile();
        if (!active) return;
        const merged = { ...(savedUser || {}), ...profile, userId: profile.id };
        localStorage.setItem("user", JSON.stringify(merged));
        setUser(merged); setToken(savedToken);
      } catch (error) {
        if (!active) return;
        if ([401, 403].includes(error?.response?.status)) {
          authService.logout(); setToken(null); setUser(null);
        } else { console.error("Unable to refresh user session:", error); setUser(savedUser); }
      } finally { if (active) setLoading(false); }
    }
    restoreSession();
    const unauthorized = () => { setToken(null); setUser(null); };
    const storage = (event) => {
      if (event.key === null || event.key === "token" || event.key === "user") {
        setToken(authService.getToken()); setUser(authService.getUser());
      }
    };
    window.addEventListener("socioconnect:unauthorized", unauthorized);
    window.addEventListener("storage", storage);
    return () => { active = false; window.removeEventListener("socioconnect:unauthorized", unauthorized); window.removeEventListener("storage", storage); };
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await authService.login({ email, password });
    const savedToken = data?.token || authService.getToken();
    let currentUser = data;

    if (savedToken) {
      try {
        const profile = await userService.getMyProfile();
        currentUser = { ...data, ...profile, userId: profile.id ?? data.userId };
        localStorage.setItem("user", JSON.stringify(currentUser));
      } catch (error) {
        // Login remains successful if the profile endpoint is temporarily unavailable.
        console.error("Unable to load profile after login:", error);
      }
    }

    setToken(savedToken);
    setUser(currentUser);
    return currentUser;
  }, []);
  const register = useCallback(async (payload) => authService.register(payload), []);
  const verifyOtp = useCallback(async (email, otp) => authService.verifyOtp({ email, otp }), []);
  const resendOtp = useCallback(async (email) => authService.resendOtp({ email }), []);
  const completeRegistration = useCallback(async (payload) => {
    const data = await authService.completeRegistration(payload);
    const savedToken = data?.token || authService.getToken();
    let currentUser = data;

    if (savedToken) {
      try {
        const profile = await userService.getMyProfile();
        currentUser = { ...data, ...profile, userId: profile.id ?? data.userId };
        localStorage.setItem("user", JSON.stringify(currentUser));
      } catch (error) {
        console.error("Unable to load profile after registration:", error);
      }
    }

    setToken(savedToken);
    setUser(currentUser);
    return currentUser;
  }, []);
  const logout = useCallback(() => { authService.logout(); authService.clearRegistration(); setToken(null); setUser(null); }, []);
  const refreshUser = useCallback(async () => {
    const savedToken = authService.getToken(); const savedUser = authService.getUser();
    setToken(savedToken); setUser(savedUser);
    if (savedToken) {
      try {
        const profile = await userService.getMyProfile();
        const merged = { ...(savedUser || {}), ...profile, userId: profile.id };
        localStorage.setItem("user", JSON.stringify(merged)); setUser(merged);
      } catch (error) {
        if ([401, 403].includes(error?.response?.status)) { authService.logout(); setToken(null); setUser(null); }
      }
    }
  }, []);

  const value = useMemo(() => ({ user, token, loading, isAuthenticated: Boolean(user && token), login, register, verifyOtp, resendOtp, completeRegistration, logout, refreshUser }), [user, token, loading, login, register, verifyOtp, resendOtp, completeRegistration, logout, refreshUser]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
