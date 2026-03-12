const express = require('express');
const router = express.Router();
const sellerController = require('../controllers/sellerController');
const { auth, authorize } = require('../middleware/auth');
const { uploadProductImages, handleMulterError } = require('../middleware/upload');

// All seller routes require authentication and seller role
router.use(auth);
router.use(authorize('seller'));

// Dashboard
router.get('/dashboard', sellerController.getSellerDashboard);

// Products (no multer middleware)
router.get('/products', sellerController.getSellerProducts);
router.post('/products', uploadProductImages, handleMulterError, sellerController.createProduct); // No upload middleware
router.put('/products/:productId', sellerController.updateProduct); // No upload middleware
router.delete('/products/:productId', sellerController.deleteProduct);

// Orders
router.get('/orders', sellerController.getSellerOrders);
router.put('/orders/:orderId/status', sellerController.updateOrderStatus);

module.exports = router;
