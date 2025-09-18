import React, { useState } from 'react';
import { reservationService } from '../services/reservationService';

const CancelReservation = ({ reservation, onCancel, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCancel = async () => {
    setLoading(true);
    setError('');
    
    try {
      await reservationService.cancelReservation(reservation._id);
      onCancel();
      onClose();
    } catch (error) {
      setError(error.error || 'Error al cancelar la reserva');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cancel-reservation-modal">
      <h3>Cancelar Reserva</h3>
      <p>¿Estás seguro de que deseas cancelar tu reserva en <strong>{reservation.hotel.name}</strong>?</p>
      
      <div className="reservation-details">
        <p>Check-in: {new Date(reservation.checkIn).toLocaleDateString()}</p>
        <p>Check-out: {new Date(reservation.checkOut).toLocaleDateString()}</p>
        <p>Total: ${reservation.totalPrice}</p>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      
      <div className="modal-actions">
        <button 
          onClick={onClose} 
          disabled={loading}
          className="btn-secondary"
        >
          Mantener Reserva
        </button>
        <button 
          onClick={handleCancel} 
          disabled={loading}
          className="btn-danger"
        >
          {loading ? 'Cancelando...' : 'Sí, Cancelar Reserva'}
        </button>
      </div>
    </div>
  );
};

export default CancelReservation;