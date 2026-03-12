import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const ProductContext = createContext();

export const useProduct = () => {
    const context = useContext(ProductContext);
    if (!context) {
        throw new Error('useProduct must be used within a ProductProvider');
    }
    return context;
};

export const ProductProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(false);
    const [totalPages, setTotalPages] = useState(1);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);

    const fetchProducts = async (params = {}) => {
        try {
            setLoading(true);
            const response = await axios.get('/api/products', { params });
            setProducts(response.data.products);
            setTotalPages(response.data.totalPages);
            setCurrentPage(response.data.currentPage);
            setTotalProducts(response.data.totalProducts);
            return response.data;
        } catch (error) {
            toast.error('Failed to fetch products');
            console.error('Error fetching products:', error);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const fetchProductById = async (productId) => {
        try {
            setLoading(true);
            const response = await axios.get(`/api/products/${productId}`);
            setProduct(response.data.product);
            return response.data.product;
        } catch (error) {
            toast.error('Failed to fetch product details');
            console.error('Error fetching product:', error);
            return null;
        } finally {
            setLoading(false);
        }
    };
const createProduct = async (productData, images) => {
    try {
        setLoading(true);
        const formData = new FormData();
        
        // Append product data
        Object.keys(productData).forEach(key => {
            formData.append(key, productData[key]);
        });

        // Append images
        images.forEach((image, index) => {
            formData.append('images', image);
        });

        console.log('FormData entries:' , [...formData.entries()]);
        const response = await axios.post('/api/seller/products', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });

        toast.success('Product created successfully');
        return { success: true, product: response.data.product };
    } catch (error) {
        const message = error.response?.data?.message || 'Failed to create product';
        toast.error(message);
        return { success: false, error: error.response?.data };
    } finally {
        setLoading(false);
    }
};
    const updateProduct = async (productId, productData, images = []) => {
        try {
            setLoading(true);
            const formData = new FormData();
            
            // Append product data
            Object.keys(productData).forEach(key => {
                if (productData[key] !== undefined) {
                    formData.append(key, productData[key]);
                }
            });

            // Append images if provided
            images.forEach((image, index) => {
                if (image instanceof File) {
                    formData.append('images', image);
                }
            });

            const response = await axios.put(`/api/seller/products/${productId}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            toast.success('Product updated successfully');
            return { success: true, product: response.data.product };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update product');
            return { success: false, error: error.response?.data };
        } finally {
            setLoading(false);
        }
    };

    const deleteProduct = async (productId) => {
        try {
            setLoading(true);
            await axios.delete(`/api/seller/products/${productId}`);
            toast.success('Product deleted successfully');
            
            // Remove from local state
            setProducts(products.filter(p => p._id !== productId));
            
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete product');
            return { success: false, error: error.response?.data };
        } finally {
            setLoading(false);
        }
    };

    const fetchSellerProducts = async (params = {}) => {
        try {
            setLoading(true);
            const response = await axios.get('/api/seller/products', { params });
            setProducts(response.data.products);
            setTotalPages(response.data.totalPages);
            setCurrentPage(response.data.currentPage);
            setTotalProducts(response.data.totalProducts);
            return response.data;
        } catch (error) {
            toast.error('Failed to fetch products');
            console.error('Error fetching products:', error);
            return null;
        } finally {
            setLoading(false);
        }
    };

    const clearProduct = () => {
        setProduct(null);
    };

    const value = {
        products,
        product,
        loading,
        totalPages,
        currentPage,
        totalProducts,
        fetchProducts,
        fetchProductById,
        createProduct,
        updateProduct,
        deleteProduct,
        fetchSellerProducts,
        clearProduct,
        setCurrentPage
    };

    return (
        <ProductContext.Provider value={value}>
            {children}
        </ProductContext.Provider>
    );
};