import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SellerOrders = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { user } = useAuth();
    
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        processing: 0,
        shipped: 0,
        delivered: 0
    });
    
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');

    useEffect(() => {
        fetchOrders();
    }, [currentPage, statusFilter]);

  const fetchOrders = async () => {
    try {
        setLoading(true);
        const token = localStorage.getItem('token');
        
        let url = `/api/seller/orders?page=${currentPage}&limit=10`;
        if (statusFilter) {
            url += `&status=${statusFilter}`;
        }
        
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error('Failed to fetch orders');
        }
        
        const data = await response.json();
        setOrders(data.orders || []);
        setTotalPages(data.totalPages || 1);
        
        // Fetch stats from dashboard endpoint
        fetchStats();
    } catch (error) {
        console.error('Error fetching orders:', error);
        alert('Failed to load orders. Please try again.');
    } finally {
        setLoading(false);
    }
};

const fetchStats = async () => {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/seller/dashboard', {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            setStats({
                total: data.stats.totalOrders || 0,
                pendingOrders: data.stats.pendingOrders || 0,
                processingOrders: data.stats.processingOrders || 0,
                shippedOrders: data.stats.shippedOrders || 0,
                deliveredOrders: data.stats.deliveredOrders || 0
            });
        }
    } catch (error) {
        console.error('Error fetching stats:', error);
    }
};
    const handleStatusChange = async (orderId, newStatus) => {
        if (!window.confirm(`Change order status to ${newStatus}?`)) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/seller/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                alert('Order status updated successfully!');
                fetchOrders(); // Refresh the orders list
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to update status');
            }
        } catch (error) {
            console.error('Error updating order status:', error);
            alert(`Error: ${error.message}`);
        }
    };

    const handleFilterChange = (status) => {
        setStatusFilter(status);
        setCurrentPage(1);
        
        // Update URL parameters
        const params = new URLSearchParams();
        if (status) {
            params.set('status', status);
        }
        setSearchParams(params);
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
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

    const getStatusOptions = (currentStatus) => {
        const statusFlow = {
            'pending': ['processing', 'cancelled'],
            'processing': ['shipped', 'cancelled'],
            'shipped': ['delivered'],
            'delivered': [],
            'cancelled': []
        };
        
        return statusFlow[currentStatus] || [];
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Management</h1>
                    <p className="text-gray-600">Manage and track customer orders</p>
                </div>

                {/* Stats Overview */}
               <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
    <div className="bg-white rounded-lg shadow p-4 text-center">
        <div className="text-2xl font-bold text-gray-800">{stats.total || 0}</div>
        <div className="text-sm text-gray-600">Total Orders</div>
    </div>
    <div className="bg-white rounded-lg shadow p-4 text-center">
        <div className="text-2xl font-bold text-yellow-600">{stats.pendingOrders || 0}</div>
        <div className="text-sm text-gray-600">Pending</div>
    </div>
    <div className="bg-white rounded-lg shadow p-4 text-center">
        <div className="text-2xl font-bold text-blue-600">{stats.processingOrders || 0}</div>
        <div className="text-sm text-gray-600">Processing</div>
    </div>
    <div className="bg-white rounded-lg shadow p-4 text-center">
        <div className="text-2xl font-bold text-purple-600">{stats.shippedOrders || 0}</div>
        <div className="text-sm text-gray-600">Shipped</div>
    </div>
    <div className="bg-white rounded-lg shadow p-4 text-center">
        <div className="text-2xl font-bold text-green-600">{stats.deliveredOrders || 0}</div>
        <div className="text-sm text-gray-600">Delivered</div>
    </div>
</div>

                {/* Filters */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-semibold mb-3">Filter Orders</h3>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => handleFilterChange('')}
                                    className={`px-4 py-2 rounded-lg ${!statusFilter ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    All Orders
                                </button>
                                <button
                                    onClick={() => handleFilterChange('pending')}
                                    className={`px-4 py-2 rounded-lg ${statusFilter === 'pending' ? 'bg-yellow-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    Pending
                                </button>
                                <button
                                    onClick={() => handleFilterChange('processing')}
                                    className={`px-4 py-2 rounded-lg ${statusFilter === 'processing' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    Processing
                                </button>
                                <button
                                    onClick={() => handleFilterChange('shipped')}
                                    className={`px-4 py-2 rounded-lg ${statusFilter === 'shipped' ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    Shipped
                                </button>
                                <button
                                    onClick={() => handleFilterChange('delivered')}
                                    className={`px-4 py-2 rounded-lg ${statusFilter === 'delivered' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    Delivered
                                </button>
                            </div>
                        </div>
                        
                        <div className="text-right">
                            <p className="text-sm text-gray-600">
                                Showing {orders.length} orders
                                {statusFilter && ` (${statusFilter})`}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Orders Table */}
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    {loading ? (
                        <div className="p-8">
                            <div className="animate-pulse space-y-4">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="h-16 bg-gray-300 rounded"></div>
                                ))}
                            </div>
                        </div>
                    ) : orders.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Order Details
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Customer
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Items
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Amount
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white divide-y divide-gray-200">
                                        {orders.map((order) => (
                                            <tr key={order._id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            #{order.orderId}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {formatDate(order.createdAt)}
                                                        </div>
                                                        <div className="text-xs text-gray-400 mt-1">
                                                            Payment: {order.paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' : order.paymentMethod}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {order.buyer ? (
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {order.buyer.name}
                                                            </div>
                                                            <div className="text-sm text-gray-500">
                                                                {order.buyer.email}
                                                            </div>
                                                            {order.buyer.phone && (
                                                                <div className="text-sm text-gray-500">
                                                                    {order.buyer.phone}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-sm text-gray-500">Customer info not available</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-900">
                                                        {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                                                    </div>
                                                    <div className="text-xs text-gray-500 mt-1 max-w-xs">
                                                        {order.items.slice(0, 2).map((item, idx) => (
                                                            <div key={idx}>
                                                                {item.quantity}x {item.name}
                                                            </div>
                                                        ))}
                                                        {order.items.length > 2 && (
                                                            <div>+{order.items.length - 2} more items</div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        ${order.totalAmount?.toFixed(2) || '0.00'}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        Commission: ${order.commission?.toFixed(2) || '0.00'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                                                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col space-y-2">
                                                        {/* Status Update Dropdown */}
                                                        {getStatusOptions(order.status).length > 0 && (
                                                            <select
                                                                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                                                className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                defaultValue=""
                                                            >
                                                                <option value="" disabled>Update Status</option>
                                                                {getStatusOptions(order.status).map((status) => (
                                                                    <option key={status} value={status}>
                                                                        Mark as {status}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                        )}
                                                        
                                                        {/* View Details Button */}
                                                        <button
                                                            onClick={() => alert(`Order details for ${order.orderId}`)}
                                                            className="text-sm text-blue-600 hover:text-blue-900 text-left"
                                                        >
                                                            <i className="ri-eye-line mr-1"></i>
                                                            View Details
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div className="px-6 py-4 border-t border-gray-200">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm text-gray-700">
                                            Page <span className="font-medium">{currentPage}</span> of{' '}
                                            <span className="font-medium">{totalPages}</span>
                                        </div>
                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => handlePageChange(currentPage - 1)}
                                                disabled={currentPage === 1}
                                                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                            >
                                                Previous
                                            </button>
                                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                let pageNum;
                                                if (totalPages <= 5) {
                                                    pageNum = i + 1;
                                                } else if (currentPage <= 3) {
                                                    pageNum = i + 1;
                                                } else if (currentPage >= totalPages - 2) {
                                                    pageNum = totalPages - 4 + i;
                                                } else {
                                                    pageNum = currentPage - 2 + i;
                                                }
                                                
                                                return (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => handlePageChange(pageNum)}
                                                        className={`px-3 py-1 border rounded text-sm ${currentPage === pageNum ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            })}
                                            <button
                                                onClick={() => handlePageChange(currentPage + 1)}
                                                disabled={currentPage === totalPages}
                                                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="p-12 text-center">
                            <i className="ri-shopping-cart-line text-6xl text-gray-300 mb-4"></i>
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">No orders found</h3>
                            <p className="text-gray-600 mb-6">
                                {statusFilter 
                                    ? `You don't have any ${statusFilter} orders yet.`
                                    : "You haven't received any orders yet. Start promoting your products!"}
                            </p>
                            <Link
                                to="/seller/products"
                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition inline-block"
                            >
                                <i className="ri-shopping-bag-line mr-2"></i>
                                Manage Products
                            </Link>
                        </div>
                    )}
                </div>

                {/* Order Processing Guide */}
                <div className="mt-8 bg-blue-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
                        <i className="ri-guide-line mr-2"></i>
                        Order Processing Guide
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                <i className="ri-time-line text-blue-600 text-xl"></i>
                            </div>
                            <h4 className="font-medium text-blue-800">1. Pending</h4>
                            <p className="text-sm text-blue-700">Order received, waiting for processing</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                <i className="ri-settings-3-line text-blue-600 text-xl"></i>
                            </div>
                            <h4 className="font-medium text-blue-800">2. Processing</h4>
                            <p className="text-sm text-blue-700">Preparing order for shipment</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                <i className="ri-truck-line text-blue-600 text-xl"></i>
                            </div>
                            <h4 className="font-medium text-blue-800">3. Shipped</h4>
                            <p className="text-sm text-blue-700">Order dispatched to customer</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                <i className="ri-checkbox-circle-line text-blue-600 text-xl"></i>
                            </div>
                            <h4 className="font-medium text-blue-800">4. Delivered</h4>
                            <p className="text-sm text-blue-700">Order successfully delivered</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SellerOrders;