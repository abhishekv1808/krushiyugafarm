'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import MapPicker from '@/components/MapPicker';
import Link from 'next/link';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

// ── Step indicator ─────────────────────────────────────────────────────────────
function Steps({ current }: { current: number }) {
  const steps = ['Delivery', 'Payment', 'Review'];
  return (
    <div className="flex items-center mb-10">
      {steps.map((label, i) => {
        const idx = i + 1;
        const done = idx < current;
        const active = idx === current;
        return (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
                style={{
                  background: done || active ? '#2e7d32' : '#e5e7eb',
                  color: done || active ? '#fff' : '#9ca3af',
                }}
              >
                {done ? '✓' : idx}
              </div>
              <span
                className="text-xs font-semibold"
                style={{ color: active ? '#2e7d32' : done ? '#388e3c' : '#9ca3af' }}
              >
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className="flex-1 h-0.5 mx-2"
                style={{ marginTop: '-14px', background: done ? '#2e7d32' : '#e5e7eb' }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── QR Payment Screen ───────────────────────────────────────────────────────────
function QRPaymentScreen({
  total,
  onBack,
  onPaid,
  screenshotFile,
  screenshotPreview,
  onScreenshotSelect,
  uploadingScreenshot,
}: {
  total: number;
  onBack: () => void;
  onPaid: () => void;
  screenshotFile: File | null;
  screenshotPreview: string;
  onScreenshotSelect: (file: File | null) => void;
  uploadingScreenshot: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const copyAmount = () => {
    navigator.clipboard.writeText(total.toFixed(2)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    onScreenshotSelect(file);
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
          <svg className="w-5 h-5" style={{ color: '#2e7d32' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
          </svg>
        </div>
        <div>
          <h2 className="text-lg font-bold text-dark font-heading">Scan &amp; Pay</h2>
          <p className="text-xs text-gray-400">Use any UPI app to scan and pay instantly</p>
        </div>
      </div>

      {/* Amount banner */}
      <div className="rounded-2xl p-4 text-center" style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)' }}>
        <p className="text-sm font-medium mb-1" style={{ color: 'rgba(255,255,255,0.85)' }}>Amount to Pay</p>
        <p className="text-4xl font-bold tracking-tight text-white">₹{total.toFixed(2)}</p>
        <button
          onClick={copyAmount}
          className="mt-3 text-xs font-semibold px-3 py-1 rounded-full transition-all"
          style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}
        >
          {copied ? '✓ Copied!' : 'Copy Amount'}
        </button>
      </div>

      {/* QR Code */}
      <div className="flex flex-col items-center gap-3">
        <p className="text-sm font-semibold text-dark">Krushiyuga Farm — UPI QR Code</p>
        <div className="rounded-2xl p-3" style={{ border: '2px solid #2e7d32', background: '#fff' }}>
          <Image
            src="/krushiyuga farm - QR Code image.png"
            alt="Krushiyuga Farm Payment QR Code"
            width={230}
            height={230}
            className="rounded-xl"
            priority
          />
        </div>
        <p className="text-xs text-center text-gray-500 max-w-xs">
          Open <strong>PhonePe · Google Pay · Paytm · BHIM</strong> → Scan QR → Enter{' '}
          <strong>₹{total.toFixed(2)}</strong> → Pay
        </p>
      </div>

      {/* UPI app icons */}
      <div className="flex justify-center gap-5">
        {/* PhonePe */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" className="w-full h-full">
              <rect width="40" height="40" rx="10" fill="#5F259F"/>
              <path fill="white" fillRule="evenodd" d="M15 29V12h7c3.3 0 6 2.7 6 6s-2.7 6-6 6h-4v5h-3zm3-8h4c1.7 0 3-1.3 3-3s-1.3-3-3-3h-4v6z"/>
            </svg>
          </div>
          <span className="text-xs text-gray-400">PhonePe</span>
        </div>
        {/* Google Pay */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" className="w-full h-full">
              <rect width="40" height="40" rx="10" fill="white"/>
              <path fill="#4285F4" d="M29.5 20.3c0-.7-.1-1.4-.2-2H20v3.5h5.3c-.2 1.1-.9 2.1-1.9 2.8v2.4h3.1c1.9-1.7 2.9-4.3 2.9-6.7z"/>
              <path fill="#34A853" d="M20 31c2.7 0 4.9-.9 6.5-2.4l-3.1-2.4c-.9.6-2 .9-3.4.9-2.6 0-4.8-1.7-5.6-4.1h-3.2v2.5C13.1 28.8 16.3 31 20 31z"/>
              <path fill="#FBBC05" d="M14.4 23c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2v-2.5h-3.2C10.4 17.9 10 19 10 20s.4 2.1 1.2 3l3.2-2.5z"/>
              <path fill="#EA4335" d="M20 13.9c1.5 0 2.8.5 3.8 1.5l2.8-2.8C24.9 11.9 22.6 11 20 11c-3.7 0-7 2.2-8.8 5.5l3.2 2.5c.8-2.4 3-4.1 5.6-4.1z"/>
            </svg>
          </div>
          <span className="text-xs text-gray-400">GPay</span>
        </div>
        {/* Paytm */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" className="w-full h-full">
              <rect width="40" height="40" rx="10" fill="#002970"/>
              <rect x="8" y="14" width="24" height="14" rx="3" fill="#00BAF2"/>
              <text x="20" y="24" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="9" fill="white" textAnchor="middle">paytm</text>
            </svg>
          </div>
          <span className="text-xs text-gray-400">Paytm</span>
        </div>
        {/* BHIM */}
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" className="w-full h-full">
              <rect width="40" height="40" rx="10" fill="#00569F"/>
              <text x="20" y="21" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="11" fill="white" textAnchor="middle">BHIM</text>
              <text x="20" y="31" fontFamily="Arial, sans-serif" fontSize="7" fontWeight="600" fill="#93C5FD" textAnchor="middle">UPI</text>
            </svg>
          </div>
          <span className="text-xs text-gray-400">BHIM</span>
        </div>
      </div>

      {/* Screenshot Upload — Required */}
      <div className="rounded-xl p-4 space-y-3" style={{ background: screenshotFile ? '#f0fdf4' : '#fffbeb', border: screenshotFile ? '1px solid #bbf7d0' : '1px solid #fde68a' }}>
        <div className="flex items-center gap-2">
          <span className="text-lg">📸</span>
          <div>
            <p className="text-sm font-semibold text-dark">
              Upload Payment Screenshot
              <span className="ml-1 text-red-500 text-xs font-bold">*Required</span>
            </p>
            <p className="text-xs" style={{ color: screenshotFile ? '#16a34a' : '#92400e' }}>
              {screenshotFile ? '✓ Screenshot ready — you can now confirm' : 'Upload your payment screenshot to proceed'}
            </p>
          </div>
        </div>

        {!screenshotPreview ? (
          <label className="flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed cursor-pointer transition-all hover:bg-amber-50"
            style={{ borderColor: '#fbbf24' }}>
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-sm font-medium text-gray-500">Choose Screenshot Image</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        ) : (
          <div className="flex items-center gap-3">
            <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0">
              <img src={screenshotPreview} alt="Payment screenshot" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-dark truncate">{screenshotFile?.name}</p>
              <p className="text-xs text-gray-400">{screenshotFile ? (screenshotFile.size / 1024).toFixed(0) + ' KB' : ''}</p>
            </div>
            <button
              type="button"
              onClick={() => onScreenshotSelect(null)}
              className="text-red-400 hover:text-red-600 text-xs font-bold px-2 py-1 rounded-lg hover:bg-red-50"
            >
              Remove
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 py-3 rounded-xl font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all"
        >
          ← Back
        </button>
        <button
          type="button"
          onClick={onPaid}
          disabled={uploadingScreenshot || !screenshotFile}
          className="flex-grow py-3 rounded-xl font-bold text-white transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)', boxShadow: '0 4px 14px rgba(46,125,50,0.3)' }}
        >
          {uploadingScreenshot ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Uploading…
            </>
          ) : !screenshotFile ? '📸 Upload Screenshot to Continue' : '✓ I have Paid — Confirm Order'}
        </button>
      </div>
    </div>
  );
}

// ── Main Checkout Form ──────────────────────────────────────────────────────────
function CheckoutForm() {
  const router = useRouter();
  const { user: authUser } = useAuth();
  const { cart, cartTotal, clearCart } = useCart();

  const [step, setStep] = useState(1);
  const [showQR, setShowQR] = useState(false);
  const [saving, setSaving] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [orderId, setOrderId] = useState('');
  const [confirmedTotal, setConfirmedTotal] = useState(0);

  // Screenshot upload state
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [uploadingScreenshot, setUploadingScreenshot] = useState(false);

  // Payment settings from server
  const [paymentSettings, setPaymentSettings] = useState({ codEnabled: true, onlineEnabled: true });
  const [settingsLoading, setSettingsLoading] = useState(true);

  // Delivery form state
  const [delivery, setDelivery] = useState({
    name: '',
    phone: '',
    altPhone: '',
    address: '',
    locationType: 'manual' as 'manual' | 'map',
    lat: 0,
    lng: 0,
  });

  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'online'>('cod');

  // Saved addresses from profile
  const [savedAddresses, setSavedAddresses] = useState<string[]>([]);

  // Fetch payment settings
  useEffect(() => {
    fetch(`${API_BASE}/api/settings/payment`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data) setPaymentSettings(data); })
      .catch(() => {})
      .finally(() => setSettingsLoading(false));
  }, []);

  // Auto-select first available method when settings load
  useEffect(() => {
    if (!settingsLoading) {
      if (!paymentSettings.codEnabled && paymentSettings.onlineEnabled) setPaymentMethod('online');
      else setPaymentMethod('cod');
    }
  }, [settingsLoading, paymentSettings]);

  // Pre-fill from user profile
  useEffect(() => {
    if (!authUser) return;
    fetch(`${API_BASE}/api/users/${authUser.id}`, { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          const addrs: string[] = data.addresses?.filter((a: string) => a.trim()) || [];
          setSavedAddresses(addrs);
          setDelivery((prev) => ({
            ...prev,
            name: data.name || authUser.name || '',
            phone: data.phoneNumber || '',
            address: addrs[0] || '',
          }));
        }
      })
      .catch(() => {});
  }, [authUser]);

  // Empty cart guard
  if (cart.length === 0 && !orderId) {
    return (
      <div className="max-w-md mx-auto text-center py-20">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="text-2xl font-bold text-dark mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-6">Add some products before checking out.</p>
        <Link href="/products" className="inline-block text-white font-bold px-8 py-3 rounded-xl" style={{ background: '#2e7d32' }}>
          Browse Products
        </Link>
      </div>
    );
  }

  const handleDeliveryNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
    setShowQR(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePaymentNext = () => {
    if (paymentMethod === 'online') {
      setShowQR(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setStep(3);
      setShowQR(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleScreenshotSelect = (file: File | null) => {
    setScreenshotFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setScreenshotPreview(url);
    } else {
      setScreenshotPreview('');
      setScreenshotUrl('');
    }
  };

  const handleQRPaid = async () => {
    // If user selected a screenshot, upload it first
    if (screenshotFile) {
      setUploadingScreenshot(true);
      try {
        const formData = new FormData();
        formData.append('screenshot', screenshotFile);
        const res = await fetch(`${API_BASE}/api/upload/screenshot`, {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          const data = await res.json();
          setScreenshotUrl(data.url);
        }
      } catch {
        // Upload failed — not blocking, continue anyway
        console.error('Screenshot upload failed');
      } finally {
        setUploadingScreenshot(false);
      }
    }
    setShowQR(false);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlaceOrder = async () => {
    setSaving(true);
    setOrderError('');
    const payload = {
      customerName: delivery.name,
      customerPhone: delivery.phone,
      customerAltPhone: delivery.altPhone || undefined,
      userId: authUser?.id || undefined,
      paymentMethod,
      paymentScreenshot: screenshotUrl || undefined,
      items: cart.map((item) => ({
        productId: item.id,
        productName: item.name,
        price: item.price,
        quantity: item.quantity,
        weight: item.weight,
      })),
      totalAmount: cartTotal,
      shippingAddress: {
        address: delivery.address,
        location: delivery.lat && delivery.lng ? { lat: delivery.lat, lng: delivery.lng } : undefined,
      },
    };
    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        setOrderId(data._id || data.id || 'confirmed');
        setConfirmedTotal(cartTotal);
        clearCart();
        setStep(4);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const data = await res.json();
        setOrderError(data.message || 'Failed to place order. Please try again.');
      }
    } catch {
      setOrderError('Unable to connect. Please check your connection.');
    } finally {
      setSaving(false);
    }
  };

  // ── Success ──
  if (step === 4) {
    return (
      <div className="max-w-lg mx-auto text-center py-10">
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center text-white text-3xl mx-auto mb-6"
          style={{ background: 'linear-gradient(135deg,#2e7d32,#66bb6a)' }}
        >
          ✓
        </div>
        <h2 className="text-3xl font-bold text-dark font-heading mb-2">Order Placed!</h2>
        <p className="text-gray-500 mb-2">
          Thank you, <span className="font-semibold text-dark">{delivery.name}</span>!
        </p>
        <p className="text-gray-500 mb-8">
          {paymentMethod === 'cod' ? 'We will call you on ' : 'Payment received! We will contact you on '}
          <span className="font-semibold text-dark">{delivery.phone}</span> to confirm delivery.
        </p>
        <div className="rounded-2xl p-5 mb-8 text-left space-y-2" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0' }}>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Payment</span>
            <span className="font-semibold text-dark">{paymentMethod === 'cod' ? '💵 Cash on Delivery' : '📱 Online (UPI)'}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total</span>
            <span className="font-bold text-lg" style={{ color: '#2e7d32' }}>₹{confirmedTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Deliver to</span>
            <span className="font-semibold text-dark text-right" style={{ maxWidth: '60%' }}>{delivery.address}</span>
          </div>
        </div>
        <div className="space-y-3">
          <button onClick={() => router.push('/my-orders')} className="w-full py-3 rounded-xl font-bold text-white" style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)' }}>
            View My Orders
          </button>
          <button onClick={() => router.push('/products')} className="w-full py-3 rounded-xl font-bold border border-gray-200 text-gray-700 hover:bg-gray-50">
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const grandTotal = cartTotal;

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-dark font-heading mb-2">Checkout</h1>
      <p className="text-sm text-gray-400 mb-8">{cart.length} item{cart.length !== 1 ? 's' : ''} in your cart</p>

      <Steps current={step} />

      {/* Two-column grid — inline style avoids Tailwind v4 responsive prefix issues */}
      <div className="checkout-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: '2rem', alignItems: 'start' }}>
        <style>{`@media(min-width:1024px){.checkout-grid{grid-template-columns:minmax(0,1fr) 320px!important}}`}</style>

        {/* ── LEFT COLUMN ── */}
        <div style={{ minWidth: 0 }}>

          {/* STEP 1: Delivery */}
          {step === 1 && (
            <form onSubmit={handleDeliveryNext} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
                  <svg className="w-5 h-5" style={{ color: '#2e7d32' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-dark font-heading">Delivery Details</h2>
                  <p className="text-xs text-gray-400">Where should we deliver your order?</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name <span className="text-red-400">*</span></label>
                  <input required value={delivery.name} onChange={(e) => setDelivery({ ...delivery, name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone Number <span className="text-red-400">*</span></label>
                  <input required type="tel" value={delivery.phone} onChange={(e) => setDelivery({ ...delivery, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Alternate Phone</label>
                  <input type="tel" value={delivery.altPhone} onChange={(e) => setDelivery({ ...delivery, altPhone: e.target.value })}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm focus:outline-none focus:bg-white transition-colors" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Delivery Address <span className="text-red-400">*</span></label>

                {/* Saved addresses from profile */}
                {savedAddresses.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-2 font-medium">📋 Your saved addresses</p>
                    <div className="space-y-2">
                      {savedAddresses.map((addr, idx) => (
                        <button key={idx} type="button"
                          onClick={() => setDelivery((prev) => ({ ...prev, address: addr, locationType: 'manual' }))}
                          className="w-full text-left rounded-xl border px-4 py-3 text-sm transition-all flex items-start gap-3"
                          style={delivery.address === addr
                            ? { borderColor: '#2e7d32', background: '#e8f5e9' }
                            : { borderColor: '#e5e7eb', background: '#f9fafb' }}>
                          <span className="mt-0.5 flex-shrink-0">
                            <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                              style={delivery.address === addr
                                ? { borderColor: '#2e7d32' }
                                : { borderColor: '#d1d5db' }}>
                              {delivery.address === addr && (
                                <span className="w-2 h-2 rounded-full" style={{ background: '#2e7d32' }} />
                              )}
                            </span>
                          </span>
                          <span className="flex-1" style={delivery.address === addr ? { color: '#2e7d32', fontWeight: 600 } : { color: '#374151' }}>
                            {addr}
                          </span>
                        </button>
                      ))}
                      <button type="button"
                        onClick={() => setDelivery((prev) => ({ ...prev, address: '', locationType: 'manual' }))}
                        className="w-full text-left rounded-xl border px-4 py-3 text-sm transition-all flex items-center gap-3"
                        style={delivery.address && !savedAddresses.includes(delivery.address)
                          ? { borderColor: '#2e7d32', background: '#e8f5e9' }
                          : { borderColor: '#e5e7eb', background: '#f9fafb' }}>
                        <span className="flex-shrink-0">
                          <span className="w-4 h-4 rounded-full border-2 flex items-center justify-center"
                            style={delivery.address && !savedAddresses.includes(delivery.address)
                              ? { borderColor: '#2e7d32' }
                              : { borderColor: '#d1d5db' }}>
                            {delivery.address && !savedAddresses.includes(delivery.address) && (
                              <span className="w-2 h-2 rounded-full" style={{ background: '#2e7d32' }} />
                            )}
                          </span>
                        </span>
                        <span className="flex-1" style={{ color: '#6b7280' }}>➕ Use a different address</span>
                      </button>
                    </div>
                    {savedAddresses.includes(delivery.address) && (
                      <p className="text-xs mt-2 ml-1" style={{ color: '#2e7d32' }}>✓ You can edit the selected address below if needed</p>
                    )}
                  </div>
                )}

                <div className="flex gap-2 mb-4">
                  {(['manual', 'map'] as const).map((type) => (
                    <button key={type} type="button" onClick={() => setDelivery({ ...delivery, locationType: type })}
                      className="flex-1 py-2 rounded-xl text-sm font-semibold border transition-all"
                      style={delivery.locationType === type
                        ? { background: '#2e7d32', color: '#fff', borderColor: '#2e7d32' }
                        : { background: '#fff', color: '#6b7280', borderColor: '#e5e7eb' }}>
                      {type === 'manual' ? '✏️ Type Address' : '📍 Pin on Map'}
                    </button>
                  ))}
                </div>
                {delivery.locationType === 'manual' && (
                  <textarea required rows={3} value={delivery.address}
                    onChange={(e) => setDelivery({ ...delivery, address: e.target.value })}
                    placeholder="House no., Street, Area, City, Pincode…"
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:bg-white transition-colors resize-none" />
                )}
                {delivery.locationType === 'map' && (
                  <div className="space-y-3">
                    <div className="rounded-xl overflow-hidden border border-gray-200">
                      <MapPicker
                        initialLat={delivery.lat || 12.9716} initialLng={delivery.lng || 77.5946}
                        onLocationSelect={(lat, lng) => setDelivery((p) => ({ ...p, lat, lng }))}
                        onAddressSelect={(addr) => setDelivery((p) => ({ ...p, address: addr }))}
                      />
                    </div>
                    <textarea rows={2} value={delivery.address}
                      onChange={(e) => setDelivery({ ...delivery, address: e.target.value })}
                      placeholder="Address auto-filled from map — edit if needed"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm focus:outline-none focus:bg-white transition-colors resize-none" />
                  </div>
                )}
              </div>

              <button type="submit" className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all active:scale-95"
                style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)', boxShadow: '0 4px 14px rgba(46,125,50,0.3)' }}>
                Continue to Payment
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </form>
          )}

          {/* STEP 2: Payment method selection */}
          {step === 2 && !showQR && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
                  <svg className="w-5 h-5" style={{ color: '#2e7d32' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-dark font-heading">Payment Method</h2>
                  <p className="text-xs text-gray-400">How would you like to pay?</p>
                </div>
              </div>

              {settingsLoading ? (
                <div className="flex items-center justify-center py-8 gap-2 text-gray-400 text-sm">
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Loading payment options…
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Cash on Delivery */}
                  {paymentSettings.codEnabled ? (
                    <label className="flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all"
                      style={paymentMethod === 'cod'
                        ? { borderColor: '#2e7d32', background: '#f0fdf4' }
                        : { borderColor: '#e5e7eb', background: '#fff' }}>
                      <input type="radio" name="payment" value="cod" checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')} className="w-4 h-4" style={{ accentColor: '#2e7d32' }} />
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl" style={{ background: '#f0fdf4' }}>💵</div>
                      <div className="flex-1">
                        <p className="font-bold text-dark text-sm">Cash on Delivery</p>
                        <p className="text-xs text-gray-400">Pay when your order arrives at your door</p>
                      </div>
                      <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ color: '#16a34a', background: '#f0fdf4' }}>Recommended</span>
                    </label>
                  ) : (
                    <div className="flex items-center gap-4 p-4 rounded-xl border-2 opacity-40" style={{ borderColor: '#e5e7eb', background: '#f9fafb' }}>
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xl">💵</div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-400 text-sm">Cash on Delivery</p>
                        <p className="text-xs text-gray-400">Currently unavailable</p>
                      </div>
                      <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-full">Disabled</span>
                    </div>
                  )}

                  {/* Online / UPI */}
                  {paymentSettings.onlineEnabled ? (
                    <label className="flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all"
                      style={paymentMethod === 'online'
                        ? { borderColor: '#2e7d32', background: '#f0fdf4' }
                        : { borderColor: '#e5e7eb', background: '#fff' }}>
                      <input type="radio" name="payment" value="online" checked={paymentMethod === 'online'}
                        onChange={() => setPaymentMethod('online')} className="w-4 h-4" style={{ accentColor: '#2e7d32' }} />
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center text-xl" style={{ background: '#eff6ff' }}>📱</div>
                      <div className="flex-1">
                        <p className="font-bold text-dark text-sm">Online Payment (UPI / QR)</p>
                        <p className="text-xs text-gray-400">PhonePe · Google Pay · Paytm · BHIM</p>
                      </div>
                      <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ color: '#1d4ed8', background: '#eff6ff' }}>Instant</span>
                    </label>
                  ) : (
                    <div className="flex items-center gap-4 p-4 rounded-xl border-2 opacity-40" style={{ borderColor: '#e5e7eb', background: '#f9fafb' }}>
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xl">📱</div>
                      <div className="flex-1">
                        <p className="font-bold text-gray-400 text-sm">Online Payment</p>
                        <p className="text-xs text-gray-400">Currently unavailable</p>
                      </div>
                      <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-1 rounded-full">Disabled</span>
                    </div>
                  )}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setStep(1)}
                  className="flex-1 py-3 rounded-xl font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all">
                  ← Back
                </button>
                <button type="button" onClick={handlePaymentNext} disabled={settingsLoading}
                  className="flex-grow py-3 rounded-xl font-bold text-white transition-all active:scale-95 disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)', boxShadow: '0 4px 14px rgba(46,125,50,0.3)' }}>
                  {paymentMethod === 'online' ? '📱 Proceed to Pay →' : 'Review Order →'}
                </button>
              </div>
            </div>
          )}

          {/* QR Payment Screen */}
          {step === 2 && showQR && (
            <QRPaymentScreen
              total={grandTotal}
              onBack={() => setShowQR(false)}
              onPaid={handleQRPaid}
              screenshotFile={screenshotFile}
              screenshotPreview={screenshotPreview}
              onScreenshotSelect={handleScreenshotSelect}
              uploadingScreenshot={uploadingScreenshot}
            />
          )}

          {/* STEP 3: Review */}
          {step === 3 && (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
                  <svg className="w-5 h-5" style={{ color: '#2e7d32' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-dark font-heading">Review Your Order</h2>
                  <p className="text-xs text-gray-400">Check everything before confirming</p>
                </div>
              </div>

              {/* Delivery summary */}
              <div className="rounded-xl border border-gray-100 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                  <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Delivery To</span>
                  <button onClick={() => setStep(1)} className="text-xs font-semibold hover:underline" style={{ color: '#2e7d32' }}>Edit</button>
                </div>
                <div className="px-4 py-3 space-y-1">
                  <p className="font-semibold text-dark text-sm">{delivery.name}</p>
                  <p className="text-sm text-gray-500">{delivery.phone}{delivery.altPhone ? ` / ${delivery.altPhone}` : ''}</p>
                  <p className="text-sm text-gray-500">{delivery.address}</p>
                </div>
              </div>

              {/* Payment summary */}
              <div className="rounded-xl border border-gray-100 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                  <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Payment</span>
                  <button onClick={() => { setStep(2); setShowQR(false); }} className="text-xs font-semibold hover:underline" style={{ color: '#2e7d32' }}>Edit</button>
                </div>
                <div className="px-4 py-3 flex items-center gap-3">
                  <span>{paymentMethod === 'cod' ? '💵' : '📱'}</span>
                  <p className="text-sm font-semibold text-dark">
                    {paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment (UPI / QR)'}
                  </p>
                  {paymentMethod === 'online' && (
                    <span className="ml-auto text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#dcfce7', color: '#16a34a' }}>
                      ✓ Paid
                    </span>
                  )}
                </div>
                {/* Screenshot preview */}
                {paymentMethod === 'online' && screenshotPreview && (
                  <div className="px-4 pb-3 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0">
                      <img src={screenshotPreview} alt="Payment screenshot" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-600">📸 Payment screenshot attached</p>
                      <p className="text-xs text-gray-400">{screenshotFile?.name}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Items */}
              <div className="rounded-xl border border-gray-100 overflow-hidden">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                  <span className="text-xs font-bold uppercase tracking-widest text-gray-500">Items ({cart.length})</span>
                </div>
                <div className="divide-y divide-gray-50">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 px-4 py-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0 border border-gray-100">
                        {item.imageUrl && item.imageUrl.startsWith('http') ? (
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl">{item.imageUrl || '📦'}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-dark truncate">{item.name}</p>
                        <p className="text-xs text-gray-400">{item.weight} × {item.quantity}</p>
                      </div>
                      <span className="font-bold text-sm" style={{ color: '#2e7d32' }}>
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {orderError && (
                <div className="p-3 rounded-xl text-sm flex gap-2" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c' }}>
                  <span>⚠️</span><span>{orderError}</span>
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setStep(2); setShowQR(false); }}
                  className="flex-1 py-3 rounded-xl font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all">
                  ← Back
                </button>
                <button type="button" onClick={handlePlaceOrder} disabled={saving}
                  className="flex-grow py-3 rounded-xl font-bold text-white transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)', boxShadow: '0 4px 14px rgba(46,125,50,0.3)' }}>
                  {saving ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Placing Order…
                    </>
                  ) : '✓ Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── RIGHT COLUMN: Order Summary ── */}
        <div style={{ width: '100%' }}>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6" style={{ position: 'sticky', top: '96px' }}>
            <h3 className="text-base font-bold text-dark font-heading mb-4">Order Summary</h3>
            <div className="space-y-3 mb-5">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0 border border-gray-100">
                    {item.imageUrl && item.imageUrl.startsWith('http') ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-lg">{item.imageUrl || '📦'}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-dark truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">× {item.quantity}</p>
                  </div>
                  <span className="text-sm font-bold text-gray-700">₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span><span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>Shipping</span><span className="font-medium" style={{ color: '#16a34a' }}>Free</span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                <span className="font-bold text-dark">Total</span>
                <span className="text-xl font-bold" style={{ color: '#2e7d32' }}>₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* QR hint when online selected on step 2 */}
            {step === 2 && paymentMethod === 'online' && !showQR && (
              <div className="mt-4 rounded-xl p-3 text-center" style={{ background: '#eff6ff', border: '1px solid #bfdbfe' }}>
                <p className="text-xs font-semibold text-blue-700">📱 QR code shown on next screen</p>
              </div>
            )}

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Secure Checkout • 100% Fresh Guarantee
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-6">
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="w-10 h-10 rounded-full animate-spin" style={{ border: '4px solid #e5e7eb', borderTopColor: '#2e7d32' }} />
        </div>
      }>
        <CheckoutForm />
      </Suspense>
    </div>
  );
}
