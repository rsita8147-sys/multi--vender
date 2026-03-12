const Product = require("../models/Product");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const User = require("../models/User");

// Get all products for buyers
exports.getAllProducts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      search,
      minPrice,
      maxPrice,
    } = req.query;

    const query = { isActive: true };
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { storeName: { $regex: search, $options: "i" } },
      ];
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    const products = await Product.find(query)
      .populate("seller", "name storeName")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Product.countDocuments(query);

    res.json({
      products,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalProducts: total,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching products", error: error.message });
  }
};

// Get product by ID
exports.getProductById = async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findById(productId)
      .populate("seller", "name storeName email phone")
      .populate("ratings.user", "name");

    if (!product || !product.isActive) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ product });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching product", error: error.message });
  }
};

// Add to cart
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const buyerId = req.user._id;
    console.log(productId, quantity);
    // Get product
    const product = await Product.findById(productId);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.stock < quantity) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    // Find or create cart
    let cart = await Cart.findOne({ user: buyerId });

    if (!cart) {
      cart = new Cart({ user: buyerId, items: [] });
    }

    // Check if product already in cart
    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );

    if (existingItemIndex > -1) {
      // Update quantity
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      // Add new item
      cart.items.push({
        product: productId,
        quantity,
        price: product.price,
        seller: product.seller,
      });
    }

    await cart.save();

    res.json({
      message: "Product added to cart",
      cart,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error adding to cart", error: error.message });
  }
};

// Get cart
exports.getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })
      .populate("items.product", "name price images stock sellerName storeName")
      .populate("items.seller", "name storeName");

    if (!cart) {
      return res.json({ cart: { items: [], total: 0 } });
    }

    res.json({ cart });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching cart", error: error.message });
  }
};

// Update cart item
exports.updateCartItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item._id.toString() === itemId,
    );

    if (itemIndex === -1) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    // Check stock
    const product = await Product.findById(cart.items[itemIndex].product);
    if (product.stock < quantity) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    cart.items[itemIndex].quantity = quantity;
    await cart.save();

    res.json({
      message: "Cart updated",
      cart,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error updating cart", error: error.message });
  }
};

// Remove from cart
exports.removeFromCart = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter((item) => item._id.toString() !== itemId);

    await cart.save();

    res.json({
      message: "Item removed from cart",
      cart,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error removing from cart", error: error.message });
  }
};

// Create order
// In buyerController.js, update the createOrder function:

// Create order
exports.createOrder = async (req, res) => {
  try {
    const { shippingAddress } = req.body;
    const buyerId = req.user._id;

    // Get cart with populated product and seller info
    const cart = await Cart.findOne({ user: buyerId }).populate({
      path: "items.product",
      model: "Product",
      populate: {
        path: "seller",
        model: "User",
        select: "name storeName commissionRate",
      },
    });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Check stock and prepare order items
    const orderItems = [];
    const sellerOrdersMap = new Map();

    for (const cartItem of cart.items) {
      const product = cartItem.product;

      // Check stock
      if (product.stock < cartItem.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }
      
      // Update product stock
      product.stock -= cartItem.quantity;
      await product.save();
      // Check if seller is populated
     
      // Add to order items
      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: cartItem.quantity,
        seller: product.seller._id?product.seller._id: "amazon-store",
        commissionRate: product.seller.commissionRate || 10,
      });

      // Group by seller
      const sellerId = product.seller._id.toString();
      if (!sellerOrdersMap.has(sellerId)) {
        sellerOrdersMap.set(sellerId, {
          seller: product.seller._id,
          items: [],
          totalAmount: 0,
          commission: 0,
          status: "pending",
        });
      }

      const sellerOrder = sellerOrdersMap.get(sellerId);
      sellerOrder.items.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: cartItem.quantity,
        seller: product.seller._id,
        commissionRate: product.seller.commissionRate || 10,
      });
    }
    console.log("272");
    // Calculate totals for each seller
    let totalAmount = 0;
    let totalCommission = 0;
    const sellerOrders = [];

    for (const [sellerId, sellerOrder] of sellerOrdersMap) {
      const sellerTotal = sellerOrder.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      );
      const sellerCommission =
        sellerTotal * (sellerOrder.items[0].commissionRate / 100);

      sellerOrder.totalAmount = sellerTotal;
      sellerOrder.commission = sellerCommission;

      totalAmount += sellerTotal;
      totalCommission += sellerCommission;

      sellerOrders.push(sellerOrder);
    }

    // Get buyer info
    const buyer = await User.findById(buyerId);
    console.log(buyer);
    // Create order
    const order = new Order({
      buyer: buyerId,
      buyerName: buyer.name,
      buyerEmail: buyer.email,
      items: orderItems,
      shippingAddress,
      totalAmount,
      totalCommission,
      sellerOrders,
      paymentMethod: "cash_on_delivery",
      paymentStatus: "pending",
      orderStatus: "pending",
    });

    await order.save();

    // Clear cart
    await Cart.findOneAndDelete({ user: buyerId });

    // Send notifications to sellers (in real app, you'd use email/webhook)
    // For now, we'll just log it
    console.log(
      `Order ${order.orderId} created with ${sellerOrders.length} seller orders`,
    );

    res.status(201).json({
      message: "Order created successfully",
      order: {
        orderId: order.orderId,
        totalAmount: order.totalAmount,
        sellerOrders: order.sellerOrders.map((so) => ({
          seller: so.seller,
          totalAmount: so.totalAmount,
          items: so.items.length,
        })),
      },
    });
  } catch (error) {
    console.error("Error creating order:", error);
    res
      .status(500)
      .json({ message: "Error creating order", error: error.message });
  }
};

// Get buyer's orders
exports.getBuyerOrders = async (req, res) => {
  try {
    const buyerId = req.user._id;
    const { page = 1, limit = 20, status } = req.query;

    const query = { buyer: buyerId };
    if (status) query.orderStatus = status;

    const orders = await Order.find(query)
      .populate("sellerOrders.seller", "name storeName")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Order.countDocuments(query);

    res.json({
      orders,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalOrders: total,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Error fetching orders", error: error.message });
  }
};
