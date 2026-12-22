'use client';
import { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  Filter,
  Eye,
  FileText,
  Printer,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  X
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Order } from '../../lib/types';

const ORDER_STATUSES = [
  'Processing',
  'Order Placed',
  'Order Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Return Requested',
  'Return Approved',
  'Returned',
  'Refund Initiated',
  'Refunded'
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Status update form
  const [newStatus, setNewStatus] = useState('');
  const [carrier, setCarrier] = useState('Delhivery');
  const [trackingNo, setTrackingNo] = useState('');

  async function loadOrders() {
    setLoading(true);
    try {
      let url = '/orders';
      if (statusFilter) url += `?status=${encodeURIComponent(statusFilter)}`;
      const res = await apiRequest<{ orders: Order[] }>(url);
      setOrders(res.orders || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  function handleSelectOrder(o: Order) {
    setSelectedOrder(o);
    setNewStatus(o.status);
    setCarrier(o.carrier || 'Delhivery');
    setTrackingNo(o.trackingNo || '');
  }

  async function handleUpdateStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedOrder) return;

    try {
      const res = await apiRequest<{ order: Order }>(`/orders/${selectedOrder._id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: newStatus,
          carrier,
          trackingNo
        })
      });

      setSelectedOrder(res.order);
      loadOrders();
      alert('Order status updated successfully');
    } catch (err: any) {
      alert(err.message || 'Failed to update order status');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Amazon-Style Order Desk</h1>
          <p className="text-xs text-gray-500">Track lifecycle stages, print PDF invoices, assign couriers and update customer tracking.</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Filter size={16} className="text-gray-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-ivory border border-gray-200 rounded-xl text-xs font-semibold text-charcoal"
          >
            <option value="">All Order Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <span className="text-xs text-gray-500 font-semibold">{orders.length} orders found</span>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
              <tr>
                <th className="p-4">Order ID</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((o) => (
                <tr key={o._id} className="hover:bg-ivory/50">
                  <td className="p-4 font-mono font-bold text-plum">{o.orderNo}</td>
                  <td className="p-4">
                    <p className="font-bold text-charcoal">{o.address?.name || 'Guest Customer'}</p>
                    <p className="text-[10px] text-gray-400">{o.address?.phone}</p>
                  </td>
                  <td className="p-4 text-gray-600">{o.items?.length || 0} items</td>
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
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-plum/10 text-plum">
                      {o.status}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => handleSelectOrder(o)}
                      className="p-1.5 rounded-lg bg-ivory text-plum hover:bg-plum hover:text-white"
                      title="View Details"
                    >
                      <Eye size={16} />
                    </button>
                    <a
                      href={`http://localhost:5000/api/v1/admin/reports/pdf/invoice/${o._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-ivory text-emerald-700 hover:bg-emerald-700 hover:text-white inline-block"
                      title="Download PDF Invoice"
                    >
                      <FileText size={16} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Order Drawer / Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div className="bg-white w-full max-w-xl h-full p-6 shadow-2xl overflow-y-auto relative">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-ivory text-gray-500"
            >
              <X size={20} />
            </button>

            <h2 className="font-serif text-2xl font-bold text-plum mb-1">
              Order #{selectedOrder.orderNo}
            </h2>
            <p className="text-xs text-gray-400 mb-6">Placed on {new Date(selectedOrder.createdAt).toLocaleString('en-IN')}</p>

            {/* Status Update Form */}
            <form onSubmit={handleUpdateStatus} className="bg-ivory p-4 rounded-2xl border border-gray-200 mb-6 space-y-3 text-xs">
              <h3 className="font-bold text-charcoal uppercase tracking-wider text-[11px]">Update Fulfillment Status</h3>

              <div>
                <label className="block font-bold mb-1">Status Step</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full p-2.5 bg-white border rounded-xl font-bold text-plum"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Courier Carrier</label>
                  <input
                    type="text"
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    placeholder="Delhivery / DTDC"
                    className="w-full p-2 bg-white border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">AWB Tracking Number</label>
                  <input
                    type="text"
                    value={trackingNo}
                    onChange={(e) => setTrackingNo(e.target.value)}
                    placeholder="e.g. DEL12345678"
                    className="w-full p-2 bg-white border rounded-xl"
                  />
                </div>
              </div>

              <button type="submit" className="w-full bg-plum text-white font-bold py-2.5 rounded-xl shadow">
                Save Status & Notify Customer
              </button>
            </form>

            {/* Address */}
            <div className="mb-6 p-4 border rounded-2xl">
              <h4 className="font-bold text-xs uppercase text-gray-500 mb-2">Shipping Address</h4>
              <p className="font-bold text-sm text-charcoal">{selectedOrder.address?.name}</p>
              <p className="text-xs text-gray-600">{selectedOrder.address?.line}, {selectedOrder.address?.city}</p>
              <p className="text-xs text-gray-600">{selectedOrder.address?.state} - {selectedOrder.address?.pin}</p>
              <p className="text-xs font-semibold text-plum mt-1">Phone: {selectedOrder.address?.phone}</p>
            </div>

            {/* Order Items */}
            <div className="mb-6 border rounded-2xl p-4">
              <h4 className="font-bold text-xs uppercase text-gray-500 mb-3">Order Items</h4>
              <div className="space-y-3">
                {selectedOrder.items?.map((item, i) => (
                  <div key={i} className="flex justify-between items-center text-xs border-b pb-2">
                    <div>
                      <p className="font-bold text-charcoal">{item.name}</p>
                      <p className="text-gray-400">Qty: {item.qty} | Size: {item.size || 'Free size'}</p>
                    </div>
                    <p className="font-bold text-plum">₹{item.price * item.qty}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t text-xs space-y-1">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span>₹{selectedOrder.subtotal}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Discount</span>
                    <span>-₹{selectedOrder.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-500">
                  <span>Shipping Fee</span>
                  <span>₹{selectedOrder.shipping}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-plum pt-2 border-t">
                  <span>Total Amount</span>
                  <span>₹{selectedOrder.total}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
