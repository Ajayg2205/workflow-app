// src/context/AuthContext.jsx — Global authentication state
import { createContext, useContext, useReducer, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

const initialState = {
  user:        JSON.parse(localStorage.getItem('wf_user')) || null,
  token:       localStorage.getItem('wf_token')            || null,
  loading:     false,
  error:       null,
  initialized: false,
};

const authReducer = (state, action) => {
  switch (action.type) {
    case 'AUTH_START':
      return { ...state, loading: true, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, loading: false, user: action.user, token: action.token, error: null, initialized: true };
    case 'AUTH_FAILURE':
      return { ...state, loading: false, error: action.error, initialized: true };
    case 'LOGOUT':
      return { ...initialState, initialized: true, user: null, token: null };
    case 'INITIALIZED':
      return { ...state, initialized: true };
    default:
      return state;
  }
};

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem('wf_token');
    if (!token) {
      dispatch({ type: 'INITIALIZED' });
      return;
    }
    authAPI.getMe()
      .then(res => dispatch({ type: 'AUTH_SUCCESS', user: res.data, token }))
      .catch(() => {
        localStorage.removeItem('wf_token');
        localStorage.removeItem('wf_user');
        dispatch({ type: 'INITIALIZED' });
      });
  }, []);

  const login = async (email, password) => {
    dispatch({ type: 'AUTH_START' });
    try {
      const { data } = await authAPI.login({ email, password });
      localStorage.setItem('wf_token', data.token);
      localStorage.setItem('wf_user', JSON.stringify(data.user));
      dispatch({ type: 'AUTH_SUCCESS', user: data.user, token: data.token });
      return data;
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed.';
      dispatch({ type: 'AUTH_FAILURE', error: msg });
      throw new Error(msg);
    }
  };

  const logout = () => {
    localStorage.removeItem('wf_token');
    localStorage.removeItem('wf_user');
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
