import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Public Pages
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

// Customer Pages
import { DashboardPage } from './pages/DashboardPage';
import { BookingPage } from './pages/BookingPage';
import { BookingHistoryPage } from './pages/BookingHistoryPage';

// Shared Pages
import { NotificationPage } from './pages/NotificationPage';
import { ProfilePage } from './pages/ProfilePage';

// Owner / Operator Pages
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { OwnerBookingsPage } from './pages/OwnerBookingsPage';
import { ManageStationPage } from './pages/ManageStationPage';
import { AddStationPage } from './pages/AddStationPage';
import { AddChargerPage } from './pages/AddChargerPage';
import { EditChargerPage } from './pages/EditChargerPage';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Customer (User) Private Routes */}
          <Route 
            path="/dashBoard" 
            element={
              <ProtectedRoute requiredRole="USER">
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          
          <Route 
            path="/bookingPage" 
            element={
              <ProtectedRoute requiredRole="USER">
                <BookingPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/bookingHistory" 
            element={
              <ProtectedRoute requiredRole="USER">
                <BookingHistoryPage />
              </ProtectedRoute>
            } 
          />

          {/* Shared Authenticated Routes */}
          <Route 
            path="/notification" 
            element={
              <ProtectedRoute>
                <NotificationPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } 
          />

          {/* Owner (Operator) Private Routes */}
          <Route 
            path="/ownerDashboard" 
            element={
              <ProtectedRoute requiredRole="OWNER">
                <OwnerDashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/ownerBookings" 
            element={
              <ProtectedRoute requiredRole="OWNER">
                <OwnerBookingsPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/owner/station/:stationId" 
            element={
              <ProtectedRoute requiredRole="OWNER">
                <ManageStationPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/owner/add-station" 
            element={
              <ProtectedRoute requiredRole="OWNER">
                <AddStationPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/owner/station/:stationId/add-charger" 
            element={
              <ProtectedRoute requiredRole="OWNER">
                <AddChargerPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/owner/charger/:chargerId" 
            element={
              <ProtectedRoute requiredRole="OWNER">
                <EditChargerPage />
              </ProtectedRoute>
            } 
          />

          {/* Fallback to homepage */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
