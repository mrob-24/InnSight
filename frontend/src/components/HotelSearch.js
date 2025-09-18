import React, { useState } from 'react';

// Componente de búsqueda y filtrado de hoteles
const HotelSearch = ({ onSearch }) => {
  const [filters, setFilters] = useState({
    city: '',
    minPrice: '',
    maxPrice: ''
  });

// Manejar cambios en los campos de búsqueda
const handleChange = (e) => {
  setFilters({
    ...filters,
    [e.target.name]: e.target.value
  });
};

// Manejar envío del formulario de búsqueda
const handleSubmit = (e) => {
  e.preventDefault();
  onSearch(filters);
};

// Manejar limpieza de filtros
const handleClear = () => {
  setFilters({
    city: '',
    minPrice: '',
    maxPrice: ''
  });
  onSearch({});
};

 return (
    <div className="hotel-search">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-fields">
          <div className="form-group">
            <label>Ciudad:</label>
            <input
              type="text"
              name="city"
              value={filters.city}
              onChange={handleChange}
              placeholder="Ej: Ciudad de México"
            />
          </div>
          <div className="form-group">
            <label>Precio Mínimo:</label>
            <input
              type="number"
              name="minPrice"
              value={filters.minPrice}
              onChange={handleChange}
              placeholder="Mínimo"
            />
          </div>
          <div className="form-group">
            <label>Precio Máximo:</label>
            <input
              type="number"
              name="maxPrice"
              value={filters.maxPrice}
              onChange={handleChange}
              placeholder="Máximo"
            />
          </div>
        </div>
        <div className="search-buttons">
          <button type="submit" className="search-btn">
            Buscar
          </button>
          <button type="button" onClick={handleClear} className="clear-btn">
            Limpiar
          </button>
        </div>
      </form>
    </div>
  );
};

export default HotelSearch;