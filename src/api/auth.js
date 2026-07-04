import api from "./client";
export const login    = (credentials) => api.post("/auth/login/", credentials);
export const register = (data)        => api.post("/auth/register/", data);
export const logout   = (refresh)     => api.post("/auth/logout/", { refresh });
export const getMe    = ()            => api.get("/auth/me/");