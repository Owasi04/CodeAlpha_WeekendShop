import axios from 'axios';

export const AUTH_EXPIRED_EVENT = 'corner-goods:auth-expired';

const apiClient = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const serverPayload = error.response?.data;
    const message =
      serverPayload?.error?.message ||
      serverPayload?.message ||
      (error.code === 'ECONNABORTED'
        ? 'Request timed out. Please try again.'
        : 'Unable to reach the server. Please check your connection.');

    if (status === 401 && localStorage.getItem('token')) {
      window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
    }

    const normalized = new Error(message);
    normalized.status = status;
    normalized.code = serverPayload?.error?.code || 'REQUEST_FAILED';
    normalized.details = serverPayload?.error?.details;
    return Promise.reject(normalized);
  }
);

export default apiClient;
