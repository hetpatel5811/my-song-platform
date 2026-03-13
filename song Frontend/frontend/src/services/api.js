import axios from 'axios';

const BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

let isRefreshing = false;
let queuedRequests = [];

const flushQueue = (error, token = null) => {
  queuedRequests.forEach((request) => {
    if (error) {
      request.reject(error);
    } else {
      request.resolve(token);
    }
  });
  queuedRequests = [];
};

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error?.response?.status;

    if (status !== 401 || originalRequest?._retry) {
      return Promise.reject(error);
    }

    const refreshToken = sessionStorage.getItem('refresh_token');
    if (!refreshToken) {
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('refresh_token');
      return Promise.reject(error);
    }

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        queuedRequests.push({ resolve, reject });
      }).then((newAccessToken) => {
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const res = await axios.post(`${BASE_URL}/login/refresh/`, { refresh: refreshToken });
      const newAccessToken = res.data?.access;
      const rotatedRefreshToken = res.data?.refresh;

      if (!newAccessToken) {
        throw new Error('No access token returned from refresh endpoint');
      }

      sessionStorage.setItem('access_token', newAccessToken);
      if (rotatedRefreshToken) {
        sessionStorage.setItem('refresh_token', rotatedRefreshToken);
      }

      flushQueue(null, newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      flushQueue(refreshError, null);
      sessionStorage.removeItem('access_token');
      sessionStorage.removeItem('refresh_token');
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;
