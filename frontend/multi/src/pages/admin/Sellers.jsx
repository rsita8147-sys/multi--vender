import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminSellers = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const { user } = useAuth();
    
    const [sellers, setSellers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalSellers, setTotalSellers] = useState(0);
    
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');

    useEffect(() => {
        fetchSellers();
    }, [currentPage, statusFilter]);

    const fetchSellers = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            
            let url = `/api/admin/sellers?page=${currentPage}&limit=10`;
            if (statusFilter) {
                url += `&status=${statusFilter}`;
            }
            if (searchTerm) {
                url += `&search=${encodeURIComponent(searchTerm)}`;
            }
            
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const data = await response.json();
                setSellers(data.sellers || []);
                setTotalPages(data.totalPages || 1);
                setTotalSellers(data.totalSellers || 0);
            }
        } catch (error) {
            console.error('Error fetching sellers:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApproveSeller = async (sellerId) => {
        if (!window.confirm('Approve this seller?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/admin/sellers/${sellerId}/status`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ isApproved: true })
            });

            if (response.ok) {
                alert('Seller approved successfully!');
                fetchSellers(); // Refresh the list
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to approve seller');
            }
        } catch (error) {
            console.error('Error approving seller:', error);
            alert(`Error: ${error.message}`);
        }
    };

    const handleRejectSeller = async (sellerId) => {
        if (!window.confirm('Reject this seller?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/admin/sellers/${sellerId}/status`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ isApproved: false })
            });

            if (response.ok) {
                alert('Seller rejected successfully!');
                fetchSellers(); // Refresh the list
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to reject seller');
            }
        } catch (error) {
            console.error('Error rejecting seller:', error);
            alert(`Error: ${error.message}`);
        }
    };

    const handleUpdateCommission = async (sellerId, newCommissionRate) => {
        const commission = prompt('Enter new commission rate (%):', '10');
        if (!commission) return;

        const commissionRate = parseFloat(commission);
        if (isNaN(commissionRate) || commissionRate < 0 || commissionRate > 100) {
            alert('Please enter a valid commission rate between 0 and 100');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/admin/sellers/${sellerId}/commission`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ commissionRate })
            });

            if (response.ok) {
                alert('Commission rate updated successfully!');
                fetchSellers(); // Refresh the list
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to update commission');
            }
        } catch (error) {
            console.error('Error updating commission:', error);
            alert(`Error: ${error.message}`);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        fetchSellers();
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
            day: 'numeric'
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Seller Management</h1>
                    <p className="text-gray-600">
                        Manage seller accounts, approvals, and commissions
                    </p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white rounded-lg shadow p-6 text-center">
                        <div className="text-2xl font-bold text-gray-800">{totalSellers}</div>
                        <div className="text-sm text-gray-600">Total Sellers</div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6 text-center">
                        <div className="text-2xl font-bold text-yellow-600">
                            {sellers.filter(s => !s.isApproved).length}
                        </div>
                        <div className="text-sm text-gray-600">Pending Approval</div>
                    </div>
                    <div className="bg-white rounded-lg shadow p-6 text-center">
                        <div className="text-2xl font-bold text-green-600">
                            {sellers.filter(s => s.isApproved).length}
                        </div>
                        <div className="text-sm text-gray-600">Approved Sellers</div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                            <div className="flex">
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search sellers..."
                                    className="flex-1 px-4 py-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <button
                                    type="submit"
                                    className="bg-blue-600 text-white px-4 py-2 rounded-r-lg hover:bg-blue-700 transition"
                                >
                                    <i className="ri-search-line"></i>
                                </button>
                            </div>
                            
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => handleFilterChange('')}
                                    className={`px-4 py-2 rounded-lg ${!statusFilter ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    All Sellers
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleFilterChange('pending')}
                                    className={`px-4 py-2 rounded-lg ${statusFilter === 'pending' ? 'bg-yellow-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    Pending
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleFilterChange('approved')}
                                    className={`px-4 py-2 rounded-lg ${statusFilter === 'approved' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                                >
                                    Approved
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Sellers Table */}
                <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    {loading ? (
                        <div className="p-8">
                            <div className="animate-pulse space-y-4">
                                {[...Array(5)].map((_, i) => (
                                    <div key={i} className="h-16 bg-gray-300 rounded"></div>
                                ))}
                            </div>
                        </div>
                    ) : sellers.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Seller Info
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Store Details
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                Commission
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
                                        {sellers.map((seller) => (
                                            <tr key={seller._id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {seller.name}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {seller.email}
                                                        </div>
                                                        <div className="text-xs text-gray-400 mt-1">
                                                            Joined: {formatDate(seller.createdAt)}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-900">
                                                        {seller.storeName}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        Phone: {seller.phone || 'N/A'}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-900">
                                                        {seller.commissionRate || 10}%
                                                    </div>
                                                    <button
                                                        onClick={() => handleUpdateCommission(seller._id, seller.commissionRate)}
                                                        className="text-xs text-blue-600 hover:text-blue-800"
                                                    >
                                                        Change
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {seller.isApproved ? (
                                                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                            Approved
                                                        </span>
                                                    ) : (
                                                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                                            Pending Approval
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex space-x-2">
                                                        {!seller.isApproved ? (
                                                            <>
                                                                <button
                                                                    onClick={() => handleApproveSeller(seller._id)}
                                                                    className="text-green-600 hover:text-green-900 text-sm"
                                                                >
                                                                    <i className="ri-check-line mr-1"></i>
                                                                    Approve
                                                                </button>
                                                                <button
                                                                    onClick={() => handleRejectSeller(seller._id)}
                                                                    className="text-red-600 hover:text-red-900 text-sm"
                                                                >
                                                                    <i className="ri-close-line mr-1"></i>
                                                                    Reject
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleRejectSeller(seller._id)}
                                                                className="text-red-600 hover:text-red-900 text-sm"
                                                            >
                                                                <i className="ri-forbid-line mr-1"></i>
                                                                Deactivate
                                                            </button>
                                                        )}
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
                            <i className="ri-store-line text-6xl text-gray-300 mb-4"></i>
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">No sellers found</h3>
                            <p className="text-gray-600">
                                {statusFilter ? `No ${statusFilter} sellers found` : 'No sellers registered yet'}
                            </p>
                        </div>
                    )}
                </div>

                {/* Commission Info */}
                <div className="mt-8 bg-blue-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-blue-800 mb-4 flex items-center">
                        <i className="ri-money-dollar-circle-line mr-2"></i>
                        Commission Management
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                <i className="ri-percent-line text-blue-600 text-xl"></i>
                            </div>
                            <h4 className="font-medium text-blue-800">Default Rate</h4>
                            <p className="text-sm text-blue-700">10% commission per sale</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                <i className="ri-settings-3-line text-blue-600 text-xl"></i>
                            </div>
                            <h4 className="font-medium text-blue-800">Custom Rates</h4>
                            <p className="text-sm text-blue-700">Set individual rates per seller</p>
                        </div>
                        <div className="text-center">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                                <i className="ri-bar-chart-line text-blue-600 text-xl"></i>
                            </div>
                            <h4 className="font-medium text-blue-800">Revenue Share</h4>
                            <p className="text-sm text-blue-700">Based on total sales volume</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSellers;