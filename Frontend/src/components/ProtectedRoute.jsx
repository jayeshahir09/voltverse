import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    // If owner tries to access user page or vice versa, redirect to respective dashboard
    return role === 'OWNER' 
      ? <Navigate to="/ownerDashboard" replace />
      : <Navigate to="/dashBoard" replace />;
  }

  return children;
};
