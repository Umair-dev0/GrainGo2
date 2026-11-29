import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Wheat,
  ShoppingBag,
  Sparkles,
  Clock,
  MapPin,
  CheckCircle2,
  Plus,
  Minus,
  Calendar,
  Truck,
  Store,
  Star,
  AlertCircle,
} from 'lucide-react';
import {
  publicApi,
  customerApi,
  formatRupees,
  formatToken,
  GRAIN_LABELS,
} from '../../utils/api';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext';
import type {
  ChakkiSupplier,
  GrainType,
  GrindingTexture,
  ServiceMode,
  SlotAvailabilityResponse,
} from '../../types/graingo';
import {
  CustomerHeader,
  LedgerCard,
  MachineStatusPill,
} from '../shared/GrainGoPrimitives';
import Footer from '../layout/Footer';

const GRAIN_KEYS: { grain: GrainType; rateKey: keyof ChakkiSupplier['grindingRates'] }[] = [
  { grain: 'Wheat', rateKey: 'wheat' },
  { grain: 'Jowar', rateKey: 'jowar' },
  { grain: 'Makka', rateKey: 'makka' },
  { grain: 'Bajra', rateKey: 'bajra' },
  { grain: 'Multigrain', rateKey: 'multigrain' },
];

const TEXTURES: { value: GrindingTexture; desc: string }[] = [
  { value: 'Fine (Baarik)', desc: 'Soft phulkas & daily chapatis' },
  { value: 'Medium', desc: 'Balanced texture for rotis & parathas' },
  { value: 'Coarse (Mota)', desc: 'Traditional bhakri, bati & makki roti' },
];

const OrderForm: React.FC = () => {
  const { supplierId: paramId } = useParams<{ supplierId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { customer, isAuthenticated, loginDemoCustomer, loading: authLoading } = useCustomerAuth();

  const initialTab = searchParams.get('mode') === 'readymade' ? 'READYMADE_ATTA' : 'CUSTOM_GRINDING';
  const [activeTab, setActiveTab] = useState<'CUSTOM_GRINDING' | 'READYMADE_ATTA'>(initialTab);

  const [mill, setMill] = useState<ChakkiSupplier | null>(null);
  const [slotsData, setSlotsData] = useState<SlotAvailabilityResponse | null>(null);
  const [loadingMill, setLoadingMill] = useState(true);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Mode 1: Custom Grinding State
  const [grainType, setGrainType] = useState<GrainType>('Wheat');
  const [approxWeightKg, setApproxWeightKg] = useState<number>(10);
  const [grindingTexture, setGrindingTexture] = useState<GrindingTexture>('Fine (Baarik)');
  const [needsCleaning, setNeedsCleaning] = useState<boolean>(false);
  const [slotDate, setSlotDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [slotTime, setSlotTime] = useState<string>('');
  const [serviceMode, setServiceMode] = useState<ServiceMode>('SELF_DROP_PICKUP');

  // Mode 2: Readymade Atta State
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isMonthlySubscription, setIsMonthlySubscription] = useState<boolean>(false);
  const [subscriptionDay, setSubscriptionDay] = useState<number>(() =>
    Math.min(28, new Date().getDate())
  );

  // Common Checkout State
  const [deliveryAddress, setDeliveryAddress] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cash' | 'card'>('upi');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successOrder, setSuccessOrder] = useState<{
    tokenNumber?: number;
    orderType: string;
    totalAmount: number;
  } | null>(null);

  // Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');

  useEffect(() => {
    if (customer?.address && !deliveryAddress) {
      setDeliveryAddress(customer.address);
    }
  }, [customer, deliveryAddress]);

  const loadMill = async (id: string) => {
    setLoadingMill(true);
    setError('');
    try {
      const res = await publicApi.get<ChakkiSupplier>(`/customer-auth/suppliers/${id}`);
      setMill(res.data);
    } catch {
      setError('Could not load this Chakki mill profile.');
    } finally {
      setLoadingMill(false);
    }
  };

  useEffect(() => {
    const targetId = paramId || searchParams.get('supplierId');
    if (targetId) {
      loadMill(targetId);
    } else {
      // Fallback: load first available mill dynamically instead of hardcoding an ID
      publicApi
        .get<ChakkiSupplier[]>('/customer-auth/suppliers')
        .then((res) => {
          if (res.data.length > 0) {
            navigate(`/chakki/${res.data[0]._id}`, { replace: true });
          } else {
            setLoadingMill(false);
          }
        })
        .catch(() => setLoadingMill(false));
    }
  }, [paramId, searchParams, navigate]);

  const fetchSlotAvailability = async (supplierId: string, date: string) => {
    setLoadingSlots(true);
    try {
      const res = await publicApi.get<SlotAvailabilityResponse>(
        `/slots/${supplierId}?date=${date}`
      );
      setSlotsData(res.data);
      const firstOpen = res.data.slots.find((s) => s.remainingKg >= approxWeightKg);
      setSlotTime((prev) => {
        if (prev && res.data.slots.some((s) => s.slotTime === prev && s.remainingKg >= approxWeightKg)) {
          return prev;
        }
        return firstOpen ? firstOpen.slotTime : '';
      });
    } catch {
      setSlotsData(null);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (mill?._id) {
      fetchSlotAvailability(mill._id, slotDate);
    }
  }, [mill?._id, slotDate]);

  // Dynamic Price Calculation for Mode 1 (mirrors backend grindingLogic.js)
  const grindingEstimate = useMemo(() => {
    if (!mill) return { ratePerKg: 0, baseAmount: 0, cleaningAmount: 0, deliveryAmount: 0, totalAmount: 0 };
    const keyMap: Record<GrainType, keyof ChakkiSupplier['grindingRates']> = {
      Wheat: 'wheat',
      Jowar: 'jowar',
      Makka: 'makka',
      Bajra: 'bajra',
      Multigrain: 'multigrain',
    };
    const ratePerKg = Number(mill.grindingRates?.[keyMap[grainType]] ?? 0);
    const weight = Math.max(1, Number(approxWeightKg) || 1);
    const baseAmount = Math.round(ratePerKg * weight * 100) / 100;
    const cleaningAmount = needsCleaning
      ? Math.round(Number(mill.cleaningChargePerKg || 0) * weight * 100) / 100
      : 0;
    const deliveryAmount =
      serviceMode === 'HOME_PICKUP_DELIVERY' ? Number(mill.pickupDeliveryCharge || 0) : 0;
    const totalAmount = Math.round((baseAmount + cleaningAmount + deliveryAmount) * 100) / 100;
    return { ratePerKg, baseAmount, cleaningAmount, deliveryAmount, totalAmount };
  }, [mill, grainType, approxWeightKg, needsCleaning, serviceMode]);

  // Dynamic Price Calculation for Mode 2
  const readymadeSummary = useMemo(() => {
    if (!mill) return { lines: [], baseAmount: 0, deliveryAmount: 0, totalAmount: 0 };
    const lines = (mill.readymadeProducts || [])
      .filter((p) => (cart[p._id] || 0) > 0)
      .map((p) => ({
        product: p,
        quantity: cart[p._id],
        lineTotal: p.price * cart[p._id],
      }));
    const baseAmount = lines.reduce((sum, l) => sum + l.lineTotal, 0);
    const deliveryAmount =
      lines.length === 0 || baseAmount >= 400 ? 0 : Number(mill.pickupDeliveryCharge || 25);
    return {
      lines,
      baseAmount,
      deliveryAmount,
      totalAmount: baseAmount + deliveryAmount,
    };
  }, [mill, cart]);

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const nextQty = Math.max(0, Math.min(20, (prev[productId] || 0) + delta));
      const copy = { ...prev };
      if (nextQty === 0) delete copy[productId];
      else copy[productId] = nextQty;
      return copy;
    });
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mill) return;
    setError('');

    if (!isAuthenticated) {
      setError('Please sign in first (or click Quick Demo Customer Sign In below) to confirm your reservation.');
      return;
    }

    if (activeTab === 'CUSTOM_GRINDING' && !slotTime) {
      setError('Please select an available grinding time slot with sufficient capacity.');
      return;
    }

    if (activeTab === 'READYMADE_ATTA' && readymadeSummary.lines.length === 0) {
      setError('Add at least one fresh atta pack to your order.');
      return;
    }

    setSubmitting(true);
    try {
      const payload =
        activeTab === 'CUSTOM_GRINDING'
          ? {
              supplierId: mill._id,
              orderType: 'CUSTOM_GRINDING',
              grainType,
              approxWeightKg: Number(approxWeightKg),
              grindingTexture,
              needsCleaning,
              slotDate,
              slotTime,
              serviceMode,
              deliveryAddress: deliveryAddress.trim() || customer?.address,
              paymentMethod,
              notes: notes.trim(),
            }
          : {
              supplierId: mill._id,
              orderType: 'READYMADE_ATTA',
              items: readymadeSummary.lines.map((l) => ({
                productId: l.product._id,
                quantity: l.quantity,
              })),
              isMonthlySubscription,
              subscriptionDayOfMonth: isMonthlySubscription ? subscriptionDay : undefined,
              deliveryAddress: deliveryAddress.trim() || customer?.address,
              paymentMethod,
              notes: notes.trim(),
            };

      const res = await customerApi.post('/orders/customer', payload);
      setSuccessOrder({
        tokenNumber: res.data.tokenNumber,
        orderType: res.data.orderType,
        totalAmount: res.data.priceBreakdown?.totalAmount || 0,
      });
      setCart({});
      await fetchSlotAvailability(mill._id, slotDate);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to confirm order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mill || !isAuthenticated) return;
    setSubmittingReview(true);
    setReviewMsg('');
    try {
      await customerApi.post('/reviews', {
        supplierId: mill._id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      setReviewComment('');
      setReviewMsg('Thank you! Your neighbourhood review has been recorded.');
      await loadMill(mill._id);
    } catch {
      setReviewMsg('Could not submit review. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const switchTab = (next: 'CUSTOM_GRINDING' | 'READYMADE_ATTA') => {
    setActiveTab(next);
    setError('');
    setSearchParams({ mode: next === 'READYMADE_ATTA' ? 'readymade' : 'grinding' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CustomerHeader />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-on-surface-variant hover:text-primary transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Nearby Chakkis</span>
          </Link>
        </div>

        {loadingMill ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded p-10 text-center text-sm text-on-surface-variant">
            Loading Chakki mill details...
          </div>
        ) : !mill ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded p-10 text-center text-sm text-on-surface-variant">
            Chakki mill not found.
          </div>
        ) : (
          <>
            {/* Mill Header Banner */}
            <section className="bg-surface-container-lowest border border-outline rounded overflow-hidden mb-6">
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="md:col-span-4 aspect-video md:aspect-auto bg-surface-container-low border-b md:border-b-0 md:border-r border-outline-variant overflow-hidden">
                  {mill.imageUrl && (
                    <img
                      src={mill.imageUrl}
                      alt={mill.businessName}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="mb-2">
                        <MachineStatusPill
                          isOpen={mill.isMachineOpen}
                          currentServingToken={
                            slotsData?.currentServingToken ?? mill.currentServingToken
                          }
                        />
                      </div>
                      <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface">
                        {mill.businessName}
                      </h1>
                      <p className="text-xs sm:text-sm text-on-surface-variant flex items-center gap-1.5 mt-1">
                        <MapPin className="w-4 h-4 text-primary shrink-0" />
                        <span>{mill.address}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="px-3.5 py-2 rounded bg-surface-container-low border border-outline-variant text-center">
                        <p className="text-[11px] font-bold text-on-surface-variant">Serving Now</p>
                        <p className="font-mono-tabular text-2xl font-bold text-secondary">
                          {formatToken(slotsData?.currentServingToken ?? mill.currentServingToken)}
                        </p>
                      </div>
                      <div className="px-3.5 py-2 rounded bg-surface-container-low border border-outline-variant text-center">
                        <p className="text-[11px] font-bold text-on-surface-variant">Est. Wait</p>
                        <p className="font-mono-tabular text-2xl font-bold text-on-surface">
                          {mill.isMachineOpen
                            ? `${slotsData?.estimatedWaitMinutes ?? mill.estimatedWaitMinutes ?? 10}m`
                            : 'Closed'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Dual Mode Tab Switcher */}
                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-outline-variant">
                    <button
                      type="button"
                      onClick={() => switchTab('CUSTOM_GRINDING')}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded border text-xs sm:text-sm font-bold transition-colors duration-state-change cursor-pointer ${
                        activeTab === 'CUSTOM_GRINDING'
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary'
                      }`}
                    >
                      <Wheat className="w-4 h-4 shrink-0" />
                      <span>Apna Anaaj Piswayein</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab('READYMADE_ATTA')}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded border text-xs sm:text-sm font-bold transition-colors duration-state-change cursor-pointer ${
                        activeTab === 'READYMADE_ATTA'
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4 shrink-0" />
                      <span>Buy Readymade Atta</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Confirmation Receipt Banner (Standalone inline — zero modal popup) */}
            {successOrder && (
              <div className="mb-6 bg-surface-container-lowest border-2 border-primary rounded p-5 sm:p-6 animate-surface-enter">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-display font-bold text-lg text-primary">
                        {successOrder.orderType === 'CUSTOM_GRINDING'
                          ? `Grinding Slot Confirmed · Token ${formatToken(successOrder.tokenNumber)}`
                          : 'Fresh Readymade Atta Order Confirmed'}
                      </p>
                      <p className="text-sm text-on-surface-variant mt-0.5">
                        Total payable:{' '}
                        <strong className="font-mono-tabular text-on-surface">
                          {formatRupees(successOrder.totalAmount)}
                        </strong>
                        . Track live grinding progress from My Tokens.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      to="/customer/orders"
                      className="px-4 py-2.5 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors duration-state-change"
                    >
                      Open Live Token Tracker
                    </Link>
                    <button
                      type="button"
                      onClick={() => setSuccessOrder(null)}
                      className="px-3 py-2.5 rounded border border-outline-variant text-xs font-bold text-on-surface cursor-pointer"
                    >
                      Book Another
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Main 12-Col Form + Ledger Summary */}
            <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 space-y-6 animate-surface-enter" key={activeTab}>
                {activeTab === 'CUSTOM_GRINDING' ? (
                  <>
                    {/* Step 1: Grain Selection */}
                    <LedgerCard
                      title="1. Select Grain & Weight"
                      subtitle="Rates are fetched live from this Chakki's daily rate ledger."
                    >
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-5">
                        {GRAIN_KEYS.map(({ grain, rateKey }) => {
                          const rate = Number(mill.grindingRates?.[rateKey] ?? 0);
                          const selected = grainType === grain;
                          return (
                            <button
                              key={grain}
                              type="button"
                              onClick={() => setGrainType(grain)}
                              className={`text-left p-3 rounded border transition-colors duration-state-change cursor-pointer ${
                                selected
                                  ? 'bg-primary text-on-primary border-primary'
                                  : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold">
                                  {GRAIN_LABELS[grain]?.title || grain}
                                </span>
                              </div>
                              <p
                                className={`font-mono-tabular text-sm font-bold mt-1 ${
                                  selected ? 'text-on-primary' : 'text-secondary'
                                }`}
                              >
                                {formatRupees(rate)}/kg
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {/* Weight & Texture */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-outline-variant">
                        <div>
                          <label className="block text-xs font-bold text-on-surface mb-1.5">
                            Approx. Grain Weight (kg)
                          </label>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setApproxWeightKg((w) => Math.max(1, w - 1))}
                              className="p-2.5 rounded border border-outline bg-surface-container-low hover:border-primary cursor-pointer"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <input
                              type="number"
                              min={1}
                              max={200}
                              value={approxWeightKg}
                              onChange={(e) =>
                                setApproxWeightKg(Math.max(1, Math.min(200, Number(e.target.value) || 1)))
                              }
                              className="w-24 text-center py-2 rounded border border-outline bg-surface-container-lowest font-mono-tabular font-bold text-base text-on-surface focus:outline-none focus:border-primary"
                            />
                            <button
                              type="button"
                              onClick={() => setApproxWeightKg((w) => Math.min(200, w + 1))}
                              className="p-2.5 rounded border border-outline bg-surface-container-low hover:border-primary cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                            <div className="flex gap-1 ml-1">
                              {[5, 10, 20].map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => setApproxWeightKg(preset)}
                                  className={`px-2 py-1.5 rounded text-xs font-mono-tabular font-bold border cursor-pointer ${
                                    approxWeightKg === preset
                                      ? 'bg-surface-variant border-primary text-primary'
                                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant'
                                  }`}
                                >
                                  {preset}kg
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-on-surface mb-1.5">
                            Grinding Texture
                          </label>
                          <div className="space-y-1.5">
                            {TEXTURES.map((tex) => (
                              <button
                                key={tex.value}
                                type="button"
                                onClick={() => setGrindingTexture(tex.value)}
                                className={`w-full text-left px-3 py-2 rounded border text-xs transition-colors duration-state-change cursor-pointer flex items-center justify-between ${
                                  grindingTexture === tex.value
                                    ? 'bg-primary text-on-primary border-primary'
                                    : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary'
                                }`}
                              >
                                <span className="font-bold">{tex.value}</span>
                                <span
                                  className={`text-[11px] ${
                                    grindingTexture === tex.value
                                      ? 'text-on-primary/85'
                                      : 'text-on-surface-variant'
                                  }`}
                                >
                                  {tex.desc}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Optional Safai Cleaning Toggle */}
                      <label className="mt-4 p-3.5 rounded border border-outline-variant bg-surface-container-low flex items-center justify-between gap-3 cursor-pointer hover:border-primary transition-colors duration-state-change">
                        <div className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={needsCleaning}
                            onChange={(e) => setNeedsCleaning(e.target.checked)}
                            className="mt-0.5 w-4 h-4 accent-primary"
                          />
                          <div>
                            <p className="text-xs font-bold text-on-surface flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-secondary" />
                              Add Grain Cleaning (Safai / Chhanai)
                            </p>
                            <p className="text-[11px] text-on-surface-variant">
                              Sieve out stones, husk, and dust before stone milling.
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-tabular text-xs font-bold text-secondary shrink-0">
                          +{formatRupees(mill.cleaningChargePerKg || 0)}/kg
                        </span>
                      </label>
                    </LedgerCard>

                    {/* Step 2: Real-Time Capacity Time Slot Picker */}
                    <LedgerCard
                      title="2. Choose Grinding Time Slot"
                      subtitle="Live machine capacity prevents overbooking and minimizes waiting."
                      rightSlot={
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-primary" />
                          <input
                            type="date"
                            value={slotDate}
                            min={new Date().toISOString().slice(0, 10)}
                            onChange={(e) => setSlotDate(e.target.value)}
                            className="px-2.5 py-1 rounded border border-outline bg-surface-container-lowest text-xs font-mono-tabular font-bold text-on-surface"
                          />
                        </div>
                      }
                    >
                      {loadingSlots ? (
                        <p className="text-xs text-on-surface-variant py-4">
                          Checking live slot capacity...
                        </p>
                      ) : !slotsData || slotsData.slots.length === 0 ? (
                        <p className="text-xs text-on-surface-variant py-4">
                          No grinding slots configured for this mill.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {slotsData.slots.map((slot) => {
                            const fitsWeight = slot.remainingKg >= approxWeightKg;
                            const isSelected = slotTime === slot.slotTime;
                            return (
                              <button
                                key={slot.slotTime}
                                type="button"
                                disabled={!fitsWeight}
                                onClick={() => setSlotTime(slot.slotTime)}
                                className={`text-left p-3.5 rounded border transition-colors duration-state-change ${
                                  !fitsWeight
                                    ? 'bg-surface-container opacity-55 border-outline-variant cursor-not-allowed'
                                    : isSelected
                                      ? 'bg-primary text-on-primary border-primary cursor-pointer'
                                      : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary cursor-pointer'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono-tabular text-xs font-bold flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    {slot.slotTime}
                                  </span>
                                  <span
                                    className={`font-mono-tabular text-[11px] font-bold ${
                                      isSelected
                                        ? 'text-on-primary'
                                        : fitsWeight
                                          ? 'text-primary'
                                          : 'text-error'
                                    }`}
                                  >
                                    {fitsWeight ? `${slot.remainingKg} kg left` : 'Slot Full'}
                                  </span>
                                </div>
                                <div className="mt-2.5 h-1.5 w-full rounded-full bg-outline-variant/40 overflow-hidden">
                                  <div
                                    className={`h-full transition-[width] duration-progress-fill ${
                                      isSelected ? 'bg-on-primary' : 'bg-secondary'
                                    }`}
                                    style={{ width: `${Math.min(100, slot.utilizationPct)}%` }}
                                  />
                                </div>
                                <p
                                  className={`text-[11px] font-mono-tabular mt-1.5 ${
                                    isSelected ? 'text-on-primary/80' : 'text-on-surface-variant'
                                  }`}
                                >
                                  {slot.bookedKg}/{slot.slotCapacityKg} kg booked · {slot.bookedOrdersCount} tokens
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </LedgerCard>

                    {/* Step 3: Self Drop vs Home Pickup */}
                    <LedgerCard
                      title="3. Drop-Off & Pickup Mode"
                      subtitle="Drop grain yourself at the counter or request doorstep pickup & delivery."
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setServiceMode('SELF_DROP_PICKUP')}
                          className={`p-3.5 rounded border text-left transition-colors duration-state-change cursor-pointer ${
                            serviceMode === 'SELF_DROP_PICKUP'
                              ? 'bg-primary text-on-primary border-primary'
                              : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold flex items-center gap-1.5">
                              <Store className="w-4 h-4" />
                              Self Drop &amp; Pickup
                            </span>
                            <span className="font-mono-tabular text-xs font-bold">₹0</span>
                          </div>
                          <p
                            className={`text-[11px] mt-1 ${
                              serviceMode === 'SELF_DROP_PICKUP'
                                ? 'text-on-primary/85'
                                : 'text-on-surface-variant'
                            }`}
                          >
                            Bring grain during your reserved slot and collect warm fresh atta.
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setServiceMode('HOME_PICKUP_DELIVERY')}
                          className={`p-3.5 rounded border text-left transition-colors duration-state-change cursor-pointer ${
                            serviceMode === 'HOME_PICKUP_DELIVERY'
                              ? 'bg-primary text-on-primary border-primary'
                              : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold flex items-center gap-1.5">
                              <Truck className="w-4 h-4" />
                              Home Pickup &amp; Delivery
                            </span>
                            <span className="font-mono-tabular text-xs font-bold">
                              +{formatRupees(mill.pickupDeliveryCharge || 0)}
                            </span>
                          </div>
                          <p
                            className={`text-[11px] mt-1 ${
                              serviceMode === 'HOME_PICKUP_DELIVERY'
                                ? 'text-on-primary/85'
                                : 'text-on-surface-variant'
                            }`}
                          >
                            Chakki runner picks up your grain dabba and returns ground atta home.
                          </p>
                        </button>
                      </div>

                      {serviceMode === 'HOME_PICKUP_DELIVERY' && (
                        <div className="mt-4">
                          <label className="block text-xs font-bold text-on-surface mb-1">
                            Pickup &amp; Delivery Address
                          </label>
                          <input
                            type="text"
                            value={deliveryAddress}
                            onChange={(e) => setDeliveryAddress(e.target.value)}
                            placeholder="House/Flat No., Building, Landmark"
                            className="w-full px-3 py-2 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                          />
                        </div>
                      )}
                    </LedgerCard>
                  </>
                ) : (
                  /* Mode 2: Buy Readymade Fresh Atta */
                  <LedgerCard
                    title="Fresh Readymade Atta Catalog"
                    subtitle="Stone-milled in small daily batches by this Chakki. Free delivery on orders ₹400+."
                  >
                    {(mill.readymadeProducts || []).length === 0 ? (
                      <p className="text-sm text-on-surface-variant py-6 text-center">
                        This mill currently only accepts custom grain grinding reservations.
                      </p>
                    ) : (
                      <div className="divide-y divide-outline-variant">
                        {(mill.readymadeProducts || []).map((product) => {
                          const qty = cart[product._id] || 0;
                          return (
                            <div
                              key={product._id}
                              className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-display font-bold text-base text-on-surface">
                                    {product.name}
                                  </h3>
                                  <span className="px-2 py-0.5 rounded-[2px] bg-surface-container-low border border-outline-variant font-mono-tabular text-[11px] font-bold text-primary">
                                    {product.packSizeKg} kg
                                  </span>
                                  <span className="px-2 py-0.5 rounded-[2px] bg-surface-container-low border border-outline-variant text-[11px] font-bold text-on-surface-variant">
                                    {product.grainType}
                                  </span>
                                </div>
                                <p className="font-mono-tabular text-sm font-bold text-secondary mt-1">
                                  {formatRupees(product.price)}
                                  <span className="text-xs font-normal text-on-surface-variant ml-1.5">
                                    ({formatRupees(product.price / product.packSizeKg)}/kg)
                                  </span>
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                {!product.inStock ? (
                                  <span className="px-3 py-1.5 rounded bg-error-container text-on-error-container text-xs font-bold">
                                    Out of Stock
                                  </span>
                                ) : qty === 0 ? (
                                  <button
                                    type="button"
                                    onClick={() => updateCartQty(product._id, 1)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-primary bg-surface-container-lowest text-primary text-xs font-bold hover:bg-primary hover:text-on-primary transition-colors duration-state-change cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                    Add Pack
                                  </button>
                                ) : (
                                  <div className="inline-flex items-center border border-primary rounded overflow-hidden">
                                    <button
                                      type="button"
                                      onClick={() => updateCartQty(product._id, -1)}
                                      className="px-2.5 py-1.5 bg-surface-container-low text-primary hover:bg-surface-variant cursor-pointer"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="px-3 py-1.5 font-mono-tabular text-xs font-bold bg-surface-container-lowest text-on-surface">
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => updateCartQty(product._id, 1)}
                                      className="px-2.5 py-1.5 bg-surface-container-low text-primary hover:bg-surface-variant cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Monthly Auto-Delivery Subscription Option */}
                    <div className="mt-5 pt-4 border-t border-outline-variant space-y-3">
                      <label className="p-3.5 rounded border border-outline-variant bg-surface-container-low flex items-start justify-between gap-3 cursor-pointer hover:border-primary">
                        <div className="flex items-start gap-2.5">
                          <input
                            type="checkbox"
                            checked={isMonthlySubscription}
                            onChange={(e) => setIsMonthlySubscription(e.target.checked)}
                            className="mt-0.5 w-4 h-4 accent-primary"
                          />
                          <div>
                            <p className="text-xs font-bold text-on-surface">
                              Subscribe Monthly Auto-Delivery
                            </p>
                            <p className="text-[11px] text-on-surface-variant">
                              Freshly ground packs delivered automatically on your chosen date every month. Pause anytime.
                            </p>
                          </div>
                        </div>
                        {isMonthlySubscription && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[11px] font-bold text-on-surface-variant">Day</span>
                            <input
                              type="number"
                              min={1}
                              max={28}
                              value={subscriptionDay}
                              onChange={(e) =>
                                setSubscriptionDay(Math.min(28, Math.max(1, Number(e.target.value) || 1)))
                              }
                              className="w-14 px-2 py-1 rounded border border-outline bg-surface-container-lowest font-mono-tabular text-xs font-bold text-center"
                            />
                          </div>
                        )}
                      </label>

                      <div>
                        <label className="block text-xs font-bold text-on-surface mb-1">
                          Delivery Address
                        </label>
                        <input
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="House/Flat No., Building, Landmark"
                          className="w-full px-3 py-2 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                  </LedgerCard>
                )}
              </div>

              {/* Sticky Ledger Checkout Summary */}
              <div className="lg:col-span-4">
                <div className="sticky top-22 space-y-4">
                  <LedgerCard
                    title="Order Ledger Summary"
                    subtitle={
                      activeTab === 'CUSTOM_GRINDING'
                        ? 'Instant grinding bill estimate'
                        : 'Fresh readymade atta bill'
                    }
                  >
                    {activeTab === 'CUSTOM_GRINDING' ? (
                      <dl className="space-y-2.5 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-on-surface-variant">
                            {grainType} ({approxWeightKg} kg × {formatRupees(grindingEstimate.ratePerKg)})
                          </dt>
                          <dd className="font-mono-tabular font-bold text-on-surface">
                            {formatRupees(grindingEstimate.baseAmount)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-on-surface-variant">Texture</dt>
                          <dd className="font-bold text-on-surface">{grindingTexture}</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-on-surface-variant">Grain Cleaning (Safai)</dt>
                          <dd className="font-mono-tabular font-bold text-on-surface">
                            {formatRupees(grindingEstimate.cleaningAmount)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-on-surface-variant">Pickup &amp; Delivery</dt>
                          <dd className="font-mono-tabular font-bold text-on-surface">
                            {formatRupees(grindingEstimate.deliveryAmount)}
                          </dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-on-surface-variant">Time Slot</dt>
                          <dd className="font-mono-tabular font-bold text-primary">
                            {slotTime || 'Select slot'}
                          </dd>
                        </div>
                        <div className="pt-3 border-t border-outline-variant flex justify-between items-baseline">
                          <dt className="font-display font-bold text-sm text-on-surface">
                            Estimated Total
                          </dt>
                          <dd className="font-mono-tabular text-2xl font-bold text-primary">
                            {formatRupees(grindingEstimate.totalAmount)}
                          </dd>
                        </div>
                      </dl>
                    ) : (
                      <dl className="space-y-2.5 text-xs">
                        {readymadeSummary.lines.length === 0 ? (
                          <p className="text-on-surface-variant py-2">
                            Select atta packs on the left to build your order.
                          </p>
                        ) : (
                          readymadeSummary.lines.map((line) => (
                            <div key={line.product._id} className="flex justify-between gap-2">
                              <dt className="text-on-surface-variant truncate">
                                {line.product.name} ({line.product.packSizeKg}kg × {line.quantity})
                              </dt>
                              <dd className="font-mono-tabular font-bold text-on-surface shrink-0">
                                {formatRupees(line.lineTotal)}
                              </dd>
                            </div>
                          ))
                        )}
                        <div className="flex justify-between">
                          <dt className="text-on-surface-variant">Delivery Charge</dt>
                          <dd className="font-mono-tabular font-bold text-on-surface">
                            {readymadeSummary.deliveryAmount === 0
                              ? 'Free'
                              : formatRupees(readymadeSummary.deliveryAmount)}
                          </dd>
                        </div>
                        {isMonthlySubscription && (
                          <div className="flex justify-between text-secondary font-bold">
                            <dt>Monthly Auto-Delivery</dt>
                            <dd className="font-mono-tabular">Day {subscriptionDay}</dd>
                          </div>
                        )}
                        <div className="pt-3 border-t border-outline-variant flex justify-between items-baseline">
                          <dt className="font-display font-bold text-sm text-on-surface">
                            Total Payable
                          </dt>
                          <dd className="font-mono-tabular text-2xl font-bold text-primary">
                            {formatRupees(readymadeSummary.totalAmount)}
                          </dd>
                        </div>
                      </dl>
                    )}

                    {/* Payment Method & Notes */}
                    <div className="mt-4 pt-4 border-t border-outline-variant space-y-3">
                      <div>
                        <label className="block text-xs font-bold text-on-surface mb-1.5">
                          Payment Method
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {(
                            [
                              { id: 'upi', label: 'UPI' },
                              { id: 'cash', label: 'Cash' },
                              { id: 'card', label: 'Card' },
                            ] as const
                          ).map((pm) => (
                            <button
                              key={pm.id}
                              type="button"
                              onClick={() => setPaymentMethod(pm.id)}
                              className={`py-1.5 rounded border text-xs font-bold transition-colors duration-state-change cursor-pointer ${
                                paymentMethod === pm.id
                                  ? 'bg-primary text-on-primary border-primary'
                                  : 'bg-surface-container-low text-on-surface border-outline-variant'
                              }`}
                            >
                              {pm.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-on-surface mb-1">
                          Special Note for Miller (Optional)
                        </label>
                        <input
                          type="text"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="e.g. Keep bran intact, separate dabba"
                          className="w-full px-3 py-2 rounded border border-outline-variant bg-surface-container-lowest text-xs text-on-surface focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>

                    {error && (
                      <div className="mt-4 p-3 rounded bg-error-container border border-error/30 text-on-error-container text-xs font-bold flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    {/* Auth check or Submit */}
                    {!isAuthenticated ? (
                      <div className="mt-4 space-y-2">
                        <button
                          type="button"
                          disabled={authLoading}
                          onClick={async () => {
                            setError('');
                            await loginDemoCustomer();
                          }}
                          className="w-full py-2.5 px-4 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
                        >
                          {authLoading
                            ? 'Signing in...'
                            : 'Quick Demo Customer Sign In to Book'}
                        </button>
                        <Link
                          to="/customer/login"
                          state={{ from: `/chakki/${mill._id}` }}
                          className="block w-full text-center py-2 px-4 rounded border border-outline text-xs font-bold text-on-surface hover:border-primary"
                        >
                          Sign In with Phone &amp; PIN
                        </Link>
                      </div>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting || !mill.isMachineOpen}
                        className="mt-4 w-full py-3 px-4 rounded bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
                      >
                        {submitting
                          ? 'Confirming...'
                          : activeTab === 'CUSTOM_GRINDING'
                            ? 'Confirm Grinding Reservation'
                            : 'Place Fresh Atta Order'}
                      </button>
                    )}
                  </LedgerCard>
                </div>
              </div>
            </form>

            {/* Neighbourhood Reviews Ledger */}
            <div className="mt-8">
              <LedgerCard
                title={`Neighbourhood Reviews (${mill.reviews?.length || 0})`}
                subtitle="Feedback from regular households grinding at this Chakki."
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <div className="lg:col-span-7 space-y-3">
                    {(mill.reviews || []).length === 0 ? (
                      <p className="text-xs text-on-surface-variant">
                        No reviews yet. Be the first household to share your experience.
                      </p>
                    ) : (
                      (mill.reviews || []).map((rev) => (
                        <div
                          key={rev._id}
                          className="p-3.5 rounded bg-surface-container-low border border-outline-variant"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-on-surface">
                              {rev.customer?.name || 'Household Member'}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-bold text-secondary">
                              <Star className="w-3.5 h-3.5 fill-secondary" />
                              {rev.rating}/5
                            </span>
                          </div>
                          {rev.comment && (
                            <p className="text-xs text-on-surface-variant mt-1.5">{rev.comment}</p>
                          )}
                          {rev.reply && (
                            <div className="mt-2 pt-2 border-t border-outline-variant/70 text-[11px] text-primary">
                              <strong>Chakki Reply:</strong> {rev.reply}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <div className="lg:col-span-5">
                    <form
                      onSubmit={handleReviewSubmit}
                      className="p-4 rounded bg-surface-container-low border border-outline-variant space-y-3"
                    >
                      <p className="text-xs font-bold text-on-surface">Leave a Mill Review</p>
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setReviewRating(star)}
                            className="p-1 cursor-pointer"
                            aria-label={`Rate ${star} stars`}
                          >
                            <Star
                              className={`w-5 h-5 ${
                                star <= reviewRating
                                  ? 'text-secondary fill-secondary'
                                  : 'text-outline-variant'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={2}
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="How was the grinding fineness, cleanliness, or token turnaround?"
                        className="w-full px-3 py-2 rounded border border-outline bg-surface-container-lowest text-xs text-on-surface focus:outline-none focus:border-primary"
                      />
                      {reviewMsg && (
                        <p className="text-[11px] font-bold text-primary">{reviewMsg}</p>
                      )}
                      <button
                        type="submit"
                        disabled={!isAuthenticated || submittingReview}
                        className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold disabled:opacity-45 cursor-pointer"
                      >
                        {isAuthenticated
                          ? submittingReview
                            ? 'Posting...'
                            : 'Post Review'
                          : 'Sign In to Review'}
                      </button>
                    </form>
                  </div>
                </div>
              </LedgerCard>
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default OrderForm;
