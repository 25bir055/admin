'use client';
import { useState, useEffect } from 'react';
import { RotateCcw, CheckCircle, XCircle, Clock } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { ReturnRequest } from '../../lib/types';

export default function ReturnsPage() {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadReturns() {
    setLoading(true);
    try {
      const res = await apiRequest<{ returns: ReturnRequest[] }>('/admin/returns');
      setReturns(res.returns || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReturns();
  }, []);

  async function updateReturnStatus(id: string, status: string) {
    try {
      await apiRequest(`/admin/returns/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      loadReturns();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Returns & Refunds Moderation</h1>
          <p className="text-xs text-gray-500">Approve or reject customer return requests, inspect returned sarees and authorize refunds.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer Name</th>
                <th className="p-4">Return Reason</th>
                <th className="p-4">Status</th>
                <th className="p-4">Refund Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {returns.map((r) => (
                <tr key={r._id} className="hover:bg-ivory/50">
                  <td className="p-4 font-mono font-bold text-plum">{r.orderNo}</td>
                  <td className="p-4 font-bold text-charcoal">{r.userName}</td>
                  <td className="p-4 text-gray-600 max-w-xs truncate">{r.reason}</td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-plum/10 text-plum">
                      {r.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                      {r.refundStatus}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    {r.status === 'Pending' && (
                      <>
                        <button
                          onClick={() => updateReturnStatus(r._id, 'Approved')}
                          className="px-3 py-1.5 bg-emerald-700 text-white rounded-xl font-bold"
                        >
                          Approve Return
                        </button>
                        <button
                          onClick={() => updateReturnStatus(r._id, 'Rejected')}
                          className="px-3 py-1.5 bg-red-600 text-white rounded-xl font-bold"
                        >
                          Reject
                        </button>
                      </>
                    )}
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
