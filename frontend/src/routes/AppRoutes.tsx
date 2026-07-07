import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { AuthLayout } from '../layouts/AuthLayout';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { VerifyEmailPage } from '../pages/VerifyEmailPage';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import { DashboardPage } from '../pages/DashboardPage';
import { TasksPage } from '../pages/TasksPage';
import { GoalsPage } from '../pages/GoalsPage';
import { Box, Typography, Button } from '@mui/material';

// Helper component to check authentication
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

// Helper component to restrict access to guests
const PublicOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuthStore();
  return !isAuthenticated ? <>{children}</> : <Navigate to="/" replace />;
};

// Placeholder page for secondary dashboard modules
const ModulePlaceholder = ({ name }: { name: string }) => (
  <Box sx={{ p: 2 }}>
    <Typography variant="h5" sx={{ fontWeight: 700, mb: 1, fontFamily: 'Outfit' }}>
      {name}
    </Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
      This module is scheduled for implementation in a later phase.
    </Typography>
    <Button variant="contained" href="/">Back to Dashboard</Button>
  </Box>
);

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public routes (Guests only) */}
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <AuthLayout>
              <RegisterPage />
            </AuthLayout>
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/verify-email"
        element={
          <PublicOnlyRoute>
            <AuthLayout>
              <VerifyEmailPage />
            </AuthLayout>
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicOnlyRoute>
            <AuthLayout>
              <ForgotPasswordPage />
            </AuthLayout>
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/reset-password"
        element={
          <PublicOnlyRoute>
            <AuthLayout>
              <ResetPasswordPage />
            </AuthLayout>
          </PublicOnlyRoute>
        }
      />

      {/* Private routes (Authenticated users) */}
      <Route
        path="/"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <DashboardPage />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/tasks"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <TasksPage />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/goals"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <GoalsPage />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/calendar"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <ModulePlaceholder name="Calendar Sync" />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/gmail"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <ModulePlaceholder name="Gmail Sync" />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/github"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <ModulePlaceholder name="GitHub Sync" />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/notes"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <ModulePlaceholder name="Notes System" />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/documents"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <ModulePlaceholder name="Documents & RAG" />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/chat"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <ModulePlaceholder name="AI Chat Assistant" />
            </DashboardLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <PrivateRoute>
            <DashboardLayout>
              <ModulePlaceholder name="User Profile Settings" />
            </DashboardLayout>
          </PrivateRoute>
        }
      />

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
export default AppRoutes;
