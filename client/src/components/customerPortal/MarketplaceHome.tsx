import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Search, ShoppingBag, Star, Wheat } from 'lucide-react';
import { publicApi, formatToken } from '../../utils/api';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext';
import CustomerNavbar from '../layout/CustomerNavbar';
import Footer from '../layout/Footer';
import CustomerProfileDialog from './CustomerProfileDialog';
import ReviewsList from '../supplier/ReviewsList';
import type { ChakkiSupplier } from '../../types/graingo';

type FilterMode = 'all' | 'open' | 'readymade' | 'low-wait';

const MarketplaceHome: React.FC = () => {
  const { customer } = useCustomerAuth();
  const navigate = useNavigate();
  const [chakkis, setChakkis] = useState<ChakkiSupplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [profileOpen, setProfileOpen] = useState(false);
  const [expandedReviewsId, setExpandedReviewsId] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  useEffect(() => {
    publicApi
      .get('/customer-auth/suppliers')
      .then((res) => setChakkis(res.data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = chakkis.filter((mill) => {
    if (filter === 'open' && !mill.isMachineOpen) return false;
    if (filter === 'readymade' && !mill.hasReadymadeAtta) return false;
    if (filter === 'low-wait' && (!mill.isMachineOpen || (mill.estimatedWaitMinutes || 0) > 30)) return false;

    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      mill.businessName.toLowerCase().includes(q) ||
      mill.address.toLowerCase().includes(q) ||
      (mill.readymadeProducts || []).some((p) => p.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      <CustomerNavbar onOpenProfile={() => setProfileOpen(true)} />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-8 space-y-8">
        {/* Storefront Heading + Search & Interactive Filter Controls */}
        <section className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
          <div className="px-6 py-6 bg-surface-container-low border-b border-outline-variant flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold text-primary">
                {customer ? `Welcome back, ${customer.name}` : 'Neighbourhood Stone Flour Mills'}
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-4xl text-on-surface mt-1 text-balance">
                Nearby Chakki &amp; Fresh Atta Mills
              </h1>
              <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                Check live token queues before stepping out, reserve a grinding slot for your own gehun or millets, or order freshly stone-milled atta packs.
              </p>
            </div>

            <div className="w-full lg:w-80">
              <label htmlFor="chakki-search" className="sr-only">
                Search nearby Chakkis or atta
              </label>
              <div className="flex items-center gap-2 px-3.5 py-2.5 rounded border border-outline bg-surface-container-lowest focus-within:border-primary">
                <Search className="w-4 h-4 text-on-surface-variant shrink-0" />
                <input
                  id="chakki-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search chakki, locality, or atta..."
                  className="w-full bg-transparent text-sm text-on-surface focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter nearby chakkis">
              {(
                [
                  ['all', 'All Chakkis'],
                  ['open', 'Open Now'],
                  ['readymade', 'Readymade Atta'],
                  ['low-wait', 'Under 30m Wait'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                    filter === key
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:border-primary hover:text-primary'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className="font-mono-tabular text-xs font-bold text-on-surface-variant">
              {filtered.length} {filtered.length === 1 ? 'mill' : 'mills'} listed
            </p>
          </div>
        </section>

        {/* Nearby Chakki Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-96 rounded border border-outline-variant bg-surface-container-lowest animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 rounded border border-outline-variant bg-surface-container-lowest text-center space-y-3">
            <p className="font-display font-bold text-lg text-on-surface">No Chakkis match your filter</p>
            <p className="text-sm text-on-surface-variant">
              Try clearing your search or showing closed mills as well.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setFilter('all');
              }}
              className="px-4 py-2 rounded bg-primary text-on-primary text-sm font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filtered.map((mill) => {
              const waitMins = mill.estimatedWaitMinutes || 0;
              const startingRate = mill.startingRatePerKg ?? mill.grindingRates?.wheat ?? 5;
              const imgFailed = imgErrors[mill._id];

              return (
                <article
                  key={mill._id}
                  className="rounded border border-outline bg-surface-container-lowest overflow-hidden flex flex-col transition-[transform,border-color] duration-card-hover hover:-translate-y-0.5 hover:border-primary"
                >
                  {/* 16:9 Natural-Light Documentary Mill Photo */}
                  <div className="aspect-video w-full bg-surface-container-low border-b border-outline-variant relative overflow-hidden">
                    {!imgFailed && mill.imageUrl ? (
                      <img
                        src={mill.imageUrl}
                        alt={`${mill.businessName} neighbourhood stone flour mill`}
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((prev) => ({ ...prev, [mill._id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-surface-container text-on-surface-variant gap-2">
                        <Wheat className="w-10 h-10 text-primary" />
                        <span className="font-display font-bold text-sm">{mill.businessName}</span>
                      </div>
                    )}

                    {/* Live Open / Closed Status Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          mill.isMachineOpen
                            ? 'bg-primary text-on-primary border-primary'
                            : 'bg-tertiary text-on-tertiary border-tertiary'
                        }`}
                      >
                        {mill.isMachineOpen ? 'Open Now' : 'Closed'}
                      </span>
                    </div>

                    {mill.hasReadymadeAtta && (
                      <div className="absolute top-3 right-3">
                        <span className="px-2.5 py-1 rounded-[2px] text-xs font-bold bg-surface-container-lowest text-primary border border-primary/40">
                          Readymade Atta
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Ledger Header Band */}
                  <div className="px-5 py-4 bg-surface-container-low border-b border-outline-variant">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display font-bold text-xl text-on-surface truncate">
                          {mill.businessName}
                        </h2>
                        <p className="text-xs text-on-surface-variant mt-1 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 text-primary" />
                          <span className="truncate">{mill.address}</span>
                          {mill.distanceKm !== undefined && (
                            <>
                              <span>·</span>
                              <span className="font-mono-tabular font-semibold whitespace-nowrap">
                                {mill.distanceKm.toFixed(1)} km
                              </span>
                            </>
                          )}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setExpandedReviewsId(expandedReviewsId === mill._id ? null : mill._id)
                        }
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded border border-outline-variant bg-surface-container-lowest text-xs font-mono-tabular font-bold text-on-surface hover:border-primary cursor-pointer"
                        title="Toggle customer reviews"
                      >
                        <Star className="w-3.5 h-3.5 fill-secondary text-secondary" />
                        <span>{(mill.rating || 4.8).toFixed(1)}</span>
                        <span className="text-on-surface-variant font-normal">({mill.reviewCount || 0})</span>
                      </button>
                    </div>
                  </div>

                  {/* Live Queue + Pisai Rate Ledger Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-3">
                      {/* Live Queue Indicator */}
                      <div className="p-3 rounded border border-outline-variant bg-surface-container-low/70 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-on-surface">
                          <Clock className="w-4 h-4 text-secondary shrink-0" />
                          {mill.isMachineOpen ? (
                            <span className="font-mono-tabular">
                              Now Serving Token <strong className="text-secondary">{formatToken(mill.currentServingToken)}</strong>
                              {' '}• ~{waitMins > 0 ? `${waitMins} mins wait` : 'No wait'}
                            </span>
                          ) : (
                            <span className="text-on-surface-variant">
                              Machine closed · Next morning slot opens 08:00 AM
                            </span>
                          )}
                        </div>
                        <span className="font-mono-tabular text-xs text-on-surface-variant">
                          {mill.maxCapacityKgPerHour} kg/hr
                        </span>
                      </div>

                      {/* Starting Grinding Rates */}
                      <div className="space-y-1.5">
                        <p className="text-sm font-semibold text-on-surface">
                          Pisai from{' '}
                          <span className="font-mono-tabular font-bold text-primary">
                            ₹{startingRate}/kg
                          </span>
                          <span className="text-on-surface-variant font-normal">
                            {' '}· Wheat, Jowar, Makka, Bajra, Multigrain
                          </span>
                        </p>
                        <div className="flex flex-wrap gap-1.5 text-xs font-mono-tabular text-on-surface-variant">
                          <span className="px-2 py-0.5 rounded-[2px] border border-outline-variant bg-surface-container-low">
                            Gehun ₹{mill.grindingRates?.wheat}/kg
                          </span>
                          <span className="px-2 py-0.5 rounded-[2px] border border-outline-variant bg-surface-container-low">
                            Jowar ₹{mill.grindingRates?.jowar}/kg
                          </span>
                          <span className="px-2 py-0.5 rounded-[2px] border border-outline-variant bg-surface-container-low">
                            Makka ₹{mill.grindingRates?.makka}/kg
                          </span>
                          {mill.cleaningChargePerKg > 0 && (
                            <span className="px-2 py-0.5 rounded-[2px] border border-outline-variant bg-surface-container-low">
                              Safai +₹{mill.cleaningChargePerKg}/kg
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Expandable Public Reviews */}
                    {expandedReviewsId === mill._id && (
                      <div className="pt-2 border-t border-outline-variant animate-surface-enter">
                        <ReviewsList supplierId={mill._id} mode="public" />
                      </div>
                    )}

                    {/* Action Footer */}
                    <div className="pt-3 border-t border-outline-variant flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={!mill.isMachineOpen}
                        onClick={() => navigate(`/customer/order?supplierId=${mill._id}&tab=grinding`)}
                        className={`flex-1 py-2.5 px-4 rounded text-sm font-semibold transition-colors duration-state-change whitespace-nowrap ${
                          mill.isMachineOpen
                            ? 'bg-primary text-on-primary hover:bg-primary-container cursor-pointer'
                            : 'bg-surface-container text-on-surface-variant cursor-not-allowed'
                        }`}
                      >
                        {mill.isMachineOpen ? 'Book Grinding Slot' : 'Currently Closed'}
                      </button>

                      {mill.hasReadymadeAtta && mill.isMachineOpen && (
                        <button
                          type="button"
                          onClick={() => navigate(`/customer/order?supplierId=${mill._id}&tab=readymade`)}
                          className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded border border-primary text-primary text-sm font-semibold hover:bg-surface-variant transition-colors duration-state-change whitespace-nowrap cursor-pointer"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>Buy Atta</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>

      <Footer />
      {profileOpen && <CustomerProfileDialog onClose={() => setProfileOpen(false)} />}
    </div>
  );
};

export default MarketplaceHome;
