import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Play, RefreshCw, Truck } from 'lucide-react';
import { supplierApi, formatToken, formatRupees, ORDER_STATUS_META } from '../../utils/api';
import type { GrainOrder, OrderStatus } from '../../types/graingo';

const SupplierOrders: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'grinding' | 'readymade'>('grinding');
  const [grindingOrders, setGrindingOrders] = useState<GrainOrder[]>([]);
  const [readymadeOrders, setReadymadeOrders] = useState<GrainOrder[]>([]);
  const [currentServingToken, setCurrentServingToken] = useState(0);
  const [lastIssuedToken, setLastIssuedToken] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const fetchOrders = async () => {
    try {
      const [grindRes, attaRes] = await Promise.all([
        supplierApi.get('/orders?orderType=CUSTOM_GRINDING'),
        supplierApi.get('/orders?orderType=READYMADE_ATTA'),
      ]);
      setGrindingOrders(grindRes.data.orders || []);
      setReadymadeOrders(attaRes.data.orders || []);
      setCurrentServingToken(grindRes.data.currentServingToken || 0);
      setLastIssuedToken(grindRes.data.lastIssuedToken || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateOrderStatus = async (orderId: string, status: OrderStatus, advanceToken = false) => {
    setBusyId(orderId);
    setFeedback('');
    try {
      const res = await supplierApi.put(`/orders/${orderId}/status`, { status, advanceToken });
      setCurrentServingToken(res.data.currentServingToken ?? currentServingToken);
      setLastIssuedToken(res.data.lastIssuedToken ?? lastIssuedToken);
      setFeedback(`Updated order status to ${ORDER_STATUS_META[status].label}.`);
      await fetchOrders();
    } finally {
      setBusyId(null);
    }
  };

  const handleAdvanceToken = async () => {
    setBusyId('advance');
    try {
      const res = await supplierApi.post('/orders/advance-token', {});
      setCurrentServingToken(res.data.currentServingToken);
      setLastIssuedToken(res.data.lastIssuedToken);
      setFeedback(`Live queue moved to Token ${formatToken(res.data.currentServingToken)}.`);
    } finally {
      setBusyId(null);
    }
  };

  const filterList = (list: GrainOrder[]) =>
    statusFilter === 'all' ? list : list.filter((o) => o.status === statusFilter);

  const visibleGrinding = filterList(grindingOrders);
  const visibleReadymade = filterList(readymadeOrders);

  return (
    <div className="space-y-6">
      {/* Live Token Counter Banner */}
      <div className="rounded border border-outline bg-surface-container-lowest p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <div>
            <p className="text-xs font-bold text-on-surface-variant">Now Serving at Chakki</p>
            <p className="font-mono-tabular text-3xl font-bold text-secondary">
              {formatToken(currentServingToken)}
            </p>
          </div>
          <div className="h-10 w-px bg-outline-variant hidden sm:block" />
          <div>
            <p className="text-xs font-bold text-on-surface-variant">Last Issued Token</p>
            <p className="font-mono-tabular text-3xl font-bold text-on-surface">
              {formatToken(lastIssuedToken)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchOrders}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-outline-variant text-xs font-semibold text-on-surface-variant hover:text-primary hover:bg-surface-container-low cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Queue
          </button>
          <button
            type="button"
            disabled={busyId === 'advance'}
            onClick={handleAdvanceToken}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
          >
            <span>Advance Token</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded border border-primary/40 bg-surface-variant text-sm font-semibold text-primary">
          {feedback}
        </div>
      )}

      {/* Tabs + Status Filter */}
      <div className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
        <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-4">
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
              Today&apos;s Grinding Queue ({grindingOrders.length})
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

          <div className="flex items-center gap-2">
            <label htmlFor="order-status-filter" className="text-xs font-semibold text-on-surface-variant">
              Filter:
            </label>
            <select
              id="order-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest text-xs font-semibold text-on-surface"
            >
              <option value="all">All Statuses</option>
              <option value="TOKEN_BOOKED">Token Booked</option>
              <option value="GRAIN_RECEIVED">Grain Received</option>
              <option value="GRINDING_IN_PROGRESS">Grinding Now</option>
              <option value="READY">Ready</option>
              <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-on-surface-variant">Loading mill queue...</div>
        ) : activeTab === 'grinding' ? (
          <div key="panel-grinding" className="animate-surface-enter divide-y divide-outline-variant">
            {visibleGrinding.length === 0 ? (
              <div className="p-10 text-center text-sm text-on-surface-variant">
                No grinding reservations match this filter.
              </div>
            ) : (
              visibleGrinding.map((ord) => {
                const meta = ORDER_STATUS_META[ord.status];
                return (
                  <div
                    key={ord._id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-surface-container-low/40"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-16 shrink-0 text-center py-2 rounded border border-outline-variant bg-surface-container-low">
                        <span className="block text-[11px] font-semibold text-on-surface-variant">Token</span>
                        <span className="font-mono-tabular text-xl font-bold text-secondary">
                          {formatToken(ord.tokenNumber)}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display font-bold text-base text-on-surface">
                            {ord.grainType} · <span className="font-mono-tabular">{ord.approxWeightKg} kg</span>
                          </h3>
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${meta.toneClass}`}>
                            {meta.label}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
                          <span className="px-2 py-0.5 rounded-[2px] border border-outline-variant bg-surface-container-low font-semibold text-on-surface">
                            Texture: {ord.grindingTexture}
                          </span>
                          <span className="px-2 py-0.5 rounded-[2px] border border-outline-variant bg-surface-container-low font-semibold text-on-surface">
                            Cleaning (Safai): {ord.needsCleaning ? 'Yes' : 'No'}
                          </span>
                          <span>·</span>
                          <span className="font-mono-tabular">{ord.slotTime}</span>
                          <span>·</span>
                          <span>
                            {ord.serviceMode === 'HOME_PICKUP_DELIVERY'
                              ? 'Home Pickup & Delivery'
                              : 'Self Drop & Pickup'}
                          </span>
                        </div>

                        <p className="text-xs text-on-surface-variant">
                          Customer: <strong className="text-on-surface">{ord.customer?.name}</strong> ({ord.customer?.phone})
                          {ord.notes ? ` · Note: ${ord.notes}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                      <div className="text-right mr-2">
                        <p className="font-mono-tabular font-bold text-base text-on-surface">
                          {formatRupees(ord.priceBreakdown?.totalAmount || 0)}
                        </p>
                        <p className="text-[11px] text-on-surface-variant uppercase">
                          {ord.paymentMethod || 'cash'}
                        </p>
                      </div>

                      {ord.status === 'TOKEN_BOOKED' && (
                        <button
                          type="button"
                          disabled={busyId === ord._id}
                          onClick={() => updateOrderStatus(ord._id, 'GRAIN_RECEIVED')}
                          className="px-3.5 py-2 rounded text-xs font-semibold border border-primary text-primary hover:bg-surface-variant transition-colors duration-state-change cursor-pointer"
                        >
                          Mark Grain Received
                        </button>
                      )}
                      {ord.status === 'GRAIN_RECEIVED' && (
                        <button
                          type="button"
                          disabled={busyId === ord._id}
                          onClick={() => updateOrderStatus(ord._id, 'GRINDING_IN_PROGRESS')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold bg-secondary text-on-secondary hover:opacity-95 transition-colors duration-state-change cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" /> Start Grinding
                        </button>
                      )}
                      {ord.status === 'GRINDING_IN_PROGRESS' && (
                        <button
                          type="button"
                          disabled={busyId === ord._id}
                          onClick={() => updateOrderStatus(ord._id, 'READY', true)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Mark Ready &amp; Advance Token
                        </button>
                      )}
                      {ord.status === 'READY' && ord.serviceMode === 'HOME_PICKUP_DELIVERY' && (
                        <button
                          type="button"
                          disabled={busyId === ord._id}
                          onClick={() => updateOrderStatus(ord._id, 'OUT_FOR_DELIVERY')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold bg-secondary text-on-secondary cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" /> Out for Delivery
                        </button>
                      )}
                      {(ord.status === 'READY' || ord.status === 'OUT_FOR_DELIVERY') && (
                        <button
                          type="button"
                          disabled={busyId === ord._id}
                          onClick={() => updateOrderStatus(ord._id, 'COMPLETED')}
                          className="px-3.5 py-2 rounded text-xs font-semibold border border-outline text-on-surface hover:bg-surface-container-low cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div key="panel-readymade" className="animate-surface-enter divide-y divide-outline-variant">
            {visibleReadymade.length === 0 ? (
              <div className="p-10 text-center text-sm text-on-surface-variant">
                No readymade atta orders match this filter.
              </div>
            ) : (
              visibleReadymade.map((ord) => {
                const meta = ORDER_STATUS_META[ord.status];
                return (
                  <div
                    key={ord._id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-surface-container-low/40"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display font-bold text-base text-on-surface">
                          {ord.customer?.name}
                        </h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${meta.toneClass}`}>
                          {meta.label}
                        </span>
                        {ord.isMonthlySubscription && (
                          <span className="px-2 py-0.5 rounded-[2px] border border-primary/40 bg-surface-variant text-xs font-semibold text-primary">
                            Monthly Subscription · {ord.subscriptionActive ? 'Active' : 'Paused'}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-on-surface space-y-0.5">
                        {(ord.items || []).map((item, idx) => (
                          <p key={idx}>
                            {item.name} ({item.grainType}) —{' '}
                            <span className="font-mono-tabular font-bold">
                              {item.packSizeKg} kg × {item.quantity} ({formatRupees(item.unitPrice * item.quantity)})
                            </span>
                          </p>
                        ))}
                      </div>

                      <p className="text-xs text-on-surface-variant">
                        Deliver to: {ord.deliveryAddress} · Phone: {ord.customer?.phone}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-mono-tabular font-bold text-lg text-on-surface mr-2">
                        {formatRupees(ord.priceBreakdown?.totalAmount || 0)}
                      </p>

                      {ord.status === 'TOKEN_BOOKED' && (
                        <button
                          type="button"
                          disabled={busyId === ord._id}
                          onClick={() => updateOrderStatus(ord._id, 'READY')}
                          className="px-3.5 py-2 rounded text-xs font-semibold bg-primary text-on-primary hover:bg-primary-container cursor-pointer"
                        >
                          Mark Packed &amp; Ready
                        </button>
                      )}
                      {ord.status === 'READY' && (
                        <button
                          type="button"
                          disabled={busyId === ord._id}
                          onClick={() => updateOrderStatus(ord._id, 'OUT_FOR_DELIVERY')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold bg-secondary text-on-secondary cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" /> Out for Delivery
                        </button>
                      )}
                      {(ord.status === 'READY' || ord.status === 'OUT_FOR_DELIVERY') && (
                        <button
                          type="button"
                          disabled={busyId === ord._id}
                          onClick={() => updateOrderStatus(ord._id, 'COMPLETED')}
                          className="px-3.5 py-2 rounded text-xs font-semibold border border-outline text-on-surface hover:bg-surface-container-low cursor-pointer"
                        >
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SupplierOrders;
