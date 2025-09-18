import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authServices';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    console.log('AuthContext: Checking for stored token:', token ? 'Token found' : 'No token');
    if (token) {
      verifyToken();
    } else {
      console.log('AuthContext: No token found, setting loading to false');
      setLoading(false);
    }
  }, []);

const verifyToken = async () => {
  try {
    console.log('AuthContext: Verifying token with getProfile...');
    const response = await authService.getProfile();
    console.log('AuthContext: getProfile success, user data:', response.data);
    setUser(response.data);
  } catch (error) {
    console.log('AuthContext: getProfile failed, error:', error.response?.data || error.message);
    localStorage.removeItem('token');
  } finally {
    console.log('AuthContext: Setting loading to false');
    setLoading(false);
  }
};

const login = async (credentials) => {
  try {
    console.log('AuthContext: Attempting login...');
    const response = await authService.login(credentials);
    const { user, token } = response.data;

    console.log('AuthContext: Login successful, storing token and setting user');
    localStorage.setItem('token', token);
    setUser(user);
    setLoading(false);

      
    await verifyToken();

    return { success: true };
  } catch (error) {
    console.log('AuthContext: Login failed, error:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.error || 'Error al iniciar sesión'
    };
  }
};

const register = async (userData) => {
  try {
    const response = await authService.register(userData);
    const { user, token } = response.data;

    localStorage.setItem('token', token);
    setUser(user);

    return { success: true, user };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || 'Error al registrar'
    };
  }
};

const logout = () => {
  localStorage.removeItem('token');
  setUser(null);
};

const refreshUser = async () => {
  const token = localStorage.getItem('token');
  if (token) {
    await verifyToken();
  }
};

const value = {
  user,
  login,
  register,
  logout,
  refreshUser,
  loading
};

 return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};