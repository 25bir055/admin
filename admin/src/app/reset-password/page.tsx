'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, ArrowLeft } from 'lucide-react';
import { apiRequest } from '../../lib/api';

export default function ResetPasswordPage() {
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get('token') || '');
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const res = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password })
      });
      setMessage(res.message);
      setTimeout(() => router.push('/login'), 2000);
    } catch (err: any) {
      setError(err.message || 'Reset failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
        <Link href="/login" className="inline-flex items-center gap-1 text-xs text-plum font-bold mb-6 hover:underline">
          <ArrowLeft size={16} /> Back to Sign In
        </Link>

        <h1 className="font-serif text-2xl font-bold text-plum mb-2">Create New Password</h1>
        <p className="text-xs text-gray-500 mb-6">Enter your new password below.</p>

        {message && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl">
            {message} Redirecting to login...
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-charcoal uppercase tracking-wider mb-2">Reset Token</label>
            <input
              required
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="64-character token"
              className="w-full px-4 py-3 bg-ivory border border-gray-200 rounded-xl text-xs font-mono focus:outline-none text-charcoal"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-charcoal uppercase tracking-wider mb-2">New Password</label>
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-plum hover:bg-opacity-95 text-white font-bold py-3.5 rounded-xl transition-all shadow-md mt-4 disabled:opacity-50"
          >
            {loading ? 'Updating Password...' : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
}
