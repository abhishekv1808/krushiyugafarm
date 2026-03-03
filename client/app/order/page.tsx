'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import MapPicker from '@/components/MapPicker';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  weight?: string;
  inStock: boolean;
}

function OrderForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productId = searchParams.get('product');
  const { user: authUser } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    altPhone: '',
    productId: productId || '',
    quantity: 1,
    address: '',
    locationType: 'manual',
    lat: 0,
    lng: 0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/products`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.filter((p: Product) => p.inStock));
        }
      } catch (err) {
        console.error('Failed to fetch products:', err);
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, []);

  useEffect(() => {
    if (productId) {
      setFormData(prev => ({ ...prev, productId }));
    }
  }, [productId]);

  useEffect(() => {
    if (!authUser) return;
    fetch(`${API_BASE}/api/users/${authUser.id}`, { credentials: 'include' })
      .then((r) => r.ok ? r.json() : null)
      .then((userData) => {
        if (userData) {
          setFormData(prev => ({
            ...prev,
            name: userData.name || prev.name,
            phone: userData.phoneNumber || prev.phone,
            address: userData.addresses && userData.addresses.length > 0
              ? userData.addresses[0]
              : prev.address,
          }));
        }
      })
      .catch(() => {});
  }, [authUser]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const selectedProduct = products.find(p => p._id === formData.productId);
    if (!selectedProduct) {
      setError('Please select a product.');
      setIsLoading(false);
      return;
    }

    const orderPayload = {
      customerName: formData.name,
      customerPhone: formData.phone,
      customerAltPhone: formData.altPhone || undefined,
      userId: authUser?.id || undefined,
      items: [{
        productId: selectedProduct._id,
        productName: selectedProduct.name,
        price: selectedProduct.price,
        quantity: formData.quantity,
      }],
      totalAmount: selectedProduct.price * formData.quantity,
      shippingAddress: {
        address: formData.address,
        location: formData.lat && formData.lng
          ? { lat: formData.lat, lng: formData.lng }
          : undefined,
      },
    };

    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(orderPayload),
      });

      if (res.ok) {
        setSuccess(true);
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to place order. Please try again.');
      }
    } catch (err) {
      console.error('Order submission error:', err);
      setError('Unable to connect to server. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-sm text-center">
        <div className="text-5xl mb-4">✅</div>
        <h2 className="text-2xl font-bold text-dark mb-2 font-heading">Order Placed!</h2>
        <p className="text-gray-600 mb-6">
          Thank you for your order. We will contact you shortly for confirmation and delivery.
        </p>
        <Button onClick={() => router.push('/my-orders')} fullWidth>
          View My Orders
        </Button>
      </div>
    );
  }

  const selectedProduct = products.find(p => p._id === formData.productId);
  const totalPrice = selectedProduct ? selectedProduct.price * formData.quantity : 0;

  return (
    <div className="max-w-3xl mx-auto bg-white p-8 md:p-10 rounded-xl shadow-sm border border-gray-100 font-sans">
      <h1 className="text-3xl font-bold text-dark mb-8 font-heading">Place Your Order</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Product Selection */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">1. Product Details</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Select Product</label>
            <select
              className="block w-full rounded-lg border-gray-200 bg-gray-50 shadow-sm focus:border-primary focus:ring-primary sm:text-sm px-4 py-3 focus:bg-white transition-colors"
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              required
            >
              <option value="">-- Select a Product --</option>
              {loadingProducts ? (
                <option disabled>Loading products…</option>
              ) : (
                products.map(p => (
                  <option key={p._id} value={p._id}>{p.name}{p.weight ? ` (${p.weight})` : ''} - ₹{p.price}</option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setFormData(prev => ({ ...prev, quantity: Math.max(1, prev.quantity - 1) }))}
                disabled={!formData.productId}
              >
                -
              </button>
              <span className={`text-xl font-bold w-12 text-center text-dark ${!formData.productId ? 'opacity-50' : ''}`}>{formData.quantity}</span>
              <button
                type="button"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-xl font-bold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => setFormData(prev => ({ ...prev, quantity: prev.quantity + 1 }))}
                disabled={!formData.productId}
              >
                +
              </button>
            </div>
          </div>

          {selectedProduct && (
            <div className="bg-green-50 p-4 rounded-lg flex justify-between items-center border border-green-100">
              <span className="font-medium text-green-800">Total Amount:</span>
              <span className="text-2xl font-bold text-primary">₹{totalPrice}</span>
            </div>
          )}
        </div>

        {/* Contact Details */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">2. Contact Details</h3>
          <Input
            label="Full Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            className="bg-gray-50 border-gray-200 focus:bg-white transition-colors"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Phone Number"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
              className="bg-gray-50 border-gray-200 focus:bg-white transition-colors"
            />
            <Input
              label="Alternate Phone (Optional)"
              type="tel"
              value={formData.altPhone}
              onChange={(e) => setFormData({ ...formData, altPhone: e.target.value })}
              className="bg-gray-50 border-gray-200 focus:bg-white transition-colors"
            />
          </div>
        </div>

        {/* Delivery Location */}
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-100 pb-2">3. Delivery Location</h3>

          <div className="flex gap-3 mb-4">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, locationType: 'manual' })}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg border transition-all shadow-sm ${
                formData.locationType === 'manual'
                  ? 'bg-[#388E3C] text-white border-[#388E3C] hover:bg-[#2E7D32]'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              Manual Address
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, locationType: 'map' })}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg border transition-all shadow-sm ${
                formData.locationType === 'map'
                  ? 'bg-[#388E3C] text-white border-[#388E3C] hover:bg-[#2E7D32]'
                  : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
            >
              Pin on Map
            </button>
          </div>

          {formData.locationType === 'manual' && (
            <textarea
              className="block w-full rounded-lg border-gray-200 bg-gray-50 shadow-sm focus:border-primary focus:ring-primary sm:text-sm px-4 py-3 focus:bg-white transition-colors"
              rows={3}
              placeholder="Enter your full address with landmark..."
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              required
            />
          )}

          {formData.locationType === 'map' && (
            <div className="space-y-4">
              <div className="p-1 border border-gray-200 rounded-lg shadow-sm">
                <MapPicker
                  initialLat={formData.lat || 12.9716}
                  initialLng={formData.lng || 77.5946}
                  onLocationSelect={(lat: number, lng: number) => {
                    setFormData(prev => ({ ...prev, lat, lng }));
                  }}
                  onAddressSelect={(address: string) => {
                    setFormData(prev => ({ ...prev, address }));
                  }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Selected Location Address</label>
                <textarea
                  className="block w-full rounded-lg border-gray-200 bg-gray-50 shadow-sm focus:border-primary focus:ring-primary sm:text-sm px-4 py-3 focus:bg-white transition-colors"
                  rows={3}
                  placeholder="Location address will appear here..."
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
                {formData.lat !== 0 && (
                  <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
                    <span>📍</span> Coordinates: {formData.lat.toFixed(6)}, {formData.lng.toFixed(6)}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="pt-6">
          <Button type="submit" fullWidth size="lg" isLoading={isLoading} className="shadow-md hover:shadow-lg transform transition-all active:scale-95 font-bold text-lg py-4">
            Confirm Order
          </Button>
          <p className="text-center text-xs text-gray-500 mt-3">
            Payment will be collected upon delivery.
          </p>
        </div>
      </form>
    </div>
  );
}

export default function OrderPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Suspense fallback={<div>Loading...</div>}>
        <OrderForm />
      </Suspense>
    </div>
  );
}
