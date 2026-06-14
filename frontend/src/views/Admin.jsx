// src/views/Admin.jsx
import React, { useState } from "react";
import { Navigate } from "react-router-dom";
import { useFinTrack } from "../context/FinTrackContext";
import {
  Users,
  ReceiptText,
  ShieldAlert,
  Activity,
  Search,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Pencil,
  Check,
  LogOut,
  RotateCw,
  Database,
  Trash2
} from "lucide-react";

export const Admin = () => {
  const { user, users, transactions, auditLogs, budgets, deleteUser } = useFinTrack();
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [userSearchError, setUserSearchError] = useState("");

  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  if (user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSearchChange = (val) => {
    setUserSearchTerm(val);
    const isValid = /^[a-zA-Z0-9\s-]*$/.test(val);
    if (!isValid) {
      setUserSearchError("Search name must contain only letters, numbers, spaces, and hyphens.");
    } else {
      setUserSearchError("");
    }
  };

  const handleConfirmDelete = (targetUser) => {
    setUserToDelete(targetUser);
    setDeleteConfirmOpen(true);
    setDeleteError("");
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setDeleting(true);
    setDeleteError("");
    try {
      const res = await deleteUser(userToDelete.id);
      setDeleting(false);
      if (res.success) {
        setDeleteConfirmOpen(false);
        setUserToDelete(null);
      } else {
        setDeleteError(res.message || "Failed to delete user account.");
      }
    } catch (err) {
      setDeleting(false);
      setDeleteError("An unexpected error occurred.");
    }
  };

  // 1. Calculations
  const totalUsersCount = users.length;
  const totalTransactionsCount = transactions.length;
  
  const totalVolume = transactions.reduce((sum, t) => sum + t.amount, 0);
  const averageTxValue = totalTransactionsCount > 0 ? totalVolume / totalTransactionsCount : 0;
  
  const activeBudgetsCount = Object.values(budgets).filter(b => b > 0).length;

  // Filter users database by username only
  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  const getUserJoinDetails = (username) => {
    if (username.toLowerCase().includes("admin")) {
      return { date: "May 16, 2026", time: "02:15 PM" };
    }
    return { date: "May 18, 2026", time: "10:23 AM" };
  };

  const getLogMeta = (action) => {
    const act = action ? action.toLowerCase() : "";
    if (act.includes("budget")) {
      return { icon: Pencil, bg: "bg-blue-50 text-blue-600 border-blue-100/50", labelColor: "text-blue-600" };
    } else if (act.includes("in success") || act.includes("register") || act.includes("login")) {
      return { icon: Check, bg: "bg-emerald-50 text-emerald-600 border-emerald-100/50", labelColor: "text-emerald-600" };
    } else if (act.includes("out") || act.includes("logout")) {
      return { icon: LogOut, bg: "bg-slate-50 text-slate-500 border-slate-200/65", labelColor: "text-slate-500" };
    } else if (act.includes("reset") || act.includes("restore")) {
      return { icon: RotateCw, bg: "bg-amber-50 text-amber-600 border-amber-100/50", labelColor: "text-amber-650" };
    } else {
      return { icon: Database, bg: "bg-purple-50 text-purple-600 border-purple-100/50", labelColor: "text-purple-600" };
    }
  };

  return (
    <div className="space-y-5">
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            System Administration Panel
          </h1>
          <p className="text-slate-500 text-xs mt-0.5 font-medium">
            Overview of platform usage, user directories, and security audit logs.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-100/80 px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-xs select-none">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
          <span>System: Active</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Card 1: Registered Accounts */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center gap-4 hover:border-slate-300 transition-colors shadow-sm">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center shrink-0">
            <Users size={20} />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
              Registered Accounts
            </span>
            <h3 className="text-xl font-bold text-slate-800 leading-tight">
              {totalUsersCount} Profiles
            </h3>
            <p className="text-[10px] text-slate-400 mt-0.5">
              Simulated accounts database
            </p>
          </div>
        </div>

        {/* Card 2: Total Transactions */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between hover:border-slate-300 transition-colors shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center shrink-0">
              <ReceiptText size={20} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                Total Transactions
              </span>
              <h3 className="text-xl font-bold text-slate-800 leading-tight">
                {totalTransactionsCount} logs
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Active financial entries logged
              </p>
            </div>
          </div>
          <div className="text-right flex flex-col items-end shrink-0 select-none">
            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-purple-750 bg-purple-50 px-1.5 py-0.5 rounded-md border border-purple-100/50">
              ↑ 8.2%
            </span>
            <span className="text-[8px] text-slate-400 mt-0.5">vs last month</span>
          </div>
        </div>

        {/* Card 3: Avg Transaction Size */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between hover:border-slate-300 transition-colors shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
              <Activity size={20} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                Avg Transaction Size
              </span>
              <h3 className="text-xl font-bold text-slate-800 leading-tight">
                Rs. {averageTxValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Gross average of all transaction logs
              </p>
            </div>
          </div>
          <div className="text-right flex flex-col items-end shrink-0 select-none">
            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-100/50">
              ↑ 12.4%
            </span>
            <span className="text-[8px] text-slate-400 mt-0.5">vs last month</span>
          </div>
        </div>

        {/* Card 4: Active Budget Feeds */}
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex items-center justify-between hover:border-slate-300 transition-colors shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 border border-amber-100 flex items-center justify-center shrink-0">
              <ShieldAlert size={20} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                Active Budget Feeds
              </span>
              <h3 className="text-xl font-bold text-slate-800 leading-tight">
                {activeBudgetsCount} Profiles
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Out of {Object.keys(budgets).length} categories total
              </p>
            </div>
          </div>
          <div className="text-right flex flex-col items-end shrink-0 select-none">
            <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-100/50">
              = 0%
            </span>
            <span className="text-[8px] text-slate-400 mt-0.5">vs last month</span>
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        
        {/* User directory card (spans 3 columns on desktop) */}
        <div className="lg:col-span-3 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:border-slate-300 transition-colors flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Users size={16} className="text-blue-600" />
                Registered User Profiles Directory
              </h3>
              
              {/* Search input */}
              <div className="relative flex flex-col items-end">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={userSearchTerm}
                    onChange={(e) => handleSearchChange(e.target.value)}
                    className={`pl-3 pr-8 py-1 h-8 bg-white border ${
                      userSearchError ? "border-rose-450 focus:border-rose-500 ring-rose-500/5 ring-4" : "border-slate-200 focus:border-blue-500"
                    } rounded-xl outline-none text-slate-700 text-xs w-36 transition-all focus:w-44 font-semibold`}
                  />
                  <Search className="absolute right-3 top-2.5 text-slate-400 pointer-events-none" size={12} />
                </div>
                {userSearchError && (
                  <span className="absolute top-9 right-0 bg-rose-50 border border-rose-100 text-rose-800 text-[9px] font-bold px-2.5 py-1 rounded-lg shadow-xs z-50 whitespace-nowrap">
                    {userSearchError}
                  </span>
                )}
              </div>
            </div>
 
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-150 text-slate-500 bg-slate-50/50 font-semibold text-[10px] uppercase tracking-wider">
                    <th className="py-2.5 pl-4">USER NAME</th>
                    <th className="py-2.5">EMAIL ADDRESS</th>
                    <th className="py-2.5">ACCESS ROLE</th>
                    <th className="py-2.5">JOINED ON</th>
                    <th className="py-2.5">STATUS</th>
                    <th className="py-2.5 text-right pr-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-10 text-center text-slate-400 text-xs">
                        No user accounts matched search.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const initials = getInitials(u.username);
                      const isAd = u.role === "admin";
                      const joinDetails = getUserJoinDetails(u.username);
                      return (
                        <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 pl-4 flex items-center gap-3">
                            {u.avatar ? (
                              <img
                                src={u.avatar}
                                alt="Avatar"
                                className="w-8 h-8 rounded-full object-cover border border-slate-100/80 shadow-xs shrink-0"
                              />
                            ) : (
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 border select-none ${
                                isAd 
                                  ? "bg-rose-50 text-rose-600 border-rose-100" 
                                  : "bg-blue-50 text-blue-600 border-blue-100"
                              }`}>
                                {initials}
                              </div>
                            )}
                            <span className="font-bold text-slate-800 text-xs">{u.username}</span>
                          </td>
                          <td className="py-3 font-medium text-slate-600 text-xs">{u.email}</td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border uppercase select-none ${
                              isAd 
                                ? "bg-rose-50 text-rose-700 border-rose-100" 
                                : "bg-blue-50 text-blue-700 border-blue-100"
                            }`}>
                              {u.role.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-3">
                            <div className="flex flex-col leading-tight">
                              <span className="text-xs font-semibold text-slate-700">{joinDetails.date}</span>
                              <span className="text-[9px] text-slate-400 font-medium">{joinDetails.time}</span>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className="inline-flex items-center text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-md select-none">
                              Active
                            </span>
                          </td>
                          <td className="py-3 text-right pr-4">
                            {u.id !== user.id ? (
                              <button
                                onClick={() => handleConfirmDelete(u)}
                                className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                                title="Delete User"
                              >
                                <Trash2 size={14} />
                              </button>
                            ) : (
                              <span className="text-slate-400 text-[10.5px] font-bold select-none pr-1.5" title="You cannot delete yourself">
                                Active Admin
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
          
          {/* User Table Footer */}
          {filteredUsers.length > 0 && (
            <div className="pt-4 border-t border-slate-100 flex items-center justify-between mt-4 text-xs font-semibold text-slate-450 select-none">
              <span>Showing 1 to {filteredUsers.length} of {filteredUsers.length} users</span>
              
              <div className="flex items-center gap-1.5">
                <button disabled className="w-7 h-7 border border-slate-200 hover:bg-slate-50 text-slate-450 rounded-lg flex items-center justify-center cursor-not-allowed text-xs">
                  <ChevronLeft size={13} />
                </button>
                <button className="w-7 h-7 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-xs shadow-xs">
                  1
                </button>
                <button disabled className="w-7 h-7 border border-slate-200 hover:bg-slate-50 text-slate-450 rounded-lg flex items-center justify-center cursor-not-allowed text-xs">
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Live activities trail card (spans 2 columns on desktop) */}
        <div className="lg:col-span-2 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:border-slate-300 transition-colors flex flex-col justify-between min-h-[380px]">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Activity size={16} className="text-emerald-500" />
                Live System Activity Audit Trail
              </h3>
              <div className="relative">
                <select className="pl-3 pr-8 py-1 h-8 bg-white border border-slate-200 focus:border-blue-500 rounded-lg outline-none text-slate-650 text-xs font-semibold appearance-none cursor-pointer">
                  <option>All Activities</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-2.5 text-slate-400 pointer-events-none" size={12} />
              </div>
            </div>

            {/* Timeline Stream */}
            <div className="relative pl-0 pr-1 space-y-4 max-h-[300px] overflow-y-auto custom-scrollbar pt-1">
              
              {/* Vertical line behind the circles */}
              <div className="absolute left-[95px] top-4 bottom-4 w-0.5 bg-slate-100 z-0 pointer-events-none" />

              {auditLogs.length === 0 ? (
                <div className="text-slate-400 text-xs italic pl-2 py-4">No events logged.</div>
              ) : (
                auditLogs.map((log) => {
                  const meta = getLogMeta(log.action);
                  const Icon = meta.icon;
                  const logTimeStr = new Date(log.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
                  return (
                    <div key={log.id} className="relative flex items-center gap-3 text-xs leading-normal py-1">
                      
                      {/* Timestamp on the left (80px wide) */}
                      <span className="text-[10px] font-semibold text-slate-400 w-20 shrink-0 text-right select-none">
                        {logTimeStr}
                      </span>
                      
                      {/* Icon circle centered on the line (32px wide column, centered) */}
                      <div className="w-8 shrink-0 flex justify-center relative z-10">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border bg-white shadow-xs select-none ${meta.bg}`}>
                          <Icon size={12} />
                        </div>
                      </div>
                      
                      {/* Log text description */}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-700 font-medium">
                          <span className={`font-bold ${meta.labelColor}`}>[{log.action}]</span>{" "}
                          {log.details}
                        </p>
                      </div>
                      
                      {/* User email on the right */}
                      <span className="text-[9px] text-slate-400 font-semibold text-right w-32 truncate shrink-0 select-none" title={log.user}>
                        {log.user === "System" ? "System" : log.user}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          
          {/* Footer centered button */}
          <button className="px-4 h-9 border border-slate-200 hover:bg-slate-50 text-blue-600 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none mx-auto mt-4 shrink-0 shadow-xs">
            View Full Audit Logs
            <ChevronRight size={13} />
          </button>
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmOpen && userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-sm w-full p-5 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2 bg-rose-50 rounded-xl">
                <ShieldAlert size={20} />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Confirm Account Deletion</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Are you sure you want to permanently delete the user account for{" "}
              <strong className="text-slate-800 font-bold">{userToDelete.username}</strong> ({userToDelete.email})?
              This action is irreversible and will cascade delete all of their logged transactions and budgets.
            </p>
            {deleteError && (
              <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-[10px] font-semibold">
                {deleteError}
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  setUserToDelete(null);
                }}
                disabled={deleting}
                className="px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold rounded-xl text-xs transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteUser}
                disabled={deleting}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-md shadow-rose-500/10 transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {deleting ? "Deleting..." : "Permanently Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Admin;
