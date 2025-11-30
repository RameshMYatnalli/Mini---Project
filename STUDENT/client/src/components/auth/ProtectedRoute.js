// src/components/auth/ProtectedRoute.js
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

// Helper function to get and decode the token
const getAuth = () => {
  const token = localStorage.getItem("token");
  if (!token) {
    return { token: null, role: null };
  }

  try {
    const decodedToken = jwtDecode(token);
    const userRole = decodedToken.user.role;
    return { token, role: userRole };
  } catch (error) {
    // Invalid token
    localStorage.removeItem("token");
    return { token: null, role: null };
  }
};

const ProtectedRoute = ({ allowedRoles }) => {
  const { token, role } = getAuth();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
