import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminDashboard from '../pages/AdminDashboard';
import CashierDashboard from '../pages/CashierDashboard';
import AdminLayout from '../layouts/AdminLayout';
import CashierLayout from '../layouts/CashierLayout';
import Login from '../globalPage/Auth/Login';
import ProtectedRoute from '../app/ProtectedRoute';

const AppRoutes: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        {/* only logged in users see dashboard pages */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/cashier"
          element={
            <ProtectedRoute allowedRoles={["cashier", "admin"]}>
              <CashierLayout>
                <CashierDashboard />
              </CashierLayout>
            </ProtectedRoute>
          }
        />

        {/* catch-all: send back to login or a 404 page later */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
};

export default AppRoutes;