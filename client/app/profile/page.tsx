'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/ui/Input';
import MapPicker from '@/components/MapPicker';

const API_base_url = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  weight?: string;
}

interface Order {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  paymentMethod?: string;
  createdAt: string;
  shippingAddress?: { address?: string };
}

const getStatusStyle = (status: string) => {
  switch (status) {
    case 'Delivered': return { bg: '#dcfce7', color: '#166534', icon: '✓' };
    case 'Processing': return { bg: '#dbeafe', color: '#1e40af', icon: '⚙️' };
    case 'Cancelled': return { bg: '#fee2e2', color: '#991b1b', icon: '✕' };
    default: return { bg: '#fef9c3', color: '#854d0e', icon: '⏳' }; // Pending
  }
};

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'addresses' | 'orders'>('info');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [addresses, setAddresses] = useState<string[]>([]);

  // Orders State
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  // Auth Check + load profile
  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login'); return; }

    setEmail(user.email);
    setName(user.name);

    fetch(`${API_base_url}/api/users/${user.id}`, { credentials: 'include' })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data) {
          setName(data.name || user.name);
          setEmail(data.email || user.email);
          setPhoneNumber(data.phoneNumber || '');
          setAddresses(data.addresses || []);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, authLoading, router]);

  // Fetch orders when orders tab is activated
  useEffect(() => {
    if (activeTab !== 'orders' || !user) return;
    setOrdersLoading(true);
    fetch(`${API_base_url}/api/orders/user/${user.id}`, { credentials: 'include' })
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setOrders(data))
      .catch(() => {})
      .finally(() => setOrdersLoading(false));
  }, [activeTab, user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch(`${API_base_url}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user?.id, phoneNumber, name, email, addresses }),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      } else {
        setMessage({ type: 'error', text: 'Failed to update profile.' });
      }
    } catch {
      setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    router.push('/login');
  };

  const addAddress = (addr: string) => {
    if (addr && !addresses.includes(addr)) {
      setAddresses((prev) => [...prev, addr]);
    }
  };

  const removeAddress = (index: number) => {
    setAddresses((prev) => prev.filter((_, i) => i !== index));
  };

  // Initials for avatar
  const initials = name
    ? name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : email?.[0]?.toUpperCase() ?? '?';

  if (loading || authLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Loading your profile…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* ── Hero Card ── */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Banner */}
          <div className="relative h-28" style={{ background: 'linear-gradient(135deg, #2e7d32 0%, #43a047 60%, #66bb6a 100%)' }}>
            {/* decorative circles */}
            <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full" style={{ background: 'rgba(255,255,255,0.12)' }} />
            <div className="absolute top-4 right-16 w-16 h-16 rounded-full" style={{ background: 'rgba(255,255,255,0.10)' }} />
            <div className="absolute -bottom-4 left-24 w-20 h-20 rounded-full" style={{ background: 'rgba(255,255,255,0.10)' }} />
          </div>

          <div className="px-6 pb-6">
            {/* Avatar row */}
            <div className="flex items-end justify-between -mt-12 mb-4">
              <div className="relative">
                <div
                  className="w-24 h-24 rounded-full text-white text-3xl font-bold flex items-center justify-center ring-4 ring-white shadow-lg select-none"
                  style={{ background: 'linear-gradient(135deg, #2e7d32 0%, #66bb6a 100%)' }}
                >
                  {initials}
                </div>
                <div className="absolute bottom-1 right-1 w-4 h-4 rounded-full ring-2 ring-white" style={{ background: '#4caf50' }} title="Active" />
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 hover:bg-red-50 font-medium transition-all px-3 py-1.5 rounded-lg border border-transparent hover:border-red-100"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </button>
            </div>

            <h1 className="text-2xl font-bold text-dark font-heading leading-tight">{name || 'Your Name'}</h1>
            <p className="text-gray-500 text-sm mt-0.5">{email}</p>
            {phoneNumber && (
              <p className="text-gray-400 text-xs mt-1.5 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498A1 1 0 0121 15.72V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                {phoneNumber}
              </p>
            )}

            {/* Stats strip */}
            <div className="flex gap-6 mt-4 pt-4 border-t border-gray-100">
              <div className="text-center">
                <p className="text-xl font-bold text-primary">{addresses.length}</p>
                <p className="text-xs text-gray-400">Saved Addresses</p>
              </div>
              <div className="w-px bg-gray-100" />
              <div className="text-center">
                <p className="text-xl font-bold text-primary">{orders.length}</p>
                <p className="text-xs text-gray-400">Orders</p>
              </div>
              <div className="w-px bg-gray-100" />
              <div className="text-center">
                <p className="text-xl font-bold text-primary">✓</p>
                <p className="text-xs text-gray-400">Verified</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-100 shadow-sm p-1">
          {([
            { id: 'info', label: 'Personal Info', icon: '👤' },
            { id: 'addresses', label: 'My Addresses', icon: '📍', count: addresses.length },
            { id: 'orders', label: 'My Orders', icon: '📦', count: orders.length },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-gray-500 hover:text-dark hover:bg-gray-50'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
              {'count' in tab && tab.count > 0 && (
                <span
                  className="text-xs px-1.5 py-0.5 rounded-full font-bold"
                  style={activeTab === tab.id
                    ? { background: 'rgba(255,255,255,0.25)', color: '#fff' }
                    : { background: '#e8f5e9', color: '#2e7d32' }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ── Personal Info Tab ── */}
        {activeTab === 'info' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
                <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-dark font-heading leading-tight">Personal Information</h2>
                <p className="text-xs text-gray-400">Update your name, email and phone</p>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                />
                <Input
                  label="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  type="email"
                  placeholder="Enter your email"
                />
                <Input
                  label="Phone Number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>

              {message && (
                <div className={`flex items-center gap-2 p-3 rounded-lg text-sm font-medium ${
                  message.type === 'success'
                    ? 'bg-green-50 text-green-700 border border-green-100'
                    : 'bg-red-50 text-red-700 border border-red-100'
                }`}>
                  <span>{message.type === 'success' ? '✅' : '⚠️'}</span>
                  <span>{message.text}</span>
                </div>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 bg-primary hover:bg-green-700 active:scale-95 disabled:opacity-60 text-white font-semibold px-8 py-2.5 rounded-xl transition-all"
                  style={{ boxShadow: '0 1px 6px rgba(46,125,50,0.25)' }}
                >
                  {saving ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Saving…
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Save Changes
                    </>
                  )}
                </button>
                <span className="text-xs text-gray-400">Changes are saved to your account</span>
              </div>
            </form>
          </div>
        )}

        {/* ── Addresses Tab ── */}
        {activeTab === 'addresses' && (
          <div className="space-y-4">

            {/* Saved list */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
                    <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-dark font-heading leading-tight">Saved Addresses</h2>
                    <p className="text-xs text-gray-400">{addresses.length} address{addresses.length !== 1 ? 'es' : ''} saved</p>
                  </div>
                </div>
              </div>

              {addresses.length === 0 ? (
                <div className="flex flex-col items-center py-10 text-gray-300 gap-3">
                  <svg className="w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                      d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-400">No addresses saved yet</p>
                    <p className="text-xs text-gray-300 mt-0.5">Use the map below to pin your delivery location</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {addresses.map((addr, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 p-4 rounded-xl border transition-all group"
                      style={{ background: '#f9fafb', borderColor: '#f3f4f6' }}
                      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = '#f0fdf4'; (e.currentTarget as HTMLDivElement).style.borderColor = '#bbf7d0'; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = '#f9fafb'; (e.currentTarget as HTMLDivElement).style.borderColor = '#f3f4f6'; }}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg text-primary flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5" style={{ background: '#e8f5e9' }}>
                          {idx + 1}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs text-gray-400 mb-0.5 font-medium uppercase tracking-wide">Address {idx + 1}</p>
                          <span className="text-sm text-gray-700 leading-snug">{addr}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAddress(idx)}
                        className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
                        title="Remove address"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Map picker */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-1">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-dark font-heading leading-tight">Pin on Map</h2>
                  <p className="text-xs text-gray-400">Click anywhere or use &quot;Detect Location&quot; to auto-fill</p>
                </div>
              </div>
              <div className="mt-4">
                <MapPicker
                  onLocationSelect={() => {}}
                  onAddressSelect={(addr) => {
                    addAddress(addr);
                    setMessage({ type: 'success', text: 'Address added! Click "Save Addresses" to keep it.' });
                  }}
                />
              </div>
            </div>

            {/* Save button */}
            <div className="flex items-center gap-4">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 bg-primary hover:bg-green-700 active:scale-95 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition-all"
                style={{ boxShadow: '0 1px 6px rgba(46,125,50,0.25)' }}
              >
                {saving ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Saving…
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                    </svg>
                    Save Addresses
                  </>
                )}
              </button>
            </div>

            {message && (
              <div className={`flex items-center gap-2 p-3 rounded-lg text-sm font-medium ${
                message.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-100'
                  : 'bg-red-50 text-red-700 border border-red-100'
              }`}>
                <span>{message.type === 'success' ? '✅' : '⚠️'}</span>
                <span>{message.text}</span>
              </div>
            )}
          </div>
        )}

        {/* ── Orders Tab ── */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#e8f5e9' }}>
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-lg font-bold text-dark font-heading leading-tight">Order History</h2>
                  <p className="text-xs text-gray-400">{orders.length} order{orders.length !== 1 ? 's' : ''} placed</p>
                </div>
              </div>

              {ordersLoading ? (
                <div className="flex flex-col items-center py-12 gap-3">
                  <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-gray-400 text-sm">Loading your orders…</p>
                </div>
              ) : orders.length === 0 ? (
                <div className="flex flex-col items-center py-12 text-gray-300 gap-3">
                  <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-400">No orders yet</p>
                    <p className="text-xs text-gray-300 mt-0.5">Your order history will appear here</p>
                  </div>
                  <a href="/products"
                    className="mt-3 inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white transition-all"
                    style={{ background: '#2e7d32' }}>
                    🛒 Start Shopping
                  </a>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const statusStyle = getStatusStyle(order.status);
                    const isExpanded = expandedOrder === order._id;
                    const orderDate = new Date(order.createdAt);
                    return (
                      <div key={order._id}
                        className="rounded-xl border transition-all overflow-hidden"
                        style={{ borderColor: isExpanded ? '#bbf7d0' : '#f3f4f6' }}>
                        {/* Order Header — always visible */}
                        <button
                          type="button"
                          onClick={() => setExpandedOrder(isExpanded ? null : order._id)}
                          className="w-full text-left px-4 py-3.5 flex items-center gap-3 hover:bg-gray-50 transition-colors"
                        >
                          {/* Status dot */}
                          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm"
                            style={{ background: statusStyle.bg, color: statusStyle.color }}>
                            {statusStyle.icon}
                          </div>

                          {/* Order info */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-dark">
                                #{order._id.slice(-6).toUpperCase()}
                              </span>
                              <span className="text-xs font-semibold px-2 py-0.5 rounded-full"
                                style={{ background: statusStyle.bg, color: statusStyle.color }}>
                                {order.status}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {orderDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                              {' · '}
                              {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                            </p>
                          </div>

                          {/* Total + chevron */}
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-sm font-bold" style={{ color: '#2e7d32' }}>
                              ₹{order.totalAmount.toFixed(2)}
                            </span>
                            <svg className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                              fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                            </svg>
                          </div>
                        </button>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="px-4 pb-4 border-t border-gray-100">
                            {/* Items list */}
                            <div className="mt-3 space-y-2">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between py-2 px-3 rounded-lg" style={{ background: '#f9fafb' }}>
                                  <div className="min-w-0">
                                    <p className="text-sm font-medium text-dark truncate">{item.productName}</p>
                                    <p className="text-xs text-gray-400">
                                      Qty: {item.quantity} × ₹{item.price.toFixed(2)}
                                      {item.weight ? ` · ${item.weight}` : ''}
                                    </p>
                                  </div>
                                  <span className="text-sm font-semibold text-dark flex-shrink-0 ml-3">
                                    ₹{(item.price * item.quantity).toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>

                            {/* Summary */}
                            <div className="mt-3 pt-3 border-t border-gray-100 space-y-1.5">
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-400">Payment</span>
                                <span className="font-medium text-dark">
                                  {order.paymentMethod === 'online' ? '📱 Online (UPI)' : '💵 Cash on Delivery'}
                                </span>
                              </div>
                              {order.shippingAddress?.address && (
                                <div className="flex justify-between text-xs gap-4">
                                  <span className="text-gray-400 flex-shrink-0">Deliver to</span>
                                  <span className="font-medium text-dark text-right">{order.shippingAddress.address}</span>
                                </div>
                              )}
                              <div className="flex justify-between text-xs">
                                <span className="text-gray-400">Order Date</span>
                                <span className="font-medium text-dark">
                                  {orderDate.toLocaleDateString('en-IN', {
                                    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
                                    hour: '2-digit', minute: '2-digit'
                                  })}
                                </span>
                              </div>
                              <div className="flex justify-between items-center pt-2 border-t border-dashed border-gray-200">
                                <span className="text-sm font-semibold text-gray-500">Total</span>
                                <span className="text-lg font-bold" style={{ color: '#2e7d32' }}>₹{order.totalAmount.toFixed(2)}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
