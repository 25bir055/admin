'use client';
import { useState, useEffect } from 'react';
import { Warehouse, AlertTriangle, Plus, RefreshCw, FileSpreadsheet } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Product, Supplier } from '../../lib/types';

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [valuation, setValuation] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [loading, setLoading] = useState(true);

  // Adjust stock modal
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [qty, setQty] = useState(1);
  const [type, setType] = useState('restock');
  const [reason, setReason] = useState('');

  async function loadData() {
    setLoading(true);
    try {
      const res = await apiRequest<any>('/admin/inventory');
      setProducts(res.products || []);
      setLogs(res.logs || []);
      setValuation(res.totalValuation || 0);
      setTotalItems(res.totalItems || 0);

      const supRes = await apiRequest<{ suppliers: Supplier[] }>('/admin/suppliers');
      setSuppliers(supRes.suppliers || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleAdjust(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiRequest('/admin/inventory/adjust', {
        method: 'POST',
        body: JSON.stringify({ productId: selectedProduct, qty, type, reason })
      });
      setShowModal(false);
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Inventory & Stock Control</h1>
          <p className="text-xs text-gray-500">Live stock updates, inventory valuation and supplier management.</p>
        </div>
        <div className="flex gap-3">
          <a
            href="http://localhost:5000/api/v1/admin/reports/excel/inventory"
            className="bg-white border border-gray-200 text-charcoal text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-ivory flex items-center gap-2 shadow-sm"
          >
            <FileSpreadsheet size={16} className="text-emerald-700" /> Stock Report
          </a>
          <button
            onClick={() => setShowModal(true)}
            className="bg-plum text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-opacity-95 flex items-center gap-2 shadow"
          >
            <Plus size={18} /> Adjust Stock
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">Inventory Valuation</p>
          <h3 className="font-display font-bold text-2xl text-plum mt-1">₹{valuation.toLocaleString('en-IN')}</h3>
          <p className="text-[11px] text-gray-400 mt-0.5">Total current stock value</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">Total Inventory Units</p>
          <h3 className="font-display font-bold text-2xl text-charcoal mt-1">{totalItems} sarees</h3>
          <p className="text-[11px] text-gray-400 mt-0.5">Physical items available</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase">Low Stock Items</p>
          <h3 className="font-display font-bold text-2xl text-amber-600 mt-1">
            {products.filter((p) => p.stock < 10).length} items
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">Requires reorder</p>
        </div>
      </div>

      {/* Products Stock Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold text-base text-charcoal">Live Stock Levels</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-gray-500 uppercase font-semibold border-b border-gray-100">
              <tr>
                <th className="p-3">Product Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Unit Price</th>
                <th className="p-3">Current Stock</th>
                <th className="p-3">Total Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-ivory/50">
                  <td className="p-3 font-bold text-charcoal">{p.name}</td>
                  <td className="p-3 text-gray-600">{(p.category as any)?.name || 'Sarees'}</td>
                  <td className="p-3 font-semibold">₹{p.price}</td>
                  <td className="p-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        p.stock < 10 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {p.stock} units
                    </span>
                  </td>
                  <td className="p-3 font-bold text-plum">₹{p.stock * p.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <h2 className="font-serif text-xl font-bold text-plum mb-4">Stock Quantity Adjustment</h2>
            <form onSubmit={handleAdjust} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1">Select Product *</label>
                <select
                  required
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                >
                  <option value="">Choose product...</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} (Current: {p.stock})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">Adjustment Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                >
                  <option value="restock">Restock / Add Stock</option>
                  <option value="damaged">Damaged / Remove Stock</option>
                  <option value="sold">Sold Offline / Adjustment</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">Quantity *</label>
                <input
                  required
                  type="number"
                  min="1"
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Reason / Notes</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Received shipment from weaver"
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
                  Update Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
