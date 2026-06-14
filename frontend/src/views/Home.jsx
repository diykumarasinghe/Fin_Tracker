// src/views/Home.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PieChart,
  BarChart3,
  Shield,
  Download,
  ArrowRight,
  CheckCircle2,
  Zap,
  Users,
  Star,
  ChevronRight,
  ReceiptText,
  Target,
  Lock
} from "lucide-react";

// Animated counter hook
const useCounter = (target, duration = 1800) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return count;
};

const StatCounter = ({ value, suffix, prefix }) => {
  const count = useCounter(value);
  return <span>{prefix}{count.toLocaleString()}{suffix}</span>;
};

export const Home = () => {
  const [activeFeature, setActiveFeature] = useState(0);

  const features = [
    {
      icon: ReceiptText,
      color: "blue",
      title: "Transaction Tracking",
      desc: "Log every income and expense instantly. Full CRUD operations with category tagging, date filtering, and search.",
      bullets: ["Add income & expense entries", "Edit or delete any record", "Search & filter by category", "Paginated ledger view"]
    },
    {
      icon: Target,
      color: "emerald",
      title: "Budget Management",
      desc: "Set monthly budget limits per category. Visual progress bars show exactly how much you've spent vs your limit.",
      bullets: ["Custom per-category budgets", "Visual progress indicators", "Overspend warnings & alerts", "Monthly reset tracking"]
    },
    {
      icon: BarChart3,
      color: "violet",
      title: "Financial Reports",
      desc: "Understand your money with interactive charts, summaries, and exportable reports in PDF and CSV.",
      bullets: ["Income vs Expense trend chart", "Category breakdown donut", "Export PDF & CSV reports", "Monthly summaries"]
    },
    {
      icon: Shield,
      color: "amber",
      title: "Admin Panel",
      desc: "System administrators get a dedicated control panel to monitor all users, activity logs, and platform health.",
      bullets: ["User directory management", "Live audit trail logs", "System activity monitoring", "Role-based access control"]
    }
  ];

  const featureColors = {
    blue:   { bg: "bg-blue-50",   icon: "text-blue-600",   border: "border-blue-200",   badge: "bg-blue-600" },
    emerald:{ bg: "bg-emerald-50",icon: "text-emerald-600",border: "border-emerald-200",badge: "bg-emerald-600" },
    violet: { bg: "bg-violet-50", icon: "text-violet-600", border: "border-violet-200", badge: "bg-violet-600" },
    amber:  { bg: "bg-amber-50",  icon: "text-amber-600",  border: "border-amber-200",  badge: "bg-amber-600" }
  };

  const testimonials = [
    { name: "Dineth R.", role: "Software Engineer", text: "FinTrack completely changed how I manage my salary. Budget alerts have saved me multiple times!", stars: 5 },
    { name: "Amaya S.", role: "Freelancer", text: "The PDF export for reports is perfect for my accountant. Clean, professional, and easy to use.", stars: 5 },
    { name: "Kasun P.", role: "University Student", text: "Finally a finance app that isn't overwhelming. The dashboard gives me everything I need at a glance.", stars: 5 }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] antialiased font-sans">

      {/* ── NAVBAR ──────────────────────────────────────────── */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-slate-200/80 shadow-sm">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-blue-600 rounded-xl text-white shadow-sm">
              <Wallet size={18} />
            </div>
            <div>
              <span className="text-sm font-bold text-slate-800 tracking-tight">FinTrack</span>
              <span className="hidden sm:block text-[9px] text-slate-400 font-semibold uppercase tracking-wider -mt-0.5">Personal Finance</span>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-500">
            <a href="#features" className="hover:text-slate-800 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-slate-800 transition-colors">How It Works</a>
            <a href="#testimonials" className="hover:text-slate-800 transition-colors">Reviews</a>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="h-9 px-4 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs transition-colors flex items-center"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-sm shadow-blue-500/20"
            >
              Get Started
              <ChevronRight size={13} />
            </Link>
          </div>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Background glow effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(37,99,235,0.06),transparent_60%)] pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-64 h-64 bg-blue-100/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-32 right-1/4 w-48 h-48 bg-emerald-100/30 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-6xl mx-auto px-5 pt-20 pb-16 text-center relative z-10">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-700 font-bold text-[10px] uppercase tracking-widest px-3.5 py-1.5 rounded-full mb-6 select-none">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
            Personal Finance Management Platform
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-800 tracking-tight leading-tight max-w-3xl mx-auto">
            Take Control of{" "}
            <span className="text-blue-600">Your Money</span>
            <br />with Confidence
          </h1>

          <p className="mt-5 text-slate-500 text-base font-medium max-w-xl mx-auto leading-relaxed">
            Track income, manage expenses, set budgets, and generate reports —
            all in one clean, powerful dashboard built for individuals and teams.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <Link
              to="/register"
              className="h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-sm transition-all flex items-center gap-2 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 hover:-translate-y-0.5"
            >
              Start Tracking Free
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="h-12 px-8 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-2xl text-sm transition-all flex items-center gap-2 shadow-sm hover:-translate-y-0.5"
            >
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Try Demo Account
            </Link>
          </div>

          {/* Trust row */}
          <div className="flex items-center justify-center gap-6 mt-8 text-[10px] font-semibold text-slate-400 flex-wrap">
            {[
              { icon: Lock, text: "No credit card required" },
              { icon: Zap, text: "Instant setup" },
              { icon: Shield, text: "Role-based access" }
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="flex items-center gap-1.5">
                <Icon size={11} className="text-slate-400" />
                {text}
              </span>
            ))}
          </div>
        </div>

        {/* ── Dashboard Preview Card ── */}
        <div className="max-w-5xl mx-auto px-5 pb-16 relative z-10">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl shadow-slate-200/60 overflow-hidden">
            {/* Fake browser bar */}
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 bg-rose-400 rounded-full" />
              <span className="w-2.5 h-2.5 bg-amber-400 rounded-full" />
              <span className="w-2.5 h-2.5 bg-emerald-400 rounded-full" />
              <div className="flex-1 mx-4 bg-white border border-slate-200 rounded-lg px-3 py-1 text-[10px] text-slate-400 font-mono">
                localhost:5173/dashboard
              </div>
            </div>

            {/* Mini dashboard preview */}
            <div className="p-5 bg-[#F8FAFC]">
              {/* KPI cards row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { label: "Net Balance", value: "Rs. 1,005,525", color: "text-slate-800", icon: Wallet, iconBg: "bg-blue-50 text-blue-600" },
                  { label: "Monthly Income", value: "Rs. 1,003,500", color: "text-emerald-600", icon: TrendingUp, iconBg: "bg-emerald-50 text-emerald-600" },
                  { label: "Expenses", value: "Rs. 1,377", color: "text-slate-800", icon: TrendingDown, iconBg: "bg-rose-50 text-rose-600" },
                  { label: "Savings Rate", value: "99.9%", color: "text-blue-600", icon: PieChart, iconBg: "bg-indigo-50 text-indigo-600" }
                ].map(({ label, value, color, icon: Icon, iconBg }) => (
                  <div key={label} className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">{label}</span>
                      <div className={`w-7 h-7 rounded-lg ${iconBg} flex items-center justify-center shrink-0`}>
                        <Icon size={12} />
                      </div>
                    </div>
                    <span className={`text-sm font-bold ${color}`}>{value}</span>
                  </div>
                ))}
              </div>

              {/* Chart + Donut row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2 bg-white border border-slate-200/80 rounded-xl p-3 h-28 shadow-sm flex flex-col justify-between">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Daily Finance Trend</span>
                  {/* Fake line chart */}
                  <svg viewBox="0 0 240 60" className="w-full h-16">
                    <defs>
                      <linearGradient id="heroIncome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity="0.15"/>
                        <stop offset="100%" stopColor="#10B981" stopOpacity="0"/>
                      </linearGradient>
                      <linearGradient id="heroExpense" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EF4444" stopOpacity="0.12"/>
                        <stop offset="100%" stopColor="#EF4444" stopOpacity="0"/>
                      </linearGradient>
                    </defs>
                    {/* Grid lines */}
                    {[15, 30, 45].map(y => (
                      <line key={y} x1="0" y1={y} x2="240" y2={y} stroke="#F1F5F9" strokeWidth="1"/>
                    ))}
                    {/* Income area */}
                    <path d="M0,52 C20,50 40,45 60,30 C80,15 100,10 120,8 C140,6 160,10 180,12 C200,14 220,8 240,4 L240,60 L0,60Z"
                      fill="url(#heroIncome)" />
                    <path d="M0,52 C20,50 40,45 60,30 C80,15 100,10 120,8 C140,6 160,10 180,12 C200,14 220,8 240,4"
                      fill="none" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round"/>
                    {/* Expense area */}
                    <path d="M0,58 C20,57 40,56 60,55 C80,54 100,53 120,54 C140,55 160,53 180,55 C200,57 220,55 240,56 L240,60 L0,60Z"
                      fill="url(#heroExpense)"/>
                    <path d="M0,58 C20,57 40,56 60,55 C80,54 100,53 120,54 C140,55 160,53 180,55 C200,57 220,55 240,56"
                      fill="none" stroke="#EF4444" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="4 2"/>
                    {/* Dots */}
                    {[[120,8],[180,12],[240,4]].map(([cx,cy],i) => (
                      <circle key={i} cx={cx} cy={cy} r="2.5" fill="#10B981"/>
                    ))}
                  </svg>
                </div>
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 h-28 shadow-sm flex flex-col justify-center items-center gap-2">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">Expenses</span>
                  {/* Fake donut */}
                  <svg viewBox="0 0 60 60" className="w-14 h-14">
                    <circle cx="30" cy="30" r="22" fill="none" stroke="#F1F5F9" strokeWidth="10"/>
                    <circle cx="30" cy="30" r="22" fill="none" stroke="#2563EB" strokeWidth="10"
                      strokeDasharray="50 88" strokeLinecap="round" transform="rotate(-90 30 30)"/>
                    <circle cx="30" cy="30" r="22" fill="none" stroke="#10B981" strokeWidth="10"
                      strokeDasharray="22 116" strokeLinecap="round" transform="rotate(22 30 30)"/>
                    <circle cx="30" cy="30" r="22" fill="none" stroke="#F59E0B" strokeWidth="10"
                      strokeDasharray="16 122" strokeLinecap="round" transform="rotate(112 30 30)"/>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── STATS STRIP ─────────────────────────────────────── */}
      <section className="bg-blue-600 py-10">
        <div className="max-w-4xl mx-auto px-5 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center text-white">
          {[
            { value: 500, suffix: "+", label: "Active Users" },
            { value: 12000, suffix: "+", label: "Transactions Tracked" },
            { value: 98, suffix: "%", label: "User Satisfaction" },
            { value: 4, suffix: " Roles", label: "Access Levels" }
          ].map(({ value, suffix, label }) => (
            <div key={label}>
              <div className="text-3xl font-bold tracking-tight">
                <StatCounter value={value} suffix={suffix} />
              </div>
              <div className="text-blue-200 text-xs font-semibold mt-1">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURES ────────────────────────────────────────── */}
      <section id="features" className="py-20">
        <div className="max-w-6xl mx-auto px-5">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-slate-100 text-slate-500 font-bold text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full mb-4 select-none">
              <Zap size={10} />
              Platform Features
            </div>
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
              Everything you need to manage money
            </h2>
            <p className="text-slate-500 text-sm mt-2 font-medium max-w-lg mx-auto">
              Built with real-world role separation — regular users manage their own finances,
              admins oversee the whole system.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            {/* Feature selector buttons */}
            <div className="space-y-3">
              {features.map((f, i) => {
                const c = featureColors[f.color];
                const Icon = f.icon;
                const isActive = activeFeature === i;
                return (
                  <button
                    key={f.title}
                    onClick={() => setActiveFeature(i)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                      isActive
                        ? `bg-white border-slate-200 shadow-md`
                        : `bg-white/50 border-slate-200/60 hover:bg-white hover:border-slate-200 hover:shadow-sm`
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`w-9 h-9 rounded-xl ${c.bg} ${c.icon} flex items-center justify-center shrink-0 border ${c.border}`}>
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-800">{f.title}</h3>
                        <p className="text-[11px] text-slate-500 mt-0.5 font-medium leading-relaxed line-clamp-2">
                          {f.desc}
                        </p>
                      </div>
                      <ChevronRight size={14} className={`shrink-0 mt-1 transition-transform ${isActive ? "text-blue-500 rotate-90" : "text-slate-300"}`} />
                    </div>

                    {isActive && (
                      <ul className="mt-3 pl-12 space-y-1.5">
                        {f.bullets.map((b) => (
                          <li key={b} className="flex items-center gap-2 text-[11px] text-slate-600 font-semibold">
                            <CheckCircle2 size={11} className={c.icon} />
                            {b}
                          </li>
                        ))}
                      </ul>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Feature illustration card */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xl shadow-slate-200/40 sticky top-24">
              {(() => {
                const f = features[activeFeature];
                const c = featureColors[f.color];
                const Icon = f.icon;
                return (
                  <div>
                    <div className={`w-12 h-12 rounded-2xl ${c.bg} ${c.icon} flex items-center justify-center border ${c.border} mb-4`}>
                      <Icon size={22} />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">{f.title}</h3>
                    <p className="text-xs text-slate-500 mt-1.5 font-medium leading-relaxed">{f.desc}</p>

                    <div className="mt-5 space-y-2.5">
                      {f.bullets.map((b) => (
                        <div key={b} className="flex items-center gap-3 p-3 bg-slate-50/70 border border-slate-100 rounded-xl">
                          <div className={`w-5 h-5 rounded-lg ${c.bg} ${c.icon} flex items-center justify-center shrink-0`}>
                            <CheckCircle2 size={11} />
                          </div>
                          <span className="text-xs font-semibold text-slate-700">{b}</span>
                        </div>
                      ))}
                    </div>

                    <Link
                      to="/register"
                      className={`mt-5 w-full h-10 ${c.badge} hover:opacity-90 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-sm`}
                    >
                      Get Started with {f.title}
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────────────────── */}
      <section id="how-it-works" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-5xl mx-auto px-5">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-600 font-bold text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full mb-4 select-none border border-emerald-100">
              <CheckCircle2 size={10} />
              Simple Setup
            </div>
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
              Up and running in minutes
            </h2>
            <p className="text-slate-500 text-sm mt-2 font-medium">
              No complex setup. Just register and start tracking.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            {[
              { step: "01", icon: Users, color: "blue",   title: "Create Account",     desc: "Register with your email or try the demo account instantly — no credit card needed." },
              { step: "02", icon: ReceiptText, color: "emerald", title: "Log Transactions",  desc: "Add your income sources and expense entries with categories, amounts, and dates." },
              { step: "03", icon: Target, color: "violet", title: "Set Your Budgets",   desc: "Define monthly spending limits for each category. Get alerted when nearing the limit." },
              { step: "04", icon: Download, color: "amber",  title: "Export Reports",      desc: "Download your financial data as PDF or CSV for record-keeping or accountant handover." }
            ].map(({ step, icon: Icon, color, title, desc }) => {
              const c = featureColors[color];
              return (
                <div key={step} className="relative">
                  {/* Connector line */}
                  <div className="hidden sm:block absolute top-5 left-[calc(100%-0px)] w-full h-px bg-slate-200 z-0 translate-x-3" />
                  <div className="relative z-10 flex flex-col items-center text-center gap-3">
                    <div className={`w-10 h-10 rounded-2xl ${c.bg} ${c.icon} flex items-center justify-center border ${c.border} shadow-sm`}>
                      <Icon size={18} />
                    </div>
                    <div>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{step}</span>
                      <h3 className="text-sm font-bold text-slate-800 mt-0.5">{title}</h3>
                      <p className="text-[11px] text-slate-500 mt-1 font-medium leading-relaxed">{desc}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── ROLE CARDS ──────────────────────────────────────── */}
      <section className="py-20 bg-slate-50/70 border-t border-slate-100">
        <div className="max-w-4xl mx-auto px-5">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
              Two roles, one platform
            </h2>
            <p className="text-slate-500 text-sm mt-2 font-medium">
              FinTrack serves both personal users and system administrators with role-appropriate dashboards.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* User Card */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center mb-4">
                <Users size={18} />
              </div>
              <h3 className="text-base font-bold text-slate-800">Regular User</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium mb-4">Manage your personal finances independently.</p>
              <ul className="space-y-2">
                {["Add & manage income/expenses", "Set monthly budgets", "View personal reports", "Download PDF & CSV exports", "Update profile information"].map(item => (
                  <li key={item} className="flex items-center gap-2 text-xs text-slate-600 font-semibold">
                    <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/register"
                className="mt-5 w-full h-9 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm">
                Register as User <ArrowRight size={12} />
              </Link>
            </div>

            {/* Admin Card */}
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-3xl p-6 shadow-sm hover:shadow-md transition-shadow text-white">
              <div className="w-10 h-10 rounded-2xl bg-white/10 text-white border border-white/20 flex items-center justify-center mb-4">
                <Shield size={18} />
              </div>
              <h3 className="text-base font-bold text-white">System Admin</h3>
              <p className="text-xs text-slate-400 mt-1 font-medium mb-4">Monitor and manage the entire platform.</p>
              <ul className="space-y-2">
                {["View all registered users", "Monitor all transactions", "Access live audit trails", "View platform-wide reports", "Manage system settings"].map(item => (
                  <li key={item} className="flex items-center gap-2 text-xs text-slate-300 font-semibold">
                    <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/login"
                className="mt-5 w-full h-9 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors">
                Admin Login <Lock size={12} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ────────────────────────────────────── */}
      <section id="testimonials" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-5xl mx-auto px-5">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-600 font-bold text-[10px] uppercase tracking-widest px-3 py-1.5 rounded-full mb-4 select-none border border-amber-100">
              <Star size={10} fill="currentColor" />
              User Reviews
            </div>
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">
              Loved by users
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {testimonials.map(({ name, role, text, stars }) => (
              <div key={name} className="bg-slate-50/70 border border-slate-100 rounded-2xl p-5">
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: stars }).map((_, i) => (
                    <Star key={i} size={12} className="text-amber-400" fill="#FBBF24" />
                  ))}
                </div>
                <p className="text-xs text-slate-600 font-medium leading-relaxed mb-4">"{text}"</p>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs shrink-0">
                    {name[0]}
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-slate-800">{name}</span>
                    <span className="block text-[10px] text-slate-400 font-medium">{role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA STRIP ───────────────────────────────────────── */}
      <section className="py-20 bg-blue-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.06),transparent_50%)] pointer-events-none" />
        <div className="max-w-3xl mx-auto px-5 text-center relative z-10">
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Ready to take control of your finances?
          </h2>
          <p className="text-blue-200 text-sm font-medium mt-3 max-w-lg mx-auto">
            Join FinTrack today. Set up your budget, track every transaction,
            and download reports — all for free.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-8">
            <Link
              to="/register"
              className="h-12 px-8 bg-white text-blue-600 hover:bg-blue-50 font-bold rounded-2xl text-sm transition-all flex items-center gap-2 shadow-lg hover:-translate-y-0.5"
            >
              Create Free Account
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/login"
              className="h-12 px-8 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold rounded-2xl text-sm transition-all flex items-center gap-2 hover:-translate-y-0.5"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer className="bg-slate-900 text-slate-400 py-8">
        <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <div className="p-1 bg-blue-600 rounded-lg text-white">
              <Wallet size={14} />
            </div>
            <span className="text-slate-300">FinTrack</span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-500">Personal Finance Management</span>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <span>© 2026 FinTrack. All rights reserved.</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Home;
