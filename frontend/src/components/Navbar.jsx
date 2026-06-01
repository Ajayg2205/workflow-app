// src/components/Navbar.jsx
import { useAuth } from '../context/AuthContext';

const Navbar = ({ title = 'Dashboard' }) => {
  const { user } = useAuth();
  const now = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <nav className="navbar bg-white border-bottom px-4 py-3 sticky-top shadow-sm">
      <div className="d-flex align-items-center gap-3 flex-grow-1">
        <h5 className="mb-0 fw-bold text-dark">{title}</h5>
      </div>
      <div className="d-flex align-items-center gap-3">
        <span className="text-muted small d-none d-md-block">{now}</span>
        <div className="d-flex align-items-center gap-2">
          <div
            className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold"
            style={{ width: 38, height: 38, fontSize: 15 }}
          >
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="d-none d-md-block">
            <p className="mb-0 small fw-semibold">{user?.name}</p>
            <p className="mb-0 text-muted" style={{ fontSize: 11 }}>{user?.email}</p>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
