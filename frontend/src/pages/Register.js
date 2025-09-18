import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import {
  FiUser,
  FiMail,
  FiLock,
  FiCheck,
  FiX,
  FiArrowRight,
  FiEye,
  FiEyeOff,
  FiAlertCircle,
  FiArrowLeft
} from 'react-icons/fi';
import '../css/Register.css';

// Componente de partículas para el fondo (el mismo que en login)
const ParticlesBackground = () => {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const width = canvas.width = window.innerWidth;
    const height = canvas.height = window.innerHeight;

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

    const animateParticles = () => {
      ctx.clearRect(0, 0, width, height);
      
      particlesRef.current.forEach(particle => {
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        
        if (particle.x < 0 || particle.x > width) particle.speedX *= -1;
        if (particle.y < 0 || particle.y > height) particle.speedY *= -1;
        
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x - particle.speedX * 10, particle.y - particle.speedY * 10);
        ctx.strokeStyle = particle.color;
        ctx.lineWidth = particle.size / 2;
        ctx.stroke();
      });
      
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

// Componente de iconos flotantes (el mismo que en login)
const FloatingIcons = () => {
  const icons = [FiUser, FiMail, FiLock];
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

const Register = () => {
  const [userData, setUserData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(false);
  const [buttonState, setButtonState] = useState('default'); // 'default', 'loading', 'success', 'error'
  
  const { register } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef(null);

  const validateForm = () => {
    const newErrors = {};
    
    // Validar nombre
    if (!userData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    } else if (userData.name.trim().length < 2) {
      newErrors.name = 'El nombre debe tener al menos 2 caracteres';
    }
    
    // Validar email
    if (!userData.email) {
      newErrors.email = 'El correo electrónico es requerido';
    } else if (!/\S+@\S+\.\S+/.test(userData.email)) {
      newErrors.email = 'El formato del correo no es válido';
    }
    
    // Validar contraseña
    if (!userData.password) {
      newErrors.password = 'La contraseña es requerida';
    } else if (userData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
    }
    
    // Validar confirmación de contraseña
    if (!userData.confirmPassword) {
      newErrors.confirmPassword = 'Confirma tu contraseña';
    } else if (userData.password !== userData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData({
      ...userData,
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
    setButtonState('loading');

    try {
      const result = await register(userData);
      if (result.success) {
        setButtonState('success');
        setMessage('¡Registro exitoso! Redirigiendo al login...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setMessage(result.error || 'Error al registrar usuario');
        setButtonState('error');
        setShake(true);
        setTimeout(() => {
          setShake(false);
          setButtonState('default');
        }, 2000);
      }
    } catch (error) {
      setMessage('Error al registrar usuario');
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



  return (
    <div className="auth-page register-page">
      <Link to="/" className="back-to-landing">
        <FiArrowLeft />
      </Link>
      
      {/* Contenedor a la izquierda */}
      <div className="auth-container register-container">
        <div className="auth-header">
          <div className="auth-logo">
            <FiUser />
          </div>
          <h1>Crear Cuenta</h1>
          <p>Únete a InnSight y descubre experiencias únicas</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form" ref={formRef}>
          <div className="form-group">
            <label className="form-label">Nombre completo</label>
            <div className={`input-group ${errors.name ? 'error' : ''}`}>
              <div className="input-icon">
                <FiUser />
              </div>
              <input
                type="text"
                name="name"
                value={userData.name}
                onChange={handleChange}
                placeholder="Tu nombre completo"
                required
                className="form-input"
              />
              {errors.name && (
                <div className="input-error-icon">
                  <FiAlertCircle />
                </div>
              )}
            </div>
            {errors.name && <div className="error-message">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Correo electrónico</label>
            <div className={`input-group ${errors.email ? 'error' : ''}`}>
              <div className="input-icon">
                <FiMail />
              </div>
              <input
                type="email"
                name="email"
                value={userData.email}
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
            <label className="form-label">Contraseña</label>
            <div className={`input-group ${errors.password ? 'error' : ''}`}>
              <div className="input-icon">
                <FiLock />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={userData.password}
                onChange={handleChange}
                placeholder="Tu contraseña (mínimo 6 caracteres)"
                required
                minLength="6"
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

          <div className="form-group">
            <label className="form-label">Confirmar contraseña</label>
            <div className={`input-group ${errors.confirmPassword ? 'error' : ''}`}>
              <div className="input-icon">
                <FiLock />
              </div>
              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={userData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirma tu contraseña"
                required
                className="form-input"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
              </button>
              {errors.confirmPassword && (
                <div className="input-error-icon">
                  <FiAlertCircle />
                </div>
              )}
            </div>
            {errors.confirmPassword && <div className="error-message">{errors.confirmPassword}</div>}
          </div>

          <button
            type="submit"
            disabled={loading || buttonState === 'success'}
            className={`auth-submit ${buttonState === 'success' ? 'success' : buttonState === 'error' ? 'error' : ''}`}
          >
            {buttonState === 'loading' ? (
              <>
                <div className="loading-spinner small"></div>
                Registrando...
              </>
            ) : buttonState === 'success' ? (
              <>
                <FiCheck />
                ¡Cuenta Creada!
              </>
            ) : buttonState === 'error' ? (
              <>
                <FiX />
                Error en Registro
              </>
            ) : (
              <>
                Crear Cuenta
                <FiArrowRight />
              </>
            )}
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
            ¿Ya tienes cuenta?
            <Link to="/login" className="auth-link">
              Inicia sesión aquí
            </Link>
          </p>
        </div>
      </div>

      {/* Fondo con partículas animadas a la derecha */}
      <div className="auth-background register-background">
        <ParticlesBackground />
        <FloatingIcons />
        <div className="auth-background-content">
          <div className="auth-brand">
            <div className="brand-logo">
              <FiUser />
            </div>
            <h1>InnSight</h1>
          </div>
          <div className="auth-quote">
            <h2>Bienvenido a bordo</h2>
            <p>Comienza tu viaje con las mejores experiencias de hospedaje</p>
          </div>
          <div className="auth-features">
            <div className="feature">
              <FiUser />
              <span>Perfil personalizado</span>
            </div>
            <div className="feature">
              <FiMail />
              <span>Confirmaciones instantáneas</span>
            </div>
            <div className="feature">
              <FiLock />
              <span>Protección de datos</span>
            </div>
          </div>
        </div>
      </div>


    </div>
  );
};

export default Register;