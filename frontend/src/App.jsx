// src/App.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { FinTrackProvider } from "./context/FinTrackContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Home from "./views/Home";
import Login from "./views/Login";
import Register from "./views/Register";
import ForgotCredentials from "./views/ForgotCredentials";
import Dashboard from "./views/Dashboard";
import Ledger from "./views/Ledger";
import Budgets from "./views/Budgets";
import Reports from "./views/Reports";
import Admin from "./views/Admin";
import Profile from "./views/Profile";
import Settings from "./views/Settings";
import { useFinTrack } from "./context/FinTrackContext";

// Route guard: only regular users can access (admin → /dashboard)
const UserOnlyRoute = ({ children }) => {
  const { user } = useFinTrack();
  if (user?.role === "admin") return <Navigate to="/dashboard" replace />;
  return children;
};

// Route guard: only admin can access (user → /dashboard)
const AdminOnlyRoute = ({ children }) => {
  const { user } = useFinTrack();
  if (user?.role !== "admin") return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    <FinTrackProvider>
      <BrowserRouter>
        <Routes>
          {/* ── Public Routes ── */}
          <Route path="/"         element={<Home />} />
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-credentials" element={<ForgotCredentials />} />

          {/* ── Protected App Routes ── */}
          {/* All app routes are under /dashboard, /ledger, etc. (not nested under /) */}
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/reports"   element={<Reports />} />
            <Route path="/settings"  element={<Settings />} />

            <Route path="/ledger"  element={<Ledger />} />
            <Route path="/profile" element={<Profile />} />

            {/* User-only */}
            <Route path="/budgets" element={<UserOnlyRoute><Budgets /></UserOnlyRoute>} />

            {/* Admin-only */}
            <Route path="/admin" element={<AdminOnlyRoute><Admin /></AdminOnlyRoute>} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </FinTrackProvider>
  );
}

export default App;