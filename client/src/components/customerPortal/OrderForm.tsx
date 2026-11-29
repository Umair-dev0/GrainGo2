import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Clock, Minus, Plus, RefreshCw, ShieldCheck, ShoppingBag, Wheat } from 'lucide-react';
import { publicApi, customerApi, formatRupees, formatToken, GRAIN_LABELS } from '../../utils/api';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext';
import CustomerNavbar from '../layout/CustomerNavbar';
import Footer from '../layout/Footer';
import OrderSuccessModal from './OrderSuccessModal';
import ReviewsList from '../supplier/ReviewsList';
import type {
  ChakkiSupplier,
  GrainOrder,
  GrainType,
  GrindingTexture,
  ServiceMode,
  SlotAvailabilityResponse,
} from '../../types/graingo';

const GRAINS: GrainType[] = ['Wheat', 'Jowar', 'Makka', 'Bajra', 'Multigrain'];
const TEXTURES: { value: GrindingTexture; desc: string }[] = [
  { value: 'Fine (Baarik)', desc: 'Best for soft phulkas & daily rotis' },
  { value: 'Medium', desc: 'Balanced texture for parathas & puris' },
  { value: 'Coarse (Mota)', desc: 'Ideal for bhakri, bati & besan laddu' },
];

const GRAIN_KEY_MAP: Record<GrainType, keyof ChakkiSupplier['grindingRates']> = {
  Wheat: 'wheat',
  Jowar: 'jowar',
  Makka: 'makka',
  Bajra: 'bajra',
  Multigrain: 'multigrain',
};

const OrderForm: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { customer, isAuthenticated, loginDemoCustomer } = useCustomerAuth();

  const initialTab = searchParams.get('tab') === 'readymade' ? 'readymade' : 'grinding';
  const [activeTab, setActiveTab] = useState<'grinding' | 'readymade'>(initialTab);

  const [suppliers, setSuppliers] = useState<ChakkiSupplier[]>([]);
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
    searchParams.get('supplierId') || ''
  );
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);

  // Live slot availability
  const todayStr = new Date().toISOString().slice(0, 10);
  const [slotDate, setSlotDate] = useState(todayStr);
  const [slotInfo, setSlotInfo] = useState<SlotAvailabilityResponse | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Tab 1: Custom Grinding State
  const [grainType, setGrainType] = useState<GrainType>('Wheat');
  const [approxWeightKg, setApproxWeightKg] = useState<number>(10);
  const [grindingTexture, setGrindingTexture] = useState<GrindingTexture>('Fine (Baarik)');
  const [needsCleaning, setNeedsCleaning] = useState<boolean>(false);
  const [selectedSlotTime, setSelectedSlotTime] = useState<string>('');
  const [serviceMode, setServiceMode] = useState<ServiceMode>('SELF_DROP_PICKUP');

  // Tab 2: Readymade Atta Cart State
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [isMonthlySubscription, setIsMonthlySubscription] = useState<boolean>(false);
  const [subscriptionDayOfMonth, setSubscriptionDayOfMonth] = useState<number>(
    Math.min(28, new Date().getDate())
  );

  // Common checkout fields
  const [deliveryAddress, setDeliveryAddress] = useState<string>(customer?.address || '');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cash'>('upi');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<GrainOrder | null>(null);

  useEffect(() => {
    if (customer?.address && !deliveryAddress) {
      setDeliveryAddress(customer.address);
    }
  }, [customer]);

  useEffect(() => {
    publicApi
      .get('/customer-auth/suppliers')
      .then((res) => {
        const list: ChakkiSupplier[] = res.data || [];
        setSuppliers(list);
        const paramId = searchParams.get('supplierId');
        const found = list.find((s) => s._id === paramId) || list.find((s) => s.isMachineOpen) || list[0];
        if (found) setSelectedSupplierId(found._id);
      })
      .finally(() => setLoadingSuppliers(false));
  }, []);

  const selectedSupplier = useMemo(
    () => suppliers.find((s) => s._id === selectedSupplierId) || null,
    [suppliers, selectedSupplierId]
  );

  // Fetch real-time slot availability whenever supplier or date changes
  useEffect(() => {
    if (!selectedSupplierId) return;
    setLoadingSlots(true);
    publicApi
      .get(`/slots/${selectedSupplierId}?date=${slotDate}`)
      .then((res) => {
        const data: SlotAvailabilityResponse = res.data;
        setSlotInfo(data);
        const firstAvailable = (data.slots || []).find((s) => s.remainingKg >= approxWeightKg) || data.slots?.[0];
        setSelectedSlotTime(firstAvailable ? firstAvailable.slotTime : '');
      })
      .catch(() => setSlotInfo(null))
      .finally(() => setLoadingSlots(false));
  }, [selectedSupplierId, slotDate]);

  // Live Grinding Price Breakdown
  const grindingBill = useMemo(() => {
    if (!selectedSupplier) {
      return { ratePerKg: 0, baseAmount: 0, cleaningAmount: 0, deliveryAmount: 0, totalAmount: 0 };
    }
    const rateKey = GRAIN_KEY_MAP[grainType];
    const ratePerKg = Number(selectedSupplier.grindingRates?.[rateKey] ?? 6);
    const w = Math.max(0, Number(approxWeightKg) || 0);
    const baseAmount = Math.round(w * ratePerKg * 100) / 100;
    const cleaningAmount = needsCleaning
      ? Math.round(w * Number(selectedSupplier.cleaningChargePerKg || 0) * 100) / 100
      : 0;
    const deliveryAmount =
      serviceMode === 'HOME_PICKUP_DELIVERY'
        ? Number(selectedSupplier.pickupDeliveryCharge || 30)
        : 0;
    return {
      ratePerKg,
      baseAmount,
      cleaningAmount,
      deliveryAmount,
      totalAmount: Math.round((baseAmount + cleaningAmount + deliveryAmount) * 100) / 100,
    };
  }, [selectedSupplier, grainType, approxWeightKg, needsCleaning, serviceMode]);

  // Live Readymade Atta Price Breakdown
  const inStockProducts = useMemo(
    () => (selectedSupplier?.readymadeProducts || []).filter((p) => p.inStock),
    [selectedSupplier]
  );

  const readymadeCart = useMemo(() => {
    return inStockProducts
      .map((prod) => ({ ...prod, quantity: quantities[prod._id] || 0 }))
      .filter((item) => item.quantity > 0);
  }, [inStockProducts, quantities]);

  const readymadeBill = useMemo(() => {
    const baseAmount = readymadeCart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalKg = readymadeCart.reduce((sum, item) => sum + item.packSizeKg * item.quantity, 0);
    const deliveryAmount =
      baseAmount === 0
        ? 0
        : baseAmount >= 400
        ? 0
        : Number(selectedSupplier?.pickupDeliveryCharge || 25);
    return {
      totalKg,
      baseAmount,
      deliveryAmount,
      totalAmount: baseAmount + deliveryAmount,
    };
  }, [readymadeCart, selectedSupplier]);

  const adjustQty = (productId: string, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [productId]: Math.max(0, Math.min(20, (prev[productId] || 0) + delta)),
    }));
  };

  const handleSubmitOrder = async () => {
    setError('');
    if (!selectedSupplier) return;

    if (!isAuthenticated) {
      setError('Please sign in or continue as demo household below to confirm your order.');
      return;
    }

    if (activeTab === 'grinding') {
      if (!approxWeightKg || approxWeightKg < 1) {
        setError('Enter grain weight of at least 1 kg.');
        return;
      }
      if (!selectedSlotTime) {
        setError('Please pick an available time slot.');
        return;
      }
      if (serviceMode === 'HOME_PICKUP_DELIVERY' && !deliveryAddress.trim()) {
        setError('Please enter your pickup & delivery address.');
        return;
      }
    } else {
      if (readymadeCart.length === 0) {
        setError('Add at least one readymade atta pack to place an order.');
        return;
      }
      if (!deliveryAddress.trim()) {
        setError('Please confirm your delivery address.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload =
        activeTab === 'grinding'
          ? {
              supplierId: selectedSupplier._id,
              orderType: 'CUSTOM_GRINDING',
              grainType,
              approxWeightKg: Number(approxWeightKg),
              grindingTexture,
              needsCleaning,
              slotDate,
              slotTime: selectedSlotTime,
              serviceMode,
              deliveryAddress: deliveryAddress.trim(),
              paymentMethod,
              notes: notes.trim(),
            }
          : {
              supplierId: selectedSupplier._id,
              orderType: 'READYMADE_ATTA',
              items: readymadeCart.map((i) => ({
                productId: i._id,
                quantity: i.quantity,
              })),
              isMonthlySubscription,
              subscriptionDayOfMonth: isMonthlySubscription ? subscriptionDayOfMonth : undefined,
              deliveryAddress: deliveryAddress.trim(),
              paymentMethod,
              notes: notes.trim(),
            };

      const res = await customerApi.post('/orders/customer', payload);
      setConfirmedOrder(res.data);
      // Refresh slot info for subsequent booking
      if (activeTab === 'grinding') {
        publicApi.get(`/slots/${selectedSupplier._id}?date=${slotDate}`).then((r) => setSlotInfo(r.data));
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Could not place order. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemoSignIn = async () => {
    setError('');
    try {
      await loginDemoCustomer();
    } catch (err: any) {
      setError(err.message || 'Could not sign in demo household');
    }
  };

  const switchTab = (tab: 'grinding' | 'readymade') => {
    setActiveTab(tab);
    setError('');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set('tab', tab);
    if (selectedSupplierId) nextParams.set('supplierId', selectedSupplierId);
    setSearchParams(nextParams, { replace: true });
  };

  if (loadingSuppliers) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <CustomerNavbar />
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-10">
          <div className="h-96 rounded border border-outline-variant bg-surface-container-lowest animate-pulse" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      <CustomerNavbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/customer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Nearby Chakkis</span>
          </Link>

          <div className="flex items-center gap-2">
            <label htmlFor="mill-switcher" className="text-xs font-bold text-on-surface-variant">
              Selected Chakki:
            </label>
            <select
              id="mill-switcher"
              value={selectedSupplierId}
              onChange={(e) => {
                setSelectedSupplierId(e.target.value);
                setQuantities({});
                setConfirmedOrder(null);
              }}
              className="px-3 py-1.5 rounded border border-outline bg-surface-container-lowest text-sm font-semibold text-on-surface"
            >
              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.businessName} ({s.isMachineOpen ? 'Open' : 'Closed'})
                </option>
              ))}
            </select>
          </div>
        </div>

        {confirmedOrder ? (
          <OrderSuccessModal
            order={confirmedOrder}
            onBookAnother={() => {
              setConfirmedOrder(null);
              setQuantities({});
              setNotes('');
            }}
          />
        ) : !selectedSupplier ? (
          <div className="p-8 rounded border border-outline-variant bg-surface-container-lowest text-center text-sm text-on-surface-variant">
            No Chakki mill selected.
          </div>
        ) : (
          <>
            {/* Selected Chakki Header Ticket */}
            <section className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
              <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display font-bold text-2xl text-on-surface">
                      {selectedSupplier.businessName}
                    </h1>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        selectedSupplier.isMachineOpen
                          ? 'bg-primary text-on-primary'
                          : 'bg-tertiary text-on-tertiary'
                      }`}
                    >
                      {selectedSupplier.isMachineOpen ? 'Open Now' : 'Closed'}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1">
                    {selectedSupplier.address} · Phone:{' '}
                    <span className="font-mono-tabular">{selectedSupplier.phone}</span>
                  </p>
                </div>

                <div className="flex items-center gap-4 px-4 py-2.5 rounded border border-outline-variant bg-surface-container-lowest">
                  <div>
                    <p className="text-[11px] font-bold text-on-surface-variant">Now Serving</p>
                    <p className="font-mono-tabular text-xl font-bold text-secondary">
                      {formatToken(slotInfo?.currentServingToken ?? selectedSupplier.currentServingToken)}
                    </p>
                  </div>
                  <div className="h-8 w-px bg-outline-variant" />
                  <div>
                    <p className="text-[11px] font-bold text-on-surface-variant">Est. Wait</p>
                    <p className="font-mono-tabular text-sm font-bold text-on-surface">
                      ~{slotInfo?.estimatedWaitMinutes ?? selectedSupplier.estimatedWaitMinutes ?? 15} mins
                    </p>
                  </div>
                </div>
              </div>

              {/* Dual-Mode Tabs */}
              <div role="tablist" aria-label="Order Mode" className="px-6 pt-4 flex flex-wrap gap-2 border-b border-outline-variant bg-surface-container-lowest">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'grinding'}
                  onClick={() => switchTab('grinding')}
                  className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                    activeTab === 'grinding'
                      ? 'border-primary text-primary bg-surface-container-low/60'
                      : 'border-transparent text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <Wheat className="w-4 h-4" />
                  <span>Apna Anaaj Piswayein (Grinding Slot)</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'readymade'}
                  onClick={() => switchTab('readymade')}
                  className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                    activeTab === 'readymade'
                      ? 'border-primary text-primary bg-surface-container-low/60'
                      : 'border-transparent text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Buy Readymade Atta ({inStockProducts.length})</span>
                </button>
              </div>

              {/* Main 2-Column Booking + Sticky Itemized Ledger */}
              <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Column: Active Tab Form */}
                <div className="lg:col-span-7 space-y-6">
                  {activeTab === 'grinding' ? (
                    <div key="grinding-form" className="space-y-6 animate-surface-enter">
                      {/* 1. Grain Selector */}
                      <div>
                        <p className="text-sm font-bold text-on-surface mb-2.5">
                          1. Select Grain (Anaaj)
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {GRAINS.map((g) => {
                            const rate = selectedSupplier.grindingRates?.[GRAIN_KEY_MAP[g]] ?? 6;
                            const active = grainType === g;
                            return (
                              <button
                                key={g}
                                type="button"
                                onClick={() => setGrainType(g)}
                                className={`p-3 rounded border text-left transition-colors duration-state-change cursor-pointer ${
                                  active
                                    ? 'border-primary bg-surface-variant text-primary'
                                    : 'border-outline-variant bg-surface-container-lowest hover:border-primary'
                                }`}
                              >
                                <p className="font-bold text-sm">{GRAIN_LABELS[g].title}</p>
                                <p className="font-mono-tabular text-xs font-bold mt-1 text-secondary">
                                  ₹{rate}/kg
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. Weight Input */}
                      <div>
                        <label htmlFor="grain-weight" className="block text-sm font-bold text-on-surface mb-2">
                          2. Approximate Grain Weight (kg)
                        </label>
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="flex items-center border border-outline rounded overflow-hidden">
                            <button
                              type="button"
                              aria-label="Decrease weight by 1 kg"
                              onClick={() => setApproxWeightKg((w) => Math.max(1, w - 1))}
                              className="px-3 py-2.5 bg-surface-container-low hover:bg-surface-container text-on-surface cursor-pointer"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <input
                              id="grain-weight"
                              type="number"
                              min={1}
                              max={200}
                              value={approxWeightKg}
                              onChange={(e) => setApproxWeightKg(Math.max(1, Number(e.target.value) || 1))}
                              className="w-20 text-center py-2 font-mono-tabular font-bold text-base text-on-surface focus:outline-none"
                            />
                            <button
                              type="button"
                              aria-label="Increase weight by 1 kg"
                              onClick={() => setApproxWeightKg((w) => Math.min(200, w + 1))}
                              className="px-3 py-2.5 bg-surface-container-low hover:bg-surface-container text-on-surface cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {[5, 10, 15, 20, 25].map((preset) => (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => setApproxWeightKg(preset)}
                                className={`px-3 py-1.5 rounded text-xs font-mono-tabular font-bold border transition-colors duration-state-change cursor-pointer ${
                                  approxWeightKg === preset
                                    ? 'bg-primary text-on-primary border-primary'
                                    : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary'
                                }`}
                              >
                                {preset} kg
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* 3. Grinding Texture Selector */}
                      <div>
                        <p className="text-sm font-bold text-on-surface mb-2.5">
                          3. Grinding Texture (Pisai)
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {TEXTURES.map((tex) => {
                            const active = grindingTexture === tex.value;
                            return (
                              <button
                                key={tex.value}
                                type="button"
                                onClick={() => setGrindingTexture(tex.value)}
                                className={`p-3 rounded border text-left transition-colors duration-state-change cursor-pointer ${
                                  active
                                    ? 'border-primary bg-surface-variant text-primary'
                                    : 'border-outline-variant bg-surface-container-lowest hover:border-primary'
                                }`}
                              >
                                <p className="font-bold text-sm">{tex.value}</p>
                                <p className="text-xs text-on-surface-variant mt-1">{tex.desc}</p>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 4. Grain Cleaning (Safai / Chhanai) Toggle */}
                      <div className="p-4 rounded border border-outline-variant bg-surface-container-low flex items-start justify-between gap-4">
                        <label htmlFor="safai-toggle" className="flex items-start gap-3 cursor-pointer flex-1">
                          <input
                            id="safai-toggle"
                            type="checkbox"
                            checked={needsCleaning}
                            onChange={(e) => setNeedsCleaning(e.target.checked)}
                            className="mt-1 w-4 h-4 accent-[#023616]"
                          />
                          <div>
                            <p className="text-sm font-bold text-on-surface">
                              Add Grain Cleaning (Safai / Chhanai)
                            </p>
                            <p className="text-xs text-on-surface-variant mt-0.5">
                              Mechanical sieving &amp; destoning before stone grinding.
                            </p>
                          </div>
                        </label>
                        <span className="font-mono-tabular text-sm font-bold text-secondary shrink-0">
                          +₹{selectedSupplier.cleaningChargePerKg}/kg
                        </span>
                      </div>

                      {/* 5. Date & Available Time Slot Picker */}
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label htmlFor="slot-date" className="text-sm font-bold text-on-surface flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-primary" />
                            <span>5. Date &amp; Available Time Slot</span>
                          </label>
                          <input
                            id="slot-date"
                            type="date"
                            min={todayStr}
                            value={slotDate}
                            onChange={(e) => setSlotDate(e.target.value)}
                            className="px-3 py-1.5 rounded border border-outline-variant bg-surface-container-lowest font-mono-tabular text-xs font-bold text-on-surface"
                          />
                        </div>

                        {loadingSlots ? (
                          <p className="text-xs text-on-surface-variant">Checking mill hourly capacity...</p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {(slotInfo?.slots || []).map((slot) => {
                              const enoughRoom = slot.remainingKg >= approxWeightKg;
                              const active = selectedSlotTime === slot.slotTime;
                              return (
                                <button
                                  key={slot.slotTime}
                                  type="button"
                                  disabled={!enoughRoom}
                                  onClick={() => setSelectedSlotTime(slot.slotTime)}
                                  className={`p-3.5 rounded border text-left transition-colors duration-state-change ${
                                    !enoughRoom
                                      ? 'border-outline-variant bg-surface-container text-on-surface-variant opacity-60 cursor-not-allowed'
                                      : active
                                      ? 'border-primary bg-surface-variant cursor-pointer'
                                      : 'border-outline-variant bg-surface-container-lowest hover:border-primary cursor-pointer'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono-tabular font-bold text-xs text-on-surface flex items-center gap-1.5">
                                      <Clock className="w-3.5 h-3.5 text-primary" />
                                      {slot.slotTime}
                                    </span>
                                    {active && <Check className="w-4 h-4 text-primary" />}
                                  </div>
                                  <div className="mt-2 w-full h-1.5 rounded-[2px] bg-surface-container-high overflow-hidden">
                                    <div
                                      className="h-full bg-primary transition-[width] duration-progress-fill"
                                      style={{ width: `${slot.utilizationPct}%` }}
                                    />
                                  </div>
                                  <p className="font-mono-tabular text-[11px] text-on-surface-variant mt-1.5">
                                    {enoughRoom
                                      ? `${slot.remainingKg} kg capacity left (of ${slot.slotCapacityKg} kg)`
                                      : 'Slot full for selected weight'}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* 6. Service Mode Radio */}
                      <div className="space-y-2.5">
                        <p className="text-sm font-bold text-on-surface">6. Service Mode</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <label
                            className={`p-3.5 rounded border flex items-start gap-3 cursor-pointer transition-colors duration-state-change ${
                              serviceMode === 'SELF_DROP_PICKUP'
                                ? 'border-primary bg-surface-variant'
                                : 'border-outline-variant bg-surface-container-lowest hover:border-primary'
                            }`}
                          >
                            <input
                              type="radio"
                              name="serviceMode"
                              checked={serviceMode === 'SELF_DROP_PICKUP'}
                              onChange={() => setServiceMode('SELF_DROP_PICKUP')}
                              className="mt-1 accent-[#023616]"
                            />
                            <div>
                              <p className="font-bold text-sm text-on-surface">
                                Self Drop &amp; Pickup (<span className="font-mono-tabular text-primary">₹0</span>)
                              </p>
                              <p className="text-xs text-on-surface-variant mt-0.5">
                                Drop your dabba at the Chakki during your token slot.
                              </p>
                            </div>
                          </label>

                          <label
                            className={`p-3.5 rounded border flex items-start gap-3 cursor-pointer transition-colors duration-state-change ${
                              serviceMode === 'HOME_PICKUP_DELIVERY'
                                ? 'border-primary bg-surface-variant'
                                : 'border-outline-variant bg-surface-container-lowest hover:border-primary'
                            }`}
                          >
                            <input
                              type="radio"
                              name="serviceMode"
                              checked={serviceMode === 'HOME_PICKUP_DELIVERY'}
                              onChange={() => setServiceMode('HOME_PICKUP_DELIVERY')}
                              className="mt-1 accent-[#023616]"
                            />
                            <div>
                              <p className="font-bold text-sm text-on-surface">
                                Home Pickup &amp; Delivery (
                                <span className="font-mono-tabular text-secondary">
                                  ₹{selectedSupplier.pickupDeliveryCharge}
                                </span>
                                )
                              </p>
                              <p className="text-xs text-on-surface-variant mt-0.5">
                                Mill helper collects grain and delivers warm atta home.
                              </p>
                            </div>
                          </label>
                        </div>

                        {serviceMode === 'HOME_PICKUP_DELIVERY' && (
                          <div className="pt-2">
                            <label htmlFor="pickup-addr" className="block text-xs font-bold text-on-surface-variant mb-1">
                              Pickup &amp; Delivery Address
                            </label>
                            <input
                              id="pickup-addr"
                              type="text"
                              value={deliveryAddress}
                              onChange={(e) => setDeliveryAddress(e.target.value)}
                              placeholder="Flat / House No., Society, Lane"
                              className="w-full px-3.5 py-2.5 rounded border border-outline-variant text-sm focus:outline-none focus:border-primary"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* TAB 2: BUY READYMADE ATTA */
                    <div key="readymade-form" className="space-y-6 animate-surface-enter">
                      <div>
                        <p className="text-sm font-bold text-on-surface mb-1">
                          Freshly Milled Packaged Atta from {selectedSupplier.businessName}
                        </p>
                        <p className="text-xs text-on-surface-variant">
                          Stone-ground in small batches daily. Free neighbourhood delivery on orders ₹400+.
                        </p>
                      </div>

                      {inStockProducts.length === 0 ? (
                        <div className="p-8 rounded border border-outline-variant bg-surface-container-low text-center text-sm text-on-surface-variant">
                          This Chakki does not have readymade atta packs in stock right now. Switch to{' '}
                          <button
                            type="button"
                            onClick={() => switchTab('grinding')}
                            className="font-bold text-primary underline cursor-pointer"
                          >
                            Apna Anaaj Piswayein
                          </button>{' '}
                          to grind your own grain.
                        </div>
                      ) : (
                        <div className="divide-y divide-outline-variant rounded border border-outline-variant">
                          {inStockProducts.map((prod) => {
                            const qty = quantities[prod._id] || 0;
                            return (
                              <div
                                key={prod._id}
                                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface-container-lowest"
                              >
                                <div>
                                  <p className="font-display font-bold text-base text-on-surface">
                                    {prod.name}
                                  </p>
                                  <p className="text-xs text-on-surface-variant mt-0.5">
                                    {prod.grainType} ·{' '}
                                    <span className="font-mono-tabular font-bold text-on-surface">
                                      {prod.packSizeKg} kg sack
                                    </span>{' '}
                                    ·{' '}
                                    <span className="font-mono-tabular text-primary font-bold">
                                      ₹{Math.round(prod.price / prod.packSizeKg)}/kg
                                    </span>
                                  </p>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end gap-4">
                                  <span className="font-mono-tabular font-bold text-base text-on-surface">
                                    {formatRupees(prod.price)}
                                  </span>

                                  <div className="flex items-center border border-outline rounded overflow-hidden">
                                    <button
                                      type="button"
                                      aria-label={`Remove one ${prod.name}`}
                                      onClick={() => adjustQty(prod._id, -1)}
                                      className="px-2.5 py-2 bg-surface-container-low hover:bg-surface-container text-on-surface cursor-pointer"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span
                                      aria-label={`Quantity of ${prod.name}`}
                                      className="w-10 text-center font-mono-tabular font-bold text-sm"
                                    >
                                      {qty}
                                    </span>
                                    <button
                                      type="button"
                                      aria-label={`Add one ${prod.name}`}
                                      onClick={() => adjustQty(prod._id, 1)}
                                      className="px-2.5 py-2 bg-surface-container-low hover:bg-surface-container text-on-surface cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Monthly Atta Subscription Toggle */}
                      <div className="p-4 rounded border border-primary/40 bg-surface-variant/60 space-y-3">
                        <label htmlFor="monthly-sub-toggle" className="flex items-start gap-3 cursor-pointer">
                          <input
                            id="monthly-sub-toggle"
                            type="checkbox"
                            checked={isMonthlySubscription}
                            onChange={(e) => setIsMonthlySubscription(e.target.checked)}
                            className="mt-1 w-4 h-4 accent-[#023616]"
                          />
                          <div>
                            <p className="text-sm font-bold text-primary flex items-center gap-1.5">
                              <RefreshCw className="w-4 h-4" />
                              <span>Deliver this automatically every month</span>
                            </p>
                            <p className="text-xs text-on-surface-variant mt-0.5">
                              Freshly milled on your chosen date every month. Pause or cancel anytime in My Orders.
                            </p>
                          </div>
                        </label>

                        {isMonthlySubscription && (
                          <div className="pl-7 flex items-center gap-3 text-xs">
                            <label htmlFor="sub-day" className="font-bold text-on-surface">
                              Preferred day of month:
                            </label>
                            <select
                              id="sub-day"
                              value={subscriptionDayOfMonth}
                              onChange={(e) => setSubscriptionDayOfMonth(Number(e.target.value))}
                              className="px-2.5 py-1.5 rounded border border-outline bg-surface-container-lowest font-mono-tabular font-bold"
                            >
                              {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                                <option key={day} value={day}>
                                  Day {day}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      {/* Delivery Address Confirmation */}
                      <div>
                        <label htmlFor="atta-address" className="block text-sm font-bold text-on-surface mb-1.5">
                          Delivery Address
                        </label>
                        <input
                          id="atta-address"
                          type="text"
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Flat / House No., Society, Locality"
                          className="w-full px-3.5 py-2.5 rounded border border-outline-variant text-sm focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                  )}

                  {/* Special Instructions */}
                  <div>
                    <label htmlFor="order-notes" className="block text-xs font-bold text-on-surface-variant mb-1.5">
                      Optional Note for Mill Operator
                    </label>
                    <input
                      id="order-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="e.g. Keep flour slightly warm, call before pickup..."
                      className="w-full px-3.5 py-2 rounded border border-outline-variant text-sm focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                {/* Right Column: Sticky Itemized Bill Ledger */}
                <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded border border-outline bg-surface-container-low overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-outline-variant bg-surface-container">
                    <h2 className="font-display font-bold text-base text-on-surface">
                      Itemized Bill Ledger
                    </h2>
                  </div>

                  <div className="p-5 space-y-4">
                    {activeTab === 'grinding' ? (
                      <div className="space-y-2.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-on-surface-variant">
                            {grainType} Pisai ({approxWeightKg} kg × ₹{grindingBill.ratePerKg}/kg)
                          </span>
                          <span className="font-mono-tabular font-bold text-on-surface">
                            {formatRupees(grindingBill.baseAmount)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-on-surface-variant">
                            Texture
                          </span>
                          <span className="font-semibold text-on-surface">{grindingTexture}</span>
                        </div>
                        {needsCleaning && (
                          <div className="flex justify-between">
                            <span className="text-on-surface-variant">
                              Safai / Chhanai ({approxWeightKg} kg × ₹{selectedSupplier.cleaningChargePerKg})
                            </span>
                            <span className="font-mono-tabular font-bold text-on-surface">
                              {formatRupees(grindingBill.cleaningAmount)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-on-surface-variant">
                            {serviceMode === 'HOME_PICKUP_DELIVERY'
                              ? 'Home Pickup & Delivery'
                              : 'Self Drop & Pickup'}
                          </span>
                          <span className="font-mono-tabular font-bold text-on-surface">
                            {grindingBill.deliveryAmount === 0
                              ? '₹0'
                              : formatRupees(grindingBill.deliveryAmount)}
                          </span>
                        </div>
                        <div className="pt-3 border-t border-outline-variant flex justify-between items-baseline">
                          <span className="font-bold text-base text-on-surface">Estimated Total</span>
                          <span className="font-mono-tabular text-2xl font-bold text-primary">
                            {formatRupees(grindingBill.totalAmount)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2.5 text-sm">
                        {readymadeCart.length === 0 ? (
                          <p className="text-xs text-on-surface-variant">
                            Select quantities on the left to calculate your fresh atta order total.
                          </p>
                        ) : (
                          readymadeCart.map((item) => (
                            <div key={item._id} className="flex justify-between gap-2">
                              <span className="text-on-surface-variant">
                                {item.name} ({item.packSizeKg}kg × {item.quantity})
                              </span>
                              <span className="font-mono-tabular font-bold text-on-surface shrink-0">
                                {formatRupees(item.price * item.quantity)}
                              </span>
                            </div>
                          ))
                        )}
                        <div className="flex justify-between pt-2 border-t border-outline-variant">
                          <span className="text-on-surface-variant">Delivery</span>
                          <span className="font-mono-tabular font-bold text-on-surface">
                            {readymadeBill.deliveryAmount === 0
                              ? 'Free (₹0)'
                              : formatRupees(readymadeBill.deliveryAmount)}
                          </span>
                        </div>
                        {isMonthlySubscription && (
                          <p className="text-xs font-bold text-primary">
                            Monthly auto-delivery enabled (Day {subscriptionDayOfMonth})
                          </p>
                        )}
                        <div className="pt-3 border-t border-outline-variant flex justify-between items-baseline">
                          <span className="font-bold text-base text-on-surface">Total Payable</span>
                          <span className="font-mono-tabular text-2xl font-bold text-primary">
                            {formatRupees(readymadeBill.totalAmount)}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Payment Method */}
                    <div className="pt-2 border-t border-outline-variant">
                      <p className="text-xs font-bold text-on-surface-variant mb-2">Payment Method</p>
                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            ['upi', 'UPI / QR'],
                            ['cash', 'Cash on Counter'],
                          ] as const
                        ).map(([val, label]) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setPaymentMethod(val)}
                            className={`py-2 px-3 rounded border text-xs font-bold transition-colors duration-state-change cursor-pointer ${
                              paymentMethod === val
                                ? 'border-primary bg-surface-variant text-primary'
                                : 'border-outline-variant bg-surface-container-lowest text-on-surface-variant'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {error && (
                      <div className="p-3 rounded border border-error bg-error-container text-xs font-semibold text-on-error-container">
                        {error}
                      </div>
                    )}

                    {!isAuthenticated ? (
                      <div className="p-4 rounded border border-primary/40 bg-surface-container-lowest space-y-2.5">
                        <p className="text-xs font-semibold text-on-surface">
                          Sign in to lock your token &amp; track live Chakki status:
                        </p>
                        <button
                          type="button"
                          onClick={handleQuickDemoSignIn}
                          className="w-full py-2.5 px-4 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
                        >
                          Continue as Demo Household (Priya Deshmukh)
                        </button>
                        <Link
                          to="/customer/login"
                          className="block w-full text-center py-2 rounded border border-outline text-xs font-bold text-on-surface hover:bg-surface-container-low"
                        >
                          Sign In / Register with Phone &amp; PIN
                        </Link>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={submitting || !selectedSupplier.isMachineOpen}
                        onClick={handleSubmitOrder}
                        className="w-full py-3 px-5 rounded bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
                      >
                        {submitting
                          ? 'Confirming...'
                          : activeTab === 'grinding'
                          ? 'Confirm Reservation & Get Token'
                          : 'Place Readymade Atta Order'}
                      </button>
                    )}

                    <p className="text-[11px] text-on-surface-variant flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                      <span>Exact weight billed on mill scale · Instant token confirmation</span>
                    </p>
                  </div>
                </aside>
              </div>
            </section>

            {/* Mill Customer Reviews */}
            <section className="space-y-3">
              <h2 className="font-display font-bold text-xl text-on-surface">
                Neighbourhood Reviews for {selectedSupplier.businessName}
              </h2>
              <ReviewsList supplierId={selectedSupplier._id} mode="public" />
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default OrderForm;
