import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFinTrack } from "../context/FinTrackContext";
import { Wallet, UserPlus, Lock, Mail, User, AlertCircle, CheckCircle } from "lucide-react";

export const Register = () => {
  const { registerUser } = useFinTrack();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validate name format
    const trimmedName = username.trim();
    const nameRegex = /^[a-zA-Z][a-zA-Z\s]*$/;
    if (!nameRegex.test(trimmedName)) {
      setError("Full Name must start with a letter and contain only letters and spaces.");
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.toLowerCase().trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // Validate password length
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    setTimeout(async () => {
      const res = await registerUser(username, email, password);
      setLoading(false);
      if (res.success) {
        setSuccess("Account created successfully! Redirecting to login...");
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        setError(res.message);
      }
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 relative antialiased">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(37,99,235,0.03),transparent_50%)] pointer-events-none" />

      <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-lg p-6 z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="p-2 bg-blue-600 rounded-2xl text-white shadow-md shadow-blue-500/20 mb-3">
            <Wallet size={22} />
          </div>
          <h2 className="text-xl font-bold text-slate-800 leading-none">
            FinTrack
          </h2>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 select-none">
            Personal Finance Manager
          </span>
          <p className="text-slate-500 text-xs mt-3 font-medium">
            Create your account to get started
          </p>
        </div>

        {/* Notices */}
        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-800 text-xs">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-3 text-emerald-800 text-xs">
            <CheckCircle size={18} className="shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-0.5">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Alex Johnson"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
              />
            </div>
          </div>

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
                placeholder="alex@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-0.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-0.5">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 text-white shadow-md shadow-blue-500/10 disabled:opacity-50 mt-2 cursor-pointer"
          >
            {loading ? "Creating Account..." : (
              <>
                <UserPlus size={15} />
                Register
              </>
            )}
          </button>
        </form>

        {/* Redirect */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-600 hover:text-blue-500 font-bold transition-colors">
            Sign In
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Register;
