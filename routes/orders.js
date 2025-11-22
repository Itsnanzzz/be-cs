const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.post('/', authenticateToken, orderController.createOrder);
router.get('/my-orders', authenticateToken, orderController.getUserOrders);
router.get('/', authenticateToken, authorizeRoles('admin', 'staff'), orderController.getAllOrders);
router.patch('/:id/status', authenticateToken, authorizeRoles('admin', 'staff'), orderController.updateOrderStatus);

module.exports = router;