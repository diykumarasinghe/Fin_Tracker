import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useFinTrack } from "../context/FinTrackContext";
import { Wallet, LogIn, Lock, Mail, AlertCircle } from "lucide-react";

export const Login = () => {
  const { loginUser } = useFinTrack();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    setTimeout(async () => {
      const res = await loginUser(email, password);
      setLoading(false);
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setError(res.message);
      }
    }, 600);
  };

  const handleDemoLogin = () => {
    setEmail("user@fintrack.com");
    setPassword("User@123");
    setLoading(true);
    setTimeout(async () => {
      const res = await loginUser("user@fintrack.com", "User@123");
      setLoading(false);
      if (res.success) {
        navigate(from, { replace: true });
      }
    }, 400);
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
            Personal Finance Manager
          </span>
          <p className="text-slate-500 text-xs mt-3 font-medium">
            Sign in to your account
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-center gap-3 text-rose-800 text-xs">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="space-y-1.5">
            <div className="flex justify-between items-center pl-0.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Password
              </label>
              <Link to="/forgot-credentials" className="text-[10px] text-blue-600 hover:text-blue-500 font-bold transition-colors">
                Forgot Username/Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 text-slate-400" size={16} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-250 focus:border-blue-500 rounded-xl outline-none text-slate-800 text-xs transition-all focus:ring-4 focus:ring-blue-500/5 placeholder:text-slate-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 text-white shadow-md shadow-blue-500/10 disabled:opacity-50 mt-2 cursor-pointer"
          >
            {loading ? "Authenticating..." : (
              <>
                <LogIn size={15} />
                Sign In
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-5 items-center">
          <div className="flex-grow border-t border-slate-200"></div>
          <span className="flex-shrink mx-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Or Test Drive</span>
          <div className="flex-grow border-t border-slate-200"></div>
        </div>

        {/* Quick Demo Login */}
        <button
          onClick={handleDemoLogin}
          disabled={loading}
          className="w-full py-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl font-bold text-[11px] text-slate-600 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          Log In with Demo Account
        </button>

        {/* Register Redirect */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Don't have an account?{" "}
          <Link to="/register" className="text-blue-600 hover:text-blue-500 font-bold transition-colors">
            Create Account
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
