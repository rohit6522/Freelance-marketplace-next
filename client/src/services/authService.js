import { api } from "@/lib/api";

export const register = (body) => api.post("/auth/register", body);
export const login = (body) => api.post("/auth/login", body);
export const firebaseAuth = (body) => api.post("/auth/firebase", body);
export const logout = () => api.post("/auth/logout");
export const getMe = () => api.get("/auth/me");
export const getSocketToken = () => api.get("/auth/socket-token");
export const updateMe = (body) => api.patch("/auth/me", body);
export const changePassword = (body) => api.patch("/auth/change-password", body);
export const deactivate = (body) => api.post("/auth/deactivate", body);
export const forgotPassword = (body) => api.post("/auth/forgot-password", body);
export const resetPassword = (token, body) => api.patch(`/auth/reset-password/${token}`, body);