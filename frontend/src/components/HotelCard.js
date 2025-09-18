import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiHeart,
  FiStar,
  FiMapPin,
  FiArrowRight
} from 'react-icons/fi';

const HotelCard = ({ hotel }) => {
  const navigate = useNavigate();

  const viewHotelDetails = () => {
    navigate(`/hotel/${hotel._id}`);
  };

  const handleCardClick = () => {
    viewHotelDetails();
  };

  return (
    <div className="hotel-card" onClick={handleCardClick}>
      <div className="hotel-image">
        <div className="image-fallback">
          <FiHome />
        </div>
      </div>
      <div className="hotel-info">
        <div className="hotel-header">
          <h3>{hotel.name}</h3>
          <div className="hotel-rating">
            <FiStar />
            <span>{hotel.rating || '4.8'}</span>
          </div>
        </div>
        <div className="hotel-location">
          <FiMapPin />
          <span>{hotel.location?.city}, {hotel.location?.country}</span>
        </div>
        <p className="hotel-description">
          {hotel.description?.substring(0, 100)}...
        </p>
        <div className="hotel-features">
          {hotel.amenities?.slice(0, 3).map((amenity, index) => (
            <span key={index} className="feature-tag">{amenity}</span>
          ))}
          {hotel.amenities?.length > 3 && (
            <span className="feature-tag">+{hotel.amenities.length - 3} más</span>
          )}
        </div>
        <div className="hotel-footer">
          <div className="hotel-price">
            <span className="price-amount">${hotel.pricePerNight || '120'}</span>
            <span className="price-unit">/noche</span>
          </div>
          <button
            className="btn btn-primary"
            onClick={viewHotelDetails}
          >
            Ver Detalles
            <FiArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
};

export default HotelCard;