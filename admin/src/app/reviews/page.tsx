'use client';
import { useState, useEffect } from 'react';
import { MessageSquareText, CheckCircle, Trash2, Star } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Review } from '../../lib/types';

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadReviews() {
    setLoading(true);
    try {
      const res = await apiRequest<{ reviews: Review[] }>('/reviews');
      setReviews(res.reviews || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, []);

  async function handleApprove(id: string) {
    try {
      await apiRequest(`/reviews/${id}/approve`, { method: 'PATCH' });
      loadReviews();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete review?')) return;
    try {
      await apiRequest(`/reviews/${id}`, { method: 'DELETE' });
      loadReviews();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Reviews & Ratings Moderation</h1>
          <p className="text-xs text-gray-500">Approve or reject customer product ratings and reviews with verified purchase badges.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
              <tr>
                <th className="p-4">Customer</th>
                <th className="p-4">Product</th>
                <th className="p-4">Rating</th>
                <th className="p-4">Review Text</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {reviews.map((r) => (
                <tr key={r._id} className="hover:bg-ivory/50">
                  <td className="p-4 font-bold text-charcoal">{(r.user as any)?.name || 'Verified Buyer'}</td>
                  <td className="p-4 font-semibold text-plum">{(r.product as any)?.name || 'Saree'}</td>
                  <td className="p-4 flex items-center gap-1 font-bold text-amber-500">
                    <Star size={14} fill="currentColor" /> {r.rating} / 5
                  </td>
                  <td className="p-4 text-gray-600 max-w-xs">{r.text}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        r.approved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {r.approved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {!r.approved && (
                      <button
                        onClick={() => handleApprove(r._id)}
                        className="p-1.5 bg-emerald-700 text-white rounded-lg font-bold"
                        title="Approve Review"
                      >
                        <CheckCircle size={16} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(r._id)}
                      className="p-1.5 bg-red-600 text-white rounded-lg font-bold"
                      title="Delete Review"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
