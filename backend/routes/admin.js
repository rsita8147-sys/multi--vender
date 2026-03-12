const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { auth, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(auth);
router.use(authorize('admin'));

// Seller management
router.get('/sellers', adminController.getSellers);
router.put('/sellers/:sellerId/status', adminController.updateSellerStatus);
router.put('/sellers/:sellerId/commission', adminController.updateCommissionRate);

// Product management
router.get('/products', adminController.getAllProducts);

// Order management
router.get('/orders', adminController.getAllOrders);

// Dashboard
router.get('/dashboard/stats', adminController.getDashboardStats);

module.exports = router;