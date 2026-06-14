// src/views/Settings.jsx
import React, { useState } from "react";
import {
  Globe,
  Bell,
  Sliders,
  Info,
  CheckCircle2,
  Activity,
  Save
} from "lucide-react";

export const Settings = () => {
  // Settings Form State
  const [currency, setCurrency] = useState("LKR (Rs.)");
  const [timezone, setTimezone] = useState("GMT +05:30 (Sri Lanka)");
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  const [budgetThreshold, setBudgetThreshold] = useState(80);

  // Toggles
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [weeklyReports, setWeeklyReports] = useState(false);
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [defaultLanding, setDefaultLanding] = useState("Dashboard");

  // Save Feedback state
  const [saveSuccess, setSaveSuccess] = useState("");

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setSaveSuccess("Configuration settings saved successfully!");
    setTimeout(() => setSaveSuccess(""), 3000);
  };

  const Toggle = ({ value, onChange }) => (
    <div
      onClick={onChange}
      className={`w-9 h-5 rounded-full relative p-0.5 cursor-pointer flex items-center transition-colors select-none shrink-0 ${
        value ? "bg-blue-600 justify-end" : "bg-slate-200 justify-start"
      }`}
    >
      <span className="w-4 h-4 bg-white rounded-full block shadow-xs" />
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            System Settings
          </h1>
          <p className="text-slate-500 text-xs mt-0.5 font-medium">
            Configure localization, alert thresholds, and application preferences.
          </p>
        </div>
        <form onSubmit={handleSaveSettings}>
          <button
            type="submit"
            className="h-10 px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm select-none"
          >
            <Save size={14} />
            Save Settings
          </button>
        </form>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 select-none">
          <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
          {saveSuccess}
        </div>
      )}

      {/* Settings + Status grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Left: Settings Forms — 2 cols */}
        <div className="lg:col-span-2 space-y-5">

          {/* Card 1: General Settings */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/30 shrink-0">
                <Globe size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">General</h3>
                <p className="text-[10px] text-slate-400 font-medium">Currency, timezone, and date format.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1.5 font-bold select-none">
                  Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 h-10 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <option value="LKR (Rs.)">LKR (Rs.)</option>
                  <option value="USD ($)">USD ($)</option>
                  <option value="EUR (€)">EUR (€)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1.5 font-bold select-none">
                  Timezone
                </label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3 h-10 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <option value="GMT +05:30 (Sri Lanka)">GMT +05:30 (Sri Lanka)</option>
                  <option value="GMT +00:00 (UTC)">GMT +00:00 (UTC)</option>
                  <option value="GMT -05:00 (EST)">GMT -05:00 (EST)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1.5 font-bold select-none">
                  Date Format
                </label>
                <select
                  value={dateFormat}
                  onChange={(e) => setDateFormat(e.target.value)}
                  className="w-full px-3 h-10 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                </select>
              </div>
            </div>
          </div>

          {/* Card 2: Alerts & Thresholds */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/30 shrink-0">
                <Bell size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Alerts & Thresholds</h3>
                <p className="text-[10px] text-slate-400 font-medium">Budget warning sensitivity and notification channels.</p>
              </div>
            </div>

            {/* Threshold Slider */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <label className="text-[10px] text-slate-400 uppercase tracking-wide font-bold select-none">
                  Budget Warning Threshold
                </label>
                <span className="text-xs font-bold text-blue-600 select-none">{budgetThreshold}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="100"
                value={budgetThreshold}
                onChange={(e) => setBudgetThreshold(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
              <div className="flex justify-between text-[9px] text-slate-400 font-medium mt-1 select-none">
                <span>50%</span><span>100%</span>
              </div>
            </div>

            {/* Toggle Rows */}
            <div className="space-y-2.5">
              {[
                { label: "Email Budget Alerts", sub: "Send email warnings when a category exceeds the threshold.", val: emailAlerts, fn: () => setEmailAlerts(!emailAlerts) },
                { label: "Weekly Summary Digest", sub: "Receive an auto-generated weekly CSV report in your inbox.", val: weeklyReports, fn: () => setWeeklyReports(!weeklyReports) },
                { label: "In-App Alert Sounds", sub: "Play browser audio when a new budget warning fires.", val: soundAlerts, fn: () => setSoundAlerts(!soundAlerts) },
              ].map(({ label, sub, val, fn }) => (
                <div key={label} className="flex items-center justify-between p-3 bg-slate-50/50 border border-slate-100 rounded-xl">
                  <div className="min-w-0 pr-4">
                    <span className="block text-xs font-bold text-slate-700">{label}</span>
                    <span className="block text-[10px] text-slate-400 mt-0.5 font-medium leading-tight">{sub}</span>
                  </div>
                  <Toggle value={val} onChange={fn} />
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Preferences */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-4 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center border border-purple-100/30 shrink-0">
                <Sliders size={16} />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Preferences</h3>
                <p className="text-[10px] text-slate-400 font-medium">Default landing page and display theme.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1.5 font-bold select-none">
                  Default Landing View
                </label>
                <select
                  value={defaultLanding}
                  onChange={(e) => setDefaultLanding(e.target.value)}
                  className="w-full px-3 h-10 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <option value="Dashboard">Dashboard</option>
                  <option value="Transactions">Transactions</option>
                  <option value="Budgets">Budgets</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1.5 font-bold select-none">
                  System Theme
                </label>
                <select
                  disabled
                  className="w-full px-3 h-10 bg-slate-50 border border-slate-200 rounded-xl outline-none text-slate-400 text-xs font-semibold cursor-not-allowed"
                >
                  <option>Light Mode Only</option>
                </select>
                <span className="text-[9px] text-slate-400 font-medium block mt-1 leading-normal select-none">
                  * FinTrack enforces a strict light-mode palette.
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Right: Status sidebar */}
        <div className="space-y-5">

          {/* Environment Status Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-3 select-none">
              <Activity size={14} className="text-emerald-500" />
              Environment Status
            </h3>
            <div className="divide-y divide-slate-100 text-xs font-semibold text-slate-500">
              <div className="flex justify-between items-center py-2.5">
                <span>System</span>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full text-[9px] select-none">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  Online
                </span>
              </div>
              <div className="flex justify-between py-2.5 select-none">
                <span>Build</span>
                <span className="text-slate-700 font-mono text-[10px]">v1.2.0</span>
              </div>
              <div className="flex justify-between py-2.5 select-none">
                <span>Dev Port</span>
                <span className="text-slate-700 font-mono text-[10px]">:5173</span>
              </div>
            </div>
          </div>

          {/* Preferences Summary Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm select-none">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
              Active Preferences
            </h3>
            <ul className="text-xs font-semibold text-slate-500 space-y-2.5">
              <li className="flex justify-between items-center">
                <span>Currency</span>
                <span className="text-slate-700 font-bold">{currency}</span>
              </li>
              <li className="flex justify-between items-center">
                <span>Date format</span>
                <span className="text-slate-700">{dateFormat}</span>
              </li>
              <li className="flex justify-between items-center">
                <span>Warning limit</span>
                <span className="text-blue-600 font-bold">{budgetThreshold}%</span>
              </li>
              <li className="flex justify-between items-center">
                <span>Email alerts</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  emailAlerts
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                    : "bg-slate-100 text-slate-500"
                }`}>
                  {emailAlerts ? "On" : "Off"}
                </span>
              </li>
            </ul>
          </div>

          {/* Info Tip */}
          <div className="bg-blue-50/40 border border-blue-100/60 rounded-2xl p-4 flex items-start gap-2.5 select-none">
            <Info size={14} className="text-blue-500 shrink-0 mt-0.5" />
            <span className="text-[10px] text-blue-700 font-semibold leading-relaxed">
              Settings changes are applied to your current session. Use the <strong>Save Settings</strong> button to persist preferences.
            </span>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Settings;
