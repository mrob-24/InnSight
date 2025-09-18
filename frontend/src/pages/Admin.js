import React, { useEffect, useState } from 'react';
import reservationService from '../services/reservationService';
import { useAuth } from '../context/authContext';
import HotelForm from '../components/HotelForm';
import { hotelService } from '../services/hotelService';
import { authService } from '../services/authServices';
import {
  FiHome,
  FiCalendar,
  FiStar,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiCheck,
  FiX,
  FiChevronLeft,
  FiChevronRight,
  FiShield,
  FiAlertTriangle,
  FiUser,
  FiMail,
  FiDollarSign,
  FiClock,
  FiFilter,
  FiArrowLeft,
  FiSettings,
  FiTrendingUp,
  FiUsers
} from 'react-icons/fi';
import { Link } from 'react-router-dom';
import Users from './Users';
import '../css/Admin.css';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('hotels');
  const [hotels, setHotels] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({
    totalHotels: 0,
    totalReservations: 0,
    totalRevenue: 0,
    pendingReviews: 0,
    totalUsers: 0,
    totalAdmins: 0,
    totalRegularUsers: 0
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showHotelForm, setShowHotelForm] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  });

  const { user, logout } = useAuth();


  // Cambio de pestaña
  useEffect(() => {
    if (activeTab === 'hotels') {
      loadHotels();
    } else if (activeTab === 'reservations') {
      loadReservations();
    } else if (activeTab === 'reviews') {
      loadReviews();
    } else if (activeTab === 'users') {
      loadUsers();
    }
    loadStats();
  }, [activeTab]);

  // Cargar estadísticas
  const loadStats = async () => {
    try {
      setStats({
        totalHotels: hotels.length,
        totalReservations: reservations.length,
        totalRevenue: reservations.reduce((sum, r) => sum + (r.totalPrice || 0), 0),
        totalUsers: users.length,
        totalAdmins: users.filter(u => u.role === 'admin').length,
        totalRegularUsers: users.filter(u => u.role === 'user').length,
        pendingReviews: reviews.length
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  // Cargar hoteles
  const loadHotels = async () => {
    setLoading(true);
    try {
      const response = await hotelService.getHotels();
      const hotelsData = response.data.hotels || response.data;
      setHotels(hotelsData);
    } catch (error) {
      console.error('Error loading hotels:', error);
      setMessage('Error al cargar hoteles');
    } finally {
      setLoading(false);
    }
  };

  // Cargar reservas
  const loadReservations = async () => {
    setLoading(true);
    try {
      const res = await reservationService.getAllReservations();
      setReservations(res.data || []);
    } catch (err) {
      console.error('Error loading reservations:', err);
      setMessage('Error cargando reservas: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  // Cargar reviews
  const loadReviews = async (page = 1) => {
    setLoading(true);
    try {
      const response = await hotelService.getAllReviews({ page, limit: 10 });
      setReviews(response.data.reviews || []);
      setPagination({
        page: response.data.currentPage || 1,
        totalPages: response.data.totalPages || 1,
        total: response.data.total || 0
      });
    } catch (error) {
      console.error('Error loading reviews:', error);
      setMessage('Error al cargar reseñas');
    } finally {
      setLoading(false);
    }
  };

  // Cargar usuarios
  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await authService.getUsers();
      setUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
      setMessage('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  // Eliminar hotel
  const handleDeleteHotel = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este hotel?')) {
      try {
        await hotelService.deleteHotel(id);
        setMessage('Hotel eliminado exitosamente');
        loadHotels();
      } catch (error) {
        console.error('Error deleting hotel:', error);
        setMessage('Error al eliminar hotel');
      }
    }
  };

  // Eliminar review
  const handleDeleteReview = async (hotelId, reviewId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta reseña?')) {
      return;
    }

    try {
      await hotelService.deleteReview(hotelId, reviewId);
      setMessage('Reseña eliminada exitosamente');
      loadReviews(pagination.page);
    } catch (error) {
      console.error('Error deleting review:', error);
      setMessage('Error al eliminar reseña');
    }
  };

  // Guardar hotel (crear o actualizar)
  const handleSaveHotel = async (hotelData) => {
    try {
      let response;

      if (editingHotel) {
        response = await hotelService.updateHotel(editingHotel._id, hotelData);
        setMessage('Hotel actualizado exitosamente');
      } else {
        response = await hotelService.createHotel(hotelData);
        setMessage('Hotel creado exitosamente');
      }

      setShowHotelForm(false);
      setEditingHotel(null);
      loadHotels();
    } catch (error) {
      console.error('Error saving hotel:', error);
      const errorMessage = error.response?.data?.error ||
                           error.message ||
                           'Error al guardar el hotel';
      setMessage(errorMessage);
    }
  };

  // Editar hotel
  const handleEditHotel = (hotel) => {
    setEditingHotel(hotel);
    setShowHotelForm(true);
  };

  // Cancelar edición
  const handleCancelEdit = () => {
    setShowHotelForm(false);
    setEditingHotel(null);
  };

  // Confirmar reservación
  const handleConfirm = async (reservationId) => {
    if (!window.confirm('Confirmar esta reservación?')) return;
    try {
      await reservationService.confirmReservation(reservationId);
      await loadReservations();
    } catch (err) {
      console.error('Error confirming reservation:', err);
      setMessage('Error al confirmar la reservación: ' + (err.response?.data?.error || err.message));
    }
  };

  // Cancelar reservación
  const handleCancel = async (reservationId) => {
    if (!window.confirm('Eliminar (cancelar) esta reservación?')) return;
    try {
      await reservationService.cancelReservation(reservationId);
      await loadReservations();
    } catch (err) {
      console.error('Error cancelling reservation:', err);
      setMessage('Error al cancelar la reservación: ' + (err.response?.data?.error || err.message));
    }
  };

  // Verificar permisos de admin
  if (user?.role !== 'admin') {
    return (
      <div className="admin-access-denied">
        <div className="container">
          <div className="error-state glassmorphism">
            <FiShield className="error-icon" />
            <h1>Acceso Denegado</h1>
            <p>No tienes permisos de administrador para acceder a esta página.</p>
            <Link to="/dashboard" className="btn btn-primary">
              <FiArrowLeft />
              Volver al Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="container">
          <div className="header-content">
            <div className="user-welcome">
              <div className="user-avatar">
                <div className="user-avatar-fallback">
                  <FiSettings />
                </div>
                <div className="user-status-indicator"></div>
              </div>
              <div className="user-info">
                <h1>Panel de Administración</h1>
                <p>Bienvenido, {user?.name}</p>
              </div>
            </div>
            <div className="header-actions">
              <Link to="/dashboard" className="btn btn-outline">
                <FiArrowLeft />
                Volver al Home
              </Link>
              <button onClick={logout} className="btn btn-secondary">
                <FiX />
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Overview */}
      <section className="stats-overview">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <FiHome />
              </div>
              <div className="stat-content">
                <h3>{stats.totalHotels}</h3>
                <p>Hoteles Totales</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FiCalendar />
              </div>
              <div className="stat-content">
                <h3>{stats.totalReservations}</h3>
                <p>Reservas Activas</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FiDollarSign />
              </div>
              <div className="stat-content">
                <h3>${stats.totalRevenue}</h3>
                <p>Ingresos Totales</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FiUsers />
              </div>
              <div className="stat-content">
                <h3>{stats.totalUsers}</h3>
                <p>Usuarios Totales</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {message && (
          <div className={`message ${message.includes('exitosamente') ? 'success' : 'error'}`}>
            {message.includes('exitosamente') ? <FiCheck /> : <FiX />}
            <span>{message}</span>
            <button onClick={() => setMessage('')} className="message-close">
              <FiX />
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="dashboard-tabs">
          <div className="container">
            <div className="tabs-container glassmorphism">
              <button
                className={`tab-button ${activeTab === 'hotels' ? 'active' : ''}`}
                onClick={() => setActiveTab('hotels')}
              >
                <FiHome />
                Hoteles
              </button>
              <button
                className={`tab-button ${activeTab === 'reservations' ? 'active' : ''}`}
                onClick={() => setActiveTab('reservations')}
              >
                <FiCalendar />
                Reservas
              </button>
              <button
                className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                <FiStar />
                Reseñas
              </button>
              <button
                className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
                onClick={() => setActiveTab('users')}
              >
                <FiUsers />
                Usuarios
              </button>
            </div>
          </div>
        </nav>

        <main className="dashboard-content">
          {loading ? (
            <div className="loading-state glassmorphism">
              <div className="loading-spinner large"></div>
              <p>Cargando datos...</p>
            </div>
          ) : showHotelForm ? (
            <div className="admin-section glassmorphism">
              <HotelForm
                hotel={editingHotel}
                onSave={handleSaveHotel}
                onCancel={handleCancelEdit}
                isEditing={!!editingHotel}
              />
            </div>
          ) : activeTab === 'hotels' ? (
            <div className="admin-section">
              <div className="section-header">
                <h2>Gestión de Hoteles</h2>
                <button
                  className="btn btn-primary decorative-btn"
                  onClick={() => setShowHotelForm(true)}
                >
                  <FiPlus />
                  Agregar Hotel
                </button>
              </div>

              {hotels.length === 0 ? (
                <div className="empty-state glassmorphism">
                  <FiHome className="empty-icon" />
                  <h3>No hay hoteles registrados</h3>
                  <p>Comienza agregando tu primer hotel a la plataforma</p>
                </div>
              ) : (
                <div className="admin-grid">
                  {hotels.map(hotel => (
                    <div key={hotel._id} className="admin-card glassmorphism">
                      <div className="card-header">
                        <h3>{hotel.name}</h3>
                        <div className="card-actions">
                          <button
                            className="btn-icon edit"
                            onClick={() => handleEditHotel(hotel)}
                            title="Editar hotel"
                          >
                            <FiEdit />
                          </button>
                          <button
                            className="btn-icon delete"
                            onClick={() => handleDeleteHotel(hotel._id)}
                            title="Eliminar hotel"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                      <div className="card-content">
                        <div className="card-info">
                          <div className="info-item">
                            <FiHome />
                            <span>{hotel.location?.city}, {hotel.location?.country}</span>
                          </div>
                          <div className="info-item">
                            <FiStar />
                            <span>{hotel.rating?.toFixed(1) || 'Sin calificación'}</span>
                          </div>
                          <div className="info-item">
                            <FiDollarSign />
                            <span>${hotel.pricePerNight || '0'} / noche</span>
                          </div>
                        </div>
                        <p className="card-description">
                          {hotel.description?.substring(0, 120)}...
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'reservations' ? (
            <div className="admin-section">
              <div className="section-header">
                <h2>Gestión de Reservas</h2>
                <div className="section-stats">
                  <span>{reservations.length} reservas totales</span>
                </div>
              </div>

              {reservations.length === 0 ? (
                <div className="empty-state glassmorphism">
                  <FiCalendar className="empty-icon" />
                  <h3>No hay reservas</h3>
                  <p>Las reservas aparecerán aquí cuando los usuarios hagan reservaciones</p>
                </div>
              ) : (
                <div className="admin-grid">
                  {reservations.map(r => (
                    <div key={r._id} className="admin-card glassmorphism reservation-card">
                      <div className="card-header">
                        <h3>{r.hotel?.name}</h3>
                        <div className={`status-badge ${r.status}`}>
                          {r.status === 'confirmed' && <FiCheck />}
                          {r.status === 'pending' && <FiClock />}
                          {r.status === 'cancelled' && <FiX />}
                          <span>
                            {r.status === 'confirmed' ? 'Confirmada' :
                             r.status === 'pending' ? 'Pendiente' : 'Cancelada'}
                          </span>
                        </div>
                      </div>
                      <div className="card-content">
                        <div className="reservation-details">
                          <div className="detail-item">
                            <FiUser />
                            <div>
                              <span className="detail-label">Cliente</span>
                              <span className="detail-value">{r.user?.name}</span>
                            </div>
                          </div>
                          <div className="detail-item">
                            <FiMail />
                            <div>
                              <span className="detail-label">Email</span>
                              <span className="detail-value">{r.user?.email}</span>
                            </div>
                          </div>
                          <div className="detail-item">
                            <FiCalendar />
                            <div>
                              <span className="detail-label">Check-in/out</span>
                              <span className="detail-value">
                                {new Date(r.checkIn).toLocaleDateString()} - {new Date(r.checkOut).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div className="detail-item">
                            <FiHome />
                            <div>
                              <span className="detail-label">Tipo de Habitación</span>
                              <span className="detail-value">{r.roomType}</span>
                            </div>
                          </div>
                          <div className="detail-item">
                            <FiDollarSign />
                            <div>
                              <span className="detail-label">Total</span>
                              <span className="detail-value price">${r.totalPrice}</span>
                            </div>
                          </div>
                        </div>

                        <div className="card-actions">
                          {r.status === 'pending' && (
                            <button
                              className="btn btn-primary"
                              onClick={() => handleConfirm(r._id)}
                            >
                              <FiCheck />
                              Confirmar
                            </button>
                          )}
                          {r.status === 'confirmed' && (
                            <button
                              className="btn btn-outline delete"
                              onClick={() => handleCancel(r._id)}
                            >
                              <FiX />
                              Cancelar
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : activeTab === 'reviews' ? (
            <div className="admin-section">
              <div className="section-header">
                <h2>Moderación de Reseñas</h2>
                <div className="section-stats">
                  <span>{pagination.total} reseñas totales</span>
                </div>
              </div>

              {reviews.length === 0 ? (
                <div className="empty-state glassmorphism">
                  <FiStar className="empty-icon" />
                  <h3>No hay reseñas para moderar</h3>
                  <p>Las reseñas aparecerán aquí cuando los usuarios dejen comentarios</p>
                </div>
              ) : (
                <>
                  <div className="admin-grid">
                    {reviews.map((review) => (
                      <div key={review._id} className="admin-card glassmorphism review-card">
                        <div className="card-header">
                          <div className="review-meta">
                            <h3>{review.hotel?.name}</h3>
                            <div className="rating-stars">
                              {'⭐'.repeat(review.rating)}
                              <span className="rating-text">({review.rating}/5)</span>
                            </div>
                          </div>
                          <button
                            className="btn-icon delete"
                            onClick={() => handleDeleteReview(review.hotel?._id, review._id)}
                            title="Eliminar reseña"
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                        <div className="card-content">
                          <div className="review-info">
                            <div className="detail-item">
                              <FiUser />
                              <span>{review.user?.name}</span>
                            </div>
                            <div className="detail-item">
                              <FiMail />
                              <span>{review.user?.email}</span>
                            </div>
                            <div className="detail-item">
                              <FiClock />
                              <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="review-comment">
                            <p>{review.comment}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {pagination.totalPages > 1 && (
                    <div className="pagination glassmorphism">
                      <button
                        className="nav-button"
                        disabled={pagination.page === 1}
                        onClick={() => loadReviews(pagination.page - 1)}
                      >
                        <FiChevronLeft />
                        Anterior
                      </button>
                      <div className="page-numbers">
                        <span>Página {pagination.page} de {pagination.totalPages}</span>
                      </div>
                      <button
                        className="nav-button"
                        disabled={pagination.page === pagination.totalPages}
                        onClick={() => loadReviews(pagination.page + 1)}
                      >
                        Siguiente
                        <FiChevronRight />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : activeTab === 'users' ? (
            <div className="admin-section">
              <div className="section-header">
                <h2>Gestión de Usuarios</h2>
                <div className="section-stats">
                  <span>Administrar usuarios del sistema</span>
                </div>
              </div>

              <div className="empty-state glassmorphism">
                <FiUsers className="empty-icon" />
                <h3>Gestión de Usuarios</h3>
                <p>Accede a la página dedicada de usuarios para gestionar cuentas de usuario.</p>
                <Link to="/users" className="btn btn-primary">
                  <FiUsers />
                  Ir a Gestión de Usuarios
                </Link>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
};

export default Admin;
