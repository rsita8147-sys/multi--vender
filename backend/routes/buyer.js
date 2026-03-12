const express = require('express');
const router = express.Router();
const buyerController = require('../controllers/buyerController');
const { auth, authorize } = require('../middleware/auth');

// Public routes
router.get('/products', buyerController.getAllProducts);
router.get('/products/:productId', buyerController.getProductById);

// Protected routes (buyer only)
router.use(auth);
router.use(authorize('buyer'));

// Cart
router.get('/cart', buyerController.getCart);
router.post('/cart', buyerController.addToCart);
router.put('/cart/:itemId', buyerController.updateCartItem);
router.delete('/cart/:itemId', buyerController.removeFromCart);

// Orders
router.post('/orders', buyerController.createOrder);
router.get('/orders', buyerController.getBuyerOrders);

module.exports = router;