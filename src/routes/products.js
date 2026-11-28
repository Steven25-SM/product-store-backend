const express = require('express');
const router = express.Router();
const productController = require('../controllers/product.controller');
const { authenticate, authorize } = require('../middleware/auth');

// Todas las rutas requieren estar logueado (CUSTOMER o ADMIN)
router.use(authenticate);

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Solo ADMIN puede crear, editar y eliminar
router.post('/', authorize('ADMIN'), productController.createProduct);
router.put('/:id', authorize('ADMIN'), productController.updateProduct);
router.delete('/:id', authorize('ADMIN'), productController.deleteProduct);

module.exports = router;
