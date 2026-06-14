// controllers/userController.js
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import { sendWeeklyPDFReport, sendMonthlyPDFReport } from "../services/emailReportService.js";

/**
 * Get current user profile.
 */
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (user) {
      res.json({
        success: true,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          avatar: user.avatar || "",
          weeklyReportsEnabled: user.weeklyReportsEnabled ?? false,
          monthlyReportsEnabled: user.monthlyReportsEnabled ?? false,
          emailAlertsEnabled: user.emailAlertsEnabled ?? true,
        },
      });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error retrieving profile" });
  }
};

/**
 * Update user profile.
 * Ignores any role escalation attempts.
 */
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      // 1. Update username
      user.username = req.body.username !== undefined ? req.body.username.trim() : user.username;

      // 2. Update email with validation
      if (req.body.email !== undefined) {
        const emailLower = req.body.email.toLowerCase().trim();
        if (emailLower !== user.email) {
          // Validate format
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(emailLower)) {
            return res.status(400).json({ success: false, message: "Invalid email format" });
          }

          // Check uniqueness
          const emailExists = await User.findOne({ email: emailLower });
          if (emailExists) {
            return res.status(400).json({ success: false, message: "Email is already in use by another user" });
          }
          user.email = emailLower;
        }
      }

      // 3. Update password
      if (req.body.password !== undefined && req.body.password !== "") {
        if (req.body.password.length < 6) {
          return res.status(400).json({ success: false, message: "Password must be at least 6 characters long" });
        }

        // Verify current password first
        if (req.body.currentPassword !== undefined) {
          const isMatch = await user.matchPassword(req.body.currentPassword);
          if (!isMatch) {
            return res.status(401).json({ success: false, message: "Incorrect current password" });
          }
        } else {
          return res.status(400).json({ success: false, message: "Current password is required to change password" });
        }

        user.password = req.body.password;
      }

      // 4. Update avatar
      if (req.body.avatar !== undefined) {
        user.avatar = req.body.avatar;
      }

      // 5. Update preferences
      if (req.body.weeklyReportsEnabled !== undefined) {
        user.weeklyReportsEnabled = req.body.weeklyReportsEnabled;
      }
      if (req.body.monthlyReportsEnabled !== undefined) {
        user.monthlyReportsEnabled = req.body.monthlyReportsEnabled;
      }
      if (req.body.emailAlertsEnabled !== undefined) {
        user.emailAlertsEnabled = req.body.emailAlertsEnabled;
      }

      // Ensure role, accountStatus, and joinedDate cannot be updated
      // Since they are not assigned from req.body, this is highly secure.

      const updatedUser = await user.save();

      res.json({
        success: true,
        user: {
          id: updatedUser._id,
          username: updatedUser.username,
          email: updatedUser.email,
          role: updatedUser.role,
          avatar: updatedUser.avatar || "",
          weeklyReportsEnabled: updatedUser.weeklyReportsEnabled ?? false,
          monthlyReportsEnabled: updatedUser.monthlyReportsEnabled ?? false,
          emailAlertsEnabled: updatedUser.emailAlertsEnabled ?? true,
        },
      });
    } else {
      res.status(404).json({ success: false, message: "User not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error updating profile" });
  }
};

/**
 * Get all registered users (for admin panel).
 */
export const getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password");
    res.json({
      success: true,
      users: users.map((u) => ({
        id: u._id,
        username: u.username,
        email: u.email,
        role: u.role,
        avatar: u.avatar || "",
        weeklyReportsEnabled: u.weeklyReportsEnabled ?? false,
        monthlyReportsEnabled: u.monthlyReportsEnabled ?? false,
        emailAlertsEnabled: u.emailAlertsEnabled ?? true,
      })),
    });
  } catch (error) {
    console.error(error);
    res.status(550).json({ success: false, message: "Server error listing users" });
  }
};

/**
 * Trigger immediate report dispatch for testing.
 */
export const triggerUserReport = async (req, res) => {
  try {
    // Always fetch latest user from MongoDB — ensures updated email is used
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const senderFrom = (process.env.EMAIL_USER && process.env.EMAIL_PASS)
      ? (process.env.EMAIL_FROM || `FinTrack Reports <${process.env.EMAIL_USER}>`)
      : "Ethereal Test Account";

    const { type } = req.body;
    if (type === "weekly") {
      console.log(`[User Trigger] Sending weekly PDF from: ${senderFrom}`);
      console.log(`[User Trigger] Sending weekly PDF to:   ${user.email}`);
      const reportRes = await sendWeeklyPDFReport(user);
      return res.json({
        success: true,
        message: `Weekly PDF statement generated and emailed to ${user.email}.`,
        previewUrl: reportRes.previewUrl || "",
      });
    } else if (type === "monthly") {
      console.log(`[User Trigger] Sending monthly PDF from: ${senderFrom}`);
      console.log(`[User Trigger] Sending monthly PDF to:   ${user.email}`);
      const reportRes = await sendMonthlyPDFReport(user);
      return res.json({
        success: true,
        message: `Monthly PDF statement generated and emailed to ${user.email}.`,
        previewUrl: reportRes.previewUrl || "",
      });
    } else {
      return res.status(400).json({ success: false, message: "Invalid report type specified" });
    }
  } catch (error) {
    console.error("Manual report trigger error:", error.message);
    res.status(500).json({ success: false, message: `Failed to trigger report: ${error.message}` });
  }
};

/**
 * Delete a user and cascade delete their transactions and budgets.
 * Admin only. Prevents deleting themselves.
 */
export const deleteUser = async (req, res) => {
  try {
    const targetUserId = req.params.id;

    // Prevent self-deletion
    if (targetUserId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "You cannot delete your own admin account." });
    }

    const user = await User.findById(targetUserId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Cascade delete transactions and budgets
    await Transaction.deleteMany({ userId: targetUserId });
    await Budget.deleteMany({ userId: targetUserId });

    // Delete the user
    await User.findByIdAndDelete(targetUserId);

    res.json({
      success: true,
      message: `User ${user.username} and all their associated financial records have been deleted.`
    });
  } catch (error) {
    console.error("User deletion error:", error.message);
    res.status(500).json({ success: false, message: "Server error deleting user account" });
  }
};
