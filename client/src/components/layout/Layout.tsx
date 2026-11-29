import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ListOrdered,
  Sliders,
  Users,
  IndianRupee,
  MessageSquare,
  LogOut,
  Menu,
  X,
  Wheat,
  Store,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { formatToken } from '../../utils/api';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { label: 'Live Queue Board', path: '/owner/dashboard', icon: LayoutDashboard },
  { label: 'Grinding & Orders', path: '/owner/orders', icon: ListOrdered },
  { label: 'Rates & Atta Catalog', path: '/owner/settings', icon: Sliders },
  { label: 'Customers', path: '/owner/customers', icon: Users },
  { label: 'Payments Ledger', path: '/owner/payments', icon: IndianRupee },
  { label: 'Mill Reviews', path: '/owner/reviews', icon: MessageSquare },
];

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { supplier, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/owner/login');
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col">
      {/* Top Operator Bar */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low transition-colors duration-state-change"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link to="/owner/dashboard" className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                <Wheat className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <span className="font-display font-bold text-base text-primary block leading-none">
                  GrainGo Chakki
                </span>
                <span className="text-xs text-on-surface-variant truncate block mt-0.5">
                  {supplier?.businessName || 'Mill Operator Desk'}
                </span>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border border-outline-variant bg-surface-container-low">
              <span
                className={`w-2 h-2 rounded-full ${
                  supplier?.isMachineOpen !== false ? 'bg-primary' : 'bg-error'
                }`}
              />
              <span className="text-xs font-bold text-on-surface">
                {supplier?.isMachineOpen !== false ? 'Machine Open' : 'Closed'}
              </span>
              <span className="text-outline-variant">·</span>
              <span className="text-xs font-mono-tabular font-bold text-secondary">
                Serving {formatToken(supplier?.currentServingToken)}
              </span>
            </div>

            <Link
              to="/"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold border border-outline-variant text-on-surface hover:border-primary hover:text-primary transition-colors duration-state-change"
            >
              <Store className="w-3.5 h-3.5" />
              Marketplace
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold border border-outline-variant text-on-surface-variant hover:border-error hover:text-error transition-colors duration-state-change cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Shell with Side Rail */}
      <div className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0">
          <nav className="sticky top-22 bg-surface-container-lowest border border-outline rounded overflow-hidden">
            <div className="px-4 py-3 bg-surface-container-low border-b border-outline-variant">
              <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant">
                Operator Ledger
              </p>
              <p className="text-sm font-bold text-on-surface truncate mt-0.5">
                {supplier?.name}
              </p>
            </div>
            <ul className="divide-y divide-outline-variant/60">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  location.pathname === item.path ||
                  (item.path === '/owner/dashboard' && location.pathname === '/owner');
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={`flex items-center gap-2.5 px-4 py-3 text-sm font-bold transition-colors duration-state-change ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface hover:bg-surface-container-low hover:text-primary'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <nav className="lg:hidden bg-surface-container-lowest border border-outline rounded overflow-hidden mb-2 animate-surface-enter">
            <ul className="divide-y divide-outline-variant/60">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  location.pathname === item.path ||
                  (item.path === '/owner/dashboard' && location.pathname === '/owner');
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-2.5 px-4 py-3 text-sm font-bold ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface hover:bg-surface-container-low'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-3 text-sm font-bold text-primary hover:bg-surface-container-low"
                >
                  <Store className="w-4 h-4 shrink-0" />
                  <span>View Customer Marketplace</span>
                </Link>
              </li>
            </ul>
          </nav>
        )}

        {/* Active Screen */}
        <main className="flex-1 min-w-0 animate-surface-enter">{children}</main>
      </div>
    </div>
  );
};

export default Layout;