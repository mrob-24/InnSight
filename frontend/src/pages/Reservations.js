import React, { useState, useEffect } from 'react';
import { reservationService } from '../services/reservationService';
import { useAuth } from '../context/authContext';

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellationReason, setCancellationReason] = useState('');
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedReservation, setSelectedReservation] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    try {
      const response = await reservationService.getReservations();
      setReservations(response.data);
    } catch (error) {
      console.error('Error loading reservations:', error);
    } finally {
      setLoading(false);
    }
  };

  const openCancelModal = (reservation) => {
    setSelectedReservation(reservation);
    setCancellationReason('');
    setShowCancelModal(true);
  };

  const closeCancelModal = () => {
    setShowCancelModal(false);
    setSelectedReservation(null);
    setCancellationReason('');
  };

  const handleCancel = async () => {
    if (!selectedReservation) return;
    
    try {
      await reservationService.cancelReservation(
        selectedReservation._id, 
        cancellationReason
      );
      
      // Eliminar la reserva de la lista localmente en lugar de recargar
      setReservations(reservations.filter(r => r._id !== selectedReservation._id));
      closeCancelModal();
      
      alert('Reserva cancelada y eliminada exitosamente');
    } catch (error) {
      console.error('Error canceling reservation:', error);
      alert(error.response?.data?.error || 'Error al cancelar la reserva');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusText = (status) => {
    const statusMap = {
      'pending': 'Pendiente',
      'confirmed': 'Confirmada',
      'cancelled': 'Cancelada',
      'completed': 'Completada'
    };
    return statusMap[status] || status;
  };

  if (loading) return <div className="loading">Cargando reservas...</div>;

  return (
    <div className="reservations-page">
      <div className="container">
        <h1>Mis Reservas</h1>
        
        {reservations.length === 0 ? (
          <p>No tienes reservas activas.</p>
        ) : (
          <div className="reservations-list">
            {reservations.map(reservation => (
              <div key={reservation._id} className="reservation-card">
                <div className="reservation-header">
                  <h3>{reservation.hotel?.name}</h3>
                  <span className={`status status-${reservation.status}`}>
                    {getStatusText(reservation.status)}
                  </span>
                </div>
                
                <div className="reservation-details">
                  <p><strong>Tipo de habitación:</strong> {reservation.roomType}</p>
                  <p><strong>Check-in:</strong> {formatDate(reservation.checkIn)}</p>
                  <p><strong>Check-out:</strong> {formatDate(reservation.checkOut)}</p>
                  <p><strong>Huéspedes:</strong> {reservation.guests.adults} adultos, {reservation.guests.children} niños</p>
                  <p><strong>Total:</strong> ${reservation.totalPrice}</p>
                  
                  {reservation.specialRequests && (
                    <p><strong>Solicitudes especiales:</strong> {reservation.specialRequests}</p>
                  )}
                </div>
                
                {(reservation.status === 'confirmed' || reservation.status === 'pending') && (
                  <button 
                    onClick={() => openCancelModal(reservation)}
                    className="cancel-btn"
                  >
                    Cancelar Reserva
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        
        {/* Modal de cancelación */}
        {showCancelModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>Cancelar Reserva</h3>
              <p>¿Estás seguro de que quieres cancelar tu reserva en <strong>{selectedReservation?.hotel?.name}</strong>?</p>
              <p className="warning-text">⚠️ Esta acción no se puede deshacer. La reserva se eliminará permanentemente.</p>
              
              <div className="form-group">
                <label htmlFor="cancellationReason">Razón de cancelación (opcional):</label>
                <textarea
                  id="cancellationReason"
                  value={cancellationReason}
                  onChange={(e) => setCancellationReason(e.target.value)}
                  placeholder="¿Por qué cancelas tu reserva?"
                  rows="3"
                />
              </div>
              
              <div className="modal-actions">
                <button onClick={closeCancelModal} className="btn-secondary">
                  Mantener Reserva
                </button>
                <button onClick={handleCancel} className="btn-danger">
                  Confirmar Cancelación
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reservations;