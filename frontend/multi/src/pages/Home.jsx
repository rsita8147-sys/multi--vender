import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useProduct } from '../context/ProductContext';
import ProductCard from '../components/Products/ProductCard';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { products, fetchProducts, loading } = useProduct();
    const { isAuthenticated, isSeller, isAdmin } = useAuth();

    useEffect(() => {
        fetchProducts({ limit: 8 });
    }, []);

    const categories = [
        { name: 'Electronics', icon: 'ri-smartphone-line', count: 12 },
        { name: 'Clothing', icon: 'ri-t-shirt-line', count: 8 },
        { name: 'Books', icon: 'ri-book-line', count: 15 },
        { name: 'Home & Kitchen', icon: 'ri-home-3-line', count: 10 },
        { name: 'Sports', icon: 'ri-basketball-line', count: 6 },
        { name: 'Other', icon: 'ri-more-line', count: 5 }
    ];

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-5xl font-bold mb-6">
                        Welcome to Multi-Vendor Marketplace
                    </h1>
                    <p className="text-xl mb-8 max-w-2xl mx-auto">
                        Discover amazing products from trusted sellers. Buy, sell, and grow your business with us.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link 
                            to="/products" 
                            className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-3 rounded-lg text-lg font-semibold transition"
                        >
                            <i className="ri-shopping-bag-line mr-2"></i> Shop Now
                        </Link>
                        {!isAuthenticated && (
                            <Link 
                                to="/register" 
                                className="bg-transparent border-2 border-white hover:bg-white/10 px-8 py-3 rounded-lg text-lg font-semibold transition"
                            >
                                <i className="ri-store-line mr-2"></i> Become a Seller
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* Quick Stats */}
            {(isSeller || isAdmin) && (
                <section className="py-12 bg-gray-50">
                    <div className="container mx-auto px-4">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {isSeller && (
                                <>
                                    <Link to="/seller/products" className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
                                        <div className="flex items-center">
                                            <div className="bg-blue-100 p-3 rounded-lg mr-4">
                                                <i className="ri-shopping-bag-line text-2xl text-blue-600"></i>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold">My Products</h3>
                                                <p className="text-gray-600">Manage your products</p>
                                            </div>
                                        </div>
                                    </Link>
                                    <Link to="/seller/orders" className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
                                        <div className="flex items-center">
                                            <div className="bg-green-100 p-3 rounded-lg mr-4">
                                                <i className="ri-list-check text-2xl text-green-600"></i>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold">My Orders</h3>
                                                <p className="text-gray-600">View customer orders</p>
                                            </div>
                                        </div>
                                    </Link>
                                </>
                            )}
                            {isAdmin && (
                                <Link to="/admin/dashboard" className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
                                    <div className="flex items-center">
                                        <div className="bg-purple-100 p-3 rounded-lg mr-4">
                                            <i className="ri-dashboard-line text-2xl text-purple-600"></i>
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold">Admin Dashboard</h3>
                                            <p className="text-gray-600">Manage marketplace</p>
                                        </div>
                                    </div>
                                </Link>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* Categories */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">Shop by Category</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {categories.map((category) => (
                            <Link
                                key={category.name}
                                to={`/products?category=${category.name}`}
                                className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition text-center"
                            >
                                <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-3">
                                    <i className={`${category.icon} text-2xl text-blue-600`}></i>
                                </div>
                                <h3 className="font-semibold text-gray-800">{category.name}</h3>
                                <p className="text-sm text-gray-600">{category.count} products</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* Featured Products */}
            <section className="py-16 bg-gray-50">
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-center mb-8">
                        <h2 className="text-3xl font-bold">Featured Products</h2>
                        <Link to="/products" className="text-blue-600 hover:text-blue-800 font-semibold">
                            View All <i className="ri-arrow-right-line"></i>
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="bg-white rounded-lg shadow-md p-4 animate-pulse">
                                    <div className="h-48 bg-gray-300 rounded mb-4"></div>
                                    <div className="h-4 bg-gray-300 rounded mb-2"></div>
                                    <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {products.map((product) => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-gradient-to-r from-green-500 to-emerald-600 text-white">
                <div className="container mx-auto px-4 text-center">
                    <h2 className="text-3xl font-bold mb-6">Start Selling Today!</h2>
                    <p className="text-xl mb-8 max-w-2xl mx-auto">
                        Join thousands of sellers who are growing their business on our marketplace.
                    </p>
                    <Link 
                        to={isAuthenticated ? "/seller/dashboard" : "/register?role=seller"} 
                        className="bg-white text-green-600 hover:bg-gray-100 px-8 py-3 rounded-lg text-lg font-semibold transition inline-block"
                    >
                        {isAuthenticated ? (
                            <>
                                <i className="ri-dashboard-line mr-2"></i> Go to Seller Dashboard
                            </>
                        ) : (
                            <>
                                <i className="ri-store-line mr-2"></i> Become a Seller
                            </>
                        )}
                    </Link>
                </div>
            </section>
        </div>
    );
};

export default Home;