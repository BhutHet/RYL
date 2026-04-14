import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedAdminRoute = ({ children }) => {
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return decodeURIComponent(parts.pop().split(';').shift());
  };

  // Check if admin is logged in
  const adminSession = getCookie('adminSession');

  if (!adminSession) {
    // Redirect to admin login if no session
    return <Navigate to="/admin/login" replace />;
  }

  const adminData = JSON.parse(adminSession);

  if (!adminData.isAdmin) {
    // Redirect to admin login if not an admin
    return <Navigate to="/admin/login" replace />;
  }

  // Allow access to admin dashboard
  return children;
};

export default ProtectedAdminRoute;
