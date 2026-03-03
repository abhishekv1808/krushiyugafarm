'use client';

import { useState, useEffect } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface OrderItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  weight?: string;
}

interface Order {
  _id: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  createdAt: string;
}

interface DeliveryLog {
  orderId: string;
  customer: string;
  product: string;
  quantity: number;
  amount: number;
  date: string;
  status: string;
}

interface CategoryStat {
  category: string;
  totalQty: number;
  totalAmount: number;
  orderCount: number;
  icon: string;
  color: string;
  bg: string;
}

export default function InventoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'Delivered' | 'Pending' | 'Processing'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    fetch(`${API_BASE}/api/orders`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setOrders(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Build delivery logs from all orders
  const deliveryLogs: DeliveryLog[] = orders.flatMap((order) =>
    order.items.map((item) => ({
      orderId: order._id,
      customer: order.customerName,
      product: item.productName,
      quantity: item.quantity,
      amount: item.price * item.quantity,
      date: order.createdAt,
      status: order.status,
    }))
  );

  // Category stats from delivered orders
  const deliveredLogs = deliveryLogs.filter((l) => l.status === 'Delivered');
  const categoryMap = new Map<string, { qty: number; amount: number; orders: Set<string> }>();
  deliveredLogs.forEach((log) => {
    const key = log.product;
    const existing = categoryMap.get(key) || { qty: 0, amount: 0, orders: new Set<string>() };
    existing.qty += log.quantity;
    existing.amount += log.amount;
    existing.orders.add(log.orderId);
    categoryMap.set(key, existing);
  });

  const categoryColors = [
    { icon: '🥚', color: '#b45309', bg: '#fef3c7' },
    { icon: '🐔', color: '#dc2626', bg: '#fee2e2' },
    { icon: '🥬', color: '#16a34a', bg: '#dcfce7' },
    { icon: '📦', color: '#7c3aed', bg: '#ede9fe' },
    { icon: '🧴', color: '#0891b2', bg: '#cffafe' },
  ];

  const categoryStats: CategoryStat[] = Array.from(categoryMap.entries()).map(
    ([category, data], idx) => ({
      category,
      totalQty: data.qty,
      totalAmount: data.amount,
      orderCount: data.orders.size,
      ...categoryColors[idx % categoryColors.length],
    })
  );

  // Overall stats
  const totalDeliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
  const totalRevenue = orders
    .filter((o) => o.status === 'Delivered')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const totalItemsDelivered = deliveredLogs.reduce((sum, l) => sum + l.quantity, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;

  // Filter and search logs
  const filteredLogs = deliveryLogs
    .filter((l) => filter === 'all' || l.status === filter)
    .filter(
      (l) =>
        !search ||
        l.customer.toLowerCase().includes(search.toLowerCase()) ||
        l.product.toLowerCase().includes(search.toLowerCase())
    );

  const statusCounts = {
    all: deliveryLogs.length,
    Delivered: deliveryLogs.filter((l) => l.status === 'Delivered').length,
    Pending: deliveryLogs.filter((l) => l.status === 'Pending').length,
    Processing: deliveryLogs.filter((l) => l.status === 'Processing').length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 rounded-full animate-spin" style={{ borderColor: '#e5e7eb', borderTopColor: '#2e7d32' }} />
          <p className="text-gray-400 text-sm">Loading inventory data…</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Inventory Tracking</h1>
          <p className="text-sm text-gray-400 mt-0.5">Track deliveries and product movement from your orders</p>
        </div>
      </div>

      {/* Overall Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { label: 'Delivered Orders', value: totalDeliveredOrders, icon: '✅', color: '#16a34a', bg: '#f0fdf4' },
          { label: 'Items Delivered', value: totalItemsDelivered, icon: '📦', color: '#2563eb', bg: '#eff6ff' },
          { label: 'Revenue (Delivered)', value: `₹${totalRevenue.toLocaleString()}`, icon: '💰', color: '#b45309', bg: '#fffbeb' },
          { label: 'Pending Orders', value: pendingOrders, icon: '⏳', color: '#dc2626', bg: '#fef2f2' },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-gray-100 shadow-sm p-5" style={{ background: stat.bg }}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">{stat.label}</span>
              <span className="text-lg">{stat.icon}</span>
            </div>
            <p className="text-2xl font-bold" style={{ color: stat.color }}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Product Breakdown (Delivered) */}
      {categoryStats.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Product Breakdown (Delivered)</h2>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(categoryStats.length, 4)}, 1fr)`, gap: '1rem' }}>
            {categoryStats.map((cat) => (
              <div key={cat.category} className="rounded-xl border border-gray-100 shadow-sm p-4" style={{ background: '#fff' }}>
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: cat.bg }}>
                    {cat.icon}
                  </span>
                  <span className="text-sm font-semibold text-gray-700 truncate">{cat.category}</span>
                </div>
                <p className="text-2xl font-bold" style={{ color: cat.color }}>{cat.totalQty}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {cat.orderCount} order{cat.orderCount !== 1 ? 's' : ''} · ₹{cat.totalAmount.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delivery Logs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-lg font-semibold text-gray-800">Delivery Logs</h2>
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customer or product…"
                  className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:border-green-500 w-56"
                />
              </div>
              {/* Filter pills */}
              <div className="flex gap-1">
                {(['all', 'Delivered', 'Pending', 'Processing'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilter(s)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all"
                    style={
                      filter === s
                        ? { background: '#2e7d32', color: '#fff', borderColor: '#2e7d32' }
                        : { background: '#fff', color: '#6b7280', borderColor: '#e5e7eb' }
                    }
                  >
                    {s === 'all' ? 'All' : s} ({statusCounts[s]})
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-gray-300 gap-3">
            <svg className="w-14 h-14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
            <p className="text-sm font-medium text-gray-400">
              {orders.length === 0 ? 'No orders found' : 'No matching delivery logs'}
            </p>
            <p className="text-xs text-gray-300">
              {orders.length === 0
                ? 'Inventory data will appear here as orders are placed'
                : 'Try adjusting your search or filter'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLogs.map((log, idx) => {
                  const statusColors: Record<string, { bg: string; text: string }> = {
                    Delivered: { bg: '#dcfce7', text: '#166534' },
                    Pending: { bg: '#fef9c3', text: '#854d0e' },
                    Processing: { bg: '#dbeafe', text: '#1e40af' },
                    Cancelled: { bg: '#fee2e2', text: '#991b1b' },
                  };
                  const sc = statusColors[log.status] || statusColors.Pending;
                  return (
                    <tr key={`${log.orderId}-${idx}`} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(log.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{log.customer}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{log.product}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{log.quantity}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold" style={{ color: '#2e7d32' }}>
                        ₹{log.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full" style={{ background: sc.bg, color: sc.text }}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
