'use client';
import { useState, useEffect } from 'react';
import { Tag, Plus, Edit2, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Coupon } from '../../lib/types';

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [code, setCode] = useState('');
  const [pct, setPct] = useState(10);
  const [minOrder, setMinOrder] = useState(0);

  async function loadCoupons() {
    setLoading(true);
    try {
      const res = await apiRequest<{ coupons: Coupon[] }>('/coupons');
      setCoupons(res.coupons || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCoupons();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/coupons', {
        method: 'POST',
        body: JSON.stringify({ code, pct, minOrder })
      });
      setShowModal(false);
      setCode('');
      loadCoupons();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete coupon?')) return;
    try {
      await apiRequest(`/coupons/${id}`, { method: 'DELETE' });
      loadCoupons();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Offers & Coupon Management</h1>
          <p className="text-xs text-gray-500">Create promotional discount codes and order threshold rules.</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-plum text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-opacity-95 flex items-center gap-2 shadow"
        >
          <Plus size={18} /> Create New Coupon
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {coupons.map((c) => (
          <div key={c._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-lg font-bold text-plum bg-gold/20 px-3 py-1 rounded-xl">
                  {c.code}
                </span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {c.pct}% OFF
                </span>
              </div>
              <p className="text-xs text-gray-500">Minimum Order Amount: ₹{c.minOrder}</p>
            </div>

            <div className="mt-4 pt-3 border-t flex justify-end">
              <button
                onClick={() => handleDelete(c._id)}
                className="p-2 rounded-lg bg-ivory text-red-600 hover:bg-red-600 hover:text-white"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold text-plum mb-4">Create New Coupon</h2>
            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1">Coupon Code *</label>
                <input
                  required
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. FESTIVE20"
                  className="w-full p-2.5 bg-ivory border rounded-xl uppercase font-mono font-bold"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Discount Percentage (%) *</label>
                <input
                  required
                  type="number"
                  min="1"
                  max="90"
                  value={pct}
                  onChange={(e) => setPct(Number(e.target.value))}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Minimum Order Amount (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={minOrder}
                  onChange={(e) => setMinOrder(Number(e.target.value))}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                />
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border rounded-xl"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-plum text-white font-bold rounded-xl">
                  Create Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
