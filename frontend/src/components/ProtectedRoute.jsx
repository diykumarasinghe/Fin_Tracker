// src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useFinTrack } from "../context/FinTrackContext";

export const ProtectedRoute = ({ children }) => {
  const { token } = useFinTrack();
  const location = useLocation();

  if (!token) {
    // Redirect to login page but save the attempted location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
