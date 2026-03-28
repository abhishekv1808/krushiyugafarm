'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
  Plus, Search, Package, CheckCircle2, XCircle, Tags,
  Upload, Pencil, Trash2, X, ImageIcon, Loader2,
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
const CATEGORIES = ['Eggs', 'Chicken', 'Manure', 'Vegetables'] as const;
const CATEGORY_EMOJI: Record<string, string> = { Eggs: '🥚', Chicken: '🐓', Manure: '🌱', Vegetables: '🥬' };

interface Product {
  _id: string; name: string; description: string; price: number;
  originalPrice?: number; weight?: string; category: string;
  stock: number; inStock: boolean; imageUrl?: string; createdAt: string;
}

interface FormData {
  name: string; description: string; price: string; originalPrice: string;
  weight: string; category: string; stock: string; inStock: boolean; imageUrl: string;
}

const emptyForm: FormData = {
  name: '', description: '', price: '', originalPrice: '', weight: '',
  category: 'Eggs', stock: '', inStock: true, imageUrl: '',
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const getToken = () => localStorage.getItem('admin_token') || '';

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/products`);
      if (res.ok) setProducts(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, []);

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

  const stats = useMemo(() => ({
    total: products.length,
    inStock: products.filter((p) => p.inStock).length,
    outOfStock: products.filter((p) => !p.inStock).length,
    categories: new Set(products.map((p) => p.category)).size,
  }), [products]);

  const openCreate = () => {
    setEditingProduct(null); setFormData(emptyForm);
    setImageFile(null); setImagePreview(''); setFormError(''); setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name, description: p.description, price: String(p.price),
      originalPrice: p.originalPrice ? String(p.originalPrice) : '', weight: p.weight || '',
      category: p.category, stock: String(p.stock), inStock: p.inStock, imageUrl: p.imageUrl || '',
    });
    setImageFile(null); setImagePreview(p.imageUrl || ''); setFormError(''); setShowForm(true);
  };

  const handleImageSelect = (file: File | null) => {
    setImageFile(file);
    if (file) { setImagePreview(URL.createObjectURL(file)); }
    else { setImagePreview(editingProduct?.imageUrl || ''); }
  };

  const uploadImage = async (): Promise<string> => {
    if (!imageFile) return formData.imageUrl;
    setUploading(true);
    try {
      const fd = new window.FormData();
      fd.append('image', imageFile);
      const res = await fetch(`${API_BASE}/api/upload/product-image`, { method: 'POST', body: fd });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.message || 'Upload failed'); }
      return (await res.json()).url;
    } finally { setUploading(false); }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.price || !formData.category) {
      setFormError('Name, price, and category are required.'); return;
    }
    setSaving(true); setFormError('');
    try {
      let imageUrl = formData.imageUrl;
      if (imageFile) {
        try { imageUrl = await uploadImage(); }
        catch (e: unknown) { setFormError(`Image upload failed: ${e instanceof Error ? e.message : 'Unknown'}`); setSaving(false); return; }
      }
      const payload = {
        name: formData.name, description: formData.description || formData.name,
        price: Number(formData.price), originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
        weight: formData.weight || undefined, category: formData.category,
        stock: Number(formData.stock) || 0, inStock: formData.inStock, imageUrl,
      };
      const url = editingProduct ? `${API_BASE}/api/products/${editingProduct._id}` : `${API_BASE}/api/products`;
      const res = await fetch(url, {
        method: editingProduct ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify(payload),
      });
      if (res.ok) { await fetchProducts(); setShowForm(false); }
      else { const d = await res.json().catch(() => ({})); setFormError(d.message || 'Failed to save.'); }
    } catch { setFormError('Failed to connect to server.'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API_BASE}/api/products/${deleteId}`, {
        method: 'DELETE', headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) { setProducts((prev) => prev.filter((p) => p._id !== deleteId)); setDeleteId(null); }
    } catch { /* ignore */ }
    finally { setDeleting(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full animate-spin border-4 border-gray-200 border-t-[#2e7d32]" />
          <p className="text-sm text-gray-400 font-medium">Loading products…</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Products', value: stats.total, icon: Package, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-l-indigo-500' },
    { label: 'In Stock', value: stats.inStock, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-l-emerald-500' },
    { label: 'Out of Stock', value: stats.outOfStock, icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-l-red-500' },
    { label: 'Categories', value: stats.categories, icon: Tags, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-l-amber-500' },
  ];

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-heading">Products</h1>
            <p className="text-sm text-gray-400">Manage your farm&apos;s inventory and offerings</p>
          </div>
          <Button onClick={openCreate} className="bg-[#2e7d32] hover:bg-[#256b29] shadow-md shadow-[#2e7d32]/20">
            <Plus className="w-4 h-4 mr-1.5" /> Add Product
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <Card key={i} className={`border-l-4 ${stat.border} hover:shadow-md transition-shadow`}>
                <CardContent className="p-5 flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.bg}`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                    <p className="text-xs text-gray-400 font-medium">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-4 flex flex-wrap gap-3 items-center">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
            </div>
            <Select value={catFilter} onValueChange={setCatFilter}>
              <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Categories" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{CATEGORY_EMOJI[c]} {c}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger className="w-[140px]"><SelectValue placeholder="All Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="in">In Stock</SelectItem>
                <SelectItem value="out">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-xs font-medium text-gray-400 ml-auto">{filtered.length} of {products.length} products</span>
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card className="overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Package className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">{products.length === 0 ? 'Add your first product' : 'No products found'}</p>
              <p className="text-xs text-gray-300 mt-1">{products.length === 0 ? 'Click "Add Product" to get started' : 'Try adjusting your filters'}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100">
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50/80 transition-colors border-b border-gray-50 last:border-0">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl border border-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0 bg-gray-50">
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
                        <Badge variant="secondary">{CATEGORY_EMOJI[p.category]} {p.category}</Badge>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-sm font-bold text-[#2e7d32]">₹{p.price}</span>
                        {p.originalPrice && p.originalPrice > p.price && (
                          <span className="text-xs text-gray-400 line-through ml-1">₹{p.originalPrice}</span>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${p.stock > 10 ? 'bg-emerald-500' : p.stock > 0 ? 'bg-amber-500' : 'bg-red-500'}`} />
                          <span className="text-sm text-gray-600">{p.stock} units</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <Badge variant={p.inStock ? 'success' : 'destructive'}>
                          {p.inStock ? 'Active' : 'Out of Stock'}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-right">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(p)} className="text-[#2e7d32] hover:text-[#256b29] hover:bg-green-50 mr-1">
                          <Pencil className="w-3.5 h-3.5 mr-1" /> Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setDeleteId(p._id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                          <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      {/* CREATE / EDIT SLIDE-OVER */}
      {showForm && (
        <div className="fixed inset-0 z-50" onClick={() => setShowForm(false)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div className="absolute right-0 top-0 bottom-0 bg-white overflow-y-auto animate-slide-in w-full max-w-[520px] shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowForm(false)}><X className="w-5 h-5" /></Button>
            </div>

            <div className="px-6 py-6 space-y-6">
              {formError && (
                <div className="p-3 rounded-lg text-sm flex gap-2 bg-red-50 border border-red-200 text-red-700">
                  <XCircle className="w-4 h-4 mt-0.5 flex-shrink-0" /><span>{formError}</span>
                </div>
              )}

              {/* Image Upload */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                    <ImageIcon className="w-3.5 h-3.5" /> Product Image
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  {imagePreview ? (
                    <div>
                      <div className="rounded-xl overflow-hidden border-2 border-gray-200 max-w-[240px]">
                        <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>Change</Button>
                        <Button variant="outline" size="sm" className="text-red-600 hover:bg-red-50" onClick={() => { setImageFile(null); setImagePreview(''); setFormData((p) => ({ ...p, imageUrl: '' })); }}>Remove</Button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => fileInputRef.current?.click()}
                      className="w-full flex flex-col items-center justify-center gap-2 py-8 rounded-xl border-2 border-dashed border-gray-200 hover:border-[#2e7d32] hover:bg-green-50/50 transition-all cursor-pointer">
                      <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-green-50">
                        <Upload className="w-6 h-6 text-[#2e7d32]" />
                      </div>
                      <p className="text-sm font-medium text-gray-500">Click to upload product image</p>
                      <p className="text-xs text-gray-400">JPG, PNG up to 5MB</p>
                    </button>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageSelect(e.target.files?.[0] || null)} />
                </CardContent>
              </Card>

              {/* Product Details */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                    📝 Product Details
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-4">
                  <div>
                    <Label>Product Name <span className="text-red-400">*</span></Label>
                    <Input className="mt-1.5" value={formData.name} onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Country Eggs (Pack of 6)" />
                  </div>
                  <div>
                    <Label>Description</Label>
                    <Textarea className="mt-1.5" rows={2} value={formData.description} onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))} placeholder="Short description…" />
                  </div>
                  <div>
                    <Label>Weight / Size</Label>
                    <Input className="mt-1.5" value={formData.weight} onChange={(e) => setFormData((p) => ({ ...p, weight: e.target.value }))} placeholder="e.g. 1 Kg, Pack of 6" />
                  </div>
                </CardContent>
              </Card>

              {/* Pricing & Inventory */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                    💰 Pricing & Inventory
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Price (₹) <span className="text-red-400">*</span></Label>
                      <Input className="mt-1.5" type="number" min="0" value={formData.price} onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))} placeholder="0" />
                    </div>
                    <div>
                      <Label>Original Price (₹)</Label>
                      <Input className="mt-1.5" type="number" min="0" value={formData.originalPrice} onChange={(e) => setFormData((p) => ({ ...p, originalPrice: e.target.value }))} placeholder="MRP" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Category <span className="text-red-400">*</span></Label>
                      <Select value={formData.category} onValueChange={(v) => setFormData((p) => ({ ...p, category: v }))}>
                        <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Stock (units)</Label>
                      <Input className="mt-1.5" type="number" min="0" value={formData.stock} onChange={(e) => setFormData((p) => ({ ...p, stock: e.target.value }))} placeholder="0" />
                    </div>
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <Switch checked={formData.inStock} onCheckedChange={(v) => setFormData((p) => ({ ...p, inStock: v }))} />
                    <span className="text-sm font-medium text-gray-700">
                      {formData.inStock ? 'In Stock — visible to customers' : 'Out of Stock — hidden from store'}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4 flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button onClick={handleSave} disabled={saving || uploading} className="flex-grow bg-[#2e7d32] hover:bg-[#256b29]">
                {(saving || uploading) && <Loader2 className="w-4 h-4 animate-spin mr-1.5" />}
                {uploading ? 'Uploading…' : saving ? 'Saving…' : editingProduct ? 'Update Product' : 'Create Product'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-2 bg-red-50">
              <Trash2 className="w-7 h-7 text-red-500" />
            </div>
            <DialogTitle className="text-center">Delete Product</DialogTitle>
            <DialogDescription className="text-center">Are you sure? This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setDeleteId(null)}>Cancel</Button>
            <Button variant="destructive" className="flex-1" onClick={handleDelete} disabled={deleting}>
              {deleting ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
