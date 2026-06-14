// src/utils/exportHelpers.js

/**
 * Downloads transactions as a CSV file.
 * @param {Array} transactions 
 */
export const exportToCSV = (transactions) => {
  if (!transactions || !transactions.length) {
    alert("No transactions available to export.");
    return;
  }

  // Define headers
  const headers = ["ID", "Date", "Type", "Category", "Amount", "Description"];
  
  // Format rows
  const rows = transactions.map(t => [
    t.id,
    t.date,
    t.type.toUpperCase(),
    t.category,
    t.amount.toFixed(2),
    // Escape double quotes and wrap description in quotes
    `"${t.description.replace(/"/g, '""')}"`
  ]);

  // Combine CSV content
  const csvContent = [
    headers.join(","),
    ...rows.map(row => row.join(","))
  ].join("\n");

  // Create downloadable blob
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  
  // Trigger download
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `FinTrack_Transactions_Export_${new Date().toISOString().split("T")[0]}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

/**
 * Generates and downloads the FinTrack Financial Report as a PDF.
 * @param {string} currentMonth 
 * @param {object} summary 
 * @param {Array} budgetRows 
 */
export const exportReportPDF = (currentMonth, summary, budgetRows) => {
  try {
    const doc = new jsPDF("p", "mm", "a4");

    // Colors
    const primaryColor = [37, 99, 235]; // #2563EB Blue
    const darkSlate = [30, 41, 59]; // #1E293B
    const lightGrey = [100, 116, 139]; // #64748B
    
    // Header
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text("FinTrack", 15, 20);
    
    doc.setFontSize(10);
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(lightGrey[0], lightGrey[1], lightGrey[2]);
    doc.text("PERSONAL FINANCE & BUDGET MANAGER", 15, 25);
    
    // Title
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    doc.text("FinTrack Financial Report", 15, 40);
    
    // Meta / Details
    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(darkSlate[0], darkSlate[1], darkSlate[2]);
    
    doc.text(`Period: ${currentMonth}`, 15, 48);
    const dateStr = new Date().toLocaleDateString("en-US", { dateStyle: "long" });
    doc.text(`Generated Date: ${dateStr}`, 15, 54);
    
    // Cash Flow Section Title
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Cash Flow Overview", 15, 68);
    
    // Draw Cash Flow Summary Table
    const summaryData = [
      ["Total Income", `Rs. ${summary.totalIncome.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
      ["Total Expenses", `Rs. ${summary.totalExpenses.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
      ["Net Savings", `Rs. ${summary.netSavings.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`]
    ];
    
    autoTable(doc, {
      startY: 72,
      head: [["Metric", "Value"]],
      body: summaryData,
      theme: "plain",
      headStyles: {
        fillColor: [248, 250, 252],
        textColor: darkSlate,
        fontStyle: "bold",
        fontSize: 10
      },
      bodyStyles: {
        fontSize: 10,
        textColor: darkSlate
      },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 50 },
        1: { cellWidth: 50 }
      },
      margin: { left: 15 }
    });
    
    // Budget Section Title
    const finalY = doc.lastAutoTable.finalY + 15;
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Budget Status Summary", 15, finalY);
    
    // Prepare budget table rows
    // columns: Category, Budget Limit, Actual Spent, Difference, Status
    const tableBody = budgetRows.map(row => [
      row.category,
      `Rs. ${row.limit.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      `Rs. ${row.spent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      `${row.diff < 0 ? "-" : "+"}Rs. ${Math.abs(row.diff).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      row.status
    ]);
    
    autoTable(doc, {
      startY: finalY + 4,
      head: [["Category", "Budget Limit", "Actual Spent", "Difference", "Status"]],
      body: tableBody,
      theme: "striped",
      headStyles: {
        fillColor: primaryColor,
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 9
      },
      bodyStyles: {
        fontSize: 9,
        textColor: darkSlate
      },
      columnStyles: {
        0: { fontStyle: "bold" },
        1: { halign: "right" },
        2: { halign: "right" },
        3: { halign: "right" },
        4: { halign: "center" }
      },
      margin: { left: 15, right: 15 }
    });
    
    // Save PDF
    doc.save("fintrack-financial-report.pdf");
  } catch (error) {
    console.error("PDF generation failed:", error);
    alert("Could not export PDF report. Please check the console logs for details.");
  }
};


