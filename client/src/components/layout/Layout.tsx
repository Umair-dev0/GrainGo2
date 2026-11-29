import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ListOrdered,
  SlidersHorizontal,
  Users,
  IndianRupee,
  Star,
  LogOut,
  Menu,
  X,
  Store,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { label: 'Dashboard', path: '/owner/dashboard', icon: LayoutDashboard },
  { label: 'Grinding Queue & Orders', path: '/owner/orders', icon: ListOrdered },
  { label: 'Mill Settings & Atta', path: '/owner/settings', icon: SlidersHorizontal },
  { label: 'Customers', path: '/owner/customers', icon: Users },
  { label: 'Payments Ledger', path: '/owner/payments', icon: IndianRupee },
  { label: 'Customer Reviews', path: '/owner/reviews', icon: Star },
];

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { supplier, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeNav = navItems.find((n) => location.pathname.startsWith(n.path));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="h-full flex flex-col bg-surface-container-lowest border-r border-outline-variant">
      <div className="h-16 px-5 border-b border-outline-variant flex items-center justify-between">
        <Link to="/owner/dashboard" className="font-display font-bold text-xl text-primary whitespace-nowrap">
          GrainGo
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 text-on-surface-variant hover:text-primary cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-4 border-b border-outline-variant bg-surface-container-low">
        <p className="font-display font-bold text-sm text-on-surface truncate">
          {supplier?.businessName || 'Chakki Mill'}
        </p>
        <p className="text-xs text-on-surface-variant truncate mt-0.5">
          {supplier?.name}
        </p>
      </div>

      <nav aria-label="Mill Owner Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const selected = location.pathname.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded text-sm font-semibold transition-colors duration-state-change whitespace-nowrap ${
                selected
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface-container-low hover:text-primary'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-outline-variant space-y-1.5">
        <Link
          to="/customer"
          className="flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold text-on-surface-variant hover:bg-surface-container-low hover:text-primary transition-colors duration-state-change"
        >
          <Store className="w-4 h-4 shrink-0" />
          <span>View Customer Storefront</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-xs font-semibold text-error hover:bg-error-container/50 transition-colors duration-state-change cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-on-surface flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 max-w-[80vw] h-full">{sidebarContent}</div>
          <button
            type="button"
            aria-label="Dismiss sidebar"
            onClick={() => setSidebarOpen(false)}
            className="flex-1 bg-on-surface/40 cursor-pointer"
          />
        </div>
      )}

      {/* Workspace Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-surface-container-lowest border-b border-outline-variant px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded border border-outline-variant text-on-surface cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-sm truncate">
              <span className="text-on-surface-variant hidden sm:inline">Mill Portal</span>
              <span className="text-outline-variant hidden sm:inline">/</span>
              <span className="font-display font-bold text-on-surface truncate">
                {activeNav?.label || 'Dashboard'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/owner/orders"
              className="px-3.5 py-2 rounded text-xs font-semibold bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change whitespace-nowrap"
            >
              Open Live Queue
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-[1200px] w-full mx-auto animate-surface-enter">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;