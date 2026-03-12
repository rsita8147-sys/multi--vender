const express = require('express');
const router = express.Router();
const productController = require('../controllers/buyerController'); // Using buyer controller for public access

// Public product routes
router.get('/', productController.getAllProducts);
router.get('/:productId', productController.getProductById);

module.exports = router;