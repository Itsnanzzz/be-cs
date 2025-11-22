const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

router.get('/', categoryController.getAllCategories);
router.post('/', authenticateToken, authorizeRoles('admin'), categoryController.createCategory);

module.exports = router;