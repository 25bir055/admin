'use client';
import { useState, useEffect } from 'react';
import { ShieldCheck, QrCode, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';

export default function TwoFactorSetupPage() {
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [secret, setSecret] = useState('');
  const [otp, setOtp] = useState('');
  const [status, setStatus] = useState<'idle' | 'setup' | 'verified'>('idle');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function initiateSetup() {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest<{ secret: string; qrCodeUrl: string }>('/auth/2fa/setup', {
        method: 'POST'
      });
      setSecret(res.secret);
      setQrCodeUrl(res.qrCodeUrl);
      setStatus('setup');
    } catch (err: any) {
      setError(err.message || 'Failed to initialize 2FA');
    } finally {
      setLoading(false);
    }
  }

  async function verifySetup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/auth/2fa/verify', {
        method: 'POST',
        body: JSON.stringify({ otp })
      });
      setStatus('verified');
      setMessage(res.message);
    } catch (err: any) {
      setError(err.message || 'Invalid code. Try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto py-8">
      <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm text-center">
        <div className="w-16 h-16 bg-gold/20 text-plum rounded-full flex items-center justify-center mx-auto mb-4">
          <ShieldCheck size={32} />
        </div>
        <h1 className="font-serif text-2xl font-bold text-plum mb-2">Two-Factor Security (2FA)</h1>
        <p className="text-xs text-gray-500 mb-6">
          Protect your admin portal with Google Authenticator or Microsoft Authenticator.
        </p>

        {error && <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl mb-4">{error}</div>}
        {message && <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl mb-4">{message}</div>}

        {status === 'idle' && (
          <button
            onClick={initiateSetup}
            disabled={loading}
            className="bg-plum text-white font-bold px-6 py-3 rounded-xl shadow hover:bg-opacity-95 transition-all text-xs uppercase tracking-wider"
          >
            {loading ? 'Initializing...' : 'Setup Two-Factor Authentication'}
          </button>
        )}

        {status === 'setup' && (
          <div className="space-y-6">
            <div className="p-4 bg-ivory rounded-2xl border border-gray-200 flex flex-col items-center">
              {qrCodeUrl ? (
                <img src={qrCodeUrl} alt="2FA QR Code" className="w-48 h-48 border rounded-lg shadow-sm" />
              ) : (
                <QrCode size={100} className="text-gray-400 animate-pulse" />
              )}
              <p className="text-xs font-mono font-bold text-plum mt-3">Secret: {secret}</p>
            </div>

            <form onSubmit={verifySetup} className="space-y-4">
              <input
                required
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full text-center text-xl font-mono tracking-widest p-3 border border-plum rounded-xl focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-plum text-white font-bold py-3 rounded-xl shadow"
              >
                {loading ? 'Verifying...' : 'Verify & Activate 2FA'}
              </button>
            </form>
          </div>
        )}

        {status === 'verified' && (
          <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl">
            <CheckCircle2 size={40} className="text-emerald-600 mx-auto mb-2" />
            <p className="text-sm font-bold text-emerald-900">2FA Activated Successfully</p>
            <p className="text-xs text-emerald-700 mt-1">Your account is now protected with 2FA TOTP security.</p>
          </div>
        )}
      </div>
    </div>
  );
}
