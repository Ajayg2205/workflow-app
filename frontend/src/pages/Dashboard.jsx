// src/pages/Dashboard.jsx — Role-aware dashboard entry point
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout        from '../components/Layout';
import DashboardCard from '../components/DashboardCard';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import Loader        from '../components/Loader';
import { useAuth }   from '../context/AuthContext';
import { requestAPI } from '../services/api';

const UserDashboard = () => {
  const [data, setData]     = useState(null);
  const [loading, setLoad]  = useState(true);

  useEffect(() => {
    requestAPI.getMine()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoad(false));
  }, []);

  if (loading) return <Loader />;

  const { stats = {}, requests = [] } = data || {};

  return (
    <>
      <div className="row g-3 mb-4">
        <DashboardCard title="Total Requests"       value={stats.total}                icon="file-earmark-text"  color="primary" />
        <DashboardCard title="Submitted"            value={stats.Submitted}            icon="send"               color="info" />
        <DashboardCard title="Approved"             value={stats.Approved}             icon="check-circle"       color="success" />
        <DashboardCard title="Rejected"             value={stats.Rejected}             icon="x-circle"           color="danger" />
        <DashboardCard title="Needs Clarification"  value={stats['Needs Clarification']} icon="question-circle"  color="warning" />
        <DashboardCard title="Closed"               value={stats.Closed}               icon="archive"            color="secondary" />
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white d-flex align-items-center justify-content-between py-3">
          <h6 className="mb-0 fw-bold">Recent Requests</h6>
          <Link to="/requests/new" className="btn btn-sm btn-primary">
            <i className="bi bi-plus-lg me-1" />New Request
          </Link>
        </div>
        <div className="card-body p-0">
          {requests.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-inbox text-muted display-4" />
              <p className="text-muted mt-3">No requests yet. Create your first one!</p>
              <Link to="/requests/new" className="btn btn-primary">Get Started</Link>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th><th>Title</th><th>Category</th><th>Priority</th><th>Status</th><th>Date</th><th></th>
                  </tr>
                </thead>
                <tbody>
                  {requests.slice(0, 8).map(r => (
                    <tr key={r.id}>
                      <td className="text-muted small">#{r.id}</td>
                      <td className="fw-semibold">{r.title}</td>
                      <td><span className="badge bg-light text-dark">{r.category}</span></td>
                      <td><PriorityBadge priority={r.priority} /></td>
                      <td><StatusBadge status={r.status} /></td>
                      <td className="text-muted small">{new Date(r.created_at).toLocaleDateString()}</td>
                      <td>
                        <Link to={`/requests/${r.id}`} className="btn btn-sm btn-outline-primary">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

const AdminSummary = () => {
  const [data, setData]    = useState(null);
  const [loading, setLoad] = useState(true);

  useEffect(() => {
    requestAPI.getStats()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoad(false));
  }, []);

  if (loading) return <Loader />;
  const { stats = {}, recentActivity = [] } = data || {};

  return (
    <>
      <div className="row g-3 mb-4">
        <DashboardCard title="Total Requests"  value={stats.total}             icon="files"         color="primary" />
        <DashboardCard title="Submitted"       value={stats.submitted}         icon="send"          color="info" />
        <DashboardCard title="Approved"        value={stats.approved}          icon="check-circle"  color="success" />
        <DashboardCard title="Rejected"        value={stats.rejected}          icon="x-circle"      color="danger" />
        <DashboardCard title="Closed"          value={stats.closed}            icon="archive"       color="secondary" />
        <DashboardCard title="Clarification"   value={stats.needs_clarification} icon="question-circle" color="warning" />
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3">
          <h6 className="mb-0 fw-bold">Recent Activity</h6>
        </div>
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr><th>#</th><th>Title</th><th>Requester</th><th>Status</th><th>Updated</th><th></th></tr>
            </thead>
            <tbody>
              {recentActivity.map(r => (
                <tr key={r.id}>
                  <td className="text-muted small">#{r.id}</td>
                  <td className="fw-semibold">{r.title}</td>
                  <td>{r.requester_name}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="text-muted small">{new Date(r.updated_at).toLocaleDateString()}</td>
                  <td><Link to={`/requests/${r.id}`} className="btn btn-sm btn-outline-primary">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

const Dashboard = () => {
  const { user } = useAuth();

  const titleMap = { User: 'My Dashboard', Manager: 'Manager Dashboard', Admin: 'Admin Dashboard' };

  return (
    <Layout title={titleMap[user?.role] || 'Dashboard'}>
      {user?.role === 'User'    && <UserDashboard />}
      {user?.role === 'Manager' && <UserDashboard />}
      {user?.role === 'Admin'   && <AdminSummary />}
    </Layout>
  );
};

export default Dashboard;
