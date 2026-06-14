// services/cronService.js
import cron from "node-cron";
import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

let transporter;

/**
 * Initialize nodemailer transporter.
 * Automatically falls back to registering an Ethereal SMTP test account if
 * EMAIL_USER or EMAIL_PASS environment variables are not supplied.
 */
export const initTransporter = async () => {
  if (transporter) return transporter;

  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const host = process.env.EMAIL_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.EMAIL_PORT) || 587;

  if (user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
    console.log("Transporter initialized using environment SMTP credentials.");
  } else {
    console.log("No SMTP credentials found in .env. Registering Ethereal Test SMTP account...");
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log(`[Ethereal SMTP Ready] Ethereal credentials registered.`);
      console.log(`- Username: ${testAccount.user}`);
      console.log(`- Password: ${testAccount.pass}`);
    } catch (err) {
      console.error("Failed to register Ethereal SMTP account:", err.message);
    }
  }
  return transporter;
};

/**
 * Generate a PDF Statement Buffer for transactions during a given time period.
 */
export const generatePDFBuffer = (user, transactions, startDate, endDate) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const buffers = [];

      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      doc.on("error", (err) => reject(err));

      // 1. Header Section
      doc.fillColor("#1E293B").fontSize(24).text("FinTrack Statement", 50, 50, { bold: true });
      doc.fontSize(10).fillColor("#64748B").text("Personal Finance Ledger & Analytics Report", 50, 75);
      
      // Draw horizontal dividing line
      doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(50, 95).lineTo(545, 95).stroke();
      doc.moveDown(3);

      // 2. User & Statement info
      const startY = doc.y;
      doc.fillColor("#1E293B").fontSize(11).text("Account Statement For:", 50, startY, { bold: true });
      doc.fontSize(12).fillColor("#2563EB").text(user.username, 50, startY + 15, { bold: true });
      doc.fontSize(10).fillColor("#475569").text(`Registered Email: ${user.email}`, 50, startY + 32);

      const startStr = startDate.toISOString().split("T")[0];
      const endStr = endDate.toISOString().split("T")[0];
      doc.fillColor("#1E293B").fontSize(11).text("Statement Details:", 330, startY, { bold: true });
      doc.fontSize(10).fillColor("#475569").text(`Period: ${startStr} to ${endStr}`, 330, startY + 15);
      doc.text(`Generated Date: ${new Date().toISOString().split("T")[0]}`, 330, startY + 32);

      doc.moveDown(3.5);

      // 3. Financial Summary Block
      let totalIncome = 0;
      let totalExpenses = 0;
      transactions.forEach((t) => {
        if (t.type === "income") {
          totalIncome += t.amount;
        } else {
          totalExpenses += t.amount;
        }
      });
      const netSavings = totalIncome - totalExpenses;

      const summaryY = doc.y;
      // Background box
      doc.rect(50, summaryY, 495, 55).fill("#F8FAFC");
      
      // Box border
      doc.strokeColor("#F1F5F9").lineWidth(1).rect(50, summaryY, 495, 55).stroke();

      // Headers
      doc.fillColor("#64748B").fontSize(9).text("TOTAL INCOME", 75, summaryY + 12, { bold: true });
      doc.text("TOTAL EXPENSES", 245, summaryY + 12, { bold: true });
      doc.text("NET SAVINGS", 415, summaryY + 12, { bold: true });

      // Values
      doc.fillColor("#059669").fontSize(13).text(`Rs. ${totalIncome.toFixed(2)}`, 75, summaryY + 28, { bold: true });
      doc.fillColor("#DC2626").fontSize(13).text(`Rs. ${totalExpenses.toFixed(2)}`, 245, summaryY + 28, { bold: true });
      doc.fillColor(netSavings >= 0 ? "#2563EB" : "#DC2626").fontSize(13).text(`Rs. ${netSavings.toFixed(2)}`, 415, summaryY + 28, { bold: true });

      doc.y = summaryY + 75; // advance y position below the box
      doc.moveDown(1.5);

      // 4. Ledger details header
      doc.fillColor("#1E293B").fontSize(12).text("Detailed Transaction History", 50, doc.y, { bold: true });
      doc.moveDown(0.5);

      // Table Header Row
      let tableY = doc.y;
      doc.rect(50, tableY, 495, 20).fill("#1E293B");
      doc.fillColor("#FFFFFF").fontSize(8.5);
      doc.text("DATE", 60, tableY + 6, { bold: true });
      doc.text("TYPE", 140, tableY + 6, { bold: true });
      doc.text("CATEGORY", 205, tableY + 6, { bold: true });
      doc.text("DESCRIPTION", 300, tableY + 6, { bold: true });
      doc.text("AMOUNT (Rs.)", 460, tableY + 6, { align: "right", width: 75, bold: true });
      tableY += 20;

      // Table rows mapping
      if (transactions.length === 0) {
        doc.fillColor("#64748B").fontSize(9).text("No transactions logged in this period.", 50, tableY + 15, { align: "center", width: 495 });
      } else {
        transactions.forEach((t, i) => {
          // Page breaks
          if (tableY > 750) {
            doc.addPage();
            tableY = 50;
            // Draw Table Header again
            doc.rect(50, tableY, 495, 20).fill("#1E293B");
            doc.fillColor("#FFFFFF").fontSize(8.5);
            doc.text("DATE", 60, tableY + 6, { bold: true });
            doc.text("TYPE", 140, tableY + 6, { bold: true });
            doc.text("CATEGORY", 205, tableY + 6, { bold: true });
            doc.text("DESCRIPTION", 300, tableY + 6, { bold: true });
            doc.text("AMOUNT (Rs.)", 460, tableY + 6, { align: "right", width: 75, bold: true });
            tableY += 20;
          }

          // Shading rows
          if (i % 2 === 1) {
            doc.rect(50, tableY, 495, 18).fill("#F8FAFC");
          }

          doc.fillColor("#475569").fontSize(8);
          const tDate = new Date(t.date).toISOString().split("T")[0];
          doc.text(tDate, 60, tableY + 5);

          const isInc = t.type === "income";
          doc.fillColor(isInc ? "#059669" : "#DC2626").text(t.type.toUpperCase(), 140, tableY + 5, { bold: true });

          doc.fillColor("#475569").text(t.category, 205, tableY + 5);

          // Truncate descriptions if long
          const desc = t.description && t.description.length > 30 ? t.description.slice(0, 27) + "..." : (t.description || "-");
          doc.text(desc, 300, tableY + 5);

          doc.fillColor(isInc ? "#059669" : "#1E293B").text(`Rs. ${t.amount.toFixed(2)}`, 460, tableY + 5, { align: "right", width: 75 });

          tableY += 18;
        });
      }

      // Footer disclaimer
      doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(50, 770).lineTo(545, 770).stroke();
      doc.fillColor("#94A3B8").fontSize(7.5).text("This statement was automatically generated by FinTrack Personal Finance. All details are self-reported.", 50, 780, { align: "center", width: 495 });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Generate a CSV string of user transactions for the given period.
 */
export const generateCSVString = (transactions) => {
  let csv = "Date,Type,Category,Amount (Rs.),Description\n";
  transactions.forEach((t) => {
    const formattedDate = new Date(t.date).toISOString().split("T")[0];
    const sanitizedDesc = t.description ? `"${t.description.replace(/"/g, '""')}"` : '""';
    csv += `${formattedDate},${t.type},${t.category},${t.amount.toFixed(2)},${sanitizedDesc}\n`;
  });
  return csv;
};

/**
 * Send weekly CSV report to user.
 */
export const sendWeeklyCSVReport = async (user) => {
  const mailTransporter = await initTransporter();
  if (!mailTransporter) {
    console.error("Transporter not initialized. Cannot send email report.");
    return false;
  }

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 7);

  const transactions = await Transaction.find({
    userId: user._id,
    date: { $gte: startDate, $lte: endDate },
  }).sort({ date: -1 });

  const csvContent = generateCSVString(transactions);

  // Determine sender: branded EMAIL_FROM if Gmail creds present, else Ethereal account
  const senderFrom = (process.env.EMAIL_USER && process.env.EMAIL_PASS)
    ? (process.env.EMAIL_FROM || `FinTrack Reports <${process.env.EMAIL_USER}>`)
    : mailTransporter.options.auth.user;

  console.log(`[Weekly CSV] Sending report from: ${senderFrom}`);
  console.log(`[Weekly CSV] Sending report to:   ${user.email}`);

  const mailOptions = {
    from: senderFrom,
    to: user.email,
    subject: "Your Weekly FinTrack CSV Statement",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; color: #1E293B;">
        <h2 style="color: #2563EB;">Weekly Summary Report</h2>
        <p>Hello <strong>${user.username}</strong>,</p>
        <p>As per your preference, we have compiled your financial transactions logged over the last 7 days.</p>
        <p>Please find attached your weekly transaction report in CSV format.</p>
        <br/>
        <p style="font-size: 11px; color: #64748B;">If you wish to change your notification settings, please update your preferences in the Profile page.</p>
        <hr style="border: 0; border-top: 1px solid #E2E8F0; margin-top: 20px;"/>
        <p style="font-size: 11px; text-align: center; color: #94A3B8;">&copy; 2026 FinTrack. All rights reserved.</p>
      </div>
    `,
    attachments: [
      {
        filename: `FinTrack_Weekly_Statement_${new Date().toISOString().split("T")[0]}.csv`,
        content: csvContent,
      },
    ],
  };

  const info = await mailTransporter.sendMail(mailOptions);
  console.log(`Weekly report sent to ${user.email} (Message ID: ${info.messageId})`);
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log(`[Ethereal Preview URL] ${previewUrl}`);
  }
  return { success: true, previewUrl };
};

/**
 * Send monthly PDF statement to user.
 */
export const sendMonthlyPDFReport = async (user) => {
  const mailTransporter = await initTransporter();
  if (!mailTransporter) {
    console.error("Transporter not initialized. Cannot send email report.");
    return false;
  }

  const endDate = new Date();
  const startDate = new Date();
  startDate.setMonth(endDate.getMonth() - 1); // Previous month same day to now
  // For standard statements, let's pull previous month's exact span:
  // e.g. first of month to end of month. But for current query, we'll pull previous 30 days.
  startDate.setDate(endDate.getDate() - 30);

  const transactions = await Transaction.find({
    userId: user._id,
    date: { $gte: startDate, $lte: endDate },
  }).sort({ date: -1 });

  const pdfBuffer = await generatePDFBuffer(user, transactions, startDate, endDate);

  // Determine sender: branded EMAIL_FROM if Gmail creds present, else Ethereal account
  const senderFrom = (process.env.EMAIL_USER && process.env.EMAIL_PASS)
    ? (process.env.EMAIL_FROM || `FinTrack Reports <${process.env.EMAIL_USER}>`)
    : mailTransporter.options.auth.user;

  console.log(`[Monthly PDF] Sending report from: ${senderFrom}`);
  console.log(`[Monthly PDF] Sending report to:   ${user.email}`);

  const mailOptions = {
    from: senderFrom,
    to: user.email,
    subject: "Your Monthly FinTrack PDF Statement",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; color: #1E293B;">
        <h2 style="color: #2563EB;">Monthly Account Statement</h2>
        <p>Hello <strong>${user.username}</strong>,</p>
        <p>Your monthly account statement for the period of <strong>${startDate.toISOString().split("T")[0]}</strong> to <strong>${endDate.toISOString().split("T")[0]}</strong> has been compiled.</p>
        <p>A professional analytical report has been generated in PDF format and is attached to this email.</p>
        <p>Summary of transactions included in PDF:</p>
        <ul>
          <li>Total Transactions: ${transactions.length}</li>
        </ul>
        <br/>
        <p style="font-size: 11px; color: #64748B;">If you wish to change your notification settings, please update your preferences in the Profile page.</p>
        <hr style="border: 0; border-top: 1px solid #E2E8F0; margin-top: 20px;"/>
        <p style="font-size: 11px; text-align: center; color: #94A3B8;">&copy; 2026 FinTrack. All rights reserved.</p>
      </div>
    `,
    attachments: [
      {
        filename: `FinTrack_Monthly_Statement_${new Date().toISOString().split("T")[0]}.pdf`,
        content: pdfBuffer,
      },
    ],
  };

  const info = await mailTransporter.sendMail(mailOptions);
  console.log(`Monthly PDF statement sent to ${user.email} (Message ID: ${info.messageId})`);
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log(`[Ethereal Preview URL] ${previewUrl}`);
  }
  return { success: true, previewUrl };
};

/**
 * Initialize background cron scheduler jobs.
 */
export const startCronJobs = () => {
  // Initialize SMTP client on start
  initTransporter().catch((err) => console.error("Cron Transporter Init Error:", err.message));

  // 1. Weekly Job: Runs every Sunday midnight (00:00)
  // Pattern: "0 0 * * 0"
  cron.schedule("0 0 * * 0", async () => {
    console.log("[CRON] Running weekly summary CSV reports dispatcher...");
    try {
      const users = await User.find({ weeklyReportsEnabled: true });
      for (const user of users) {
        await sendWeeklyCSVReport(user).catch((err) =>
          console.error(`Failed sending weekly CSV to ${user.email}:`, err.message)
        );
      }
    } catch (error) {
      console.error("[CRON ERROR] Weekly report dispatcher crash:", error.message);
    }
  });

  // 2. Monthly Job: Runs 1st day of every month at midnight (00:00)
  // Pattern: "0 0 1 * *"
  cron.schedule("0 0 1 * *", async () => {
    console.log("[CRON] Running monthly PDF statement dispatcher...");
    try {
      const users = await User.find({ monthlyReportsEnabled: true });
      for (const user of users) {
        await sendMonthlyPDFReport(user).catch((err) =>
          console.error(`Failed sending monthly PDF to ${user.email}:`, err.message)
        );
      }
    } catch (error) {
      console.error("[CRON ERROR] Monthly PDF dispatcher crash:", error.message);
    }
  });

  console.log("Cron schedulers initialized successfully:");
  console.log("- Weekly CSV reports: Sunday 00:00 midnight");
  console.log("- Monthly PDF reports: 1st of month 00:00 midnight");
};
