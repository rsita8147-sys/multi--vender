import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};

export const CartProvider = ({ children }) => {
    const [cart, setCart] = useState({ items: [], total: 0 });
    const [loading, setLoading] = useState(false);
    const { isAuthenticated, isBuyer, token } = useAuth();

    useEffect(() => {
        if (isAuthenticated && isBuyer) {
            fetchCart();
        } else {
            setCart({ items: [], total: 0 });
        }
    }, [isAuthenticated, isBuyer]);

    const fetchCart = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/buyer/cart');
            setCart(response.data.cart || { items: [], total: 0 });
        } catch (error) {
            console.error('Error fetching cart:', error);
        } finally {
            setLoading(false);
        }
    };

    const addToCart = async (productId, quantity = 1) => {
        if (!isAuthenticated || !isBuyer) {
            toast.error('Please login as a buyer to add items to cart');
            return { success: false };
        }

        try {
            const response = await axios.post(
                '/api/buyer/cart',
                { productId, quantity },
                token ? { headers: { Authorization: `Bearer ${token}` } } : {}
            );
            setCart(response.data.cart);
            toast.success('Added to cart successfully');
            return { success: true };
        } catch (error) {
            toast.error(
                error.response?.data?.message || 'Failed to add to cart'
            );
            return { success: false };
        }
    };

    const updateCartItem = async (itemId, quantity) => {
        try {
            const response = await axios.put(`/api/buyer/cart/${itemId}`, { quantity });
            setCart(response.data.cart);
            toast.success('Cart updated successfully');
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update cart');
            return { success: false };
        }
    };

    const removeFromCart = async (itemId) => {
        try {
            const response = await axios.delete(`/api/buyer/cart/${itemId}`);
            setCart(response.data.cart);
            toast.success('Item removed from cart');
            return { success: true };
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to remove item');
            return { success: false };
        }
    };

    const clearCart = () => {
        setCart({ items: [], total: 0 });
    };

    const getCartItemCount = () => {
        return cart.items.reduce((total, item) => total + item.quantity, 0);
    };

    const value = {
        cart,
        loading,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        getCartItemCount,
        fetchCart
    };

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
};