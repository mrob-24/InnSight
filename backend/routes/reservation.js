const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { auth, adminAuth } = require('../middleware/auth');

// Admin
router.get('/all', auth, adminAuth, reservationController.getAllReservations);
router.post('/confirm', auth, adminAuth, reservationController.confirmReservation);

// Usuario autenticado
router.get('/', auth, reservationController.getUserReservations);
router.post('/', auth, reservationController.createReservation);
router.get('/:id', auth, reservationController.getReservation);
router.put('/:id', auth, reservationController.updateReservation);
router.delete('/:id', auth, reservationController.cancelReservation);

module.exports = router;