const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.get('/', categoryController.getAllCategories);
router.post('/', authorize('ADMIN'), categoryController.createCategory);

module.exports = router;
