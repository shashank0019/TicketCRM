import React, { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { Mail, Lock, AlertCircle } from 'lucide-react';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      window.location.hash = '#dashboard';
    } catch (err: any) {
      setError(
        err.response?.data?.error?.message ||
          'Failed to sign in. Please verify your credentials or server connection.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Abstract Design Background Gradients */}
      <div className="absolute w-[500px] h-[500px] rounded-full bg-primary-900/10 blur-[120px] -top-40 -left-40"></div>
      <div className="absolute w-[600px] h-[600px] rounded-full bg-indigo-900/10 blur-[150px] -bottom-40 -right-40"></div>

      <div className="max-w-md w-full relative z-10">
        {/* Brand Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-primary-950/40 mb-3.5">
            Ω
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Ticket Operations</h1>
          <p className="text-slate-400 text-xs mt-1 font-semibold tracking-widest uppercase">
            Internal Operations Portal
          </p>
        </div>

        {/* Card Body */}
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-bold text-white mb-6">Staff Member Authentication</h2>

          {error && (
            <div className="mb-5 p-3.5 bg-red-950/45 border border-red-900/35 rounded-xl flex items-start gap-3 text-red-300 text-xs leading-relaxed animate-shake">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Work Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Secure Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-slate-500" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-primary-600 hover:bg-primary-500 disabled:bg-primary-800 text-white font-bold text-sm rounded-xl transition shadow-lg shadow-primary-950/40 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Access Dashboard</span>
              )}
            </button>
          </form>
        </div>

        {/* Demo Credentials Footer */}
        <div className="mt-8 text-center bg-slate-900/10 border border-slate-900 rounded-xl p-4">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">
            Demo Portal Credentials
          </p>
          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
            <div>
              <span className="font-semibold text-slate-500">Admin:</span> admin@portal.com
            </div>
            <div>
              <span className="font-semibold text-slate-500">Sales:</span> sales@portal.com
            </div>
            <div>
              <span className="font-semibold text-slate-500">Warehouse:</span> warehouse@portal.com
            </div>
            <div>
              <span className="font-semibold text-slate-500">Accounts:</span> accounts@portal.com
            </div>
          </div>
          <p className="text-[9px] text-slate-600 font-medium mt-2">Password for all accounts is: admin123 / sales123 / etc. as listed</p>
        </div>
      </div>
    </div>
  );
};
