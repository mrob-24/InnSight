# InnSight Reservations

Un sistema completo de reservas de hotel construido con React (frontend) y Express.js/Node.js (backend) con base de datos MongoDB.

## Características

- Autenticación y autorización de usuarios (JWT)
- Gestión de hoteles (operaciones CRUD)
- Sistema de reservas
- Panel de administración
- Panel de usuario
- Diseño responsivo

## Tecnologías Utilizadas

### Backend
- **Node.js** con **Express.js**
- **MongoDB** con **Mongoose**
- **JWT** para autenticación
- **bcryptjs** para hash de contraseñas
- **CORS** para solicitudes de origen cruzado

### Frontend
- **React** con **React Router**
- **Axios** para llamadas a la API
- **React DatePicker** para selección de fechas
- **React Icons** para iconos de UI

## Estructura del Proyecto

```
InnSightReservations/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── css/
    │   ├── pages/
    │   └── services/
    ├── package.json
    └── README.md
```

## Prerrequisitos

- Node.js (v14 o superior)
- MongoDB (instalación local o MongoDB Atlas)
- npm o yarn

## Instalación

### Configuración del Backend

1. Navega al directorio del backend:
   ```bash
   cd backend
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Crea un archivo `.env` en el directorio del backend con las siguientes variables:
   ```
   MONGODB_URI=mongodb://localhost:27017/innsight-reservations
   PORT=5000
   JWT_SECRET=tu_clave_secreta_jwt_aqui
   ```

4. Inicia el servidor del backend:
   ```bash
   npm run dev
   ```

El backend se ejecutará en `http://localhost:5000`

### Configuración del Frontend

1. Navega al directorio del frontend:
   ```bash
   cd frontend
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm start
   ```

El frontend se ejecutará en `http://localhost:3000`

## Endpoints de la API

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Inicio de sesión
- `GET /api/auth/profile` - Obtener perfil de usuario

### Hoteles
- `GET /api/hotels` - Obtener todos los hoteles
- `POST /api/hotels` - Crear nuevo hotel (Solo Admin)
- `PUT /api/hotels/:id` - Actualizar hotel (Solo Admin)
- `DELETE /api/hotels/:id` - Eliminar hotel (Solo Admin)

### Reservas
- `GET /api/reservations` - Obtener reservas del usuario
- `POST /api/reservations` - Crear nueva reserva
- `PUT /api/reservations/:id` - Actualizar reserva
- `DELETE /api/reservations/:id` - Cancelar reserva

## Uso

1. Inicia tanto el servidor del backend como del frontend
2. Abre `http://localhost:3000` en tu navegador
3. Registra una nueva cuenta o inicia sesión
4. Navega por los hoteles y realiza reservas
5. Los usuarios administradores pueden gestionar hoteles y ver todas las reservas

## Scripts

### Backend
- `npm start` - Iniciar servidor de producción
- `npm run dev` - Iniciar servidor de desarrollo con nodemon
- `npm test` - Ejecutar pruebas

### Frontend
- `npm start` - Iniciar servidor de desarrollo
- `npm run build` - Construir para producción
- `npm test` - Ejecutar pruebas
- `npm run eject` - Expulsar de Create React App

## Variables de Entorno

Crea un archivo `.env` en el directorio del backend con:

- `MONGODB_URI` - Cadena de conexión de MongoDB
- `PORT` - Puerto del servidor (por defecto: 5000)
- `JWT_SECRET` - Clave secreta para tokens JWT