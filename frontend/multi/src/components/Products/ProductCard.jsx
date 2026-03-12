import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const { isAuthenticated, isBuyer } = useAuth();

    const handleAddToCart = async () => {
        if (!isAuthenticated || !isBuyer) {
            alert('Please login as a buyer to add items to cart');
            return;
        }

        if (product.stock === 0) {
            alert('Product is out of stock');
            return;
        }

        await addToCart(product._id, 1);
    };

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
            {/* Product Image */}
            <Link to={`/products/${product._id}`}>
                <div className="h-48 overflow-hidden">
                    <img 
                        src={product.images[0] || 'https://via.placeholder.com/300x200?text=No+Image'} 
                        alt={product.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                </div>
            </Link>

            {/* Product Info */}
            <div className="p-4">
                <Link to={`/products/${product._id}`}>
                    <h3 className="text-lg font-semibold text-gray-800 hover:text-blue-600 transition mb-2">
                        {product.name}
                    </h3>
                </Link>
                
                <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl font-bold text-blue-600">
                        ${product.price.toFixed(2)}
                    </span>
                    <span className={`text-sm px-2 py-1 rounded-full ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                    </span>
                </div>

                <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                        {product.category}
                    </span>
                    <span className="text-sm text-gray-500">
                        <i className="ri-store-line mr-1"></i>
                        {product.storeName}
                    </span>
                </div>

                {/* Ratings */}
                <div className="flex items-center mb-4">
                    <div className="flex text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                            <i 
                                key={i}
                                className={`ri-star-${i < Math.floor(product.averageRating) ? 'fill' : 'line'} text-sm`}
                            ></i>
                        ))}
                    </div>
                    <span className="text-sm text-gray-600 ml-2">
                        ({product.ratings?.length || 0} reviews)
                    </span>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                    <Link 
                        to={`/products/${product._id}`}
                        className="flex-1 bg-gray-100 text-gray-700 hover:bg-gray-200 transition py-2 rounded-lg text-center"
                    >
                        <i className="ri-eye-line mr-2"></i> View Details
                    </Link>
                    
                    {isAuthenticated && isBuyer && product.stock > 0 && (
                        <button
                            onClick={handleAddToCart}
                            className="flex-1 bg-blue-600 text-white hover:bg-blue-700 transition py-2 rounded-lg flex items-center justify-center"
                        >
                            <i className="ri-shopping-cart-line mr-2"></i> Add to Cart
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductCard;