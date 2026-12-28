import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 60000 });
export const TOKEN = 'ww_admin_token';

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (r) => r,
  (error) => {
    if (error.response?.status === 401 && sessionStorage.getItem(TOKEN)) window.dispatchEvent(new Event('admin:logout'));
    error.message = error.response?.data?.message || (error.request ? 'Cannot reach the API server.' : error.message);
    return Promise.reject(error);
  }
);
export default api;
