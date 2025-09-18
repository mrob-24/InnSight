import api from './api';

export const authService = {
  login: (credentials) => {
    return api.post('/auth/login', credentials);
  },

  register: (userData) => {
    return api.post('/auth/register', userData);
  },

  getProfile: () => {
    return api.get('/auth/profile');
  },

  updateProfile: (userData) => {
    return api.put('/auth/profile', userData);
  },

  // User management (admin only)
  getUsers: () => {
    return api.get('/auth/users');
  },

  updateUser: (userId, userData) => {
    return api.put(`/auth/users/${userId}`, userData);
  },

  deleteUser: (userId) => {
    return api.delete(`/auth/users/${userId}`);
  }
};
