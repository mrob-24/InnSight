const Hotel = require('../models/Hotel');
const mongoose = require('mongoose');

// Obtener todos los hoteles
const getHotels = async (req, res) => {
  try {
    const { page = 1, limit = 10, city, minPrice, maxPrice, amenities } = req.query;
    
    // Construir filtros
    let filters = {};
    if (city) filters['location.city'] = new RegExp(city, 'i');
    if (minPrice || maxPrice) {
      filters['roomTypes.price'] = {};
      if (minPrice) filters['roomTypes.price'].$gte = Number(minPrice);
      if (maxPrice) filters['roomTypes.price'].$lte = Number(maxPrice);
    }
    if (amenities) {
      filters.amenities = { $all: amenities.split(',') };
    }
    
    const hotels = await Hotel.find(filters)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('createdBy', 'name email')
      .populate('reviews.user', 'name');
    
    const total = await Hotel.countDocuments(filters);
    
    res.json({
      hotels,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Obtener hotel por ID
const getHotelById = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('reviews.user', 'name');
    
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel no encontrado' });
    }
    
    res.json(hotel);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Crear hotel (solo admin)
const createHotel = async (req, res) => {
  try {
    const {
      name,
      description,
      location,
      amenities,
      roomTypes
    } = req.body;

    // Validaciones básicas
    if (!name || !description || !location || !roomTypes) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    // Verificar si el hotel ya existe
    const existingHotel = await Hotel.findOne({ name });
    if (existingHotel) {
      return res.status(400).json({ error: 'Ya existe un hotel con este nombre' });
    }

    // Crear hotel
    const hotel = await Hotel.create({
      name,
      description,
      location,
      amenities: amenities || [],
      roomTypes,
      createdBy: req.user._id
    });

    // Popular datos del creador
    await hotel.populate('createdBy', 'name email');

    res.status(201).json({
      message: 'Hotel creado exitosamente',
      hotel
    });
  } catch (error) {
    console.error('Error creating hotel:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Actualizar hotel (solo admin)
const updateHotel = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el ID es válido
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'ID de hotel inválido' });
    }

    const {
      name,
      description,
      location,
      amenities,
      roomTypes
    } = req.body;

    // Buscar el hotel
    const hotel = await Hotel.findById(id);
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel no encontrado' });
    }

    // Verificar si el nombre ya existe
    if (name && name !== hotel.name) {
      const existingHotel = await Hotel.findOne({ name });
      if (existingHotel) {
        return res.status(400).json({ error: 'Ya existe un hotel con este nombre' });
      }
    }

    // Actualizar campos
    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (location) updateData.location = location;
    if (amenities) updateData.amenities = amenities;
    if (roomTypes) updateData.roomTypes = roomTypes;

    const updatedHotel = await Hotel.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');

    res.json({
      message: 'Hotel actualizado exitosamente',
      hotel: updatedHotel
    });
  } catch (error) {
    console.error('Error updating hotel:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};


// Eliminar hotel (solo admin)
const deleteHotel = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id);
    
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel no encontrado' });
    }
    
    await Hotel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Hotel eliminado correctamente' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Agregar review a hotel
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const hotel = await Hotel.findById(req.params.id);
    
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel no encontrado' });
    }

    // Verificar si el usuario ya hizo una review
    const alreadyReviewed = hotel.reviews.find(
      review => review.user.toString() === req.user._id.toString()
    );
    
    if (alreadyReviewed) {
      return res.status(400).json({ error: 'Ya has hecho una review para este hotel' });
    }

    // Agregar review
    const review = {
      user: req.user._id,
      rating: Number(rating),
      comment
    };

    hotel.reviews.push(review);
    await hotel.save();
    
    // Popular datos del usuario para la respuesta
    await hotel.populate('reviews.user', 'name email');
    
    res.status(201).json({
      message: 'Review agregada exitosamente',
      hotel: {
        rating: hotel.rating,
        numberOfReviews: hotel.numberOfReviews,
        reviews: hotel.reviews
      }
    });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Obtener reviews de un hotel
const getHotelReviews = async (req, res) => {
  try {
    const hotel = await Hotel.findById(req.params.id)
      .populate('reviews.user', 'name email')
      .select('reviews rating numberOfReviews');
    
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel no encontrado' });
    }
    
    res.json({
      rating: hotel.rating,
      numberOfReviews: hotel.numberOfReviews,
      reviews: hotel.reviews
    });
  } catch (error) {
    console.error('Error getting reviews:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Borrar review (usuario propio o admin)
const deleteReview = async (req, res) => {
  try {
    const { hotelId, reviewId } = req.params;
    const hotel = await Hotel.findById(hotelId);
    
    if (!hotel) {
      return res.status(404).json({ error: 'Hotel no encontrado' });
    }

    const review = hotel.reviews.id(reviewId);
    if (!review) {
      return res.status(404).json({ error: 'Review no encontrada' });
    }

    // Verificar permisos: usuario propio o admin
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'No tienes permisos para borrar esta review' });
    }

    // Eliminar la review del array
    hotel.reviews.pull(reviewId);
    await hotel.save();
    
    res.json({ message: 'Review eliminada exitosamente' });
  } catch (error) {
    console.error('Error deleting review:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Obtener todas las reviews (para admin)
const getAllReviews = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    
    // Buscar todos los hoteles que tengan reviews
    const hotels = await Hotel.find({ 
      'reviews.0': { $exists: true } // Solo hoteles con al menos una review
    })
      .populate('reviews.user', 'name email')
      .populate('createdBy', 'name')
      .select('name reviews rating');
    
    // Extraer todas las reviews
    let allReviews = [];
    hotels.forEach(hotel => {
      hotel.reviews.forEach(review => {
        // Solo incluir reviews no eliminadas
        if (!review.isDeleted) {
          allReviews.push({
            _id: review._id,
            rating: review.rating,
            comment: review.comment,
            createdAt: review.createdAt,
            user: review.user,
            hotel: {
              _id: hotel._id,
              name: hotel.name
            }
          });
        }
      });
    });
    
    // Ordenar por fecha
    allReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    // Paginación
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const paginatedReviews = allReviews.slice(startIndex, endIndex);
    
    res.json({
      reviews: paginatedReviews,
      total: allReviews.length,
      totalPages: Math.ceil(allReviews.length / limit),
      currentPage: parseInt(page)
    });
  } catch (error) {
    console.error('Error getting all reviews:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

module.exports = {
  getHotels,
  getHotelById,
  createHotel,
  updateHotel,
  deleteHotel,
  addReview,
  getHotelReviews,
  deleteReview,
  getAllReviews
};