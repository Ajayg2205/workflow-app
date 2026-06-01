// src/pages/AdminDashboard.jsx
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Layout      from '../components/Layout';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import Pagination  from '../components/Pagination';
import Loader      from '../components/Loader';
import { useToast } from '../context/ToastContext';
import { requestAPI } from '../services/api';

const STATUSES    = ['Submitted', 'Approved', 'Rejected', 'Needs Clarification', 'Closed', 'Reopened'];
const CATEGORIES  = ['Hardware', 'Software', 'HR', 'Finance', 'Operations', 'Other'];
const PRIORITIES  = ['Low', 'Medium', 'High', 'Critical'];

const AdminDashboard = () => {
  const toast = useToast();
  const [requests, setReqs]   = useState([]);
  const [pagination, setPag]  = useState(null);
  const [loading, setLoad]    = useState(true);
  const [acting, setActing]   = useState(null);
  const [comment, setComment] = useState('');

  const [filters, setFilters] = useState({
    status: '', category: '', priority: '', from: '', to: '', page: 1, limit: 10
  });

  const load = useCallback(() => {
    setLoad(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    requestAPI.getAll(params)
      .then(r => {
        setReqs(r.data.requests || []);
        setPag(r.data.pagination);
      })
      .catch(() => toast.error('Failed to load requests.'))
      .finally(() => setLoad(false));
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const updateFilter = (key, value) => setFilters(f => ({ ...f, [key]: value, page: 1 }));

  const resetFilters = () => setFilters({ status: '', category: '', priority: '', from: '', to: '', page: 1, limit: 10 });

  const doAction = async () => {
    if (!acting) return;
    try {
      await requestAPI.updateStatus(acting.id, { status: acting.status, comment });
      toast.success(`Request #${acting.id} updated to "${acting.status}"`);
      setActing(null);
      setComment('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed.');
    }
  };

  return (
    <Layout title="Admin Panel">
      {/* Filters */}
      <div className="card border-0 shadow-sm mb-4">
        <div className="card-header bg-white py-3 px-4">
          <h6 className="fw-bold mb-0"><i className="bi bi-funnel text-primary me-2" />Filters</h6>
        </div>
        <div className="card-body p-4">
          <div className="row g-3">
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Status</label>
              <select className="form-select form-select-sm" value={filters.status} onChange={e => updateFilter('status', e.target.value)}>
                <option value="">All</option>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Category</label>
              <select className="form-select form-select-sm" value={filters.category} onChange={e => updateFilter('category', e.target.value)}>
                <option value="">All</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">Priority</label>
              <select className="form-select form-select-sm" value={filters.priority} onChange={e => updateFilter('priority', e.target.value)}>
                <option value="">All</option>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">From Date</label>
              <input type="date" className="form-control form-control-sm" value={filters.from} onChange={e => updateFilter('from', e.target.value)} />
            </div>
            <div className="col-md-2">
              <label className="form-label small fw-semibold">To Date</label>
              <input type="date" className="form-control form-control-sm" value={filters.to} onChange={e => updateFilter('to', e.target.value)} />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button className="btn btn-sm btn-outline-secondary w-100" onClick={resetFilters}>
                <i className="bi bi-x-circle me-1" />Reset
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 px-4 d-flex align-items-center justify-content-between">
          <h6 className="fw-bold mb-0">
            <i className="bi bi-list-ul text-primary me-2" />
            All Requests
          </h6>
          {pagination && (
            <span className="text-muted small">
              {pagination.total} total result{pagination.total !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <div className="card-body p-0">
          {loading ? <Loader /> : requests.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-search text-muted display-4" />
              <p className="text-muted mt-3">No requests match your filters.</p>
              <button className="btn btn-outline-secondary btn-sm" onClick={resetFilters}>Clear Filters</button>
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
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(r => (
                    <tr key={r.id}>
                      <td className="text-muted small fw-semibold">#{r.id}</td>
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
                        <div className="d-flex gap-1">
                          <Link to={`/requests/${r.id}`} className="btn btn-sm btn-outline-primary">
                            <i className="bi bi-eye" />
                          </Link>
                          {r.status === 'Approved' && (
                            <button className="btn btn-sm btn-secondary" onClick={() => setActing({ id: r.id, status: 'Closed' })}>
                              <i className="bi bi-archive" />
                            </button>
                          )}
                          {r.status === 'Closed' && (
                            <button className="btn btn-sm btn-info" onClick={() => setActing({ id: r.id, status: 'Reopened' })}>
                              <i className="bi bi-arrow-clockwise" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {!loading && pagination && (
          <div className="card-footer bg-white d-flex align-items-center justify-content-between py-3 px-4">
            <span className="text-muted small">
              Page {pagination.page} of {pagination.pages}
            </span>
            <Pagination
              pagination={pagination}
              onPageChange={p => setFilters(f => ({ ...f, page: p }))}
            />
          </div>
        )}
      </div>

      {/* Action Modal */}
      {acting && (
        <>
          <div className="modal show d-block" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg">
                <div className="modal-header border-0">
                  <h5 className="modal-title fw-bold">
                    {acting.status === 'Closed' ? 'Close Request' : 'Reopen Request'} #{acting.id}
                  </h5>
                  <button className="btn-close" onClick={() => setActing(null)} />
                </div>
                <div className="modal-body">
                  <p className="text-muted">
                    {acting.status === 'Closed'
                      ? 'This will close the request and mark it as completed.'
                      : 'This will reopen the request for further action.'}
                  </p>
                  <div>
                    <label className="form-label fw-semibold">Comment</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder="Add a note..."
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                    />
                  </div>
                </div>
                <div className="modal-footer border-0">
                  <button className="btn btn-light" onClick={() => setActing(null)}>Cancel</button>
                  <button
                    className={`btn btn-${acting.status === 'Closed' ? 'secondary' : 'info'}`}
                    onClick={doAction}
                  >
                    Confirm {acting.status}
                  </button>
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

export default AdminDashboard;
