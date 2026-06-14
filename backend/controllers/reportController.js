// controllers/reportController.js
import User from "../models/User.js";
import { sendWeeklyPDFReport, sendMonthlyPDFReport } from "../services/emailReportService.js";

/**
 * Manually trigger Weekly PDF report generation and email dispatch.
 * POST /api/reports/trigger-weekly
 * Protected by JWT auth middleware — req.user.id is the logged-in user.
 */
export const triggerWeeklyReport = async (req, res) => {
  try {
    // Always fetch the latest user from MongoDB (not just the JWT payload)
    // This ensures updated profile emails are used, not stale token data.
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User session not found." });
    }

    const senderFrom = (process.env.EMAIL_USER && process.env.EMAIL_PASS)
      ? (process.env.EMAIL_FROM || `FinTrack Reports <${process.env.EMAIL_USER}>`)
      : "Ethereal Test Account";

    console.log(`[Trigger Weekly] Sending report from: ${senderFrom}`);
    console.log(`[Trigger Weekly] Sending report to:   ${user.email}`);

    const reportRes = await sendWeeklyPDFReport(user);

    if (reportRes && reportRes.success) {
      return res.json({
        success: true,
        message: `Weekly PDF statement generated and emailed to ${user.email}.`,
        previewUrl: reportRes.previewUrl || "",
      });
    } else {
      return res.status(500).json({ success: false, message: "Failed to compile weekly report." });
    }
  } catch (error) {
    console.error("Trigger weekly report error:", error.message);
    res.status(500).json({ success: false, message: `Server error: ${error.message}` });
  }
};

/**
 * Manually trigger Monthly PDF statement generation and email dispatch.
 * POST /api/reports/trigger-monthly
 * Protected by JWT auth middleware — req.user.id is the logged-in user.
 */
export const triggerMonthlyReport = async (req, res) => {
  try {
    // Always fetch the latest user from MongoDB (not just the JWT payload)
    // This ensures updated profile emails are used, not stale token data.
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User session not found." });
    }

    const senderFrom = (process.env.EMAIL_USER && process.env.EMAIL_PASS)
      ? (process.env.EMAIL_FROM || `FinTrack Reports <${process.env.EMAIL_USER}>`)
      : "Ethereal Test Account";

    console.log(`[Trigger Monthly] Sending report from: ${senderFrom}`);
    console.log(`[Trigger Monthly] Sending report to:   ${user.email}`);

    const reportRes = await sendMonthlyPDFReport(user);

    if (reportRes && reportRes.success) {
      return res.json({
        success: true,
        message: `Monthly PDF statement generated and emailed to ${user.email}.`,
        previewUrl: reportRes.previewUrl || "",
      });
    } else {
      return res.status(500).json({ success: false, message: "Failed to compile monthly statement." });
    }
  } catch (error) {
    console.error("Trigger monthly report error:", error.message);
    res.status(500).json({ success: false, message: `Server error: ${error.message}` });
  }
};
