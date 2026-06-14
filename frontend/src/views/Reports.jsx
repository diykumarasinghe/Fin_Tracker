// src/views/Reports.jsx
import React from "react";
import { useFinTrack } from "../context/FinTrackContext";
import { exportToCSV, exportReportPDF } from "../utils/exportHelpers";
import {
  FileSpreadsheet,
  Printer,
  Award,
  AlertTriangle,
  Wallet,
  Calendar,
  TrendingUp,
  TrendingDown
} from "lucide-react";

export const Reports = () => {
  const { transactions, budgets } = useFinTrack();

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();

  // 1. Gather monthly details
  const monthlyTransactions = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
  });

  const totalMonthlyIncome = monthlyTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalMonthlyExpense = monthlyTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlySavings = totalMonthlyIncome - totalMonthlyExpense;

  // 2. Category totals breakdown
  const categoryDetails = {};
  monthlyTransactions.forEach((t) => {
    if (!categoryDetails[t.category]) {
      categoryDetails[t.category] = { spent: 0, budget: budgets[t.category] || 0 };
    }
    if (t.type === "expense") {
      categoryDetails[t.category].spent += t.amount;
    } else {
      categoryDetails[t.category].spent += t.amount;
    }
  });

  Object.keys(budgets).forEach((cat) => {
    if (!categoryDetails[cat]) {
      categoryDetails[cat] = { spent: 0, budget: budgets[cat] };
    }
  });

  // 3. Financial Health Advisory & Compliance Score
  const expenseCategories = Object.keys(budgets);
  const categoriesChecked = expenseCategories.length;
  const compliantCategories = expenseCategories.filter((cat) => {
    const spent = categoryDetails[cat]?.spent || 0;
    const limit = budgets[cat] || 0;
    return spent <= limit;
  }).length;

  const complianceScore = categoriesChecked > 0 ? (compliantCategories / categoriesChecked) * 100 : 100;

  let healthIconBoxClass = "bg-emerald-50 text-emerald-600 border border-emerald-100";
  let healthIcon = <Award size={18} />;
  let healthRecommendation = "Outstanding! You are staying strictly within all budgets. Savings goals will be met easily.";

  if (complianceScore < 70) {
    healthIconBoxClass = "bg-rose-50 text-rose-600 border border-rose-100";
    healthIcon = <AlertTriangle size={18} className="text-rose-500" />;
    healthRecommendation = "Multiple budgets are overrun. Consider reviewing your category limits or reducing expenditures.";
  } else if (complianceScore < 90) {
    healthIconBoxClass = "bg-amber-50 text-amber-600 border border-amber-100";
    healthIcon = <AlertTriangle size={18} className="text-amber-550" />;
    healthRecommendation = "Good job! You've had minor budget overruns, but generally keep your cash flows controlled.";
  }

  return (
    <div className="space-y-5 print:p-0 print:bg-white print:text-black">
      
      {/* 1. Header controls (hidden on print) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-805 tracking-tight">
            Financial Reports
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Export your finance report, transaction ledgers, or generate PDF summaries.
          </p>
        </div>
        <div className="flex gap-2">
          {/* CSV Export */}
          <button
            onClick={() => exportToCSV(transactions)}
            className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 font-semibold h-10 px-4 rounded-xl border border-slate-200 shadow-xs transition-all text-sm cursor-pointer"
          >
            <FileSpreadsheet size={14} className="text-slate-400" />
            Export CSV
          </button>
          
          {/* PDF/Print Export */}
          <button
            onClick={() => {
              const summary = {
                totalIncome: totalMonthlyIncome,
                totalExpenses: totalMonthlyExpense,
                netSavings: monthlySavings
              };
              const budgetRows = expenseCategories.map((cat) => {
                const limit = budgets[cat] || 0;
                const spent = categoryDetails[cat]?.spent || 0;
                const diff = limit - spent;
                const percent = limit > 0 ? (spent / limit) * 100 : 0;
                
                let status = "Compliant";
                if (percent >= 100) {
                  status = "Over Limit";
                } else if (percent >= 80) {
                  status = "Near Limit";
                }

                return {
                  category: cat,
                  limit,
                  spent,
                  diff,
                  status
                };
              });
              const monthStr = new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" });
              exportReportPDF(monthStr, summary, budgetRows);
            }}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold h-10 px-4 rounded-xl shadow-sm transition-all text-sm cursor-pointer"
          >
            <Printer size={14} />
            Export PDF Report
          </button>
        </div>
      </div>

      {/* 2. PRINT HEADER (Visible only during printing) */}
      <div className="hidden print:block border-b-2 border-gray-800 pb-5 mb-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">FinTrack Financial Statement</h1>
            <p className="text-xs text-gray-500 mt-1">
              Generated on {new Date().toLocaleDateString("en-US", { dateStyle: "long" })}
            </p>
          </div>
          <div className="text-right">
            <h2 className="text-sm font-bold text-gray-800">Monthly Performance Summary</h2>
            <p className="text-xs text-gray-500">
              Period: {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </p>
          </div>
        </div>
      </div>

      {/* 3. Aggregated Performance Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Compliance Rating Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-start gap-4 shadow-sm hover:border-slate-300 transition-colors">
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${healthIconBoxClass}`}>
            {healthIcon}
          </div>
          <div className="flex-1 min-w-0">
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-wide">
              Budget Compliance Rate
            </span>
            <span className="block text-2xl font-bold mt-1 text-slate-805">
              {complianceScore.toFixed(0)}%
            </span>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-normal">
              {healthRecommendation}
            </p>
          </div>
        </div>

        {/* Monthly Summary Statistics Card (spans 2 columns on desktop) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 md:col-span-2 shadow-sm hover:border-slate-300 transition-colors">
          <h3 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <Wallet size={15} className="text-blue-650" />
            Monthly Spending Overview
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-3.5">
            {/* Total Income */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100/60 flex items-center justify-center shrink-0">
                <TrendingUp size={16} />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 uppercase tracking-wide font-bold">
                  Total Income
                </span>
                <span className="text-base font-bold text-emerald-600 mt-0.5 block">
                  +Rs. {totalMonthlyIncome.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Total Expenses */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-650 border border-rose-100/60 flex items-center justify-center shrink-0">
                <TrendingDown size={16} />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 uppercase tracking-wide font-bold">
                  Total Expenses
                </span>
                <span className="text-base font-bold text-rose-600 mt-0.5 block">
                  -Rs. {totalMonthlyExpense.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Net Savings */}
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                monthlySavings >= 0 ? "bg-emerald-50 text-emerald-600 border-emerald-100/60" : "bg-rose-50 text-rose-600 border-rose-100/60"
              }`}>
                <Wallet size={16} />
              </div>
              <div>
                <span className="block text-[10px] text-slate-400 uppercase tracking-wide font-bold">
                  Net Savings
                </span>
                <span className={`text-base font-bold mt-0.5 block ${
                  monthlySavings >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}>
                  {monthlySavings < 0 ? "-" : "+"}Rs. {Math.abs(monthlySavings).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* 4. Detailed Category Budget Summary Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:border-slate-300 transition-colors">
        <div className="mb-4 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-850">
              Budget Status Summary
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Track category limits and monthly spending.
            </p>
          </div>
          <span className="text-xs bg-slate-50 border border-slate-200 text-slate-500 px-3 py-1 rounded-xl flex items-center gap-1.5 print:hidden select-none">
            <Calendar size={14} className="text-blue-600" />
            Monthly Cycle
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-150 text-slate-500 bg-slate-50/50 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-3 pl-4">Category</th>
                <th className="py-3 text-right">Budget Limit</th>
                <th className="py-3 text-right">Actual Spent</th>
                <th className="py-3 text-right">Difference</th>
                <th className="py-3 text-right pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-655">
              {expenseCategories.map((cat) => {
                const limit = budgets[cat] || 0;
                const spent = categoryDetails[cat]?.spent || 0;
                const diff = limit - spent;
                const percent = limit > 0 ? (spent / limit) * 100 : 0;
                const isOver = percent >= 100;
                const isWarning = percent >= 80 && percent < 100;

                return (
                  <tr key={cat} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 pl-4 font-semibold text-slate-805">{cat}</td>
                    <td className="py-3 text-right font-medium text-slate-700">Rs. {limit.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className="py-3 text-right font-medium text-slate-700">Rs. {spent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                    <td className={`py-3 text-right font-semibold ${
                      diff >= 0 ? "text-emerald-600" : "text-rose-600"
                    }`}>
                      {diff < 0 ? "-" : "+"}Rs. {Math.abs(diff).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 text-right pr-4 font-semibold">
                      {isOver ? (
                        <span className="text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-md border border-rose-100 text-[10px] select-none">
                          Over Limit
                        </span>
                      ) : isWarning ? (
                        <span className="text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-md border border-amber-100 text-[10px] select-none">
                          Near Limit
                        </span>
                      ) : (
                        <span className="text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100 text-[10px] select-none">
                          Compliant
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default Reports;
