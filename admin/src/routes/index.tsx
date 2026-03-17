import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ProtectedRoute from '../app/ProtectedRoute';

const AdminLayout = lazy(() => import('../layouts/AdminLayout'));
const CashierLayout = lazy(() => import('../layouts/CashierLayout'));
const Login = lazy(() => import('../globalPage/Auth/Login'));

const AppRoutes = () => {
  return (
    <Router>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
            Loading...
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          {/* only logged in users see dashboard pages */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          />

          <Route
            path="/cashier"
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
    </Router>
  );
};

export default AppRoutes;
