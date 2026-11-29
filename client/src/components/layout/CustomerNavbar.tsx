import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext';

interface CustomerNavbarProps {
  onOpenProfile?: () => void;
}

const CustomerNavbar: React.FC<CustomerNavbarProps> = ({ onOpenProfile }) => {
  const { customer, isAuthenticated, logout } = useCustomerAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' || location.pathname === '/customer' : location.pathname.startsWith(path);

  const handleSignOut = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-surface-container-lowest border-b border-outline-variant">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single wordmark */}
        <Link
          to="/"
          className="font-display font-bold text-xl tracking-tight text-primary whitespace-nowrap shrink-0"
        >
          GrainGo
        </Link>

        {/* Zone 2: Clean single-line text nav links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-sm font-semibold text-on-surface-variant">
          <Link
            to="/customer"
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-state-change ${
              isActive('/')
                ? 'text-primary border-primary'
                : 'border-transparent hover:text-primary'
            }`}
          >
            Nearby Chakkis
          </Link>
          <Link
            to="/customer/orders"
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-state-change ${
              isActive('/customer/orders')
                ? 'text-primary border-primary'
                : 'border-transparent hover:text-primary'
            }`}
          >
            My Orders
          </Link>
          {isAuthenticated && onOpenProfile ? (
            <button
              type="button"
              onClick={onOpenProfile}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-primary transition-colors duration-state-change cursor-pointer"
            >
              {customer?.name?.split(' ')[0] || 'Account'}
            </button>
          ) : (
            <Link
              to="/customer/login"
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-state-change ${
                isActive('/customer/login')
                  ? 'text-primary border-primary'
                  : 'border-transparent hover:text-primary'
              }`}
            >
              Customer Login
            </Link>
          )}
          <Link
            to="/login"
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors duration-state-change ${
              isActive('/login')
                ? 'text-primary border-primary'
                : 'border-transparent hover:text-primary'
            }`}
          >
            Mill Portal
          </Link>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="hidden md:flex items-center shrink-0">
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2 text-sm font-semibold rounded border border-outline text-on-surface hover:bg-surface-container-low transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          ) : (
            <Link
              to="/customer/order"
              className="px-4 py-2 text-sm font-semibold rounded bg-primary text-on-primary hover:bg-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              Book Grinding Slot
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded border border-outline-variant text-on-surface hover:bg-surface-container-low cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-outline-variant bg-surface-container-lowest px-6 py-4 flex flex-col gap-3">
          <Link
            to="/customer"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-semibold text-on-surface py-1.5"
          >
            Nearby Chakkis
          </Link>
          <Link
            to="/customer/orders"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-semibold text-on-surface py-1.5"
          >
            My Orders &amp; Tokens
          </Link>
          <Link
            to="/login"
            onClick={() => setMobileMenuOpen(false)}
            className="text-sm font-semibold text-on-surface py-1.5"
          >
            Mill Owner Portal
          </Link>
          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="mt-1 w-full py-2.5 text-sm font-semibold rounded border border-outline text-on-surface"
            >
              Sign Out ({customer?.name})
            </button>
          ) : (
            <Link
              to="/customer/login"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1 w-full text-center py-2.5 text-sm font-semibold rounded bg-primary text-on-primary"
            >
              Customer Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default CustomerNavbar;
