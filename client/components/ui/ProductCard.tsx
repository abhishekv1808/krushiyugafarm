'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';

const CATEGORY_EMOJI: Record<string, string> = {
  Eggs: '🥚', Chicken: '🐓', Manure: '🌱', Vegetables: '🥬',
};

export interface ProductProps {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  imageUrl?: string;
  inStock: boolean;
  category: string;
  weight?: string;
}

export default function ProductCard({ product }: { product: ProductProps }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addToCart } = useCart();

  const hasImage = product.imageUrl && product.imageUrl.startsWith('http');

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl || '',
      weight: product.weight || '',
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300 group relative flex flex-col h-full">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {product.originalPrice && product.price < product.originalPrice && (
          <span className="text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider"
            style={{ background: '#2e7d32' }}>
            Sale
          </span>
        )}
        {!product.inStock && (
          <span className="bg-gray-800 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider">
            Sold Out
          </span>
        )}
      </div>

      {/* Image Area */}
      <div className="relative h-56 bg-gray-50 flex items-center justify-center overflow-hidden">
        {hasImage ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <span className="text-7xl group-hover:scale-110 transition-transform duration-500">
            {CATEGORY_EMOJI[product.category] || '📦'}
          </span>
        )}
      </div>

      {/* Content Area */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-xs font-medium px-2 py-0.5 rounded-md" style={{ background: '#f0fdf4', color: '#2e7d32' }}>{product.category}</span>
          {product.weight && (
            <span className="text-xs text-gray-400">{product.weight}</span>
          )}
        </div>

        <h3 className="text-base font-bold text-gray-800 mb-2 line-clamp-2 min-h-[3rem]">
          <Link href={`/order?product=${product.id}`} className="hover:text-primary transition-colors">
            {product.name}
          </Link>
        </h3>

        {/* Price */}
        <div className="flex items-end gap-2 mb-4">
          <span className="text-xl font-bold text-gray-900">₹{product.price.toFixed(2)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-sm text-gray-400 line-through mb-0.5">₹{product.originalPrice.toFixed(2)}</span>
          )}
        </div>

        <div className="mt-auto pt-4 flex gap-3">
          {/* Quantity Selector */}
          <div className="flex items-center border border-gray-200 rounded bg-gray-50">
            <button
              className="px-3 py-2 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={!product.inStock}
            >
              -
            </button>
            <span className="w-8 text-center text-sm font-medium bg-white py-2 border-x border-gray-200">
              {quantity}
            </span>
            <button
              className="px-3 py-2 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50"
              onClick={() => setQuantity(quantity + 1)}
              disabled={!product.inStock}
            >
              +
            </button>
          </div>

          {/* Add to Cart Button */}
          <button
            onClick={handleAddToCart}
            className="flex-1 py-2 px-4 rounded text-sm font-bold uppercase tracking-wide transition-all"
            style={product.inStock
              ? { background: added ? '#166534' : '#2e7d32', color: 'white', boxShadow: '0 2px 8px rgba(46,125,50,0.25)' }
              : { background: '#d1d5db', color: '#9ca3af', cursor: 'not-allowed' }}
            disabled={!product.inStock}
          >
            {!product.inStock ? 'Sold Out' : added ? '✓ Added!' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
