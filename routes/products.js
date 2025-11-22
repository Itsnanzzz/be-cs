const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', authenticateToken, authorizeRoles('admin', 'staff'), productController.createProduct);
router.put('/:id', authenticateToken, authorizeRoles('admin', 'staff'), productController.updateProduct);

module.exports = router;