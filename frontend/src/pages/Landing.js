import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from 'react-router-dom';
import {
  FiSearch,
  FiShield,
  FiStar,
  FiSmartphone,
  FiUserPlus,
  FiCompass,
  FiCalendar,
  FiSmile,
  FiMapPin,
  FiUsers,
  FiAward,
  FiArrowRight,
  FiTrendingUp,
  FiGlobe,
  FiHome,
  FiCoffee,
  FiHeart, 
  FiUmbrella,
  FiAnchor,
  FiCheck
} from 'react-icons/fi';
import '../css/App.css';

// Componente para valores animados
const AnimatedValue = ({ values, interval = 3000 }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [animation, setAnimation] = useState('enter');

  useEffect(() => {
    const intervalId = setInterval(() => {
      setAnimation('exit');
      
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % values.length);
        setAnimation('enter');
      }, 500);
    }, interval);

    return () => clearInterval(intervalId);
  }, [values, interval]);

  return (
    <div className={`animated-value ${animation}`}>
      {values[currentIndex]}
    </div>
  );
};

const Landing = () => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRefs = {
    features: useRef(null),
    howItWorks: useRef(null),
    testimonials: useRef(null),
    cta: useRef(null)
  };

  const [currentPhrase, setCurrentPhrase] = useState(0);
  const [nextPhrase, setNextPhrase] = useState(1);
  const [animationStage, setAnimationStage] = useState('entering');
  
  // Estados para el widget decorativo
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');

  // Datos predefinidos para las animaciones
  const locations = ['Vancouver', 'Estocolmo', 'Venecia', 'Tokio', 'París', 'Nueva York'];
  const guestOptions = ['1 huésped', '2 huéspedes', '3 huéspedes', '4+ huéspedes'];
  
  const heroPhrases = [
    { text: "Explora el mundo", icon: <FiCompass /> },
    { text: "Disfruta en paz", icon: <FiHeart /> },
    { text: "Encuentra tu hogar", icon: <FiHome /> },
    { text: "Vive experiencias", icon: <FiStar /> },
    { text: "Relájate completamente", icon: <FiCoffee /> },
    { text: "Descubre lugares", icon: <FiMapPin /> },
  ];

  // Fechas predefinidas
  useEffect(() => {
    const today = new Date();
    const inDate = new Date();
    inDate.setDate(today.getDate() + 3);
    const outDate = new Date();
    outDate.setDate(today.getDate() + 7);
    
    setCheckInDate(inDate.toISOString().split('T')[0]);
    setCheckOutDate(outDate.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnimationStage('exiting');
    
      setTimeout(() => {
        setCurrentPhrase((prev) => (prev + 1) % heroPhrases.length);
        setNextPhrase((prev) => (prev + 1) % heroPhrases.length);
        setAnimationStage('entering');
      }, 500);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.1 }
    );

    Object.values(sectionRefs).forEach(ref => {
      if (ref.current) {
        observer.observe(ref.current);
      }
    });

    return () => {
      Object.values(sectionRefs).forEach(ref => {
        if (ref.current) {
          observer.unobserve(ref.current);
        }
      });
    };
  }, []);

  // Función decorativa para el botón de búsqueda
  const handleDecorativoSearch = (e) => {
    e.preventDefault();
    const button = e.target;
  
    // Guardar estado original
    const originalHtml = button.innerHTML;
    const originalBackground = button.style.background;
  
    // Animación de preparación
    button.innerHTML = '<div class="loading-spinner small white"></div> Preparando búsqueda...';
    button.style.background = 'var(--color-primary-dark)';
    button.disabled = true;
  
    setTimeout(() => {
      // Animación de éxito
      button.innerHTML = '¡Destinos encontrados! <FiCheck />';
      button.style.background = 'var(--color-highlight)';
    
      setTimeout(() => {
        // Redirigir al registro
        window.location.href = '/register';
      }, 800);
    }, 1200);
  };

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1>Encuentra tu próximo destino perfecto</h1>
              <p>Descubre alojamientos únicos y experiencias inolvidables en todo el mundo con nuestra plataforma premium de reservas</p>

              {/* Search Widget Decorativo CORREGIDO */}
              <div className="hero-search">
                <div className="search-filters">
                  <div className="filter-group">
                    <label>¿Dónde?</label>
                    <div className="input-with-icon decorative-input">
                      <FiMapPin className="input-icon" />
                      <div className="value-container">
                        <AnimatedValue values={locations} interval={3000} />
                      </div>
                    </div>
                  </div>
                  <div className="filter-group">
                    <label>Check-in</label>
                    <div className="input-with-icon decorative-input">
                      <FiCalendar className="input-icon" />
                      <div className="value-container">
                        <div className="static-value">{checkInDate}</div>
                      </div>
                    </div>
                  </div>
                  <div className="filter-group">
                    <label>Check-out</label>
                    <div className="input-with-icon decorative-input">
                      <FiCalendar className="input-icon" />
                      <div className="value-container">
                        <div className="static-value">{checkOutDate}</div>
                      </div>
                    </div>
                  </div>
                  <div className="filter-group">
                    <label>Huéspedes</label>
                    <div className="input-with-icon decorative-input">
                      <FiUsers className="input-icon" />
                      <div className="value-container">
                        <AnimatedValue values={guestOptions} interval={4000} />
                      </div>
                    </div>
                  </div>
                </div>
                <button 
                  className="search-button-large decorative-button"
                  onClick={handleDecorativoSearch}
                >
                  <FiSearch />
                  Buscar
                </button>
              </div>
            </div>

            {/* Hero Visual */}
            <div className="hero-visual">
              <div className="image-container">
                <img
                  src="/images/hero-bg.jpg"
                  alt="Vista panorámica de hotel de lujo"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <div className="hero-bg-fallback">
                  <div className={`rotating-phrase ${animationStage}`}>
                    <div className="phrase-icon">{heroPhrases[currentPhrase].icon}</div>
                    <span className="phrase-text">{heroPhrases[currentPhrase].text}</span>
                  </div>
                </div>
              </div>
              
              {/* Floating elements */}
              <div className="floating-card floating-card-1">
                <div className="card-header">
                  <FiStar className="card-icon" />
                  <span>4.8/5</span>
                </div>
                <p>Calificación promedio</p>
              </div>
              
              <div className="floating-card floating-card-2">
                <div className="card-header">
                  <FiUsers className="card-icon" />
                  <span>10K+</span>
                </div>
                <p>Clientes satisfechos</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="featured-section" ref={sectionRefs.features}>
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">¿Por qué elegir InnSight?</h2>
            <p className="section-subtitle">Ofrecemos una experiencia premium en reservas de alojamiento con ventajas exclusivas</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FiShield />
              </div>
              <h3>Reservas Seguras</h3>
              <p>Sistema de reservas confiable con protección completa y encriptación de datos</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FiAward />
              </div>
              <h3>Hoteles Verificados</h3>
              <p>Todos nuestros alojamientos pasan rigurosos controles de calidad y verificaciones</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FiSmartphone />
              </div>
              <h3>Reserva Fácil</h3>
              <p>Reserva desde tu móvil o computadora en pocos clics con interfaz intuitiva</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat">
              <h3>50,000+</h3>
              <p>Alojamientos disponibles</p>
            </div>
            <div className="stat">
              <h3>120+</h3>
              <p>Países disponibles</p>
            </div>
            <div className="stat">
              <h3>98%</h3>
              <p>Clientes satisfechos</p>
            </div>
            <div className="stat">
              <h3>24/7</h3>
              <p>Soporte al cliente</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="featured-section" ref={sectionRefs.howItWorks}>
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">¿Cómo funciona?</h2>
            <p className="section-subtitle">Encuentra y reserva tu alojamiento ideal en solo 4 sencillos pasos</p>
          </div>
          <div className="steps">
            <div className="step">
              <div className="step-number">01</div>
              <div className="step-icon">
                <FiUserPlus />
              </div>
              <h3>Crea tu cuenta</h3>
              <p>Regístrate gratis en menos de 1 minuto con tu email o redes sociales</p>
            </div>
            <div className="step">
              <div className="step-number">02</div>
              <div className="step-icon">
                <FiCompass />
              </div>
              <h3>Explora destinos</h3>
              <p>Descubre miles de alojamientos únicos con filtros avanzados</p>
            </div>
            <div className="step">
              <div className="step-number">03</div>
              <div className="step-icon">
                <FiCalendar />
              </div>
              <h3>Reserva fácil</h3>
              <p>Haz tu reserva de forma segura con múltiples métodos de pago</p>
            </div>
            <div className="step">
              <div className="step-number">04</div>
              <div className="step-icon">
                <FiSmile />
              </div>
              <h3>Disfruta</h3>
              <p>Vive experiencias inolvidables con confirmación instantánea</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="featured-section" ref={sectionRefs.testimonials}>
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Lo que dicen nuestros huéspedes</h2>
            <p className="section-subtitle">Miles de viajeros confían en nosotros para sus experiencias de hospedaje</p>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card">
              <div className="testimonial-header">
                <div className="testimonial-avatar">
                  <img src="/images/avatar.jpg" alt="Sara Martínez" />
                </div>
                <div className="testimonial-info">
                  <strong>Sara Martínez</strong>
                  <span>Barcelona, España</span>
                </div>
              </div>
              <div className="testimonial-stars">
                <FiStar />
                <FiStar />
                <FiStar />
                <FiStar />
                <FiStar />
              </div>
              <p className="testimonial-text">
                "InnSight hizo que encontrar el alojamiento perfecto fuera increíblemente fácil.
                La plataforma es intuitiva y los precios son los mejores que he visto."
              </p>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-header">
                <div className="testimonial-avatar">
                  <img src="/images/avatar.jpg" alt="Miguel Torres" />
                </div>
                <div className="testimonial-info">
                  <strong>Miguel Torres</strong>
                  <span>Madrid, España</span>
                </div>
              </div>
              <div className="testimonial-stars">
                <FiStar />
                <FiStar />
                <FiStar />
                <FiStar />
                <FiStar />
              </div>
              <p className="testimonial-text">
                "Reservé un apartamento increíble en París. Todo fue perfecto desde el momento
                de la reserva hasta el check-out. ¡Definitivamente volveré a usar InnSight!"
              </p>
            </div>
            <div className="testimonial-card">
              <div className="testimonial-header">
                <div className="testimonial-avatar">
                  <img src="/images/avatar.jpg" alt="Ana López" />
                </div>
                <div className="testimonial-info">
                  <strong>Ana López</strong>
                  <span>Valencia, España</span>
                </div>
              </div>
              <div className="testimonial-stars">
                <FiStar />
                <FiStar />
                <FiStar />
                <FiStar />
                <FiStar />
              </div>
              <p className="testimonial-text">
                "El servicio al cliente es excepcional. Tuve una pregunta sobre mi reserva
                y me respondieron inmediatamente. Altamente recomendado."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section" ref={sectionRefs.cta}>
        <div className="container">
          <div className="cta-content">
            <h2>¿Listo para tu próxima aventura?</h2>
            <p>Únete a miles de viajeros que ya confían en InnSight para sus reservas de alojamiento</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-large">
                Comenzar Ahora
                <FiArrowRight style={{ marginLeft: '8px' }} />
              </Link>
              <Link to="/dashboard" className="btn btn-large btn-outline-white">
                Explorar Hoteles
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <div className="logo">
                <FiHome className="logo-icon" />
                <span>InnSight</span>
              </div>
              <p>Encuentra tu alojamiento perfecto en cualquier destino alrededor del mundo.</p>
              <div className="social-links">
                <a href="#"><FiUsers /></a>
                <a href="#"><FiGlobe /></a>
                <a href="#"><FiTrendingUp /></a>
              </div>
            </div>
            <div className="footer-section">
              <h4>Compañía</h4>
              <ul>
                <li><a href="#">Sobre nosotros</a></li>
                <li><a href="#">Carreras</a></li>
                <li><a href="#">Contacto</a></li>
                <li><a href="#">Blog</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Recursos</h4>
              <ul>
                <li><a href="#">Centro de ayuda</a></li>
                <li><a href="#">Guías</a></li>
                <li><a href="#">Lista de deseos</a></li>
                <li><a href="#">Mapa</a></li>
              </ul>
            </div>
            <div className="footer-section">
              <h4>Legal</h4>
              <ul>
                <li><a href="#">Términos</a></li>
                <li><a href="#">Privacidad</a></li>
                <li><a href="#">Cookies</a></li>
                <li><a href="#">Licencias</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2025 InnSight. Todos los derechos reservados.</p>
            <p>Ningun link del footer sirve</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;