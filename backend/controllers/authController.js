// controllers/authController.js
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { initTransporter } from "../services/emailReportService.js";

// Helper to generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id: id.toString(), role }, process.env.JWT_SECRET || "fintracksecretkey123", {
    expiresIn: "30d",
  });
};

/**
 * Register user.
 * Newly registered users must always default to 'user' role.
 */
export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    if (!email || !username || !password) {
      return res.status(400).json({ success: false, message: "Please enter all fields" });
    }

    const emailLower = email.toLowerCase().trim();

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailLower)) {
      return res.status(400).json({ success: false, message: "Invalid email format" });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters long" });
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: emailLower });
    if (userExists) {
      return res.status(400).json({ success: false, message: "Email is already registered" });
    }

    // Create user. Force role to "user" for safety.
    const user = await User.create({
      username: username.trim(),
      email: emailLower,
      password,
      role: "user",
    });

    if (user) {
      res.status(201).json({
        success: true,
        message: "User registered successfully",
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid user data" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error during registration" });
  }
};

/**
 * Log in user.
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const emailLower = email.toLowerCase().trim();

    // Find user
    const user = await User.findOne({ email: emailLower });

    if (user && (await user.matchPassword(password))) {
      res.json({
        success: true,
        token: generateToken(user._id, user.role),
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
      res.status(401).json({ success: false, message: "Invalid email or password" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error during login" });
  }
};

/**
 * Send username to the registered email.
 */
export const forgotUsername = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const emailLower = email.toLowerCase().trim();
    const user = await User.findOne({ email: emailLower });

    if (user) {
      const transporter = await initTransporter();
      if (transporter) {
        const senderFrom = (process.env.EMAIL_USER && process.env.EMAIL_PASS)
          ? (process.env.EMAIL_FROM || `FinTrack <${process.env.EMAIL_USER}>`)
          : transporter.options.auth.user;

        const mailOptions = {
          from: senderFrom,
          to: user.email,
          subject: "Your FinTrack Username Recovery",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; color: #0F172A; line-height: 1.6;">
              <h2 style="color: #2563EB; border-bottom: 2px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 20px;">FinTrack Username Recovery</h2>
              <p>Hello,</p>
              <p>You requested username recovery for your FinTrack account.</p>
              <p>Your username is: <strong style="font-size: 16px; color: #2563EB;">${user.username}</strong></p>
              <p>If you did not request this, you can safely ignore this email.</p>
              <hr style="border: 0; border-top: 1px solid #E2E8F0; margin-top: 25px;"/>
              <p style="font-size: 11px; text-align: center; color: #94A3B8;">&copy; 2026 FinTrack. All rights reserved.</p>
            </div>
          `,
        };
        await transporter.sendMail(mailOptions);
      }
    }

    res.json({ success: true, message: "If this email is registered, your username has been sent to it." });
  } catch (error) {
    console.error("Forgot username error:", error.message);
    res.status(500).json({ success: false, message: "Server error during username recovery" });
  }
};

/**
 * Send password reset verification code to email.
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const emailLower = email.toLowerCase().trim();
    const user = await User.findOne({ email: emailLower });

    if (user) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      user.resetCode = code;
      user.resetCodeExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
      await user.save();

      const transporter = await initTransporter();
      if (transporter) {
        const senderFrom = (process.env.EMAIL_USER && process.env.EMAIL_PASS)
          ? (process.env.EMAIL_FROM || `FinTrack <${process.env.EMAIL_USER}>`)
          : transporter.options.auth.user;

        const mailOptions = {
          from: senderFrom,
          to: user.email,
          subject: "Reset Your FinTrack Password",
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; color: #0F172A; line-height: 1.6;">
              <h2 style="color: #2563EB; border-bottom: 2px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 20px;">FinTrack Password Reset</h2>
              <p>Hello,</p>
              <p>You requested a password reset for your FinTrack account.</p>
              <p>Use the following 6-digit verification code to reset your password:</p>
              <div style="text-align: center; margin: 25px 0;">
                <span style="font-size: 24px; font-weight: bold; letter-spacing: 5px; color: #2563EB; background-color: #F8FAFC; border: 1px dashed #2563EB; padding: 10px 20px; border-radius: 8px;">${code}</span>
              </div>
              <p>This code will expire in 10 minutes.</p>
              <p>If you did not request a password reset, you can safely ignore this email and your password will remain unchanged.</p>
              <hr style="border: 0; border-top: 1px solid #E2E8F0; margin-top: 25px;"/>
              <p style="font-size: 11px; text-align: center; color: #94A3B8;">&copy; 2026 FinTrack. All rights reserved.</p>
            </div>
          `,
        };
        await transporter.sendMail(mailOptions);
      }
    }

    res.json({ success: true, message: "If this email is registered, a password reset code has been sent." });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    res.status(500).json({ success: false, message: "Server error during password recovery" });
  }
};

/**
 * Reset password using verification code.
 */
export const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ success: false, message: "Please provide all required fields" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters long" });
    }

    const emailLower = email.toLowerCase().trim();
    const user = await User.findOne({ email: emailLower });

    if (!user || user.resetCode !== code || !user.resetCodeExpires || user.resetCodeExpires < Date.now()) {
      return res.status(400).json({ success: false, message: "Invalid or expired verification code" });
    }

    user.password = newPassword;
    user.resetCode = null;
    user.resetCodeExpires = null;
    await user.save();

    res.json({ success: true, message: "Your password has been successfully reset." });
  } catch (error) {
    console.error("Reset password error:", error.message);
    res.status(500).json({ success: false, message: "Server error resetting password" });
  }
};
