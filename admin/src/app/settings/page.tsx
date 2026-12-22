'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Settings, ShieldCheck, User as UserIcon, Lock, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { User } from '../../lib/types';

export default function SettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadMe() {
      try {
        const res = await apiRequest<{ user: User }>('/auth/me');
        setUser(res.user);
        setName(res.user.name || '');
        setPhone(res.user.phone || '');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadMe();
  }, []);

  async function handleUpdateProfile(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await apiRequest<{ user: User }>('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone })
      });
      setUser(res.user);
      setMessage('Profile updated successfully.');
    } catch (err: any) {
      alert(err.message);
    }
  }

  if (loading) return <div className="p-8 text-xs font-bold text-plum">Loading settings...</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-serif text-3xl font-bold text-plum">Admin Account Settings</h1>
        <p className="text-xs text-gray-500">Manage administrator profile, credentials and 2FA authentication.</p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs rounded-2xl flex items-center gap-2">
          <CheckCircle2 size={18} /> {message}
        </div>
      )}

      {/* Profile Form */}
      <form onSubmit={handleUpdateProfile} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 text-xs">
        <h3 className="font-bold text-sm text-charcoal uppercase tracking-wider">Profile Information</h3>

        <div>
          <label className="block font-bold mb-1">Email Address</label>
          <input
            disabled
            type="email"
            value={user?.email || ''}
            className="w-full p-2.5 bg-gray-100 border rounded-xl text-gray-500 cursor-not-allowed font-medium"
          />
        </div>

        <div>
          <label className="block font-bold mb-1">Full Name</label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2.5 bg-ivory border rounded-xl"
          />
        </div>

        <div>
          <label className="block font-bold mb-1">Mobile Phone</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full p-2.5 bg-ivory border rounded-xl"
          />
        </div>

        <button type="submit" className="bg-plum text-white font-bold py-2.5 px-6 rounded-xl shadow">
          Update Profile
        </button>
      </form>

      {/* 2FA Security Box */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div>
          <h3 className="font-bold text-sm text-charcoal flex items-center gap-2">
            <ShieldCheck className="text-plum" size={18} /> Two-Factor Authentication (2FA)
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Status: {user?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
          </p>
        </div>

        <Link
          href="/2fa"
          className="bg-gold text-charcoal font-bold text-xs px-5 py-2.5 rounded-xl shadow hover:bg-opacity-90"
        >
          {user?.twoFactorEnabled ? 'Manage 2FA' : 'Enable 2FA'}
        </Link>
      </div>
    </div>
  );
}
