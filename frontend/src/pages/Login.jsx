// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  { label: 'User',    email: 'user@example.com',    role: 'User' },
  { label: 'Manager', email: 'manager@example.com',  role: 'Manager' },
  { label: 'Admin',   email: 'admin@example.com',    role: 'Admin' },
];

const Login = () => {
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]     = useState({ email: '', password: '' });
  const [error, setError]   = useState('');
  const [submitting, setSub] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSub(true);
    try {
      await login(form.email, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSub(false);
    }
  };

  const fillDemo = (email) => setForm({ email, password: 'password123' });

  return (
    <div className="min-vh-100 d-flex" style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #0d1b2a 100%)' }}>
      {/* Left panel */}
      <div className="d-none d-lg-flex flex-column justify-content-center align-items-center w-50 p-5 text-white">
        <i className="bi bi-lightning-charge-fill text-warning display-1 mb-4" />
        <h1 className="display-5 fw-bold mb-3">WorkFlow Pro</h1>
        <p className="lead text-center opacity-75 mb-5">
          Streamline approvals, manage workflows, and track every request — all in one place.
        </p>
        <div className="d-flex gap-4 flex-wrap justify-content-center">
          {['Approval Workflows', 'Role-Based Access', 'Audit Logs', 'Real-time Dashboard'].map(f => (
            <div key={f} className="d-flex align-items-center gap-2 text-success-emphasis">
              <i className="bi bi-check-circle-fill text-success" />
              <span className="small">{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="d-flex flex-column justify-content-center align-items-center flex-grow-1 p-4">
        <div className="card border-0 shadow-lg p-2" style={{ width: '100%', maxWidth: 420 }}>
          <div className="card-body p-4">
            <div className="text-center mb-4">
              <i className="bi bi-lightning-charge-fill text-warning fs-1 d-lg-none" />
              <h3 className="fw-bold mt-2">Sign In</h3>
              <p className="text-muted small">Enter your credentials to access the portal</p>
            </div>

            {/* Demo account quick-fill */}
            <div className="mb-4">
              <p className="text-muted small fw-semibold mb-2">Quick Demo Login:</p>
              <div className="d-flex gap-2 flex-wrap">
                {DEMO_ACCOUNTS.map(acc => (
                  <button
                    key={acc.role}
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => fillDemo(acc.email)}
                  >
                    {acc.role}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="alert alert-danger d-flex align-items-center gap-2 py-2" role="alert">
                <i className="bi bi-exclamation-triangle-fill" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label fw-semibold">Email Address</label>
                <div className="input-group">
                  <span className="input-group-text bg-light"><i className="bi bi-envelope" /></span>
                  <input
                    type="email"
                    name="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-light"><i className="bi bi-lock" /></span>
                  <input
                    type="password"
                    name="password"
                    className="form-control"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    required
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary w-100 py-2 fw-semibold"
                disabled={submitting || loading}
              >
                {submitting ? (
                  <><span className="spinner-border spinner-border-sm me-2" />Signing in...</>
                ) : (
                  <><i className="bi bi-box-arrow-in-right me-2" />Sign In</>
                )}
              </button>
            </form>

            <p className="text-center text-muted small mt-4 mb-0">
              Demo password for all accounts: <code>password123</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
