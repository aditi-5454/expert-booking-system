import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
});

// Request interceptor
API.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
);

// Response interceptor for consistent error handling
API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Something went wrong. Please try again.';
    return Promise.reject({ message, errors: error.response?.data?.errors, status: error.response?.status });
  }
);

export const expertAPI = {
  getAll: (params) => API.get('/experts', { params }),
  getById: (id) => API.get(`/experts/${id}`),
};

export const bookingAPI = {
  create: (data) => API.post('/bookings', data),
  getByEmail: (email) => API.get('/bookings', { params: { email } }),
  updateStatus: (id, status) => API.patch(`/bookings/${id}/status`, { status }),
};

export default API;
