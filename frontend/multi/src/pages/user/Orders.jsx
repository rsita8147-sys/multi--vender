import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/buyer/orders', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setOrders(data.orders || []);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getStatusColor = (status) => {
        switch(status.toLowerCase()) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'processing': return 'bg-blue-100 text-blue-800';
            case 'shipped': return 'bg-purple-100 text-purple-800';
            case 'delivered': return 'bg-green-100 text-green-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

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
                <h1 className="text-3xl font-bold text-gray-900 mb-8">My Orders</h1>

                {orders.length === 0 ? (
                    <div className="bg-white rounded-lg shadow-md p-12 text-center">
                        <i className="ri-shopping-bag-line text-6xl text-gray-300 mb-4"></i>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">No orders yet</h3>
                        <p className="text-gray-600 mb-6">
                            When you place orders, they will appear here.
                        </p>
                        <Link
                            to="/products"
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition inline-block"
                        >
                            Start Shopping
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map((order) => (
                            <div key={order._id} className="bg-white rounded-lg shadow-md overflow-hidden">
                                <div className="p-6">
                                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                Order #{order.orderId}
                                            </h3>
                                            <p className="text-sm text-gray-600">
                                                Placed on {formatDate(order.createdAt)}
                                            </p>
                                        </div>
                                        <div className="mt-2 md:mt-0">
                                            <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${getStatusColor(order.orderStatus)}`}>
                                                {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div className="border-t border-gray-200 pt-4">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div>
                                                <h4 className="font-medium text-gray-700 mb-2">Total Amount</h4>
                                                <p className="text-2xl font-bold text-blue-600">
                                                    ${order.totalAmount?.toFixed(2)}
                                                </p>
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-gray-700 mb-2">Items</h4>
                                                <p className="text-gray-900">
                                                    {order.items?.length || 0} item{order.items?.length !== 1 ? 's' : ''}
                                                </p>
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-gray-700 mb-2">Payment</h4>
                                                <p className="text-gray-900">
                                                    {order.paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' : order.paymentMethod}
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="mt-4">
                                            <h4 className="font-medium text-gray-700 mb-2">Order Items</h4>
                                            <div className="space-y-2">
                                                {order.items?.slice(0, 3).map((item, idx) => (
                                                    <div key={idx} className="flex items-center text-sm">
                                                        <span className="text-gray-600 mr-2">{item.quantity}x</span>
                                                        <span className="text-gray-900">{item.name}</span>
                                                        <span className="ml-auto text-gray-600">${item.price.toFixed(2)} each</span>
                                                    </div>
                                                ))}
                                                {order.items?.length > 3 && (
                                                    <p className="text-sm text-gray-500">
                                                        +{order.items.length - 3} more items
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        
                                        <div className="mt-6 flex justify-end">
                                            <button
                                                onClick={() => alert(`Order details for ${order.orderId}`)}
                                                className="text-blue-600 hover:text-blue-800 font-medium"
                                            >
                                                View Order Details →
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Orders;