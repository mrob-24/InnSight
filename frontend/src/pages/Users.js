import React, { useEffect, useState } from 'react';
import { authService } from '../services/authServices';
import { useAuth } from '../context/authContext';
import {
  FiUser,
  FiMail,
  FiEdit,
  FiTrash2,
  FiCheck,
  FiX,
  FiShield,
  FiUsers,
  FiChevronLeft,
  FiChevronRight,
  FiAlertTriangle,
  FiSave,
  FiSettings,
  FiArrowLeft,
  FiPlus,
  FiHome,
  FiCalendar,
  FiStar,
  FiDollarSign
} from 'react-icons/fi';
import { Link } from 'react-router-dom';
import '../css/Admin.css';

// Componente decorativo de partículas para el fondo
const BackgroundParticles = () => {
  return (
    <div className="background-particles">
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="particle"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${15 + Math.random() * 10}s`
          }}
        />
      ))}
    </div>
  );
};

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', email: '', role: '' });
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0
  });

  const { user, logout } = useAuth();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const response = await authService.getUsers();
      setUsers(response.data);
      setPagination({
        page: 1,
        totalPages: 1,
        total: response.data.length
      });
    } catch (error) {
      console.error('Error loading users:', error);
      setMessage('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user._id);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role
    });
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setEditForm({ name: '', email: '', role: '' });
  };

  const handleSaveEdit = async () => {
    try {
      setLoading(true);
      await authService.updateUser(editingUser, editForm);
      setMessage('Usuario actualizado exitosamente');
      setEditingUser(null);
      setEditForm({ name: '', email: '', role: '' });
      loadUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      setMessage(error.response?.data?.error || 'Error al actualizar usuario');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId, userName) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar al usuario "${userName}"?`)) {
      try {
        setLoading(true);
        await authService.deleteUser(userId);
        setMessage('Usuario eliminado exitosamente');
        loadUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        setMessage(error.response?.data?.error || 'Error al eliminar usuario');
      } finally {
        setLoading(false);
      }
    }
  };

  const getRoleBadge = (role) => {
    return role === 'admin' ? (
      <span className="role-badge admin">
        <FiShield />
        Admin
      </span>
    ) : (
      <span className="role-badge user">
        <FiUser />
        Usuario
      </span>
    );
  };

  if (user?.role !== 'admin') {
    return (
      <div className="admin-access-denied">
        <BackgroundParticles />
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
      <BackgroundParticles />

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
                <h1>Gestión de Usuarios</h1>
                <p>Bienvenido, {user?.name}</p>
              </div>
            </div>
            <div className="header-actions">
              <Link to="/admin" className="btn btn-outline">
                <FiArrowLeft />
                Volver al Panel Admin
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
                <FiUsers />
              </div>
              <div className="stat-content">
                <h3>{users.length}</h3>
                <p>Total Usuarios</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FiShield />
              </div>
              <div className="stat-content">
                <h3>{users.filter(u => u.role === 'admin').length}</h3>
                <p>Administradores</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FiUser />
              </div>
              <div className="stat-content">
                <h3>{users.filter(u => u.role === 'user').length}</h3>
                <p>Usuarios Regulares</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">
                <FiHome />
              </div>
              <div className="stat-content">
                <h3>{users.filter(u => new Date(u.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length}</h3>
                <p>Nuevos (30 días)</p>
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

        <main className="dashboard-content">
          {loading ? (
            <div className="loading-state glassmorphism">
              <div className="loading-spinner large"></div>
              <p>Cargando usuarios...</p>
            </div>
          ) : (
            <div className="admin-section">
              <div className="section-header">
                <h2>Lista de Usuarios</h2>
                <button onClick={loadUsers} className="btn btn-primary decorative-btn" disabled={loading}>
                  <FiUsers />
                  Actualizar Lista
                </button>
              </div>

              {users.length === 0 ? (
                <div className="empty-state glassmorphism">
                  <FiUsers className="empty-icon" />
                  <h3>No hay usuarios registrados</h3>
                  <p>Los usuarios aparecerán aquí cuando se registren en la plataforma</p>
                </div>
              ) : (
                <div className="admin-grid">
                  {users.map((userItem) => (
                    <div key={userItem._id} className="admin-card glassmorphism user-card">
                      <div className="card-header">
                        <div className="user-info-header">
                          <div className="user-avatar-small">
                            <FiUser />
                          </div>
                          <div className="user-details">
                            <h3>{userItem.name}</h3>
                            {getRoleBadge(userItem.role)}
                          </div>
                        </div>
                        <div className="card-actions">
                          <button
                            className="btn-icon edit"
                            onClick={() => handleEdit(userItem)}
                            title="Editar usuario"
                            disabled={loading}
                          >
                            <FiEdit />
                          </button>
                          <button
                            className="btn-icon delete"
                            onClick={() => handleDelete(userItem._id, userItem.name)}
                            title="Eliminar usuario"
                            disabled={loading || userItem._id === user._id}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </div>
                      <div className="card-content">
                        {editingUser === userItem._id ? (
                          <div className="edit-form">
                            <div className="form-group">
                              <label>Nombre:</label>
                              <input
                                type="text"
                                value={editForm.name}
                                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                                className="form-input"
                              />
                            </div>
                            <div className="form-group">
                              <label>Email:</label>
                              <input
                                type="email"
                                value={editForm.email}
                                onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                                className="form-input"
                              />
                            </div>
                            <div className="form-group">
                              <label>Rol:</label>
                              <select
                                value={editForm.role}
                                onChange={(e) => setEditForm({...editForm, role: e.target.value})}
                                className="form-select"
                              >
                                <option value="user">Usuario</option>
                                <option value="admin">Admin</option>
                              </select>
                            </div>
                            <div className="form-actions">
                              <button onClick={handleSaveEdit} className="btn btn-primary" disabled={loading}>
                                <FiSave />
                                Guardar
                              </button>
                              <button onClick={handleCancelEdit} className="btn btn-outline">
                                <FiX />
                                Cancelar
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="user-details">
                            <div className="detail-item">
                              <FiMail />
                              <div>
                                <span className="detail-label">Email</span>
                                <span className="detail-value">{userItem.email}</span>
                              </div>
                            </div>
                            <div className="detail-item">
                              <FiCalendar />
                              <div>
                                <span className="detail-label">Fecha de Registro</span>
                                <span className="detail-value">
                                  {new Date(userItem.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="detail-item">
                              <FiShield />
                              <div>
                                <span className="detail-label">Rol</span>
                                <span className="detail-value">{userItem.role}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {pagination.totalPages > 1 && (
                <div className="pagination glassmorphism">
                  <button
                    className="nav-button"
                    disabled={pagination.page === 1}
                    onClick={() => {/* Implement pagination */}}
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
                    onClick={() => {/* Implement pagination */}}
                  >
                    Siguiente
                    <FiChevronRight />
                  </button>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Users;
