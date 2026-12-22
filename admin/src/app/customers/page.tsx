'use client';
import { useState, useEffect } from 'react';
import { Users, Search, ShieldAlert, CheckCircle, Ban, MessageSquare } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { User } from '../../lib/types';

export default function CustomersPage() {
  const [customers, setCustomers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  async function loadCustomers() {
    setLoading(true);
    try {
      const res = await apiRequest<{ customers: User[] }>('/users');
      setCustomers(res.customers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  async function toggleBlock(c: User) {
    const nextStatus = c.status === 'blocked' ? 'active' : 'blocked';
    if (!confirm(`Are you sure you want to ${nextStatus === 'blocked' ? 'BLOCK' : 'UNBLOCK'} ${c.name}?`)) return;

    try {
      await apiRequest(`/users/${c._id}/block`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      });
      loadCustomers();
    } catch (err: any) {
      alert(err.message);
    }
  }

  const filtered = customers.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.phone?.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Customer Directory</h1>
          <p className="text-xs text-gray-500">View customer purchase history, total value, account status and blocking options.</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email or mobile..."
            className="w-full pl-9 pr-3 py-2 bg-ivory border border-gray-200 rounded-xl text-xs"
          />
        </div>
        <span className="text-xs font-semibold text-gray-500">{filtered.length} customers registered</span>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
              <tr>
                <th className="p-4">Customer Name</th>
                <th className="p-4">Email / Mobile</th>
                <th className="p-4">Total Orders</th>
                <th className="p-4">Total Spent</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((c) => (
                <tr key={c._id} className="hover:bg-ivory/50">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gold/20 text-plum font-bold flex items-center justify-center font-serif">
                        {c.name?.[0]?.toUpperCase() || 'C'}
                      </div>
                      <div>
                        <p className="font-bold text-charcoal">{c.name}</p>
                        <p className="text-[10px] text-gray-400">ID: {c._id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-charcoal">{c.email}</p>
                    <p className="text-[10px] text-gray-400">{c.phone || 'No mobile'}</p>
                  </td>
                  <td className="p-4 font-bold text-charcoal">{c.totalOrders || 0} orders</td>
                  <td className="p-4 font-bold text-plum">₹{c.totalSpent || 0}</td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        c.status === 'blocked' ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {c.status === 'blocked' ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => toggleBlock(c)}
                      className={`px-3 py-1.5 rounded-xl font-bold text-[11px] ${
                        c.status === 'blocked'
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-red-100 text-red-800 hover:bg-red-200'
                      }`}
                    >
                      {c.status === 'blocked' ? 'Unblock' : 'Block Account'}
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
