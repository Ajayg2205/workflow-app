// src/pages/MyRequests.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout   from '../components/Layout';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import Loader   from '../components/Loader';
import { requestAPI } from '../services/api';

const MyRequests = () => {
  const [data, setData]     = useState(null);
  const [loading, setLoad]  = useState(true);
  const [filter, setFilter] = useState('');

  const load = () => {
    setLoad(true);
    requestAPI.getMine()
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoad(false));
  };

  useEffect(() => { load(); }, []);

  const requests = (data?.requests || []).filter(r => !filter || r.status === filter);
  const statuses  = ['Submitted', 'Approved', 'Rejected', 'Needs Clarification', 'Closed', 'Reopened'];

  return (
    <Layout title="My Requests">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div className="d-flex gap-2 flex-wrap">
          <button
            className={`btn btn-sm ${!filter ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setFilter('')}
          >All</button>
          {statuses.map(s => (
            <button
              key={s}
              className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setFilter(s)}
            >{s}</button>
          ))}
        </div>
        <Link to="/requests/new" className="btn btn-primary btn-sm">
          <i className="bi bi-plus-lg me-1" />New Request
        </Link>
      </div>

      {loading ? <Loader /> : (
        <div className="card border-0 shadow-sm">
          <div className="card-body p-0">
            {requests.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-inbox text-muted display-4" />
                <p className="text-muted mt-3 mb-3">
                  {filter ? `No requests with status "${filter}".` : 'No requests found.'}
                </p>
                {!filter && <Link to="/requests/new" className="btn btn-primary">Create First Request</Link>}
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th>Updated</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map(r => (
                      <tr key={r.id}>
                        <td className="text-muted small fw-semibold">#{r.id}</td>
                        <td>
                          <p className="mb-0 fw-semibold">{r.title}</p>
                          <p className="mb-0 text-muted small" style={{ maxWidth: 250 }}>
                            {r.description.substring(0, 60)}...
                          </p>
                        </td>
                        <td><span className="badge bg-light text-dark border">{r.category}</span></td>
                        <td><PriorityBadge priority={r.priority} /></td>
                        <td><StatusBadge status={r.status} /></td>
                        <td className="text-muted small">{new Date(r.created_at).toLocaleDateString()}</td>
                        <td className="text-muted small">{new Date(r.updated_at).toLocaleDateString()}</td>
                        <td>
                          <Link to={`/requests/${r.id}`} className="btn btn-sm btn-outline-primary">
                            <i className="bi bi-eye me-1" />View
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          {requests.length > 0 && (
            <div className="card-footer bg-white text-muted small py-2 px-4">
              Showing {requests.length} request{requests.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      )}
    </Layout>
  );
};

export default MyRequests;
