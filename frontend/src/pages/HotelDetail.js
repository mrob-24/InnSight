import React, { useState, useEffect } from 'react';
import '../css/HotelDetail.css';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import HotelReviews from '../components/HotelReviews';
import { useParams, useNavigate } from 'react-router-dom';
import { hotelService } from '../services/hotelService';
import reservationService from '../services/reservationService';
import { useAuth } from '../context/authContext';
import {
  FiMapPin,
  FiStar,
  FiUsers,
  FiCalendar,
  FiDollarSign,
  FiCheck,
  FiX,
  FiHeart,
  FiShare,
  FiWifi,
  FiCoffee,
  FiDroplet,
  FiActivity,
  FiWind,
  FiTruck,
  FiShield,
  FiChevronLeft,
  FiChevronRight,
  FiArrowRight,
  FiInfo,
  FiCheckCircle,
  FiLoader
} from 'react-icons/fi';

const HotelDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [reservationData, setReservationData] = useState({
    roomType: '',
    checkIn: null,
    checkOut: null,
    guests: { adults: 1, children: 0 },
    specialRequests: ''
  });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [reservationLoading, setReservationLoading] = useState(false);
  const [reservationSuccess, setReservationSuccess] = useState(false);
  const [message, setMessage] = useState('');


  // Cargar detalles del hotel
  useEffect(() => {
    if (id) {
      loadHotelDetails();
    } else {
      setError('ID de hotel no válido');
      setLoading(false);
    }
  }, [id]);

  const loadHotelDetails = async () => {
    try {
      console.log('Loading hotel details for ID:', id);
      const response = await hotelService.getHotelById(id);
      setHotel(response.data);
    } catch (err) {
      setError('Error al cargar los detalles del hotel');
      console.error('Error loading hotel details:', err);
    } finally {
      setLoading(false);
    }
  };

  // Manejar envío de reservación
  const handleReservation = async (e) => {
    e.preventDefault();
    setReservationLoading(true);
    setMessage('');

    if (!user) {
      setMessage('Debes iniciar sesión para hacer una reserva');
      setReservationLoading(false);
      return;
    }

    try {
      // Validar fechas
      if (!reservationData.checkIn || !reservationData.checkOut) {
        setMessage('Por favor selecciona fechas de check-in y check-out');
        return;
      }

      // Validar que check-out sea después de check-in
      if (reservationData.checkOut <= reservationData.checkIn) {
        setMessage('La fecha de check-out debe ser posterior al check-in');
        return;
      }

      const reservation = {
        hotelId: id,
        roomType: reservationData.roomType,
        checkIn: reservationData.checkIn.toISOString().split('T')[0],
        checkOut: reservationData.checkOut.toISOString().split('T')[0],
        guests: reservationData.guests,
        specialRequests: reservationData.specialRequests
      };

      console.log('Enviando reserva:', reservation);

      const response = await reservationService.createReservation(reservation);
      console.log('Reserva exitosa:', response.data);

      setReservationSuccess(true);
      setShowSuccessModal(true);

      // Reset form
      setReservationData({
        roomType: '',
        checkIn: null,
        checkOut: null,
        guests: { adults: 1, children: 0 },
        specialRequests: ''
      });
      setSelectedRoom(null);

    } catch (error) {
      console.error('Error completo al hacer reserva:', error);
      const errorMessage = error.response?.data?.error ||
                          error.response?.data?.message ||
                          'Error al realizar la reserva';
      setMessage(errorMessage);
    } finally {
      setReservationLoading(false);
    }
  };

  // Calcular total de la reserva
  const calculateTotal = () => {
    if (!selectedRoom || !reservationData.checkIn || !reservationData.checkOut) return 0;

    const nights = Math.ceil(
      (reservationData.checkOut - reservationData.checkIn) / (1000 * 60 * 60 * 24)
    );

    return selectedRoom.price * nights;
  };

  // Obtener ícono para cada amenidad
  const getAmenityIcon = (amenity) => {
    const amenityLower = amenity.toLowerCase();
    if (amenityLower.includes('wifi')) return <FiWifi />;
    if (amenityLower.includes('desayuno') || amenityLower.includes('breakfast')) return <FiCoffee />;
    if (amenityLower.includes('piscina') || amenityLower.includes('pool')) return <FiDroplet />;
    if (amenityLower.includes('gimnasio') || amenityLower.includes('gym')) return <FiActivity />;
    if (amenityLower.includes('aire') || amenityLower.includes('ac')) return <FiWind />;
    if (amenityLower.includes('estacionamiento') || amenityLower.includes('parking')) return <FiTruck />;
    if (amenityLower.includes('seguridad') || amenityLower.includes('security')) return <FiShield />;
    return <FiCheck />;
  };

  // Renderizado condicional según estado
  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Cargando detalles del hotel...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-content">
          <FiX className="error-icon" />
          <h3>Error al cargar el hotel</h3>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Volver a Hoteles
          </button>
        </div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="error-container">
        <div className="error-content">
          <FiX className="error-icon" />
          <h3>Hotel no encontrado</h3>
          <p>El hotel que buscas no existe o ha sido eliminado.</p>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Explorar Hoteles
          </button>
        </div>
      </div>
    );
  }

  // Modal de éxito en la reserva
  const SuccessModal = () => {
    if (!showSuccessModal) return null;

    return (
      <div className="modal-overlay">
        <div className="success-modal">
          <div className="success-animation">
            <FiCheckCircle className="success-icon" />
            <div className="checkmark-circle"></div>
          </div>
          <h3>¡Reserva Confirmada!</h3>
          <p>Tu reserva ha sido realizada con éxito. Recibirás un correo de confirmación shortly.</p>
          <div className="reservation-details-modal">
            <div className="detail-row">
              <span>Hotel:</span>
              <strong>{hotel.name}</strong>
            </div>
            <div className="detail-row">
              <span>Habitación:</span>
              <strong>{selectedRoom?.type}</strong>
            </div>
            <div className="detail-row">
              <span>Total:</span>
              <strong>${calculateTotal()}</strong>
            </div>
          </div>
          <div className="modal-actions">
            <button 
              className="btn btn-primary"
              onClick={() => {
                setShowSuccessModal(false);
                // Opcional: redirigir a reservaciones
                navigate('/dashboard?tab=reservations');
              }}
            >
              Ver mis reservas
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => setShowSuccessModal(false)}
            >
              Seguir explorando
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="hotel-detail-container">
      {/* Header Section */}
      <div className="hotel-header">
        <div className="container">
          <div className="hotel-header-content">
            <div className="hotel-title-section">
              <h1>{hotel.name}</h1>
              <div className="hotel-meta">
                <div className="hotel-location">
                  <FiMapPin />
                  <span>{hotel.location?.city}, {hotel.location?.country}</span>
                </div>
                <div className="hotel-rating">
                  <FiStar />
                  <span>{hotel.rating?.toFixed(1) || 'Nuevo'}</span>
                </div>
                
              </div>
              <button
              className="back-btn"
              onClick={() => navigate('/dashboard')}
            >
              <FiChevronLeft />
              Volver a hoteles
            </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="hotel-content-grid">
          {/* Main Content */}
          <div className="hotel-main-content">


            {/* Description Section */}
            <div className="content-section">
              <h2>Acerca de este alojamiento</h2>
              <p className="description-text">{hotel.description}</p>
            </div>

            {/* Amenities Section */}
            {hotel.amenities && hotel.amenities.length > 0 && (
              <div className="content-section">
                <h2>Servicios y comodidades</h2>
                <div className="amenities-grid">
                  {hotel.amenities.map((amenity, index) => (
                    <div key={index} className="amenity-item">
                      <div className="amenity-icon">
                        {getAmenityIcon(amenity)}
                      </div>
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Rooms Section */}
            {hotel.roomTypes && hotel.roomTypes.length > 0 && (
              <div className="content-section">
                <h2>Habitaciones disponibles</h2>
                <div className="rooms-grid">
                  {hotel.roomTypes.map((room, index) => (
                    <div key={index} className={`room-card ${selectedRoom?.type === room.type ? 'selected' : ''}`}>
                      <div className="room-header">
                        <h3>{room.type}</h3>
                        <div className="room-price">
                          <span className="price-amount">${room.price}</span>
                          <span className="price-unit">/noche</span>
                        </div>
                      </div>
                      <div className="room-details">
                        <div className="room-detail">
                          <FiUsers />
                          <span>Hasta {room.capacity} personas</span>
                        </div>
                        <div className="room-detail">
                          <FiCheck />
                          <span>{room.available} disponibles</span>
                        </div>
                      </div>
                      <button
                        className={`btn ${room.available === 0 ? 'btn-disabled' : selectedRoom?.type === room.type ? 'btn-primary' : 'btn-outline'}`}
                        onClick={() => {
                          setSelectedRoom(room);
                          setReservationData(prev => ({ ...prev, roomType: room.type }));
                        }}
                        disabled={room.available === 0}
                      >
                        {room.available === 0 ? 'No disponible' :
                         selectedRoom?.type === room.type ? 'Seleccionada' : 'Seleccionar'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews Section */}
            <div className="content-section">
              <HotelReviews hotelId={id} />
            </div>
          </div>

          {/* Reservation Sidebar */}
          <div className="reservation-sidebar">
            {selectedRoom ? (
              <div className="reservation-card">
                <div className="reservation-header">
                  <h3>Reservar {selectedRoom.type}</h3>
                  <div className="room-price-summary">
                    <span className="price-amount">${selectedRoom.price}</span>
                    <span className="price-unit">/noche</span>
                  </div>
                </div>

                <form onSubmit={handleReservation} className="reservation-form">
                  <div className="form-group">
                    <label>Fechas de estadía</label>
                    <div className="date-range-inputs">
                      <div className="date-input-group">
                        <div className="input-with-icon">
                          <FiCalendar />
                          <DatePicker
                            selected={reservationData.checkIn}
                            onChange={date => setReservationData(prev => ({ ...prev, checkIn: date }))}
                            minDate={new Date()}
                            placeholderText="Check-in"
                            dateFormat="dd/MM/yyyy"
                            className="form-input"
                          />
                        </div>
                      </div>
                      <div className="date-input-group">
                        <div className="input-with-icon">
                          <FiCalendar />
                          <DatePicker
                            selected={reservationData.checkOut}
                            onChange={date => setReservationData(prev => ({ ...prev, checkOut: date }))}
                            minDate={reservationData.checkIn || new Date()}
                            placeholderText="Check-out"
                            dateFormat="dd/MM/yyyy"
                            className="form-input"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Huéspedes</label>
                    <div className="guests-inputs">
                      <div className="guest-input">
                        <span>Adultos</span>
                        <input
                          type="number"
                          min="1"
                          max={selectedRoom.capacity}
                          value={reservationData.guests.adults}
                          onChange={e => setReservationData(prev => ({
                            ...prev,
                            guests: { ...prev.guests, adults: parseInt(e.target.value) || 1 }
                          }))}
                          className="form-input"
                        />
                      </div>
                      <div className="guest-input">
                        <span>Niños</span>
                        <input
                          type="number"
                          min="0"
                          max={selectedRoom.capacity - reservationData.guests.adults}
                          value={reservationData.guests.children}
                          onChange={e => setReservationData(prev => ({
                            ...prev,
                            guests: { ...prev.guests, children: parseInt(e.target.value) || 0 }
                          }))}
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Solicitudes especiales (opcional)</label>
                    <textarea
                      value={reservationData.specialRequests}
                      onChange={e => setReservationData(prev => ({
                        ...prev,
                        specialRequests: e.target.value
                      }))}
                      placeholder="¿Tienes alguna petición especial?"
                      rows="3"
                      className="form-input"
                    />
                  </div>

                  {reservationData.checkIn && reservationData.checkOut && (
                    <div className="price-breakdown">
                      <div className="price-row">
                        <span>
                          ${selectedRoom.price} × {Math.ceil((reservationData.checkOut - reservationData.checkIn) / (1000 * 60 * 60 * 24))} noches
                        </span>
                        <span>${calculateTotal()}</span>
                      </div>
                      <div className="price-divider"></div>
                      <div className="price-row total">
                        <span>Total</span>
                        <span>${calculateTotal()}</span>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary btn-large reserve-btn"
                    disabled={!reservationData.checkIn || !reservationData.checkOut || reservationLoading}
                  >
                    {reservationLoading ? (
                      <>
                        <FiLoader className="spinning" />
                        Procesando...
                      </>
                    ) : user ? (
                      <>
                        Confirmar reserva
                        <FiArrowRight />
                      </>
                    ) : (
                      'Inicia sesión para reservar'
                    )}
                  </button>

                  <SuccessModal />

                  {!user && (
                    <p className="login-prompt">
                      ¿Ya tienes cuenta?
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => navigate('/login')}
                      >
                        Inicia sesión
                      </button>
                    </p>
                  )}

                  {message && (
                    <div key={Date.now()} className={`message ${message.includes('éxito') ? 'success' : 'error'}`}>
                      {message.includes('éxito') ? <FiCheck /> : <FiX />}
                      <span>{message}</span>
                    </div>
                  )}
                </form>
              </div>
            ) : (
              <div className="reservation-prompt">
                <FiInfo />
                <h3>Selecciona una habitación para reservar</h3>
                <p>Elige entre nuestras opciones disponibles para ver precios y realizar tu reserva.</p>
              </div>
            )}
          </div>
        </div>
      </div>


    </div>
  );
};

export default HotelDetail;