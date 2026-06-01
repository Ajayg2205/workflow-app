// src/pages/ManagerDashboard.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout   from '../components/Layout';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import Loader   from '../components/Loader';
import { useToast } from '../context/ToastContext';
import { requestAPI } from '../services/api';

const ManagerDashboard = () => {
  const toast = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoad]      = useState(true);
  const [acting, setActing]     = useState(null); // { id, status }
  const [comment, setComment]   = useState('');
  const [filter, setFilter]     = useState('Submitted');

  const load = () => {
    setLoad(true);
    requestAPI.getAll({ status: filter })
      .then(r => setRequests(r.data.requests || []))
      .catch(() => toast.error('Failed to load requests.'))
      .finally(() => setLoad(false));
  };

  useEffect(() => { load(); }, [filter]);

  const doAction = async () => {
    if (!acting) return;
    try {
      await requestAPI.updateStatus(acting.id, { status: acting.status, comment });
      toast.success(`Request #${acting.id} marked as ${acting.status}`);
      setActing(null);
      setComment('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    }
  };

  const FILTERS = ['Submitted', 'Approved', 'Rejected', 'Needs Clarification', 'Reopened'];

  return (
    <Layout title="Pending Reviews">
      <div className="d-flex gap-2 mb-4 flex-wrap">
        {FILTERS.map(s => (
          <button
            key={s}
            className={`btn btn-sm ${filter === s ? 'btn-primary' : 'btn-outline-secondary'}`}
            onClick={() => setFilter(s)}
          >{s}</button>
        ))}
        <button className={`btn btn-sm ${!filter ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setFilter('')}>All</button>
      </div>

      {loading ? <Loader /> : (
        <div className="card border-0 shadow-sm">
          <div className="card-header bg-white py-3 px-4 d-flex align-items-center justify-content-between">
            <h6 className="fw-bold mb-0">
              <i className="bi bi-clipboard-check text-primary me-2" />
              {filter || 'All'} Requests
            </h6>
            <span className="badge bg-primary rounded-pill">{requests.length}</span>
          </div>
          <div className="card-body p-0">
            {requests.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-check2-all text-success display-4" />
                <p className="text-muted mt-3">No {filter.toLowerCase()} requests. Great work!</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>Title</th>
                      <th>Requester</th>
                      <th>Category</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {requests.map(r => (
                      <tr key={r.id}>
                        <td className="text-muted small">#{r.id}</td>
                        <td>
                          <p className="mb-0 fw-semibold">{r.title}</p>
                          <p className="mb-0 text-muted small">{r.description?.substring(0, 50)}...</p>
                        </td>
                        <td className="small">{r.requester_name}</td>
                        <td><span className="badge bg-light text-dark border">{r.category}</span></td>
                        <td><PriorityBadge priority={r.priority} /></td>
                        <td><StatusBadge status={r.status} /></td>
                        <td className="text-muted small">{new Date(r.created_at).toLocaleDateString()}</td>
                        <td>
                          <div className="d-flex gap-1 flex-wrap">
                            <Link to={`/requests/${r.id}`} className="btn btn-sm btn-outline-secondary">
                              <i className="bi bi-eye" />
                            </Link>
                            {r.status === 'Submitted' || r.status === 'Reopened' ? (
                              <>
                                <button className="btn btn-sm btn-success" onClick={() => setActing({ id: r.id, status: 'Approved' })}>
                                  <i className="bi bi-check-lg" />
                                </button>
                                <button className="btn btn-sm btn-danger" onClick={() => setActing({ id: r.id, status: 'Rejected' })}>
                                  <i className="bi bi-x-lg" />
                                </button>
                                <button className="btn btn-sm btn-warning" onClick={() => setActing({ id: r.id, status: 'Needs Clarification' })}>
                                  <i className="bi bi-question-lg" />
                                </button>
                              </>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Action Modal */}
      {acting && (
        <>
          <div className="modal show d-block" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg">
                <div className="modal-header border-0">
                  <h5 className="modal-title fw-bold">
                    Confirm: <StatusBadge status={acting.status} />
                  </h5>
                  <button className="btn-close" onClick={() => setActing(null)} />
                </div>
                <div className="modal-body">
                  <p className="text-muted">Set Request <strong>#{acting.id}</strong> to <strong>{acting.status}</strong>.</p>
                  <div>
                    <label className="form-label fw-semibold">Comment</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder="Provide a reason or comment..."
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer border-0">
                  <button className="btn btn-light" onClick={() => setActing(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={doAction}>Confirm</button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop show" onClick={() => setActing(null)} />
        </>
      )}
    </Layout>
  );
};

export default ManagerDashboard;
