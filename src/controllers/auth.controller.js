  const bcrypt = require('bcryptjs');
  const jwt = require('jsonwebtoken');
  const { User, Role } = require('../models');

  exports.register = async (req, res) => {
    try {
      const { nombre, email, password } = req.body;

      if (!nombre || !email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Nombre, email y contraseña son requeridos',
          data: null
        });
      }

      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: 'La contraseña debe tener mínimo 8 caracteres',
          data: null
        });
      }

      const exists = await User.findOne({ where: { email } });
      if (exists) {
        return res.status(409).json({
          success: false,
          message: 'Ya existe una cuenta con ese correo',
          data: null
        });
      }

      // Todo registro público es CUSTOMER (nadie puede registrarse como ADMIN)
      const role = await Role.findOne({ where: { nombre: 'CUSTOMER' } });
      const hash = await bcrypt.hash(password, 10);

      const user = await User.create({
        nombre,
        email,
        password: hash,
        RoleId: role.id
      });

      res.status(201).json({
        success: true,
        message: 'Usuario registrado correctamente',
        data: { id: user.id, nombre: user.nombre, email: user.email, role: role.nombre }
      });
    } catch (error) {
      console.error('Error al registrar usuario:', error);
      res.status(500).json({
        success: false,
        message: 'Error al registrar usuario',
        data: null
      });
    }
  };

  exports.login = async (req, res) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email y contraseña son requeridos',
          data: null
        });
      }

      const user = await User.findOne({ where: { email }, include: Role });
      const valid = user && (await bcrypt.compare(password, user.password));

      if (!valid) {
        return res.status(401).json({
          success: false,
          message: 'Credenciales incorrectas',
          data: null
        });
      }

      const payload = {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        role: user.Role.nombre
      };

      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '8h'
      });

      res.json({
        success: true,
        message: 'Inicio de sesión correcto',
        data: { token, user: payload }
      });
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      res.status(500).json({
        success: false,
        message: 'Error al iniciar sesión',
        data: null
      });
    }
  };

  exports.me = (req, res) => {
    res.json({
      success: true,
      message: 'Usuario autenticado',
      data: req.user
    });
  };
