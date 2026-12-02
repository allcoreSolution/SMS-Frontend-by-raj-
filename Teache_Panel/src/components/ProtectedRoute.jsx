import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

const ProtectedRoute = () => {
  const location = useLocation();
  const token = sessionStorage.getItem('token') || localStorage.getItem('token');
  const user = sessionStorage.getItem('user') || localStorage.getItem('user');

  let parsedUser = null;
  if (user) {
    try {
      parsedUser = JSON.parse(user);
    } catch {
      parsedUser = null;
    }
  }

  if (!token || !parsedUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Restore sessionStorage seamlessly on browser refresh/new tab
  if (!sessionStorage.getItem('token')) {
    try {
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('user', JSON.stringify(parsedUser));
    } catch (_) {}
  }

  return <Outlet />;
};

export default ProtectedRoute;
