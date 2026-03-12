import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalSellers: 0,
        totalBuyers: 0,
        totalProducts: 0,
        totalOrders: 0,
        pendingSellers: 0,
        totalRevenue: 0,
        totalCommission: 0,
        averageOrderValue: 0
    });
    
    const [recentOrders, setRecentOrders] = useState([]);
    const [monthlySales, setMonthlySales] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/admin/dashboard/stats', {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setStats(data.stats);
                setRecentOrders(data.recentOrders || []);
                setMonthlySales(data.monthlySales || []);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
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

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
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

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                {/* Welcome Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Welcome back, Admin!
                    </h1>
                    <p className="text-gray-600">
                        Here's an overview of your marketplace.
                    </p>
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
                            <p className="text-sm text-gray-600">
                                Commission: {formatCurrency(stats.totalCommission)}
                            </p>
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
                            <p className="text-sm text-gray-600">
                                Avg Order: {formatCurrency(stats.averageOrderValue)}
                            </p>
                        </div>
                    </div>

                    {/* Total Users */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Users</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {stats.totalSellers + stats.totalBuyers}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Registered</p>
                            </div>
                            <div className="bg-purple-100 p-3 rounded-lg">
                                <i className="ri-user-line text-2xl text-purple-600"></i>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Sellers: {stats.totalSellers}</span>
                                <span className="text-gray-600">Buyers: {stats.totalBuyers}</span>
                            </div>
                        </div>
                    </div>

                    {/* Products & Pending */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Products</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {stats.totalProducts}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">Listed</p>
                            </div>
                            <div className="bg-yellow-100 p-3 rounded-lg">
                                <i className="ri-shopping-bag-line text-2xl text-yellow-600"></i>
                            </div>
                        </div>
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <div className="flex justify-between">
                                <Link 
                                    to="/admin/sellers?status=pending" 
                                    className="text-yellow-600 hover:text-yellow-800 text-sm"
                                >
                                    {stats.pendingSellers} Pending Sellers
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <Link 
                        to="/admin/sellers" 
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                    >
                        <div className="flex items-center">
                            <div className="bg-blue-100 p-3 rounded-lg mr-4">
                                <i className="ri-store-line text-2xl text-blue-600"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Manage Sellers</h3>
                                <p className="text-sm text-gray-600">Approve/reject sellers</p>
                            </div>
                        </div>
                    </Link>

                    <Link 
                        to="/admin/products" 
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                    >
                        <div className="flex items-center">
                            <div className="bg-green-100 p-3 rounded-lg mr-4">
                                <i className="ri-shopping-bag-line text-2xl text-green-600"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Manage Products</h3>
                                <p className="text-sm text-gray-600">View all products</p>
                            </div>
                        </div>
                    </Link>

                    <Link 
                        to="/admin/orders" 
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                    >
                        <div className="flex items-center">
                            <div className="bg-purple-100 p-3 rounded-lg mr-4">
                                <i className="ri-list-check text-2xl text-purple-600"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Manage Orders</h3>
                                <p className="text-sm text-gray-600">View all orders</p>
                            </div>
                        </div>
                    </Link>

                    <Link 
                        to="/admin/buyers" 
                        className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition"
                    >
                        <div className="flex items-center">
                            <div className="bg-orange-100 p-3 rounded-lg mr-4">
                                <i className="ri-user-settings-line text-2xl text-orange-600"></i>
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-800">Manage Users</h3>
                                <p className="text-sm text-gray-600">View all users</p>
                            </div>
                        </div>
                    </Link>
                </div>

                {/* Recent Orders & Stats */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                    {/* Recent Orders */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-md overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                                <h3 className="text-lg font-semibold text-gray-800">Recent Orders</h3>
                                <Link to="/admin/orders" className="text-blue-600 text-sm hover:text-blue-800">
                                    View All →
                                </Link>
                            </div>
                            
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
                                        {recentOrders.slice(0, 5).map((order) => (
                                            <tr key={order._id}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    #{order.orderId}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {order.buyer?.name || 'N/A'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {formatCurrency(order.totalAmount)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(order.orderStatus)}`}>
                                                        {order.orderStatus}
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
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Platform Stats</h3>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                                        <span>Order Completion Rate</span>
                                        <span>98%</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '98%' }}></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                                        <span>Active Sellers</span>
                                        <span>{stats.totalSellers - stats.pendingSellers}/{stats.totalSellers}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div 
                                            className="bg-blue-600 h-2 rounded-full" 
                                            style={{ 
                                                width: `${stats.totalSellers > 0 ? ((stats.totalSellers - stats.pendingSellers) / stats.totalSellers * 100) : 0}%` 
                                            }}
                                        ></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm text-gray-600 mb-1">
                                        <span>Active Products</span>
                                        <span>{stats.totalProducts}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '100%' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pending Actions */}
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Pending Actions</h3>
                            <div className="space-y-3">
                                {stats.pendingSellers > 0 ? (
                                    <Link 
                                        to="/admin/sellers?status=pending"
                                        className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition"
                                    >
                                        <div className="flex items-center">
                                            <div className="bg-yellow-100 p-2 rounded-lg mr-3">
                                                <i className="ri-time-line text-yellow-600"></i>
                                            </div>
                                            <div>
                                                <p className="font-medium text-yellow-800">Pending Sellers</p>
                                                <p className="text-sm text-yellow-700">{stats.pendingSellers} need approval</p>
                                            </div>
                                        </div>
                                        <i className="ri-arrow-right-s-line text-yellow-600"></i>
                                    </Link>
                                ) : (
                                    <div className="text-center p-4 bg-green-50 rounded-lg">
                                        <i className="ri-checkbox-circle-line text-2xl text-green-600 mb-2"></i>
                                        <p className="text-green-700">No pending actions</p>
                                    </div>
                                )}
                                
                                <div className="p-3 bg-blue-50 rounded-lg">
                                    <div className="flex items-center">
                                        <div className="bg-blue-100 p-2 rounded-lg mr-3">
                                            <i className="ri-bar-chart-line text-blue-600"></i>
                                        </div>
                                        <div>
                                            <p className="font-medium text-blue-800">Monthly Target</p>
                                            <p className="text-sm text-blue-700">85% completed</p>
                                        </div>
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
                            <h3 className="text-lg font-semibold text-gray-800">Monthly Sales</h3>
                            <div className="flex space-x-2">
                                <button className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded">
                                    Last 6 Months
                                </button>
                            </div>
                        </div>
                        
                        <div className="h-64">
                            <div className="flex h-full items-end space-x-4">
                                {monthlySales.map((month, index) => {
                                    const maxSales = Math.max(...monthlySales.map(m => m.sales));
                                    const height = (month.sales / maxSales) * 100;
                                    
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
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* Admin Tools */}
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Admin Tools</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
                            <i className="ri-settings-3-line text-blue-600 text-xl mb-2"></i>
                            <h4 className="font-medium text-gray-800">Platform Settings</h4>
                            <p className="text-sm text-gray-600">Configure marketplace settings</p>
                        </button>
                        
                        <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
                            <i className="ri-bar-chart-box-line text-green-600 text-xl mb-2"></i>
                            <h4 className="font-medium text-gray-800">Analytics Reports</h4>
                            <p className="text-sm text-gray-600">Generate detailed reports</p>
                        </button>
                        
                        <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left">
                            <i className="ri-megaphone-line text-purple-600 text-xl mb-2"></i>
                            <h4 className="font-medium text-gray-800">Announcements</h4>
                            <p className="text-sm text-gray-600">Send announcements to users</p>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;