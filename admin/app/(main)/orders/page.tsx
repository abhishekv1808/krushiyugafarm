'use client';

import { useState, useEffect, useMemo } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
}

interface Order {
  _id: string;
  customerName: string;
  customerPhone: string;
  customerAltPhone?: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  paymentMethod?: string;
  paymentScreenshot?: string;
  shippingAddress?: { address?: string; location?: { lat: number; lng: number } };
  createdAt: string;
}

/* ── Status helpers ───────────────────────────────────────────────── */
const statusConfig: Record<string, { bg: string; text: string; dot: string; label: string }> = {
  Pending:    { bg: '#fef9c3', text: '#92400e', dot: '#f59e0b', label: 'Pending' },
  Processing: { bg: '#dbeafe', text: '#1e40af', dot: '#3b82f6', label: 'Processing' },
  Delivered:  { bg: '#dcfce7', text: '#166534', dot: '#22c55e', label: 'Delivered' },
  Cancelled:  { bg: '#fee2e2', text: '#991b1b', dot: '#ef4444', label: 'Cancelled' },
};

function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status] || statusConfig.Pending;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
      style={{ background: cfg.bg, color: cfg.text }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
      {cfg.label}
    </span>
  );
}

/* ── Stat card ────────────────────────────────────────────────────── */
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

/* ══════════════════════════════════════════════════════════════════ */
export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showScreenshot, setShowScreenshot] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');

  const getToken = () => localStorage.getItem('admin_token') || '';

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.ok) setOrders(await res.json());
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  /* ── Filters ─────────────────────────────────────────────────── */
  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (paymentFilter !== 'all' && (o.paymentMethod || 'cod') !== paymentFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const matchId = o._id.toLowerCase().includes(q);
        const matchName = o.customerName.toLowerCase().includes(q);
        const matchPhone = o.customerPhone.includes(q);
        if (!matchId && !matchName && !matchPhone) return false;
      }
      return true;
    });
  }, [orders, statusFilter, paymentFilter, search]);

  /* ── Stats ───────────────────────────────────────────────────── */
  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === 'Pending').length;
    const delivered = orders.filter((o) => o.status === 'Delivered').length;
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((s, o) => s + o.totalAmount, 0);
    return { total, pending, delivered, revenue };
  }, [orders]);

  /* ── Status change ───────────────────────────────────────────── */
  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`${API_BASE}/api/orders/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setOrders((prev) => prev.map((o) => (o._id === id ? { ...o, status: newStatus } : o)));
        if (selectedOrder?._id === id) setSelectedOrder((p) => (p ? { ...p, status: newStatus } : null));
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  /* ── Loading ─────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full animate-spin" style={{ border: '3px solid #e5e7eb', borderTopColor: '#2e7d32' }} />
          <p className="text-sm text-gray-400 font-medium">Loading orders…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        .order-grid{display:grid;grid-template-columns:repeat(1,1fr);gap:1rem}
        @media(min-width:640px){.order-grid{grid-template-columns:repeat(2,1fr)}}
        @media(min-width:1024px){.order-grid{grid-template-columns:repeat(4,1fr)}}
        .orders-table-wrap{overflow-x:auto}
        .detail-grid{display:grid;grid-template-columns:1fr;gap:1.5rem}
        @media(min-width:768px){.detail-grid{grid-template-columns:1fr 1fr}}
      `}</style>

      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <button
            onClick={() => { setLoading(true); fetchOrders(); }}
            className="flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            Refresh
          </button>
        </div>
        <p className="text-sm text-gray-400">Manage and track all customer orders</p>
      </div>

      {/* ── Stat Cards ──────────────────────────────────────────── */}
      <div className="order-grid mb-8">
        <StatCard icon="📦" label="Total Orders" value={stats.total} color="#6366f1" />
        <StatCard icon="⏳" label="Pending" value={stats.pending} color="#f59e0b" />
        <StatCard icon="✅" label="Delivered" value={stats.delivered} color="#22c55e" />
        <StatCard icon="💰" label="Revenue" value={`₹${stats.revenue.toLocaleString('en-IN')}`} color="#2e7d32" />
      </div>

      {/* ── Filters Bar ─────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-6 flex flex-wrap gap-3 items-center" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        {/* Search */}
        <div className="relative flex-1" style={{ minWidth: '200px' }}>
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, phone, or ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:bg-white focus:ring-2 transition-all"
          />
        </div>

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 focus:outline-none focus:bg-white"
        >
          <option value="all">All Status</option>
          <option value="Pending">⏳ Pending</option>
          <option value="Processing">🔄 Processing</option>
          <option value="Delivered">✅ Delivered</option>
          <option value="Cancelled">❌ Cancelled</option>
        </select>

        {/* Payment filter */}
        <select
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-gray-50 focus:outline-none focus:bg-white"
        >
          <option value="all">All Payments</option>
          <option value="cod">💵 COD</option>
          <option value="online">📱 UPI</option>
        </select>

        {/* Result count */}
        <span className="text-xs font-medium text-gray-400 ml-auto">
          {filtered.length} of {orders.length} orders
        </span>
      </div>

      {/* ── Orders Table ────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-gray-400 font-medium">No orders found</p>
            <p className="text-xs text-gray-300 mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="orders-table-wrap">
            <table className="w-full">
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Order</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Items</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Payment</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((order, idx) => (
                  <tr
                    key={order._id}
                    className="group cursor-pointer transition-colors hover:bg-gray-50"
                    style={{ borderBottom: idx < filtered.length - 1 ? '1px solid #f1f5f9' : 'none' }}
                    onClick={() => { setSelectedOrder(order); }}
                  >
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm font-bold" style={{ color: '#2e7d32' }}>#{order._id.slice(-6).toUpperCase()}</span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="text-sm font-semibold text-gray-900">{order.customerName}</p>
                      <p className="text-xs text-gray-400">{order.customerPhone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="text-sm text-gray-600">
                        {order.items.length === 1 ? (
                          <span>{order.items[0].productName} <span className="text-gray-400">×{order.items[0].quantity}</span></span>
                        ) : (
                          <span>{order.items.length} items</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm font-bold text-gray-900">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-bold"
                        style={
                          (order.paymentMethod || 'cod') === 'online'
                            ? { background: '#eff6ff', color: '#1d4ed8' }
                            : { background: '#fffbeb', color: '#92400e' }
                        }
                      >
                        {(order.paymentMethod || 'cod') === 'online' ? '📱 UPI' : '💵 COD'}
                      </span>
                      {order.paymentScreenshot && <span className="ml-1" title="Screenshot attached">📸</span>}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        disabled={updatingId === order._id}
                        className="text-xs font-bold rounded-full px-2.5 py-1 border-0 cursor-pointer disabled:opacity-50 focus:ring-2"
                        style={{
                          background: statusConfig[order.status]?.bg || '#f3f4f6',
                          color: statusConfig[order.status]?.text || '#374151',
                        }}
                      >
                        <option value="Pending">⏳ Pending</option>
                        <option value="Processing">🔄 Processing</option>
                        <option value="Delivered">✅ Delivered</option>
                        <option value="Cancelled">❌ Cancelled</option>
                      </select>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg transition-colors"
                        style={{ color: '#2e7d32', background: '#f0fdf4' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#dcfce7'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = '#f0fdf4'; }}
                      >
                        View →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* ORDER DETAIL SLIDE-OVER                                    */}
      {/* ═══════════════════════════════════════════════════════════ */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50" onClick={() => setSelectedOrder(null)}>
          {/* Backdrop */}
          <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(2px)' }} />

          {/* Panel */}
          <div
            className="absolute right-0 top-0 bottom-0 bg-white overflow-y-auto"
            style={{ width: '100%', maxWidth: '560px', boxShadow: '-8px 0 30px rgba(0,0,0,0.1)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)' }}>
                  #{selectedOrder._id.slice(-2).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Order #{selectedOrder._id.slice(-6).toUpperCase()}</h2>
                  <p className="text-xs text-gray-400">
                    {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
                    {' · '}
                    {new Date(selectedOrder.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="px-6 py-6 space-y-6">
              {/* Status + Payment badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <StatusBadge status={selectedOrder.status} />
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={
                    (selectedOrder.paymentMethod || 'cod') === 'online'
                      ? { background: '#dbeafe', color: '#1e40af' }
                      : { background: '#fef3c7', color: '#92400e' }
                  }
                >
                  {(selectedOrder.paymentMethod || 'cod') === 'online' ? '📱 UPI Payment' : '💵 Cash on Delivery'}
                </span>
                {selectedOrder.paymentScreenshot && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold" style={{ background: '#ede9fe', color: '#6d28d9' }}>
                    📸 Screenshot
                  </span>
                )}
              </div>

              {/* ── Customer Card ──────────────────────────────────── */}
              <div className="rounded-2xl border border-gray-100 overflow-hidden">
                <div className="px-5 py-3 flex items-center gap-2" style={{ background: '#f8fafc' }}>
                  <span>👤</span>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Customer</h3>
                </div>
                <div className="px-5 py-4 space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)' }}>
                      {selectedOrder.customerName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{selectedOrder.customerName}</p>
                      <p className="text-sm text-gray-500">{selectedOrder.customerPhone}</p>
                    </div>
                  </div>
                  {selectedOrder.customerAltPhone && (
                    <div className="flex items-center gap-2 text-sm text-gray-500 pl-[52px]">
                      <span>📞</span>
                      <span>Alt: {selectedOrder.customerAltPhone}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* ── Delivery Address Card ──────────────────────────── */}
              {(selectedOrder.shippingAddress?.address || selectedOrder.shippingAddress?.location?.lat) && (
                <div className="rounded-2xl border border-gray-100 overflow-hidden">
                  <div className="px-5 py-3 flex items-center gap-2" style={{ background: '#f8fafc' }}>
                    <span>📍</span>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Delivery Address</h3>
                  </div>
                  <div className="px-5 py-4">
                    {selectedOrder.shippingAddress?.address && (
                      <p className="text-sm text-gray-700 leading-relaxed">{selectedOrder.shippingAddress.address}</p>
                    )}
                    {selectedOrder.shippingAddress?.location?.lat && (
                      <button
                        onClick={() => setShowMapModal(true)}
                        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold px-3 py-2 rounded-xl transition-colors"
                        style={{ color: '#2e7d32', background: '#f0fdf4' }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = '#dcfce7'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = '#f0fdf4'; }}
                      >
                        🗺️ View on Map
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ── Items Card ─────────────────────────────────────── */}
              <div className="rounded-2xl border border-gray-100 overflow-hidden">
                <div className="px-5 py-3 flex items-center justify-between" style={{ background: '#f8fafc' }}>
                  <div className="flex items-center gap-2">
                    <span>🛒</span>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Items Ordered</h3>
                  </div>
                  <span className="text-xs font-bold text-gray-400">{selectedOrder.items.length} item{selectedOrder.items.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="divide-y divide-gray-50">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="px-5 py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold" style={{ background: '#f0fdf4', color: '#2e7d32' }}>
                          {item.quantity}×
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{item.productName}</p>
                          <p className="text-xs text-gray-400">₹{item.price} each</p>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-gray-900">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
                {/* Total */}
                <div className="px-5 py-4 flex items-center justify-between" style={{ background: '#f0fdf4' }}>
                  <span className="text-sm font-bold text-gray-900">Total Amount</span>
                  <span className="text-xl font-bold" style={{ color: '#2e7d32' }}>₹{selectedOrder.totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* ── Payment Screenshot ─────────────────────────────── */}
              {selectedOrder.paymentScreenshot && (
                <div className="rounded-2xl border border-gray-100 overflow-hidden">
                  <div className="px-5 py-3 flex items-center justify-between" style={{ background: '#f8fafc' }}>
                    <div className="flex items-center gap-2">
                      <span>📸</span>
                      <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Payment Screenshot</h3>
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: '#dbeafe', color: '#1d4ed8' }}>
                      Uploaded by Customer
                    </span>
                  </div>
                  <div className="p-5">
                    <button
                      onClick={() => setShowScreenshot(true)}
                      className="block rounded-xl overflow-hidden border-2 border-gray-200 hover:border-green-400 transition-all cursor-zoom-in"
                      style={{ maxWidth: '280px' }}
                    >
                      <img
                        src={selectedOrder.paymentScreenshot}
                        alt="Payment screenshot"
                        className="w-full h-auto"
                        style={{ maxHeight: '300px', objectFit: 'contain', background: '#fafafa' }}
                      />
                    </button>
                    <p className="text-xs text-gray-400 mt-2">Click to enlarge</p>
                  </div>
                </div>
              )}

              {/* ── Update Status ──────────────────────────────────── */}
              <div className="rounded-2xl border border-gray-100 overflow-hidden">
                <div className="px-5 py-3 flex items-center gap-2" style={{ background: '#f8fafc' }}>
                  <span>⚡</span>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500">Update Status</h3>
                </div>
                <div className="px-5 py-4">
                  <div className="flex gap-2 flex-wrap">
                    {['Pending', 'Processing', 'Delivered', 'Cancelled'].map((s) => {
                      const cfg = statusConfig[s];
                      const active = selectedOrder.status === s;
                      return (
                        <button
                          key={s}
                          onClick={() => handleStatusChange(selectedOrder._id, s)}
                          disabled={updatingId === selectedOrder._id || active}
                          className="px-4 py-2 rounded-xl text-xs font-bold transition-all disabled:opacity-60"
                          style={{
                            background: active ? cfg.text : cfg.bg,
                            color: active ? '#fff' : cfg.text,
                            border: `2px solid ${active ? cfg.text : 'transparent'}`,
                          }}
                        >
                          {active ? '● ' : ''}{cfg.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4">
              <button
                onClick={() => setSelectedOrder(null)}
                className="w-full py-3 rounded-xl font-bold text-white transition-all active:scale-[0.98]"
                style={{ background: 'linear-gradient(135deg,#2e7d32,#43a047)', boxShadow: '0 4px 14px rgba(46,125,50,0.25)' }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* MAP MODAL                                                  */}
      {/* ═══════════════════════════════════════════════════════════ */}
      {showMapModal && selectedOrder?.shippingAddress?.location && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.6)' }}
          onClick={() => setShowMapModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            style={{ width: '100%', maxWidth: '800px', height: '500px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <span>🗺️</span>
                <h3 className="font-bold text-gray-900">{selectedOrder.customerName}&apos;s Location</h3>
              </div>
              <button onClick={() => setShowMapModal(false)} className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="flex-1">
              <iframe
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${selectedOrder.shippingAddress.location.lat},${selectedOrder.shippingAddress.location.lng}&z=15&output=embed`}
              />
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════ */}
      {/* SCREENSHOT LIGHTBOX                                        */}
      {/* ═══════════════════════════════════════════════════════════ */}
      {showScreenshot && selectedOrder?.paymentScreenshot && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.85)' }}
          onClick={() => setShowScreenshot(false)}
        >
          <div className="relative" style={{ maxWidth: '90vw', maxHeight: '90vh' }}>
            <button
              onClick={() => setShowScreenshot(false)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-white shadow-lg flex items-center justify-center text-gray-600 hover:text-gray-900 z-10"
            >
              ✕
            </button>
            <img
              src={selectedOrder.paymentScreenshot}
              alt="Payment screenshot full view"
              className="rounded-xl shadow-2xl"
              style={{ maxWidth: '100%', maxHeight: '85vh', objectFit: 'contain' }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
}
