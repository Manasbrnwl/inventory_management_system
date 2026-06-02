import axios from 'axios';

// Get API base url from environment, fallback to localhost for development
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const API_URL = `${API_BASE_URL}/api/v1`;

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const productApi = {
  getAll: () => apiClient.get('/products/'),
  getById: (id) => apiClient.get(`/products/${id}`),
  create: (data) => apiClient.post('/products/', data),
  update: (id, data) => apiClient.put(`/products/${id}`, data),
  delete: (id) => apiClient.delete(`/products/${id}`),
};

export const customerApi = {
  getAll: () => apiClient.get('/customers/'),
  getById: (id) => apiClient.get(`/customers/${id}`),
  create: (data) => apiClient.post('/customers/', data),
  delete: (id) => apiClient.delete(`/customers/${id}`),
};

export const orderApi = {
  getAll: () => apiClient.get('/orders/'),
  getById: (id) => apiClient.get(`/orders/${id}`),
  create: (data) => apiClient.post('/orders/', data),
  delete: (id) => apiClient.delete(`/orders/${id}`),
};

export const dashboardApi = {
  getSummary: () => apiClient.get('/dashboard/summary'),
};

export default apiClient;
