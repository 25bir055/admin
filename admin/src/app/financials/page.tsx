'use client';
import { useState, useEffect } from 'react';
import { DollarSign, Plus, FileSpreadsheet, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Expense } from '../../lib/types';

export default function FinancialsPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalExpense, setTotalExpense] = useState(0);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [category, setCategory] = useState('Packaging');
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState('');

  async function loadData() {
    setLoading(true);
    try {
      const res = await apiRequest<{ expenses: Expense[]; totalExpense: number }>('/admin/expenses');
      setExpenses(res.expenses || []);
      setTotalExpense(res.totalExpense || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/admin/expenses', {
        method: 'POST',
        body: JSON.stringify({ category, amount, description })
      });
      setShowModal(false);
      setAmount(0);
      setDescription('');
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete expense entry?')) return;
    try {
      await apiRequest(`/admin/expenses/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Financials & Expense Accounting</h1>
          <p className="text-xs text-gray-500">Track business expenses, packaging costs, supplier payments and Net Profit calculations.</p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-plum text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-opacity-95 flex items-center gap-2 shadow"
        >
          <Plus size={18} /> Record New Expense
        </button>
      </div>

      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm max-w-sm">
        <p className="text-xs font-semibold text-gray-500 uppercase">Total Recorded Expenses</p>
        <h3 className="font-display font-bold text-2xl text-red-600 mt-1">₹{totalExpense.toLocaleString('en-IN')}</h3>
        <p className="text-[11px] text-gray-400 mt-0.5">Deducted from gross revenue</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b">
          <h3 className="font-bold text-base text-charcoal">Expense Audit Logs</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-gray-500 uppercase font-semibold border-b border-gray-100">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Category</th>
                <th className="p-4">Description</th>
                <th className="p-4">Amount</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {expenses.map((e) => (
                <tr key={e._id} className="hover:bg-ivory/50">
                  <td className="p-4 font-mono text-gray-500">{new Date(e.date).toLocaleDateString('en-IN')}</td>
                  <td className="p-4 font-bold text-charcoal">{e.category}</td>
                  <td className="p-4 text-gray-600">{e.description}</td>
                  <td className="p-4 font-bold text-red-600">₹{e.amount}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => handleDelete(e._id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold text-plum mb-4">Record Business Expense</h2>
            <form onSubmit={handleAddExpense} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1">Expense Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                >
                  <option value="Packaging">Packaging & Material</option>
                  <option value="Delivery">Delivery & Courier Charges</option>
                  <option value="Supplier">Supplier Payment</option>
                  <option value="Payment Gateway">Payment Gateway Fees</option>
                  <option value="Utility">Utilities & Shop Rent</option>
                  <option value="Other">Other Expenses</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">Amount (₹) *</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Description / Notes *</label>
                <input
                  required
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Purchased 500 silk saree gift boxes"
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
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
