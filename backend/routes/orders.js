const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Order = require('../models/Order');

// Get order by ID (accessible by buyer, seller, or admin)
router.get('/:orderId', auth, async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId)
            .populate('buyer', 'name email')
            .populate('sellerOrders.seller', 'name storeName');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Check if user has permission to view this order
        const isBuyer = order.buyer._id.toString() === req.user._id.toString();
        const isSeller = order.sellerOrders.some(so => 
            so.seller._id.toString() === req.user._id.toString()
        );
        const isAdmin = req.user.role === 'admin';

        if (!isBuyer && !isSeller && !isAdmin) {
            return res.status(403).json({ message: 'Access denied' });
        }

        res.json({ order });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching order', error: error.message });
    }
});

module.exports = router;