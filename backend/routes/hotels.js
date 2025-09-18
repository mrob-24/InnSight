const express = require('express');
const {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
  addReview,
  getHotelReviews,
  deleteReview,
  getAllReviews
} = require('../controllers/hotelController');
const { auth, adminAuth } = require('../middleware/auth');
const router = express.Router();

// Rutas públicas
router.get('/', getHotels);
router.get('/:id', getHotelById);
router.get('/:id/reviews', getHotelReviews);

// Rutas protegidas
router.post('/:id/reviews', auth, addReview);

// Rutas de admin
router.post('/', auth, adminAuth, createHotel);
router.put('/:id', auth, adminAuth, updateHotel);
router.delete('/:id', auth, adminAuth, deleteHotel);
router.delete('/:hotelId/reviews/:reviewId', auth, adminAuth, deleteReview);
router.get('/reviews/all', auth, adminAuth, getAllReviews);

module.exports = router;