// src/services/authService.js
import api from "./api";
import { USE_BACKEND_API } from "../config/apiConfig";
import { DEMO_USER, DEMO_ADMIN } from "../utils/mockData";

/**
 * Ensures seed accounts are present in local storage.
 * Runs on initialization if USE_BACKEND_API is false.
 */
export const initializeUsers = () => {
  if (USE_BACKEND_API) return [];
  
  const saved = localStorage.getItem("fintrack_users");
  let users = saved ? JSON.parse(saved) : [];
  let changed = false;

  // Verify Admin Account exists
  const hasAdmin = users.some((u) => u.email.toLowerCase() === DEMO_ADMIN.email.toLowerCase());
  if (!hasAdmin) {
    users.push(DEMO_ADMIN);
    changed = true;
  }

  // Verify Demo User Account exists
  const hasDemoUser = users.some((u) => u.email.toLowerCase() === DEMO_USER.email.toLowerCase());
  if (!hasDemoUser) {
    users.push(DEMO_USER);
    changed = true;
  }

  if (changed || !saved) {
    localStorage.setItem("fintrack_users", JSON.stringify(users));
  }
  return users;
};

// Run initialization check immediately
initializeUsers();

/**
 * Log in a user.
 */
export const login = async (email, password) => {
  const emailLower = email.toLowerCase().trim();
  
  if (USE_BACKEND_API) {
    const response = await api.post("/auth/login", { email: emailLower, password });
    if (response.data && response.data.success) {
      localStorage.setItem("fintrack_token", response.data.token);
      localStorage.setItem("fintrack_user", JSON.stringify(response.data.user));
    }
    return response.data; // Expect: { success: true, token, user }
  } else {
    const users = JSON.parse(localStorage.getItem("fintrack_users") || "[]");
    const foundUser = users.find(
      (u) => u.email.toLowerCase() === emailLower && u.password === password
    );
    if (!foundUser) {
      return { success: false, message: "Invalid email or password" };
    }
    const token = `mock-jwt-token-xyz-${foundUser.id}`;
    localStorage.setItem("fintrack_token", token);
    localStorage.setItem("fintrack_user", JSON.stringify(foundUser));
    return { success: true, token, user: foundUser };
  }
};

/**
 * Register a new user.
 * Must always create users with role "user".
 */
export const register = async (username, email, password) => {
  const emailLower = email.toLowerCase().trim();
  
  if (USE_BACKEND_API) {
    const response = await api.post("/auth/register", {
      username: username.trim(),
      email: emailLower,
      password,
      role: "user"
    });
    return response.data; // Expect: { success: true }
  } else {
    const users = JSON.parse(localStorage.getItem("fintrack_users") || "[]");
    if (users.some((u) => u.email.toLowerCase() === emailLower)) {
      return { success: false, message: "Email is already registered" };
    }
    const newUser = {
      id: `u_${Date.now()}`,
      username: username.trim(),
      email: emailLower,
      password,
      role: "user" // Enforce "user" role security
    };
    const updatedUsers = [...users, newUser];
    localStorage.setItem("fintrack_users", JSON.stringify(updatedUsers));
    return { success: true, user: newUser };
  }
};

/**
 * Log out user by clearing session details.
 */
export const logout = async () => {
  if (USE_BACKEND_API) {
    try {
      await api.post("/auth/logout");
    } catch {
      // Ignore API errors on logout
    }
  }
  localStorage.removeItem("fintrack_token");
  localStorage.removeItem("fintrack_user");
  return { success: true };
};

/**
 * Request forgotten username.
 */
export const forgotUsername = async (email) => {
  const emailLower = email.toLowerCase().trim();
  if (USE_BACKEND_API) {
    const response = await api.post("/auth/forgot-username", { email: emailLower });
    return response.data; // Expect: { success: true, message }
  } else {
    const users = JSON.parse(localStorage.getItem("fintrack_users") || "[]");
    const foundUser = users.find((u) => u.email.toLowerCase() === emailLower);
    if (foundUser) {
      return {
        success: true,
        message: `[MOCK EMAIL SENT] Your registered username is: ${foundUser.username}`
      };
    }
    return {
      success: true,
      message: "If this email is registered, your username has been sent to it."
    };
  }
};

/**
 * Request password reset code.
 */
export const forgotPassword = async (email) => {
  const emailLower = email.toLowerCase().trim();
  if (USE_BACKEND_API) {
    const response = await api.post("/auth/forgot-password", { email: emailLower });
    return response.data; // Expect: { success: true, message }
  } else {
    const users = JSON.parse(localStorage.getItem("fintrack_users") || "[]");
    const foundUserIndex = users.findIndex((u) => u.email.toLowerCase() === emailLower);
    if (foundUserIndex !== -1) {
      users[foundUserIndex].mockResetCode = "123456";
      users[foundUserIndex].mockResetCodeExpires = Date.now() + 10 * 60 * 1000;
      localStorage.setItem("fintrack_users", JSON.stringify(users));
      return {
        success: true,
        message: "[MOCK CODE SENT] A verification code has been sent. Use code: 123456"
      };
    }
    return {
      success: true,
      message: "If this email is registered, a password reset code has been sent."
    };
  }
};

/**
 * Reset password using verification code.
 */
export const resetPassword = async (email, code, newPassword) => {
  const emailLower = email.toLowerCase().trim();
  if (USE_BACKEND_API) {
    const response = await api.post("/auth/reset-password", { email: emailLower, code, newPassword });
    return response.data; // Expect: { success: true, message }
  } else {
    const users = JSON.parse(localStorage.getItem("fintrack_users") || "[]");
    const foundUserIndex = users.findIndex((u) => u.email.toLowerCase() === emailLower);
    if (foundUserIndex === -1) {
      return { success: false, message: "Invalid or expired verification code" };
    }
    const foundUser = users[foundUserIndex];
    if (code !== "123456" && foundUser.mockResetCode !== code) {
      return { success: false, message: "Invalid or expired verification code" };
    }
    if (foundUser.mockResetCodeExpires && foundUser.mockResetCodeExpires < Date.now()) {
      return { success: false, message: "Invalid or expired verification code" };
    }

    foundUser.password = newPassword;
    delete foundUser.mockResetCode;
    delete foundUser.mockResetCodeExpires;

    const activeSaved = localStorage.getItem("fintrack_user");
    if (activeSaved) {
      const activeUser = JSON.parse(activeSaved);
      if (activeUser.email.toLowerCase() === emailLower) {
        activeUser.password = newPassword;
        localStorage.setItem("fintrack_user", JSON.stringify(activeUser));
      }
    }

    users[foundUserIndex] = foundUser;
    localStorage.setItem("fintrack_users", JSON.stringify(users));
    return { success: true, message: "Your password has been successfully reset." };
  }
};
