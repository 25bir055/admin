'use client';
import { useState, useEffect } from 'react';
import { Layers, Plus, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { apiRequest } from '../../lib/api';
import { Category } from '../../lib/types';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [subInput, setSubInput] = useState('');

  async function loadCategories() {
    setLoading(true);
    try {
      const res = await apiRequest<{ categories: Category[] }>('/categories');
      setCategories(res.categories || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function handleOpenModal(c?: Category) {
    if (c) {
      setEditingCategory(c);
      setName(c.name);
      setImage(c.image || '');
      setSubcategories(c.subcategories || []);
    } else {
      setEditingCategory(null);
      setName('');
      setImage('');
      setSubcategories([]);
    }
    setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editingCategory) {
        await apiRequest(`/categories/${editingCategory._id}`, {
          method: 'PATCH',
          body: JSON.stringify({ name, image, subcategories })
        });
      } else {
        await apiRequest('/categories', {
          method: 'POST',
          body: JSON.stringify({ name, image, subcategories })
        });
      }
      setShowModal(false);
      loadCategories();
    } catch (err: any) {
      alert(err.message);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this category?')) return;
    try {
      await apiRequest(`/categories/${id}`, { method: 'DELETE' });
      loadCategories();
    } catch (err: any) {
      alert(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Category Management</h1>
          <p className="text-xs text-gray-500">Organize product categories and subcategories displayed on the customer store.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-plum text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-opacity-95 flex items-center gap-2 shadow"
        >
          <Plus size={18} /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {categories.map((c) => (
          <div key={c._id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
            <div>
              <div className="h-32 bg-ivory rounded-xl overflow-hidden mb-4 border flex items-center justify-center font-bold text-plum">
                {c.image ? (
                  <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-serif text-xl">{c.name}</span>
                )}
              </div>
              <h3 className="font-bold text-lg text-charcoal">{c.name}</h3>
              <p className="text-xs text-gray-400 mt-1">Slug: {c.slug}</p>
              <p className="text-xs text-plum font-semibold mt-1">{c.productCount || 0} products in catalog</p>

              {c.subcategories && c.subcategories.length > 0 && (
                <div className="mt-3 pt-3 border-t flex flex-wrap gap-1">
                  {c.subcategories.map((sub, i) => (
                    <span key={i} className="text-[10px] bg-ivory text-charcoal px-2 py-0.5 rounded border">
                      {sub}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t flex justify-end gap-2">
              <button
                onClick={() => handleOpenModal(c)}
                className="p-2 rounded-lg bg-ivory text-gray-600 hover:bg-plum hover:text-white"
              >
                <Edit2 size={16} />
              </button>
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
            <h2 className="font-serif text-xl font-bold text-plum mb-4">
              {editingCategory ? 'Edit Category' : 'Add New Category'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1">Category Name *</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2.5 bg-ivory border rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Image URL</label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://..."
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
                <button
                  type="submit"
                  className="px-5 py-2 bg-plum text-white font-bold rounded-xl"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
