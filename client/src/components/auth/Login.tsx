import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Login: React.FC = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/owner/dashboard');
    } catch (err: any) {
      setError(err.message || 'Sign in failed');
    }
  };

  const handleDemoOwner = async () => {
    setError('');
    try {
      await login('ganesh@graingo.in', 'mill1234');
      navigate('/owner/dashboard');
    } catch (err: any) {
      setError(err.message || 'Demo sign in failed');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col justify-center px-6 py-12">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-display font-bold text-2xl text-primary">
            GrainGo
          </Link>
          <Link to="/customer" className="text-xs font-semibold text-on-surface-variant hover:text-primary">
            Customer Storefront
          </Link>
        </div>

        <div className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
          <div className="px-6 py-4 bg-surface-container-low border-b border-outline-variant">
            <h1 className="font-display font-bold text-xl text-on-surface">Chakki Owner Sign In</h1>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Manage your live token queue, pisai rates, and packaged atta catalog.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded border border-error bg-error-container text-xs font-semibold text-on-error-container">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="owner-email" className="block text-xs font-bold text-on-surface-variant mb-1.5">
                Email Address
              </label>
              <input
                id="owner-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@chakkimill.in"
                className="w-full px-3.5 py-2.5 rounded border border-outline-variant text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <div>
              <label htmlFor="owner-password" className="block text-xs font-bold text-on-surface-variant mb-1.5">
                Password
              </label>
              <input
                id="owner-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 rounded border border-outline-variant text-sm focus:outline-none focus:border-primary"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded bg-primary text-on-primary text-sm font-semibold hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
            >
              {loading ? 'Signing In...' : 'Sign In to Mill Portal'}
            </button>

            <div className="pt-3 border-t border-outline-variant space-y-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={handleDemoOwner}
                className="w-full py-2.5 rounded border border-primary text-primary text-xs font-bold hover:bg-surface-variant transition-colors duration-state-change cursor-pointer"
              >
                Try Demo Mill Owner (Shree Ganesh Stone Chakki)
              </button>
              <p className="text-xs text-center text-on-surface-variant">
                New flour mill?{' '}
                <Link to="/register" className="font-bold text-primary hover:underline">
                  Register your Chakki
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;