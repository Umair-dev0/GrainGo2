import React, { useCallback, useEffect, useState } from 'react';
import { Wheat, ShoppingBag, RefreshCw } from 'lucide-react';
import { supplierApi, formatRupees, formatToken } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import type { GrainOrder, OrderStatus } from '../../types/graingo';
import { LedgerCard, StatusBadge, EmptyState } from '../shared/GrainGoPrimitives';

const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  TOKEN_BOOKED: ['GRAIN_RECEIVED', 'GRINDING_IN_PROGRESS', 'CANCELLED'],
  GRAIN_RECEIVED: ['GRINDING_IN_PROGRESS', 'READY'],
  GRINDING_IN_PROGRESS: ['READY'],
  READY: ['OUT_FOR_DELIVERY', 'COMPLETED'],
  OUT_FOR_DELIVERY: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
};

const ACTION_LABELS: Record<OrderStatus, string> = {
  TOKEN_BOOKED: 'Booked',
  GRAIN_RECEIVED: 'Grain Received',
  GRINDING_IN_PROGRESS: 'Start Grinding',
  READY: 'Mark Ready',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  COMPLETED: 'Complete',
  CANCELLED: 'Cancel',
};

const SupplierOrders: React.FC = () => {
  const { refreshProfile } = useAuth();
  const [tab, setTab] = useState<'CUSTOM_GRINDING' | 'READYMADE_ATTA'>('CUSTOM_GRINDING');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [orders, setOrders] = useState<GrainOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ orderType: tab });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      const res = await supplierApi.get<{ orders: GrainOrder[] }>(`/orders?${params.toString()}`);
      setOrders(res.data.orders || []);
    } finally {
      setLoading(false);
    }
  }, [tab, statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    setBusyId(orderId);
    try {
      await supplierApi.put(`/orders/${orderId}/status`, {
        status,
        advanceToken: status === 'READY',
      });
      await Promise.all([loadOrders(), refreshProfile()]);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Order Fulfillment Ledger
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface">
            Grinding Queue &amp; Atta Orders
          </h1>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline bg-surface-container-lowest text-xs font-bold text-on-surface hover:border-primary cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Mode Switcher & Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded border border-outline overflow-hidden bg-surface-container-lowest">
          <button
            type="button"
            onClick={() => setTab('CUSTOM_GRINDING')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold transition-colors duration-state-change cursor-pointer ${
              tab === 'CUSTOM_GRINDING'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <Wheat className="w-4 h-4" />
            <span>Grinding Queue (Tokens)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('READYMADE_ATTA')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-l border-outline transition-colors duration-state-change cursor-pointer ${
              tab === 'READYMADE_ATTA'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface hover:bg-surface-container-low'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Readymade Atta &amp; Subs</span>
          </button>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded border border-outline bg-surface-container-lowest text-xs font-bold text-on-surface"
        >
          <option value="all">All Statuses</option>
          <option value="TOKEN_BOOKED">Token Booked</option>
          <option value="GRAIN_RECEIVED">Grain Received</option>
          <option value="GRINDING_IN_PROGRESS">Grinding In Progress</option>
          <option value="READY">Ready</option>
          <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <LedgerCard>
        {loading ? (
          <p className="text-xs text-on-surface-variant py-6 text-center">Loading orders...</p>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={tab === 'CUSTOM_GRINDING' ? <Wheat className="w-6 h-6" /> : <ShoppingBag className="w-6 h-6" />}
            title="No matching orders"
            description="Orders matching your current tab and status filter will appear here."
          />
        ) : (
          <div className="divide-y divide-outline-variant">
            {orders.map((order) => {
              const nextOptions = STATUS_TRANSITIONS[order.status] || [];
              return (
                <div
                  key={order._id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      {order.orderType === 'CUSTOM_GRINDING' && (
                        <span className="font-mono-tabular text-base font-bold text-secondary">
                          Token {formatToken(order.tokenNumber)}
                        </span>
                      )}
                      <span className="font-display font-bold text-sm text-on-surface">
                        {order.customer?.name}
                      </span>
                      <span className="font-mono-tabular text-xs text-on-surface-variant">
                        {order.customer?.phone}
                      </span>
                      <StatusBadge status={order.status} />
                      {order.isMonthlySubscription && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-secondary-container/30 text-secondary border border-secondary/30">
                          {order.subscriptionActive ? 'Monthly Sub Active' : 'Sub Paused'}
                        </span>
                      )}
                    </div>

                    {order.orderType === 'CUSTOM_GRINDING' ? (
                      <p className="text-xs text-on-surface-variant">
                        <strong className="text-on-surface">
                          {order.grainType} · {order.approxWeightKg} kg
                        </strong>{' '}
                        ({order.grindingTexture})
                        {order.needsCleaning ? ' · Includes Safai Cleaning' : ''} · Slot:{' '}
                        <span className="font-mono-tabular">{order.slotTime}</span> ·{' '}
                        {order.serviceMode === 'HOME_PICKUP_DELIVERY'
                          ? 'Home Pickup & Delivery'
                          : 'Self Drop & Pickup'}
                      </p>
                    ) : (
                      <p className="text-xs text-on-surface-variant">
                        {(order.items || [])
                          .map((i) => `${i.name} (${i.packSizeKg}kg × ${i.quantity})`)
                          .join(', ')}
                      </p>
                    )}

                    {order.deliveryAddress && (
                      <p className="text-[11px] text-on-surface-variant">
                        Address: {order.deliveryAddress}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span className="font-mono-tabular text-sm font-bold text-primary mr-2">
                      {formatRupees(order.priceBreakdown?.totalAmount || 0)}
                    </span>
                    {nextOptions.map((nextSt) => (
                      <button
                        key={nextSt}
                        type="button"
                        disabled={busyId === order._id}
                        onClick={() => handleStatusChange(order._id, nextSt)}
                        className={`px-3 py-1.5 rounded text-xs font-bold border transition-colors duration-state-change cursor-pointer ${
                          nextSt === 'CANCELLED'
                            ? 'border-error/40 text-error hover:bg-error-container'
                            : 'bg-primary text-on-primary border-primary hover:bg-primary-container'
                        }`}
                      >
                        {ACTION_LABELS[nextSt]}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </LedgerCard>
    </div>
  );
};

export default SupplierOrders;
