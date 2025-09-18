import React, { useState, useEffect } from 'react';
import '../css/HotelForm.css';
import {
  FiHome,
  FiMapPin,
  FiDollarSign,
  FiUsers,
  FiPlus,
  FiTrash2,
  FiCheck,
  FiX,
  FiInfo,
  FiWifi,
  FiCoffee,
  FiDroplet,
  FiHeart,
  FiActivity,
  FiWind,
  FiTruck,
  FiShield
} from 'react-icons/fi';

const AMENITIES_LIST = [
  { value: 'WiFi', icon: <FiWifi />, label: 'WiFi Gratis' },
  { value: 'Piscina', icon: <FiDroplet />, label: 'Piscina' },
  { value: 'Gimnasio', icon: <FiActivity />, label: 'Gimnasio' },
  { value: 'Restaurante', icon: <FiCoffee />, label: 'Restaurante' },
  { value: 'Bar', icon: <FiCoffee />, label: 'Bar' },
  { value: 'Spa', icon: <FiHeart />, label: 'Spa' },
  { value: 'Estacionamiento', icon: <FiTruck />, label: 'Estacionamiento' },
  { value: 'Aire acondicionado', icon: <FiWind />, label: 'Aire Acondicionado' },
  { value: 'Recepción 24h', icon: <FiShield />, label: 'Recepción 24h' },
  { value: 'Mascotas permitidas', icon: <FiInfo />, label: 'Mascotas Permitidas' }
];

const HotelForm = ({ hotel, onSave, onCancel, isEditing = false }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    location: {
      address: '',
      city: '',
      country: ''
    },
    amenities: [],
    roomTypes: [
      {
        type: 'Habitación Estándar',
        price: 100,
        capacity: 2,
        available: 10,
        description: ''
      }
    ]
  });

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (hotel && isEditing) {
      setFormData({
        name: hotel.name || '',
        description: hotel.description || '',
        location: hotel.location || {
          address: '',
          city: '',
          country: ''
        },
        amenities: hotel.amenities || [],
        roomTypes: hotel.roomTypes || [
          {
            type: 'Habitación Estándar',
            price: 100,
            capacity: 2,
            available: 10,
            description: ''
          }
        ]
      });
    }
  }, [hotel, isEditing]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setTouched({ ...touched, [name]: true });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleLocationChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      location: { ...formData.location, [name]: value }
    });
  };

  const handleAmenityToggle = (amenity) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  const handleRoomTypeChange = (index, field, value) => {
    const newRoomTypes = [...formData.roomTypes];
    newRoomTypes[index][field] = field === 'price' || field === 'capacity' || field === 'available' 
      ? parseFloat(value) || 0 
      : value;
    setFormData({ ...formData, roomTypes: newRoomTypes });
  };

  const addRoomType = () => {
    setFormData({
      ...formData,
      roomTypes: [...formData.roomTypes, { 
        type: '', 
        price: 0, 
        capacity: 1, 
        available: 0, 
        description: '' 
      }]
    });
  };

  const removeRoomType = (index) => {
    if (formData.roomTypes.length > 1) {
      setFormData({
        ...formData,
        roomTypes: formData.roomTypes.filter((_, i) => i !== index)
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre del hotel es obligatorio';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'La descripción es obligatoria';
    }

    if (!formData.location.city.trim()) {
      newErrors.city = 'La ciudad es obligatoria';
    }

    if (!formData.location.country.trim()) {
      newErrors.country = 'El país es obligatorio';
    }

    formData.roomTypes.forEach((room, index) => {
      if (!room.type.trim()) {
        newErrors[`roomType-${index}`] = 'El tipo de habitación es obligatorio';
      }
      if (room.price <= 0) {
        newErrors[`roomPrice-${index}`] = 'El precio debe ser mayor a 0';
      }
      if (room.capacity <= 0) {
        newErrors[`roomCapacity-${index}`] = 'La capacidad debe ser mayor a 0';
      }
      if (room.available < 0) {
        newErrors[`roomAvailable-${index}`] = 'La disponibilidad no puede ser negativa';
      }
    });

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const formErrors = validateForm();
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    const roomTypesClean = formData.roomTypes.map(({ type, price, capacity, available, description }) => ({
      type, price, capacity, available, description: description || ''
    }));

    const dataToSend = {
      name: formData.name,
      description: formData.description,
      location: formData.location,
      amenities: formData.amenities,
      roomTypes: roomTypesClean
    };

    onSave(dataToSend);
  };

  const getAmenityIcon = (amenityValue) => {
    const amenity = AMENITIES_LIST.find(a => a.value === amenityValue);
    return amenity ? amenity.icon : <FiCheck />;
  };

  return (
    <div className="hotel-form-container">
      <div className="hotel-form-header">
        <h2>
          <FiHome />
          {isEditing ? 'Editar Hotel' : 'Agregar Nuevo Hotel'}
        </h2>
        <p>Complete la información del hotel para {isEditing ? 'actualizar' : 'agregar'} al sistema</p>
      </div>

      <form onSubmit={handleSubmit} className="hotel-form">
        {/* Información Básica */}
        <div className="form-section">
          <h3>Información Básica del Hotel</h3>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="name">
                <FiHome />
                Nombre del Hotel *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Ej: Hotel Paradise Resort"
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>

            <div className="form-group full-width">
              <label>Descripción *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                placeholder="Describa las características principales del hotel, servicios destacados, ambiente, etc."
                className={errors.description ? 'error' : ''}
              />
              {errors.description && <span className="error-message">{errors.description}</span>}
            </div>
          </div>
        </div>

        {/* Ubicación */}
        <div className="form-section">
          <h3>
            <FiMapPin />
            Ubicación
          </h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Dirección</label>
              <input
                type="text"
                name="address"
                placeholder="Calle y número"
                value={formData.location.address || ''}
                onChange={handleLocationChange}
              />
            </div>

            <div className="form-group">
              <label>Ciudad *</label>
              <input
                type="text"
                name="city"
                placeholder="Ej: Ciudad de México"
                value={formData.location.city || ''}
                onChange={handleLocationChange}
                className={errors.city ? 'error' : ''}
              />
              {errors.city && <span className="error-message">{errors.city}</span>}
            </div>

            <div className="form-group">
              <label>País *</label>
              <input
                type="text"
                name="country"
                placeholder="Ej: México"
                value={formData.location.country || ''}
                onChange={handleLocationChange}
                className={errors.country ? 'error' : ''}
              />
              {errors.country && <span className="error-message">{errors.country}</span>}
            </div>
          </div>
        </div>

        {/* Amenidades */}
        <div className="form-section">
          <h3>Servicios y Comodidades</h3>
          <p className="section-description">Seleccione los servicios que ofrece el hotel</p>
          <div className="amenities-grid">
            {AMENITIES_LIST.map((amenity) => (
              <div
                key={amenity.value}
                className={`amenity-checkbox ${formData.amenities.includes(amenity.value) ? 'selected' : ''}`}
                onClick={() => handleAmenityToggle(amenity.value)}
              >
                <div className="amenity-icon">
                  {amenity.icon}
                </div>
                <span className="amenity-label">{amenity.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Tipos de Habitación */}
        <div className="form-section">
          <h3>Tipos de Habitación</h3>
          <p className="section-description">Configure los diferentes tipos de habitaciones disponibles</p>
          
          {formData.roomTypes.map((roomType, index) => (
            <div key={index} className="room-type-card">
              <div className="room-type-header">
                <h4>Habitación #{index + 1}</h4>
                {formData.roomTypes.length > 1 && (
                  <button
                    type="button"
                    className="remove-room-btn"
                    onClick={() => removeRoomType(index)}
                    title="Eliminar habitación"
                  >
                    <FiTrash2 />
                  </button>
                )}
              </div>

              <div className="room-type-grid">
                <div className="form-group">
                  <label>Tipo de Habitación *</label>
                  <input
                    type="text"
                    placeholder="Ej: Suite Presidencial, Habitación Doble, etc."
                    value={roomType.type}
                    onChange={(e) => handleRoomTypeChange(index, 'type', e.target.value)}
                    className={errors[`roomType-${index}`] ? 'error' : ''}
                  />
                  {errors[`roomType-${index}`] && (
                    <span className="error-message">{errors[`roomType-${index}`]}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>
                    <FiDollarSign />
                    Precio por noche *
                  </label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={roomType.price}
                    onChange={(e) => handleRoomTypeChange(index, 'price', e.target.value)}
                    min="0"
                    step="0.01"
                    className={errors[`roomPrice-${index}`] ? 'error' : ''}
                  />
                  {errors[`roomPrice-${index}`] && (
                    <span className="error-message">{errors[`roomPrice-${index}`]}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>
                    <FiUsers />
                    Capacidad (personas) *
                  </label>
                  <input
                    type="number"
                    placeholder="2"
                    value={roomType.capacity}
                    onChange={(e) => handleRoomTypeChange(index, 'capacity', e.target.value)}
                    min="1"
                    className={errors[`roomCapacity-${index}`] ? 'error' : ''}
                  />
                  {errors[`roomCapacity-${index}`] && (
                    <span className="error-message">{errors[`roomCapacity-${index}`]}</span>
                  )}
                </div>

                <div className="form-group">
                  <label>Habitaciones disponibles *</label>
                  <input
                    type="number"
                    placeholder="10"
                    value={roomType.available}
                    onChange={(e) => handleRoomTypeChange(index, 'available', e.target.value)}
                    min="0"
                    className={errors[`roomAvailable-${index}`] ? 'error' : ''}
                  />
                  {errors[`roomAvailable-${index}`] && (
                    <span className="error-message">{errors[`roomAvailable-${index}`]}</span>
                  )}
                </div>

                <div className="form-group full-width">
                  <label>Descripción de la habitación (opcional)</label>
                  <textarea
                    placeholder="Describa las características de esta habitación: tamaño, vista, comodidades especiales, etc."
                    value={roomType.description || ''}
                    onChange={(e) => handleRoomTypeChange(index, 'description', e.target.value)}
                    rows="3"
                  />
                </div>
              </div>
            </div>
          ))}

          <button type="button" className="add-room-btn" onClick={addRoomType}>
            <FiPlus />
            Agregar otro tipo de habitación
          </button>
        </div>

        {/* Acciones del Formulario */}
        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            <FiX />
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary">
            <FiCheck />
            {isEditing ? 'Actualizar Hotel' : 'Crear Hotel'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default HotelForm;