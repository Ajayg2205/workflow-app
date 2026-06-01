// src/pages/CreateRequest.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout      from '../components/Layout';
import { useToast } from '../context/ToastContext';
import { requestAPI } from '../services/api';

const CATEGORIES = ['Hardware', 'Software', 'HR', 'Finance', 'Operations', 'Other'];
const PRIORITIES  = ['Low', 'Medium', 'High', 'Critical'];

const CreateRequest = () => {
  const navigate  = useNavigate();
  const toast     = useToast();
  const [form, setForm]       = useState({ title: '', description: '', category: '', priority: 'Medium' });
  const [errors, setErrors]   = useState({});
  const [submitting, setSub]  = useState(false);

  const validate = () => {
    const e = {};
    if (!form.title.trim() || form.title.length < 3) e.title = 'Title must be at least 3 characters.';
    if (!form.description.trim() || form.description.length < 10) e.description = 'Description must be at least 10 characters.';
    if (!form.category) e.category = 'Please select a category.';
    if (!form.priority) e.priority = 'Please select a priority.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleChange = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSub(true);
    try {
      const { data } = await requestAPI.create(form);
      toast.success('Request submitted successfully!');
      navigate(`/requests/${data.request.id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit request.';
      toast.error(msg);
    } finally {
      setSub(false);
    }
  };

  return (
    <Layout title="Create New Request">
      <div className="row justify-content-center">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-white py-3 px-4 border-bottom">
              <h5 className="mb-0 fw-bold d-flex align-items-center gap-2">
                <i className="bi bi-plus-circle text-primary" />
                New Request
              </h5>
              <p className="text-muted small mb-0 mt-1">Fill in the details below. All fields are required.</p>
            </div>
            <div className="card-body p-4">
              <form onSubmit={handleSubmit} noValidate>
                {/* Title */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Request Title <span className="text-danger">*</span></label>
                  <input
                    type="text"
                    name="title"
                    className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                    placeholder="e.g., Laptop Purchase for Development"
                    value={form.title}
                    onChange={handleChange}
                    maxLength={200}
                  />
                  {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                  <small className="text-muted">{form.title.length}/200</small>
                </div>

                {/* Description */}
                <div className="mb-4">
                  <label className="form-label fw-semibold">Description <span className="text-danger">*</span></label>
                  <textarea
                    name="description"
                    className={`form-control ${errors.description ? 'is-invalid' : ''}`}
                    rows={4}
                    placeholder="Provide a detailed description of your request, including justification and expected impact..."
                    value={form.description}
                    onChange={handleChange}
                  />
                  {errors.description && <div className="invalid-feedback">{errors.description}</div>}
                </div>

                <div className="row g-3 mb-4">
                  {/* Category */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Category <span className="text-danger">*</span></label>
                    <select
                      name="category"
                      className={`form-select ${errors.category ? 'is-invalid' : ''}`}
                      value={form.category}
                      onChange={handleChange}
                    >
                      <option value="">Select category...</option>
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    {errors.category && <div className="invalid-feedback">{errors.category}</div>}
                  </div>

                  {/* Priority */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Priority <span className="text-danger">*</span></label>
                    <select
                      name="priority"
                      className={`form-select ${errors.priority ? 'is-invalid' : ''}`}
                      value={form.priority}
                      onChange={handleChange}
                    >
                      {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                    {errors.priority && <div className="invalid-feedback">{errors.priority}</div>}
                  </div>
                </div>

                {/* Info box */}
                <div className="alert alert-info d-flex gap-2 py-2 mb-4">
                  <i className="bi bi-info-circle-fill mt-1 flex-shrink-0" />
                  <div>
                    <strong>What happens next?</strong>
                    <p className="mb-0 small">Your request will be submitted to a Manager for review. You'll be able to track its status from your dashboard.</p>
                  </div>
                </div>

                <div className="d-flex gap-3 justify-content-end">
                  <button type="button" className="btn btn-light" onClick={() => navigate(-1)}>Cancel</button>
                  <button type="submit" className="btn btn-primary px-4" disabled={submitting}>
                    {submitting ? (
                      <><span className="spinner-border spinner-border-sm me-2" />Submitting...</>
                    ) : (
                      <><i className="bi bi-send me-2" />Submit Request</>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default CreateRequest;
