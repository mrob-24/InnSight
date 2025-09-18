const express = require('express');
const { body } = require('express-validator');
const {
  register,
  login,
  getProfile,
  getUsers,
  updateUser,
  deleteUser
} = require('../controllers/authController');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Validaciones
const registerValidation = [
  body('name').notEmpty().withMessage('El nombre es requerido'),
  body('email').isEmail().withMessage('Email inválido'),
  body('password').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
];

const loginValidation = [
  body('email').isEmail().withMessage('Email inválido'),
  body('password').notEmpty().withMessage('La contraseña es requerida')
];

// Rutas
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/profile', auth, getProfile);

// Rutas de administración de usuarios (solo admin)
router.get('/users', auth, adminAuth, getUsers);
router.put('/users/:id', auth, adminAuth, updateUser);
router.delete('/users/:id', auth, adminAuth, deleteUser);

module.exports = router;
