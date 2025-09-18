const Reservation = require('../models/Reservation');
const Hotel = require('../models/Hotel');
const User = require('../models/User');


// Obtener todas las reservaciones del usuario
const getUserReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ 
      user: req.user._id,
      status: { $ne: 'cancelled' } // Excluir reservas canceladas
    }).populate('hotel', 'name location images');
    
    res.json(reservations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};


// Obtener todas las reservaciones (admin)
const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ 
      status: { $ne: 'cancelled' } // Excluir reservas canceladas
    })
      .populate('user', 'name email')
      .populate('hotel', 'name location');
    
    res.json(reservations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Crear reservación
const createReservation = async (req, res) => {
  try {
    console.log('CreateReservation - body:', req.body);
    console.log('CreateReservation - user:', req.user && req.user._id);

    const { hotelId, roomType, checkIn, checkOut, guests, specialRequests } = req.body;

    if (!req.user || !req.user._id) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }
    if (!hotelId || !roomType || !checkIn || !checkOut) {
      return res.status(400).json({ error: 'Datos incompletos: hotelId, roomType, checkIn y checkOut son requeridos' });
    }

    const hotel = await Hotel.findById(hotelId);
    if (!hotel) {
      console.log('Hotel no encontrado:', hotelId);
      return res.status(404).json({ error: 'Hotel no encontrado' });
    }

    const room = hotel.roomTypes.find(rt => rt.type === roomType || rt.name === roomType);
    if (!room) {
      console.log('Tipo de habitación no hallado en hotel:', roomType, 'roomTypes:', hotel.roomTypes);
      return res.status(400).json({ error: 'Tipo de habitación no encontrado' });
    }

    const start = new Date(checkIn);
    const end = new Date(checkOut);
    if (isNaN(start) || isNaN(end) || end <= start) {
      return res.status(400).json({ error: 'Fechas inválidas' });
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const nights = Math.ceil((end - start) / msPerDay);
    if (nights <= 0) {
      return res.status(400).json({ error: 'Rango de fechas inválido' });
    }

    const totalPrice = Number(room.price) * nights;
    if (Number.isNaN(totalPrice)) {
      return res.status(500).json({ error: 'Error calculando el precio' });
    }

    // Decrementar disponibilidad inmediatamente al crear la reserva
    if (typeof room.available === 'number') {
      if (room.available < 1) {
        return res.status(400).json({ error: 'Habitación no disponible' });
      }
      room.available = room.available - 1;
      await hotel.save();
    }

    // Crear reservación con status 'confirmed' por defecto
    const reservation = await Reservation.create({
      user: req.user._id,
      hotel: hotelId,
      roomType,
      checkIn: start,
      checkOut: end,
      guests,
      totalPrice,
      specialRequests,
      status: 'confirmed' // Las reservas se crean como confirmadas
    });

    await reservation.populate('hotel', 'name location images');

    // Enviar respuesta de éxito
    res.status(201).json({
      message: 'Reservación creada exitosamente',
      reservation
    });

  } catch (error) {
    console.error('Error createReservation:', error && error.stack ? error.stack : error);
    res.status(500).json({ error: 'Error del servidor al crear la reservación' });
  }
};

// Actualizar reservación
const updateReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);
    
    if (!reservation) {
      return res.status(404).json({ error: 'Reservación no encontrada' });
    }
    
    // Solo el usuario o admin pueden actualizar
    if (reservation.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }
    
    const updatedReservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('hotel', 'name location images');
    
    res.json(updatedReservation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Cancelar reservación
const cancelReservation = async (req, res) => {
  try {
    const { cancellationReason } = req.body;
    const reservation = await Reservation.findById(req.params.id)
      .populate('hotel');
    
    if (!reservation) {
      return res.status(404).json({ error: 'Reservación no encontrada' });
    }
    
    // Solo el usuario o admin pueden cancelar
    if (reservation.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }
    
    // Verificar si ya está cancelada
    if (reservation.status === 'cancelled') {
      return res.status(400).json({ error: 'La reservación ya está cancelada' });
    }
    
    // Liberar habitación (solo si estaba confirmada)
    if (reservation.status === 'confirmed') {
      const hotel = await Hotel.findById(reservation.hotel._id);
      const room = hotel.roomTypes.find(rt => rt.type === reservation.roomType);
      if (room) {
        room.available += 1;
        await hotel.save();
      }
    }
    
    
    await Reservation.findByIdAndDelete(req.params.id);
    
    res.json({ 
      message: 'Reservación cancelada y eliminada exitosamente'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};


// Obtener una reservación específica
const getReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('hotel', 'name location images')
      .populate('user', 'name email');
    
    if (!reservation) {
      return res.status(404).json({ error: 'Reservación no encontrada' });
    }
    
    // Solo el usuario o admin pueden ver
    if (reservation.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }
    
    res.json(reservation);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};


const confirmReservation = async (req, res) => {
  try {
    const { reservationId } = req.body;
    if (!reservationId) return res.status(400).json({ error: 'reservationId requerido' });

    const reservation = await Reservation.findById(reservationId).populate('hotel user');
    if (!reservation) return res.status(404).json({ error: 'Reservación no encontrada' });

    // Solo admin o propietario puede confirmar
    if (reservation.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No autorizado' });
    }

    if (reservation.status === 'confirmed') {
      // Ya está confirmada, devolver éxito
      await reservation.populate('hotel user', 'name email location');
      return res.json({ message: 'Reservación ya está confirmada', reservation });
    }

    // Verificar disponibilidad SOLO al confirmar
    const hotel = await Hotel.findById(reservation.hotel._id);
    const room = hotel.roomTypes.find(rt => rt.type === reservation.roomType || rt.name === reservation.roomType);
    if (!room) return res.status(400).json({ error: 'Tipo de habitación no encontrado en hotel' });

    if (typeof room.available === 'number') {
      if (room.available < 1) {
        return res.status(400).json({ error: 'No hay disponibilidad para confirmar' });
      }
      // Decrementar disponibilidad SOLO al confirmar
      room.available = room.available - 1;
      await hotel.save();
    }

    reservation.status = 'confirmed';
    await reservation.save();

    await reservation.populate('hotel user', 'name email location');

    res.json({ message: 'Reservación confirmada', reservation });
  } catch (error) {
    console.error('Error confirmReservation:', error);
    res.status(500).json({ error: 'Error del servidor al confirmar reservación' });
  }
};

module.exports = {
  getUserReservations,
  getAllReservations,
  createReservation,
  updateReservation,
  cancelReservation,
  getReservation,
  confirmReservation
};