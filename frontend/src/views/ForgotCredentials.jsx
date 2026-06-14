// src/views/ForgotCredentials.jsx
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { forgotUsername, forgotPassword, resetPassword } from "../services/authService";
import { Wallet, Mail, Lock, Key, ChevronLeft, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";

export const ForgotCredentials = () => {
  const [activeTab, setActiveTab] = useState("username"); // "username" or "password"
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [step, setStep] = useState(1); // For password reset: 1 = email input, 2 = code & new password
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleUsernameRecovery = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const res = await forgotUsername(email);
      setLoading(false);
      if (res.success) {
        setSuccessMessage(res.message);
      } else {
        setError(res.message || "Failed to recover username. Please try again.");
      }
    } catch (err) {
      setLoading(false);
      setError("An unexpected error occurred. Please try again.");
    }
  };

  const handlePasswordResetRequest = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");
    setLoading(true);

    try {
      const res = await forgotPassword(email);
      setLoading(false);
      if (res.success) {
        setSuccessMessage(res.message);
        setStep(2);
      } else {
        setError(res.message || "Failed to send reset code. Please try again.");
      }
    } catch (err) {
      setLoading(false);
      setError("An unexpected error occurred. Please try again.");
    }
  };

  const handlePasswordResetSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(email, code, newPassword);
      setLoading(false);
      if (res.success) {
        setSuccessMessage(res.message);
        setStep(3); // Completed step
      } else {
        setError(res.message || "Invalid or expired verification code.");
      }
    } catch (err) {
      setLoading(false);
      setError("An unexpected error occurred. Please try again.");
    }
  };

  const handleResetForm = () => {
    setEmail("");
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setSuccessMessage("");
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 relative antialiased">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(37,99,235,0.03),transparent_50%)] pointer-events-none" />

      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-lg p-6 z-10">
        
        {/* Logo and Brand */}
        <div className="flex flex-col items-center mb-6">
          <div className="p-2 bg-blue-600 rounded-2xl text-white shadow-md shadow-blue-500/20 mb-3">
            <Wallet size={22} />
          </div>
          <h2 className="text-xl font-bold text-slate-800 leading-none">
            FinTrack
          </h2>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 select-none">
            Credential Recovery
          </span>
        </div>

        {/* Tab Buttons */}
        {step !== 3 && (
          <div className="flex border-b border-slate-100 mb-6 p-0.5 bg-slate-50/80 rounded-lg">
            <button
              onClick={() => {
                setActiveTab("username");
                handleResetForm();
              }}
              disabled={step === 2}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                activeTab === "username"
                  ? "bg-white text-blue-600 shadow-xs"
                  : "text-slate-400 hover:text-slate-600 cursor-pointer disabled:opacity-50"
              }`}
            >
              Forgot Username
            </button>
            <button
              onClick={() => {
                setActiveTab("password");
                handleResetForm();
              }}
              disabled={step === 2}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                activeTab === "password"
                  ? "bg-white text-blue-600 shadow-xs"
                  : "text-slate-400 hover:text-slate-600 cursor-pointer disabled:opacity-50"
              }`}
            >
              Reset Password
            </button>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-800 text-xs">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && step !== 3 && (
          <div className="mb-4 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3 text-emerald-800 text-xs">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* ── FORGOT USERNAME TAB ── */}
        {activeTab === "username" && step !== 3 && (
          <form onSubmit={handleUsernameRecovery} className="space-y-4">
            <p className="text-slate-500 text-xs text-center mb-2 font-medium">
              Enter your registered email address to retrieve your account username.
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-0.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 text-slate-400" size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 text-white shadow-md shadow-blue-500/10 disabled:opacity-50 mt-2 cursor-pointer"
            >
              {loading ? (
                <RefreshCw size={15} className="animate-spin" />
              ) : (
                "Retrieve Username"
              )}
            </button>
          </form>
        )}

        {/* ── FORGOT PASSWORD TAB ── */}
        {activeTab === "password" && (
          <>
            {/* Step 1: Request Reset Code */}
            {step === 1 && (
              <form onSubmit={handlePasswordResetRequest} className="space-y-4">
                <p className="text-slate-500 text-xs text-center mb-2 font-medium">
                  Enter your email to receive a 6-digit password reset verification code.
                </p>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-0.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3 text-slate-400" size={16} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 text-white shadow-md shadow-blue-500/10 disabled:opacity-50 mt-2 cursor-pointer"
                >
                  {loading ? (
                    <RefreshCw size={15} className="animate-spin" />
                  ) : (
                    "Send Verification Code"
                  )}
                </button>
              </form>
            )}

            {/* Step 2: Submit Reset Code & New Password */}
            {step === 2 && (
              <form onSubmit={handlePasswordResetSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-0.5">
                    6-Digit Verification Code
                  </label>
                  <div className="relative">
                    <Key className="absolute left-3.5 top-3 text-slate-400" size={16} />
                    <input
                      type="text"
                      maxLength={6}
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter 6-digit code"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs tracking-widest font-semibold transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-0.5">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 text-slate-400" size={16} />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-0.5">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3 text-slate-400" size={16} />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-1/3 py-3 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-xs transition-all text-slate-600 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 text-white shadow-md shadow-blue-500/10 disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <RefreshCw size={15} className="animate-spin" />
                    ) : (
                      "Reset Password"
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Success Completed Screen */}
            {step === 3 && (
              <div className="text-center py-4 space-y-4">
                <div className="flex justify-center text-emerald-500">
                  <CheckCircle2 size={48} className="animate-bounce" />
                </div>
                <h3 className="text-base font-bold text-slate-800">Password Reset Complete!</h3>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Your password has been successfully updated. You can now use your new password to sign in to your dashboard.
                </p>
                <Link
                  to="/login"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 text-white shadow-md shadow-blue-500/10 inline-block text-center cursor-pointer"
                >
                  Return to Login
                </Link>
              </div>
            )}
          </>
        )}

        {/* Back to Login Redirect (only when not in complete success mode) */}
        {step !== 3 && (
          <div className="mt-6 pt-4 border-t border-slate-100">
            <Link
              to="/login"
              className="flex items-center justify-center gap-1 text-xs text-slate-500 hover:text-blue-600 font-semibold transition-colors"
            >
              <ChevronLeft size={14} />
              Back to Sign In
            </Link>
          </div>
        )}

      </div>
    </div>
  );
};

export default ForgotCredentials;
