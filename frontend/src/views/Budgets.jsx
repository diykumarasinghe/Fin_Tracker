// src/views/Budgets.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useFinTrack } from "../context/FinTrackContext";
import { CATEGORIES } from "../utils/mockData";
import {
  Wallet,
  Calendar,
  ChevronDown,
  Info,
  Pencil,
  Save,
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
  TrendingDown
} from "lucide-react";

export const Budgets = () => {
  const { transactions, budgets, updateBudget } = useFinTrack();
  const [editingCategory, setEditingCategory] = useState(null);
  const [tempAmount, setTempAmount] = useState("");
  const [validationError, setValidationError] = useState("");

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();

  // 1. Calculate actual spending by category for the current month
  const actualSpendingMap = {};
  transactions
    .filter((t) => {
      if (t.type !== "expense") return false;
      const d = new Date(t.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    })
    .forEach((t) => {
      actualSpendingMap[t.category] = (actualSpendingMap[t.category] || 0) + t.amount;
    });

  // 2. Calculations for header panels
  const totalBudgeted = Object.values(budgets).reduce((sum, b) => sum + b, 0);
  
  const totalSpent = Object.keys(budgets).reduce((sum, cat) => {
    return sum + (actualSpendingMap[cat] || 0);
  }, 0);

  const budgetRemaining = totalBudgeted - totalSpent;

  // 3. Save helper
  const handleSaveBudget = (category) => {
    const val = parseFloat(tempAmount);
    if (isNaN(val) || val < 0) {
      setValidationError("Please enter a valid budget amount.");
      return;
    }
    updateBudget(category, val);
    setValidationError("");
    setEditingCategory(null);
  };

  const startEditing = (category) => {
    setEditingCategory(category);
    setTempAmount(budgets[category]?.toString() || "0");
    setValidationError("");
  };

  // 4. Category meta map (icons, color themes and bar colors)
  const categoryMeta = {
    "Food & Dining": { icon: Utensils, bg: "bg-blue-50 text-blue-600 border border-blue-100", barColor: "bg-blue-500" },
    "Groceries": { icon: ShoppingCart, bg: "bg-emerald-50 text-emerald-600 border border-emerald-100", barColor: "bg-emerald-500" },
    "Rent & Housing": { icon: Home, bg: "bg-rose-50 text-rose-600 border border-rose-100", barColor: "bg-rose-500" },
    "Utilities": { icon: Zap, bg: "bg-amber-50 text-amber-600 border border-amber-100", barColor: "bg-amber-500" },
    "Entertainment": { icon: Tv, bg: "bg-violet-50 text-violet-600 border border-violet-100", barColor: "bg-violet-500" },
    "Shopping": { icon: ShoppingBag, bg: "bg-pink-50 text-pink-600 border border-pink-100", barColor: "bg-pink-500" },
    "Travel & Transport": { icon: Car, bg: "bg-cyan-50 text-cyan-600 border border-cyan-100", barColor: "bg-cyan-500" },
    "Education": { icon: GraduationCap, bg: "bg-indigo-50 text-indigo-600 border border-indigo-100", barColor: "bg-indigo-500" },
    "Healthcare": { icon: Heart, bg: "bg-rose-50 text-rose-600 border border-rose-100", barColor: "bg-rose-500" },
    "Other Expense": { icon: HelpCircle, bg: "bg-slate-50 text-slate-600 border border-slate-100", barColor: "bg-slate-550" }
  };

  return (
    <div className="space-y-5">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-850 tracking-tight">
            Monthly Budgets
          </h1>
          <p className="text-slate-500 text-xs mt-0.5 font-medium">
            Set spending limits for categories and track your progress.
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

      {/* Aggregate Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        
        {/* Total Budgeted */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center gap-4 hover:border-slate-300 transition-colors shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100/55 flex items-center justify-center shrink-0">
            <Wallet size={20} />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-500">
              Total Budgeted Limit
            </span>
            <span className="text-2xl font-bold text-blue-600">
              Rs. {totalBudgeted.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="block text-[10px] text-slate-400 mt-0.5 font-medium">
              Allocated for this month
            </span>
          </div>
        </div>

        {/* Total Spent */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center gap-4 hover:border-slate-300 transition-colors shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 border border-rose-100/55 flex items-center justify-center shrink-0">
            <TrendingDown size={20} />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-500">
              Total Spent
            </span>
            <span className="text-2xl font-bold text-rose-600">
              Rs. {totalSpent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="block text-[10px] text-slate-400 mt-0.5 font-medium">
              Total spent this month
            </span>
          </div>
        </div>

        {/* Remaining Budget Allocation */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center gap-4 hover:border-slate-300 transition-colors shadow-sm">
          <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${
            budgetRemaining >= 0 
              ? "bg-emerald-50 text-emerald-600 border-emerald-100/55" 
              : "bg-rose-50 text-rose-600 border-rose-100/55"
          }`}>
            <Wallet size={20} />
          </div>
          <div>
            <span className="block text-xs font-semibold text-slate-500">
              Remaining Budget
            </span>
            <span className={`text-2xl font-bold ${budgetRemaining >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
              {budgetRemaining < 0 ? "-" : ""}Rs. {Math.abs(budgetRemaining).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="block text-[10px] text-slate-400 mt-0.5 font-medium">
              Available to spend
            </span>
          </div>
        </div>

      </div>

      {/* Grid listing category budgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {CATEGORIES.EXPENSE.map((cat) => {
          const limit = budgets[cat] || 0;
          const spent = actualSpendingMap[cat] || 0;
          const isEditing = editingCategory === cat;

          const percent = limit > 0 ? (spent / limit) * 100 : 0;
          const isOver = percent >= 100;
          const isWarning = percent >= 80 && percent < 100;



          const catMeta = categoryMeta[cat] || { icon: HelpCircle, bg: "bg-slate-50 text-slate-600 border border-slate-100", barColor: "bg-slate-500" };
          const CatIcon = catMeta.icon;

          let barColorClass = catMeta.barColor || "bg-blue-500";
          let textColorClass = "text-emerald-600";

          if (isOver) {
            barColorClass = "bg-rose-500";
            textColorClass = "text-rose-600";
          } else if (isWarning) {
            barColorClass = "bg-amber-500";
            textColorClass = "text-amber-600";
          }

          return (
            <div
              key={cat}
              className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between shadow-sm hover:border-slate-300 transition-all duration-200 animate-in fade-in-50 duration-150"
            >
              {/* Card Main Area */}
              <div className="flex gap-4 items-start">
                {/* Category Icon */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${catMeta.bg}`}>
                  <CatIcon size={18} />
                </div>

                {/* Progress bar and labels */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-800 text-sm truncate">{cat}</span>
                    <span className={`text-xs font-bold ${textColorClass}`}>
                      {percent.toFixed(0)}%
                    </span>
                  </div>

                  {/* Progress Bar Track */}
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
                    {percent > 0 && (
                      <div
                        className={`h-full ${barColorClass} transition-all duration-500 rounded-full`}
                        style={{ width: `${Math.min(100, percent)}%` }}
                      />
                    )}
                  </div>

                  {/* Details (Spent / Limit) */}
                  <div className="flex justify-between text-[11px] text-slate-400 mt-2 font-medium">
                    <span>Spent: Rs. {spent.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    <span>Limit: Rs. {limit.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              {/* Divider and Actions */}
              <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs mt-4">
                <Link
                  to="/ledger"
                  state={{ categoryFilter: cat }}
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold hover:underline transition-all"
                >
                  View Details
                </Link>

                {isEditing ? (
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-slate-450 font-semibold text-[10px]">Rs.</span>
                      <input
                        type="number"
                        step="50"
                        min="0"
                        value={tempAmount}
                        onKeyDown={(e) => {
                          if (["e", "E", "+", "-"].includes(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!/[eE+-]/.test(val)) {
                            setTempAmount(val);
                          }
                        }}
                        className="w-20 px-2 py-1 bg-white border border-slate-200 focus:border-blue-500 rounded-lg outline-none text-slate-850 text-xs font-semibold focus:ring-2 focus:ring-blue-500/10"
                        autoFocus
                      />
                      <button
                        onClick={() => handleSaveBudget(cat)}
                        className="p-1 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors flex items-center justify-center cursor-pointer"
                      >
                        <Save size={12} />
                      </button>
                      <button
                        onClick={() => setEditingCategory(null)}
                        className="text-slate-400 hover:text-slate-600 font-semibold cursor-pointer text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                    {validationError && (
                      <span className="text-[9px] text-rose-600 font-bold select-none">
                        {validationError}
                      </span>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => startEditing(cat)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <Pencil size={12} className="text-slate-450" />
                    Edit Limit
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tip Banner */}
      <div className="bg-[#F0F7FF] border border-blue-150 rounded-2xl p-4 flex gap-3 items-center shadow-xs">
        <Info className="text-blue-600 shrink-0" size={16} />
        <p className="text-xs text-slate-600 font-medium leading-normal">
          <span className="font-bold text-blue-600">Tip: </span>
          Review your budgets regularly and adjust limits to stay on track with your financial goals.
        </p>
      </div>
    </div>
  );
};

export default Budgets;
