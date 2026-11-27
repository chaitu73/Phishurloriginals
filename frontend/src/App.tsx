import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { CybersecurityAssistant } from '@/components/CybersecurityAssistant';
import { useAuth } from '@/contexts/AuthContext';

// Pages
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import ScanPage from '@/pages/ScanPage';
import BulkScanPage from '@/pages/BulkScanPage';
import ResultPage from '@/pages/ResultPage';
import DashboardPage from '@/pages/DashboardPage';
import HistoryPage from '@/pages/HistoryPage';
import ComparePage from '@/pages/ComparePage';
import EducationPage from '@/pages/EducationPage';
import ContactPage from '@/pages/ContactPage';
import ProfilePage from '@/pages/ProfilePage';
import SettingsPage from '@/pages/SettingsPage';
import FeaturePages from '@/pages/FeaturePages';
import NotFound from '@/pages/NotFound';

// Admin Pages
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminUsers from '@/pages/admin/AdminUsers';
import AdminScans from '@/pages/admin/AdminScans';
import AdminThreats from '@/pages/admin/AdminThreats';
import AdminModel from '@/pages/admin/AdminModel';
import AdminLogs from '@/pages/admin/AdminLogs';
import AdminFeedback from '@/pages/admin/AdminFeedback';

function HomeRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-900">
        <div className="w-10 h-10 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin" />
      </div>
    );
  }

  return user ? <Navigate to="/dashboard" replace /> : <LandingPage />;
}

function AppLayout() {
  const location = useLocation();
  const authPages = ['/login', '/register', '/forgot-password', '/reset-password'];

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomeRoute />} />
        <Route path="/home" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/scan" element={<ProtectedRoute><ScanPage /></ProtectedRoute>} />
        <Route path="/bulk-scan" element={<ProtectedRoute><BulkScanPage /></ProtectedRoute>} />
        <Route path="/result/:id" element={<ProtectedRoute><ResultPage /></ProtectedRoute>} />
        <Route path="/compare" element={<ProtectedRoute><ComparePage /></ProtectedRoute>} />
        <Route path="/education" element={<EducationPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/qr-scanner" element={<ProtectedRoute><FeaturePages page="qr" /></ProtectedRoute>} />
        <Route path="/domain-intelligence" element={<ProtectedRoute><FeaturePages page="domain" /></ProtectedRoute>} />
        <Route path="/ai-explainability" element={<ProtectedRoute><FeaturePages page="explainability" /></ProtectedRoute>} />
        <Route path="/analytics" element={<ProtectedRoute><FeaturePages page="analytics" /></ProtectedRoute>} />
        <Route path="/threat-alerts" element={<ProtectedRoute><FeaturePages page="alerts" /></ProtectedRoute>} />

        {/* User Protected Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/history"
          element={
            <ProtectedRoute>
              <HistoryPage />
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
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />

        {/* Admin Protected Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute requireAdmin>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/scans"
          element={
            <ProtectedRoute requireAdmin>
              <AdminScans />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/threats"
          element={
            <ProtectedRoute requireAdmin>
              <AdminThreats />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/model"
          element={
            <ProtectedRoute requireAdmin>
              <AdminModel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/logs"
          element={
            <ProtectedRoute requireAdmin>
              <AdminLogs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/feedback"
          element={
            <ProtectedRoute requireAdmin>
              <AdminFeedback />
            </ProtectedRoute>
          }
        />

        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!authPages.includes(location.pathname) && (
        <CybersecurityAssistant />
      )}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </AuthProvider>
  );
}
