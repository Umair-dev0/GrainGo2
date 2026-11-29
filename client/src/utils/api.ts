import axios from 'axios';
import type { OrderStatus } from '../types/graingo';

// Dedicated Axios instances with in-memory Bearer tokens (never persisted in localStorage)
export const publicApi = axios.create({ baseURL: '/api' });
export const customerApi = axios.create({ baseURL: '/api' });
export const supplierApi = axios.create({ baseURL: '/api' });

let customerAccessToken: string | null = null;
let supplierAccessToken: string | null = null;

export function setCustomerToken(token: string | null) {
  customerAccessToken = token;
  if (token) {
    customerApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete customerApi.defaults.headers.common['Authorization'];
  }
}

export function getCustomerToken() {
  return customerAccessToken;
}

export function setSupplierToken(token: string | null) {
  supplierAccessToken = token;
  if (token) {
    supplierApi.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete supplierApi.defaults.headers.common['Authorization'];
  }
}

export function getSupplierToken() {
  return supplierAccessToken;
}

export function formatToken(num?: number | null): string {
  if (!num || num <= 0) return '#00';
  return `#${String(num).padStart(2, '0')}`;
}

export function formatRupees(amount: number): string {
  const rounded = Math.round((Number(amount || 0) + Number.EPSILON) * 100) / 100;
  return Number.isInteger(rounded) ? `₹${rounded}` : `₹${rounded.toFixed(2)}`;
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; toneClass: string }
> = {
  TOKEN_BOOKED: {
    label: 'Token Booked',
    toneClass: 'bg-surface-container-low text-tertiary border-outline-variant',
  },
  GRAIN_RECEIVED: {
    label: 'Grain Received',
    toneClass: 'bg-surface-variant text-primary border-primary/30',
  },
  GRINDING_IN_PROGRESS: {
    label: 'Grinding Now',
    toneClass: 'bg-secondary-container/35 text-secondary border-secondary/40',
  },
  READY: {
    label: 'Ready for Pickup',
    toneClass: 'bg-primary text-on-primary border-primary',
  },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    toneClass: 'bg-secondary-container/35 text-secondary border-secondary/40',
  },
  COMPLETED: {
    label: 'Completed',
    toneClass: 'bg-surface-container text-on-surface-variant border-outline-variant',
  },
  CANCELLED: {
    label: 'Cancelled',
    toneClass: 'bg-error-container text-on-error-container border-error/30',
  },
};

export const GRAIN_LABELS: Record<string, { title: string; subtitle: string }> = {
  Wheat: { title: 'Wheat (Gehun)', subtitle: 'Soft daily rotis & phulkas' },
  Jowar: { title: 'Jowar (Jari)', subtitle: 'Gluten-free crisp bhakris' },
  Makka: { title: 'Makka (Maize)', subtitle: 'Winter makki di roti' },
  Bajra: { title: 'Bajra', subtitle: 'Warming pearl millet rotis' },
  Multigrain: { title: 'Multigrain', subtitle: 'Custom blended nutrition atta' },
};
