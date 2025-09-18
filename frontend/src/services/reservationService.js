import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add logging to see what URLs are being called
API.interceptors.request.use(config => {
  console.log('API Request URL:', config.baseURL + config.url);
  const token = localStorage.getItem('token');
  console.log('Token from localStorage:', token ? 'Token exists' : 'No token found');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    console.log('Authorization header set:', config.headers.Authorization);
  }
  return config;
});

// Add response interceptor to log errors
API.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

const getUserReservations = () => API.get('/reservations');
const getAllReservations = () => API.get('/reservations/all');
const createReservation = (reservationData) => API.post('/reservations', reservationData);
const confirmReservation = (reservationId) => API.post('/reservations/confirm', { reservationId });
const cancelReservation = (reservationId) => API.delete(`/reservations/${reservationId}`);

export default {
  getUserReservations,
  getAllReservations,
  createReservation,
  confirmReservation,
  cancelReservation
};