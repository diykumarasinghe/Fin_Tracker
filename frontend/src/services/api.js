// src/services/api.js
import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add request interceptor to attach JWT token to authorization headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("fintrack_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle errors gracefully
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const message = error.response?.data?.message || error.message;

    // Clear stale credentials if we get a 401 Unauthorized on non-login endpoints
    if (error.response && error.response.status === 401) {
      if (error.config && !error.config.url.endsWith("/auth/login")) {
        localStorage.removeItem("fintrack_token");
        localStorage.removeItem("fintrack_user");
        
        // Only redirect to login if not already on the login or register page
        if (
          window.location.pathname !== "/login" &&
          window.location.pathname !== "/register"
        ) {
          window.location.href = "/login";
        }
      }
    }

    // Return a resolved promise containing the error structure so calling code handles it as an error state
    return Promise.resolve({
      data: {
        success: false,
        message: message,
      },
    });
  }
);

export default api;
