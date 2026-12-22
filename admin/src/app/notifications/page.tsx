'use client';
import { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Check } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Notification } from '../../lib/types';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadNotifications() {
    setLoading(true);
    try {
      const res = await apiRequest<{ notifications: Notification[] }>('/admin/notifications');
      setNotifications(res.notifications || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markAllRead() {
    try {
      await apiRequest('/admin/notifications/mark-all-read', { method: 'POST' });
      loadNotifications();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Admin Notification Centre</h1>
          <p className="text-xs text-gray-500">Real-time alerts for new orders, stock reorders, payments and review approvals.</p>
        </div>
        <button
          onClick={markAllRead}
          className="bg-ivory border text-charcoal text-xs font-bold px-4 py-2 rounded-xl hover:bg-gray-100 flex items-center gap-1.5"
        >
          <Check size={16} /> Mark All as Read
        </button>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n._id}
            className={`p-4 rounded-2xl border transition-all flex items-start gap-4 ${
              !n.isRead ? 'bg-gold/10 border-gold/30' : 'bg-white border-gray-100'
            }`}
          >
            <div className="p-2.5 rounded-full bg-plum text-gold mt-0.5">
              <Bell size={18} />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-sm text-charcoal">{n.title}</h4>
              <p className="text-xs text-gray-600 mt-0.5">{n.message}</p>
              <p className="text-[10px] text-gray-400 mt-2 font-mono">
                {new Date(n.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
