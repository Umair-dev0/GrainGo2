import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CustomerAuthProvider } from './contexts/CustomerAuthContext';
import MarketplaceHome from './components/customerPortal/MarketplaceHome';
import OrderForm from './components/customerPortal/OrderForm';
import CustomerOrders from './components/customerPortal/CustomerOrders';
import CustomerLogin from './components/customerPortal/CustomerLogin';
import CustomerRegister from './components/customerPortal/CustomerRegister';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Layout from './components/layout/Layout';
import Dashboard from './components/dashboard/Dashboard';
import SupplierOrders from './components/orders/SupplierOrders';
import SupplierSettings from './components/settings/SupplierSettings';
import CustomerList from './components/customers/CustomerList';
import CustomerProfile from './components/customers/CustomerProfile';
import PaymentList from './components/payments/PaymentList';
import ReviewsList from './components/supplier/ReviewsList';

const OwnerProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/owner/login" replace />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <CustomerAuthProvider>
        <div className="min-h-screen w-full bg-background text-on-background">
          <Routes>
            {/* Public Customer Marketplace & Chakki Storefront */}
            <Route path="/" element={<MarketplaceHome />} />
            <Route path="/customer" element={<MarketplaceHome />} />
            <Route path="/chakki/:supplierId" element={<OrderForm />} />
            <Route path="/customer/order" element={<OrderForm />} />
            <Route path="/customer/orders" element={<CustomerOrders />} />
            <Route path="/customer/login" element={<CustomerLogin />} />
            <Route path="/customer/register" element={<CustomerRegister />} />

            {/* Chakki Mill Owner Auth */}
            <Route path="/owner/login" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/owner/register" element={<Register />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Chakki Mill Owner Portal */}
            <Route
              path="/owner/*"
              element={
                <OwnerProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/orders" element={<SupplierOrders />} />
                      <Route path="/settings" element={<SupplierSettings />} />
                      <Route path="/customers" element={<CustomerList />} />
                      <Route path="/customers/:id" element={<CustomerProfile />} />
                      <Route path="/payments" element={<PaymentList />} />
                      <Route path="/reviews" element={<ReviewsList />} />
                      <Route path="*" element={<Navigate to="/owner/dashboard" replace />} />
                    </Routes>
                  </Layout>
                </OwnerProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </CustomerAuthProvider>
    </AuthProvider>
  );
};

export default App;
