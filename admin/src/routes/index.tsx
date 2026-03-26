import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ProtectedRoute from '../app/ProtectedRoute';
import { SessionExpiredHandler } from '../components/common/SessionExpiredHandler';
import StatePanel from '../components/common/StatePanel';

const AdminLayout = lazy(() => import('../layouts/AdminLayout'));
const CashierLayout = lazy(() => import('../layouts/CashierLayout'));
const Login = lazy(() => import('../globalPage/Auth/Login'));

/**
 * Inner routes component - has access to Router context
 */
const InnerRoutes = () => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center px-6">
          <div className="w-full max-w-md">
            <StatePanel title="Loading application..." tone="loading" />
          </div>
        </div>
      }
    >
      <SessionExpiredHandler />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        {/* only logged in users see dashboard pages */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        />

        <Route
          path="/cashier/*"
          element={
            <ProtectedRoute allowedRoles={["cashier", "admin"]}>
              <CashierLayout />
            </ProtectedRoute>
          }
        />

        {/* catch-all: send back to login or a 404 page later */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
};

/**
 * AppRoutes component with Router wrapper
 */
const AppRoutes = () => {
  return (
    <Router>
      <InnerRoutes />
    </Router>
  );
};

export default AppRoutes;
