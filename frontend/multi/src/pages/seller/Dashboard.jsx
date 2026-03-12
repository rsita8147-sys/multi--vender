import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const SellerDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    const [dashboardData, setDashboardData] = useState({
        seller: null,
        stats: {
            totalProducts: 0,
            totalOrders: 0,
            activeProducts: 0,
            lowStockProducts: 0,
            pendingOrders: 0,
            processingOrders: 0,
            shippedOrders: 0,
            deliveredOrders: 0,
            totalRevenue: 0,
            totalCommission: 0,
            netEarnings: 0,
            averageOrderValue: 0
        },
        recentOrders: [],
        monthlySales: [],
        topProducts: []
    });
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!user || user.role !== 'seller') {
            navigate('/');
            return;
        }
        fetchDashboardData();
    }, [user, navigate]);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const token = localStorage.getItem('token');
            const response = await fetch('/api/seller/dashboard', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch dashboard data');
            }
            
            const data = await response.json();
            setDashboardData(data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getStatusColor = (status) => {
        switch(status.toLowerCase()) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'processing': return 'bg-blue-100 text-blue-800';
            case 'shipped': return 'bg-purple-100 text-purple-800';
            case 'delivered': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container mx-auto px-4">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-300 rounded w-1/4 mb-8"></div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-32 bg-gray-300 rounded"></div>
                            ))}
                        </div>
                        <div className="h-64 bg-gray-300 rounded"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container mx-auto px-4">
                    <div className="bg-white rounded-lg shadow-md p-8 text-center">
                        <i className="ri-error-warning-line text-6xl text-red-500 mb-4"></i>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">Error Loading Dashboard</h3>
                        <p className="text-gray-600 mb-6">{error}</p>
                        <button
                            onClick={fetchDashboardData}
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                        >
                            Try Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const { seller, stats, recentOrders, monthlySales, topProducts } = dashboardData;

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                {/* Welcome Section */}
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">
                                Welcome back, {seller?.name}!
                            </h1>
                            <p className="text-gray-600">
                                Store: {seller?.storeName} • Commission Rate: {seller?.commissionRate || 10}%
                            </p>
                        </div>
                        <div className="mt-4 md:mt-0">
                            <button
                                onClick={fetchDashboardData}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center"
                            >
                                <i className="ri-refresh-line mr-2"></i>
                                Refresh Dashboard
                            </button>
                        </div>
                    </div>
                    
                    {seller && !seller.isApproved && (
                        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <div className="flex items-center">
                                <i className="ri-time-line text-yellow-600 text-xl mr-3"></i>
                                <div>
                                    <p className="font-medium text-yellow-800">Account Pending Approval</p>
                                    <p className="text-yellow-700 text-sm">
                                        Your seller account is waiting for admin approval. You can add products, but they won't be visible to buyers until approved.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Revenue */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Revenue</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {formatCurrency(stats.totalRevenue)}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Lifetime</p>
                            </div>
                            <div className="bg-green-100 p-3 rounded-lg">
                                <i className="ri-money-dollar-circle-line text-2xl text-green-600"></i>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Net Earnings:</span>
                                <span className="font-medium text-green-600">
                                    {formatCurrency(stats.netEarnings)}
                                </span>
                            </div>
                            <div className="flex justify-between text-sm mt-1">
                                <span className="text-gray-600">Commission:</span>
                                <span className="font-medium text-red-600">
                                    {formatCurrency(stats.totalCommission)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Total Orders */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Orders</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {stats.totalOrders}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Processed</p>
                            </div>
                            <div className="bg-blue-100 p-3 rounded-lg">
                                <i className="ri-shopping-cart-line text-2xl text-blue-600"></i>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="grid grid-cols-2 gap-2">
                                <div className="text-center">
                                    <div className="text-sm font-medium text-blue-600">
                                        {stats.pendingOrders}
                                    </div>
                                    <div className="text-xs text-gray-600">Pending</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-sm font-medium text-green-600">
                                        {stats.deliveredOrders}
                                    </div>
                                    <div className="text-xs text-gray-600">Delivered</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Products */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Products</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {stats.totalProducts}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Listed</p>
                            </div>
                            <div className="bg-purple-100 p-3 rounded-lg">
                                <i className="ri-shopping-bag-line text-2xl text-purple-600"></i>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="grid grid-cols-2 gap-2">
                                <div className="text-center">
                                    <div className="text-sm font-medium text-green-600">
                                        {stats.activeProducts}
                                    </div>
                                    <div className="text-xs text-gray-600">Active</div>
                                </div>
                                <div className="text-center">
                                    <div className="text-sm font-medium text-yellow-600">
                                        {stats.lowStockProducts}
                                    </div>
                                    <div className="text-xs text-gray-600">Low Stock</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Average Order Value */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Avg Order Value</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {formatCurrency(stats.averageOrderValue)}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Per order</p>
                            </div>
                            <div className="bg-orange-100 p-3 rounded-lg">
                                <i className="ri-bar-chart-line text-2xl text-orange-600"></i>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Processing:</span>
                                    <span className="font-medium">{stats.processingOrders}</span>
                                </div>
                                <div className="flex justify-between mt-1">
                                    <span className="text-gray-600">Shipped:</span>
                                    <span className="font-medium">{stats.shippedOrders}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <Link 
                        to="/seller/products/add" 
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                    >
                        <div className="flex items-center">
                            <div className="bg-blue-100 p-3 rounded-lg mr-4">
                                <i className="ri-add-line text-2xl text-blue-600"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Add New Product</h3>
                                <p className="text-sm text-gray-600">List a new product for sale</p>
                            </div>
                        </div>
                    </Link>

                    <Link 
                        to="/seller/orders" 
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                    >
                        <div className="flex items-center">
                            <div className="bg-green-100 p-3 rounded-lg mr-4">
                                <i className="ri-list-check text-2xl text-green-600"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Manage Orders</h3>
                                <p className="text-sm text-gray-600">View and process orders</p>
                            </div>
                        </div>
                    </Link>

                    <Link 
                        to="/seller/products" 
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                    >
                        <div className="flex items-center">
                            <div className="bg-purple-100 p-3 rounded-lg mr-4">
                                <i className="ri-settings-4-line text-2xl text-purple-600"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Manage Products</h3>
                                <p className="text-sm text-gray-600">Update products and stock</p>
                            </div>
                        </div>
                    </Link>
                </div>

                {/* Recent Orders & Top Products */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    {/* Recent Orders */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-md overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-gray-800">Recent Orders</h3>
                                <Link to="/seller/orders" className="text-blue-600 text-sm hover:text-blue-800">
                                    View All →
                                </Link>
                            </div>
                            
                            {recentOrders.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Order ID
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Customer
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Amount
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Date
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {recentOrders.map((order) => (
                                                <tr key={order.orderId}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                        #{order.orderId}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {order.buyer?.name || 'Customer'}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                        {formatCurrency(order.totalAmount)}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                        {formatDate(order.createdAt)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-8 text-center">
                                    <i className="ri-shopping-cart-line text-4xl text-gray-300 mb-4"></i>
                                    <p className="text-gray-600">No recent orders</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Top Products */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Products</h3>
                            
                            {topProducts.length > 0 ? (
                                <div className="space-y-4">
                                    {topProducts.map((product, index) => (
                                        <div key={product._id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                                            <div className="flex items-center">
                                                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                                                    <span className="text-sm font-semibold text-gray-700">#{index + 1}</span>
                                                </div>
                                                <div>
                                                    <p className="font-medium text-gray-800 text-sm">
                                                        {product.productName}
                                                    </p>
                                                    <p className="text-xs text-gray-600">
                                                        Sold: {product.totalSold} units
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-semibold text-green-600">
                                                    {formatCurrency(product.totalRevenue)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center p-4">
                                    <i className="ri-bar-chart-line text-4xl text-gray-300 mb-4"></i>
                                    <p className="text-gray-600">No sales data yet</p>
                                </div>
                            )}
                        </div>

                        {/* Performance Stats */}
                        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Performance</h3>
                            <div className="space-y-3">
                                <div>
                                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                                        <span>Order Completion Rate</span>
                                        <span>
                                            {stats.totalOrders > 0 
                                                ? `${Math.round((stats.deliveredOrders / stats.totalOrders) * 100)}%`
                                                : '0%'
                                            }
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div 
                                            className="bg-green-600 h-2 rounded-full" 
                                            style={{ 
                                                width: `${stats.totalOrders > 0 ? (stats.deliveredOrders / stats.totalOrders * 100) : 0}%` 
                                            }}
                                        ></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                                        <span>Active Products Rate</span>
                                        <span>
                                            {stats.totalProducts > 0 
                                                ? `${Math.round((stats.activeProducts / stats.totalProducts) * 100)}%`
                                                : '0%'
                                            }
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div 
                                            className="bg-blue-600 h-2 rounded-full" 
                                            style={{ 
                                                width: `${stats.totalProducts > 0 ? (stats.activeProducts / stats.totalProducts * 100) : 0}%` 
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Monthly Sales Chart */}
                {monthlySales.length > 0 && (
                    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold text-gray-800">Monthly Sales (Last 6 Months)</h3>
                        </div>
                        
                        <div className="h-64">
                            <div className="flex h-full items-end space-x-4">
                                {monthlySales.map((month, index) => {
                                    const maxSales = Math.max(...monthlySales.map(m => m.sales));
                                    const height = maxSales > 0 ? (month.sales / maxSales) * 100 : 0;
                                    
                                    return (
                                        <div key={index} className="flex-1 flex flex-col items-center">
                                            <div 
                                                className="w-full bg-gradient-to-t from-blue-500 to-blue-600 rounded-t-lg"
                                                style={{ height: `${height}%` }}
                                            ></div>
                                            <div className="text-xs text-gray-600 mt-2">
                                                {month.month.split('-')[1]}
                                            </div>
                                            <div className="text-sm font-semibold mt-1">
                                                {formatCurrency(month.sales)}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {month.orders} orders
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* Tips Section */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-blue-50 rounded-lg p-6">
                        <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                            <i className="ri-lightbulb-flash-line mr-2"></i>
                            Tips for Success
                        </h4>
                        <ul className="text-blue-700 space-y-2">
                            <li className="flex items-start">
                                <i className="ri-check-line mt-1 mr-2"></i>
                                <span>Keep product descriptions detailed and accurate</span>
                            </li>
                            <li className="flex items-start">
                                <i className="ri-check-line mt-1 mr-2"></i>
                                <span>Update stock levels regularly</span>
                            </li>
                            <li className="flex items-start">
                                <i className="ri-check-line mt-1 mr-2"></i>
                                <span>Process orders within 24 hours</span>
                            </li>
                            <li className="flex items-start">
                                <i className="ri-check-line mt-1 mr-2"></i>
                                <span>Use high-quality product images</span>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-green-50 rounded-lg p-6">
                        <h4 className="font-semibold text-green-800 mb-3 flex items-center">
                            <i className="ri-bar-chart-line mr-2"></i>
                            Quick Stats
                        </h4>
                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-sm text-green-700 mb-1">
                                    <span>Commission Rate</span>
                                    <span>{seller?.commissionRate || 10}%</span>
                                </div>
                                <div className="w-full bg-green-200 rounded-full h-2">
                                    <div 
                                        className="bg-green-600 h-2 rounded-full" 
                                        style={{ width: `${seller?.commissionRate || 10}%` }}
                                    ></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm text-green-700 mb-1">
                                    <span>Conversion Rate</span>
                                    <span>
                                        {stats.totalProducts > 0 
                                            ? `${Math.round((stats.totalOrders / stats.totalProducts) * 100)}%`
                                            : '0%'
                                        }
                                    </span>
                                </div>
                                <div className="w-full bg-green-200 rounded-full h-2">
                                    <div 
                                        className="bg-green-600 h-2 rounded-full" 
                                        style={{ 
                                            width: `${stats.totalProducts > 0 ? Math.min((stats.totalOrders / stats.totalProducts) * 100, 100) : 0}%` 
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SellerDashboard;