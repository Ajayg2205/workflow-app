// src/pages/AllRequests.jsx — General all-requests view for manager/admin
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout   from '../components/Layout';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import Pagination from '../components/Pagination';
import Loader   from '../components/Loader';
import { useToast } from '../context/ToastContext';
import { requestAPI } from '../services/api';

const AllRequests = () => {
  const toast = useToast();
  const [data, setData]   = useState({ requests: [], pagination: null });
  const [loading, setL]   = useState(true);
  const [page, setPage]   = useState(1);

  useEffect(() => {
    setL(true);
    requestAPI.getAll({ page, limit: 15 })
      .then(r => setData(r.data))
      .catch(() => toast.error('Failed to load.'))
      .finally(() => setL(false));
  }, [page]);

  return (
    <Layout title="All Requests">
      <div className="card border-0 shadow-sm">
        <div className="card-header bg-white py-3 px-4 d-flex justify-content-between align-items-center">
          <h6 className="fw-bold mb-0">All Requests</h6>
          {data.pagination && (
            <span className="text-muted small">{data.pagination.total} total</span>
          )}
        </div>
        <div className="card-body p-0">
          {loading ? <Loader /> : data.requests.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-inbox text-muted display-4" />
              <p className="text-muted mt-3">No requests found.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr><th>#</th><th>Title</th><th>Requester</th><th>Category</th><th>Priority</th><th>Status</th><th>Date</th><th></th></tr>
                </thead>
                <tbody>
                  {data.requests.map(r => (
                    <tr key={r.id}>
                      <td className="text-muted small">#{r.id}</td>
                      <td className="fw-semibold">{r.title}</td>
                      <td className="small">{r.requester_name}</td>
                      <td><span className="badge bg-light text-dark border">{r.category}</span></td>
                      <td><PriorityBadge priority={r.priority} /></td>
                      <td><StatusBadge status={r.status} /></td>
                      <td className="text-muted small">{new Date(r.created_at).toLocaleDateString()}</td>
                      <td><Link to={`/requests/${r.id}`} className="btn btn-sm btn-outline-primary">View</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        {!loading && data.pagination && (
          <div className="card-footer bg-white d-flex align-items-center justify-content-between py-3 px-4">
            <span className="text-muted small">Page {data.pagination.page} of {data.pagination.pages}</span>
            <Pagination pagination={data.pagination} onPageChange={setPage} />
          </div>
        )}
      </div>
    </Layout>
  );
};

export default AllRequests;
