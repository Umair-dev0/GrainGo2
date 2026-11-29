import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, ShoppingBag, Star } from 'lucide-react';
import { publicApi, formatToken } from '../utils/api';
import CustomerNavbar from './layout/CustomerNavbar';
import Footer from './layout/Footer';
import type { ChakkiSupplier } from '../types/graingo';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [chakkis, setChakkis] = useState<ChakkiSupplier[]>([]);

  useEffect(() => {
    publicApi.get('/customer-auth/suppliers').then((res) => setChakkis(res.data || []));
  }, []);

  const openMills = chakkis.filter((c) => c.isMachineOpen);
  const featuredMill = openMills[0] || chakkis[0];
  const minRate = chakkis.reduce(
    (min, m) => Math.min(min, m.startingRatePerKg ?? m.grindingRates?.wheat ?? 5),
    99
  );

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      <CustomerNavbar />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-8 sm:py-12 space-y-12">
        {/* Hero Split Section (2-column items-stretch with real documentary Chakki photography) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-6 rounded border border-outline bg-surface-container-lowest p-7 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-bold text-primary">
                Neighbourhood Chakki Atta &amp; Grain Grinding Ledger
              </p>
              <h1 className="font-display font-bold text-3xl sm:text-[40px] sm:leading-[48px] tracking-[-0.5px] text-on-surface text-balance">
                Skip the Chakki queue. Mill your own grain or order fresh stone-ground atta.
              </h1>
              <p className="text-base text-on-surface-variant leading-relaxed">
                Check live token boards at trusted neighbourhood flour mills, reserve your grinding slot with exact texture and Safai preferences, or subscribe to monthly fresh atta sacks.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/customer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors duration-state-change whitespace-nowrap"
                >
                  <span>Explore Nearby Chakkis</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="px-5 py-3 rounded border border-outline text-sm font-semibold text-on-surface hover:bg-surface-container-low transition-colors duration-state-change whitespace-nowrap"
                >
                  Mill Owner Portal
                </Link>
              </div>
              <p className="text-xs text-on-surface-variant">
                Supports Gehun (Wheat), Jowar, Makka, Bajra &amp; Multigrain · Transparent per-kg ledger billing
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 rounded border border-outline bg-surface-container-lowest overflow-hidden flex flex-col">
            <div className="flex-1 min-h-[260px] bg-surface-container-low relative">
              <img
                src="/src/assets/images/chakki_ganesh_mill_1795964179708.jpg"
                alt="Traditional sunlit stone flour mill grinding fresh whole wheat grain"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            {featuredMill && (
              <div className="px-5 py-3.5 bg-surface-container-low border-t border-outline-variant flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-display font-bold text-sm text-on-surface">
                  {featuredMill.businessName}
                </span>
                <span className="font-mono-tabular font-bold text-secondary">
                  Now Serving Token {formatToken(featuredMill.currentServingToken)} · Pisai from ₹{featuredMill.startingRatePerKg || 6}/kg
                </span>
              </div>
            )}
          </div>
        </section>

        {/* Full-Width 4-Column Neighbourhood Ledger Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
            <p className="text-xs font-bold text-on-surface-variant">Open Chakkis Nearby</p>
            <p className="font-mono-tabular text-2xl font-bold text-primary mt-1">
              {openMills.length} / {chakkis.length || 4}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">Live machine status updated</p>
          </div>
          <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
            <p className="text-xs font-bold text-on-surface-variant">Grinding Starts At</p>
            <p className="font-mono-tabular text-2xl font-bold text-on-surface mt-1">
              ₹{minRate === 99 ? 5 : minRate}/kg
            </p>
            <p className="text-xs text-on-surface-variant mt-1">Wheat, Jowar, Makka, Bajra</p>
          </div>
          <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
            <p className="text-xs font-bold text-on-surface-variant">Grain Textures</p>
            <p className="font-display font-bold text-lg text-on-surface mt-1.5">
              Baarik · Medium · Mota
            </p>
            <p className="text-xs text-on-surface-variant mt-1">Optional Safai / Chhanai cleaning</p>
          </div>
          <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
            <p className="text-xs font-bold text-on-surface-variant">Readymade Fresh Atta</p>
            <p className="font-mono-tabular text-2xl font-bold text-secondary mt-1">
              5 · 10 · 25 kg
            </p>
            <p className="text-xs text-on-surface-variant mt-1">One-click monthly auto-delivery</p>
          </div>
        </section>

        {/* Featured Nearby Chakki Mills Grid */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-4">
            <div>
              <h2 className="font-display font-bold text-2xl text-on-surface">
                Live Neighbourhood Flour Mills
              </h2>
              <p className="text-sm text-on-surface-variant mt-1">
                Book your daily grinding token or shop readymade stone-ground atta directly from mill owners.
              </p>
            </div>
            <Link
              to="/customer"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
            >
              <span>View All Chakkis &amp; Filters</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {chakkis.slice(0, 3).map((mill) => (
              <article
                key={mill._id}
                className="rounded border border-outline bg-surface-container-lowest overflow-hidden flex flex-col transition-[transform,border-color] duration-card-hover hover:-translate-y-0.5 hover:border-primary"
              >
                <div className="aspect-video w-full bg-surface-container-low border-b border-outline-variant relative">
                  <img
                    src={mill.imageUrl || '/src/assets/images/chakki_ganesh_mill_1795964179708.jpg'}
                    alt={`${mill.businessName} flour mill`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      mill.isMachineOpen
                        ? 'bg-primary text-on-primary'
                        : 'bg-tertiary text-on-tertiary'
                    }`}
                  >
                    {mill.isMachineOpen ? 'Open' : 'Closed'}
                  </span>
                  {mill.hasReadymadeAtta && (
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-[2px] text-[11px] font-bold bg-surface-container-lowest text-primary border border-primary/40">
                      Readymade Atta
                    </span>
                  )}
                </div>

                <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold text-lg text-on-surface leading-snug">
                      {mill.businessName}
                    </h3>
                    <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-bold text-secondary shrink-0">
                      <Star className="w-3.5 h-3.5 fill-secondary text-secondary" />
                      {(mill.rating || 4.8).toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant mt-1 flex items-center gap-1 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-primary" />
                    <span className="truncate">{mill.address}</span>
                    {mill.distanceKm !== undefined && (
                      <span className="font-mono-tabular font-semibold">· {mill.distanceKm.toFixed(1)} km</span>
                    )}
                  </p>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2 text-xs">
                    <p className="font-mono-tabular text-on-surface flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span>
                        Now Serving Token <strong className="text-secondary">{formatToken(mill.currentServingToken)}</strong> • ~{mill.estimatedWaitMinutes || 15} mins wait
                      </span>
                    </p>
                    <p className="text-on-surface-variant">
                      Pisai from{' '}
                      <strong className="font-mono-tabular text-primary">
                        ₹{mill.startingRatePerKg || mill.grindingRates?.wheat || 5}/kg
                      </strong>{' '}
                      · Wheat, Jowar, Makka
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-outline-variant">
                    <button
                      type="button"
                      onClick={() => navigate(`/customer/order?supplierId=${mill._id}&tab=grinding`)}
                      className="flex-1 py-2 px-3 rounded bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                    >
                      Book Grinding Slot
                    </button>
                    {mill.hasReadymadeAtta && (
                      <button
                        type="button"
                        onClick={() => navigate(`/customer/order?supplierId=${mill._id}&tab=readymade`)}
                        className="inline-flex items-center gap-1 py-2 px-3 rounded border border-primary text-primary text-xs font-semibold hover:bg-surface-variant transition-colors duration-state-change cursor-pointer whitespace-nowrap"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Shop Atta</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default LandingPage;