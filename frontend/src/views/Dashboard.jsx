// src/views/Dashboard.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useFinTrack } from "../context/FinTrackContext";
import {
  TrendingUp,
  TrendingDown,
  Percent,
  Wallet,
  Calendar,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Utensils,
  ShoppingCart,
  Home,
  Zap,
  Tv,
  ShoppingBag,
  Car,
  GraduationCap,
  Heart,
  HelpCircle,
  Briefcase,
  Laptop
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";

export const Dashboard = () => {
  const { user, transactions, alerts } = useFinTrack();

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();

  // 1. Calculate general numbers
  const totalIncome = transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // 2. Calculate current month numbers
  const currentMonthTxs = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
  });

  const monthlyIncome = currentMonthTxs
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlyExpense = currentMonthTxs
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const monthlySavings = monthlyIncome - monthlyExpense;
  const savingsRate = monthlyIncome > 0 ? (monthlySavings / monthlyIncome) * 100 : 0;

  // 3. Prep data for Expense Category Donut Chart
  const expenseByCategory = {};
  currentMonthTxs
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      expenseByCategory[t.category] = (expenseByCategory[t.category] || 0) + t.amount;
    });

  const pieData = Object.keys(expenseByCategory).map((cat) => ({
    name: cat,
    value: parseFloat(expenseByCategory[cat].toFixed(2))
  })).sort((a, b) => b.value - a.value);

  const PIE_COLORS = [
    "#2563EB", // Blue (Primary)
    "#10B981", // Emerald (Success)
    "#F59E0B", // Amber (Warning)
    "#06B6D4", // Cyan
    "#8B5CF6", // Violet
    "#EC4899", // Pink
    "#14B8A6", // Teal
    "#EF4444", // Red (Danger)
    "#64748B"  // Slate
  ];

  // 4. Prep data for Daily Income vs Expense Area Chart (last 15 days)
  const getDailyTrendData = () => {
    const trendMap = {};
    for (let i = 14; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      trendMap[dateStr] = { date: label, Income: 0, Expense: 0 };
    }

    transactions.forEach((t) => {
      if (trendMap[t.date]) {
        if (t.type === "income") {
          trendMap[t.date].Income += t.amount;
        } else {
          trendMap[t.date].Expense += t.amount;
        }
      }
    });

    return Object.values(trendMap);
  };

  const trendData = getDailyTrendData();

  // Latest 5 transactions, sorted by date descending (latest first)
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  // Category icon map (matches Ledger)
  const categoryMeta = {
    "Food & Dining":      { icon: Utensils },
    "Groceries":          { icon: ShoppingCart },
    "Rent & Housing":     { icon: Home },
    "Utilities":          { icon: Zap },
    "Entertainment":      { icon: Tv },
    "Shopping":           { icon: ShoppingBag },
    "Travel & Transport": { icon: Car },
    "Education":          { icon: GraduationCap },
    "Healthcare":         { icon: Heart },
    "Salary":             { icon: Briefcase },
    "Freelance":          { icon: Laptop },
    "Investments":        { icon: Briefcase },
    "Other Income":       { icon: HelpCircle }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  return (
    <div className="space-y-5">
      {/* Upper header summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-850 tracking-tight">
            Welcome back, {user?.username || "System Admin"}! 👋
          </h1>
          <p className="text-slate-500 text-xs mt-0.5 font-medium">
            Here's what's happening with your finances today.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 shadow-sm hover:bg-slate-50 cursor-pointer select-none self-start sm:self-center">
          <Calendar size={14} className="text-slate-400" />
          <span>
            {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </span>
          <ChevronDown size={14} className="text-slate-400 ml-1" />
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Balance */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 h-[130px] flex flex-col justify-between shadow-sm hover:border-slate-300 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              Total Net Balance
            </span>
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
              <Wallet size={16} />
            </div>
          </div>
          <div>
            <h3 className={`text-2xl font-bold ${balance >= 0 ? "text-slate-800" : "text-rose-600"}`}>
              Rs. {balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">
              All-time cumulative savings
            </p>
          </div>
        </div>

        {/* Card 2: Income */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 h-[130px] flex flex-col justify-between shadow-sm hover:border-slate-300 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              Monthly Income
            </span>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
              <TrendingUp size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800">
              Rs. {monthlyIncome.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-emerald-600 mt-1 font-semibold flex items-center gap-1">
              Incoming funds this month
            </p>
          </div>
        </div>

        {/* Card 3: Expenses */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 h-[130px] flex flex-col justify-between shadow-sm hover:border-slate-300 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              Monthly Expenses
            </span>
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-650 rounded-xl border border-rose-100 flex items-center justify-center shrink-0">
              <TrendingDown size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800">
              Rs. {monthlyExpense.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-rose-600 mt-1 font-semibold flex items-center gap-1">
              Outgoing funds this month
            </p>
          </div>
        </div>

        {/* Card 4: Savings Rate */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 h-[130px] flex flex-col justify-between shadow-sm hover:border-slate-300 transition-colors">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              Savings Rate
            </span>
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100 flex items-center justify-center shrink-0">
              <Percent size={16} />
            </div>
          </div>
          <div>
            <h3 className="text-2xl font-bold text-slate-800">
              {savingsRate.toFixed(1)}%
            </h3>
            <p className="text-[10px] text-slate-400 mt-1">
              Net saved: Rs. {monthlySavings.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      {/* Warning Center (Conditional Rendering) */}
      {alerts.length > 0 && (
        <div className="bg-[#FFFBEB] border border-amber-150 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs">
          <div className="flex gap-3 items-center">
            <AlertTriangle className="text-amber-500 shrink-0" size={18} />
            <div>
              <h4 className="text-sm font-bold text-slate-800">
                Budget Warnings
              </h4>
              <p className="text-xs text-slate-500 mt-0.5 font-medium leading-normal">
                You have {alerts.length} categories that are over 80% of budget limit.
              </p>
            </div>
          </div>
          <Link
            to="/budgets"
            className="flex items-center gap-1 bg-white border border-amber-200 hover:bg-amber-50/20 text-amber-600 hover:text-amber-700 font-bold px-3.5 py-1.5 rounded-lg text-xs transition-all shrink-0 shadow-xs"
          >
            View Budgets
            <ChevronRight size={14} />
          </Link>
        </div>
      )}

      {/* Visual Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Trend Line Chart (2/3 width) */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-start mb-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Daily Finance Trend</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Income vs Expenses logged over the last 15 days
              </p>
            </div>
            {/* Legend pills */}
            <div className="flex items-center gap-3 shrink-0">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full select-none">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                Income
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-full select-none">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                Expense
              </span>
            </div>
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <LineChart
                data={trendData}
                margin={{ top: 5, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "#94A3B8", fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#94A3B8", fontWeight: 600 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => {
                    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
                    if (v >= 1000) return `${(v / 1000).toFixed(0)}K`;
                    return v;
                  }}
                  width={45}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "12px",
                    fontSize: "11px",
                    fontWeight: 600,
                    boxShadow: "0 4px 12px rgb(0 0 0 / 0.08)",
                    padding: "10px 14px"
                  }}
                  itemStyle={{ padding: "2px 0" }}
                  formatter={(value, name) => [
                    `Rs. ${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
                    name
                  ]}
                  labelStyle={{ color: "#475569", marginBottom: "4px", fontWeight: 700 }}
                />
                <Line
                  type="monotone"
                  dataKey="Income"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#10B981", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#10B981", stroke: "#fff", strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="Expense"
                  stroke="#EF4444"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#EF4444", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#EF4444", stroke: "#fff", strokeWidth: 2 }}
                  strokeDasharray="5 3"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Category Donut Chart (1/3 width) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between h-[350px]">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Expense by Category
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5 font-medium">
              This month
            </p>
          </div>

          <div className="flex items-center gap-2 my-2 flex-1 overflow-hidden">
            {/* Left side: Donut Chart */}
            <div className="h-[145px] w-[145px] relative flex items-center justify-center shrink-0">
              {pieData.length === 0 ? (
                <div className="text-center text-[10px] text-slate-400">
                  No expenses logged.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={42}
                      outerRadius={56}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => `Rs. ${value.toFixed(2)}`}
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderColor: "#E2E8F0",
                        borderRadius: "12px",
                        fontSize: "10px",
                        boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Right side: Legend Items list */}
            <div className="flex-1 flex flex-col justify-center pl-2 h-full text-[11px] overflow-hidden">
              <div className="space-y-2 max-h-[160px] overflow-y-auto custom-scrollbar pr-1">
                {pieData.slice(0, 6).map((entry, index) => {
                  const percent = monthlyExpense > 0 ? (entry.value / monthlyExpense) * 100 : 0;
                  return (
                    <div key={entry.name} className="flex items-center justify-between text-slate-600 gap-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }}
                        />
                        <span className="truncate font-medium text-slate-700">{entry.name}</span>
                      </div>
                      <span className="font-bold text-slate-800 shrink-0">{percent.toFixed(0)}%</span>
                    </div>
                  );
                })}
                {pieData.length > 6 && (
                  <div className="text-[9px] text-slate-400 text-center font-medium mt-1">
                    + {pieData.length - 6} more
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom section: Total Expenses */}
          <div className="pt-2.5 border-t border-slate-100 flex flex-col text-left leading-tight mt-1 shrink-0">
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">
              Total Expenses
            </span>
            <span className="text-base font-bold text-slate-800 mt-0.5">
              Rs. {monthlyExpense.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>

      </div>

      {/* Ledger preview table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="flex justify-between items-center p-5 pb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Recent Transactions</h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              {user?.role === "admin"
                ? "All platform financial activity logs"
                : "Your latest financial activity logs"}
            </p>
          </div>
          <div className="flex gap-2">
            {/* Admin: link to Admin Panel. User: link to Ledger + Add button */}
            {user?.role === "admin" ? (
              <Link
                to="/admin"
                className="flex items-center gap-1 text-xs bg-slate-100 hover:bg-slate-200 font-bold px-3 h-9 rounded-xl text-slate-700 transition-colors"
              >
                View All
                <ChevronRight size={13} />
              </Link>
            ) : (
              <>
                <Link
                  to="/ledger"
                  className="flex items-center gap-1 text-xs border border-slate-200 hover:bg-slate-50 font-bold px-3 h-9 rounded-xl text-slate-700 transition-colors"
                >
                  View All
                </Link>
                <Link
                  to="/ledger"
                  state={{ openAddModal: true }}
                  className="flex items-center gap-1.5 text-xs bg-blue-600 hover:bg-blue-700 font-bold px-4 h-9 rounded-xl text-white shadow-sm transition-colors"
                >
                  <TrendingUp size={13} />
                  Add Transaction
                </Link>
              </>
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-450 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-2.5 pl-4">Date</th>
                <th className="py-2.5">Description</th>
                <th className="py-2.5">Type</th>
                <th className="py-2.5">Category</th>
                <th className="py-2.5 text-right pr-5">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600">
              {recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-slate-400 text-xs">
                    {user?.role === "admin"
                      ? "No transactions logged yet."
                      : 'No transactions recorded. Click "Add Transaction" to start tracking.'}
                  </td>
                </tr>
              ) : (
                recentTransactions.map((t) => {
                  const meta = categoryMeta[t.category] || { icon: HelpCircle };
                  const CatIcon = meta.icon;
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 pl-4 text-xs font-semibold text-slate-500">
                        {formatDate(t.date)}
                      </td>
                      <td className="py-3.5 text-xs font-bold text-slate-800 max-w-[200px] truncate">
                        {t.description || "N/A"}
                      </td>
                      <td className="py-3.5">
                        {t.type === "income" ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 select-none">
                            <TrendingUp size={10} className="text-emerald-500" />
                            Income
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-100 select-none">
                            <TrendingDown size={10} className="text-rose-500" />
                            Expense
                          </span>
                        )}
                      </td>
                      <td className="py-3.5">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-slate-200 bg-slate-50/30 text-slate-600 rounded-lg text-[10px] font-semibold select-none">
                          <CatIcon size={11} className="text-slate-400 shrink-0" />
                          {t.category}
                        </span>
                      </td>
                      <td className={`py-3.5 text-right font-bold text-sm pr-5 ${
                        t.type === "income" ? "text-emerald-600" : "text-slate-800"
                      }`}>
                        {t.type === "income" ? "+" : "-"}Rs. {t.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
