'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import { apiRequest, setAuthToken } from '../../lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [requires2FA, setRequires2FA] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const body: any = { email, password };
      if (otp) body.otp = otp;

      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(body)
      });

      if (res.requires2FA) {
        setRequires2FA(true);
        setLoading(false);
        return;
      }

      if (res.token) {
        setAuthToken(res.token);
        if (typeof window !== 'undefined') {
          localStorage.setItem('shivani_admin_user', JSON.stringify(res.user));
        }
        router.push('/');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-plum text-gold font-bold font-serif text-3xl flex items-center justify-center mx-auto shadow-md mb-4">
            S
          </div>
          <h1 className="font-serif text-2xl font-bold text-plum">SHIVANI SILKS</h1>
          <p className="text-xs text-gold uppercase tracking-widest font-semibold mt-1">Executive Admin Portal</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-charcoal uppercase tracking-wider mb-2">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@shivanisilks.com"
                className="w-full pl-11 pr-4 py-3 bg-ivory border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-plum text-charcoal"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold text-charcoal uppercase tracking-wider">Password</label>
              <Link href="/forgot-password" className="text-xs text-plum font-semibold hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-11 pr-4 py-3 bg-ivory border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-plum text-charcoal"
              />
            </div>
          </div>

          {requires2FA && (
            <div className="p-4 bg-gold/10 border border-gold/30 rounded-2xl animate-fade-in">
              <label className="block text-xs font-bold text-plum uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <ShieldCheck size={16} /> Two-Factor Authentication Code
              </label>
              <input
                required
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="6-digit OTP code"
                className="w-full text-center tracking-widest text-lg font-mono py-2.5 bg-white border border-gold rounded-xl focus:outline-none text-charcoal"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-plum hover:bg-opacity-95 text-white font-bold py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 mt-6 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : requires2FA ? 'Verify 2FA & Login' : 'Sign In to Portal'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
}
