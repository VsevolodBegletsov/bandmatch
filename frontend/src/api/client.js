import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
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
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('refresh');
      window.location.href = '/register';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => apiClient.post('/auth/register/', data),
};

export const profileAPI = {
  list: () => apiClient.get('/profiles/'),
  create: (data) => apiClient.post('/profiles/create/', data),
  update: (id, data) => apiClient.put(`/profiles/${id}/update/`, data),
  detail: (id) => apiClient.get(`/profiles/${id}/`),
  like: (id) => apiClient.post(`/profiles/${id}/like/`),
};

export default apiClient;
