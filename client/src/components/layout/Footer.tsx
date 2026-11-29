import React from 'react';
import { Link } from 'react-router-dom';
import { Wheat } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-low mt-12">
      <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center">
            <Wheat className="w-4 h-4" />
          </div>
          <div>
            <p className="font-display font-bold text-sm text-on-surface leading-tight">
              GrainGo
            </p>
            <p className="text-xs text-on-surface-variant">
              Neighbourhood Chakki &amp; Fresh Stone-Milled Atta Ledger
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-on-surface-variant">
          <Link to="/" className="hover:text-primary transition-colors duration-state-change">
            Nearby Chakkis
          </Link>
          <Link to="/customer/orders" className="hover:text-primary transition-colors duration-state-change">
            Track My Token
          </Link>
          <Link to="/owner/login" className="hover:text-primary transition-colors duration-state-change">
            Chakki Owner Portal
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
