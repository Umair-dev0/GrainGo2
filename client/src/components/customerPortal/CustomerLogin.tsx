import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Phone, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext';
import { CustomerHeader, LedgerCard } from '../shared/GrainGoPrimitives';
import Footer from '../layout/Footer';

const CustomerLogin: React.FC = () => {
  const { login, loginDemoCustomer, loading } = useCustomerAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/customer/orders';

  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(phone.trim(), pin.trim());
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Sign in failed');
    }
  };

  const handleDemo = async () => {
    setError('');
    try {
      await loginDemoCustomer();
      navigate(redirectTo, { replace: true });
    } catch (err: any) {
      setError(err.message || 'Demo sign in failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CustomerHeader />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10 flex items-center justify-center">
        <div className="w-full max-w-md animate-surface-enter">
          <LedgerCard
            title="Household Sign In"
            subtitle="Sign in with your phone number & PIN to book grinding slots or track live tokens."
          >
            {error && (
              <div className="mb-4 px-3.5 py-2.5 rounded bg-error-container border border-error/30 text-on-error-container text-xs font-bold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876543210"
                    className="w-full pl-9 pr-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm font-mono-tabular text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">
                  4-Digit PIN
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    placeholder="••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm font-mono-tabular text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
              >
                <span>{loading ? 'Signing In...' : 'Sign In to GrainGo'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-outline-variant space-y-3">
              <button
                type="button"
                disabled={loading}
                onClick={handleDemo}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded border border-primary bg-surface-container-low text-primary text-xs font-bold hover:bg-surface-variant transition-colors duration-state-change cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-secondary" />
                <span>Quick Demo Login (Priya Deshmukh · 9876543210 / 1234)</span>
              </button>

              <p className="text-xs text-center text-on-surface-variant">
                New to GrainGo?{' '}
                <Link to="/customer/register" className="font-bold text-primary hover:underline">
                  Create household account
                </Link>
              </p>
            </div>
          </LedgerCard>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CustomerLogin;
