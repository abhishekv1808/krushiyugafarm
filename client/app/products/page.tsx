'use client';

import ProductCard from "@/components/ui/ProductCard";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const CATEGORY_EMOJI: Record<string, string> = {
  Eggs: '🥚', Chicken: '🐓', Manure: '🌱', Vegetables: '🥬',
};

interface APIProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  weight?: string;
  category: string;
  imageUrl?: string;
  stock: number;
  inStock: boolean;
  createdAt?: string;
}

export default function ProductsPage() {
  const [products, setProducts] = useState<APIProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'out'>('all');
  const [priceFrom, setPriceFrom] = useState('');
  const [priceTo, setPriceTo] = useState('');
  const [sortBy, setSortBy] = useState('Best selling');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/products`);
        if (res.ok) setProducts(await res.json());
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Derive available categories from actual data
  const categories = useMemo(() => {
    const cats = Array.from(new Set(products.map(p => p.category)));
    return cats.sort();
  }, [products]);

  const toggleCategory = (cat: string) => {
    setSelectedCategories(prev =>
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      // Search
      if (search) {
        const q = search.toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.description.toLowerCase().includes(q) && !p.category.toLowerCase().includes(q)) return false;
      }
      // Category
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.category)) return false;
      // Stock
      if (stockFilter === 'in' && !p.inStock) return false;
      if (stockFilter === 'out' && p.inStock) return false;
      // Price
      const from = priceFrom ? parseFloat(priceFrom) : 0;
      const to = priceTo ? parseFloat(priceTo) : Infinity;
      if (p.price < from || p.price > to) return false;
      return true;
    }).sort((a, b) => {
      if (sortBy === 'Price: Low to High') return a.price - b.price;
      if (sortBy === 'Price: High to Low') return b.price - a.price;
      if (sortBy === 'Newest') return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
      return 0;
    });
  }, [products, search, selectedCategories, stockFilter, priceFrom, priceTo, sortBy]);

  const clearFilters = () => {
    setSearch('');
    setSelectedCategories([]);
    setStockFilter('all');
    setPriceFrom('');
    setPriceTo('');
  };

  const hasActiveFilters = search || selectedCategories.length > 0 || stockFilter !== 'all' || priceFrom || priceTo;

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Hero / Breadcrumb */}
      <div style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-green-700 transition-colors">Home</Link>
            <span className="mx-2">›</span>
            <span className="text-gray-900 font-medium">Products</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Farm Fresh Products</h1>
          <p className="text-gray-500 mt-1">Straight from our farm to your table — naturally raised, always fresh.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search products…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent shadow-sm transition-all"
            />
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* ── Sidebar ─────────────────────────────────────── */}
          <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
            {hasActiveFilters && (
              <button onClick={clearFilters}
                className="text-xs font-bold px-3 py-1.5 rounded-lg transition-colors w-full"
                style={{ color: '#991b1b', background: '#fef2f2' }}>
                ✕ Clear all filters
              </button>
            )}

            {/* Availability */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-800 uppercase text-xs tracking-widest mb-3 pb-2 border-b border-gray-100">Availability</h3>
              <div className="space-y-2">
                {[
                  { value: 'all' as const, label: 'All' },
                  { value: 'in' as const, label: `In Stock (${products.filter(p => p.inStock).length})` },
                  { value: 'out' as const, label: `Out of Stock (${products.filter(p => !p.inStock).length})` },
                ].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="radio"
                      name="stock"
                      checked={stockFilter === opt.value}
                      onChange={() => setStockFilter(opt.value)}
                      className="w-3.5 h-3.5 accent-green-600"
                    />
                    <span className="text-gray-600 text-sm group-hover:text-green-700">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
              <h3 className="font-bold text-gray-800 uppercase text-xs tracking-widest mb-3 pb-2 border-b border-gray-100">Price</h3>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={priceFrom}
                    onChange={(e) => setPriceFrom(e.target.value)}
                    placeholder="From"
                    className="w-full pl-6 pr-2 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-green-500"
                  />
                </div>
                <span className="text-gray-400 text-xs">–</span>
                <div className="relative flex-1">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={priceTo}
                    onChange={(e) => setPriceTo(e.target.value)}
                    placeholder="To"
                    className="w-full pl-6 pr-2 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-green-500"
                  />
                </div>
              </div>
            </div>

            {/* Category */}
            {categories.length > 0 && (
              <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                <h3 className="font-bold text-gray-800 uppercase text-xs tracking-widest mb-3 pb-2 border-b border-gray-100">Category</h3>
                <div className="space-y-2">
                  {categories.map((cat) => (
                    <label key={cat} className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                        className="w-3.5 h-3.5 accent-green-600 rounded"
                      />
                      <span className="text-gray-600 text-sm group-hover:text-green-700">
                        {CATEGORY_EMOJI[cat] || '📦'} {cat} ({products.filter(p => p.category === cat).length})
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </aside>

          {/* ── Main Content ────────────────────────────────── */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white border border-gray-100 rounded-xl p-4 mb-6 flex flex-wrap justify-between items-center gap-4 shadow-sm">
              <span className="text-sm text-gray-500">
                Showing <strong className="text-gray-800">{filteredProducts.length}</strong> of {products.length} products
              </span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-sm font-medium text-gray-800 border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option>Best selling</option>
                  <option>Price: Low to High</option>
                  <option>Price: High to Low</option>
                  <option>Newest</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-24">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 rounded-full animate-spin" style={{ border: '3px solid #e5e7eb', borderTopColor: '#2e7d32' }} />
                  <p className="text-sm text-gray-400 font-medium">Loading products…</p>
                </div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">🔍</div>
                <p className="text-lg font-bold text-gray-700">No products found</p>
                <p className="text-sm text-gray-400 mt-1">
                  {products.length === 0 ? 'Products will appear here once they are added.' : 'Try adjusting your filters or search query.'}
                </p>
                {hasActiveFilters && (
                  <button onClick={clearFilters}
                    className="mt-4 text-sm font-bold px-4 py-2 rounded-lg text-white"
                    style={{ background: '#2e7d32' }}>
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((p) => (
                  <ProductCard
                    key={p._id}
                    product={{
                      id: p._id,
                      name: p.name,
                      description: p.description,
                      price: p.price,
                      originalPrice: p.originalPrice,
                      imageUrl: p.imageUrl,
                      inStock: p.inStock,
                      category: p.category,
                      weight: p.weight,
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
