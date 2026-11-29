import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Power,
  SkipForward,
  RefreshCw,
  Wheat,
  ShoppingBag,
  IndianRupee,
  Users,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { supplierApi, formatRupees, formatToken } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import type { GrainOrder, OrderStatus } from '../../types/graingo';
import { LedgerCard, StatusBadge, EmptyState } from '../shared/GrainGoPrimitives';

interface DashboardStats {
  machine: {
    businessName: string;
    isMachineOpen: boolean;
    currentServingToken: number;
    lastIssuedToken: number;
    maxCapacityKgPerHour: number;
  };
  overview: {
    totalCustomers: number;
    activeTokensCount: number;
    totalKgBooked: number;
    readymadeOrdersCount: number;
    activeSubscriptions: number;
    totalRevenue: number;
    pendingPayments: number;
  };
  grindingQueue: GrainOrder[];
  readymadeOrders: GrainOrder[];
}

const NEXT_STATUS_ACTION: Partial<
  Record<OrderStatus, { next: OrderStatus; label: string }>
> = {
  TOKEN_BOOKED: { next: 'GRAIN_RECEIVED', label: 'Mark Grain Received' },
  GRAIN_RECEIVED: { next: 'GRINDING_IN_PROGRESS', label: 'Start Grinding' },
  GRINDING_IN_PROGRESS: { next: 'READY', label: 'Mark Ready' },
  READY: { next: 'COMPLETED', label: 'Complete Handover' },
  OUT_FOR_DELIVERY: { next: 'COMPLETED', label: 'Mark Delivered' },
};

const Dashboard: React.FC = () => {
  const { refreshProfile } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await supplierApi.get<DashboardStats>('/dashboard/stats');
      setStats(res.data);
    } catch {
      setMessage('Could not load live queue board.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleToggleMachine = async () => {
    if (!stats) return;
    setBusyAction('machine');
    setMessage('');
    try {
      await supplierApi.put('/supplier-settings/machine', {
        isMachineOpen: !stats.machine.isMachineOpen,
      });
      await Promise.all([loadDashboard(), refreshProfile()]);
      setMessage(
        stats.machine.isMachineOpen
          ? 'Chakki marked Closed — new bookings paused.'
          : 'Chakki is now Open for grinding slots and atta orders.'
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleAdvanceToken = async () => {
    setBusyAction('token');
    setMessage('');
    try {
      const res = await supplierApi.post('/orders/advance-token');
      await Promise.all([loadDashboard(), refreshProfile()]);
      setMessage(`Live serving board updated to Token ${formatToken(res.data.currentServingToken)}.`);
    } finally {
      setBusyAction(null);
    }
  };

  const handleOrderStep = async (order: GrainOrder, nextStatus: OrderStatus) => {
    setBusyAction(order._id);
    setMessage('');
    try {
      const resolvedNext =
        order.status === 'READY' && order.serviceMode === 'HOME_PICKUP_DELIVERY'
          ? 'OUT_FOR_DELIVERY'
          : nextStatus;
      await supplierApi.put(`/orders/${order._id}/status`, {
        status: resolvedNext,
        advanceToken: resolvedNext === 'READY',
      });
      await Promise.all([loadDashboard(), refreshProfile()]);
      setMessage(
        `Token ${formatToken(order.tokenNumber)} updated to ${resolvedNext.replace(/_/g, ' ')}.`
      );
    } finally {
      setBusyAction(null);
    }
  };

  if (loading && !stats) {
    return (
      <div className="bg-surface-container-lowest border border-outline-variant rounded p-10 text-center text-sm text-on-surface-variant">
        Loading live Chakki queue board...
      </div>
    );
  }

  if (!stats) return null;

  const activeQueue = stats.grindingQueue.filter(
    (o) => !['COMPLETED', 'CANCELLED'].includes(o.status)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-secondary">
            Live Machine &amp; Queue Desk
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface">
            {stats.machine.businessName}
          </h1>
        </div>
        <button
          type="button"
          onClick={loadDashboard}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline bg-surface-container-lowest text-xs font-bold text-on-surface hover:border-primary cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Board
        </button>
      </div>

      {message && (
        <div className="px-4 py-3 rounded bg-surface-variant border border-primary/30 text-primary text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Primary Operator Controls: Machine Toggle + Live Serving Token */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-surface-container-lowest border border-outline rounded p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Chakki Power Status
            </p>
            <p
              className={`font-display font-bold text-2xl mt-1 ${
                stats.machine.isMachineOpen ? 'text-primary' : 'text-error'
              }`}
            >
              {stats.machine.isMachineOpen ? 'Machine Open' : 'Machine Closed'}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">
              Capacity:{' '}
              <span className="font-mono-tabular font-bold text-on-surface">
                {stats.machine.maxCapacityKgPerHour} kg/hr
              </span>
            </p>
          </div>
          <button
            type="button"
            disabled={busyAction === 'machine'}
            onClick={handleToggleMachine}
            className={`inline-flex items-center gap-2 px-4 py-3 rounded text-xs font-bold border transition-colors duration-state-change cursor-pointer ${
              stats.machine.isMachineOpen
                ? 'bg-error-container text-on-error-container border-error/30 hover:bg-error hover:text-on-error'
                : 'bg-primary text-on-primary border-primary hover:bg-primary-container'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{stats.machine.isMachineOpen ? 'Close Mill' : 'Open Mill'}</span>
          </button>
        </section>

        <section className="bg-surface-container-lowest border border-outline rounded p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-on-surface-variant">
              Live Serving Token
            </p>
            <div className="flex items-baseline gap-3 mt-1">
              <span className="font-mono-tabular text-3xl font-bold text-secondary">
                {formatToken(stats.machine.currentServingToken)}
              </span>
              <span className="text-xs font-mono-tabular text-on-surface-variant">
                of {formatToken(stats.machine.lastIssuedToken)} issued today
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={busyAction === 'token'}
            onClick={handleAdvanceToken}
            className="inline-flex items-center gap-2 px-4 py-3 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
            <span>Call Next Token</span>
          </button>
        </section>
      </div>

      {/* KPI Ledger Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded p-4">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-xs font-bold">Active Tokens</span>
            <Wheat className="w-4 h-4 text-secondary" />
          </div>
          <p className="font-mono-tabular text-2xl font-bold text-on-surface mt-2">
            {stats.overview.activeTokensCount}
          </p>
          <p className="text-[11px] font-mono-tabular text-on-surface-variant mt-0.5">
            {stats.overview.totalKgBooked} kg booked
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded p-4">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-xs font-bold">Atta Orders</span>
            <ShoppingBag className="w-4 h-4 text-primary" />
          </div>
          <p className="font-mono-tabular text-2xl font-bold text-on-surface mt-2">
            {stats.overview.readymadeOrdersCount}
          </p>
          <p className="text-[11px] font-mono-tabular text-on-surface-variant mt-0.5">
            {stats.overview.activeSubscriptions} monthly subs
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded p-4">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-xs font-bold">Ledger Revenue</span>
            <IndianRupee className="w-4 h-4 text-primary" />
          </div>
          <p className="font-mono-tabular text-2xl font-bold text-primary mt-2">
            {formatRupees(stats.overview.totalRevenue)}
          </p>
          <p className="text-[11px] font-mono-tabular text-secondary mt-0.5">
            {formatRupees(stats.overview.pendingPayments)} pending
          </p>
        </div>

        <div className="bg-surface-container-lowest border border-outline-variant rounded p-4">
          <div className="flex items-center justify-between text-on-surface-variant">
            <span className="text-xs font-bold">Households</span>
            <Users className="w-4 h-4 text-tertiary" />
          </div>
          <p className="font-mono-tabular text-2xl font-bold text-on-surface mt-2">
            {stats.overview.totalCustomers}
          </p>
          <p className="text-[11px] text-on-surface-variant mt-0.5">Linked to mill</p>
        </div>
      </div>

      {/* Live Grinding Queue Table */}
      <LedgerCard
        title={`Live Grinding Queue (${activeQueue.length} active)`}
        subtitle="Advance tokens as grain arrives, starts stone-milling, and becomes ready for pickup."
        rightSlot={
          <Link
            to="/owner/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
          >
            <span>All Orders</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        {activeQueue.length === 0 ? (
          <EmptyState
            icon={<Wheat className="w-6 h-6" />}
            title="Queue is clear"
            description="No active custom grinding tokens right now. New household bookings will appear here automatically."
          />
        ) : (
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                  <th className="py-2.5 pr-3">Token</th>
                  <th className="py-2.5 px-3">Customer</th>
                  <th className="py-2.5 px-3">Grain &amp; Spec</th>
                  <th className="py-2.5 px-3">Slot</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 pl-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/60 text-xs">
                {activeQueue.map((order) => {
                  const nextAction = NEXT_STATUS_ACTION[order.status];
                  const actionLabel =
                    order.status === 'READY' && order.serviceMode === 'HOME_PICKUP_DELIVERY'
                      ? 'Send for Delivery'
                      : nextAction?.label;
                  return (
                    <tr key={order._id} className="hover:bg-surface-container-low/60">
                      <td className="py-3 pr-3 font-mono-tabular text-base font-bold text-secondary">
                        {formatToken(order.tokenNumber)}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-on-surface">{order.customer?.name}</p>
                        <p className="font-mono-tabular text-[11px] text-on-surface-variant">
                          {order.customer?.phone}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-on-surface">
                          {order.grainType} ·{' '}
                          <span className="font-mono-tabular">{order.approxWeightKg} kg</span>
                        </p>
                        <p className="text-[11px] text-on-surface-variant">
                          {order.grindingTexture}
                          {order.needsCleaning ? ' · +Safai' : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-mono-tabular text-on-surface-variant whitespace-nowrap">
                        {order.slotTime}
                      </td>
                      <td className="py-3 px-3">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        {nextAction && (
                          <button
                            type="button"
                            disabled={busyAction === order._id}
                            onClick={() => handleOrderStep(order, nextAction.next)}
                            className="px-3 py-1.5 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
                          >
                            {actionLabel}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </LedgerCard>
    </div>
  );
};

export default Dashboard;
