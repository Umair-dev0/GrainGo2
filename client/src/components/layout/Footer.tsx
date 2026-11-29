import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-low mt-12">
      <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <p className="font-display font-bold text-base text-primary">GrainGo</p>
          <p className="text-xs text-on-surface-variant mt-1">
            Neighbourhood stone flour mills, transparent per-kg pisai ledgers, and fresh chakki atta.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-6 text-xs text-on-surface-variant">
          <Link to="/" className="hover:text-primary transition-colors duration-state-change whitespace-nowrap">
            Nearby Chakkis
          </Link>
          <Link to="/customer/orders" className="hover:text-primary transition-colors duration-state-change whitespace-nowrap">
            Live Token Tracker
          </Link>
          <Link to="/login" className="hover:text-primary transition-colors duration-state-change whitespace-nowrap">
            Mill Owner Portal
          </Link>
          <span>© {new Date().getFullYear()} GrainGo</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
