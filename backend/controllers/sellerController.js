const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

// Get seller dashboard stats
// Get seller dashboard stats
exports.getSellerDashboard = async (req, res) => {
    try {
        const sellerId = req.user._id;

        // Get seller's basic info
        const seller = await User.findById(sellerId).select('-password');
        if (!seller) {
            return res.status(404).json({ message: 'Seller not found' });
        }

        // Get counts
        const [
            totalProducts,
            totalOrders,
            activeProducts,
            lowStockProducts,
            pendingOrders,
            processingOrders,
            shippedOrders,
            deliveredOrders
        ] = await Promise.all([
            Product.countDocuments({ seller: sellerId }),
            Order.countDocuments({ 'sellerOrders.seller': sellerId }),
            Product.countDocuments({ seller: sellerId, isActive: true }),
            Product.countDocuments({ seller: sellerId, stock: { $lt: 10 }, stock: { $gt: 0 } }),
            Order.countDocuments({ 
                'sellerOrders.seller': sellerId,
                'sellerOrders.status': 'pending'
            }),
            Order.countDocuments({ 
                'sellerOrders.seller': sellerId,
                'sellerOrders.status': 'processing'
            }),
            Order.countDocuments({ 
                'sellerOrders.seller': sellerId,
                'sellerOrders.status': 'shipped'
            }),
            Order.countDocuments({ 
                'sellerOrders.seller': sellerId,
                'sellerOrders.status': 'delivered'
            })
        ]);

        // Get revenue stats (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const revenueStats = await Order.aggregate([
            { 
                $match: { 
                    'sellerOrders.seller': sellerId,
                    createdAt: { $gte: thirtyDaysAgo },
                    'sellerOrders.status': 'delivered'
                }
            },
            { $unwind: '$sellerOrders' },
            { $match: { 'sellerOrders.seller': sellerId } },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$sellerOrders.totalAmount' },
                    totalCommission: { $sum: '$sellerOrders.commission' },
                    netEarnings: { 
                        $sum: { 
                            $subtract: ['$sellerOrders.totalAmount', '$sellerOrders.commission'] 
                        }
                    },
                    totalOrders: { $sum: 1 }
                }
            }
        ]);

        // Get recent orders
        const recentOrders = await Order.find({ 'sellerOrders.seller': sellerId })
            .populate('buyer', 'name email')
            .sort({ createdAt: -1 })
            .limit(5);

        // Get monthly sales data
        const monthlySales = await Order.aggregate([
            {
                $match: {
                    'sellerOrders.seller': sellerId,
                    createdAt: { 
                        $gte: new Date(new Date().setMonth(new Date().getMonth() - 6))
                    },
                    'sellerOrders.status': 'delivered'
                }
            },
            { $unwind: '$sellerOrders' },
            { $match: { 'sellerOrders.seller': sellerId } },
            {
                $group: {
                    _id: { 
                        year: { $year: '$createdAt' },
                        month: { $month: '$createdAt' }
                    },
                    totalSales: { $sum: '$sellerOrders.totalAmount' },
                    totalOrders: { $sum: 1 },
                    totalEarnings: { 
                        $sum: { 
                            $subtract: ['$sellerOrders.totalAmount', '$sellerOrders.commission'] 
                        }
                    }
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
            orders: item.totalOrders,
            earnings: item.totalEarnings
        }));

        // Get top products
        const topProducts = await Order.aggregate([
            {
                $match: {
                    'sellerOrders.seller': sellerId,
                    createdAt: { $gte: thirtyDaysAgo }
                }
            },
            { $unwind: '$sellerOrders' },
            { $match: { 'sellerOrders.seller': sellerId } },
            { $unwind: '$sellerOrders.items' },
            {
                $group: {
                    _id: '$sellerOrders.items.product',
                    productName: { $first: '$sellerOrders.items.name' },
                    totalSold: { $sum: '$sellerOrders.items.quantity' },
                    totalRevenue: { 
                        $sum: { 
                            $multiply: ['$sellerOrders.items.quantity', '$sellerOrders.items.price'] 
                        }
                    }
                }
            },
            {
                $sort: { totalSold: -1 }
            },
            {
                $limit: 5
            }
        ]);

        res.json({
            seller: {
                name: seller.name,
                storeName: seller.storeName,
                email: seller.email,
                isApproved: seller.isApproved,
                commissionRate: seller.commissionRate
            },
            stats: {
                totalProducts,
                totalOrders,
                activeProducts,
                lowStockProducts,
                pendingOrders,
                processingOrders,
                shippedOrders,
                deliveredOrders,
                totalRevenue: revenueStats[0]?.totalRevenue || 0,
                totalCommission: revenueStats[0]?.totalCommission || 0,
                netEarnings: revenueStats[0]?.netEarnings || 0,
                averageOrderValue: totalOrders > 0 ? (revenueStats[0]?.totalRevenue || 0) / totalOrders : 0
            },
            recentOrders: recentOrders.map(order => {
                const sellerOrder = order.sellerOrders.find(so => so.seller.toString() === sellerId.toString());
                return {
                    orderId: order.orderId,
                    buyer: order.buyer,
                    status: sellerOrder?.status || 'pending',
                    totalAmount: sellerOrder?.totalAmount || 0,
                    items: sellerOrder?.items?.length || 0,
                    createdAt: order.createdAt
                };
            }),
            monthlySales: formattedMonthlySales,
            topProducts
        });
    } catch (error) {
        console.error('Error fetching seller dashboard:', error);
        res.status(500).json({ message: 'Error fetching seller dashboard', error: error.message });
    }
};
// Get seller's products
exports.getSellerProducts = async (req, res) => {
    try {
        const { page = 1, limit = 20, category, search } = req.query;
        const sellerId = req.user._id;
        
        const query = { seller: sellerId };
        if (category) query.category = category;
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        const products = await Product.find(query)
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

// Create new product
// Create new product (simplified - no file upload)
exports.createProduct = async (req, res) => {
    console.log(req.files)
   
    try {
        const { name, description, price, category, stock } = req.body;
        
        // Validate required fields
        if (!name || !description || !price || !category || !stock) {
            // Delete uploaded files if validation fails
            if (req.files && req.files.length > 0) {
                req.files.forEach(file => {
                    fs.unlink(file.path, (err) => {
                        if (err) console.error('Error deleting file:', err);
                    });
                });
            }
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if files were uploaded
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'At least one image is required' });
        }

        // Generate image URLs for database
        const baseUrl = `${req.protocol}://${req.get('host')}`;
        const imageUrls = req.files.map(file => {
            return `${baseUrl}/uploads/products/${file.filename}`;
        });

        console.log('Uploaded files:', req.files.map(f => f.filename));
        console.log('Image URLs to save:', imageUrls);

        // Create product with image URLs
        const product = new Product({
            name: name.trim(),
            description: description.trim(),
            price: parseFloat(price),
            category,
            stock: parseInt(stock),
            seller: req.user._id,
            sellerName: req.user.name,
            storeName: req.user.storeName,
            images: imageUrls
        });

        await product.save();

        // Populate seller info for response
        const populatedProduct = await Product.findById(product._id)
            .populate('seller', 'name storeName email');

        res.status(201).json({
            success: true,
            message: 'Product created successfully',
            product: populatedProduct
        });
    } catch (error) {
        console.error('Error creating product:', error);
        
        // Delete uploaded files if product creation fails
        if (req.files && req.files.length > 0) {
            req.files.forEach(file => {
                fs.unlink(file.path, (err) => {
                    if (err) console.error('Error deleting file:', err);
                });
            });
        }

        res.status(500).json({ 
            success: false,
            message: 'Error creating product', 
            error: error.message 
        });
    }
};

// Update product (simplified)
exports.updateProduct = async (req, res) => {
    console.log(req.body)
    try {
        const { name, description, price, category, stock } = req.body;
        
        // Find product
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Check if user is the seller
        if (product.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this product' });
        }

        // Update fields
        if (name) product.name = name.trim();
        if (description) product.description = description.trim();
        if (price) product.price = parseFloat(price);
        if (category) product.category = category;
        if (stock !== undefined) product.stock = parseInt(stock);

        // Handle new images if uploaded
        if (req.files && req.files.length > 0) {
            const baseUrl = `${req.protocol}://${req.get('host')}`;
            const newImageUrls = req.files.map(file => {
                return `${baseUrl}/uploads/products/${file.filename}`;
            });
            
            // Add new images to existing ones (or replace based on your needs)
            product.images = [...product.images, ...newImageUrls];
        }

        await product.save();

        res.json({
            success: true,
            message: 'Product updated successfully',
            product
        });
    } catch (error) {
        console.error('Error updating product:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error updating product', 
            error: error.message 
        });
    }
};

// @desc    Delete a product
// @route   DELETE /api/seller/products/:id
// @access  Private (Seller only)
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        
        if (!product) {
            return res.status(404).json({ message: 'Product not found' });
        }

        // Check if user is the seller
        if (product.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this product' });
        }

        // Delete associated images from filesystem
        if (product.images && product.images.length > 0) {
            product.images.forEach(imageUrl => {
                // Extract filename from URL
                const filename = imageUrl.split('/').pop();
                const filePath = path.join(__dirname, '../uploads/products', filename);
                
                // Delete file if exists
                fs.unlink(filePath, (err) => {
                    if (err && err.code !== 'ENOENT') {
                        console.error('Error deleting file:', err);
                    }
                });
            });
        }

        await product.deleteOne();

        res.json({
            success: true,
            message: 'Product deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting product:', error);
        res.status(500).json({ 
            success: false,
            message: 'Error deleting product', 
            error: error.message 
        });
    }
};
// Get seller's orders
// In sellerController.js, update the getSellerOrders function:

// Get seller's orders
exports.getSellerOrders = async (req, res) => {
    try {
        const sellerId = req.user._id;
        const { page = 1, limit = 20, status } = req.query;
        
        // Build the query to find orders that have items from this seller
        let query = { 
            'sellerOrders.seller': sellerId 
        };
        
        if (status) {
            query['sellerOrders.status'] = status;
        }

        const orders = await Order.find(query)
            .populate('buyer', 'name email phone')
            .populate('sellerOrders.seller', 'name storeName email')
            .sort({ createdAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        // Process orders to extract seller-specific details
        const sellerOrders = orders.map(order => {
            // Find the seller's specific order within the main order
            const sellerOrder = order.sellerOrders.find(so => 
                so.seller._id.toString() === sellerId.toString()
            );
            
            return {
                orderId: order.orderId,
                _id: order._id,
                buyer: order.buyer,
                items: sellerOrder ? sellerOrder.items : [],
                status: sellerOrder ? sellerOrder.status : 'pending',
                totalAmount: sellerOrder ? sellerOrder.totalAmount : 0,
                commission: sellerOrder ? sellerOrder.commission : 0,
                paymentMethod: order.paymentMethod,
                shippingAddress: order.shippingAddress,
                createdAt: order.createdAt,
                orderStatus: order.orderStatus
            };
        });

        const total = await Order.countDocuments({ 'sellerOrders.seller': sellerId });

        res.json({
            orders: sellerOrders,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            totalOrders: total
        });
    } catch (error) {
        console.error('Error fetching seller orders:', error);
        res.status(500).json({ message: 'Error fetching orders', error: error.message });
    }
};



// Update order status
exports.updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;
        const sellerId = req.user._id;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // Find seller's order
        const sellerOrder = order.sellerOrders.find(so => 
            so.seller.toString() === sellerId.toString()
        );

        if (!sellerOrder) {
            return res.status(404).json({ message: 'Order not found for this seller' });
        }

        sellerOrder.status = status;
        await order.save();

        res.json({
            message: 'Order status updated successfully',
            order
        });
    } catch (error) {
        res.status(500).json({ message: 'Error updating order status', error: error.message });
    }
};