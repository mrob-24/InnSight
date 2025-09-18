import React, { useState, useEffect } from 'react';
import { hotelService } from '../services/hotelService';
import { useAuth } from '../context/authContext';
import {
  FiStar,
  FiEdit3,
  FiTrash2,
  FiUser,
  FiCalendar
} from 'react-icons/fi';
import '../css/HotelReviews.css';

const HotelReviews = ({ hotelId }) => {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    loadReviews();
  }, [hotelId]);

  // Cargar reviews del hotel
  const loadReviews = async () => {
    try {
      const response = await hotelService.getHotelReviews(hotelId);
      setReviews(response.data.reviews || []);
    } catch (error) {
      console.error('Error loading reviews:', error);
    }
  };

  // Manejar envío de nueva review
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setMessage('Debes iniciar sesión para dejar una reseña');
      return;
    }

    if (rating === 0) {
      setMessage('Por favor selecciona una calificación');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      await hotelService.addReview(hotelId, { rating, comment });
      setRating(0);
      setComment('');
      loadReviews();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error al agregar reseña');
    } finally {
      setLoading(false);
    }
  };

  // Manejar eliminación de review
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta reseña?')) {
      return;
    }

    try {
      await hotelService.deleteReview(hotelId, reviewId);
      setMessage('✅ Reseña eliminada exitosamente');
      loadReviews();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error al eliminar reseña');
    }
  };

  // Verificar si el usuario ya review este hotel
  const userAlreadyReviewed = reviews.find(
    review => review.user?._id === user?._id
  );

  // Calcular rating promedio
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  return (
    <div className="hotel-reviews">
      <div className="reviews-header">
        <h3 className="section-title">Reseñas y Calificaciones</h3>
        
        {reviews.length > 0 && (
          <div className="rating-summary">
            <div className="average-rating">
              <span className="rating-number">{averageRating}</span>
              <div className="stars">
                {[...Array(5)].map((_, i) => (
                  <FiStar 
                    key={i} 
                    className={i < Math.round(averageRating) ? 'star filled' : 'star'} 
                  />
                ))}
              </div>
              <span className="total-reviews">{reviews.length} reseñas</span>
            </div>
          </div>
        )}
      </div>
      
      {/* Formulario para agregar review */}
      {user && !userAlreadyReviewed && (
        <div className="add-review-card">
          <h4>Comparte tu experiencia</h4>
          <form onSubmit={handleSubmitReview} className="review-form">
            <div className="form-group">
              <label>Tu calificación:</label>
              <div className="star-rating">
                {[...Array(5)].map((_, index) => {
                  const ratingValue = index + 1;
                  return (
                    <label key={index}>
                      <input
                        type="radio"
                        name="rating"
                        value={ratingValue}
                        onClick={() => setRating(ratingValue)}
                      />
                      <FiStar
                        className={
                          ratingValue <= (hoverRating || rating)
                            ? "star filled"
                            : "star"
                        }
                        onMouseEnter={() => setHoverRating(ratingValue)}
                        onMouseLeave={() => setHoverRating(0)}
                      />
                    </label>
                  );
                })}
                <span className="rating-text">
                  {rating === 0 ? 'Selecciona una calificación' : 
                   rating === 1 ? 'Muy malo' :
                   rating === 2 ? 'Malo' :
                   rating === 3 ? 'Regular' :
                   rating === 4 ? 'Bueno' : 'Excelente'}
                </span>
              </div>
            </div>
            
            <div className="form-group">
              <label>Tu comentario:</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Comparte detalles de tu experiencia en este alojamiento..."
                rows="4"
                className="form-input"
                required
              />
            </div>
            
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="loading-spinner small white"></div>
                  Enviando reseña...
                </>
              ) : (
                <>
                  <FiEdit3 />
                  Publicar reseña
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {user && userAlreadyReviewed && (
        <div className="info-card">
          <div className="info-content">
            <FiStar className="info-icon" />
            <p>Ya has dejado una reseña para este hotel.</p>
          </div>
        </div>
      )}

      {message && (
        <div className={`message-alert ${message.includes('✅') ? 'success' : 'error'}`}>
          {message}
        </div>
      )}

      {/* Lista de reviews */}
      <div className="reviews-list">
        <h4>Reseñas de huéspedes ({reviews.length})</h4>
        
        {reviews.length === 0 ? (
          <div className="empty-state">
            <FiStar className="empty-icon" />
            <p>No hay reseñas todavía. ¡Sé el primero en opinar!</p>
          </div>
        ) : (
          <div className="reviews-grid">
            {reviews.map((review) => (
              <div key={review._id} className="review-card">
                <div className="review-header">
                  <div className="user-info">
                    <div className="user-avatar">
                      {review.user?.avatar ? (
                        <img src={review.user.avatar} alt={review.user.name} />
                      ) : (
                        <FiUser />
                      )}
                    </div>
                    <div className="user-details">
                      <strong>{review.user?.name || 'Usuario anónimo'}</strong>
                      <span className="review-date">
                        <FiCalendar />
                        {new Date(review.createdAt).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>
                  
                  <div className="review-rating">
                    <div className="stars">
                      {[...Array(5)].map((_, i) => (
                        <FiStar 
                          key={i} 
                          className={i < review.rating ? 'star filled' : 'star'} 
                        />
                      ))}
                    </div>
                  </div>
                </div>
                
                <p className="review-comment">{review.comment}</p>
                
                {(user?._id === review.user?._id || user?.role === 'admin') && (
                  <div className="review-actions">
                    <button
                      className="icon-button danger"
                      onClick={() => handleDeleteReview(review._id)}
                      title="Eliminar reseña"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HotelReviews;