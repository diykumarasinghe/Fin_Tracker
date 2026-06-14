import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFinTrack } from "../context/FinTrackContext";
import { triggerWeeklyReport, triggerMonthlyReport } from "../services/userService";
import {
  User,
  Lock,
  Bell,
  Shield,
  Activity,
  LogOut,
  Camera,
  Mail,
  Calendar,
  CheckCircle2,
  Info,
  ReceiptText,
  PieChart,
  BarChart3,
  Download,
  ShieldAlert,
  Pencil
} from "lucide-react";

export const Profile = () => {
  const { user, logoutUser, transactions, budgets, alerts, updateProfile } = useFinTrack();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("profile");
  
  // Form state
  const [fullName, setFullName] = useState(user?.username || "System Admin");
  const [email, setEmail] = useState(user?.email || "admin@fintrack.com");
  
  // Preferences state
  const [prefEmailAlerts, setPrefEmailAlerts] = useState(user?.emailAlertsEnabled ?? true);
  const [prefWeeklyReports, setPrefWeeklyReports] = useState(user?.weeklyReportsEnabled ?? false);
  const [prefMonthlyReports, setPrefMonthlyReports] = useState(user?.monthlyReportsEnabled ?? false);
  const [prefSoundAlerts, setPrefSoundAlerts] = useState(true);

  // Trigger test email reports state
  const [testSending, setTestSending] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Profile update success/error state
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  const handleToggleEmailAlerts = async () => {
    const val = !prefEmailAlerts;
    setPrefEmailAlerts(val);
    const res = await updateProfile({ emailAlertsEnabled: val });
    if (!res.success) {
      setProfileError(res.message || "Failed to update notification preferences");
      setTimeout(() => setProfileError(""), 3000);
      setPrefEmailAlerts(!val);
    }
  };

  const handleToggleWeeklyReports = async () => {
    const val = !prefWeeklyReports;
    setPrefWeeklyReports(val);
    const res = await updateProfile({ weeklyReportsEnabled: val });
    if (!res.success) {
      setProfileError(res.message || "Failed to update report preferences");
      setTimeout(() => setProfileError(""), 3000);
      setPrefWeeklyReports(!val);
    }
  };

  const handleToggleMonthlyReports = async () => {
    const val = !prefMonthlyReports;
    setPrefMonthlyReports(val);
    const res = await updateProfile({ monthlyReportsEnabled: val });
    if (!res.success) {
      setProfileError(res.message || "Failed to update statement preferences");
      setTimeout(() => setProfileError(""), 3000);
      setPrefMonthlyReports(!val);
    }
  };

  const handleTestReport = async (type) => {
    if (testSending) return;
    setTestSending(true);
    setProfileSuccess(`Generating ${type} PDF and sending email...`);
    try {
      const res = type === "weekly" ? await triggerWeeklyReport() : await triggerMonthlyReport();
      if (res.success) {
        setProfileSuccess(`${res.message || "Sent!"} Check backend logs for SMTP details.`);
        setTimeout(() => setProfileSuccess(""), 5000);
      } else {
        setProfileError(res.message || "Failed to send report.");
        setTimeout(() => setProfileError(""), 3000);
      }
    } catch (err) {
      setProfileError(err.message || "Error triggering report");
      setTimeout(() => setProfileError(""), 3000);
    } finally {
      setTestSending(false);
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  // Calculations for Account Overview
  const totalTxCount = transactions.length;
  const categoriesCount = Object.keys(budgets).length;
  const alertsCount = alerts.length || 1; // display 1 as standard or alerts.length

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setProfileError("Image size must be less than 2MB");
      setTimeout(() => setProfileError(""), 3000);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result;
      const res = await updateProfile({ avatar: base64String });
      if (res.success) {
        setProfileSuccess("Profile picture updated successfully!");
        setTimeout(() => setProfileSuccess(""), 3000);
      } else {
        setProfileError(res.message || "Failed to update profile picture.");
        setTimeout(() => setProfileError(""), 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();

    // Name validation: must start with a letter, letters and spaces only, no special chars/numbers
    const trimmedName = fullName.trim();
    const nameRegex = /^[a-zA-Z][a-zA-Z\s]*$/;
    if (!nameRegex.test(trimmedName)) {
      setProfileError("Full Name must start with a letter and contain only letters and spaces.");
      setFullName(user?.username || ""); // Reset field to last saved username
      setTimeout(() => setProfileError(""), 4000);
      return;
    }

    // Email validation: standard email format
    const trimmedEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setProfileError("Please enter a valid email address (e.g. user@example.com).");
      setEmail(user?.email || ""); // Reset field to last saved email
      setTimeout(() => setProfileError(""), 4000);
      return;
    }

    const res = await updateProfile({ username: trimmedName, email: trimmedEmail });
    if (res.success) {
      setProfileSuccess("Profile changes saved successfully!");
      setTimeout(() => setProfileSuccess(""), 3000);
    } else {
      setProfileError(res.message || "Failed to save profile changes.");
      setFullName(user?.username || ""); // Reset field to last saved username on error
      setEmail(user?.email || "");       // Reset field to last saved email on error
      setTimeout(() => setProfileError(""), 3000);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match!");
      setTimeout(() => setPasswordError(""), 3000);
      return;
    }
    const res = await updateProfile({ currentPassword, password: newPassword });
    if (res.success) {
      setPasswordSuccess("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordSuccess(""), 3000);
    } else {
      setPasswordError(res.message || "Failed to update password.");
      setTimeout(() => setPasswordError(""), 3000);
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. TOP CARD: PROFILE HEADER SUMMARY */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 relative shadow-xs">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Avatar Container with Camera Overlay */}
          <div className="relative shrink-0">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover border border-blue-100 shadow-xs"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-4xl text-blue-600 select-none shadow-xs">
                {getInitials(user?.username || fullName)}
              </div>
            )}
            <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-650 shadow-sm cursor-pointer hover:bg-slate-200 transition-colors">
              <Camera size={14} />
              <input
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleAvatarChange}
              />
            </label>
          </div>

          {/* User Profile Details column */}
          <div className="text-center sm:text-left space-y-1.5">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <h2 className="text-2xl font-bold text-slate-800 leading-tight">
                {user?.username || fullName}
              </h2>
              <span className="px-2.5 py-0.5 rounded-md text-[9px] font-bold tracking-wider uppercase bg-blue-50 text-blue-600 border border-blue-100/50 select-none self-center">
                {user?.role === "admin" ? "ADMINISTRATOR" : "STANDARD USER"}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {user?.role === "admin" 
                ? "Administrator account with full system access." 
                : "Standard user account with personal finance access."}
            </p>
            
            {/* Horizontal list rows */}
            <div className="flex flex-wrap justify-center sm:justify-start items-center gap-x-4 gap-y-1.5 mt-2.5 text-slate-500 text-xs font-semibold select-none">
              <div className="flex items-center gap-2">
                <Mail size={13} className="text-slate-400" />
                <span>{user?.email || email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={13} className="text-slate-400" />
                <span>Joined {user?.role === "admin" ? "May 16, 2026" : "May 18, 2026"}</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle2 size={13} className="text-emerald-500" />
                <span>Account Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Profile Button on Right */}
        <button 
          onClick={() => setActiveTab("profile")}
          className="h-10 px-4 border border-slate-200 hover:bg-slate-50 text-blue-600 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer self-center md:self-auto shadow-xs"
        >
          <Pencil size={13} />
          Edit Profile
        </button>
      </div>

      {/* 2. TWO-COLUMN LAYOUT: SUB-SIDEBAR & MAIN CONTENT PANELS */}
      <div className="flex flex-col md:flex-row gap-5 items-start">
        
        {/* Left Column Sidebar Menu */}
        <div className="w-full md:w-64 bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between h-[360px] md:h-[400px] shrink-0 shadow-sm">
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab("profile")}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "profile"
                  ? "bg-blue-50 text-blue-650"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <User size={15} className={activeTab === "profile" ? "text-blue-600" : "text-slate-400"} />
              Profile Information
            </button>
            
            <button
              onClick={() => setActiveTab("password")}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "password"
                  ? "bg-blue-50 text-blue-650"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Lock size={15} className={activeTab === "password" ? "text-blue-600" : "text-slate-400"} />
              Change Password
            </button>

            <button
              onClick={() => setActiveTab("notifications")}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "notifications"
                  ? "bg-blue-50 text-blue-650"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Bell size={15} className={activeTab === "notifications" ? "text-blue-600" : "text-slate-400"} />
              Notification Preferences
            </button>

            <button
              onClick={() => setActiveTab("security")}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "security"
                  ? "bg-blue-50 text-blue-650"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Shield size={15} className={activeTab === "security" ? "text-blue-600" : "text-slate-400"} />
              Security Settings
            </button>

            <button
              onClick={() => setActiveTab("activity")}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === "activity"
                  ? "bg-blue-50 text-blue-650"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              <Activity size={15} className={activeTab === "activity" ? "text-blue-600" : "text-slate-400"} />
              Account Activity
            </button>
          </nav>

          {/* Logout button at bottom of sidebar card */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2.5 bg-rose-50/50 hover:bg-rose-100/50 text-rose-600 rounded-xl text-xs font-semibold transition-colors cursor-pointer border-none"
          >
            <LogOut size={14} />
            Logout
          </button>
        </div>

        {/* Right Column Content Panel */}
        <div className="flex-1 w-full space-y-5">
          
          {/* TAB CONTENT: PROFILE DETAILS (ACTIVE BY DEFAULT) */}
          {activeTab === "profile" && (
            <>
              {/* Card 2: Profile Information Form */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/30">
                    <User size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Profile Information
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                      View and update your personal information.
                    </p>
                  </div>
                </div>

              {profileSuccess && (
                <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  {profileSuccess}
                </div>
              )}
              {profileError && (
                <div className="mt-4 p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <Info size={16} className="text-rose-500 shrink-0" />
                  {profileError}
                </div>
              )}

                <form onSubmit={handleSaveChanges} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5 select-none">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3.5 h-10 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-700 text-xs font-semibold transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5 select-none">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 h-10 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-700 text-xs font-semibold transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5 select-none">
                        Access Role
                      </label>
                      <div className="pt-1 select-none">
                        <span className={`inline-flex items-center text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider border ${
                          user?.role === "admin"
                            ? "bg-rose-50 text-rose-700 border-rose-100"
                            : "bg-blue-50 text-blue-700 border-blue-100"
                        }`}>
                          {user?.role === "admin" ? "Administrator" : "Standard User"}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5 select-none">
                        Account Status
                      </label>
                      <div className="pt-1">
                        <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full select-none">
                          Active
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-5 h-10 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>

              {/* Card 3: Account Overview stats */}
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/30">
                    <BarChart3 size={16} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Account Overview
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                      Summary of your account usage and activity.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
                  {/* Metric 1 */}
                  <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 border border-purple-100/40 flex items-center justify-center shrink-0">
                      <ReceiptText size={18} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-800 leading-tight">
                        {totalTxCount}
                      </h4>
                      <p className="text-[10px] font-bold text-slate-500">
                        Total Transactions
                      </p>
                      <p className="text-[8px] text-slate-400 font-medium">
                        All time
                      </p>
                    </div>
                  </div>

                  {/* Metric 2 */}
                  <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100/40 flex items-center justify-center shrink-0">
                      <PieChart size={18} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-800 leading-tight">
                        {categoriesCount}
                      </h4>
                      <p className="text-[10px] font-bold text-slate-500">
                        Budget Categories
                      </p>
                      <p className="text-[8px] text-slate-400 font-medium">
                        Created
                      </p>
                    </div>
                  </div>

                  {/* Metric 3 */}
                  <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 border border-amber-100/40 flex items-center justify-center shrink-0">
                      <Download size={18} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-800 leading-tight">
                        6
                      </h4>
                      <p className="text-[10px] font-bold text-slate-500">
                        Reports Generated
                      </p>
                      <p className="text-[8px] text-slate-400 font-medium">
                        This month
                      </p>
                    </div>
                  </div>

                  {/* Metric 4 */}
                  <div className="bg-slate-50/50 border border-slate-100 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 border border-blue-100/40 flex items-center justify-center shrink-0">
                      <ShieldAlert size={18} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-slate-800 leading-tight">
                        {alertsCount}
                      </h4>
                      <p className="text-[10px] font-bold text-slate-500">
                        Security Alerts
                      </p>
                      <p className="text-[8px] text-slate-400 font-medium">
                        This month
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB CONTENT: CHANGE PASSWORD */}
          {activeTab === "password" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/30">
                  <Lock size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Change Password
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                    Update your account password to secure it.
                  </p>
                </div>
              </div>

              {passwordSuccess && (
                <div className="mt-4 p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  {passwordSuccess}
                </div>
              )}

              {passwordError && (
                <div className="mt-4 p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <Info size={16} className="text-rose-500 shrink-0" />
                  {passwordError}
                </div>
              )}

              <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5 select-none">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full md:w-2/3 px-3.5 h-10 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-705 text-xs font-semibold transition-colors"
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5 select-none">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full md:w-2/3 px-3.5 h-10 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-705 text-xs font-semibold transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5 select-none">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full md:w-2/3 px-3.5 h-10 bg-white border border-slate-200 focus:border-blue-500 rounded-xl outline-none text-slate-705 text-xs font-semibold transition-colors"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="px-5 h-10 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs flex items-center justify-center transition-colors cursor-pointer shadow-sm"
                  >
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB CONTENT: NOTIFICATIONS PREFERENCES */}
          {activeTab === "notifications" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/30">
                  <Bell size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Notification Preferences
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                    Choose what alerts and notifications you receive.
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between p-3 bg-slate-50/40 border border-slate-100 rounded-xl">
                  <div>
                    <div className="font-bold text-slate-800">Email Budget Limit Alerts</div>
                    <div className="text-[10px] text-slate-450 mt-0.5">Receive email warnings when categories exceed 80% limit.</div>
                  </div>
                  <div
                    onClick={handleToggleEmailAlerts}
                    className={`w-9 h-5 rounded-full relative p-0.5 cursor-pointer flex items-center select-none ${
                      prefEmailAlerts ? "bg-blue-600 justify-end" : "bg-slate-200 justify-start"
                    }`}
                  >
                    <span className="w-4 h-4 bg-white rounded-full block shadow-xs" />
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50/40 border border-slate-100 rounded-xl">
                  <div>
                    <div className="font-bold text-slate-800">Weekly Summary Reports</div>
                    <div className="text-[10px] text-slate-450 mt-0.5">Get automatic weekly PDF reports sent to inbox.</div>
                  </div>
                  <div className="flex items-center gap-3">
                    {import.meta.env.DEV && (
                      <button
                        onClick={() => handleTestReport("weekly")}
                        disabled={testSending}
                        className="px-2.5 h-7 text-[10px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200/50 rounded-lg cursor-pointer transition-colors disabled:opacity-50 select-none shadow-xs"
                      >
                        Test Weekly PDF
                      </button>
                    )}
                    <div
                      onClick={handleToggleWeeklyReports}
                      className={`w-9 h-5 rounded-full relative p-0.5 cursor-pointer flex items-center select-none ${
                        prefWeeklyReports ? "bg-blue-600 justify-end" : "bg-slate-200 justify-start"
                      }`}
                    >
                      <span className="w-4 h-4 bg-white rounded-full block shadow-xs" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50/40 border border-slate-100 rounded-xl">
                  <div>
                    <div className="font-bold text-slate-800">Monthly PDF Statements</div>
                    <div className="text-[10px] text-slate-450 mt-0.5">Get a professional PDF statement emailed on the 1st of every month.</div>
                  </div>
                  <div className="flex items-center gap-3">
                    {import.meta.env.DEV && (
                      <button
                        onClick={() => handleTestReport("monthly")}
                        disabled={testSending}
                        className="px-2.5 h-7 text-[10px] font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-200/50 rounded-lg cursor-pointer transition-colors disabled:opacity-50 select-none shadow-xs"
                      >
                        Test Monthly PDF
                      </button>
                    )}
                    <div
                      onClick={handleToggleMonthlyReports}
                      className={`w-9 h-5 rounded-full relative p-0.5 cursor-pointer flex items-center select-none ${
                        prefMonthlyReports ? "bg-blue-600 justify-end" : "bg-slate-200 justify-start"
                      }`}
                    >
                      <span className="w-4 h-4 bg-white rounded-full block shadow-xs" />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50/40 border border-slate-100 rounded-xl">
                  <div>
                    <div className="font-bold text-slate-800">System Notification Sound</div>
                    <div className="text-[10px] text-slate-450 mt-0.5">Play sound on warning drawer alerts.</div>
                  </div>
                  <div
                    onClick={() => setPrefSoundAlerts(!prefSoundAlerts)}
                    className={`w-9 h-5 rounded-full relative p-0.5 cursor-pointer flex items-center select-none ${
                      prefSoundAlerts ? "bg-blue-600 justify-end" : "bg-slate-200 justify-start"
                    }`}
                  >
                    <span className="w-4 h-4 bg-white rounded-full block shadow-xs" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: SECURITY SETTINGS */}
          {activeTab === "security" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/30">
                  <Shield size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Security Settings
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                    Manage your account security and authentication settings.
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between p-3 bg-slate-50/40 border border-slate-100 rounded-xl">
                  <div>
                    <div className="font-bold text-slate-800">Two-Factor Authentication (2FA)</div>
                    <div className="text-[10px] text-slate-450 mt-0.5">Secure your system admin account with an extra verification step.</div>
                  </div>
                  <div className="w-9 h-5 bg-slate-250 rounded-full relative p-0.5 cursor-pointer flex items-center justify-start select-none">
                    <span className="w-4 h-4 bg-white rounded-full block shadow-xs" />
                  </div>
                </div>

                <div className="pt-2">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-3 select-none">Active Login Sessions</h4>
                  <div className="border border-slate-100 rounded-xl divide-y divide-slate-100 bg-white">
                    <div className="p-3 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-750">Windows Desktop - Chrome Browser</div>
                        <div className="text-[9px] text-slate-400 mt-0.5">Colombo, Sri Lanka - IP: 192.168.1.52 (Current Session)</div>
                      </div>
                      <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full select-none">Online</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: ACCOUNT ACTIVITY LOGS */}
          {activeTab === "activity" && (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/30">
                  <Activity size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    Account Activity
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
                    Review recent access logs and changes for your account.
                  </p>
                </div>
              </div>

              <div className="space-y-3.5 max-h-[280px] overflow-y-auto custom-scrollbar pr-1.5 text-xs">
                <div className="flex justify-between items-start p-3 bg-slate-50/30 border border-slate-100 rounded-xl">
                  <div>
                    <span className="font-bold text-blue-600">[Sign In Success]</span>
                    <p className="text-slate-600 text-[11px] mt-0.5">Logged in with role: admin</p>
                  </div>
                  <span className="text-[9px] text-slate-400 font-semibold mt-0.5">Today, 3:43 PM</span>
                </div>

                <div className="flex justify-between items-start p-3 bg-slate-50/30 border border-slate-100 rounded-xl">
                  <div>
                    <span className="font-bold text-blue-600">[Update Budget Limit]</span>
                    <p className="text-slate-600 text-[11px] mt-0.5">Adjusted budget for Healthcare to Rs. 100.00</p>
                  </div>
                  <span className="text-[9px] text-slate-400 font-semibold mt-0.5">Today, 4:11 PM</span>
                </div>

                <div className="flex justify-between items-start p-3 bg-slate-50/30 border border-slate-100 rounded-xl">
                  <div>
                    <span className="font-bold text-slate-500">[Sign Out]</span>
                    <p className="text-slate-600 text-[11px] mt-0.5">Session ended by user</p>
                  </div>
                  <span className="text-[9px] text-slate-400 font-semibold mt-0.5">Today, 3:43 PM</span>
                </div>
              </div>
            </div>
          )}

          {/* 3. HELP TIP BANNER */}
          <div className="bg-blue-50/40 border border-blue-100/60 rounded-2xl p-4 flex items-start gap-3 select-none text-[11px] text-blue-700 font-semibold leading-relaxed">
            <Info size={16} className="text-blue-500 shrink-0 mt-0.5" />
            <span>
              Tip: Keep your profile information up to date to ensure account security and important notifications.
            </span>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Profile;
