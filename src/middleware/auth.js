const jwt = require('jsonwebtoken');

// 1) Verifica que la petición traiga un token válido: Authorization: Bearer <token>
exports.authenticate = (req, res, next) => {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return res.status(401).json({
      success: false,
      message: 'Token requerido',
      data: null
    });
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Token inválido o expirado',
      data: null
    });
  }
};

// 2) Verifica que el rol del usuario esté permitido en la ruta
exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'No tienes permisos para esta acción',
      data: null
    });
  }
  next();
};
