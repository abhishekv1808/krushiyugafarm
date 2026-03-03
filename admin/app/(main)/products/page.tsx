'use client';

import { useState, useEffect, useMemo, useRef } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const CATEGORIES = ['Eggs', 'Chicken', 'Manure', 'Vegetables'] as const;
const CATEGORY_EMOJI: Record<string, string> = { Eggs: '🥚', Chicken: '🐓', Manure: '🌱', Vegetables: '🥬' };

interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  weight?: string;
  category: string;
  stock: number;
  inStock: boolean;
  imageUrl?: string;
  createdAt: string;
}

interface FormData {
  name: string;
  description: string;
  price: string;
  originalPrice: string;
  weight: string;
  category: string;
  stock: string;
  inStock: boolean;
  imageUrl: string;
}

const emptyForm: FormData = {
  name: '', description: '', price: '', originalPrice: '', weight: '',
  category: 'Eggs', stock: '', inStock: true, imageUrl: '',
};

/* ── Stat card ────────────────────────────────────────────────── */
function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number | string; color: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-center gap-4" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center text-lg" style={{ background: color + '18', color }}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-400 font-medium">{label}</p>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════ */
export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal / form
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  // Image upload
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');

  // Delete confirm
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const getToken = () => localStorage.getItem('admin_token') || '';

  /* ── Fetch ───────────────────────────────────────────────── */
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/products`);
      if (res.ok) setProducts(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

  /* ── Filter ──────────────────────────────────────────────── */
  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (catFilter !== 'all' && p.category !== catFilter) return false;
      if (stockFilter === 'in' && !p.inStock) return false;
      if (stockFilter === 'out' && p.inStock) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [products, catFilter, stockFilter, search]);

  /* ── Stats ───────────────────────────────────────────────── */
  const stats = useMemo(() => ({
    total: products.length,
    inStock: products.filter((p) => p.inStock).length,
    outOfStock: products.filter((p) => !p.inStock).length,
    categories: new Set(products.map((p) => p.category)).size,
  }), [products]);

  /* ── Open form ───────────────────────────────────────────── */
  const openCreate = () => {
    setEditingProduct(null);
    setFormData(emptyForm);
    setImageFile(null);
    setImagePreview('');
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      description: p.description,
      price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : '',
      weight: p.weight || '',
      category: p.category,
      stock: String(p.stock),
      inStock: p.inStock,
      imageUrl: p.imageUrl || '',
    });
    setImageFile(null);
    setImagePreview(p.imageUrl || '');
    setFormError('');
    setShowForm(true);
  };

  /* ── Image select ────────────────────────────────────────── */
  const handleImageSelect = (file: File | null) => {
    setImageFile(file);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    } else {
      // If editing and removing, keep existing URL or clear
      setImagePreview(editingProduct?.imageUrl || '');
    }
  };

  /* ── Upload image to Cloudinary ──────────────────────────── */
  const uploadImage = async (): Promise<string> => {
    if (!imageFile) return formData.imageUrl;
    setUploading(true);
    try {
      const fd = new window.FormData();
      fd.append('image', imageFile);
      const res = await fetch(`${API_BASE}/api/upload/product-image`, { method: 'POST', body: fd });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Image upload failed (${res.status})`);
      }
      const data = await res.json();
      return data.url;
    } finally {
      setUploading(false);
    }
  };

  /* ── Save product ────────────────────────────────────────── */
  const handleSave = async () => {
    if (!formData.name || !formData.price || !formData.category) {
      setFormError('Name, price, and category are required.');
      return;
    }
    setSaving(true);
    setFormError('');

    try {
      // Upload image first if new file selected
      let imageUrl = formData.imageUrl;
      if (imageFile) {
        try {
          imageUrl = await uploadImage();
        } catch (uploadErr: unknown) {
          const msg = uploadErr instanceof Error ? uploadErr.message : 'Image upload failed';
          setFormError(`Image upload failed: ${msg}`);
          setSaving(false);
          return;
        }
      }

      const payload = {
        name: formData.name,
        description: formData.description || formData.name,
        price: Number(formData.price),
        originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        weight: formData.weight || undefined,
        category: formData.category,
        stock: Number(formData.stock) || 0,
        inStock: formData.inStock,
        imageUrl,
      };

      const url = editingProduct
        ? `${API_BASE}/api/products/${editingProduct._id}`
        : `${API_BASE}/api/products`;

      const res = await fetch(url, {
        method: editingProduct ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        await fetchProducts();
        setShowForm(false);
      } else {
        const data = await res.json().catch(() => ({}));
        setFormError(data.message || 'Failed to save product.');
      }
    } catch (err) {
      console.error('Save product error:', err);
      setFormError('Failed to connect to server. Make sure the backend is running.');
    } finally {
      setSaving(false);
    }
  };

  /* ── Delete ──────────────────────────────────────────────── */
  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE}/api/products/${deleteId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p._id !== deleteId));
        setDeleteId(null);
      }
    } catch { /* ignore */ }
    finally { setDeleting(false); }
  };

  /* ── Loading ─────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full animate-spin" style={{ border: '3px solid #e5e7eb', borderTopColor: '#2e7d32' }} />
          <p className="text-sm text-gray-400 font-medium">Loading products…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .stat-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:1rem}
        @media(min-width:1024px){.stat-grid{grid-template-columns:repeat(4,1fr)}}
        .prod-table-wrap{overflow-x:auto}
      `}</style>

      {/* ── Header ────────────────────────────────────────────── */}
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products</h1>
          <p className="text-sm text-gray-400">Manage your farm&apos;s inventory and offerings</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white text-sm transition-all active:scale-[0.97]"
          style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)', boxShadow: '0 4px 14px rgba(46,125,50,0.3)' }}
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
          Add Product
        </button>
      </div>

      {/* ── Stats ─────────────────────────────────────────────── */}
      <div className="stat-grid mb-8">
        <StatCard icon="📦" label="Total Products" value={stats.total} color="#6366f1" />
        <StatCard icon="✅" label="In Stock" value={stats.inStock} color="#22c55e" />
        <StatCard icon="🚫" label="Out of Stock" value={stats.outOfStock} color="#ef4444" />
        <StatCard icon="🏷️" label="Categories" value={stats.categories} color="#f59e0b" />
      </div>

      {/* ── Filters ───────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 flex flex-wrap gap-3 items-center" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div className="relative flex-1" style={{ minWidth: '200px' }}>
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:bg-white focus:ring-2 transition-all" />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 focus:outline-none">
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_EMOJI[c]} {c}</option>)}
        </select>
        <select value={stockFilter} onChange={(e) => setStockFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 focus:outline-none">
          <option value="all">All Status</option>
          <option value="in">✅ In Stock</option>
          <option value="out">🚫 Out of Stock</option>
        </select>
        <span className="text-xs font-medium text-gray-400 ml-auto">{filtered.length} of {products.length} products</span>
      </div>

      {/* ── Products Table ────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-400 font-medium">No products found</p>
            <p className="text-xs text-gray-300 mt-1">{products.length === 0 ? 'Add your first product to get started' : 'Try adjusting your filters'}</p>
          </div>
        ) : (
          <div className="prod-table-wrap">
            <table className="w-full">
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p, idx) => (
                  <tr key={p._id}
                    className="hover:bg-gray-50 transition-colors"
                    style={{ borderBottom: idx < filtered.length - 1 ? '1px solid #f1f5f9' : 'none' }}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl border border-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0"
                          style={{ background: '#f8fafc' }}>
                          {p.imageUrl && p.imageUrl.startsWith('http') ? (
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-2xl">{CATEGORY_EMOJI[p.category] || '📦'}</span>
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{p.name}</p>
                          {p.weight && <p className="text-xs text-gray-400">{p.weight}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold" style={{ background: '#f3f4f6', color: '#374151' }}>
                        {CATEGORY_EMOJI[p.category]} {p.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm font-bold" style={{ color: '#2e7d32' }}>₹{p.price}</span>
                      {p.originalPrice && p.originalPrice > p.price && (
                        <span className="text-xs text-gray-400 line-through ml-1">₹{p.originalPrice}</span>
                      )}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full" style={{
                          background: p.stock > 10 ? '#22c55e' : p.stock > 0 ? '#f59e0b' : '#ef4444'
                        }} />
                        <span className="text-sm text-gray-600">{p.stock} units</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold" style={{
                        background: p.inStock ? '#dcfce7' : '#fee2e2',
                        color: p.inStock ? '#166534' : '#991b1b',
                      }}>
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: p.inStock ? '#22c55e' : '#ef4444' }} />
                        {p.inStock ? 'Active' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <button onClick={() => openEdit(p)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg transition-colors mr-2"
                        style={{ color: '#2e7d32', background: '#f0fdf4' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#dcfce7'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = '#f0fdf4'; }}
                      >
                        Edit
                      </button>
                      <button onClick={() => setDeleteId(p._id)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                        style={{ color: '#991b1b', background: '#fef2f2' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#fee2e2'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = '#fef2f2'; }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════ */}
      {/* CREATE / EDIT SLIDE-OVER                               */}
      {/* ═══════════════════════════════════════════════════════ */}
      {showForm && (
        <div className="fixed inset-0 z-50" onClick={() => setShowForm(false)}>
          <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(2px)' }} />
          <div
            className="absolute right-0 top-0 bottom-0 bg-white overflow-y-auto"
            style={{ width: '100%', maxWidth: '520px', boxShadow: '-8px 0 30px rgba(0,0,0,0.1)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button onClick={() => setShowForm(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="px-6 py-6 space-y-6">
              {formError && (
                <div className="p-3 rounded-xl text-sm flex gap-2" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }}>
                  <span>⚠️</span><span>{formError}</span>
                </div>
              )}

              {/* ── Image Upload ───────────────────────────────── */}
              <div className="rounded-2xl border border-gray-100 overflow-hidden">
                <div className="px-5 py-3 flex items-center gap-2" style={{ background: '#f8fafc' }}>
                  <span>📷</span>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Product Image</h3>
                </div>
                <div className="p-5">
                  {imagePreview ? (
                    <div className="relative group">
                      <div className="rounded-xl overflow-hidden border-2 border-gray-200" style={{ maxWidth: '240px' }}>
                        <img src={imagePreview} alt="Product preview" className="w-full h-48 object-cover" />
                      </div>
                      <div className="flex gap-2 mt-3">
                        <button type="button" onClick={() => fileInputRef.current?.click()}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg" style={{ color: '#1d4ed8', background: '#eff6ff' }}>
                          Change Image
                        </button>
                        <button type="button" onClick={() => {
                          setImageFile(null);
                          setImagePreview('');
                          setFormData((p) => ({ ...p, imageUrl: '' }));
                        }}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg" style={{ color: '#991b1b', background: '#fef2f2' }}>
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileInputRef.current?.click()}
                      className="w-full flex flex-col items-center justify-center gap-2 py-8 rounded-xl border-2 border-dashed border-gray-200 hover:border-green-400 hover:bg-green-50 transition-all cursor-pointer">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: '#f0fdf4' }}>
                        <svg className="w-6 h-6" style={{ color: '#2e7d32' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-gray-500">Click to upload product image</p>
                      <p className="text-xs text-gray-400">JPG, PNG up to 5MB</p>
                    </button>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => handleImageSelect(e.target.files?.[0] || null)} />
                </div>
              </div>

              {/* ── Product Details ────────────────────────────── */}
              <div className="rounded-2xl border border-gray-100 overflow-hidden">
                <div className="px-5 py-3 flex items-center gap-2" style={{ background: '#f8fafc' }}>
                  <span>📝</span>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Product Details</h3>
                </div>
                <div className="p-5 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Product Name <span className="text-red-400">*</span></label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                      placeholder="e.g. Country Eggs (Pack of 6)"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-2 transition-all" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
                    <textarea rows={2} value={formData.description} onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                      placeholder="Short product description…"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-2 transition-all resize-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Weight / Size</label>
                    <input type="text" value={formData.weight} onChange={(e) => setFormData((p) => ({ ...p, weight: e.target.value }))}
                      placeholder="e.g. 1 Kg, Pack of 6, 500g"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-2 transition-all" />
                  </div>
                </div>
              </div>

              {/* ── Pricing & Inventory ────────────────────────── */}
              <div className="rounded-2xl border border-gray-100 overflow-hidden">
                <div className="px-5 py-3 flex items-center gap-2" style={{ background: '#f8fafc' }}>
                  <span>💰</span>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Pricing &amp; Inventory</h3>
                </div>
                <div className="p-5 space-y-4">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price (₹) <span className="text-red-400">*</span></label>
                      <input type="number" min="0" value={formData.price} onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))}
                        placeholder="0"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-2 transition-all" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Original Price (₹)</label>
                      <input type="number" min="0" value={formData.originalPrice} onChange={(e) => setFormData((p) => ({ ...p, originalPrice: e.target.value }))}
                        placeholder="MRP"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-2 transition-all" />
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category <span className="text-red-400">*</span></label>
                      <select value={formData.category} onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-2 transition-all">
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1.5">Stock (units)</label>
                      <input type="number" min="0" value={formData.stock} onChange={(e) => setFormData((p) => ({ ...p, stock: e.target.value }))}
                        placeholder="0"
                        className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white focus:ring-2 transition-all" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <button type="button" onClick={() => setFormData((p) => ({ ...p, inStock: !p.inStock }))}
                      className="relative w-11 h-6 rounded-full transition-colors"
                      style={{ background: formData.inStock ? '#2e7d32' : '#d1d5db' }}>
                      <span className="absolute top-0.5 rounded-full w-5 h-5 bg-white shadow transition-transform"
                        style={{ left: formData.inStock ? '22px' : '2px' }} />
                    </button>
                    <span className="text-sm font-semibold text-gray-700">
                      {formData.inStock ? 'In Stock — visible to customers' : 'Out of Stock — hidden from store'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex gap-3">
              <button onClick={() => setShowForm(false)}
                className="flex-1 py-3 rounded-xl font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving || uploading}
                className="flex-grow py-3 rounded-xl font-bold text-white transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)', boxShadow: '0 4px 14px rgba(46,125,50,0.25)' }}>
                {saving || uploading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {uploading ? 'Uploading Image…' : 'Saving…'}
                  </>
                ) : editingProduct ? 'Update Product' : 'Create Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════ */}
      {/* DELETE CONFIRMATION MODAL                              */}
      {/* ═══════════════════════════════════════════════════════ */}
      {deleteId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={() => setDeleteId(null)}>
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-5">
              <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3" style={{ background: '#fef2f2' }}>
                <span className="text-2xl">🗑️</span>
              </div>
              <h3 className="text-lg font-bold text-gray-900">Delete Product</h3>
              <p className="text-sm text-gray-500 mt-1">
                Are you sure? This action cannot be undone.
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)}
                className="flex-1 py-2.5 rounded-xl font-bold border border-gray-200 text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleDelete} disabled={deleting}
                className="flex-1 py-2.5 rounded-xl font-bold text-white disabled:opacity-60"
                style={{ background: '#ef4444' }}>
                {deleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
