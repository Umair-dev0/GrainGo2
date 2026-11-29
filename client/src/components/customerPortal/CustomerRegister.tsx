import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useCustomerAuth } from '../../contexts/CustomerAuthContext';
import { CustomerHeader, LedgerCard } from '../shared/GrainGoPrimitives';
import Footer from '../layout/Footer';

const CustomerRegister: React.FC = () => {
  const { register, loading } = useCustomerAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    pin: '',
    address: '',
    customerType: 'home' as 'home' | 'shop' | 'office',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register({
        name: form.name.trim(),
        phone: form.phone.trim(),
        pin: form.pin.trim(),
        address: form.address.trim(),
        customerType: form.customerType,
      });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CustomerHeader />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10 flex items-center justify-center">
        <div className="w-full max-w-md animate-surface-enter">
          <LedgerCard
            title="Create Household Account"
            subtitle="Reserve chakki grinding slots and order fresh stone-milled atta from nearby mills."
          >
            {error && (
              <div className="mb-4 px-3.5 py-2.5 rounded bg-error-container border border-error/30 text-on-error-container text-xs font-bold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Sunita Kulkarni"
                  className="w-full px-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm font-mono-tabular text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Set 4-Digit PIN</label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    maxLength={6}
                    value={form.pin}
                    onChange={(e) => setForm({ ...form, pin: e.target.value })}
                    placeholder="e.g. 1234"
                    className="w-full px-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm font-mono-tabular text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">
                  Pickup &amp; Delivery Address
                </label>
                <textarea
                  required
                  rows={2}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Flat/House no., Society, Landmark"
                  className="w-full px-3 py-2 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">Account Type</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['home', 'shop', 'office'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setForm({ ...form, customerType: type })}
                      className={`py-2 rounded border text-xs font-bold capitalize transition-colors duration-state-change cursor-pointer ${
                        form.customerType === type
                          ? 'bg-primary text-on-primary border-primary'
                          : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-primary'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{loading ? 'Creating Account...' : 'Register Household'}</span>
              </button>
            </form>

            <p className="text-xs text-center text-on-surface-variant mt-5 pt-4 border-t border-outline-variant">
              Already registered?{' '}
              <Link to="/customer/login" className="font-bold text-primary hover:underline">
                Sign in with Phone &amp; PIN
              </Link>
            </p>
          </LedgerCard>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CustomerRegister;
