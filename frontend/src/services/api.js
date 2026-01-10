import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for sending cookies
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Handle 401 Unauthorized
      if (error.response.status === 401) {
        // Don't redirect if this is an auth verification request
        if (!error.config.url.includes('/auth/verify') && !error.config.url.includes('/users/me')) {
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
      }
      
      // Handle 403 Forbidden (Admin access required)
      if (error.response.status === 403) {
        console.error('Access forbidden:', error.response.data);
      }
      
      return Promise.reject(error.response.data);
    } else if (error.request) {
      console.error('Network Error:', error.request);
      return Promise.reject({ error: 'Network error. Please check your connection.' });
    } else {
      console.error('Error:', error.message);
      return Promise.reject({ error: error.message });
    }
  }
);

export default api;