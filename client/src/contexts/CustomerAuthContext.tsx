import React, { createContext, useContext, useState, ReactNode } from 'react';
import { customerApi, setCustomerToken } from '../utils/api';
import type { CustomerAccount } from '../types/graingo';

export interface RegisterCustomerData {
  name: string;
  phone: string;
  pin: string;
  address: string;
  email?: string;
  customerType?: 'home' | 'shop' | 'office';
}

interface CustomerAuthContextType {
  customer: CustomerAccount | null;
  isAuthenticated: boolean;
  login: (phone: string, pin: string) => Promise<void>;
  register: (data: RegisterCustomerData) => Promise<void>;
  loginDemoCustomer: () => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const CustomerAuthContext = createContext<CustomerAuthContextType | undefined>(undefined);

export const useCustomerAuth = () => {
  const ctx = useContext(CustomerAuthContext);
  if (!ctx) throw new Error('useCustomerAuth must be used within CustomerAuthProvider');
  return ctx;
};

export const CustomerAuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [customer, setCustomer] = useState<CustomerAccount | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (phone: string, pin: string) => {
    setLoading(true);
    try {
      const res = await customerApi.post('/customer-auth/login', { phone, pin });
      setCustomerToken(res.data.token);
      setCustomer(res.data.customer);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterCustomerData) => {
    setLoading(true);
    try {
      const res = await customerApi.post('/customer-auth/register', data);
      setCustomerToken(res.data.token);
      setCustomer(res.data.customer);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const loginDemoCustomer = async () => {
    await login('9876543210', '1234');
  };

  const logout = () => {
    setCustomerToken(null);
    setCustomer(null);
  };

  return (
    <CustomerAuthContext.Provider
      value={{
        customer,
        isAuthenticated: Boolean(customer),
        login,
        register,
        loginDemoCustomer,
        logout,
        loading,
      }}
    >
      {children}
    </CustomerAuthContext.Provider>
  );
};
