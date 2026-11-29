import React, { createContext, useContext, useState, ReactNode } from 'react';
import { supplierApi, setSupplierToken } from '../utils/api';

export interface MillOwner {
  id: string;
  _id?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  businessName: string;
  isMachineOpen?: boolean;
  currentServingToken?: number;
  lastIssuedToken?: number;
}

export interface RegisterOwnerData {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  businessName: string;
}

interface AuthContextType {
  supplier: MillOwner | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterOwnerData) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [supplier, setSupplier] = useState<MillOwner | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshProfile = async () => {
    try {
      const res = await supplierApi.get('/auth/me');
      setSupplier(res.data.supplier);
    } catch {
      setSupplierToken(null);
      setSupplier(null);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const res = await supplierApi.post('/auth/login', { email, password });
      setSupplierToken(res.data.token);
      setSupplier(res.data.supplier);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterOwnerData) => {
    setLoading(true);
    try {
      const res = await supplierApi.post('/auth/register', data);
      setSupplierToken(res.data.token);
      setSupplier(res.data.supplier);
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setSupplierToken(null);
    setSupplier(null);
  };

  return (
    <AuthContext.Provider
      value={{
        supplier,
        isAuthenticated: Boolean(supplier),
        login,
        register,
        refreshProfile,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
