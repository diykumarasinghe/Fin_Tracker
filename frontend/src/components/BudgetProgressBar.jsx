// src/components/BudgetProgressBar.jsx
import React from "react";

export const BudgetProgressBar = ({ category, spent = 0, limit = 0 }) => {
  const percent = limit > 0 ? (spent / limit) * 100 : 0;
  const isOver = percent >= 100;
  const isWarning = percent >= 80 && percent < 100;

  let progressColor = "bg-[#22C55E]"; // Safe Budget (Green)
  let textColor = "text-emerald-600";
  let bgColor = "bg-emerald-50/30";
  let borderStyle = "border-emerald-100";

  if (isOver) {
    progressColor = "bg-rose-500";
    textColor = "text-rose-600";
    bgColor = "bg-rose-50/50";
    borderStyle = "border-rose-150";
  } else if (isWarning) {
    progressColor = "bg-amber-500";
    textColor = "text-amber-700";
    bgColor = "bg-amber-50/50";
    borderStyle = "border-amber-150";
  }

  return (
    <div className={`p-4 rounded-xl border ${borderStyle} ${bgColor} transition-all duration-300`}>
      <div className="flex justify-between items-center mb-2">
        <span className="font-bold text-slate-800 text-xs">{category}</span>
        <span className={`text-xs font-bold ${textColor}`}>
          {percent.toFixed(0)}%
        </span>
      </div>
      
      {/* Progress Bar Container */}
      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full ${progressColor} transition-all duration-500 rounded-full`}
          style={{ width: `${Math.min(100, percent)}%` }}
        />
      </div>
      
      <div className="flex justify-between text-[10px] text-slate-500 font-medium">
        <span>Spent: Rs. {spent.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
        <span>Limit: Rs. {limit.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
      </div>
    </div>
  );
};

export default BudgetProgressBar;
