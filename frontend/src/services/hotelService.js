import api from './api';

// Definir la base URL correcta con el prefijo /api
const HOTELS_BASE_URL = '/hotels';

export const hotelService = {

  
  getHotel: (id) => api.get(`${HOTELS_BASE_URL}/${id}`),
  
  createHotel: (hotelData) => {
    console.log('Creando hotel con datos:', hotelData);
    // Para FormData, asegúrate de que el backend espere multipart/form-data
    if (hotelData instanceof FormData) {
      return api.post(HOTELS_BASE_URL, hotelData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      // Para JSON normal
      return api.post(HOTELS_BASE_URL, hotelData);
    }
  },
  
  updateHotel: (id, hotelData) => {
    console.log('Actualizando hotel', id, 'con datos:', hotelData);
    if (hotelData instanceof FormData) {
      return api.put(`${HOTELS_BASE_URL}/${id}`, hotelData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    } else {
      return api.put(`${HOTELS_BASE_URL}/${id}`, hotelData);
    }
  },
  
  deleteHotel: (id) => api.delete(`${HOTELS_BASE_URL}/${id}`),
  
  addReview: (hotelId, reviewData) => 
    api.post(`${HOTELS_BASE_URL}/${hotelId}/reviews`, reviewData),
  
  getHotelReviews: (hotelId) => 
    api.get(`${HOTELS_BASE_URL}/${hotelId}/reviews`),
  
  deleteReview: (hotelId, reviewId) =>
    api.delete(`${HOTELS_BASE_URL}/${hotelId}/reviews/${reviewId}`),
  
  getAllReviews: (params = {}) => {
    return api.get(`${HOTELS_BASE_URL}/reviews/all`, { params });
  },

  getHotels: (params = {}) => {
    return api.get('/hotels', { params });
  },
  
  getHotelById: (id) => {
    if (!id) {
      console.error('❌ Error: ID de hotel no proporcionado');
      return Promise.reject(new Error('ID de hotel no válido'));
    }
    return api.get(`/hotels/${id}`);
  },
  
};