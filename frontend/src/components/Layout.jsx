// src/components/Layout.jsx
import React, { useState } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { useFinTrack } from "../context/FinTrackContext";
import {
  LayoutDashboard,
  ReceiptText,
  PieChart,
  BarChart3,
  LogOut,
  Bell,
  User,
  Menu,
  X,
  Wallet,
  AlertTriangle,
  Settings,
  Shield
} from "lucide-react";

export const Layout = () => {
  const { user, logoutUser, alerts, resetAllData } = useFinTrack();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAlertsDropdownOpen, setIsAlertsDropdownOpen] = useState(false);

  // Role-based navigation:
  // Admin  → system monitoring only (no finance entry)
  // User   → personal finance management only (no admin tools)
  const menuItems = user?.role === "admin"
    ? [
        { name: "Dashboard",      path: "/dashboard", icon: LayoutDashboard },
        { name: "Admin Panel",    path: "/admin",     icon: Shield },
        { name: "Reports",        path: "/reports",   icon: BarChart3 },
        { name: "System Settings",path: "/settings",  icon: Settings },
      ]
    : [
        { name: "Dashboard",   path: "/dashboard", icon: LayoutDashboard },
        { name: "Transactions",path: "/ledger",    icon: ReceiptText },
        { name: "Budgets",     path: "/budgets",   icon: PieChart },
        { name: "Reports",     path: "/reports",   icon: BarChart3 },
        { name: "Profile",     path: "/profile",   icon: User },
        { name: "Settings",    path: "/settings",  icon: Settings },
      ];

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex font-sans antialiased">
      
      {/* 1. SIDEBAR (DESKTOP) */}
      <aside className="hidden md:flex flex-col w-60 bg-white border-r border-slate-200/80 p-5 shrink-0 justify-between">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 mb-6 px-1">
            <div className="p-1.5 bg-blue-600 rounded-xl text-white shadow-sm shadow-blue-500/10">
              <Wallet size={18} />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-850 leading-none">
                FinTrack
              </h1>
              <span className="text-[8px] text-slate-400 font-bold tracking-wider uppercase">
                Personal Finance
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3.5 h-11 rounded-xl transition-all duration-150 group text-sm font-medium ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-500 hover:bg-slate-100/80 hover:text-slate-800"
                  }`}
                >
                  <Icon
                    size={18}
                    className={`transition-colors ${
                      active ? "text-white" : "text-slate-400 group-hover:text-slate-750"
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar bottom */}
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <button
            onClick={() => {
              if (confirm("Reset application data back to default mock limits?")) {
                resetAllData();
              }
            }}
            className="w-full text-left text-[10px] font-semibold text-slate-400 hover:text-slate-600 px-3.5 transition-colors cursor-pointer"
          >
            Reset Mock Data
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3.5 h-11 border border-slate-150 hover:bg-rose-50/30 rounded-xl text-sm font-medium text-rose-600 transition-all cursor-pointer"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* 2. MOBILE MENU DRAWER */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
          <aside
            className="w-60 max-w-[80vw] h-full bg-white p-5 flex flex-col justify-between border-r border-slate-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-blue-600 rounded-xl text-white shadow-sm shadow-blue-500/10">
                    <Wallet size={16} />
                  </div>
                  <div>
                    <h1 className="text-sm font-bold text-slate-800 leading-none">FinTrack</h1>
                    <span className="text-[8px] text-slate-400 font-bold tracking-wider uppercase">Personal Finance</span>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1 rounded-lg bg-slate-100 text-slate-500"
                >
                  <X size={16} />
                </button>
              </div>

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3.5 h-11 rounded-xl text-sm font-medium ${
                        active
                          ? "bg-blue-600 text-white"
                          : "text-slate-500 hover:bg-slate-100"
                      }`}
                    >
                      <Icon size={18} />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 w-full px-3.5 h-11 border border-slate-150 hover:bg-rose-50/30 rounded-xl text-sm font-medium text-rose-600 transition-all cursor-pointer"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* 3. MAIN CONTENT CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* HEADER / NAVBAR */}
        <header className="sticky top-0 z-40 bg-white border-b border-slate-200/80 h-16 flex items-center justify-between px-6 shadow-sm shadow-slate-100/40">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="md:hidden p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Menu size={20} />
            </button>
            
            <h2 className="hidden sm:block text-base font-bold text-slate-850">
              {menuItems.find((item) => isActive(item.path))?.name || "Dashboard"}
            </h2>
          </div>

          <div className="flex items-center gap-4 relative">
            {/* ALERTS NOTIFICATION BELL */}
            <div className="relative">
              <button
                onClick={() => setIsAlertsDropdownOpen(!isAlertsDropdownOpen)}
                className="p-2.5 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-slate-800 transition-all relative cursor-pointer"
              >
                <Bell size={16} />
                {alerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full flex items-center justify-center text-[9px] font-bold">
                    {alerts.length}
                  </span>
                )}
              </button>

              {/* Alerts Dropdown Overlay */}
              {isAlertsDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsAlertsDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Budget Status Alerts
                      </h3>
                      <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-bold">
                        {alerts.length} Active
                      </span>
                    </div>

                    <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar">
                      {alerts.length === 0 ? (
                        <p className="text-xs text-slate-400 text-center py-6">
                          All budgets are on track! No active warnings.
                        </p>
                      ) : (
                        alerts.map((alert) => (
                          <div
                            key={alert.id}
                            className={`p-2.5 rounded-xl border text-xs leading-relaxed flex gap-2 ${
                              alert.type === "danger"
                                ? "bg-rose-50 border-rose-100 text-rose-800"
                                : "bg-amber-50 border-amber-100 text-amber-800"
                            }`}
                          >
                            <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                            <div>
                              <p className="font-bold text-slate-800">{alert.title}</p>
                              <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">{alert.message}</p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Quick Profile Display */}
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Avatar"
                  className="w-9 h-9 rounded-full object-cover border border-blue-100 shadow-xs"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 border border-blue-100 font-bold text-xs select-none">
                  {user?.username?.charAt(0).toUpperCase() || "U"}
                </div>
              )}
              <div className="hidden md:flex flex-col text-left leading-tight">
                <span className="text-sm font-bold text-slate-850 select-none">
                  {user?.username || "Guest User"}
                </span>
                <span className="text-[10px] text-slate-400 font-semibold select-none">
                  {user?.role === "admin" ? "Administrator" : "User"}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* PAGES OUTLET */}
        <main className="flex-1 overflow-y-auto px-6 py-5 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto space-y-5">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  );
};

export default Layout;
