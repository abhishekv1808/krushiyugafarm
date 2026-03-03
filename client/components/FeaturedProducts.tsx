'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import ProductCard from '@/components/ui/ProductCard';
import Button from '@/components/ui/Button';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface APIProduct {
  _id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  weight?: string;
  category: string;
  imageUrl?: string;
  inStock: boolean;
}

export default function FeaturedProducts() {
  const [products, setProducts] = useState<APIProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/products`);
        if (res.ok) {
          const data: APIProduct[] = await res.json();
          // Show up to 3 in-stock products as featured
          setProducts(data.filter((p) => p.inStock).slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to fetch featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
            <div className="h-56 bg-gray-100" />
            <div className="p-5 space-y-3">
              <div className="h-3 bg-gray-100 rounded w-1/3" />
              <div className="h-4 bg-gray-100 rounded w-3/4" />
              <div className="h-5 bg-gray-100 rounded w-1/4" />
              <div className="h-10 bg-gray-100 rounded w-full mt-4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Products coming soon!</p>
        <Link href="/products" className="text-primary font-medium mt-2 inline-block">
          View All Products →
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((p) => (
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

      <div className="mt-8 text-center sm:hidden">
        <Link href="/products">
          <Button variant="outline" fullWidth>
            View All Products
          </Button>
        </Link>
      </div>
    </>
  );
}
