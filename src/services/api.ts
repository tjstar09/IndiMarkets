/**
 * API Client
 * Axios instance configured for backend proxy
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message = err.response?.data?.error || err.message || 'API error';
    console.error('[API]', message);
    return Promise.reject(new Error(message));
  }
);

export default api;
