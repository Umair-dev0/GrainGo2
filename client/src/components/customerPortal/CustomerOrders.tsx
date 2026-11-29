import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  RefreshCw,
  Wheat,
  ShoppingBag,
  Clock,
  PauseCircle,
  PlayCircle,
  RotateCcw,
  XCircle,
  Sparkles,
} from 'lucide-react';
import { customerApi, formatRupees, formatToken } from '../../utils/api';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext';
import type { GrainOrder } from '../../types/graingo';
import {
  CustomerHeader,
  LedgerCard,
  StatusBadge,
  EmptyState,
} from '../shared/GrainGoPrimitives';
import Footer from '../layout/Footer';

const CustomerOrders: React.FC = () => {
  const { customer, isAuthenticated, loginDemoCustomer, loading: authLoading } = useCustomerAuth();
  const [orders, setOrders] = useState<GrainOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');

  const fetchOrders = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await customerApi.get<{ orders: GrainOrder[] }>('/orders/customer');
      setOrders(res.data.orders || []);
    } catch {
      setFeedback('Could not load your orders right now.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchOrders();
    if (!isAuthenticated) return;
    const timer = setInterval(fetchOrders, 15000);
    return () => clearInterval(timer);
  }, [fetchOrders, isAuthenticated]);

  const grindingOrders = useMemo(
    () => orders.filter((o) => o.orderType === 'CUSTOM_GRINDING'),
    [orders]
  );
  const readymadeOrders = useMemo(
    () => orders.filter((o) => o.orderType === 'READYMADE_ATTA'),
    [orders]
  );

  const handleCancel = async (orderId: string) => {
    setBusyId(orderId);
    setFeedback('');
    try {
      await customerApi.post(`/orders/customer/${orderId}/cancel`);
      setFeedback('Reservation cancelled.');
      await fetchOrders();
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Unable to cancel this order.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleSubscription = async (order: GrainOrder) => {
    setBusyId(order._id);
    setFeedback('');
    try {
      await customerApi.patch(`/orders/customer/${order._id}/subscription`, {
        subscriptionActive: !order.subscriptionActive,
      });
      setFeedback(
        order.subscriptionActive
          ? 'Monthly atta subscription paused.'
          : 'Monthly atta subscription resumed.'
      );
      await fetchOrders();
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Unable to update subscription.');
    } finally {
      setBusyId(null);
    }
  };

  const handleReorder = async (orderId: string) => {
    setBusyId(orderId);
    setFeedback('');
    try {
      await customerApi.post(`/orders/customer/${orderId}/reorder`);
      setFeedback('Quick reorder placed! Your fresh atta pack is queued.');
      await fetchOrders();
    } catch (err: any) {
      setFeedback(err.response?.data?.message || 'Unable to reorder right now.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CustomerHeader />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-secondary">
              Live Queue &amp; Order Ledger
            </p>
            <h1 className="font-display font-bold text-3xl text-on-surface mt-0.5">
              My Grinding Tokens &amp; Atta Orders
            </h1>
          </div>

          {isAuthenticated && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchOrders}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-outline bg-surface-container-lowest text-xs font-bold text-on-surface hover:border-primary cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh Live Queue
              </button>
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container"
              >
                Book New Slot
              </Link>
            </div>
          )}
        </div>

        {!isAuthenticated ? (
          <div className="max-w-lg mx-auto my-8">
            <LedgerCard
              title="Sign In to Track Your Live Token"
              subtitle="View real-time serving token progress, estimated wait minutes, and monthly atta subscriptions."
            >
              <div className="space-y-3">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => loginDemoCustomer()}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {authLoading
                      ? 'Signing in...'
                      : 'Open Demo Household Account (Priya Deshmukh)'}
                  </span>
                </button>
                <Link
                  to="/customer/login"
                  className="block w-full text-center py-2.5 px-4 rounded border border-outline text-xs font-bold text-on-surface hover:border-primary"
                >
                  Sign In with Phone &amp; PIN
                </Link>
              </div>
            </LedgerCard>
          </div>
        ) : (
          <div className="space-y-8">
            {feedback && (
              <div className="px-4 py-3 rounded bg-surface-variant border border-primary/30 text-primary text-xs font-bold">
                {feedback}
              </div>
            )}

            {/* Section 1: Live Custom Grinding Token Tracker */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-xl text-on-surface flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-secondary" />
                  <span>Custom Grinding Reservations ({grindingOrders.length})</span>
                </h2>
                <span className="text-xs text-on-surface-variant">
                  Signed in as <strong>{customer?.name}</strong>
                </span>
              </div>

              {grindingOrders.length === 0 ? (
                <EmptyState
                  icon={<Wheat className="w-6 h-6" />}
                  title="No grinding slots booked yet"
                  description="Pick a nearby Chakki to reserve a live token for your Wheat, Jowar, Makka, Bajra, or Multigrain."
                  action={
                    <Link
                      to="/"
                      className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold"
                    >
                      Discover Nearby Chakkis
                    </Link>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {grindingOrders.map((order) => {
                    const serving = order.supplier?.currentServingToken || 0;
                    const myToken = order.tokenNumber || 0;
                    const tokensAhead = Math.max(0, myToken - serving);
                    const estWait =
                      order.status === 'READY' || order.status === 'COMPLETED'
                        ? 0
                        : tokensAhead * 12;
                    const progressPct =
                      order.status === 'COMPLETED' || order.status === 'READY'
                        ? 100
                        : order.status === 'GRINDING_IN_PROGRESS'
                          ? 85
                          : myToken > 0
                            ? Math.min(95, Math.max(12, Math.round((serving / myToken) * 100)))
                            : 10;

                    return (
                      <article
                        key={order._id}
                        className="bg-surface-container-lowest border border-outline rounded overflow-hidden flex flex-col"
                      >
                        {/* Ticket Header */}
                        <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant flex items-center justify-between gap-3">
                          <div>
                            <p className="font-display font-bold text-base text-on-surface">
                              {order.supplier?.businessName || 'Chakki Mill'}
                            </p>
                            <p className="text-xs font-mono-tabular text-on-surface-variant mt-0.5">
                              {order.slotDate ? String(order.slotDate).slice(0, 10) : ''} ·{' '}
                              {order.slotTime}
                            </p>
                          </div>
                          <StatusBadge status={order.status} />
                        </div>

                        {/* Live Token Queue Board */}
                        <div className="p-5 space-y-4">
                          <div className="grid grid-cols-3 gap-2.5 text-center">
                            <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
                              <p className="text-[11px] font-bold text-on-surface-variant">
                                Your Token
                              </p>
                              <p className="font-mono-tabular text-2xl font-bold text-primary mt-0.5">
                                {formatToken(myToken)}
                              </p>
                            </div>
                            <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
                              <p className="text-[11px] font-bold text-on-surface-variant">
                                Serving Now
                              </p>
                              <p className="font-mono-tabular text-2xl font-bold text-secondary mt-0.5">
                                {formatToken(serving)}
                              </p>
                            </div>
                            <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
                              <p className="text-[11px] font-bold text-on-surface-variant">
                                Est. Turn
                              </p>
                              <p className="font-mono-tabular text-2xl font-bold text-on-surface mt-0.5">
                                {order.status === 'CANCELLED'
                                  ? '—'
                                  : estWait === 0
                                    ? 'Now'
                                    : `${estWait}m`}
                              </p>
                            </div>
                          </div>

                          {/* Queue Progress Meter */}
                          {order.status !== 'CANCELLED' && (
                            <div>
                              <div className="flex items-center justify-between text-[11px] font-bold text-on-surface-variant mb-1.5">
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5 text-secondary" />
                                  {order.status === 'READY'
                                    ? 'Fresh Atta Ready for Pickup'
                                    : order.status === 'GRINDING_IN_PROGRESS'
                                      ? 'Your grain is currently being stone-milled'
                                      : tokensAhead === 0
                                        ? 'Your token is up next'
                                        : `${tokensAhead} token(s) ahead in queue`}
                                </span>
                                <span className="font-mono-tabular">{progressPct}%</span>
                              </div>
                              <div className="h-2 w-full rounded-full bg-surface-container border border-outline-variant overflow-hidden">
                                <div
                                  className="h-full bg-primary transition-[width] duration-progress-fill"
                                  style={{ width: `${progressPct}%` }}
                                />
                              </div>
                            </div>
                          )}

                          {/* Grain & Bill Ledger */}
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs pt-3 border-t border-outline-variant">
                            <p className="text-on-surface-variant">
                              Grain:{' '}
                              <strong className="text-on-surface">
                                {order.grainType} ·{' '}
                                <span className="font-mono-tabular">{order.approxWeightKg} kg</span>
                              </strong>
                            </p>
                            <p className="text-on-surface-variant">
                              Texture:{' '}
                              <strong className="text-on-surface">{order.grindingTexture}</strong>
                            </p>
                            <p className="text-on-surface-variant">
                              Safai Cleaning:{' '}
                              <strong className="text-on-surface">
                                {order.needsCleaning ? 'Yes' : 'No'}
                              </strong>
                            </p>
                            <p className="text-on-surface-variant">
                              Service:{' '}
                              <strong className="text-on-surface">
                                {order.serviceMode === 'HOME_PICKUP_DELIVERY'
                                  ? 'Home Pickup & Delivery'
                                  : 'Self Drop & Pickup'}
                              </strong>
                            </p>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-outline-variant">
                            <div>
                              <span className="text-[11px] text-on-surface-variant block">
                                Total Bill
                              </span>
                              <span className="font-mono-tabular text-lg font-bold text-primary">
                                {formatRupees(order.priceBreakdown?.totalAmount || 0)}
                              </span>
                            </div>

                            {['TOKEN_BOOKED', 'GRAIN_RECEIVED'].includes(order.status) && (
                              <button
                                type="button"
                                disabled={busyId === order._id}
                                onClick={() => handleCancel(order._id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-error/40 text-error text-xs font-bold hover:bg-error-container transition-colors duration-state-change cursor-pointer"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                Cancel Slot
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Section 2: Readymade Atta Orders & Monthly Subscriptions */}
            <section className="space-y-4">
              <h2 className="font-display font-bold text-xl text-on-surface flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <span>Readymade Atta &amp; Monthly Subscriptions ({readymadeOrders.length})</span>
              </h2>

              {readymadeOrders.length === 0 ? (
                <EmptyState
                  icon={<ShoppingBag className="w-6 h-6" />}
                  title="No readymade atta orders yet"
                  description="Order fresh stone-milled 5kg, 10kg, or 25kg atta packs with optional monthly auto-delivery."
                />
              ) : (
                <div className="space-y-4">
                  {readymadeOrders.map((order) => (
                    <article
                      key={order._id}
                      className="bg-surface-container-lowest border border-outline rounded overflow-hidden"
                    >
                      <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-display font-bold text-base text-on-surface">
                            {order.supplier?.businessName || 'Chakki Mill'}
                          </span>
                          {order.isMonthlySubscription && (
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                                order.subscriptionActive
                                  ? 'bg-secondary-container/35 text-secondary border-secondary/40'
                                  : 'bg-surface-container text-on-surface-variant border-outline-variant'
                              }`}
                            >
                              {order.subscriptionActive
                                ? `Monthly Auto-Delivery · Day ${order.subscriptionDayOfMonth}`
                                : 'Subscription Paused'}
                            </span>
                          )}
                        </div>
                        <StatusBadge status={order.status} />
                      </div>

                      <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                          {(order.items || []).map((item, idx) => (
                            <p key={idx} className="text-sm text-on-surface">
                              <strong>{item.name}</strong> ·{' '}
                              <span className="font-mono-tabular">
                                {item.packSizeKg} kg × {item.quantity}
                              </span>{' '}
                              <span className="text-on-surface-variant font-mono-tabular">
                                ({formatRupees(item.unitPrice * item.quantity)})
                              </span>
                            </p>
                          ))}
                          {order.isMonthlySubscription && order.nextSubscriptionDate && (
                            <p className="text-xs text-secondary font-semibold">
                              Next scheduled delivery:{' '}
                              <span className="font-mono-tabular">
                                {String(order.nextSubscriptionDate).slice(0, 10)}
                              </span>
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                          <span className="font-mono-tabular text-lg font-bold text-primary mr-2">
                            {formatRupees(order.priceBreakdown?.totalAmount || 0)}
                          </span>

                          {order.isMonthlySubscription && (
                            <button
                              type="button"
                              disabled={busyId === order._id}
                              onClick={() => handleToggleSubscription(order)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-outline text-xs font-bold text-on-surface hover:border-primary cursor-pointer"
                            >
                              {order.subscriptionActive ? (
                                <>
                                  <PauseCircle className="w-3.5 h-3.5 text-secondary" />
                                  Pause Subscription
                                </>
                              ) : (
                                <>
                                  <PlayCircle className="w-3.5 h-3.5 text-primary" />
                                  Resume Subscription
                                </>
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={busyId === order._id}
                            onClick={() => handleReorder(order._id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Quick Reorder
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default CustomerOrders;
