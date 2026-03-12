import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProduct } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const ProductDetail = () => {
    const { id } = useParams();
    const { product, fetchProductById, loading } = useProduct();
    const { addToCart } = useCart();
    const { isAuthenticated, isBuyer } = useAuth();
    const navigate = useNavigate();
    
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);

    useEffect(() => {
        fetchProductById(id);
    }, [id]);

    const handleAddToCart = async () => {
        if (!isAuthenticated || !isBuyer) {
            navigate('/login');
            return;
        }

        if (product.stock === 0) {
            alert('Product is out of stock');
            return;
        }

        if (quantity > product.stock) {
            alert(`Only ${product.stock} items available in stock`);
            return;
        }

        await addToCart(product._id, quantity);
    };

    const handleBuyNow = async () => {
        if (!isAuthenticated || !isBuyer) {
            navigate('/login');
            return;
        }

        if (product.stock === 0) {
            alert('Product is out of stock');
            return;
        }

        if (quantity > product.stock) {
            alert(`Only ${product.stock} items available in stock`);
            return;
        }

        await addToCart(product._id, quantity);
        navigate('/cart');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container mx-auto px-4">
                    <div className="animate-pulse">
                        <div className="h-4 bg-gray-300 rounded w-1/4 mb-4"></div>
                        <div className="flex flex-col lg:flex-row gap-8">
                            <div className="lg:w-1/2">
                                <div className="h-96 bg-gray-300 rounded"></div>
                            </div>
                            <div className="lg:w-1/2 space-y-4">
                                <div className="h-8 bg-gray-300 rounded w-3/4"></div>
                                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                                <div className="h-6 bg-gray-300 rounded w-1/4"></div>
                                <div className="h-32 bg-gray-300 rounded"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container mx-auto px-4">
                    <div className="bg-white rounded-lg shadow-md p-12 text-center">
                        <i className="ri-error-warning-line text-6xl text-red-500 mb-4"></i>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">Product Not Found</h3>
                        <p className="text-gray-600 mb-6">
                            The product you're looking for doesn't exist or has been removed.
                        </p>
                        <Link
                            to="/products"
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                        >
                            Browse Products
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                {/* Breadcrumb */}
                <nav className="mb-6">
                    <ol className="flex items-center space-x-2 text-sm text-gray-600">
                        <li>
                            <Link to="/" className="hover:text-blue-600">Home</Link>
                        </li>
                        <li><i className="ri-arrow-right-s-line"></i></li>
                        <li>
                            <Link to="/products" className="hover:text-blue-600">Products</Link>
                        </li>
                        <li><i className="ri-arrow-right-s-line"></i></li>
                        <li>
                            <Link to={`/products?category=${product.category}`} className="hover:text-blue-600">
                                {product.category}
                            </Link>
                        </li>
                        <li><i className="ri-arrow-right-s-line"></i></li>
                        <li className="text-gray-900 font-medium">{product.name}</li>
                    </ol>
                </nav>

                <div className="flex flex-col lg:flex-row gap-8">
                   
{/* Product Images */}
<div className="lg:w-1/2">
    <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <div className="h-96 overflow-hidden rounded-lg mb-4">
            <img
                src={product.images && product.images.length > 0 
                    ? (product?.images[selectedImage]?.url?.startsWith('http') 
                        ? product.images[selectedImage].url 
                        : `http://localhost:5000${product.images[selectedImage].url}`)
                    : 'https://via.placeholder.com/600x400?text=No+Image'}
                alt={product.name}
                className="w-full h-full object-contain"
                onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/600x400?text=Image+Error';
                }}
            />
        </div>
        
        {/* Thumbnail Images */}
        {product.images && product.images.length > 1 && (
            <div className="flex space-x-2 overflow-x-auto pb-2">
                {product.images.map((image, index) => (
                    <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`flex-shrink-0 w-20 h-20 border-2 rounded overflow-hidden ${selectedImage === index ? 'border-blue-500' : 'border-gray-200'}`}
                    >
                        <img
                            src={image?.url?.startsWith('http') 
                                ? image.url 
                                : `http://localhost:5000${image.url}`}
                            alt={`${product.name} ${index + 1}`}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                                e.target.src = 'https://via.placeholder.com/150x150?text=Error';
                            }}
                        />
                    </button>
                ))}
            </div>
        )}
    </div>
</div>

                    {/* Product Details */}
                    <div className="lg:w-1/2">
                        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                            <div className="mb-4">
                                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                                    {product.category}
                                </span>
                            </div>

                            <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.name}</h1>

                            {/* Rating */}
                            <div className="flex items-center mb-6">
                                <div className="flex text-yellow-400 mr-2">
                                    {[...Array(5)].map((_, i) => (
                                        <i
                                            key={i}
                                            className={`ri-star-${i < Math.floor(product.averageRating) ? 'fill' : 'line'} text-lg`}
                                        ></i>
                                    ))}
                                </div>
                                <span className="text-gray-600">
                                    {product.averageRating.toFixed(1)} ({product.ratings?.length || 0} reviews)
                                </span>
                            </div>

                            {/* Price */}
                            <div className="mb-6">
                                <div className="flex items-center">
                                    <span className="text-4xl font-bold text-blue-600 mr-4">
                                        ${product.price.toFixed(2)}
                                    </span>
                                    <span className={`text-sm px-3 py-1 rounded-full ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                                    </span>
                                </div>
                            </div>

                            {/* Description */}
                            <div className="mb-8">
                                <h3 className="text-lg font-semibold mb-3">Description</h3>
                                <p className="text-gray-700 whitespace-pre-line">{product.description}</p>
                            </div>

                            {/* Quantity Selector */}
                            <div className="mb-8">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Quantity
                                </label>
                                <div className="flex items-center">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        disabled={quantity <= 1}
                                        className="w-10 h-10 border border-gray-300 rounded-l-lg flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                                    >
                                        <i className="ri-subtract-line"></i>
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        max={product.stock}
                                        value={quantity}
                                        onChange={(e) => {
                                            const value = parseInt(e.target.value);
                                            if (!isNaN(value) && value >= 1 && value <= product.stock) {
                                                setQuantity(value);
                                            }
                                        }}
                                        className="w-16 h-10 border-t border-b border-gray-300 text-center"
                                    />
                                    <button
                                        onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                        disabled={quantity >= product.stock}
                                        className="w-10 h-10 border border-gray-300 rounded-r-lg flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                                    >
                                        <i className="ri-add-line"></i>
                                    </button>
                                    <span className="ml-4 text-sm text-gray-600">
                                        Max: {product.stock} units
                                    </span>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex space-x-4">
                                <button
                                    onClick={handleAddToCart}
                                    disabled={product.stock === 0 || !isBuyer}
                                    className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <i className="ri-shopping-cart-line mr-2"></i>
                                    {isAuthenticated && isBuyer ? 'Add to Cart' : 'Login to Buy'}
                                </button>
                                
                                {isAuthenticated && isBuyer && (
                                    <button
                                        onClick={handleBuyNow}
                                        disabled={product.stock === 0}
                                        className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <i className="ri-flashlight-line mr-2"></i>
                                        Buy Now
                                    </button>
                                )}
                            </div>

                            {/* Shipping Info */}
                            <div className="mt-6 pt-6 border-t border-gray-200">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center">
                                        <i className="ri-truck-line text-gray-400 mr-3 text-xl"></i>
                                        <div>
                                            <p className="font-medium">Free Shipping</p>
                                            <p className="text-sm text-gray-600">On orders over $50</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center">
                                        <i className="ri-shield-check-line text-gray-400 mr-3 text-xl"></i>
                                        <div>
                                            <p className="font-medium">Secure Payment</p>
                                            <p className="text-sm text-gray-600">100% secure payment</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Related Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-white rounded-lg shadow-md p-4">
                                <h4 className="font-semibold mb-2 flex items-center">
                                    <i className="ri-refresh-line text-blue-600 mr-2"></i>
                                    Return Policy
                                </h4>
                                <p className="text-sm text-gray-600">
                                    30-day return policy. Contact seller for returns.
                                </p>
                            </div>
                            <div className="bg-white rounded-lg shadow-md p-4">
                                <h4 className="font-semibold mb-2 flex items-center">
                                    <i className="ri-customer-service-2-line text-blue-600 mr-2"></i>
                                    Support
                                </h4>
                                <p className="text-sm text-gray-600">
                                    Contact seller directly for product support.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-8">
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h3 className="text-xl font-semibold mb-6">Customer Reviews</h3>
                        
                        {product.ratings && product.ratings.length > 0 ? (
                            <div className="space-y-6">
                                {product.ratings.map((rating, index) => (
                                    <div key={index} className="border-b border-gray-200 pb-6 last:border-0">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center">
                                                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                                    <i className="ri-user-line text-blue-600"></i>
                                                </div>
                                                <div>
                                                    <p className="font-medium">{rating.user?.name || 'Anonymous'}</p>
                                                    <div className="flex text-yellow-400">
                                                        {[...Array(5)].map((_, i) => (
                                                            <i
                                                                key={i}
                                                                className={`ri-star-${i < rating.rating ? 'fill' : 'line'} text-sm`}
                                                            ></i>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-sm text-gray-500">
                                                {new Date(rating.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <p className="text-gray-700">{rating.review}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <i className="ri-chat-1-line text-4xl text-gray-300 mb-4"></i>
                                <p className="text-gray-600">No reviews yet. Be the first to review this product!</p>
                            </div>
                        )}

                        {/* Add Review Form (for buyers who purchased) */}
                        {isAuthenticated && isBuyer && (
                            <div className="mt-8 pt-8 border-t border-gray-200">
                                <h4 className="font-semibold mb-4">Write a Review</h4>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Your Rating
                                        </label>
                                        <div className="flex space-x-1">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <button
                                                    key={star}
                                                    className="text-2xl text-gray-300 hover:text-yellow-400"
                                                >
                                                    <i className="ri-star-line"></i>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <textarea
                                            placeholder="Share your experience with this product..."
                                            rows="3"
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        ></textarea>
                                    </div>
                                    <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">
                                        Submit Review
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;