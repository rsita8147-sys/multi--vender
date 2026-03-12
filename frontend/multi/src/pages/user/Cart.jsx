import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const Cart = () => {
    const { cart, loading, updateCartItem, removeFromCart, fetchCart } = useCart();
    const { isAuthenticated, isBuyer } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (isAuthenticated && isBuyer) {
            fetchCart();
        }
    }, [isAuthenticated, isBuyer]);

    const handleQuantityChange = async (itemId, newQuantity) => {
        if (newQuantity < 1) return;
        await updateCartItem(itemId, newQuantity);
    };

    const handleRemoveItem = async (itemId) => {
        if (window.confirm('Remove this item from cart?')) {
            await removeFromCart(itemId);
        }
    };

    const proceedToCheckout = () => {
        if (cart.items.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        navigate('/checkout');
    };

    if (!isAuthenticated || !isBuyer) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container mx-auto px-4">
                    <div className="bg-white rounded-lg shadow-md p-12 text-center">
                        <i className="ri-shopping-cart-line text-6xl text-gray-300 mb-4"></i>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">Please Login as Buyer</h3>
                        <p className="text-gray-600 mb-6">
                            You need to be logged in as a buyer to view your cart.
                        </p>
                        <Link
                            to="/login"
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition inline-block"
                        >
                            Go to Login
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container mx-auto px-4">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
                        <div className="space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="h-32 bg-gray-300 rounded"></div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Shopping Cart</h1>

                {cart.items.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-md p-12 text-center">
                        <i className="ri-shopping-cart-line text-6xl text-gray-300 mb-4"></i>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h3>
                        <p className="text-gray-600 mb-6">
                            Add some products to your cart and they will appear here.
                        </p>
                        <Link
                            to="/products"
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition inline-block"
                        >
                            <i className="ri-shopping-bag-line mr-2"></i>
                            Continue Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="flex flex-col lg:flex-row gap-8">
                        {/* Cart Items */}
                        <div className="lg:w-2/3">
                            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                                <div className="px-6 py-4 border-b border-gray-200">
                                    <h2 className="text-lg font-semibold">
                                        Cart Items ({cart.items.length})
                                    </h2>
                                </div>
                                
                                <div className="divide-y divide-gray-200">
                                    {cart.items.map((item) => (
                                        <div key={item._id} className="p-6">
                                            <div className="flex flex-col md:flex-row md:items-center">
                                                {/* Product Image */}
                                                <div className="md:w-1/6 mb-4 md:mb-0">
                                                    <div className="w-24 h-24 rounded-lg overflow-hidden">
                                                        <img
                                                            src={item.product?.images?.[0] || 'https://via.placeholder.com/150'}
                                                            alt={item.product?.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                </div>
                                                
                                                {/* Product Details */}
                                                <div className="md:w-3/6 md:px-6">
                                                    <h3 className="font-semibold text-gray-900 hover:text-blue-600">
                                                        <Link to={`/products/${item.product?._id}`}>
                                                            {item.product?.name}
                                                        </Link>
                                                    </h3>
                                                    <p className="text-sm text-gray-600 mt-1">
                                                        Seller: {item.product?.storeName || item.seller?.storeName}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        Price: ${item.price.toFixed(2)}
                                                    </p>
                                                    {item.product?.stock !== undefined && (
                                                        <p className={`text-sm ${item.product.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                            {item.product.stock > 0 
                                                                ? `${item.product.stock} in stock` 
                                                                : 'Out of stock'}
                                                        </p>
                                                    )}
                                                </div>
                                                
                                                {/* Quantity Controls */}
                                                <div className="md:w-1/6 mt-4 md:mt-0">
                                                    <div className="flex items-center">
                                                        <button
                                                            onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                                                            disabled={item.quantity <= 1}
                                                            className="w-8 h-8 border border-gray-300 rounded-l flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                                                        >
                                                            <i className="ri-subtract-line"></i>
                                                        </button>
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            value={item.quantity}
                                                            onChange={(e) => {
                                                                const value = parseInt(e.target.value);
                                                                if (!isNaN(value) && value >= 1) {
                                                                    handleQuantityChange(item._id, value);
                                                                }
                                                            }}
                                                            className="w-12 h-8 border-t border-b border-gray-300 text-center"
                                                        />
                                                        <button
                                                            onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                                                            className="w-8 h-8 border border-gray-300 rounded-r flex items-center justify-center hover:bg-gray-100"
                                                        >
                                                            <i className="ri-add-line"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                                
                                                {/* Price and Remove */}
                                                <div className="md:w-1/6 mt-4 md:mt-0 text-right">
                                                    <div className="text-lg font-semibold text-gray-900">
                                                        ${(item.price * item.quantity).toFixed(2)}
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemoveItem(item._id)}
                                                        className="mt-2 text-red-600 hover:text-red-800 text-sm"
                                                    >
                                                        <i className="ri-delete-bin-line mr-1"></i>
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Continue Shopping */}
                            <div className="mt-6">
                                <Link
                                    to="/products"
                                    className="text-blue-600 hover:text-blue-800 flex items-center"
                                >
                                    <i className="ri-arrow-left-line mr-2"></i>
                                    Continue Shopping
                                </Link>
                            </div>
                        </div>
                        
                        {/* Order Summary */}
                        <div className="lg:w-1/3">
                            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                                <h2 className="text-lg font-semibold mb-6">Order Summary</h2>
                                
                                <div className="space-y-4">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Subtotal</span>
                                        <span className="font-medium">${cart.total?.toFixed(2) || '0.00'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Shipping</span>
                                        <span className="font-medium">$0.00</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Tax</span>
                                        <span className="font-medium">$0.00</span>
                                    </div>
                                    
                                    <div className="border-t border-gray-200 pt-4">
                                        <div className="flex justify-between text-lg font-bold">
                                            <span>Total</span>
                                            <span className="text-blue-600">${cart.total?.toFixed(2) || '0.00'}</span>
                                        </div>
                                    </div>
                                    
                                    <p className="text-sm text-gray-600 text-center mt-4">
                                        Shipping and taxes calculated at checkout
                                    </p>
                                    
                                    <button
                                        onClick={proceedToCheckout}
                                        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition mt-6"
                                    >
                                        Proceed to Checkout
                                    </button>
                                    
                                    <div className="mt-6 space-y-3">
                                        <div className="flex items-center text-sm text-gray-600">
                                            <i className="ri-shield-check-line text-green-600 mr-2"></i>
                                            <span>Secure checkout</span>
                                        </div>
                                        <div className="flex items-center text-sm text-gray-600">
                                            <i className="ri-refresh-line text-blue-600 mr-2"></i>
                                            <span>30-day return policy</span>
                                        </div>
                                        <div className="flex items-center text-sm text-gray-600">
                                            <i className="ri-customer-service-2-line text-purple-600 mr-2"></i>
                                            <span>Customer support</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;