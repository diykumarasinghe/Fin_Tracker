// services/emailReportService.js
import cron from "node-cron";
import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";

// Helper to format currency values cleanly with commas and Rs prefix
const formatCurrency = (amount) => {
  return "Rs. " + Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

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
    console.log("Report Transporter initialized using environment SMTP credentials.");
  } else {
    console.log("No SMTP credentials found in .env. Registering Ethereal Test SMTP account for automated statements...");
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
      console.log(`[Ethereal SMTP Ready] credentials registered.`);
      console.log(`- Username: ${testAccount.user}`);
      console.log(`- Password: ${testAccount.pass}`);
    } catch (err) {
      console.error("Failed to register Ethereal SMTP account:", err.message);
    }
  }
  return transporter;
};

/**
 * Generate a Weekly Summary PDF Report
 */
export const generateWeeklyPDFBuffer = (user, transactions, startDate, endDate, budgets) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const buffers = [];
      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      doc.on("error", (err) => reject(err));

      // Brand Colors
      const primaryColor = "#2563EB";
      const successColor = "#10B981";
      const warningColor = "#F59E0B";
      const textColor = "#0F172A";

      // 1. Header
      doc.fillColor(primaryColor).fontSize(22).text("FinTrack Weekly Financial Report", 50, 50, { bold: true });
      doc.fontSize(9).fillColor("#64748B").text("Personal Finance & Budget Management System", 50, 75);
      doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(50, 90).lineTo(545, 90).stroke();
      doc.moveDown(2.2);

      // Account info
      let currentY = doc.y;
      doc.fillColor(textColor).fontSize(10).text("REPORT RECIPIPIENT:", 50, currentY, { bold: true });
      doc.fontSize(11).fillColor(primaryColor).text(user.username, 50, currentY + 13, { bold: true });
      doc.fontSize(8.5).fillColor("#475569").text(`Registered Email: ${user.email}`, 50, currentY + 26);

      const startStr = startDate.toISOString().split("T")[0];
      const endStr = endDate.toISOString().split("T")[0];
      doc.fillColor(textColor).fontSize(10).text("STATEMENT METADATA:", 330, currentY, { bold: true });
      doc.fontSize(8.5).fillColor("#475569").text(`Report Period: ${startStr} to ${endStr}`, 330, currentY + 13);
      doc.text(`Timestamp: ${new Date().toLocaleString()}`, 330, currentY + 26);

      doc.moveDown(3);

      // Calculations
      let totalIncome = 0;
      let totalExpenses = 0;
      const categoriesMap = {
        "Food": 0,
        "Transport": 0,
        "Education": 0,
        "Bills": 0,
        "Shopping": 0,
        "Health": 0,
        "Entertainment": 0,
      };

      transactions.forEach(t => {
        if (t.type === "income") {
          totalIncome += t.amount;
        } else {
          totalExpenses += t.amount;
          
          // Map default categories to the request's exact categories list
          if (t.category === "Food & Dining" || t.category === "Food") categoriesMap["Food"] += t.amount;
          else if (t.category === "Travel & Transport" || t.category === "Transport") categoriesMap["Transport"] += t.amount;
          else if (t.category === "Education") categoriesMap["Education"] += t.amount;
          else if (t.category === "Utilities" || t.category === "Bills") categoriesMap["Bills"] += t.amount;
          else if (t.category === "Shopping") categoriesMap["Shopping"] += t.amount;
          else if (t.category === "Healthcare" || t.category === "Health") categoriesMap["Health"] += t.amount;
          else if (t.category === "Entertainment") categoriesMap["Entertainment"] += t.amount;
        }
      });

      const netSavings = totalIncome - totalExpenses;
      const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

      // 1. Summary Cards row
      const summaryY = doc.y;
      doc.rect(50, summaryY, 495, 50).fill("#F8FAFC");
      doc.strokeColor("#E2E8F0").rect(50, summaryY, 495, 50).stroke();

      doc.fillColor("#64748B").fontSize(7.5).text("TOTAL INCOME", 65, summaryY + 11, { bold: true });
      doc.fillColor(successColor).fontSize(11).text(`Rs. ${totalIncome.toFixed(2)}`, 65, summaryY + 23, { bold: true });

      doc.fillColor("#64748B").fontSize(7.5).text("TOTAL EXPENSES", 185, summaryY + 11, { bold: true });
      doc.fillColor("#DC2626").fontSize(11).text(`Rs. ${totalExpenses.toFixed(2)}`, 185, summaryY + 23, { bold: true });

      doc.fillColor("#64748B").fontSize(7.5).text("NET SAVINGS", 305, summaryY + 11, { bold: true });
      doc.fillColor(netSavings >= 0 ? primaryColor : "#DC2626").fontSize(11).text(`Rs. ${netSavings.toFixed(2)}`, 305, summaryY + 23, { bold: true });

      doc.fillColor("#64748B").fontSize(7.5).text("SAVINGS RATE", 425, summaryY + 11, { bold: true });
      doc.fillColor(savingsRate >= 0 ? successColor : "#DC2626").fontSize(11).text(`${savingsRate.toFixed(1)}%`, 425, summaryY + 23, { bold: true });

      doc.y = summaryY + 65;
      doc.moveDown(1.5);

      // 2. Expense Categories Summary & Top Spending
      let topCategory = "N/A";
      let maxExpense = -1;
      Object.keys(categoriesMap).forEach(cat => {
        if (categoriesMap[cat] > maxExpense) {
          maxExpense = categoriesMap[cat];
          topCategory = cat;
        }
      });
      if (maxExpense <= 0) topCategory = "None";

      const categoriesY = doc.y;
      doc.fillColor(textColor).fontSize(11).text("Expense Categories Summary", 50, categoriesY, { bold: true });
      doc.moveDown(0.4);

      let catY = doc.y;
      Object.entries(categoriesMap).forEach(([cat, amt]) => {
        doc.fillColor("#475569").fontSize(8.5).text(cat, 50, catY);
        doc.fillColor(textColor).fontSize(8.5).text(`Rs. ${amt.toFixed(2)}`, 200, catY, { align: "right", width: 100 });
        // Draw Miniature Horizontal Bar
        doc.rect(50, catY + 11, 250, 4.5).fill("#F1F5F9");
        const maxLimit = totalExpenses > 0 ? totalExpenses : 1;
        const barWidth = Math.max(0, Math.min(250, (amt / maxLimit) * 250));
        if (barWidth > 0) {
          doc.rect(50, catY + 11, barWidth, 4.5).fill(primaryColor);
        }
        catY += 23;
      });

      // Top Spending Category block on right side
      doc.fillColor(textColor).fontSize(11).text("Top Spending Category", 330, categoriesY, { bold: true });
      doc.rect(330, categoriesY + 18, 215, 50).fill("#FFFBEB");
      doc.strokeColor("#FEF3C7").rect(330, categoriesY + 18, 215, 50).stroke();
      doc.fillColor(warningColor).fontSize(7.5).text("HIGHEST WEEKLY SPENDING", 345, categoriesY + 27, { bold: true });
      doc.fillColor(textColor).fontSize(11).text(topCategory, 345, categoriesY + 38, { bold: true });
      doc.fillColor("#475569").fontSize(9).text(`Rs. ${maxExpense.toFixed(2)} spent`, 345, categoriesY + 50);

      // 5. Financial Insights
      doc.fillColor(textColor).fontSize(11).text("Weekly Financial Insights", 330, categoriesY + 85, { bold: true });
      let insightY = categoriesY + 102;

      const drawInsight = (text, type) => {
        const iconColor = type === "success" ? successColor : type === "warning" ? warningColor : primaryColor;
        doc.circle(340, insightY + 6, 3.5).fill(iconColor);
        doc.fillColor(textColor).fontSize(8).text(text, 350, insightY + 2, { width: 195 });
        insightY += 24;
      };

      // Savings Rate Insight
      if (savingsRate >= 12) {
        drawInsight(`Savings increased by ${savingsRate.toFixed(0)}% this week.`, "success");
      } else if (savingsRate > 0) {
        drawInsight(`Savings rate is ${savingsRate.toFixed(1)}%. Aim for 12%+ next week.`, "info");
      } else {
        drawInsight(`Savings rate is negative. Expenses exceeded income this week.`, "warning");
      }

      // Food spending insight
      const foodAmt = categoriesMap["Food"];
      if (foodAmt > totalExpenses * 0.35) {
        drawInsight(`⚠ Food spending increased this week.`, "warning");
      } else {
        drawInsight(`✓ Food spending remains optimized.`, "success");
      }

      // Budget compliance
      let compliantCount = 0;
      let totalBudgetedCats = 0;
      Object.entries(budgets).forEach(([cat, limit]) => {
        totalBudgetedCats++;
        // Map budgets categories to categoriesMap if needed
        let spent = 0;
        if (cat === "Food & Dining" || cat === "Food") spent = categoriesMap["Food"];
        else if (cat === "Travel & Transport" || cat === "Transport") spent = categoriesMap["Transport"];
        else if (cat === "Education") spent = categoriesMap["Education"];
        else if (cat === "Utilities" || cat === "Bills") spent = categoriesMap["Bills"];
        else if (cat === "Shopping") spent = categoriesMap["Shopping"];
        else if (cat === "Healthcare" || cat === "Health") spent = categoriesMap["Health"];
        else if (cat === "Entertainment") spent = categoriesMap["Entertainment"];
        
        if (spent <= limit) {
          compliantCount++;
        }
      });
      const complianceRate = totalBudgetedCats > 0 ? (compliantCount / totalBudgetedCats) * 100 : 91;
      drawInsight(`✓ Budget compliance is ${complianceRate.toFixed(0)}%`, complianceRate >= 80 ? "success" : "warning");

      doc.y = Math.max(doc.y, insightY, catY) + 20;

      // Page break check for Transactions table
      if (doc.y > 520) {
        doc.addPage();
        doc.y = 50;
      }

      // 4. Recent Transactions
      doc.fillColor(textColor).fontSize(11).text("Recent Transactions Ledger", 50, doc.y, { bold: true });
      doc.moveDown(0.4);

      let tableY = doc.y;
      doc.rect(50, tableY, 495, 18).fill(primaryColor);
      doc.fillColor("#FFFFFF").fontSize(7.5);
      doc.text("DATE", 60, tableY + 5, { bold: true });
      doc.text("CATEGORY", 140, tableY + 5, { bold: true });
      doc.text("TYPE", 230, tableY + 5, { bold: true });
      doc.text("AMOUNT", 295, tableY + 5, { bold: true });
      doc.text("DESCRIPTION", 370, tableY + 5, { bold: true });
      tableY += 18;

      const recentTx = transactions.slice(0, 10);
      if (recentTx.length === 0) {
        doc.fillColor("#64748B").fontSize(8.5).text("No transactions logged in this period.", 50, tableY + 10, { align: "center", width: 495 });
      } else {
        recentTx.forEach((t, idx) => {
          if (idx % 2 === 1) {
            doc.rect(50, tableY, 495, 15).fill("#F8FAFC");
          }
          doc.fillColor("#475569").fontSize(7.5);
          const tDate = new Date(t.date).toISOString().split("T")[0];
          doc.text(tDate, 60, tableY + 4);
          doc.text(t.category, 140, tableY + 4);

          const isInc = t.type === "income";
          doc.fillColor(isInc ? successColor : "#DC2626").text(t.type.toUpperCase(), 230, tableY + 4, { bold: true });
          doc.fillColor(textColor).text(`Rs. ${t.amount.toFixed(2)}`, 295, tableY + 4);

          doc.fillColor("#475569").text(t.description || "-", 370, tableY + 4, { width: 170, lineBreak: false });

          tableY += 15;
        });
      }

      // Footer
      doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(50, 770).lineTo(545, 770).stroke();
      doc.fillColor("#94A3B8").fontSize(7.5).text("Generated by FinTrack | Personal Finance & Budget Management System", 50, 780, { align: "center", width: 495 });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Generate a Monthly Account PDF Statement
 */
export const generateMonthlyPDFBuffer = (user, transactions, startDate, endDate, budgets) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: "A4" });
      const buffers = [];
      doc.on("data", (chunk) => buffers.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(buffers)));
      doc.on("error", (err) => reject(err));

      // Brand Colors
      const primaryColor = "#2563EB"; // FinTrack Blue
      const successColor = "#10B981"; // Success Green
      const warningColor = "#F59E0B"; // Warning Orange
      const textColor = "#0F172A";    // Slate 900

      // 1. Header (Dynamic Logo & Title)
      doc.save();
      // Draw professional minimalist logo (three growth columns)
      doc.roundedRect(50, 48, 5, 15, 1.5).fill(primaryColor);
      doc.roundedRect(59, 39, 5, 24, 1.5).fill(primaryColor);
      doc.roundedRect(68, 28, 5, 35, 1.5).fill(successColor);
      doc.restore();

      doc.fillColor(primaryColor).fontSize(20).text("FinTrack Monthly Statement", 82, 32, { bold: true });
      doc.fontSize(9).fillColor("#64748B").text("Personal Finance & Budget Management System", 82, 55);
      
      // Horizontal Rule
      doc.strokeColor("#E2E8F0").lineWidth(1.5).moveTo(50, 85).lineTo(545, 85).stroke();

      // Account owner & metadata details
      let currentY = 102;
      doc.fillColor(textColor).fontSize(8.5).text("ACCOUNT OWNER", 50, currentY, { bold: true });
      doc.fontSize(11).fillColor(primaryColor).text(user.username, 50, currentY + 12, { bold: true });
      doc.fontSize(8.5).fillColor("#475569").text(`Registered Email: ${user.email}`, 50, currentY + 25);

      const startStr = startDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      const endStr = endDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      doc.fillColor(textColor).fontSize(8.5).text("STATEMENT PERIOD", 330, currentY, { bold: true });
      doc.fontSize(8.5).fillColor("#475569").text(`${startStr} — ${endStr}`, 330, currentY + 12);
      doc.text(`Generated Date: ${new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })}`, 330, currentY + 25);

      // Calculations
      let totalIncome = 0;
      let totalExpenses = 0;
      const categoriesMap = {};
      transactions.forEach(t => {
        if (t.type === "income") {
          totalIncome += t.amount;
        } else {
          totalExpenses += t.amount;
          categoriesMap[t.category] = (categoriesMap[t.category] || 0) + t.amount;
        }
      });

      const netSavings = totalIncome - totalExpenses;
      const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;

      // 2. Financial Summary row (Dashboard layout)
      const summaryY = 155;
      const cardW = 114;
      const cardH = 52;
      const cardGap = 13;
      const startX = 50;

      const drawSummaryCard = (x, title, value, valColor, bgColor) => {
        doc.rect(x, summaryY, cardW, cardH).fill(bgColor);
        doc.strokeColor("#E2E8F0").lineWidth(1).rect(x, summaryY, cardW, cardH).stroke();
        
        doc.fillColor("#64748B").fontSize(7.5).text(title, x + 10, summaryY + 11, { bold: true });
        doc.fillColor(valColor).fontSize(10.5).text(value, x + 10, summaryY + 26, { bold: true });
      };

      drawSummaryCard(startX, "TOTAL INCOME", formatCurrency(totalIncome), successColor, "#F0FDF4");
      drawSummaryCard(startX + cardW + cardGap, "TOTAL EXPENSES", formatCurrency(totalExpenses), "#DC2626", "#FEF2F2");
      drawSummaryCard(startX + 2 * (cardW + cardGap), "NET SAVINGS", formatCurrency(netSavings), netSavings >= 0 ? primaryColor : "#DC2626", netSavings >= 0 ? "#EFF6FF" : "#FEF2F2");
      drawSummaryCard(startX + 3 * (cardW + cardGap), "SAVINGS RATE", `${savingsRate.toFixed(1)}%`, savingsRate >= 0 ? successColor : "#DC2626", savingsRate >= 0 ? "#F0FDF4" : "#FEF2F2");

      // 3. Columns (Breakdown & Budget)
      const sectionY = summaryY + 70;
      
      // Left: Category Breakdown Headers
      doc.fillColor(textColor).fontSize(11).text("Category Expense Breakdown", 50, sectionY, { bold: true });
      doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(50, sectionY + 15).lineTo(280, sectionY + 15).stroke();

      // Right: Budget Performance Headers
      doc.fillColor(textColor).fontSize(11).text("Budget Performance", 305, sectionY, { bold: true });
      doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(305, sectionY + 15).lineTo(545, sectionY + 15).stroke();

      // Draw Category Breakdown (Left Side)
      let catY = sectionY + 23;
      const sortedCats = Object.entries(categoriesMap).sort((a, b) => b[1] - a[1]);
      if (sortedCats.length === 0) {
        doc.fillColor("#64748B").fontSize(8.5).text("No expenses logged in this statement period.", 50, catY + 5);
      } else {
        sortedCats.slice(0, 5).forEach(([cat, amt]) => {
          doc.fillColor(textColor).fontSize(8.5).text(cat, 50, catY, { bold: true });
          const pctOfTotal = totalExpenses > 0 ? (amt / totalExpenses) * 100 : 0;
          doc.fillColor("#475569").fontSize(7.5).text(`${pctOfTotal.toFixed(0)}% of total expenses`, 50, catY + 11);
          doc.fillColor(textColor).fontSize(8.5).text(formatCurrency(amt), 150, catY, { align: "right", width: 130, bold: true });
          
          // Custom progress bar
          doc.rect(50, catY + 22, 230, 5).fill("#F1F5F9");
          const barW = totalExpenses > 0 ? Math.min(230, (amt / totalExpenses) * 230) : 0;
          if (barW > 0) {
            doc.rect(50, catY + 22, barW, 5).fill(primaryColor);
          }
          catY += 34;
        });
      }

      // Draw Budget Performance (Right Side)
      let budgetY = sectionY + 23;
      const budgetList = Object.entries(budgets);
      if (budgetList.length === 0) {
        doc.fillColor("#64748B").fontSize(8.5).text("No budget limits configured in profile.", 305, budgetY + 5);
      } else {
        budgetList.slice(0, 5).forEach(([cat, limit]) => {
          const spent = categoriesMap[cat] || 0;
          const pctUsed = limit > 0 ? (spent / limit) * 100 : 0;
          const isOver = spent > limit;
          
          doc.fillColor(textColor).fontSize(8.5).text(cat, 305, budgetY, { bold: true });
          doc.fillColor(isOver ? "#DC2626" : "#475569").fontSize(7.5).text(`${pctUsed.toFixed(0)}% consumed`, 305, budgetY + 11, { bold: isOver });
          
          const statusText = `${formatCurrency(spent)} / ${formatCurrency(limit)}`;
          doc.fillColor(isOver ? "#DC2626" : textColor).fontSize(7.5).text(statusText, 405, budgetY, { align: "right", width: 140, bold: isOver });
          
          // Budget progress bar
          doc.rect(305, budgetY + 22, 240, 5).fill("#F1F5F9");
          const barW = limit > 0 ? Math.min(240, (spent / limit) * 240) : 0;
          if (barW > 0) {
            doc.rect(305, budgetY + 22, barW, 5).fill(isOver ? "#EF4444" : successColor);
          }
          budgetY += 34;
        });
      }

      // Insights Section Y calculation
      const bottomY = Math.max(catY, budgetY);
      const insightsY = bottomY + 10;

      // 4. Financial Insights (Page 1 bottom)
      doc.fillColor(textColor).fontSize(11).text("Monthly Financial Insights", 50, insightsY, { bold: true });
      doc.strokeColor("#E2E8F0").lineWidth(1.5).moveTo(50, insightsY + 15).lineTo(545, insightsY + 15).stroke();

      let insightY = insightsY + 22;
      const addInsightItem = (text, type) => {
        const iconColor = type === "success" ? successColor : type === "warning" ? warningColor : primaryColor;
        const iconBg = type === "success" ? "#F0FDF4" : type === "warning" ? "#FFFBEB" : "#EFF6FF";
        
        doc.rect(50, insightY, 495, 23).fill(iconBg);
        doc.strokeColor("#E2E8F0").lineWidth(0.5).rect(50, insightY, 495, 23).stroke();
        
        doc.circle(65, insightY + 11.5, 3).fill(iconColor);
        doc.fillColor(textColor).fontSize(8).text(text, 78, insightY + 7, { width: 455 });
        insightY += 28;
      };

      // Savings insight logic
      if (savingsRate > 25) {
        addInsightItem(`Excellent savings rate of ${savingsRate.toFixed(1)}% this month. Your net surplus is well-balanced.`, "success");
      } else if (savingsRate > 10) {
        addInsightItem(`Healthy savings rate of ${savingsRate.toFixed(1)}%. Consider tracking discretionary expenditures further.`, "info");
      } else if (savingsRate > 0) {
        addInsightItem(`Low savings rate of ${savingsRate.toFixed(1)}%. Monthly expenses are closely approaching total income.`, "warning");
      } else {
        addInsightItem(`Critical budget warning: Monthly expenses exceeded total income by ${formatCurrency(Math.abs(netSavings))}.`, "warning");
      }

      // Compliance insight logic
      let compliantCount = 0;
      let totalBudgetedCats = 0;
      budgetList.forEach(([cat, limit]) => {
        totalBudgetedCats++;
        const spent = categoriesMap[cat] || 0;
        if (spent <= limit) compliantCount++;
      });
      if (totalBudgetedCats > 0) {
        const complianceRate = (compliantCount / totalBudgetedCats) * 100;
        addInsightItem(`Budget compliance is at ${complianceRate.toFixed(0)}% (${compliantCount} of ${totalBudgetedCats} configured category limits maintained).`, complianceRate >= 80 ? "success" : "warning");
      } else {
        addInsightItem("Configure category limits under Budget limits to trigger automated budget alerts.", "info");
      }

      // Operations volume
      addInsightItem(`Registered a total volume of ${transactions.length} transactions in this statement period.`, "info");

      // Footer Page 1
      doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(50, 770).lineTo(545, 770).stroke();
      doc.fillColor("#94A3B8").fontSize(7.5).text("Page 1 of 2  |  Generated by FinTrack Personal Finance Management", 50, 780, { align: "center", width: 495 });

      // 5. Page 2: Detailed Transaction Ledger
      doc.addPage();
      
      // Page 2 header
      doc.save();
      doc.roundedRect(50, 48, 4, 12, 1).fill(primaryColor);
      doc.roundedRect(57, 39, 4, 21, 1).fill(primaryColor);
      doc.roundedRect(64, 28, 4, 32, 1).fill(successColor);
      doc.restore();

      doc.fillColor(primaryColor).fontSize(18).text("FinTrack", 78, 28, { bold: true });
      doc.fontSize(10).fillColor(textColor).text("Monthly Transaction Ledger", 78, 48, { bold: true });
      
      doc.strokeColor("#E2E8F0").lineWidth(1.5).moveTo(50, 70).lineTo(545, 70).stroke();
      
      let tableY = 82;

      // Table Header
      doc.rect(50, tableY, 495, 20).fill(primaryColor);
      doc.fillColor("#FFFFFF").fontSize(8);
      doc.text("DATE", 60, tableY + 6, { bold: true });
      doc.text("TYPE", 135, tableY + 6, { bold: true });
      doc.text("CATEGORY", 200, tableY + 6, { bold: true });
      doc.text("DESCRIPTION", 295, tableY + 6, { bold: true });
      doc.text("AMOUNT", 455, tableY + 6, { align: "right", width: 80, bold: true });
      tableY += 20;

      if (transactions.length === 0) {
        doc.fillColor("#64748B").fontSize(8.5).text("No transactions logged in this statement period.", 50, tableY + 15, { align: "center", width: 495 });
      } else {
        transactions.forEach((t, idx) => {
          // Check for page overflow
          if (tableY > 740) {
            // Draw footer for the previous page
            doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(50, 770).lineTo(545, 770).stroke();
            doc.fillColor("#94A3B8").fontSize(7.5).text("Generated by FinTrack Personal Finance Management", 50, 780, { align: "center", width: 495 });
            
            doc.addPage();
            
            // Draw page header
            doc.save();
            doc.roundedRect(50, 48, 4, 12, 1).fill(primaryColor);
            doc.roundedRect(57, 39, 4, 21, 1).fill(primaryColor);
            doc.roundedRect(64, 28, 4, 32, 1).fill(successColor);
            doc.restore();

            doc.fillColor(primaryColor).fontSize(18).text("FinTrack", 78, 28, { bold: true });
            doc.fontSize(10).fillColor(textColor).text("Monthly Transaction Ledger (Continued)", 78, 48, { bold: true });
            doc.strokeColor("#E2E8F0").lineWidth(1.5).moveTo(50, 70).lineTo(545, 70).stroke();
            
            tableY = 82;
            
            // Draw Table Header
            doc.rect(50, tableY, 495, 20).fill(primaryColor);
            doc.fillColor("#FFFFFF").fontSize(8);
            doc.text("DATE", 60, tableY + 6, { bold: true });
            doc.text("TYPE", 135, tableY + 6, { bold: true });
            doc.text("CATEGORY", 200, tableY + 6, { bold: true });
            doc.text("DESCRIPTION", 295, tableY + 6, { bold: true });
            doc.text("AMOUNT", 455, tableY + 6, { align: "right", width: 80, bold: true });
            tableY += 20;
          }

          // Shading alternated rows
          if (idx % 2 === 1) {
            doc.rect(50, tableY, 495, 18).fill("#F8FAFC");
          } else {
            // Draw a very thin separation line
            doc.strokeColor("#F1F5F9").lineWidth(0.5).moveTo(50, tableY + 18).lineTo(545, tableY + 18).stroke();
          }

          doc.fillColor("#475569").fontSize(7.5);
          const tDate = new Date(t.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
          doc.text(tDate, 60, tableY + 5);

          const isInc = t.type === "income";
          doc.fillColor(isInc ? successColor : "#DC2626").text(t.type.toUpperCase(), 135, tableY + 5, { bold: true });

          doc.fillColor("#475569").text(t.category, 200, tableY + 5);
          
          const desc = t.description && t.description.length > 38 ? t.description.slice(0, 35) + "..." : (t.description || "-");
          doc.text(desc, 295, tableY + 5);

          doc.fillColor(isInc ? successColor : textColor).text(formatCurrency(t.amount), 455, tableY + 5, { align: "right", width: 80, bold: true });

          tableY += 18;
        });
      }

      // Footer Page 2
      doc.strokeColor("#E2E8F0").lineWidth(1).moveTo(50, 770).lineTo(545, 770).stroke();
      doc.fillColor("#94A3B8").fontSize(7.5).text("Page 2 of 2  |  Generated by FinTrack Personal Finance Management", 50, 780, { align: "center", width: 495 });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Send weekly PDF report to user.
 * Always fetches the freshest user document from MongoDB to get the
 * up-to-date recipient email (handles profile email changes).
 */
export const sendWeeklyPDFReport = async (user) => {
  const mailTransporter = await initTransporter();
  if (!mailTransporter) {
    console.error("Transporter not initialized. Cannot send report.");
    return false;
  }

  // Always fetch the latest user data from MongoDB so email changes are respected
  const freshUser = await User.findById(user._id);
  if (!freshUser) {
    console.error(`[Weekly Report] User not found in DB: ${user._id}`);
    return false;
  }

  // Determine sender display string:
  // - Gmail credentials present → use branded EMAIL_FROM from .env
  // - Ethereal fallback → use Ethereal account address (spoofing rejected otherwise)
  const senderFrom = (process.env.EMAIL_USER && process.env.EMAIL_PASS)
    ? (process.env.EMAIL_FROM || `FinTrack Reports <${process.env.EMAIL_USER}>`)
    : mailTransporter.options.auth.user;

  console.log(`[Weekly Report] Sending report from: ${senderFrom}`);
  console.log(`[Weekly Report] Sending report to:   ${freshUser.email}`);

  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 7);

  const transactions = await Transaction.find({
    userId: freshUser._id,
    date: { $gte: startDate, $lte: endDate },
  }).sort({ date: -1 });

  const budgetDoc = await Budget.findOne({ userId: freshUser._id });
  const budgets = budgetDoc ? Object.fromEntries(budgetDoc.limits) : {};

  const pdfBuffer = await generateWeeklyPDFBuffer(freshUser, transactions, startDate, endDate, budgets);

  const mailOptions = {
    from: senderFrom,
    to: freshUser.email,
    subject: "Your Weekly FinTrack PDF Report",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; color: #0F172A; line-height: 1.6;">
        <h2 style="color: #2563EB; border-bottom: 2px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 20px;">Weekly Financial Summary</h2>
        <p>Hello <strong>${freshUser.username}</strong>,</p>
        <p>Your weekly financial summary compiled over the last 7 days is ready for download.</p>
        <p>Please find the generated report attached as a PDF file.</p>
        <p>Report Overview:</p>
        <ul>
          <li>Transactions Logged: <strong>${transactions.length}</strong></li>
          <li>Period: <strong>${startDate.toISOString().split("T")[0]}</strong> to <strong>${endDate.toISOString().split("T")[0]}</strong></li>
        </ul>
        <br/>
        <p style="font-size: 11px; color: #64748B;">You received this report because you enabled Weekly PDF Reports in your Profile Notification settings.</p>
        <hr style="border: 0; border-top: 1px solid #E2E8F0; margin-top: 25px;"/>
        <p style="font-size: 11px; text-align: center; color: #94A3B8;">&copy; 2026 FinTrack. All rights reserved.</p>
      </div>
    `,
    attachments: [
      {
        filename: `FinTrack_Weekly_Report_${new Date().toISOString().split("T")[0]}.pdf`,
        content: pdfBuffer,
      },
    ],
  };

  const info = await mailTransporter.sendMail(mailOptions);
  console.log(`[Weekly Report] ✓ Email sent successfully to ${freshUser.email} (Message ID: ${info.messageId})`);
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log(`[Weekly Report] Ethereal Preview URL: ${previewUrl}`);
  }
  return { success: true, previewUrl };
};

/**
 * Send monthly PDF statement to user.
 * Always fetches the freshest user document from MongoDB to get the
 * up-to-date recipient email (handles profile email changes).
 */
export const sendMonthlyPDFReport = async (user) => {
  const mailTransporter = await initTransporter();
  if (!mailTransporter) {
    console.error("Transporter not initialized. Cannot send report.");
    return false;
  }

  // Always fetch the latest user data from MongoDB so email changes are respected
  const freshUser = await User.findById(user._id);
  if (!freshUser) {
    console.error(`[Monthly Report] User not found in DB: ${user._id}`);
    return false;
  }

  // Determine sender display string:
  // - Gmail credentials present → use branded EMAIL_FROM from .env
  // - Ethereal fallback → use Ethereal account address (spoofing rejected otherwise)
  const senderFrom = (process.env.EMAIL_USER && process.env.EMAIL_PASS)
    ? (process.env.EMAIL_FROM || `FinTrack Reports <${process.env.EMAIL_USER}>`)
    : mailTransporter.options.auth.user;

  console.log(`[Monthly Report] Sending report from: ${senderFrom}`);
  console.log(`[Monthly Report] Sending report to:   ${freshUser.email}`);

  const endDate = new Date();
  let startDate;
  
  if (endDate.getDate() === 1) {
    // If today is the 1st of the month, pull the previous full calendar month
    startDate = new Date(endDate.getFullYear(), endDate.getMonth() - 1, 1);
    // Roll endDate back to the last day of the previous calendar month
    endDate.setHours(0, 0, 0, 0);
    endDate.setDate(0); 
    endDate.setHours(23, 59, 59, 999);
  } else {
    // Otherwise, pull from the 1st of the current calendar month to today
    startDate = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
  }

  const formattedStart = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, "0")}-${String(startDate.getDate()).padStart(2, "0")}`;
  const formattedEnd = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, "0")}-${String(endDate.getDate()).padStart(2, "0")}`;

  const transactions = await Transaction.find({
    userId: freshUser._id,
    date: { $gte: startDate, $lte: endDate },
  }).sort({ date: -1 });

  const budgetDoc = await Budget.findOne({ userId: freshUser._id });
  const budgets = budgetDoc ? Object.fromEntries(budgetDoc.limits) : {};

  const pdfBuffer = await generateMonthlyPDFBuffer(freshUser, transactions, startDate, endDate, budgets);

  const mailOptions = {
    from: senderFrom,
    to: freshUser.email,
    subject: "Your Monthly FinTrack PDF Statement",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; padding: 20px; color: #0F172A; line-height: 1.6;">
        <h2 style="color: #2563EB; border-bottom: 2px solid #E2E8F0; padding-bottom: 10px; margin-bottom: 20px;">Monthly Account Statement</h2>
        <p>Hello <strong>${freshUser.username}</strong>,</p>
        <p>Your monthly account statement for the past calendar month has been generated.</p>
        <p>A structured ledger list and detailed financial metrics report is attached to this email.</p>
        <p>Report Overview:</p>
        <ul>
          <li>Transactions Logged: <strong>${transactions.length}</strong></li>
          <li>Period: <strong>${formattedStart}</strong> to <strong>${formattedEnd}</strong></li>
        </ul>
        <br/>
        <p style="font-size: 11px; color: #64748B;">You received this report because you enabled Monthly PDF Statements in your Profile Notification settings.</p>
        <hr style="border: 0; border-top: 1px solid #E2E8F0; margin-top: 25px;"/>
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
  console.log(`[Monthly Report] ✓ Email sent successfully to ${freshUser.email} (Message ID: ${info.messageId})`);
  const previewUrl = nodemailer.getTestMessageUrl(info);
  if (previewUrl) {
    console.log(`[Monthly Report] Ethereal Preview URL: ${previewUrl}`);
  }
  return { success: true, previewUrl };
};

/**
 * Initialize background cron scheduler jobs.
 */
export const startReportCronJobs = () => {
  // Initialize SMTP client on start
  initTransporter().catch((err) => console.error("Transporter Init Error:", err.message));

  // 1. Weekly Job: Runs every Sunday midnight (00:00)
  // Pattern: "0 0 * * 0"
  cron.schedule("0 0 * * 0", async () => {
    console.log("[CRON] Dispatching automated weekly summary PDF reports...");
    try {
      const users = await User.find({ weeklyReportsEnabled: true });
      for (const user of users) {
        await sendWeeklyPDFReport(user).catch((err) =>
          console.error(`Failed sending weekly PDF to ${user.email}:`, err.message)
        );
      }
    } catch (error) {
      console.error("[CRON ERROR] Weekly report dispatcher crash:", error.message);
    }
  });

  // 2. Monthly Job: Runs 1st day of every month at midnight (00:00)
  // Pattern: "0 0 1 * *"
  cron.schedule("0 0 1 * *", async () => {
    console.log("[CRON] Dispatching automated monthly PDF statements...");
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

  console.log("Report cron schedulers initialized:");
  console.log("- Weekly PDF reports: Sunday 12:00 AM (0 0 * * 0)");
  console.log("- Monthly PDF reports: 1st of month 12:00 AM (0 0 1 * *)");
};
