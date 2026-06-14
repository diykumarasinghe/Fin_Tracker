/* eslint-disable no-unused-vars, react-hooks/set-state-in-effect */
// src/views/Ledger.jsx
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useFinTrack } from "../context/FinTrackContext";
import { CATEGORIES } from "../utils/mockData";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  Calendar,
  X,
  Info,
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
  Wallet,
  Briefcase,
  Laptop,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

export const Ledger = () => {
  const { transactions, addTransaction, editTransaction, deleteTransaction, user } = useFinTrack();
  const location = useLocation();

  // --- Search & Filter State ---
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [sortBy, setSortBy] = useState("date-desc");

  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // --- Modals Toggle State ---
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);

  // --- Form State ---
  const [formType, setFormType] = useState("expense");
  const [formAmount, setFormAmount] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formDescription, setFormDescription] = useState("");
  const [validationError, setValidationError] = useState("");

  const openAddModal = () => {
    setFormType("expense");
    setFormAmount("");
    setFormDate(new Date().toISOString().split("T")[0]);
    setFormDescription("");
    setValidationError("");
    setIsAddModalOpen(true);
  };

  const openEditModal = (tx) => {
    setSelectedTransaction(tx);
    setFormType(tx.type);
    setFormAmount(tx.amount.toString());
    setFormCategory(tx.category);
    setFormDate(tx.date);
    setFormDescription(tx.description);
    setValidationError("");
    setIsEditModalOpen(true);
  };

  // Reset page to 1 when filters or search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, filterCategory, sortBy]);

  useEffect(() => {
    if (location.state?.openAddModal) {
      openAddModal();
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  useEffect(() => {
    const list = formType === "income" ? CATEGORIES.INCOME : CATEGORIES.EXPENSE;
    setFormCategory(list[0] || "");
  }, [formType]);

  useEffect(() => {
    setFilterCategory("all");
  }, [filterType]);

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!formAmount || parseFloat(formAmount) <= 0) {
      setValidationError("Please enter a valid amount.");
      return;
    }
    // Date validation - restrict future dates
    if (new Date(formDate) > new Date()) {
      setValidationError("Cannot select a future date.");
      return;
    }
    // Description validation - restrict special characters
    const descriptionRegex = /^[a-zA-Z0-9\s]*$/;
    if (formDescription && !descriptionRegex.test(formDescription)) {
      setValidationError("Description cannot contain special characters.");
      return;
    }
    addTransaction({
      type: formType,
      amount: parseFloat(formAmount),
      category: formCategory,
      date: formDate,
      description: formDescription
    });
    setValidationError("");
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!formAmount || parseFloat(formAmount) <= 0) {
      setValidationError("Please enter a valid amount.");
      return;
    }
    // Date validation - restrict future dates
    if (new Date(formDate) > new Date()) {
      setValidationError("Cannot select a future date.");
      return;
    }
    // Description validation - restrict special characters
    const descriptionRegex = /^[a-zA-Z0-9\s]*$/;
    if (formDescription && !descriptionRegex.test(formDescription)) {
      setValidationError("Description cannot contain special characters.");
      return;
    }
    editTransaction(selectedTransaction.id, {
      type: formType,
      amount: parseFloat(formAmount),
      category: formCategory,
      date: formDate,
      description: formDescription
    });
    setValidationError("");
    setIsEditModalOpen(false);
  };

  const handleDelete = (id) => {
    deleteTransaction(id);
  };

  const filteredTransactions = transactions
    .filter((t) => {
      const matchSearch = t.category.toLowerCase().startsWith(searchTerm.toLowerCase());
      
      const matchType = filterType === "all" || t.type === filterType;
      const matchCategory = filterCategory === "all" || t.category === filterCategory;

      return matchSearch && matchType && matchCategory;
    })
    .sort((a, b) => {
      if (sortBy === "date-desc") return new Date(b.date) - new Date(a.date);
      if (sortBy === "date-asc") return new Date(a.date) - new Date(b.date);
      if (sortBy === "amount-desc") return b.amount - a.amount;
      if (sortBy === "amount-asc") return a.amount - b.amount;
      return 0;
    });

  // --- Pagination Calculations ---
  const totalTransactions = filteredTransactions.length;
  const totalPages = Math.max(1, Math.ceil(totalTransactions / pageSize));
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalTransactions);
  const paginatedTransactions = filteredTransactions.slice(startIndex, startIndex + pageSize);

  const categoriesToFilter = filterType === "income" ? CATEGORIES.INCOME : 
                            filterType === "expense" ? CATEGORIES.EXPENSE : 
                            [...CATEGORIES.INCOME, ...CATEGORIES.EXPENSE];

  // --- Helpers & Category Meta ---
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
  };

  const categoryMeta = {
    // Expense Categories
    "Food & Dining": { icon: Utensils },
    "Groceries": { icon: ShoppingCart },
    "Rent & Housing": { icon: Home },
    "Utilities": { icon: Zap },
    "Entertainment": { icon: Tv },
    "Shopping": { icon: ShoppingBag },
    "Travel & Transport": { icon: Car },
    "Education": { icon: GraduationCap },
    "Healthcare": { icon: Heart },
    "Other Expense": { icon: HelpCircle },
    // Income Categories
    "Salary": { icon: Wallet },
    "Freelance": { icon: Laptop },
    "Investments": { icon: TrendingUp },
    "Other Income": { icon: HelpCircle }
  };

  return (
    <div className="space-y-5">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Transaction Ledger
          </h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Browse, search, edit, and organize all financial inputs and outputs.
          </p>
        </div>
        {user?.role !== "admin" && (
          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold h-10 px-4 rounded-xl shadow-sm transition-all text-xs cursor-pointer"
          >
            <Plus size={16} />
            Add Transaction
          </button>
        )}
      </div>

      {/* Control Box: Search, Filters */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-3 flex flex-col md:flex-row items-center gap-3 shadow-sm">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px] w-full">
          <Search className="absolute left-3.5 top-2.5 text-slate-400" size={14} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value.replace(/[^a-zA-Z\s]/g, ""))}
            className="w-full pl-9 pr-4 h-9 bg-white border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500/10 rounded-xl outline-none text-slate-700 text-xs transition-colors"
          />
        </div>

        {/* Type Filter */}
        <div className="relative min-w-[130px] w-full md:w-auto">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full md:w-auto pl-4 pr-9 h-9 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-700 text-xs appearance-none cursor-pointer font-medium"
          >
            <option value="all">All Types</option>
            <option value="income">Incomes</option>
            <option value="expense">Expenses</option>
          </select>
          <ChevronDown className="absolute right-3 top-2.5 text-slate-400 pointer-events-none" size={14} />
        </div>

        {/* Category Filter */}
        <div className="relative min-w-[150px] w-full md:w-auto">
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="w-full md:w-auto pl-4 pr-9 h-9 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-700 text-xs appearance-none cursor-pointer font-medium"
          >
            <option value="all">All Categories</option>
            {categoriesToFilter.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-2.5 text-slate-400 pointer-events-none" size={14} />
        </div>

        {/* Sorter */}
        <div className="relative min-w-[130px] w-full md:w-auto">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full md:w-auto pl-4 pr-9 h-9 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-700 text-xs appearance-none cursor-pointer font-medium"
          >
            <option value="date-desc">Newest First</option>
            <option value="date-asc">Oldest First</option>
            <option value="amount-desc">Highest Amount</option>
            <option value="amount-asc">Lowest Amount</option>
          </select>
          <ChevronDown className="absolute right-3 top-2.5 text-slate-400 pointer-events-none" size={14} />
        </div>

        {/* Filters Button */}
        <button className="flex items-center justify-center gap-1.5 h-9 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold shadow-xs cursor-pointer w-full md:w-auto shrink-0 select-none">
          <SlidersHorizontal size={14} className="text-slate-450" />
          Filters
        </button>
      </div>

      {/* Ledger Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-150 text-slate-405 bg-slate-50/50 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-2.5 pl-4">Date</th>
                <th className="py-2.5">Description</th>
                <th className="py-2.5">Type</th>
                <th className="py-2.5">Category</th>
                <th className="py-2.5 text-right">Amount</th>
                {user?.role !== "admin" && <th className="py-2.5 text-center pr-4">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-650">
              {paginatedTransactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-slate-400 text-xs">
                    No transactions found matching the filters.
                  </td>
                </tr>
              ) : (
                paginatedTransactions.map((t) => {
                  const meta = categoryMeta[t.category] || { icon: HelpCircle };
                  const CatIcon = meta.icon;
                  return (
                    <tr key={t.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 pl-4 text-xs font-semibold text-slate-500">{formatDate(t.date)}</td>
                      <td className="py-3.5 text-xs font-bold text-slate-800 max-w-[220px] truncate">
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
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-slate-200 bg-slate-50/20 text-slate-600 rounded-lg text-[10px] font-semibold select-none">
                          <CatIcon size={12} className="text-slate-400" />
                          {t.category}
                        </span>
                      </td>
                      <td className={`py-3.5 text-right font-bold text-sm ${
                        t.type === "income" ? "text-emerald-600" : "text-slate-800"
                      }`}>
                        {t.type === "income" ? "+" : "-"}Rs. {t.amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      {user?.role !== "admin" && (
                        <td className="py-3.5 text-center pr-4">
                          <div className="flex justify-center items-center gap-2">
                            <button
                              onClick={() => openEditModal(t)}
                              className="flex items-center justify-center w-7 h-7 border border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-blue-600 rounded-lg transition-colors cursor-pointer"
                              title="Edit transaction"
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              onClick={() => handleDelete(t.id)}
                              className="flex items-center justify-center w-7 h-7 border border-slate-200 hover:bg-slate-50 text-slate-400 hover:text-rose-650 hover:bg-rose-50/20 rounded-lg transition-colors cursor-pointer"
                              title="Delete transaction"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination footer row */}
        {totalTransactions > 0 && (
          <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white select-none">
            {/* Left side label */}
            <span className="text-xs text-slate-400 font-medium">
              Showing {startIndex + 1} to {endIndex} of {totalTransactions} transactions
            </span>

            {/* Center page controls */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="flex items-center justify-center gap-1 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 disabled:opacity-50 disabled:hover:bg-white rounded-lg text-xs font-semibold transition-colors cursor-pointer select-none"
              >
                <ChevronLeft size={13} />
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    currentPage === page
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-100"
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center justify-center gap-1 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 disabled:opacity-50 disabled:hover:bg-white rounded-lg text-xs font-semibold transition-colors cursor-pointer select-none"
              >
                Next
                <ChevronRight size={13} />
              </button>
            </div>

            {/* Right side page size select */}
            <div className="relative">
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(parseInt(e.target.value));
                  setCurrentPage(1);
                }}
                className="pl-3 pr-8 py-1.5 bg-white border border-slate-200 focus:border-blue-500 rounded-lg outline-none text-slate-600 text-xs font-semibold appearance-none cursor-pointer"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
              </select>
              <ChevronDown className="absolute right-2.5 top-2.5 text-slate-400 pointer-events-none" size={12} />
            </div>
          </div>
        )}
      </div>

      {/* --- ADD/EDIT MODAL OVERLAYS --- */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-200 px-5 py-3.5 bg-slate-50/50">
              <h3 className="font-bold text-slate-800 text-sm">
                {isAddModalOpen ? "New Transaction" : "Edit Transaction"}
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setIsEditModalOpen(false);
                }}
                className="p-1 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={isAddModalOpen ? handleAddSubmit : handleEditSubmit} className="p-5 space-y-3.5 text-xs">
              
              {validationError && (
                <div className="p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <Info size={16} className="text-rose-500 shrink-0" />
                  {validationError}
                </div>
              )}

              {/* Type selector */}
              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Transaction Type</label>
                <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setFormType("expense")}
                    className={`py-2 text-center rounded-lg font-bold transition-all cursor-pointer ${
                      formType === "expense"
                        ? "bg-white text-slate-800 border border-slate-200 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Expense
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormType("income")}
                    className={`py-2 text-center rounded-lg font-bold transition-all cursor-pointer ${
                      formType === "income"
                        ? "bg-white text-slate-800 border border-slate-200 shadow-sm"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Income
                  </button>
                </div>
              </div>

              {/* Amount input */}
              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Amount (Rs.)</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-3.5 text-slate-400 text-xs font-semibold select-none">Rs.</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    placeholder="0.00"
                    value={formAmount}
                    onKeyDown={(e) => {
                      if (["e", "E", "+", "-"].includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (!/[eE+-]/.test(val)) {
                        setFormAmount(val);
                      }
                    }}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs font-semibold focus:ring-2 focus:ring-blue-500/10 placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Date selection */}
              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-3.5 text-slate-400" size={15} />
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().split("T")[0]}
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs focus:ring-2 focus:ring-blue-500/10"
                  />
                </div>
              </div>

              {/* Category dropdown */}
              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Category</label>
                <div className="relative">
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs appearance-none cursor-pointer focus:ring-2 focus:ring-blue-500/10"
                  >
                    {(formType === "income" ? CATEGORIES.INCOME : CATEGORIES.EXPENSE).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-3.5 text-slate-400 pointer-events-none" size={15} />
                </div>
              </div>

              {/* Description field */}
              <div>
                <label className="block text-slate-500 font-bold mb-1.5">Description</label>
                <input
                  type="text"
                  placeholder="e.g. Weekly Groceries, Paycheck, Gas"
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value.replace(/[^a-zA-Z0-9\s]/g, ""))}
                  className="w-full px-4 py-3 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs focus:ring-2 focus:ring-blue-500/10 placeholder:text-slate-400"
                />
              </div>

              {/* Submit triggers */}
              <div className="flex gap-3 pt-3 border-t border-slate-200 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setIsEditModalOpen(false);
                  }}
                  className="w-1/2 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold rounded-xl text-center transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-center shadow-md shadow-blue-500/10 transition-colors cursor-pointer"
                >
                  {isAddModalOpen ? "Add Log" : "Save Changes"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Ledger;
