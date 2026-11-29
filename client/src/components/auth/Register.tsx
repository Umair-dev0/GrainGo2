import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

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
      await register(form);
      navigate('/owner/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center px-6 py-12">
      <div className="max-w-lg w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-display font-bold text-2xl text-primary">
            GrainGo
          </Link>
          <Link to="/login" className="text-xs font-semibold text-primary hover:underline">
            Already registered? Sign In
          </Link>
        </div>

        <div className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
          <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant">
            <h1 className="font-display font-bold text-xl text-on-surface">Register Your Chakki Mill</h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              List your stone flour mill on GrainGo to accept token bookings and sell fresh packaged atta.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded border border-error bg-error-container text-xs font-semibold text-on-error-container">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-biz" className="block text-xs font-bold text-on-surface-variant mb-1">
                  Chakki / Mill Name
                </label>
                <input
                  id="reg-biz"
                  required
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  placeholder="Shree Ambika Flour Mill"
                  className="w-full px-3 py-2 rounded border border-outline-variant text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-name" className="block text-xs font-bold text-on-surface-variant mb-1">
                  Owner Name
                </label>
                <input
                  id="reg-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Rajesh Deshpande"
                  className="w-full px-3 py-2 rounded border border-outline-variant text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-email" className="block text-xs font-bold text-on-surface-variant mb-1">
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-outline-variant text-sm"
                />
              </div>
              <div>
                <label htmlFor="reg-phone" className="block text-xs font-bold text-on-surface-variant mb-1">
                  Phone Number
                </label>
                <input
                  id="reg-phone"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-outline-variant text-sm font-mono-tabular"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-addr" className="block text-xs font-bold text-on-surface-variant mb-1">
                Mill Address
              </label>
              <input
                id="reg-addr"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="Shop No, Lane, Locality"
                className="w-full px-3 py-2 rounded border border-outline-variant text-sm"
              />
            </div>

            <div>
              <label htmlFor="reg-pass" className="block text-xs font-bold text-on-surface-variant mb-1">
                Password (min 6 chars)
              </label>
              <input
                id="reg-pass"
                type="password"
                minLength={6}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3 py-2 rounded border border-outline-variant text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
            >
              {loading ? 'Creating Mill Account...' : 'Register Chakki Mill'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
