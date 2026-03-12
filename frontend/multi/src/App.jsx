import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ProductProvider } from './context/ProductContext';

// Layout Components
import Navbar from './components/Layout/Navbar';

// Pages - Only including the ones we've created
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Profile from './pages/user/Profile';

// Import useAuth for ProtectedRoute
import { useAuth } from './context/AuthContext';
import SellerDashboard from './pages/seller/Dashboard';
import SellerProducts from './pages/seller/Products';
import AddProduct from './pages/seller/AddProduct';
import EditProduct from './pages/seller/EditProduct';
import Cart from './pages/user/Cart';
import Checkout from './pages/user/Checkout';
import Orders from './pages/user/Orders';
import SellerOrders from './pages/seller/Orders';
import AdminDashboard from './pages/admin/Dashboard';
import AdminSellers from './pages/admin/Sellers';
import AdminProducts from './pages/admin/Products';
import AdminOrders from './pages/admin/Orders';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  return children;
};

// Role-based Protected Route
const RoleProtectedRoute = ({ children, roles = [] }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (roles.length > 0 && !roles.includes(user.role)) {
    return <Navigate to="/" />;
  }
  
  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <ProductProvider>
          <CartProvider>
            <div className="min-h-screen bg-gray-50">
              <Navbar />
              <main>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/products/:id" element={<ProductDetail />} />
                  
                  {/* Protected Routes - Only Profile for now */}
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  } />
                  
                  {/* Placeholder routes for other pages */}
                  
                  <Route path="/cart" element={
  <RoleProtectedRoute roles={['buyer']}>
    <Cart/>
  </RoleProtectedRoute>
} />
<Route path="/checkout" element={
  <RoleProtectedRoute roles={['buyer']}>
    <Checkout/>
  </RoleProtectedRoute>
} />
<Route path="/orders" element={
  <RoleProtectedRoute roles={['buyer']}>
   <Orders/>
  </RoleProtectedRoute>
} />
                  <Route path="/seller/orders" element={
  <RoleProtectedRoute roles={['seller']}>
    <SellerOrders/>
  </RoleProtectedRoute>
} />
{/* Admin Routes */}
<Route path="/admin/dashboard" element={
  <RoleProtectedRoute roles={['admin']}>
    <AdminDashboard/>
  </RoleProtectedRoute>
} />
<Route path="/admin/sellers" element={
  <RoleProtectedRoute roles={['admin']}>
   <AdminSellers/>
  </RoleProtectedRoute>
} />
<Route path="/admin/products" element={
  <RoleProtectedRoute roles={['admin']}>
    <AdminProducts/>
  </RoleProtectedRoute>
} />
<Route path="/admin/orders" element={
  <RoleProtectedRoute roles={['admin']}>
   <AdminOrders/>
  </RoleProtectedRoute>
} />
                  <Route path="/seller/dashboard" element={
  <RoleProtectedRoute roles={['seller']}>
    <SellerDashboard/>
  </RoleProtectedRoute>
} />
<Route path="/seller/products" element={
  <RoleProtectedRoute roles={['seller']}>
    <SellerProducts/>
  </RoleProtectedRoute>
} />
<Route path="/seller/products/add" element={
  <RoleProtectedRoute roles={['seller']}>
    <AddProduct/>
  </RoleProtectedRoute>
} />
<Route path="/seller/products/edit/:id" element={
  <RoleProtectedRoute roles={['seller']}>
    <EditProduct/>
  </RoleProtectedRoute>
} />
                  {/* Catch-all route */}
                  <Route path="*" element={<Navigate to="/" />} />
                </Routes>
              </main>
              <Toaster 
                position="top-right"
                toastOptions={{
                  duration: 3000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                  success: {
                    style: {
                      background: '#10B981',
                    },
                  },
                  error: {
                    style: {
                      background: '#EF4444',
                    },
                  },
                }}
              />
            </div>
          </CartProvider>
        </ProductProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;