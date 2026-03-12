import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useProduct } from '../../context/ProductContext';
import axios from 'axios'
const EditProduct = () => {
    const { id } = useParams();
    const { product, fetchProductById, updateProduct, loading: productLoading } = useProduct();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: 'Electronics',
        stock: '',
        images: []
    });
    
    const [imagePreviews, setImagePreviews] = useState([]);
    const [newImages, setNewImages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const categories = [
        'Electronics',
        'Clothing',
        'Books',
        'Home & Kitchen',
        'Sports',
        'Other'
    ];

    useEffect(() => {
        fetchProductById(id);
    }, [id]);

    useEffect(() => {
        if (product) {
            setFormData({
                name: product.name || '',
                description: product.description || '',
                price: product.price?.toString() || '',
                category: product.category || 'Electronics',
                stock: product.stock?.toString() || '',
                images: product.images || []
            });
            
            // Set existing image previews
            setImagePreviews(product.images || []);
        }
    }, [product]);

    const validateForm = () => {
        const newErrors = {};
        
        if (!formData.name.trim()) newErrors.name = 'Product name is required';
        if (!formData.description.trim()) newErrors.description = 'Description is required';
        if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = 'Valid price is required';
        if (!formData.stock || parseInt(formData.stock) < 0) newErrors.stock = 'Valid stock quantity is required';
        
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
        
        // Validate file types and size
        const validFiles = files.filter(file => {
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
            const maxSize = 5 * 1024 * 1024; // 5MB
            
            if (!validTypes.includes(file.type)) {
                alert(`${file.name} is not a valid image file. Only JPG, PNG, and GIF are allowed.`);
                return false;
            }
            
            if (file.size > maxSize) {
                alert(`${file.name} is too large. Maximum size is 5MB.`);
                return false;
            }
            
            return true;
        });
        
        // Limit total images to 5
        const totalImages = imagePreviews.length + newImages.length;
        const remainingSlots = 5 - totalImages;
        const filesToAdd = validFiles.slice(0, remainingSlots);
        
        if (filesToAdd.length === 0) {
            if (validFiles.length > remainingSlots) {
                alert(`Maximum 5 images allowed. You already have ${totalImages} images.`);
            }
            return;
        }
        
        // Create previews for new images
        const newPreviews = filesToAdd.map(file => URL.createObjectURL(file));
        
        setNewImages([...newImages, ...filesToAdd]);
        setImagePreviews([...imagePreviews, ...newPreviews]);
        
        // Clear error
        if (errors.images) {
            setErrors({
                ...errors,
                images: null
            });
        }
    };

    const removeImage = (index) => {
        const isExistingImage = index < (imagePreviews.length - newImages.length);
        
        if (isExistingImage) {
            // Remove existing image
            const updatedImages = [...formData.images];
            updatedImages.splice(index, 1);
            
            setFormData({
                ...formData,
                images: updatedImages
            });
        } else {
            // Remove new image
            const newIndex = index - (imagePreviews.length - newImages.length);
            const updatedNewImages = [...newImages];
            updatedNewImages.splice(newIndex, 1);
            setNewImages(updatedNewImages);
        }
        
        // Revoke object URL
        URL.revokeObjectURL(imagePreviews[index]);
        
        // Update previews
        const updatedPreviews = [...imagePreviews];
        updatedPreviews.splice(index, 1);
        setImagePreviews(updatedPreviews);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const formDataToSend = new FormData();
            
            // Append form fields
            formDataToSend.append('name', formData.name);
            formDataToSend.append('description', formData.description);
            formDataToSend.append('price', formData.price.toString());
            formDataToSend.append('category', formData.category);
            formDataToSend.append('stock', formData.stock.toString());
            
            // Append new images
            newImages.forEach((image) => {
                formDataToSend.append('images', image);
            });

            console.log(formDataToSend)
            const token = localStorage.getItem('token');
            const response = await axios.put(`/api/seller/products/${id}`, formDataToSend, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            alert('Product updated successfully!');
            navigate('/seller/products');
        } catch (error) {
            console.error('Error updating product:', error);
            alert('Error: ' + (error.response?.data?.message || error.message));
        } finally {
            setLoading(false);
        }
    };
    if (productLoading) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <div className="container mx-auto px-4">
                    <div className="animate-pulse">
                        <div className="h-8 bg-gray-300 rounded w-1/4 mb-4"></div>
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <div className="h-64 bg-gray-300 rounded"></div>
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
                            The product you're trying to edit doesn't exist or you don't have permission to edit it.
                        </p>
                        <button
                            onClick={() => navigate('/seller/products')}
                            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                        >
                            Back to Products
                        </button>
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
                            <button onClick={() => navigate('/seller/products')} className="hover:text-blue-600">
                                My Products
                            </button>
                        </li>
                        <li><i className="ri-arrow-right-s-line"></i></li>
                        <li className="text-gray-900 font-medium">Edit Product</li>
                    </ol>
                </nav>

                <div className="max-w-4xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold text-gray-900">Edit Product</h1>
                        <p className="text-gray-600">Update your product details</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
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
                                Product Images
                            </h3>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Add More Images
                                </label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition">
                                    <input
                                        type="file"
                                        id="image-upload"
                                        multiple
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                    <label htmlFor="image-upload" className="cursor-pointer">
                                        <div className="flex flex-col items-center">
                                            <i className="ri-upload-cloud-line text-4xl text-gray-400 mb-2"></i>
                                            <p className="text-gray-600">
                                                <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
                                            </p>
                                            <p className="text-sm text-gray-500 mt-1">
                                                PNG, JPG, GIF up to 5MB (Max 5 images total)
                                            </p>
                                            <p className="text-sm text-gray-500 mt-4">
                                                {imagePreviews.length} of 5 images selected
                                            </p>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            {/* Image Previews */}
                            {imagePreviews.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 mb-3">Current Images</h4>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                        {imagePreviews.map((preview, index) => (
                                            <div key={index} className="relative group">
                                                <div className="aspect-square rounded-lg overflow-hidden border border-gray-200">
                                                    <img
                                                        src={preview}
                                                        alt={`Preview ${index + 1}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => removeImage(index)}
                                                            className="opacity-0 group-hover:opacity-100 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition"
                                                        >
                                                            <i className="ri-close-line"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                                <div className="text-xs text-gray-500 text-center mt-1">
                                                    {index < (imagePreviews.length - newImages.length) 
                                                        ? 'Existing Image' 
                                                        : 'New Image'}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Form Actions */}
                        <div className="flex justify-end space-x-4">
                            <button
                                type="button"
                                onClick={() => navigate('/seller/products')}
                                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                            >
                                {loading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        Updating Product...
                                    </>
                                ) : (
                                    <>
                                        <i className="ri-check-line mr-2"></i>
                                        Update Product
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditProduct;