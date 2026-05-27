import axios from "axios";
import { ENV } from "../config/env";
import { authStore } from "../state/authStore";

/**
 * Axios instance for backend_api.
 * Uses Bearer token from authStore when available.
 */
export const api = axios.create({
  baseURL: ENV.apiBase,
  timeout: 20000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = authStore.getToken();
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Normalize errors for UI
    const normalized = {
      status: err?.response?.status,
      message:
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        "Request failed",
      raw: err,
    };
    return Promise.reject(normalized);
  }
);
