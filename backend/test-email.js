// test-email.js
// ─────────────────────────────────────────────────────────────
// Run from backend/ directory:
//   node test-email.js
//   node test-email.js weekly
//   node test-email.js monthly
// ─────────────────────────────────────────────────────────────
import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import User from "./models/User.js";
import { sendWeeklyPDFReport, sendMonthlyPDFReport, initTransporter } from "./services/emailReportService.js";

const reportType = process.argv[2] || "weekly";

const run = async () => {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  FinTrack — Email Test Script");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`  Report Type : ${reportType.toUpperCase()} PDF`);
  console.log(`  SMTP User   : ${process.env.EMAIL_USER || "⚠ Not set — using Ethereal"}`);
  console.log(`  Sender From : ${process.env.EMAIL_FROM || "⚠ Not set"}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  try {
    // 1. Connect to MongoDB
    console.log("📡 Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected.\n");

    // 2. Initialize SMTP transporter
    console.log("📮 Initializing SMTP transporter...");
    await initTransporter();
    console.log("");

    // 3. Find test user — the demo/admin user (change email below to test another user)
    const testEmail = process.argv[3] || "diykumarasinghe14@gmail.com";
    console.log(`🔍 Looking up user with email: ${testEmail}`);
    const user = await User.findOne({ email: testEmail });

    if (!user) {
      // Try first available user in DB
      console.log(`⚠  User not found with email: ${testEmail}`);
      console.log("   Trying first available user in database...");
      const firstUser = await User.findOne({});
      if (!firstUser) {
        console.error("❌ No users found in the database. Please seed accounts first.");
        process.exit(1);
      }
      console.log(`   Found user: ${firstUser.username} <${firstUser.email}>\n`);
      await sendReport(firstUser, reportType);
    } else {
      console.log(`✅ Found user: ${user.username} <${user.email}>\n`);
      await sendReport(user, reportType);
    }

  } catch (err) {
    console.error("\n❌ Test failed with error:");
    console.error(`   ${err.message}`);
    if (err.message.includes("535") || err.message.includes("Authentication")) {
      console.error("\n  ⚠  Gmail Authentication failed. Please check:");
      console.error("     1. EMAIL_USER is correct in .env");
      console.error("     2. EMAIL_PASS is 16-char App Password (no spaces)");
      console.error("     3. 2-Factor Authentication is enabled on the Gmail account");
      console.error("     4. App Password was generated for 'Mail' on the correct account");
      console.error("\n  🔗 Generate App Password:");
      console.error("     https://myaccount.google.com/apppasswords");
    }
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 MongoDB disconnected.");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    process.exit(0);
  }
};

const sendReport = async (user, type) => {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`  📤 Sending ${type.toUpperCase()} PDF Report`);
  console.log(`  From : ${process.env.EMAIL_FROM || "Ethereal Test"}`);
  console.log(`  To   : ${user.email}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

  let result;
  if (type === "monthly") {
    result = await sendMonthlyPDFReport(user);
  } else {
    result = await sendWeeklyPDFReport(user);
  }

  if (result && result.success) {
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("  ✅ EMAIL SENT SUCCESSFULLY!");
    console.log(`  📧 Check inbox: ${user.email}`);
    if (result.previewUrl) {
      console.log("\n  🔗 Ethereal Preview (click to view email):");
      console.log(`     ${result.previewUrl}`);
    }
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  } else {
    console.error("\n❌ Report send returned failure.");
  }
};

run();
