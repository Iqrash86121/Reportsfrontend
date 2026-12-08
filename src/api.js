import axios from 'axios';
const api = axios.create({ baseURL: `${(import.meta.env.VITE_API_URL || '').replace(/\/$/, '')}/api` });
api.interceptors.request.use((cfg) => {
  const t = localStorage.getItem('mrs_token');
  if (t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/login')) {
      localStorage.removeItem('mrs_token');
      if (!location.pathname.startsWith('/login') && !location.pathname.startsWith('/verify')) location.href = '/login';
    }
    return Promise.reject(err);
  }
);
export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
export default api;
