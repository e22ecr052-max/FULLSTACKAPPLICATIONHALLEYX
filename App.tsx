import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { useSettingsStore } from './stores/settingsStore';

// Customer Portal Components
import CustomerLayout from './components/customer/CustomerLayout';
import CustomerLogin from './pages/customer/Login';
import CustomerRegister from './pages/customer/Register';
import CustomerDashboard from './pages/customer/Dashboard';
import CustomerProducts from './pages/customer/Products';
import CustomerProductDetail from './pages/customer/ProductDetail';
import CustomerCartRoute from './pages/customer/CustomerCartRoute';
import CustomerCheckoutRoute from './pages/customer/CustomerCheckoutRoute';
import CustomerOrders from './pages/customer/Orders';
import CustomerOrderDetail from './pages/customer/OrderDetail';
import CustomerProfile from './pages/customer/Profile';

// Admin Portal Components
import AdminLayout from './components/admin/AdminLayout';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/Dashboard';
import Products from './pages/admin/Products';
import Customers from './pages/admin/Customers';
import Orders from './pages/admin/Orders';
import Settings from './pages/admin/Settings';

// Loading Component
import LoadingSpinner from './components/common/LoadingSpinner';

function App() {
  const { user, isLoading, checkAuth } = useAuthStore();
  const { settings, isLoading: settingsLoading, fetchSettings } = useSettingsStore();

  // Initialize stores on app startup
  React.useEffect(() => {
    checkAuth();
    fetchSettings();
  }, [checkAuth, fetchSettings]);

  // Apply dynamic styles based on settings
  React.useEffect(() => {
    if (settings) {
      const root = document.documentElement;
      if (settings.primary_color) {
        root.style.setProperty('--color-primary', settings.primary_color);
      }
      if (settings.secondary_color) {
        root.style.setProperty('--color-secondary', settings.secondary_color);
      }
      if (settings.font_family) {
        root.style.setProperty('--font-family', settings.font_family);
      }
    }
  }, [settings]);

  if (isLoading || settingsLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={
          user
            ? user.role === 'admin'
              ? <Navigate to="/admin" replace />
              : <Navigate to="/" replace />
            : <CustomerLogin />
        } />
        <Route path="/register" element={
          user
            ? user.role === 'admin'
              ? <Navigate to="/admin" replace />
              : <Navigate to="/" replace />
            : <CustomerRegister />
        } />
        
        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={
          user?.role === 'admin' ? <AdminLayout /> : <Navigate to="/admin/login" replace />
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="customers" element={<Customers />} />
          <Route path="orders" element={<Orders />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Customer Routes */}
        <Route path="/" element={
          user?.role === 'customer' ? <CustomerLayout /> : <Navigate to="/login" replace />
        }>
          <Route index element={<CustomerDashboard />} />
          <Route path="products" element={<CustomerProducts />} />
          <Route path="products/:id" element={<CustomerProductDetail />} />
          <Route path="cart" element={<CustomerCartRoute />} />
          <Route path="checkout" element={<CustomerCheckoutRoute />} />
          <Route path="orders" element={<CustomerOrders />} />
          <Route path="orders/:id" element={<CustomerOrderDetail />} />
          <Route path="profile" element={<CustomerProfile />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;