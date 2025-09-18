const jwt = require('jsonwebtoken');
const User = require('../models/User.js');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    console.log('Auth middleware: Token received:', token ? 'Token present' : 'No token');

    if (!token) {
      console.log('Auth middleware: No token provided');
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Auth middleware: Token decoded, user ID:', decoded.id);

    const user = await User.findById(decoded.id).select('-password');
    console.log('Auth middleware: User found:', user ? { id: user._id, email: user.email } : 'No user found');

    if (!user) {
      console.log('Auth middleware: Token is not valid - user not found');
      return res.status(401).json({ error: 'Token is not valid.' });
    }

    req.user = user;
    console.log('Auth middleware: Authentication successful');
    next();
  } catch (error) {
    console.log('Auth middleware: Token verification failed:', error.message);
    res.status(401).json({ error: 'Token is not valid.' });
  }
};

const adminAuth = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin required.' });
    }
    next();
  } catch (error) {
    res.status(403).json({ error: 'Access denied.' });
  }
};

module.exports = { auth, adminAuth };