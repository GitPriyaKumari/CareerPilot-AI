
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080",
  timeout: 120000,
});

api.interceptors.request.use(
  (config) => {
    // Do not attach an old token to login or registration requests
    const isAuthRequest =
      config.url?.includes("/api/auth/login") ||
      config.url?.includes("/api/auth/register");

    if (!isAuthRequest) {
      const token = localStorage.getItem("accessToken");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
