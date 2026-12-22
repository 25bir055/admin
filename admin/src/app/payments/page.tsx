'use client';
import { useState, useEffect } from 'react';
import { CreditCard, CheckCircle, Clock, AlertTriangle, RefreshCw, FileSpreadsheet } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Order } from '../../lib/types';

export default function PaymentsPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const res = await apiRequest<{ orders: Order[] }>('/orders');
      setOrders(res.orders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const totalCollected = orders
    .filter((o) => o.payment?.status === 'paid')
    .reduce((acc, o) => acc + (o.total || 0), 0);

  const pendingPayments = orders
    .filter((o) => o.payment?.status === 'pending')
    .reduce((acc, o) => acc + (o.total || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Payment Management</h1>
          <p className="text-xs text-gray-500">Razorpay transaction status, signature verifications, UPI/Card/COD collections.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">Verified Collections (Paid)</p>
          <h3 className="font-display font-bold text-2xl text-emerald-700 mt-1">
            ₹{totalCollected.toLocaleString('en-IN')}
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">Verified online & COD payments</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">Pending Payments</p>
          <h3 className="font-display font-bold text-2xl text-amber-600 mt-1">
            ₹{pendingPayments.toLocaleString('en-IN')}
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">Awaiting Razorpay confirmation</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-gray-500 uppercase font-semibold border-b border-gray-100">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Method</th>
                <th className="p-4">Razorpay Payment ID</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-ivory/50">
                  <td className="p-4 font-mono font-bold text-plum">{o.orderNo}</td>
                  <td className="p-4 font-bold text-charcoal">{o.address?.name || 'Guest'}</td>
                  <td className="p-4 uppercase font-semibold text-gray-600">{o.payment?.method}</td>
                  <td className="p-4 font-mono text-gray-500">{o.payment?.razorpayPaymentId || 'N/A'}</td>
                  <td className="p-4 font-bold text-charcoal">₹{o.total}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        o.payment?.status === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {o.payment?.status?.toUpperCase()}
                    </span>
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
