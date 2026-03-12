import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
    const { user, isAuthenticated, logout, isAdmin, isSeller, isBuyer } = useAuth();
    const { getCartItemCount } = useCart();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-lg sticky top-0 z-50">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center space-x-2">
                        <i className="ri-store-2-line text-2xl text-blue-600"></i>
                        <span className="text-xl font-bold text-gray-800">MarketPlace</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-6">
                        <Link to="/" className="text-gray-700 hover:text-blue-600 transition">
                            <i className="ri-home-4-line mr-1"></i> Home
                        </Link>
                        <Link to="/products" className="text-gray-700 hover:text-blue-600 transition">
                            <i className="ri-shopping-bag-line mr-1"></i> Products
                        </Link>

                        {isAuthenticated ? (
                            <>
                                {isBuyer && (
                                    <Link to="/cart" className="text-gray-700 hover:text-blue-600 transition relative">
                                        <i className="ri-shopping-cart-line mr-1"></i> Cart
                                        {getCartItemCount() > 0 && (
                                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                                {getCartItemCount()}
                                            </span>
                                        )}
                                    </Link>
                                )}
                                
                                {isSeller && (
                                    <Link to="/seller/dashboard" className="text-gray-700 hover:text-blue-600 transition">
                                        <i className="ri-dashboard-line mr-1"></i> Seller Dashboard
                                    </Link>
                                )}
                                
                                {isAdmin && (
                                    <Link to="/admin/dashboard" className="text-gray-700 hover:text-blue-600 transition">
                                        <i className="ri-admin-line mr-1"></i> Admin Panel
                                    </Link>
                                )}

                                <div className="relative group">
                                    <button className="flex items-center space-x-2 text-gray-700 hover:text-blue-600">
                                        <i className="ri-user-line"></i>
                                        <span>{user?.name}</span>
                                        <i className="ri-arrow-down-s-line"></i>
                                    </button>
                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-2 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-300">
                                        <Link to="/profile" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
                                            <i className="ri-user-settings-line mr-2"></i> Profile
                                        </Link>
                                        {isBuyer && (
                                            <Link to="/orders" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">
                                                <i className="ri-history-line mr-2"></i> My Orders
                                            </Link>
                                        )}
                                        <button
                                            onClick={handleLogout}
                                            className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                                        >
                                            <i className="ri-logout-box-line mr-2"></i> Logout
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-gray-700 hover:text-blue-600 transition">
                                    <i className="ri-login-box-line mr-1"></i> Login
                                </Link>
                                <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                                    <i className="ri-user-add-line mr-1"></i> Register
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile menu button */}
                    <button
                        className="md:hidden text-gray-700"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        <i className={`ri-${isMobileMenuOpen ? 'close-line' : 'menu-line'} text-2xl`}></i>
                    </button>
                </div>

                {/* Mobile Navigation */}
                {isMobileMenuOpen && (
                    <div className="md:hidden py-4 border-t">
                        <div className="flex flex-col space-y-3">
                            <Link to="/" className="text-gray-700 hover:text-blue-600 py-2" onClick={() => setIsMobileMenuOpen(false)}>
                                <i className="ri-home-4-line mr-2"></i> Home
                            </Link>
                            <Link to="/products" className="text-gray-700 hover:text-blue-600 py-2" onClick={() => setIsMobileMenuOpen(false)}>
                                <i className="ri-shopping-bag-line mr-2"></i> Products
                            </Link>

                            {isAuthenticated ? (
                                <>
                                    {isBuyer && (
                                        <>
                                            <Link to="/cart" className="text-gray-700 hover:text-blue-600 py-2" onClick={() => setIsMobileMenuOpen(false)}>
                                                <i className="ri-shopping-cart-line mr-2"></i> Cart
                                                {getCartItemCount() > 0 && (
                                                    <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                                                        {getCartItemCount()}
                                                    </span>
                                                )}
                                            </Link>
                                            <Link to="/orders" className="text-gray-700 hover:text-blue-600 py-2" onClick={() => setIsMobileMenuOpen(false)}>
                                                <i className="ri-history-line mr-2"></i> My Orders
                                            </Link>
                                        </>
                                    )}
                                    
                                    {isSeller && (
                                        <Link to="/seller/dashboard" className="text-gray-700 hover:text-blue-600 py-2" onClick={() => setIsMobileMenuOpen(false)}>
                                            <i className="ri-dashboard-line mr-2"></i> Seller Dashboard
                                        </Link>
                                    )}
                                    
                                    {isAdmin && (
                                        <Link to="/admin/dashboard" className="text-gray-700 hover:text-blue-600 py-2" onClick={() => setIsMobileMenuOpen(false)}>
                                            <i className="ri-admin-line mr-2"></i> Admin Panel
                                        </Link>
                                    )}

                                    <Link to="/profile" className="text-gray-700 hover:text-blue-600 py-2" onClick={() => setIsMobileMenuOpen(false)}>
                                        <i className="ri-user-settings-line mr-2"></i> Profile
                                    </Link>
                                    
                                    <button
                                        onClick={() => {
                                            handleLogout();
                                            setIsMobileMenuOpen(false);
                                        }}
                                        className="text-left text-red-600 py-2"
                                    >
                                        <i className="ri-logout-box-line mr-2"></i> Logout
                                    </button>
                                </>
                            ) : (
                                <>
                                    <Link to="/login" className="text-gray-700 hover:text-blue-600 py-2" onClick={() => setIsMobileMenuOpen(false)}>
                                        <i className="ri-login-box-line mr-2"></i> Login
                                    </Link>
                                    <Link to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition" onClick={() => setIsMobileMenuOpen(false)}>
                                        <i className="ri-user-add-line mr-2"></i> Register
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;