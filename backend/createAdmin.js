const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Conectar a la base de datos
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/innsight')
  .then(() => console.log('✅ Conectado a MongoDB'))
  .catch(err => console.error('❌ Error conectando a MongoDB:', err));

// Schema y Modelo
const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  }
}, {
  timestamps: true
});

const User = mongoose.model('User', UserSchema);

// Función para crear admin
const createAdminUser = async () => {
  try {
    const adminData = {
      name: 'Administrador',
      email: 'admin@innsight.com',
      password: 'admin123',
      role: 'admin'
    };

    // Verificar si ya existe
    const existingAdmin = await User.findOne({ email: adminData.email });
    if (existingAdmin) {
      console.log('✅ El usuario admin ya existe');
      return existingAdmin;
    }

    // Hash de la contraseña
    const salt = await bcrypt.genSalt(10);
    adminData.password = await bcrypt.hash(adminData.password, salt);

    // Crear usuario admin
    const adminUser = await User.create(adminData);
    console.log('✅ Usuario administrador creado exitosamente:');
    console.log(`Email: ${adminUser.email}`);
    console.log('Contraseña: admin123');
    console.log('Role: admin');
    
    return adminUser;
  } catch (error) {
    console.error('❌ Error creando admin:', error);
    throw error;
  }
};

// Ejecutar y cerrar conexión
createAdminUser()
  .then(() => mongoose.connection.close())
  .catch(err => {
    console.error(err);
    mongoose.connection.close();
  });