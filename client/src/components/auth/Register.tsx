import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { CustomerHeader, LedgerCard } from '../shared/GrainGoPrimitives';
import Footer from '../layout/Footer';

const Register: React.FC = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    businessName: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await register({
        businessName: form.businessName.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        password: form.password,
      });
      navigate('/owner/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CustomerHeader />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10 flex items-center justify-center">
        <div className="w-full max-w-lg animate-surface-enter">
          <LedgerCard
            title="Register Your Chakki Mill"
            subtitle="Accept online grain grinding token bookings and sell fresh packaged atta directly to your neighbourhood."
          >
            {error && (
              <div className="mb-4 px-3.5 py-2.5 rounded bg-error-container border border-error/30 text-on-error-container text-xs font-bold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">
                    Chakki Business Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="e.g. Shree Datta Flour Mill"
                    className="w-full px-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">
                    Owner Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Prakash Joshi"
                    className="w-full px-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="mill@example.com"
                    className="w-full px-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="10-digit phone"
                    className="w-full px-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm font-mono-tabular text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">
                  Mill Shop Address
                </label>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Shop number, street, locality"
                  className="w-full px-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
              >
                <Store className="w-4 h-4" />
                <span>{loading ? 'Registering Mill...' : 'Register Chakki on GrainGo'}</span>
              </button>
            </form>

            <p className="text-xs text-center text-on-surface-variant mt-5 pt-4 border-t border-outline-variant">
              Already have a mill account?{' '}
              <Link to="/owner/login" className="font-bold text-primary hover:underline">
                Sign in to Operator Desk
              </Link>
            </p>
          </LedgerCard>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Register;
