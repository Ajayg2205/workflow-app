// src/components/Sidebar.jsx
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = {
  User: [
    { to: '/dashboard',       icon: 'speedometer2',  label: 'Dashboard' },
    { to: '/requests/new',    icon: 'plus-circle',   label: 'New Request' },
    { to: '/my-requests',     icon: 'file-text',     label: 'My Requests' },
  ],
  Manager: [
    { to: '/dashboard',       icon: 'speedometer2',  label: 'Dashboard' },
    { to: '/manager',         icon: 'clipboard-check', label: 'Pending Reviews' },
    { to: '/requests',        icon: 'list-ul',       label: 'All Requests' },
  ],
  Admin: [
    { to: '/dashboard',       icon: 'speedometer2',  label: 'Dashboard' },
    { to: '/admin',           icon: 'shield-check',  label: 'Admin Panel' },
    { to: '/requests',        icon: 'list-ul',       label: 'All Requests' },
  ],
};

const Sidebar = ({ collapsed, onToggle }) => {
  const { user, logout } = useAuth();
  const items = navItems[user?.role] || [];

  return (
    <div
      className="d-flex flex-column bg-dark text-white"
      style={{
        width: collapsed ? '70px' : '240px',
        minHeight: '100vh',
        transition: 'width 0.2s ease',
        position: 'sticky',
        top: 0,
        flexShrink: 0,
      }}
    >
      {/* Brand */}
      <div className="d-flex align-items-center px-3 py-4 border-bottom border-secondary">
        <i className="bi bi-lightning-charge-fill text-warning fs-4 me-2 flex-shrink-0" />
        {!collapsed && <span className="fw-bold fs-5">WorkFlow Pro</span>}
      </div>

      {/* Toggle button */}
      <button
        className="btn btn-sm btn-outline-secondary mx-3 mt-3"
        onClick={onToggle}
        title={collapsed ? 'Expand' : 'Collapse'}
      >
        <i className={`bi bi-${collapsed ? 'chevron-right' : 'chevron-left'}`} />
      </button>

      {/* Nav Items */}
      <nav className="flex-grow-1 py-3">
        {items.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `d-flex align-items-center gap-3 px-3 py-3 text-decoration-none text-white rounded mx-2 mb-1 ${
                isActive ? 'bg-primary' : 'hover-bg'
              }`
            }
            style={({ isActive }) => ({
              background: isActive ? undefined : 'transparent',
              transition: 'background 0.15s',
            })}
          >
            <i className={`bi bi-${icon} fs-5 flex-shrink-0`} />
            {!collapsed && <span className="small fw-medium">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User Info + Logout */}
      <div className="border-top border-secondary p-3">
        {!collapsed && (
          <div className="mb-2">
            <p className="mb-0 fw-semibold small">{user?.name}</p>
            <span className={`badge bg-${user?.role === 'Admin' ? 'danger' : user?.role === 'Manager' ? 'warning text-dark' : 'info'} small`}>
              {user?.role}
            </span>
          </div>
        )}
        <button
          className="btn btn-sm btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2"
          onClick={logout}
        >
          <i className="bi bi-box-arrow-right" />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
