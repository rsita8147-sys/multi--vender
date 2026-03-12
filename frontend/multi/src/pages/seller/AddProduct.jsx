import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

const AddProduct = () => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: 'Electronics',
        stock: ''
    });
    
    const [images, setImages] = useState([]); // Array of File objects
    const [imagePreviews, setImagePreviews] = useState([]); // Array of preview URLs
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    
    const { user } = useAuth();
    const navigate = useNavigate();

    const categories = [
        'Electronics',
        'Clothing',
        'Books',
        'Home & Kitchen',
        'Sports',
        'Other'
    ];

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.name.trim()) newErrors.name = 'Product name is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = 'Valid price is required';
        if (!formData.stock || parseInt(formData.stock) < 0) newErrors.stock = 'Valid stock quantity is required';
        if (images.length === 0) newErrors.images = 'At least one image is required';
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
        
        // Clear error for this field
        if (errors[name]) {
            setErrors({
                ...errors,
                [name]: null
            });
        }
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        
        // Limit to 5 images
        const allFiles = [...images, ...files].slice(0, 5);
        setImages(allFiles);

        // Create preview URLs
        const previews = allFiles.map(file => URL.createObjectURL(file));
        
        // Clean up old preview URLs
        imagePreviews.forEach(preview => URL.revokeObjectURL(preview));
        
        setImagePreviews(previews);
        
        // Clear image error if any
        if (errors.images) {
            setErrors({
                ...errors,
                images: null
            });
        }
    };

    const removeImage = (indexToRemove) => {
        // Filter out the image at the specified index
        const newImages = images.filter((_, index) => index !== indexToRemove);
        const newPreviews = imagePreviews.filter((_, index) => index !== indexToRemove);
        
        // Revoke the URL for the removed image
        URL.revokeObjectURL(imagePreviews[indexToRemove]);
        
        setImages(newImages);
        setImagePreviews(newPreviews);
        
        // Clear image error if no images left
        if (newImages.length === 0 && errors.images) {
            setErrors({
                ...errors,
                images: 'At least one image is required'
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // First validate form
        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            // Create FormData object for file upload
            const formDataToSend = new FormData();
        
        // Append form fields
        formDataToSend.append('name', formData.name);
        formDataToSend.append('description', formData.description);
        formDataToSend.append('price', formData.price.toString());
        formDataToSend.append('category', formData.category);
        formDataToSend.append('stock', formData.stock.toString());
        
        // Append images - use the same field name 'images'
        images.forEach((image) => {
            formDataToSend.append('images', image);
        });

        // Send request
        const token = localStorage.getItem('token');
        const response = await axios.post('/api/seller/products', formDataToSend, {
            headers: {
                'Authorization': `Bearer ${token}`
                // Content-Type is automatically set to multipart/form-data
            }
        });

            alert('Product created successfully!');
            navigate('/seller/products');
        } catch (error) {
            console.error('Error creating product:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to create product';
            alert(`Error: ${errorMessage}`);
        } finally {
            setLoading(false);
        }
    };

    // Clean up preview URLs on component unmount
    useEffect(() => {
        return () => {
            imagePreviews.forEach(preview => URL.revokeObjectURL(preview));
        };
    }, []);

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="container mx-auto px-4">
                {/* Breadcrumb */}
                <nav className="mb-6">
                    <ol className="flex items-center space-x-2 text-sm text-gray-600">
                        <li>
                            <a href="/seller/products" className="hover:text-blue-600">My Products</a>
                        </li>
                        <li><i className="ri-arrow-right-s-line"></i></li>
                        <li className="text-gray-900 font-medium">Add New Product</li>
                    </ol>
                </nav>

                <div className="max-w-4xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Add New Product</h1>
                        <p className="text-gray-600">Fill in the details of your product</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8" encType="multipart/form-data">
                        {/* Basic Information */}
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="text-lg font-semibold mb-6 flex items-center">
                                <i className="ri-information-line text-blue-600 mr-2"></i>
                                Product Information
                            </h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Product Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className={`w-full px-4 py-2 border ${errors.name ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                        placeholder="Enter product name"
                                    />
                                    {errors.name && (
                                        <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Category *
                                    </label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        {categories.map((category) => (
                                            <option key={category} value={category}>{category}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Price ($) *
                                    </label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleChange}
                                        step="0.01"
                                        min="0"
                                        className={`w-full px-4 py-2 border ${errors.price ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                        placeholder="0.00"
                                    />
                                    {errors.price && (
                                        <p className="mt-1 text-sm text-red-600">{errors.price}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Stock Quantity *
                                    </label>
                                    <input
                                        type="number"
                                        name="stock"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        min="0"
                                        className={`w-full px-4 py-2 border ${errors.stock ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                        placeholder="0"
                                    />
                                    {errors.stock && (
                                        <p className="mt-1 text-sm text-red-600">{errors.stock}</p>
                                    )}
                                </div>
                            </div>

                            <div className="mt-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="4"
                                    className={`w-full px-4 py-2 border ${errors.description ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                                    placeholder="Describe your product in detail..."
                                ></textarea>
                                {errors.description && (
                                    <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                                )}
                            </div>
                        </div>

                        {/* Image Upload */}
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="text-lg font-semibold mb-6 flex items-center">
                                <i className="ri-image-line text-blue-600 mr-2"></i>
                                Product Images * (Max 5 images)
                            </h3>
                            
                            {/* Image Preview Grid */}
                            {imagePreviews.length > 0 && (
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
                                    {imagePreviews.map((preview, index) => (
                                        <div key={index} className="relative group">
                                            <img 
                                                src={preview} 
                                                alt={`Product preview ${index + 1}`}
                                                className="w-full h-32 object-cover rounded-lg border border-gray-200"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => removeImage(index)}
                                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            >
                                                <i className="ri-close-line"></i>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Upload Button */}
                            <div className="flex justify-center">
                                <label className={`border-2 border-dashed rounded-2xl p-6 cursor-pointer text-center hover:border-green-400 transition-colors ${errors.images ? 'border-red-400' : 'border-gray-300'}`}>
                                    <div className="flex flex-col items-center">
                                        <i className="ri-upload-cloud-2-line text-4xl text-gray-400 mb-2"></i>
                                        <span className="text-gray-600 font-medium">
                                            Click to upload images
                                        </span>
                                        <span className="text-sm text-gray-400 mt-1">
                                            PNG, JPG, GIF up to 5MB each
                                        </span>
                                    </div>
                                    <input 
                                        type="file" 
                                        className="hidden" 
                                        onChange={handleImageChange}
                                        multiple
                                        accept="image/*"
                                    />
                                </label>
                            </div>
                            {errors.images && (
                                <p className="mt-2 text-sm text-red-600 text-center">{errors.images}</p>
                            )}
                            
                            {/* Image Counter */}
                            {images.length > 0 && (
                                <p className="mt-2 text-sm text-gray-500 text-center">
                                    {images.length} of 5 images selected
                                </p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="flex items-center justify-center">
                            <button 
                                type="submit" 
                                disabled={loading}
                                className={`px-10 py-3 text-xl rounded-xl font-semibold text-white transition-colors ${
                                    loading 
                                        ? 'bg-gray-400 cursor-not-allowed' 
                                        : 'bg-green-400 hover:bg-green-500'
                                }`}
                            >
                                {loading ? (
                                    <span className="flex items-center">
                                        <i className="ri-loader-4-line animate-spin mr-2"></i>
                                        Creating...
                                    </span>
                                ) : (
                                    'Create Product'
                                )}
                            </button>
                        </div>
                    </form> 
                </div>
            </div>
        </div>
    );
};

export default AddProduct;