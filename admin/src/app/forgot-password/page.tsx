'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft } from 'lucide-react';
import { apiRequest } from '../../lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email })
      });
      setMessage(res.message);
    } catch (err: any) {
      setMessage(err.message || 'Request failed.');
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

        <h1 className="font-serif text-2xl font-bold text-plum mb-2">Reset Admin Password</h1>
        <p className="text-xs text-gray-500 mb-6">
          Enter your registered admin email address. We will send a secure password reset link.
        </p>

        {message && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl">
            {message}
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-plum hover:bg-opacity-95 text-white font-bold py-3.5 rounded-xl transition-all shadow-md mt-4 disabled:opacity-50"
          >
            {loading ? 'Sending Request...' : 'Send Password Reset Link'}
          </button>
        </form>
      </div>
    </div>
  );
}
