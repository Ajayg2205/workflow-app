// src/App.jsx — Root router
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider }  from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute, RoleRoute } from './routes/ProtectedRoute';

import Login           from './pages/Login';
import Dashboard       from './pages/Dashboard';
import CreateRequest   from './pages/CreateRequest';
import MyRequests      from './pages/MyRequests';
import RequestDetail   from './pages/RequestDetail';
import ManagerDashboard from './pages/ManagerDashboard';
import AdminDashboard  from './pages/AdminDashboard';
import AllRequests     from './pages/AllRequests';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />

            {/* Protected: any authenticated user */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/requests/:id" element={<ProtectedRoute><RequestDetail /></ProtectedRoute>} />

            {/* User only */}
            <Route path="/requests/new" element={
              <ProtectedRoute><RoleRoute roles={['User']}><CreateRequest /></RoleRoute></ProtectedRoute>
            } />
            <Route path="/my-requests" element={
              <ProtectedRoute><RoleRoute roles={['User']}><MyRequests /></RoleRoute></ProtectedRoute>
            } />

            {/* Manager */}
            <Route path="/manager" element={
              <ProtectedRoute><RoleRoute roles={['Manager']}><ManagerDashboard /></RoleRoute></ProtectedRoute>
            } />

            {/* Admin */}
            <Route path="/admin" element={
              <ProtectedRoute><RoleRoute roles={['Admin']}><AdminDashboard /></RoleRoute></ProtectedRoute>
            } />

            {/* Manager + Admin */}
            <Route path="/requests" element={
              <ProtectedRoute><RoleRoute roles={['Manager', 'Admin']}><AllRequests /></RoleRoute></ProtectedRoute>
            } />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
