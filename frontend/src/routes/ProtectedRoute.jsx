// src/routes/ProtectedRoute.jsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

/** Redirects to /login if not authenticated */
export const ProtectedRoute = ({ children }) => {
  const { user, token, initialized } = useAuth();
  const location = useLocation();

  if (!initialized) return <Loader fullScreen />;
  if (!user || !token) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
};

/** Redirects to /dashboard if role not allowed */
export const RoleRoute = ({ children, roles }) => {
  const { user, initialized } = useAuth();
  const location = useLocation();

  if (!initialized) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (!roles.includes(user.role)) return <Navigate to="/dashboard" replace />;
  return children;
};
