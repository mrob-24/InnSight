import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';

// Componente de ruta privada que verifica autenticación y roles
const PrivateRoute = ({ children, adminOnly = false }) => {
  const { user, loading, refreshUser } = useAuth();
  const [verifying, setVerifying] = useState(false);
  const location = useLocation();

  console.log('PrivateRoute: Checking auth, loading:', loading, 'user:', user, 'verifying:', verifying, 'pathname:', location.pathname);

  useEffect(() => {
    const verifyUser = async () => {
      if (!user && localStorage.getItem('token') && !loading && !verifying) {
        console.log('PrivateRoute: No user but token exists, refreshing user...');
        setVerifying(true);
        try {
          await refreshUser();
          console.log('PrivateRoute: User refresh completed');
        } catch (error) {
          console.log('PrivateRoute: User refresh failed');
        } finally {
          setVerifying(false);
        }
      }
    };

    verifyUser();
  }, [user, loading, verifying, refreshUser, location.pathname]);

  // Mostrar loading mientras se verifica la autenticación
  if (loading || verifying) {
    console.log('PrivateRoute: Still loading or verifying, showing loading screen');
    return <div className="loading">Cargando...</div>;
  }

  if (!user) {
    // If navigating to dashboard and there's a token, don't redirect immediately
    if (location.pathname === '/dashboard' && localStorage.getItem('token')) {
      console.log('PrivateRoute: Navigating to dashboard with token, waiting for refresh');
      return <div className="loading">Verificando autenticación...</div>;
    }
    console.log('PrivateRoute: No user found, redirecting to /login');
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'admin') {
    console.log('PrivateRoute: User not admin, showing access denied');
    return (
      <div className="access-denied">
        <h2>Acceso Denegado</h2>
        <p>No tienes permisos de administrador.</p>
      </div>
    );
  }

  console.log('PrivateRoute: User authenticated, rendering children');
  return children;
};

export default PrivateRoute;