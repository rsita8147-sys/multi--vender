import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const Checkout = () => {
    const { cart, clearCart } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        shippingAddress: {
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: '',
            phone: ''
        }
    });
    
    const [loading, setLoading] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [orderDetails, setOrderDetails] = useState(null);

    useEffect(() => {
        if (user?.address) {
            setFormData({
                shippingAddress: {
                    street: user.address.street || '',
                    city: user.address.city || '',
                    state: user.address.state || '',
                    zipCode: user.address.zipCode || '',
                    country: user.address.country || '',
                    phone: user.phone || ''
                }
            });
        }
        
        if (cart.items.length === 0 && !orderSuccess) {
            navigate('/cart');
        }
    }, [user, cart, navigate, orderSuccess]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        if (name.startsWith('shippingAddress.')) {
            const field = name.split('.')[1];
            setFormData({
                ...formData,
                shippingAddress: {
                    ...formData.shippingAddress,
                    [field]: value
                }
            });
        } else {
            setFormData({
                ...formData,
                [name]: value
            });
        }
    };

    const validateForm = () => {
        const requiredFields = ['street', 'city', 'state', 'zipCode', 'country', 'phone'];
        const missingFields = requiredFields.filter(
            field => !formData.shippingAddress[field]?.trim()
        );
        
        if (missingFields.length > 0) {
            alert(`Please fill in all required fields: ${missingFields.join(', ')}`);
            return false;
        }
        
        if (!formData.shippingAddress.phone.match(/^[\+]?[1-9][\d]{0,15}$/)) {
            alert('Please enter a valid phone number');
            return false;
        }
        
        return true;
    };

    const handlePlaceOrder = async () => {
        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/buyer/orders', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    shippingAddress: formData.shippingAddress
                })
            });

            const data = await response.json();

            if (response.ok) {
                setOrderSuccess(true);
                setOrderDetails(data.order);
                clearCart();
                
                // In a real app, you'd redirect to order confirmation page
                setTimeout(() => {
                    navigate('/orders');
                }, 5000);
            } else {
                throw new Error(data.message || 'Failed to place order');
            }
        } catch (error) {
            console.error('Order error:', error);
            alert(`Error: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const goBackToCart = () => {
        navigate('/cart');
    };

    if (orderSuccess) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container mx-auto px-4">
                    <div className="max-w-2xl mx-auto">
                        <div className="bg-white rounded-lg shadow-md p-8 text-center">
                            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <i className="ri-checkbox-circle-line text-4xl text-green-600"></i>
                            </div>
                            
                            <h1 className="text-3xl font-bold text-gray-900 mb-4">
                                Order Confirmed!
                            </h1>
                            
                            <p className="text-gray-600 mb-6">
                                Thank you for your order. Your order has been successfully placed.
                            </p>
                            
                            {orderDetails && (
                                <div className="bg-gray-50 rounded-lg p-6 mb-6">
                                    <h3 className="font-semibold text-gray-800 mb-3">Order Details</h3>
                                    <div className="space-y-2 text-left">
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Order ID:</span>
                                            <span className="font-medium">{orderDetails.orderId}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Total Amount:</span>
                                            <span className="font-medium">${orderDetails.totalAmount?.toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Payment Method:</span>
                                            <span className="font-medium">Cash on Delivery</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Status:</span>
                                            <span className="font-medium text-yellow-600">Pending</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                            
                            <div className="space-y-4">
                                <button
                                    onClick={() => navigate('/orders')}
                                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
                                >
                                    View My Orders
                                </button>
                                
                                <button
                                    onClick={() => navigate('/products')}
                                    className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition"
                                >
                                    Continue Shopping
                                </button>
                            </div>
                            
                            <p className="text-sm text-gray-500 mt-6">
                                You will be redirected to your orders page in 5 seconds...
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                <h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>
                
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Checkout Form */}
                    <div className="lg:w-2/3">
                        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                            <h2 className="text-xl font-semibold mb-6 flex items-center">
                                <i className="ri-map-pin-line text-blue-600 mr-2"></i>
                                Shipping Address
                            </h2>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Street Address *
                                    </label>
                                    <input
                                        type="text"
                                        name="shippingAddress.street"
                                        value={formData.shippingAddress.street}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="123 Main St"
                                    />
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            City *
                                        </label>
                                        <input
                                            type="text"
                                            name="shippingAddress.city"
                                            value={formData.shippingAddress.city}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="New York"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            State/Province *
                                        </label>
                                        <input
                                            type="text"
                                            name="shippingAddress.state"
                                            value={formData.shippingAddress.state}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="NY"
                                        />
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            ZIP/Postal Code *
                                        </label>
                                        <input
                                            type="text"
                                            name="shippingAddress.zipCode"
                                            value={formData.shippingAddress.zipCode}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="10001"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Country *
                                        </label>
                                        <input
                                            type="text"
                                            name="shippingAddress.country"
                                            value={formData.shippingAddress.country}
                                            onChange={handleChange}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="United States"
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Phone Number *
                                    </label>
                                    <input
                                        type="tel"
                                        name="shippingAddress.phone"
                                        value={formData.shippingAddress.phone}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="+1 (555) 123-4567"
                                    />
                                </div>
                            </div>
                        </div>
                        
                        {/* Payment Method */}
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h2 className="text-xl font-semibold mb-6 flex items-center">
                                <i className="ri-bank-card-line text-blue-600 mr-2"></i>
                                Payment Method
                            </h2>
                            
                            <div className="p-4 border border-blue-300 rounded-lg bg-blue-50">
                                <div className="flex items-center">
                                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                                        <i className="ri-money-dollar-circle-line text-2xl text-blue-600"></i>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-blue-800">Cash on Delivery</h3>
                                        <p className="text-sm text-blue-700">
                                            Pay when you receive your order
                                        </p>
                                    </div>
                                </div>
                            </div>
                            
                            <p className="text-sm text-gray-600 mt-4">
                                Note: You will pay the delivery person when you receive your order.
                            </p>
                        </div>
                    </div>
                    
                    {/* Order Summary */}
                    <div className="lg:w-1/3">
                        <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
                            <h2 className="text-xl font-semibold mb-6">Order Summary</h2>
                            
                            {/* Cart Items Preview */}
                            <div className="mb-6 max-h-64 overflow-y-auto">
                                {cart.items.map((item) => (
                                    <div key={item._id} className="flex items-center mb-4 last:mb-0">
                                        <div className="w-16 h-16 rounded overflow-hidden flex-shrink-0">
                                            <img
                                                src={item.product?.images?.[0] || 'https://via.placeholder.com/150'}
                                                alt={item.product?.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="ml-4 flex-1">
                                            <h4 className="text-sm font-medium text-gray-900">
                                                {item.product?.name}
                                            </h4>
                                            <p className="text-sm text-gray-600">
                                                {item.quantity} × ${item.price.toFixed(2)}
                                            </p>
                                        </div>
                                        <div className="text-sm font-medium">
                                            ${(item.price * item.quantity).toFixed(2)}
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            {/* Order Totals */}
                            <div className="border-t border-gray-200 pt-4 space-y-3">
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
                                
                                <div className="border-t border-gray-200 pt-3">
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>Total</span>
                                        <span className="text-blue-600">${cart.total?.toFixed(2) || '0.00'}</span>
                                    </div>
                                </div>
                            </div>
                            
                            {/* Terms and Conditions */}
                            <div className="mt-6">
                                <div className="flex items-start">
                                    <input
                                        type="checkbox"
                                        id="terms"
                                        className="mt-1 mr-2"
                                        required
                                    />
                                    <label htmlFor="terms" className="text-sm text-gray-600">
                                        I agree to the{' '}
                                        <a href="#" className="text-blue-600 hover:underline">
                                            Terms and Conditions
                                        </a>{' '}
                                        and confirm that I have read the{' '}
                                        <a href="#" className="text-blue-600 hover:underline">
                                            Privacy Policy
                                        </a>
                                    </label>
                                </div>
                            </div>
                            
                            {/* Action Buttons */}
                            <div className="mt-6 space-y-3">
                                <button
                                    onClick={handlePlaceOrder}
                                    disabled={loading || cart.items.length === 0}
                                    className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                                >
                                    {loading ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                            Processing Order...
                                        </>
                                    ) : (
                                        <>
                                            <i className="ri-check-line mr-2"></i>
                                            Place Order (Cash on Delivery)
                                        </>
                                    )}
                                </button>
                                
                                <button
                                    onClick={goBackToCart}
                                    className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition"
                                >
                                    Back to Cart
                                </button>
                            </div>
                            
                            {/* Security Info */}
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <div className="flex items-center text-sm text-gray-600">
                                    <i className="ri-shield-check-line text-green-600 mr-2"></i>
                                    <span>Your payment information is secure</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;