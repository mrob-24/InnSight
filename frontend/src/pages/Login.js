import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext.js';
import {
  FiMail,
  FiLock,
  FiUser,
  FiCheck,
  FiX,
  FiHome,
  FiArrowRight,
  FiCompass,
  FiStar,
  FiHeart,
  FiEye,
  FiEyeOff,
  FiAlertCircle,
  FiArrowLeft
} from 'react-icons/fi';
import '../css/Auth.css';

// Componente de partículas para el fondo
const ParticlesBackground = () => {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = window.innerWidth;
    const height = canvas.height = window.innerHeight;

    // Crear partículas
    const createParticles = () => {
      particlesRef.current = [];
      const particleCount = Math.min(60, Math.floor(width / 25));
      
      for (let i = 0; i < particleCount; i++) {
        particlesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 3 + 1,
          speedX: Math.random() * 0.5 - 0.25,
          speedY: Math.random() * 0.5 - 0.25,
          color: `hsla(${Math.random() * 60 + 180}, 70%, 60%, ${Math.random() * 0.3 + 0.2})`
        });
      }
    };

    // Animar partículas
    const animateParticles = () => {
      ctx.clearRect(0, 0, width, height);
      
      // Actualizar y dibujar partículas
      particlesRef.current.forEach(particle => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        
        // Rebotar en los bordes
        if (particle.x < 0 || particle.x > width) particle.speedX *= -1;
        if (particle.y < 0 || particle.y > height) particle.speedY *= -1;
        
        // Dibujar partícula
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.fill();
        
        // Dibujar estela
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x - particle.speedX * 10, particle.y - particle.speedY * 10);
        ctx.strokeStyle = particle.color;
        ctx.lineWidth = particle.size / 2;
        ctx.stroke();
      });
      
      // Dibujar conexiones entre partículas
      ctx.strokeStyle = 'rgba(139, 170, 173, 0.1)';
      ctx.lineWidth = 0.5;
      
      for (let i = 0; i < particlesRef.current.length; i++) {
        for (let j = i + 1; j < particlesRef.current.length; j++) {
          const dx = particlesRef.current[i].x - particlesRef.current[j].x;
          const dy = particlesRef.current[i].y - particlesRef.current[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 100) {
            ctx.beginPath();
            ctx.moveTo(particlesRef.current[i].x, particlesRef.current[i].y);
            ctx.lineTo(particlesRef.current[j].x, particlesRef.current[j].y);
            ctx.stroke();
          }
        }
      }
      
      animationFrameRef.current = requestAnimationFrame(animateParticles);
    };

    createParticles();
    animateParticles();

    // Responsive: recrear partículas al cambiar tamaño de ventana
    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      createParticles();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="particles-canvas" />;
};

// Componente de iconos flotantes
const FloatingIcons = () => {
  const icons = [FiCompass, FiStar, FiHeart, FiHome];
  const [positions] = useState(() => 
    icons.map(() => ({
      top: Math.random() * 80 + 10,
      left: Math.random() * 80 + 10,
      animationDelay: Math.random() * 5 + 's'
    }))
  );

  return (
    <div className="floating-icons">
      {icons.map((Icon, index) => (
        <div
          key={index}
          className="floating-icon"
          style={{
            top: `${positions[index].top}%`,
            left: `${positions[index].left}%`,
            animationDelay: positions[index].animationDelay
          }}
        >
          <Icon />
        </div>
      ))}
    </div>
  );
};

const Login = () => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);
  const [buttonState, setButtonState] = useState('default'); // 'default', 'success', 'error'
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef(null);

  // Navigate to dashboard when login is successful
  useEffect(() => {
    if (buttonState === 'success') {
      console.log('Login: Login successful, navigating to dashboard');
      navigate('/dashboard');
    }
  }, [buttonState, navigate]);

  const validateForm = () => {
    const newErrors = {};
    
    // Validar email
    if (!credentials.email) {
      newErrors.email = 'El correo electrónico es requerido';
    } else if (!/\S+@\S+\.\S+/.test(credentials.email)) {
      newErrors.email = 'El formato del correo no es válido';
    }
    
    // Validar contraseña
    if (!credentials.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (credentials.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials({
      ...credentials,
      [name]: value
    });
    
    // Limpiar error del campo cuando el usuario empiece a escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    
    setLoading(true);
    setMessage('');
    setButtonState('default');

    try {
      const result = await login(credentials);
      if (result.success) {
        setButtonState('success');
        // Navigation will happen in useEffect when user is set
      } else {
        setMessage(result.error);
        setButtonState('error');
        setShake(true);
        setTimeout(() => {
          setShake(false);
          setButtonState('default');
        }, 2000);
      }
    } catch (error) {
      setMessage('Error al iniciar sesión');
      setButtonState('error');
      setShake(true);
      setTimeout(() => {
        setShake(false);
        setButtonState('default');
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  const getButtonContent = () => {
    switch (buttonState) {
      case 'success':
        return (
          <>
            <FiCheck />
            ¡Éxito! Redirigiendo...
          </>
        );
      case 'error':
        return (
          <>
            <FiX />
            Error
          </>
        );
      case 'loading':
        return (
          <>
            <div className="loading-spinner small"></div>
            Iniciando sesión...
          </>
        );
      default:
        return (
          <>
            Iniciar Sesión
            <FiArrowRight />
          </>
        );
    }
  };

  const getButtonClass = () => {
    switch (buttonState) {
      case 'success':
        return 'auth-submit success';
      case 'error':
        return 'auth-submit error';
      case 'loading':
        return 'auth-submit loading';
      default:
        return 'auth-submit';
    }
  };

  return (
    <div className="auth-page">
      <Link to="/" className="back-to-landing">
        <FiArrowLeft />
      </Link>
      
      {/* Fondo con partículas animadas */}
      <div className="auth-background">
        <ParticlesBackground />
        <FloatingIcons />
        <div className="auth-background-content">
          <div className="auth-brand">
            <div className="brand-logo">
              <FiHome />
            </div>
            <h1>InnSight</h1>
          </div>
          <div className="auth-quote">
            <h2>Bienvenido de vuelta</h2>
            <p>Tu próxima aventura te espera</p>
          </div>
          <div className="auth-features">
            <div className="feature">
              <FiCompass />
              <span>Descubre lugares únicos</span>
            </div>
            <div className="feature">
              <FiStar />
              <span>Experiencias premium</span>
            </div>
            <div className="feature">
              <FiHeart />
              <span>Reservas seguras</span>
            </div>
          </div>
        </div>
      </div>

      <div className={`auth-container ${shake ? 'shake' : ''}`} ref={formRef}>
        <div className="auth-header">
          <div className="auth-logo">
            <FiUser />
          </div>
          <h1>Iniciar Sesión</h1>
          <p>Accede a tu cuenta para gestionar tus reservas</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label" htmlFor="email">Correo electrónico</label>
            <div className={`input-group ${errors.email ? 'error' : ''}`}>
              <div className="input-icon">
                <FiMail />
              </div>
              <input
                type="email"
                id="email"
                name="email"
                value={credentials.email}
                onChange={handleChange}
                placeholder="tu@email.com"
                required
                className="form-input"
              />
              {errors.email && (
                <div className="input-error-icon">
                  <FiAlertCircle />
                </div>
              )}
            </div>
            {errors.email && <div className="error-message">{errors.email}</div>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Contraseña</label>
            <div className={`input-group ${errors.password ? 'error' : ''}`}>
              <div className="input-icon">
                <FiLock />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={credentials.password}
                onChange={handleChange}
                placeholder="Tu contraseña"
                required
                className="form-input"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
              {errors.password && (
                <div className="input-error-icon">
                  <FiAlertCircle />
                </div>
              )}
            </div>
            {errors.password && <div className="error-message">{errors.password}</div>}
          </div>

          <button
            type="submit"
            disabled={loading || buttonState === 'success'}
            className={getButtonClass()}
          >
            {getButtonContent()}
          </button>
        </form>
        
        {message && (
          <div className={`message ${message.includes('Error') ? 'error' : 'success'}`}>
            {message.includes('Error') ? <FiX /> : <FiCheck />}
            <span>{message}</span>
          </div>
        )}
        
        <div className="auth-footer">
          <p>
            ¿No tienes cuenta?
            <Link to="/register" className="auth-link">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;