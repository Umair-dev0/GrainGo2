import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Store, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { CustomerHeader, LedgerCard } from '../shared/GrainGoPrimitives';
import Footer from '../layout/Footer';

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
      await login(email.trim(), password);
      navigate('/owner/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Sign in failed');
    }
  };

  const handleDemoOwner = async () => {
    setError('');
    try {
      await login('ganesh@graingo.in', 'mill1234');
      navigate('/owner/dashboard', { replace: true });
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <CustomerHeader />
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-10 flex items-center justify-center">
        <div className="w-full max-w-md animate-surface-enter">
          <LedgerCard
            title="Chakki Mill Owner Sign In"
            subtitle="Access your live token queue board, grinding rates, time slots, and readymade atta catalog."
          >
            {error && (
              <div className="mb-4 px-3.5 py-2.5 rounded bg-error-container border border-error/30 text-on-error-container text-xs font-bold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">
                  Mill Owner Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ganesh@graingo.in"
                    className="w-full pl-9 pr-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2.5 rounded border border-outline bg-surface-container-lowest text-sm text-on-surface focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-primary text-on-primary text-sm font-bold hover:bg-primary-container transition-colors duration-state-change disabled:opacity-50 cursor-pointer"
              >
                <Store className="w-4 h-4" />
                <span>{loading ? 'Opening Desk...' : 'Open Mill Operator Desk'}</span>
              </button>
            </form>

            <div className="mt-5 pt-5 border-t border-outline-variant space-y-3">
              <button
                type="button"
                disabled={loading}
                onClick={handleDemoOwner}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded border border-primary bg-surface-container-low text-primary text-xs font-bold hover:bg-surface-variant transition-colors duration-state-change cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-secondary" />
                <span>Demo Mill Login (Shree Ganesh Stone Chakki)</span>
              </button>

              <p className="text-xs text-center text-on-surface-variant">
                Want to list your flour mill on GrainGo?{' '}
                <Link to="/owner/register" className="font-bold text-primary hover:underline">
                  Register your Chakki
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

export default Login;