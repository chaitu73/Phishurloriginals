import axios from 'axios';

const API_BASE = '/api';
const TOKEN_STORAGE_KEY = 'phishurloriginals_token';
const LEGACY_TOKEN_STORAGE_KEY = 'phishguard_token';
const LEGACY_USER_STORAGE_KEY = 'phishguard_user';

export function getStoredAuthToken() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
    ?? localStorage.getItem(LEGACY_TOKEN_STORAGE_KEY);
  if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
  localStorage.removeItem(LEGACY_USER_STORAGE_KEY);
  return token;
}

export function saveStoredAuthToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
  localStorage.removeItem(LEGACY_USER_STORAGE_KEY);
}

export function clearStoredAuth() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(LEGACY_TOKEN_STORAGE_KEY);
  localStorage.removeItem(LEGACY_USER_STORAGE_KEY);
}

const api = axios.create({
  baseURL: API_BASE,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token from localStorage on every request
api.interceptors.request.use(
  (config) => {
    const token = getStoredAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auto logout on 401 unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const authenticationRequest = ['/auth/login', '/auth/register', '/auth/google']
      .includes(error.config?.url ?? '');
    if (error.response?.status === 401 && !authenticationRequest) {
      clearStoredAuth();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
