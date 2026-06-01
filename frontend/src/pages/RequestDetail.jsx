// src/pages/RequestDetail.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout        from '../components/Layout';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';
import Loader        from '../components/Loader';
import ConfirmModal  from '../components/ConfirmModal';
import { useAuth }   from '../context/AuthContext';
import { useToast }  from '../context/ToastContext';
import { requestAPI } from '../services/api';

const TRANSITION_COLORS = {
  Approved:             'success',
  Rejected:             'danger',
  'Needs Clarification': 'warning',
  Submitted:            'primary',
  Closed:               'secondary',
  Reopened:             'info',
};

const RequestDetail = () => {
  const { id }      = useParams();
  const { user }    = useAuth();
  const toast       = useToast();
  const navigate    = useNavigate();

  const [request, setRequest]   = useState(null);
  const [logs, setLogs]         = useState([]);
  const [transitions, setTrans] = useState([]);
  const [loading, setLoad]      = useState(true);
  const [modal, setModal]       = useState(null); // { status, label }
  const [comment, setComment]   = useState('');
  const [updating, setUpdating] = useState(false);

  const load = async () => {
    setLoad(true);
    try {
      const [rRes, lRes] = await Promise.all([
        requestAPI.getById(id),
        requestAPI.getLogs(id),
      ]);
      setRequest(rRes.data.request);
      setTrans(rRes.data.availableTransitions || []);
      setLogs(lRes.data.logs || []);
    } catch (err) {
      toast.error('Failed to load request.');
      navigate(-1);
    } finally {
      setLoad(false);
    }
  };

  useEffect(() => { load(); }, [id]);

  const handleTransition = async () => {
    if (!modal) return;
    setUpdating(true);
    try {
      await requestAPI.updateStatus(id, { status: modal.status, comment });
      toast.success(`Status updated to "${modal.status}"`);
      setModal(null);
      setComment('');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <Layout title="Request Details"><Loader /></Layout>;
  if (!request) return null;

  return (
    <Layout title={`Request #${request.id}`}>
      <div className="row g-4">
        {/* Main detail */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white py-3 px-4 d-flex align-items-start justify-content-between">
              <div>
                <h5 className="fw-bold mb-1">{request.title}</h5>
                <div className="d-flex gap-2 flex-wrap">
                  <StatusBadge status={request.status} />
                  <PriorityBadge priority={request.priority} />
                  <span className="badge bg-light text-dark border">{request.category}</span>
                </div>
              </div>
              <span className="text-muted small">#{request.id}</span>
            </div>
            <div className="card-body p-4">
              <h6 className="fw-semibold text-muted text-uppercase small mb-2">Description</h6>
              <p className="mb-0" style={{ lineHeight: 1.7 }}>{request.description}</p>
            </div>
          </div>

          {/* Workflow Actions */}
          {transitions.length > 0 && (
            <div className="card border-0 shadow-sm mb-4">
              <div className="card-header bg-white py-3 px-4">
                <h6 className="fw-bold mb-0">
                  <i className="bi bi-arrow-repeat text-primary me-2" />
                  Available Actions
                </h6>
              </div>
              <div className="card-body p-4">
                <p className="text-muted small mb-3">Select an action to update this request's workflow status:</p>
                <div className="d-flex gap-2 flex-wrap">
                  {transitions.map(t => (
                    <button
                      key={t}
                      className={`btn btn-${TRANSITION_COLORS[t] || 'secondary'}`}
                      onClick={() => setModal({ status: t, label: t })}
                    >
                      <i className={`bi bi-${t === 'Approved' ? 'check-lg' : t === 'Rejected' ? 'x-lg' : t === 'Closed' ? 'archive' : 'arrow-clockwise'} me-2`} />
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Audit Timeline */}
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3 px-4">
              <h6 className="fw-bold mb-0">
                <i className="bi bi-clock-history text-primary me-2" />
                Activity Timeline
              </h6>
            </div>
            <div className="card-body p-4">
              {logs.length === 0 ? (
                <p className="text-muted mb-0">No activity yet.</p>
              ) : (
                <div className="timeline">
                  {logs.map((log, idx) => (
                    <div key={log.id} className="d-flex gap-3 mb-4" style={{ position: 'relative' }}>
                      {/* Line */}
                      {idx < logs.length - 1 && (
                        <div style={{
                          position: 'absolute', left: 19, top: 40,
                          width: 2, bottom: -16, background: '#e9ecef', zIndex: 0
                        }} />
                      )}
                      {/* Dot */}
                      <div
                        className={`bg-${TRANSITION_COLORS[log.new_status] || 'secondary'} rounded-circle d-flex align-items-center justify-content-center flex-shrink-0`}
                        style={{ width: 40, height: 40, zIndex: 1 }}
                      >
                        <i className="bi bi-arrow-right text-white" />
                      </div>
                      <div className="flex-grow-1">
                        <div className="d-flex align-items-center gap-2 mb-1">
                          {log.old_status && (
                            <>
                              <StatusBadge status={log.old_status} />
                              <i className="bi bi-arrow-right text-muted" />
                            </>
                          )}
                          <StatusBadge status={log.new_status} />
                        </div>
                        <p className="mb-1 small">
                          <strong>{log.changed_by_name}</strong>
                          <span className="text-muted"> ({log.role})</span>
                        </p>
                        {log.comment && (
                          <p className="text-muted small mb-1 fst-italic">"{log.comment}"</p>
                        )}
                        <p className="text-muted mb-0" style={{ fontSize: 11 }}>
                          {new Date(log.created_at).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar meta */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white py-3 px-4">
              <h6 className="fw-bold mb-0">Request Details</h6>
            </div>
            <div className="card-body p-4">
              {[
                { label: 'Requester',  value: request.requester_name },
                { label: 'Email',      value: request.requester_email },
                { label: 'Category',   value: request.category },
                { label: 'Priority',   value: request.priority },
                { label: 'Submitted',  value: new Date(request.created_at).toLocaleString() },
                { label: 'Last Updated', value: new Date(request.updated_at).toLocaleString() },
              ].map(({ label, value }) => (
                <div key={label} className="d-flex justify-content-between mb-3 pb-3 border-bottom">
                  <span className="text-muted small">{label}</span>
                  <span className="small fw-semibold text-end" style={{ maxWidth: '55%', wordBreak: 'break-word' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          <button className="btn btn-light w-100" onClick={() => navigate(-1)}>
            <i className="bi bi-arrow-left me-2" />Back
          </button>
        </div>
      </div>

      {/* Transition Confirm Modal */}
      {modal && (
        <>
          <div className="modal show d-block" tabIndex="-1">
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content border-0 shadow-lg">
                <div className="modal-header border-0">
                  <h5 className="modal-title fw-bold">Confirm: {modal.label}</h5>
                  <button className="btn-close" onClick={() => setModal(null)} />
                </div>
                <div className="modal-body">
                  <p className="text-muted">
                    You are about to change this request's status to <strong>{modal.status}</strong>.
                  </p>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Comment (optional)</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder="Add a note or reason for this action..."
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      maxLength={500}
                    />
                  </div>
                </div>
                <div className="modal-footer border-0">
                  <button className="btn btn-light" onClick={() => setModal(null)}>Cancel</button>
                  <button
                    className={`btn btn-${TRANSITION_COLORS[modal.status] || 'primary'}`}
                    onClick={handleTransition}
                    disabled={updating}
                  >
                    {updating ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                    Confirm {modal.label}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop show" onClick={() => setModal(null)} />
        </>
      )}
    </Layout>
  );
};

export default RequestDetail;
