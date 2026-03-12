const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// Get dashboard stats
exports.getDashboardStats = async (req, res) => {
    try {
        // Get counts
        const [
            totalSellers,
            totalBuyers,
            totalProducts,
            totalOrders,
            pendingSellers,
            activeProducts
        ] = await Promise.all([
            User.countDocuments({ role: 'seller' }),
            User.countDocuments({ role: 'buyer' }),
            Product.countDocuments(),
            Order.countDocuments(),
            User.countDocuments({ role: 'seller', isApproved: false }),
            Product.countDocuments({ isActive: true })
        ]);

        // Get revenue stats (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const revenueStats = await Order.aggregate([
            {
                $match: {
                    createdAt: { $gte: thirtyDaysAgo },
                    orderStatus: { $ne: 'cancelled' }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalAmount' },
                    totalCommission: { $sum: '$totalCommission' },
                    averageOrderValue: { $avg: '$totalAmount' }
                }
            }
        ]);

        // Get recent orders
        const recentOrders = await Order.find()
            .populate('buyer', 'name email')
            .populate('sellerOrders.seller', 'name storeName')
            .sort({ createdAt: -1 })
            .limit(10);

        // Get monthly sales data
        const monthlySales = await Order.aggregate([
            {
                $match: {
                    createdAt: { 
                        $gte: new Date(new Date().setMonth(new Date().getMonth() - 6))
                    }
                }
            },
            {
                $group: {
                    _id: { 
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    totalSales: { $sum: '$totalAmount' },
                    totalOrders: { $sum: 1 }
                }
            },
            {
                $sort: { '_id.year': 1, '_id.month': 1 }
            },
            {
                $limit: 6
            }
        ]);

        // Format monthly sales data
        const formattedMonthlySales = monthlySales.map(item => ({
            month: `${item._id.year}-${item._id.month.toString().padStart(2, '0')}`,
            sales: item.totalSales,
            orders: item.totalOrders
        }));

        res.json({
            stats: {
                totalSellers,
                totalBuyers,
                totalProducts,
                totalOrders,
                pendingSellers,
                activeProducts,
                totalRevenue: revenueStats[0]?.totalRevenue || 0,
                totalCommission: revenueStats[0]?.totalCommission || 0,
                averageOrderValue: revenueStats[0]?.averageOrderValue || 0
            },
            recentOrders,
            monthlySales: formattedMonthlySales
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ message: 'Error fetching dashboard stats', error: error.message });
    }
};

// Get all sellers with pagination
exports.getSellers = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '', status = '' } = req.query;
        
        const query = { role: 'seller' };
        
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { storeName: { $regex: search, $options: 'i' } }
            ];
        }
        
        if (status === 'pending') {
            query.isApproved = false;
        } else if (status === 'approved') {
            query.isApproved = true;
        }

        const sellers = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await User.countDocuments(query);

        res.json({
            sellers,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalSellers: total
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching sellers', error: error.message });
    }
};

// Get all buyers with pagination
exports.getBuyers = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        
        const query = { role: 'buyer' };
        
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const buyers = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await User.countDocuments(query);

        res.json({
            buyers,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalBuyers: total
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching buyers', error: error.message });
    }
};

// Get all products (admin view)
exports.getAllProducts = async (req, res) => {
    try {
        const { page = 1, limit = 10, category = '', search = '', status = '' } = req.query;
        
        const query = {};
        
        if (category) query.category = category;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }
        if (status === 'active') {
            query.isActive = true;
        } else if (status === 'inactive') {
            query.isActive = false;
        }

        const products = await Product.find(query)
            .populate('seller', 'name email storeName')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Product.countDocuments(query);

        res.json({
            products,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalProducts: total
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching products', error: error.message });
    }
};

// Get all orders (admin view)
exports.getAllOrders = async (req, res) => {
    try {
        const { page = 1, limit = 10, status = '', search = '' } = req.query;
        
        const query = {};
        
        if (status) query.orderStatus = status;
        
        if (search) {
            query.$or = [
                { orderId: { $regex: search, $options: 'i' } },
                { buyerName: { $regex: search, $options: 'i' } },
                { buyerEmail: { $regex: search, $options: 'i' } }
            ];
        }

        const orders = await Order.find(query)
            .populate('buyer', 'name email')
            .populate('sellerOrders.seller', 'name storeName')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const total = await Order.countDocuments(query);

        // Calculate summary stats
        const stats = await Order.aggregate([
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$totalAmount' },
                    totalCommission: { $sum: '$totalCommission' },
                    totalOrders: { $sum: 1 }
                }
            }
        ]);

        res.json({
            orders,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalOrders: total,
            stats: stats[0] || { totalRevenue: 0, totalCommission: 0, totalOrders: 0 }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders', error: error.message });
    }
};

// Update seller approval status
exports.updateSellerStatus = async (req, res) => {
    try {
        const { sellerId } = req.params;
        const { isApproved } = req.body;

        const seller = await User.findById(sellerId);
        if (!seller || seller.role !== 'seller') {
            return res.status(404).json({ message: 'Seller not found' });
        }

        seller.isApproved = isApproved;
        await seller.save();

        res.json({ 
            message: `Seller ${isApproved ? 'approved' : 'rejected'} successfully`,
            seller: {
                id: seller._id,
                name: seller.name,
                email: seller.email,
                storeName: seller.storeName,
                isApproved: seller.isApproved
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating seller status', error: error.message });
    }
};

// Update product status (activate/deactivate)
exports.updateProductStatus = async (req, res) => {
    try {
        const { productId } = req.params;
        const { isActive } = req.body;

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        product.isActive = isActive;
        await product.save();

        res.json({
            message: `Product ${isActive ? 'activated' : 'deactivated'} successfully`,
            product
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating product status', error: error.message });
    }
};

// Update commission rate for seller
exports.updateCommissionRate = async (req, res) => {
    try {
        const { sellerId } = req.params;
        const { commissionRate } = req.body;

        if (commissionRate < 0 || commissionRate > 100) {
            return res.status(400).json({ message: 'Commission rate must be between 0 and 100' });
        }

        const seller = await User.findById(sellerId);
        if (!seller || seller.role !== 'seller') {
            return res.status(404).json({ message: 'Seller not found' });
        }

        seller.commissionRate = commissionRate;
        await seller.save();

        res.json({ 
            message: 'Commission rate updated successfully',
            seller: {
                id: seller._id,
                name: seller.name,
                storeName: seller.storeName,
                commissionRate: seller.commissionRate
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating commission rate', error: error.message });
    }
};

// Get order details
exports.getOrderDetails = async (req, res) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId)
            .populate('buyer', 'name email phone')
            .populate('sellerOrders.seller', 'name storeName email phone')
            .populate('items.product', 'name images');

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        res.json({ order });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching order details', error: error.message });
    }
};

// Update order status (admin)
exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { orderStatus } = req.body;

        const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(orderStatus)) {
            return res.status(400).json({ message: 'Invalid order status' });
        }

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        order.orderStatus = orderStatus;
        await order.save();

        res.json({
            message: 'Order status updated successfully',
            order
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating order status', error: error.message });
    }
};