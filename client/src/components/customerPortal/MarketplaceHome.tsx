import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Clock,
  Star,
  Wheat,
  ShoppingBag,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { publicApi, formatToken, formatRupees } from '../../utils/api';
import type { ChakkiSupplier } from '../../types/graingo';
import {
  CustomerHeader,
  MachineStatusPill,
  EmptyState,
} from '../shared/GrainGoPrimitives';
import Footer from '../layout/Footer';

type FilterKey = 'all' | 'open' | 'readymade' | 'cleaning';

const MarketplaceHome: React.FC = () => {
  const navigate = useNavigate();
  const [mills, setMills] = useState<ChakkiSupplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');

  const fetchMills = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await publicApi.get<ChakkiSupplier[]>('/customer-auth/suppliers');
      setMills(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError('Unable to load nearby Chakkis right now. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMills();
  }, []);

  const filteredMills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mills.filter((mill) => {
      if (filter === 'open' && !mill.isMachineOpen) return false;
      if (filter === 'readymade' && !mill.hasReadymadeAtta) return false;
      if (filter === 'cleaning' && !(mill.cleaningChargePerKg >= 0 && mill.isMachineOpen)) {
        return false;
      }
      if (!q) return true;
      const inProducts = (mill.readymadeProducts || []).some(
        (p) =>
          p.name.toLowerCase().includes(q) || p.grainType.toLowerCase().includes(q)
      );
      return (
        mill.businessName.toLowerCase().includes(q) ||
        mill.address.toLowerCase().includes(q) ||
        mill.name.toLowerCase().includes(q) ||
        inProducts
      );
    });
  }, [mills, search, filter]);

  const openCount = useMemo(() => mills.filter((m) => m.isMachineOpen).length, [mills]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CustomerHeader />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Grounded Ledger Hero Strip */}
        <section className="bg-surface-container-lowest border border-outline rounded p-6 sm:p-8 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-secondary mb-2">
                Hyperlocal Stone Flour Mills · Live Token Queue
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-[40px] leading-tight tracking-tight text-on-surface">
                Reserve your Chakki grinding slot or order fresh atta.
              </h1>
              <p className="text-sm sm:text-base text-on-surface-variant mt-2.5">
                Skip the queue at your neighbourhood atta chakki. Check live serving tokens,
                compare per-kg grinding rates for Gehun, Jowar, Makka, Bajra &amp; Multigrain,
                or schedule monthly fresh atta packs.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="px-4 py-2.5 rounded bg-surface-container-low border border-outline-variant">
                <p className="text-[11px] font-bold uppercase tracking-wide text-on-surface-variant">
                  Mills Open Now
                </p>
                <p className="font-mono-tabular text-2xl font-bold text-primary leading-tight mt-0.5">
                  {openCount}
                  <span className="text-sm text-on-surface-variant font-normal">
                    /{mills.length}
                  </span>
                </p>
              </div>
              <Link
                to="/customer/orders"
                className="inline-flex items-center gap-2 px-4 py-3 rounded bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors duration-state-change"
              >
                <span>Track My Token</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Search & Filter Row */}
          <div className="mt-6 pt-5 border-t border-outline-variant flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search chakki name, locality, or atta (Sharbati, Jowar)..."
                className="w-full pl-10 pr-4 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: 'All Nearby' },
                  { id: 'open', label: 'Open Now' },
                  { id: 'readymade', label: 'Readymade Atta' },
                  { id: 'cleaning', label: 'Grain Safai Available' },
                ] as { id: FilterKey; label: string }[]
              ).map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors duration-state-change cursor-pointer ${
                    filter === pill.id
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
              <button
                type="button"
                onClick={fetchMills}
                className="p-2 rounded border border-outline-variant text-on-surface-variant hover:border-primary hover:text-primary transition-colors duration-state-change cursor-pointer"
                title="Refresh live token status"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 px-4 py-3 rounded bg-error-container border border-error/30 text-on-error-container text-sm font-bold flex items-center justify-between">
            <span>{error}</span>
            <button
              type="button"
              onClick={fetchMills}
              className="underline cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-surface-container-lowest border border-outline-variant rounded overflow-hidden"
              >
                <div className="aspect-video bg-surface-container-low" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-2/3 bg-surface-container rounded" />
                  <div className="h-4 w-1/2 bg-surface-container-low rounded" />
                  <div className="h-10 w-full bg-surface-container-low rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredMills.length === 0 ? (
          <EmptyState
            icon={<Wheat className="w-6 h-6" />}
            title="No Chakkis match your filter"
            description="Try clearing your search text or switch back to All Nearby mills."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilter('all');
                }}
                className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredMills.map((mill) => {
              const inStockPacks = (mill.readymadeProducts || []).filter((p) => p.inStock);
              return (
                <article
                  key={mill._id}
                  className="bg-surface-container-lowest border border-outline rounded overflow-hidden flex flex-col transition-[transform,border-color] duration-card-hover hover:-translate-y-0.5 hover:border-primary"
                >
                  {/* Real Documentary Mill Photo (16:9) */}
                  <div className="relative aspect-video bg-surface-container-low border-b border-outline-variant overflow-hidden">
                    {mill.imageUrl ? (
                      <img
                        src={mill.imageUrl}
                        alt={mill.businessName}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-on-surface-variant">
                        <Wheat className="w-10 h-10" />
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <MachineStatusPill
                        isOpen={mill.isMachineOpen}
                        currentServingToken={mill.currentServingToken}
                      />
                    </div>
                    {typeof mill.distanceKm === 'number' && (
                      <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-surface-container-lowest/95 border border-outline-variant text-xs font-mono-tabular font-bold text-on-surface">
                        {mill.distanceKm.toFixed(1)} km
                      </span>
                    )}
                  </div>

                  {/* Card Header Band */}
                  <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-xl text-on-surface truncate">
                        {mill.businessName}
                      </h2>
                      <p className="text-xs text-on-surface-variant flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-primary" />
                        <span className="truncate">{mill.address}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1 px-2 py-1 rounded bg-surface-container-lowest border border-outline-variant shrink-0">
                      <Star className="w-3.5 h-3.5 text-secondary fill-secondary" />
                      <span className="font-mono-tabular text-xs font-bold text-on-surface">
                        {(mill.rating || 4.8).toFixed(1)}
                      </span>
                    </div>
                  </div>

                  {/* Card Body — Rates, Queue & Capacity */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      {/* Live Queue Metrics */}
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="p-2.5 rounded bg-surface-container-low border border-outline-variant">
                          <p className="text-[11px] font-bold text-on-surface-variant">
                            Serving Now
                          </p>
                          <p className="font-mono-tabular text-lg font-bold text-secondary mt-0.5">
                            {formatToken(mill.currentServingToken)}
                          </p>
                        </div>
                        <div className="p-2.5 rounded bg-surface-container-low border border-outline-variant">
                          <p className="text-[11px] font-bold text-on-surface-variant">
                            Est. Wait
                          </p>
                          <p className="font-mono-tabular text-lg font-bold text-on-surface mt-0.5">
                            {mill.isMachineOpen ? `${mill.estimatedWaitMinutes || 10}m` : '—'}
                          </p>
                        </div>
                        <div className="p-2.5 rounded bg-surface-container-low border border-outline-variant">
                          <p className="text-[11px] font-bold text-on-surface-variant">
                            Grinding From
                          </p>
                          <p className="font-mono-tabular text-lg font-bold text-primary mt-0.5">
                            {formatRupees(mill.startingRatePerKg || mill.grindingRates?.wheat || 0)}
                            <span className="text-xs font-normal">/kg</span>
                          </p>
                        </div>
                      </div>

                      {/* Dynamic Grain Rate Tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            ['Wheat', mill.grindingRates?.wheat],
                            ['Jowar', mill.grindingRates?.jowar],
                            ['Makka', mill.grindingRates?.makka],
                            ['Bajra', mill.grindingRates?.bajra],
                            ['Multigrain', mill.grindingRates?.multigrain],
                          ] as [string, number | undefined][]
                        ).map(([grain, rate]) => (
                          <span
                            key={grain}
                            className="px-2 py-0.5 rounded-[2px] bg-surface-container-low border border-outline-variant text-[11px] font-mono-tabular text-on-surface"
                          >
                            {grain} {formatRupees(rate ?? 0)}/kg
                          </span>
                        ))}
                      </div>

                      {/* Cleaning & Readymade Meta */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant pt-1">
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-secondary" />
                          Safai Cleaning:{' '}
                          <strong className="font-mono-tabular text-on-surface">
                            {mill.cleaningChargePerKg > 0
                              ? `${formatRupees(mill.cleaningChargePerKg)}/kg`
                              : 'Complimentary'}
                          </strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-primary" />
                          <strong className="font-mono-tabular text-on-surface">
                            {mill.maxCapacityKgPerHour} kg/hr
                          </strong>
                        </span>
                      </div>
                    </div>

                    {/* Dual CTA Actions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-outline-variant">
                      <button
                        type="button"
                        disabled={!mill.isMachineOpen}
                        onClick={() => navigate(`/chakki/${mill._id}?mode=grinding`)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container transition-colors duration-state-change disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Wheat className="w-3.5 h-3.5" />
                        <span>{mill.isMachineOpen ? 'Book Grinding Slot' : 'Machine Closed'}</span>
                      </button>

                      <button
                        type="button"
                        disabled={!mill.isMachineOpen || inStockPacks.length === 0}
                        onClick={() => navigate(`/chakki/${mill._id}?mode=readymade`)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded border border-primary bg-surface-container-lowest text-primary text-xs font-bold hover:bg-surface-variant transition-colors duration-state-change disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>
                          {inStockPacks.length > 0
                            ? `Buy Atta (${inStockPacks.length} packs)`
                            : 'No Packs in Stock'}
                        </span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default MarketplaceHome;
