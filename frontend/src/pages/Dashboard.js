import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { hotelService } from '../services/hotelService';
import reservationService from '../services/reservationService';
import HotelCard from '../components/HotelCard';
import {
  FiHome,
  FiCalendar,
  FiUser,
  FiLogOut,
  FiSettings,
  FiSearch,
  FiFilter,
  FiRefreshCw,
  FiX,
  FiBell,
  FiMessageSquare,
  FiTrendingUp,
  FiMap,
  FiCreditCard,
  FiHelpCircle,
  FiGift,
  FiShield,
  FiHeart,
  FiMapPin,
  FiUsers,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiEdit,
  FiEye,
  FiDownload
} from 'react-icons/fi';
import '../css/App.css';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('hotels');
  const [hotels, setHotels] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredHotels, setFilteredHotels] = useState([]);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Estados para filtros de reservaciones
  const [reservationFilter, setReservationFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  // Cargar datos según pestaña activa
  useEffect(() => {
    if (activeTab === 'hotels') {
      loadHotels();
    } else if (activeTab === 'reservations') {
      loadReservations();
    }
  }, [activeTab]);

  // Filtrar hoteles según término de búsqueda
  useEffect(() => {
    if (searchTerm) {
      const filtered = hotels.filter(hotel =>
        hotel.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.location?.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.location?.country?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredHotels(filtered);
    } else {
      setFilteredHotels(hotels);
    }
  }, [searchTerm, hotels]);


  // Cargar hoteles
  const loadHotels = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await hotelService.getHotels();
      const hotelsData = response.data.hotels || response.data;
      setHotels(hotelsData);
      setFilteredHotels(hotelsData);
    } catch (err) {
      setError('Error al cargar hoteles');
      console.error('Error loading hotels:', err);
    } finally {
      setLoading(false);
    }
  };

  // Cargar reservaciones
  const loadReservations = async () => {
    setLoading(true);
    setError('');
    setMessage('');
    try {
      const response = await reservationService.getUserReservations();
      setReservations(response.data);
    } catch (err) {
      setError('Error al cargar reservaciones');
      console.error('Error loading reservations:', err);
    } finally {
      setLoading(false);
    }
  };

  // Manejar cierre de sesión
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Manejar cancelación de reservación
  const handleCancelReservation = async (reservationId) => {
  if (!window.confirm('¿Estás seguro de que quieres cancelar esta reserva?')) {
    return;
  }

  try {
    await reservationService.cancelReservation(reservationId);
    
    // Mostrar mensaje de éxito
    setMessage('Reserva cancelada exitosamente');
    
    // Recargar las reservaciones sin refrescar toda la página
    loadReservations();
    
  } catch (err) {
    setError('Error al cancelar la reserva');
    console.error('Error canceling reservation:', err);
  }
};

  // Filtrar y ordenar reservaciones
  const filteredReservations = reservations
    .filter(reservation => {
      if (reservationFilter === 'all') return true;
      return reservation.status === reservationFilter;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else if (sortBy === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt);
      } else if (sortBy === 'checkin') {
        return new Date(a.checkIn) - new Date(b.checkIn);
      }
      return 0;
    });

  // Estadísticas de reservaciones
  const reservationStats = {
    total: reservations.length,
    confirmed: reservations.filter(r => r.status === 'confirmed').length,
    pending: reservations.filter(r => r.status === 'pending').length,
    cancelled: reservations.filter(r => r.status === 'cancelled').length
  };

  // Obtener icono según estado
  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <FiCheckCircle />;
      case 'pending': return <FiClock />;
      case 'cancelled': return <FiXCircle />;
      default: return <FiClock />;
    }
  };

  // Obtener clase CSS según estado
  const getStatusClass = (status) => {
    switch (status) {
      case 'confirmed': return 'confirmed';
      case 'pending': return 'pending';
      case 'cancelled': return 'cancelled';
      default: return '';
    }
  };

  // Obtener texto según estado
  const getStatusText = (status) => {
    switch (status) {
      case 'confirmed': return 'Confirmada';
      case 'pending': return 'Pendiente';
      case 'cancelled': return 'Cancelada';
      default: return status;
    }
  };

  // Formatear fecha
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Calcular días hasta el check-in
  const daysUntilCheckIn = (checkInDate) => {
    const today = new Date();
    const checkIn = new Date(checkInDate);
    const diffTime = checkIn - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner large"></div>
        <p>Cargando contenido...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      
      {/* Header */}
      <header className="dashboard-header">
        <div className="container">
          <div className="header-content">
            <div className="user-welcome">
              <div className="user-avatar">
                <div className="user-avatar-fallback">
                  <FiUser />
                </div>
                <div className="user-status-indicator"></div>
              </div>
              <div className="user-info">
                <h1>Hola, {user?.name}</h1>
                <p>Bienvenido de vuelta a InnSight</p>
              </div>
            </div>
            <div className="header-actions">
              {user?.role === 'admin' && (
                <button
                  className="btn btn-outline decorative-btn"
                  onClick={() => navigate('/admin')}
                >
                  <FiSettings />
                  Panel Admin
                </button>
              )}
              <button onClick={handleLogout} className="btn btn-primary decorative-btn">
                <FiLogOut />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="dashboard-tabs">
        <div className="container">
          <div className="tabs-container glassmorphism">
            <button
              className={`tab-button ${activeTab === 'hotels' ? 'active' : ''}`}
              onClick={() => setActiveTab('hotels')}
            >
              <FiHome />
              Explorar Hoteles
            </button>
            <button
              className={`tab-button ${activeTab === 'reservations' ? 'active' : ''}`}
              onClick={() => setActiveTab('reservations')}
            >
              <FiCalendar />
              Mis Reservas
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="dashboard-content">
        <div className="container">
          {error && (
            <div className="error-message glassmorphism">
              <FiX />
              <span>{error}</span>
              <button
                className="btn btn-primary decorative-btn"
                onClick={activeTab === 'hotels' ? loadHotels : loadReservations}
              >
                <FiRefreshCw />
                Reintentar
              </button>
            </div>
          )}

          {message && (
            <div className="success-message glassmorphism">
              <span>{message}</span>
            </div>
          )}

          {activeTab === 'hotels' ? (
            <div className="hotels-section">
              <div className="section-header">
                <h2>Descubre tu próximo destino</h2>
                <p>Explora nuestra selección de alojamientos únicos</p>
              </div>

              {/* Search Bar decorativa */}
              <div className="search-container glassmorphism">
                <div className="search-input">
                  <FiSearch className="search-icon" />
                  <input
                    type="text"
                    placeholder="Buscar destinos, ciudades o hoteles..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="decorative-input"
                  />
                  <div className="search-underline"></div>
                </div>
              </div>

              {filteredHotels.length === 0 ? (
                <div className="empty-state glassmorphism">
                  <div className="empty-icon-container">
                    <FiHome />
                  </div>
                  <h3>No hay hoteles disponibles</h3>
                  <p>Estamos trabajando para agregar más opciones pronto.</p>
                </div>
              ) : (
                <div className="hotels-grid">
                  {filteredHotels.map(hotel => (
                    <HotelCard key={hotel._id} hotel={hotel} />
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'reservations' ? (
            <div className="reservations-section">
              <div className="section-header">
                <h2>Tus reservas</h2>
                <p>Gestiona tus viajes y experiencias</p>
              </div>

              {/* Filtros y ordenamiento */}
              <div className="reservation-filters glassmorphism">
                <div className="filter-group">
                  <label>Ordenar por:</label>
                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="form-input"
                  >
                    <option value="newest">Más recientes</option>
                    <option value="oldest">Más antiguas</option>
                    <option value="checkin">Próximas check-in</option>
                  </select>
                </div>
              </div>
              
              {filteredReservations.length === 0 ? (
                <div className="empty-state glassmorphism">
                  <div className="empty-icon-container">
                    <FiCalendar />
                  </div>
                  <h3>No tienes reservas {reservationFilter !== 'all' ? getStatusText(reservationFilter).toLowerCase() : ''}</h3>
                  <p>¿Listo para planificar tu próxima aventura?</p>
                  <button
                    className="btn btn-primary decorative-btn"
                    onClick={() => setActiveTab('hotels')}
                  >
                    Explorar Hoteles
                  </button>
                </div>
              ) : (
                <div className="reservations-grid">
                  {filteredReservations.map(reservation => {
                    const daysToCheckIn = daysUntilCheckIn(reservation.checkIn);
                    
                    return (
                      <div key={reservation._id} className="reservation-card glassmorphism">
                        <div className="reservation-badge">
                          <span className={`status-badge ${getStatusClass(reservation.status)}`}>
                            {getStatusIcon(reservation.status)}
                            {getStatusText(reservation.status)}
                          </span>
                          {reservation.status === 'confirmed' && daysToCheckIn > 0 && (
                            <span className="countdown-badge">
                              <FiClock />
                              {daysToCheckIn} día{daysToCheckIn !== 1 ? 's' : ''} para el check-in
                            </span>
                          )}
                        </div>

                        <div className="reservation-content">
                          <div className="reservation-header">
                            <div className="hotel-info">
                              <h3>{reservation.hotel?.name}</h3>
                              <div className="hotel-location">
                                <FiMapPin />
                                <span>{reservation.hotel?.location?.city}, {reservation.hotel?.location?.country}</span>
                              </div>
                            </div>
                            <div className="reservation-actions">
                              {reservation.status !== 'cancelled' && (
                                <button 
                                  className="icon-btn danger" 
                                  title="Cancelar reserva"
                                  onClick={() => handleCancelReservation(reservation._id)}
                                >
                                  <FiXCircle />
                                </button>
                              )}
                            </div>
                          </div>
                          
                          <div className="reservation-details-grid">
                            <div className="detail-item">
                              <div className="detail-icon">
                                <FiCalendar />
                              </div>
                              <div className="detail-content">
                                <span className="detail-label">Check-in</span>
                                <span className="detail-value">{formatDate(reservation.checkIn)}</span>
                              </div>
                            </div>
                            <div className="detail-item">
                              <div className="detail-icon">
                                <FiCalendar />
                              </div>
                              <div className="detail-content">
                                <span className="detail-label">Check-out</span>
                                <span className="detail-value">{formatDate(reservation.checkOut)}</span>
                              </div>
                            </div>
                            <div className="detail-item">
                              <div className="detail-icon">
                                <FiUser />
                              </div>
                              <div className="detail-content">
                                <span className="detail-label">Huéspedes</span>
                                <span className="detail-value">{reservation.guests?.adults || 1} adulto(s), {reservation.guests?.children || 0} niño(s)</span>
                              </div>
                            </div>
                            <div className="detail-item">
                              <div className="detail-icon">
                                <FiCreditCard />
                              </div>
                              <div className="detail-content">
                                <span className="detail-label">Total</span>
                                <span className="detail-value price">${reservation.totalPrice}</span>
                              </div>
                            </div>
                          </div>

                          <div className="reservation-footer">
                            <div className="reservation-meta">
                              <span className="reservation-id">ID: {reservation._id.slice(-8)}</span>
                              <span className="reservation-date">Reservado el: {formatDate(reservation.createdAt)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <div className="favorites-section">
              {/* ... (código existente para favoritos) ... */}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;