const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  hotel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hotel',
    required: true
  },
  roomType: {
    type: String,
    required: true
  },
  checkIn: {
    type: Date,
    required: true
  },
  checkOut: {
    type: Date,
    required: true
  },
  guests: {
    adults: {
      type: Number,
      required: true,
      min: 1
    },
    children: {
      type: Number,
      default: 0
    }
  },
  totalPrice: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  specialRequests: String,
  cancellationReason: String,
  cancelledAt: Date
}, {
  timestamps: true
});

// Calcular noches totales
reservationSchema.virtual('nights').get(function() {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.ceil((this.checkOut - this.checkIn) / msPerDay);
});

// Método para verificar si se puede cancelar
reservationSchema.methods.canCancel = function() {
  if (this.status !== 'confirmed') return false;
  
  const now = new Date();
  const checkInDate = new Date(this.checkIn);
  const hoursDifference = (checkInDate - now) / (1000 * 60 * 60);
  
  // Permitir cancelación hasta 24 horas antes del check-in
  return hoursDifference > 24;
};

module.exports = mongoose.model('Reservation', reservationSchema);