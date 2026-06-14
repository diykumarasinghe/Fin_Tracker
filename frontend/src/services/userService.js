// src/services/userService.js
import api from "./api";
import { USE_BACKEND_API } from "../config/apiConfig";

/**
 * Fetch the active user profile.
 */
export const getProfile = async () => {
  if (USE_BACKEND_API) {
    const response = await api.get("/users/profile");
    return response.data; // Expect: { success: true, user }
  } else {
    const saved = localStorage.getItem("fintrack_user");
    const user = saved ? JSON.parse(saved) : null;
    return { success: true, user };
  }
};

/**
 * Update the user profile (Username, Email, etc.).
 * Role modification is prohibited.
 */
export const updateProfile = async (profileData) => {
  // Enforce security by removing role from update payload
  const allowedData = { ...profileData };
  delete allowedData.role;
  delete allowedData.id;

  if (USE_BACKEND_API) {
    const response = await api.put("/users/profile", allowedData);
    if (response.data && response.data.success && response.data.user) {
      localStorage.setItem("fintrack_user", JSON.stringify(response.data.user));
    }
    return response.data; // Expect: { success: true, user }
  } else {
    const activeSaved = localStorage.getItem("fintrack_user");
    if (!activeSaved) {
      return { success: false, message: "No active user session found" };
    }
    const currentUser = JSON.parse(activeSaved);
    
    // Email validation for fallback
    if (allowedData.email !== undefined) {
      const emailLower = allowedData.email.toLowerCase().trim();
      if (emailLower !== currentUser.email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailLower)) {
          return { success: false, message: "Invalid email format" };
        }
        const usersSaved = localStorage.getItem("fintrack_users");
        if (usersSaved) {
          const users = JSON.parse(usersSaved);
          if (users.some((u) => u.email.toLowerCase() === emailLower)) {
            return { success: false, message: "Email is already in use by another user" };
          }
        }
      }
    }

    // Password validation for fallback
    if (allowedData.password !== undefined && allowedData.password !== "") {
      if (allowedData.password.length < 6) {
        return { success: false, message: "Password must be at least 6 characters long" };
      }
      if (allowedData.currentPassword !== undefined) {
        if (allowedData.currentPassword !== currentUser.password) {
          return { success: false, message: "Incorrect current password" };
        }
      } else {
        return { success: false, message: "Current password is required to change password" };
      }
    }

    // Update data without changing id or role
    const updatedUser = {
      ...currentUser,
      username: allowedData.username !== undefined ? allowedData.username.trim() : currentUser.username,
      email: allowedData.email !== undefined ? allowedData.email.toLowerCase().trim() : currentUser.email,
      avatar: allowedData.avatar !== undefined ? allowedData.avatar : currentUser.avatar,
      weeklyReportsEnabled: allowedData.weeklyReportsEnabled !== undefined ? allowedData.weeklyReportsEnabled : currentUser.weeklyReportsEnabled,
      monthlyReportsEnabled: allowedData.monthlyReportsEnabled !== undefined ? allowedData.monthlyReportsEnabled : currentUser.monthlyReportsEnabled,
      emailAlertsEnabled: allowedData.emailAlertsEnabled !== undefined ? allowedData.emailAlertsEnabled : currentUser.emailAlertsEnabled,
    };

    if (allowedData.password !== undefined && allowedData.password !== "") {
      updatedUser.password = allowedData.password;
    }

    // Update in user list
    const usersSaved = localStorage.getItem("fintrack_users");
    if (usersSaved) {
      const users = JSON.parse(usersSaved);
      const index = users.findIndex((u) => u.id === currentUser.id);
      if (index !== -1) {
        users[index] = { ...users[index], ...updatedUser };
        localStorage.setItem("fintrack_users", JSON.stringify(users));
      }
    }

    localStorage.setItem("fintrack_user", JSON.stringify(updatedUser));
    return { success: true, user: updatedUser };
  }
};

/**
 * Fetch all registered users (for Admin Directory).
 */
export const getUsers = async () => {
  if (USE_BACKEND_API) {
    const response = await api.get("/users");
    return response.data; // Expect: { success: true, users }
  } else {
    const users = JSON.parse(localStorage.getItem("fintrack_users") || "[]");
    return { success: true, users };
  }
};

/**
 * Trigger weekly report email sending (testing mode).
 */
export const triggerWeeklyReport = async () => {
  if (USE_BACKEND_API) {
    const response = await api.post("/reports/trigger-weekly");
    return response.data; // Expect: { success: true, message, previewUrl }
  } else {
    return {
      success: true,
      message: "Weekly Report simulated (Mock mode). Attachments generated and logged in console.",
      previewUrl: "https://ethereal.email",
    };
  }
};

/**
 * Trigger monthly statement email sending (testing mode).
 */
export const triggerMonthlyReport = async () => {
  if (USE_BACKEND_API) {
    const response = await api.post("/reports/trigger-monthly");
    return response.data; // Expect: { success: true, message, previewUrl }
  } else {
    return {
      success: true,
      message: "Monthly Statement simulated (Mock mode). Attachments generated and logged in console.",
      previewUrl: "https://ethereal.email",
    };
  }
};

/**
 * Delete a user profile (Admin only).
 */
export const deleteUser = async (id) => {
  if (USE_BACKEND_API) {
    const response = await api.delete(`/users/${id}`);
    return response.data; // Expect: { success: true, message }
  } else {
    const usersSaved = localStorage.getItem("fintrack_users");
    if (usersSaved) {
      const users = JSON.parse(usersSaved);
      const updatedUsers = users.filter((u) => u.id !== id);
      localStorage.setItem("fintrack_users", JSON.stringify(updatedUsers));
    }
    return { success: true, message: "User account deleted successfully." };
  }
};
