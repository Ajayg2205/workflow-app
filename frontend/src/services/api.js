// src/services/api.js — Axios instance with JWT interceptors
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor: attach token ─────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('wf_token');
    if (token) config.headers['Authorization'] = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 ─────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('wf_token');
      localStorage.removeItem('wf_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────
export const authAPI = {
  login: (data)  => api.post('/auth/login', data),
  getMe: ()      => api.get('/auth/me'),
};

// ── Requests ─────────────────────────────────────────────────
export const requestAPI = {
  create:      (data)         => api.post('/requests', data),
  getAll:      (params)       => api.get('/requests', { params }),
  getMine:     ()             => api.get('/requests/my'),
  getById:     (id)           => api.get(`/requests/${id}`),
  updateStatus:(id, data)     => api.patch(`/requests/${id}/status`, data),
  getLogs:     (id)           => api.get(`/requests/${id}/logs`),
  getStats:    ()             => api.get('/requests/stats'),
};

export default api;
