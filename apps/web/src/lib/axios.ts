import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Without this, /signin sees the stale flag and bounces back to /dashboard, which 401s again.
      sessionStorage.removeItem("authed");
      window.location.href = "/signin";
    }
    return Promise.reject(error);
  },
);
