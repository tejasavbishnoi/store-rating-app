import axios from 'axios';

export const TOKEN_KEY = 'storerate_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/login');
    if (error.response?.status === 401 && !isAuthCall) {
      // Token expired or invalid — let AuthContext log the user out.
      window.dispatchEvent(new Event('auth:logout'));
    }
    return Promise.reject(error);
  },
);

/** Best human-readable message from an axios error. */
export function getErrorMessage(error, fallback = 'Something went wrong') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ECONNABORTED') return 'The server took too long to respond';
  if (error?.request && !error.response) return 'Cannot reach the server. Is the API running?';
  if (error?.response?.status >= 500 || error?.response?.status === 403) {
    return 'The API server is not responding. Make sure it is running (npm run dev:server).';
  }
  return fallback;
}

/** Field-level errors returned by the API ({ email: '...' }), if any. */
export function getFieldErrors(error) {
  return error?.response?.data?.errors || {};
}

export default api;
