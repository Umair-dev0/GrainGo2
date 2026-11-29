import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';
import { CustomerAuthProvider } from './contexts/CustomerAuthContext.tsx';
import CustomerRegister from './components/customerPortal/CustomerRegister.tsx';
import CustomerLogin from './components/customerPortal/CustomerLogin.tsx';
import MarketplaceHome from './components/customerPortal/MarketplaceHome.tsx';
import OrderForm from './components/customerPortal/OrderForm.tsx';
import Login from './components/auth/Login.tsx';
import Register from './components/auth/Register.tsx';
import Dashboard from './components/dashboard/Dashboard.tsx';
import CustomerList from './components/customers/CustomerList.tsx';
import DeliveryList from './components/deliveries/DeliveryList.tsx';
import DeliveryForm from './components/deliveries/DeliveryForm.tsx';
import PaymentList from './components/payments/PaymentList.tsx';
import PaymentForm from './components/payments/PaymentForm.tsx';
import EmptyCanList from './components/emptyCans/EmptyCanList.tsx';
import Layout from './components/layout/Layout.tsx';
import SupplierSettings from './components/settings/SupplierSettings.tsx';
import SupplierOrders from './components/orders/SupplierOrders.tsx';
import CustomerOrders from './components/customerPortal/CustomerOrders.tsx';
import CustomerProfile from './components/customers/CustomerProfile.tsx';
import LateFeePaymentHistory from './components/payments/LateFeePaymentHistory.tsx';
import LateFeePaymentFormSimple from './components/payments/LateFeePaymentFormSimple.tsx';
import OutstandingLateFeesList from './components/payments/OutstandingLateFeesList.tsx';
import MyLateFees from './components/customerPortal/MyLateFees.tsx';
/*import LandingPage from './components/LandingPage.tsx';*/

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const CustomerProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Lazy import to avoid circulars
  const { useCustomerAuth } = require('./contexts/CustomerAuthContext.tsx');
  const { isAuthenticated, loading } = useCustomerAuth();
  if (loading) return null; // or a spinner if desired
  return isAuthenticated ? <>{children}</> : <Navigate to="/customer/login" />;
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <CustomerAuthProvider>
        <Box sx={{ minHeight: '100vh', width: '100%' }}>
          <Routes>
            {/*<Route path="/" element={<LandingPage />} />*/}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Public customer portal routes */}
            <Route path="/customer/register" element={<CustomerRegister />} />
            <Route path="/customer/login" element={<CustomerLogin />} />

            <Route path="/customer" element={
              <CustomerProtectedRoute>
                <MarketplaceHome />
              </CustomerProtectedRoute>
            }
            />

            <Route
              path="/customer/order"
              element={
                <CustomerProtectedRoute>
                  <OrderForm />
                </CustomerProtectedRoute>
              }
            />
            <Route
              path="/customer/orders"
              element={
                <CustomerProtectedRoute>
                  <CustomerOrders />
                </CustomerProtectedRoute>
              }
            />
            <Route
              path="/customer/late-fees"
              element={
                <CustomerProtectedRoute>
                  <MyLateFees />
                </CustomerProtectedRoute>
              }
            />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/customers" element={<CustomerList />} />
                      <Route path="/customers/:id/profile" element={<CustomerProfile />} />
                      <Route path="/deliveries" element={<DeliveryList />} />
                      <Route path="/deliveries/:id/edit" element={<DeliveryForm />} />
                      <Route path="/payments" element={<PaymentList />} />
                      <Route path="/payments/:id/edit" element={<PaymentForm />} />
                      <Route path="/empty-cans" element={<EmptyCanList />} />
                      <Route path="/orders" element={<SupplierOrders />} />
                      <Route path="/settings" element={<SupplierSettings />} />
                      <Route path="/late-fee-payments" element={<LateFeePaymentHistory />} />
                      <Route path="/late-fee-payments/new" element={<LateFeePaymentFormSimple />} />
                      <Route path="/late-fee-payments/outstanding" element={<OutstandingLateFeesList />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Box>
      </CustomerAuthProvider>
    </AuthProvider>
  );
};

export default App;
