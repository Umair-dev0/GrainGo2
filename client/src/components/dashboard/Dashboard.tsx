import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Play, Power, RefreshCw } from 'lucide-react';
import { supplierApi, formatToken, formatRupees, ORDER_STATUS_META } from '../../utils/api';
import type { GrainOrder, OrderStatus } from '../../types/graingo';

interface DashboardData {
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

const Dashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'grinding' | 'readymade'>('grinding');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    try {
      setError('');
      const res = await supplierApi.get('/dashboard/stats');
      setData(res.data);
    } catch {
      setError('Unable to load mill ledger. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleToggleMachine = async () => {
    if (!data) return;
    setBusyId('machine-toggle');
    try {
      await supplierApi.put('/supplier-settings/machine', {
        isMachineOpen: !data.machine.isMachineOpen,
      });
      await fetchDashboard();
    } finally {
      setBusyId(null);
    }
  };

  const handleAdvanceToken = async () => {
    setBusyId('advance-token');
    try {
      await supplierApi.post('/orders/advance-token', {});
      await fetchDashboard();
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusUpdate = async (orderId: string, status: OrderStatus, advanceToken = false) => {
    setBusyId(orderId);
    try {
      await supplierApi.put(`/orders/${orderId}/status`, { status, advanceToken });
      await fetchDashboard();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-28 rounded border border-outline-variant bg-surface-container-low animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 rounded border border-outline-variant bg-surface-container-lowest animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 rounded border border-error bg-error-container text-on-error-container flex items-center justify-between">
        <p className="text-sm font-semibold">{error || 'Dashboard unavailable'}</p>
        <button
          type="button"
          onClick={fetchDashboard}
          className="px-3 py-1.5 rounded bg-error text-on-error text-xs font-semibold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const { machine, overview, grindingQueue, readymadeOrders } = data;
  const queueProgressPct =
    machine.lastIssuedToken > 0
      ? Math.min(100, Math.round((machine.currentServingToken / machine.lastIssuedToken) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Live Mill Status & Serving Token Board */}
      <section className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
        <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl text-on-surface">{machine.businessName}</h1>
            <p className="text-sm text-on-surface-variant mt-0.5">
              Live Chakki token board &amp; daily flour production ledger
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={busyId === 'machine-toggle'}
              onClick={handleToggleMachine}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold border transition-colors duration-state-change cursor-pointer ${
                machine.isMachineOpen
                  ? 'bg-primary text-on-primary border-primary hover:bg-primary-container'
                  : 'bg-error-container text-on-error-container border-error hover:opacity-90'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{machine.isMachineOpen ? 'Chakki Open' : 'Chakki Closed'}</span>
            </button>

            <button
              type="button"
              disabled={busyId === 'advance-token'}
              onClick={handleAdvanceToken}
              className="inline-flex items-center gap-2 px-4 py-2 rounded text-sm font-semibold border border-outline bg-surface-container-lowest text-on-surface hover:bg-surface-container-low transition-colors duration-state-change cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>Advance Serving Token</span>
            </button>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          <div>
            <p className="text-xs font-bold text-on-surface-variant">Now Serving Token</p>
            <p className="font-mono-tabular text-4xl font-bold text-secondary mt-1">
              {formatToken(machine.currentServingToken)}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">
              Last issued today: <span className="font-mono-tabular font-bold text-on-surface">{formatToken(machine.lastIssuedToken)}</span>
            </p>
          </div>

          <div className="md:col-span-2 space-y-2">
            <div className="flex items-center justify-between text-xs text-on-surface-variant">
              <span>Daily Token Queue Progress</span>
              <span className="font-mono-tabular font-bold text-on-surface">{queueProgressPct}% served</span>
            </div>
            <div className="w-full h-3 rounded-[2px] bg-surface-container-high overflow-hidden border border-outline-variant">
              <div
                className="h-full bg-primary transition-[width] duration-progress-fill"
                style={{ width: `${queueProgressPct}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant pt-1">
              <span>
                Machine Capacity: <strong className="font-mono-tabular text-on-surface">{machine.maxCapacityKgPerHour} kg/hr</strong>
              </span>
              <Link to="/owner/settings" className="font-semibold text-primary hover:underline">
                Configure Rates &amp; Slots
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Ledger Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
          <p className="text-xs font-bold text-on-surface-variant">Active Grinding Queue</p>
          <p className="font-mono-tabular text-3xl font-bold text-on-surface mt-2">
            {overview.activeTokensCount}
          </p>
          <p className="text-xs text-on-surface-variant mt-1">
            Total booked: <span className="font-mono-tabular font-semibold">{overview.totalKgBooked} kg</span>
          </p>
        </div>

        <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
          <p className="text-xs font-bold text-on-surface-variant">Readymade Atta Orders</p>
          <p className="font-mono-tabular text-3xl font-bold text-on-surface mt-2">
            {overview.readymadeOrdersCount}
          </p>
          <p className="text-xs text-on-surface-variant mt-1">
            Monthly subscriptions: <span className="font-mono-tabular font-semibold text-primary">{overview.activeSubscriptions} active</span>
          </p>
        </div>

        <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
          <p className="text-xs font-bold text-on-surface-variant">Ledger Revenue</p>
          <p className="font-mono-tabular text-3xl font-bold text-primary mt-2">
            {formatRupees(overview.totalRevenue)}
          </p>
          <p className="text-xs text-on-surface-variant mt-1">
            Pending collection: <span className="font-mono-tabular font-semibold text-secondary">{formatRupees(overview.pendingPayments)}</span>
          </p>
        </div>

        <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
          <p className="text-xs font-bold text-on-surface-variant">Neighbourhood Customers</p>
          <p className="font-mono-tabular text-3xl font-bold text-on-surface mt-2">
            {overview.totalCustomers}
          </p>
          <p className="text-xs text-on-surface-variant mt-1">
            Linked households &amp; shops
          </p>
        </div>
      </section>

      {/* Split Dual-Tab Live Operations Preview */}
      <section className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
        <div className="px-6 py-3 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-4">
          <div role="tablist" className="flex items-center gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'grinding'}
              onClick={() => setActiveTab('grinding')}
              className={`px-4 py-2 rounded text-sm font-semibold transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                activeTab === 'grinding'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              Today&apos;s Grinding Queue ({grindingQueue.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'readymade'}
              onClick={() => setActiveTab('readymade')}
              className={`px-4 py-2 rounded text-sm font-semibold transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                activeTab === 'readymade'
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              Readymade Atta Orders ({readymadeOrders.length})
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchDashboard}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            <Link to="/owner/orders" className="text-xs font-semibold text-primary hover:underline">
              Full Queue Board
            </Link>
          </div>
        </div>

        {activeTab === 'grinding' ? (
          <div key="tab-grinding" className="animate-surface-enter overflow-x-auto">
            {grindingQueue.length === 0 ? (
              <div className="p-8 text-center text-sm text-on-surface-variant">
                No grinding tokens booked yet today.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low/60 text-xs font-bold text-on-surface-variant">
                    <th className="py-3 px-4">Token</th>
                    <th className="py-3 px-4">Customer &amp; Slot</th>
                    <th className="py-3 px-4">Grain &amp; Weight</th>
                    <th className="py-3 px-4">Texture &amp; Cleaning</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant text-sm">
                  {grindingQueue.slice(0, 6).map((ord) => {
                    const meta = ORDER_STATUS_META[ord.status];
                    return (
                      <tr key={ord._id} className="hover:bg-surface-container-low/50">
                        <td className="py-3.5 px-4 font-mono-tabular font-bold text-base text-secondary">
                          {formatToken(ord.tokenNumber)}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-on-surface">{ord.customer?.name}</p>
                          <p className="text-xs text-on-surface-variant font-mono-tabular">
                            {ord.slotTime} · {ord.serviceMode === 'HOME_PICKUP_DELIVERY' ? 'Home Pickup' : 'Self Drop'}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-on-surface">{ord.grainType}</p>
                          <p className="text-xs font-mono-tabular text-on-surface-variant">
                            {ord.approxWeightKg} kg · {formatRupees(ord.priceBreakdown?.totalAmount || 0)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <span className="inline-block px-2 py-0.5 rounded-[2px] border border-outline-variant bg-surface-container-low font-semibold text-on-surface mr-1.5">
                            {ord.grindingTexture}
                          </span>
                          <span className="text-on-surface-variant">
                            Safai: <strong>{ord.needsCleaning ? 'Yes' : 'No'}</strong>
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.toneClass}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {ord.status === 'TOKEN_BOOKED' && (
                            <button
                              type="button"
                              disabled={busyId === ord._id}
                              onClick={() => handleStatusUpdate(ord._id, 'GRAIN_RECEIVED')}
                              className="px-3 py-1.5 rounded text-xs font-semibold border border-primary text-primary hover:bg-surface-variant transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                            >
                              Mark Grain Received
                            </button>
                          )}
                          {ord.status === 'GRAIN_RECEIVED' && (
                            <button
                              type="button"
                              disabled={busyId === ord._id}
                              onClick={() => handleStatusUpdate(ord._id, 'GRINDING_IN_PROGRESS')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold bg-secondary text-on-secondary hover:opacity-95 transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                            >
                              <Play className="w-3 h-3" /> Start Grinding
                            </button>
                          )}
                          {ord.status === 'GRINDING_IN_PROGRESS' && (
                            <button
                              type="button"
                              disabled={busyId === ord._id}
                              onClick={() => handleStatusUpdate(ord._id, 'READY', true)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Mark Ready &amp; Advance
                            </button>
                          )}
                          {ord.status === 'READY' && (
                            <button
                              type="button"
                              disabled={busyId === ord._id}
                              onClick={() => handleStatusUpdate(ord._id, 'COMPLETED')}
                              className="px-3 py-1.5 rounded text-xs font-semibold border border-outline text-on-surface hover:bg-surface-container-low whitespace-nowrap cursor-pointer"
                            >
                              Mark Completed
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <div key="tab-readymade" className="animate-surface-enter overflow-x-auto">
            {readymadeOrders.length === 0 ? (
              <div className="p-8 text-center text-sm text-on-surface-variant">
                No readymade atta orders received yet.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container-low/60 text-xs font-bold text-on-surface-variant">
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Atta Packs</th>
                    <th className="py-3 px-4">Plan</th>
                    <th className="py-3 px-4 text-right">Amount</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant text-sm">
                  {readymadeOrders.map((ord) => {
                    const meta = ORDER_STATUS_META[ord.status];
                    return (
                      <tr key={ord._id} className="hover:bg-surface-container-low/50">
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-on-surface">{ord.customer?.name}</p>
                          <p className="text-xs text-on-surface-variant truncate max-w-[220px]">{ord.deliveryAddress}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-on-surface">
                          {(ord.items || []).map((it, idx) => (
                            <div key={idx}>
                              {it.name} · <span className="font-mono-tabular font-semibold">{it.packSizeKg} kg × {it.quantity}</span>
                            </div>
                          ))}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          {ord.isMonthlySubscription ? (
                            <span className="font-semibold text-primary">
                              Monthly Auto-Deliver {ord.subscriptionActive ? '(Active)' : '(Paused)'}
                            </span>
                          ) : (
                            <span className="text-on-surface-variant">One-time Pack</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-tabular font-bold text-on-surface">
                          {formatRupees(ord.priceBreakdown?.totalAmount || 0)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border ${meta.toneClass}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {ord.status === 'TOKEN_BOOKED' && (
                            <button
                              type="button"
                              disabled={busyId === ord._id}
                              onClick={() => handleStatusUpdate(ord._id, 'READY')}
                              className="px-3 py-1.5 rounded text-xs font-semibold bg-primary text-on-primary hover:bg-primary-container whitespace-nowrap cursor-pointer"
                            >
                              Pack Ready
                            </button>
                          )}
                          {ord.status === 'READY' && (
                            <button
                              type="button"
                              disabled={busyId === ord._id}
                              onClick={() => handleStatusUpdate(ord._id, 'OUT_FOR_DELIVERY')}
                              className="px-3 py-1.5 rounded text-xs font-semibold bg-secondary text-on-secondary whitespace-nowrap cursor-pointer"
                            >
                              Dispatch Delivery
                            </button>
                          )}
                          {ord.status === 'OUT_FOR_DELIVERY' && (
                            <button
                              type="button"
                              disabled={busyId === ord._id}
                              onClick={() => handleStatusUpdate(ord._id, 'COMPLETED')}
                              className="px-3 py-1.5 rounded text-xs font-semibold border border-primary text-primary hover:bg-surface-variant whitespace-nowrap cursor-pointer"
                            >
                              Mark Delivered
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
