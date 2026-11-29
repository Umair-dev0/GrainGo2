import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Wheat, Ticket, LogIn, LogOut, Store, User } from 'lucide-react';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext';
import { ORDER_STATUS_META, formatToken } from '../../utils/api';
import type { OrderStatus } from '../../types/graingo';

export const CustomerHeader: React.FC = () => {
  const { customer, isAuthenticated, logout } = useCustomerAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center">
            <Wheat className="w-4 h-4" />
          </div>
          <div>
            <span className="font-display font-bold text-lg text-primary leading-none block">
              GrainGo
            </span>
            <span className="text-[11px] font-semibold text-on-surface-variant leading-none block mt-0.5">
              Neighbourhood Chakki Ledger
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded text-xs sm:text-sm font-bold transition-colors duration-state-change ${
              location.pathname === '/' || location.pathname === '/customer'
                ? 'bg-surface-variant text-primary'
                : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
            }`}
          >
            Nearby Chakkis
          </Link>

          <Link
            to="/customer/orders"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs sm:text-sm font-bold transition-colors duration-state-change ${
              location.pathname.startsWith('/customer/orders')
                ? 'bg-surface-variant text-primary'
                : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-low'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>My Tokens</span>
          </Link>

          <Link
            to="/owner/login"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold border border-outline-variant text-on-surface hover:border-primary hover:text-primary transition-colors duration-state-change"
          >
            <Store className="w-3.5 h-3.5" />
            Chakki Owner
          </Link>

          {isAuthenticated && customer ? (
            <div className="flex items-center gap-2 pl-2 border-l border-outline-variant">
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-on-surface">
                <User className="w-3.5 h-3.5 text-primary" />
                {customer.name.split(' ')[0]}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-xs font-bold border border-outline-variant text-on-surface-variant hover:border-error hover:text-error transition-colors duration-state-change cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <Link
              to="/customer/login"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs sm:text-sm font-bold bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export const StatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const meta = ORDER_STATUS_META[status] || {
    label: status,
    toneClass: 'bg-surface-container text-on-surface border-outline-variant',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.toneClass}`}
    >
      {meta.label}
    </span>
  );
};

export const MachineStatusPill: React.FC<{
  isOpen: boolean;
  currentServingToken?: number;
}> = ({ isOpen, currentServingToken }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
      isOpen
        ? 'bg-surface-variant text-primary border-primary/25'
        : 'bg-error-container text-on-error-container border-error/25'
    }`}
  >
    <span
      className={`w-2 h-2 rounded-full ${isOpen ? 'bg-primary' : 'bg-error'}`}
    />
    <span>{isOpen ? 'Open Now' : 'Closed'}</span>
    {isOpen && typeof currentServingToken === 'number' && (
      <>
        <span className="opacity-40">·</span>
        <span className="font-mono-tabular text-secondary">
          Token {formatToken(currentServingToken)}
        </span>
      </>
    )}
  </span>
);

export const LedgerCard: React.FC<{
  title?: string;
  subtitle?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, rightSlot, children, className = '' }) => (
  <section
    className={`bg-surface-container-lowest border border-outline rounded overflow-hidden ${className}`}
  >
    {(title || rightSlot) && (
      <div className="px-5 py-3.5 bg-surface-container-low border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
        <div>
          {title && (
            <h2 className="font-display font-bold text-base text-on-surface leading-snug">
              {title}
            </h2>
          )}
          {subtitle && (
            <p className="text-xs text-on-surface-variant mt-0.5">{subtitle}</p>
          )}
        </div>
        {rightSlot && <div>{rightSlot}</div>}
      </div>
    )}
    <div className="p-5">{children}</div>
  </section>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="bg-surface-container-lowest border border-outline-variant rounded p-10 text-center flex flex-col items-center">
    <div className="w-12 h-12 rounded bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant mb-3">
      {icon}
    </div>
    <h3 className="font-display font-bold text-lg text-on-surface">{title}</h3>
    <p className="text-sm text-on-surface-variant mt-1 max-w-md">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
