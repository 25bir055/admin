'use client';
import { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Copy,
  RefreshCw,
  FileSpreadsheet,
  Eye,
  CheckCircle,
  XCircle,
  X
} from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Product, Category } from '../../lib/types';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [flagFilter, setFlagFilter] = useState('');
  const [includeInactive, setIncludeInactive] = useState(false);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<any>({
    name: '',
    sku: '',
    category: '',
    subcategory: '',
    description: '',
    materialFabric: '',
    price: 0,
    mrp: 0,
    costPrice: 0,
    stock: 0,
    weight: '',
    sareeLength: '',
    blouseIncluded: true,
    washCare: '',
    sizes: [],
    colours: [],
    images: [],
    videoUrl: '',
    isNewArrival: false,
    isBestSeller: false,
    isFeatured: false,
    active: true
  });

  const [imageInput, setImageInput] = useState('');
  const [colourName, setColourName] = useState('');
  const [colourHex, setColourHex] = useState('#54283B');
  const [sizeInput, setSizeInput] = useState('');

  async function loadData() {
    setLoading(true);
    try {
      let url = `/products?includeInactive=${includeInactive}`;
      if (search) url += `&q=${encodeURIComponent(search)}`;
      if (selectedCat) url += `&category=${selectedCat}`;
      if (flagFilter) url += `&flag=${flagFilter}`;

      const res = await apiRequest<{ items: Product[] }>(url);
      setProducts(res.items || []);

      const catRes = await apiRequest<{ categories: Category[] }>('/categories');
      const loadedCats = catRes.categories || [];
      setCategories(loadedCats);
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [search, selectedCat, flagFilter, includeInactive]);

  function handleOpenModal(product?: Product) {
    const defaultCatId = categories[0]?._id || categories[0]?.id || '';

    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        sku: product.sku || '',
        category: typeof product.category === 'object' ? (product.category._id || product.category.id) : product.category,
        subcategory: product.subcategory || '',
        description: product.description || '',
        materialFabric: product.materialFabric || '',
        price: product.price,
        mrp: product.mrp,
        costPrice: product.costPrice || 0,
        stock: product.stock,
        weight: product.weight || '',
        sareeLength: product.sareeLength || '',
        blouseIncluded: product.blouseIncluded ?? true,
        washCare: product.washCare || '',
        sizes: product.sizes || [],
        colours: product.colours || [],
        images: product.images || [],
        videoUrl: product.videoUrl || '',
        isNewArrival: !!product.isNewArrival,
        isBestSeller: !!product.isBestSeller,
        isFeatured: !!product.isFeatured,
        active: product.active ?? true
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        sku: '',
        category: defaultCatId,
        subcategory: '',
        description: '',
        materialFabric: 'Pure Silk',
        price: 2500,
        mrp: 3500,
        costPrice: 1800,
        stock: 10,
        weight: '600g',
        sareeLength: '6.3 meters with blouse',
        blouseIncluded: true,
        washCare: 'Dry Clean Only',
        sizes: ['Free size'],
        colours: [{ name: 'Royal Plum', hex: '#54283B' }],
        images: [],
        videoUrl: '',
        isNewArrival: true,
        isBestSeller: false,
        isFeatured: false,
        active: true
      });
    }
    setShowModal(true);
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();

    // If category is not selected, use first category ID
    let finalCategory = formData.category;
    if (!finalCategory && categories.length > 0) {
      finalCategory = categories[0]._id || categories[0].id;
    }

    if (!finalCategory) {
      alert('Please select or create a Category first.');
      return;
    }

    try {
      const payload = { ...formData, category: finalCategory };

      if (editingProduct) {
        await apiRequest(`/products/${editingProduct._id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload)
        });
      } else {
        await apiRequest('/products', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      }
      setShowModal(false);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Failed to save product');
    }
  }

  async function handleDuplicate(id: string) {
    if (!confirm('Duplicate this product?')) return;
    try {
      await apiRequest(`/products/${id}/duplicate`, { method: 'POST' });
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Soft delete this product? It will be hidden on website.')) return;
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleRestore(id: string) {
    try {
      await apiRequest(`/products/${id}/restore`, { method: 'PATCH' });
      loadData();
    } catch (err: any) {
      alert(err.message);
    }
  }

  function addImage() {
    if (!imageInput.trim()) return;
    setFormData({
      ...formData,
      images: [...formData.images, { url: imageInput.trim() }]
    });
    setImageInput('');
  }

  function removeImage(idx: number) {
    const updated = [...formData.images];
    updated.splice(idx, 1);
    setFormData({ ...formData, images: updated });
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Product Management</h1>
          <p className="text-xs text-gray-500">Manage catalog products, pricing, uploaded images and stock inventory.</p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="http://localhost:5000/api/v1/admin/reports/excel/products"
            className="bg-white border border-gray-200 text-charcoal text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-ivory flex items-center gap-2 shadow-sm"
          >
            <FileSpreadsheet size={16} className="text-emerald-700" /> Export Excel
          </a>
          <button
            onClick={() => handleOpenModal()}
            className="bg-plum text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-opacity-95 flex items-center gap-2 shadow"
          >
            <Plus size={18} /> Add New Product
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-wrap gap-4 items-center justify-between">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name..."
            className="w-full pl-9 pr-3 py-2 bg-ivory border border-gray-200 rounded-xl text-xs"
          />
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCat}
            onChange={(e) => setSelectedCat(e.target.value)}
            className="px-3 py-2 bg-ivory border border-gray-200 rounded-xl text-xs font-medium"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id || c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>

          <select
            value={flagFilter}
            onChange={(e) => setFlagFilter(e.target.value)}
            className="px-3 py-2 bg-ivory border border-gray-200 rounded-xl text-xs font-medium"
          >
            <option value="">All Flags</option>
            <option value="new">New Arrivals</option>
            <option value="best">Best Sellers</option>
            <option value="featured">Featured</option>
          </select>

          <label className="flex items-center gap-2 text-xs font-bold text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={includeInactive}
              onChange={(e) => setIncludeInactive(e.target.checked)}
              className="accent-plum"
            />
            Include Inactive
          </label>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-ivory text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
              <tr>
                <th className="p-4">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price / MRP</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => {
                const catName = typeof p.category === 'object' ? p.category?.name : 'General';
                return (
                  <tr key={p._id} className="hover:bg-ivory/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center font-bold text-plum border">
                          {p.images?.[0]?.url ? (
                            <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            'SILK'
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-charcoal">{p.name}</p>
                          <p className="text-[10px] text-gray-400 font-mono">SKU: {p.sku || 'N/A'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-gray-600">{catName}</td>
                    <td className="p-4">
                      <span className="font-bold text-charcoal">₹{p.price}</span>
                      <span className="text-[10px] text-gray-400 line-through ml-1.5">₹{p.mrp}</span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          p.stock === 0
                            ? 'bg-red-100 text-red-800'
                            : p.stock < 10
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {p.stock === 0 ? 'Out of Stock' : `${p.stock} in stock`}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          p.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {p.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenModal(p)}
                        className="p-1.5 rounded-lg bg-ivory hover:bg-plum hover:text-white text-gray-600"
                        title="Edit Product"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDuplicate(p._id)}
                        className="p-1.5 rounded-lg bg-ivory hover:bg-gold hover:text-charcoal text-gray-600"
                        title="Duplicate Product"
                      >
                        <Copy size={16} />
                      </button>
                      {p.active ? (
                        <button
                          onClick={() => handleDelete(p._id)}
                          className="p-1.5 rounded-lg bg-ivory hover:bg-red-500 hover:text-white text-red-600"
                          title="Soft Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRestore(p._id)}
                          className="p-1.5 rounded-lg bg-ivory hover:bg-emerald-600 hover:text-white text-emerald-600"
                          title="Restore Product"
                        >
                          <RefreshCw size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 my-8 border border-gray-200 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-ivory text-gray-500"
            >
              <X size={20} />
            </button>

            <h2 className="font-serif text-2xl font-bold text-plum mb-4">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">Product Name *</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 bg-ivory border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">SKU</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full p-2.5 bg-ivory border rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold mb-1">Category *</label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full p-2.5 bg-ivory border rounded-xl font-bold text-plum"
                  >
                    <option value="">-- Select Category --</option>
                    {categories.map((c) => {
                      const cid = c._id || c.id;
                      return (
                        <option key={cid} value={cid}>
                          {c.name}
                        </option>
                      );
                    })}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Subcategory</label>
                  <input
                    type="text"
                    value={formData.subcategory}
                    onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                    className="w-full p-2.5 bg-ivory border rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold mb-1">Selling Price (₹) *</label>
                  <input
                    required
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full p-2.5 bg-ivory border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">MRP (₹) *</label>
                  <input
                    required
                    type="number"
                    value={formData.mrp}
                    onChange={(e) => setFormData({ ...formData, mrp: Number(e.target.value) })}
                    className="w-full p-2.5 bg-ivory border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Cost Price (₹)</label>
                  <input
                    type="number"
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: Number(e.target.value) })}
                    className="w-full p-2.5 bg-ivory border rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold mb-1">Stock Quantity *</label>
                  <input
                    required
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                    className="w-full p-2.5 bg-ivory border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Material & Fabric</label>
                  <input
                    type="text"
                    value={formData.materialFabric}
                    onChange={(e) => setFormData({ ...formData, materialFabric: e.target.value })}
                    className="w-full p-2.5 bg-ivory border rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Saree Length</label>
                  <input
                    type="text"
                    value={formData.sareeLength}
                    onChange={(e) => setFormData({ ...formData, sareeLength: e.target.value })}
                    className="w-full p-2.5 bg-ivory border rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                />
              </div>

              {/* Images Management */}
              <div>
                <label className="block font-bold mb-1">Product Image URLs</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="url"
                    value={imageInput}
                    onChange={(e) => setImageInput(e.target.value)}
                    placeholder="https://res.cloudinary.com/..."
                    className="flex-1 p-2 bg-ivory border rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={addImage}
                    className="bg-plum text-white px-4 py-2 rounded-xl font-bold"
                  >
                    Add Image
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {formData.images.map((img: any, idx: number) => (
                    <div key={idx} className="relative group border rounded-xl overflow-hidden h-20">
                      <img src={img.url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full text-xs"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flags */}
              <div className="flex items-center gap-6 pt-2 border-t">
                <label className="flex items-center gap-2 cursor-pointer font-bold">
                  <input
                    type="checkbox"
                    checked={formData.isNewArrival}
                    onChange={(e) => setFormData({ ...formData, isNewArrival: e.target.checked })}
                    className="accent-plum"
                  />
                  New Arrival
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-bold">
                  <input
                    type="checkbox"
                    checked={formData.isBestSeller}
                    onChange={(e) => setFormData({ ...formData, isBestSeller: e.target.checked })}
                    className="accent-plum"
                  />
                  Best Seller
                </label>
                <label className="flex items-center gap-2 cursor-pointer font-bold">
                  <input
                    type="checkbox"
                    checked={formData.active}
                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                    className="accent-plum"
                  />
                  Active Status
                </label>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 border rounded-xl font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-plum text-white font-bold rounded-xl shadow"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
