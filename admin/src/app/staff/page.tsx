'use client';
import { useState, useEffect } from 'react';
import { ShieldCheck, Plus, UserCheck, Trash2 } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { User } from '../../lib/types';

export default function StaffPage() {
  const [staff, setStaff] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Staff');

  async function loadStaff() {
    setLoading(true);
    try {
      const res = await apiRequest<{ staffMembers: User[] }>('/admin/staff');
      setStaff(res.staffMembers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStaff();
  }, []);

  async function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/admin/staff', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, role })
      });
      setShowModal(false);
      setName('');
      setEmail('');
      setPassword('');
      loadStaff();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remove staff account?')) return;
    try {
      await apiRequest(`/admin/staff/${id}`, { method: 'DELETE' });
      loadStaff();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Staff & Role Management</h1>
          <p className="text-xs text-gray-500">
            Assign RBAC roles: Super Admin, Manager, Staff, Accountant, Inventory Manager.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="bg-plum text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-opacity-95 flex items-center gap-2 shadow"
        >
          <Plus size={18} /> Add New Staff Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {staff.map((s) => (
          <div key={s._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-plum text-gold font-bold font-serif text-lg flex items-center justify-center">
                {s.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-sm text-charcoal">{s.name}</h3>
                <p className="text-[11px] text-gray-400">{s.email}</p>
                <span className="inline-block mt-1 bg-gold/20 text-plum font-bold text-[10px] px-2 py-0.5 rounded">
                  {s.role}
                </span>
              </div>
            </div>

            <button onClick={() => handleDelete(s._id)} className="text-red-600 hover:bg-red-50 p-2 rounded-lg">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold text-plum mb-4">Add Staff Account</h2>
            <form onSubmit={handleAddStaff} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1">Full Name *</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Password *</label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Role *</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full p-2.5 bg-ivory border rounded-xl font-bold text-plum"
                >
                  <option value="Super Admin">Super Admin (Full Access)</option>
                  <option value="Manager">Manager (Products, Orders, Customers)</option>
                  <option value="Staff">Staff (Order Packing & Shipping)</option>
                  <option value="Accountant">Accountant (Payments & Expenses)</option>
                  <option value="Inventory Manager">Inventory Manager (Stock Control)</option>
                </select>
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
                  Create Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
