'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  CheckCircle2, Package, DollarSign, Clock,
  Search, Warehouse as WarehouseIcon, ArrowUpDown,
} from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

interface OrderItem { productId: string; productName: string; price: number; quantity: number; }
interface Order { _id: string; customerName: string; customerPhone: string; items: OrderItem[]; totalAmount: number; status: string; createdAt: string; }
interface DeliveryLog { orderId: string; customer: string; product: string; quantity: number; amount: number; date: string; status: string; }

export default function InventoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'Delivered' | 'Pending' | 'Processing'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    fetch(`${API_BASE}/api/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setOrders(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const deliveryLogs: DeliveryLog[] = orders.flatMap((order) =>
    order.items.map((item) => ({
      orderId: order._id, customer: order.customerName, product: item.productName,
      quantity: item.quantity, amount: item.price * item.quantity, date: order.createdAt, status: order.status,
    }))
  );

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
    { color: 'text-amber-700', bg: 'bg-amber-50', border: 'border-l-amber-500' },
    { color: 'text-red-700', bg: 'bg-red-50', border: 'border-l-red-500' },
    { color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-l-emerald-500' },
    { color: 'text-purple-700', bg: 'bg-purple-50', border: 'border-l-purple-500' },
    { color: 'text-cyan-700', bg: 'bg-cyan-50', border: 'border-l-cyan-500' },
  ];

  const categoryStats = Array.from(categoryMap.entries()).map(([category, data], idx) => ({
    category, totalQty: data.qty, totalAmount: data.amount, orderCount: data.orders.size,
    ...categoryColors[idx % categoryColors.length],
  }));

  const totalDeliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
  const totalRevenue = orders.filter((o) => o.status === 'Delivered').reduce((sum, o) => sum + o.totalAmount, 0);
  const totalItemsDelivered = deliveredLogs.reduce((sum, l) => sum + l.quantity, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;

  const filteredLogs = deliveryLogs
    .filter((l) => filter === 'all' || l.status === filter)
    .filter((l) => !search || l.customer.toLowerCase().includes(search.toLowerCase()) || l.product.toLowerCase().includes(search.toLowerCase()));

  const statusCounts = {
    all: deliveryLogs.length,
    Delivered: deliveryLogs.filter((l) => l.status === 'Delivered').length,
    Pending: deliveryLogs.filter((l) => l.status === 'Pending').length,
    Processing: deliveryLogs.filter((l) => l.status === 'Processing').length,
  };

  const getStatusVariant = (status: string) => {
    const map: Record<string, 'success' | 'warning' | 'info' | 'destructive'> = {
      Delivered: 'success', Pending: 'warning', Processing: 'info', Cancelled: 'destructive',
    };
    return map[status] || 'warning';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 rounded-full animate-spin border-gray-200 border-t-[#2e7d32]" />
          <p className="text-gray-400 text-sm">Loading inventory data…</p>
        </div>
      </div>
    );
  }

  const overviewStats = [
    { label: 'Delivered Orders', value: totalDeliveredOrders, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-l-emerald-500' },
    { label: 'Items Delivered', value: totalItemsDelivered, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-l-blue-500' },
    { label: 'Revenue (Delivered)', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-l-amber-500' },
    { label: 'Pending Orders', value: pendingOrders, icon: Clock, color: 'text-red-600', bg: 'bg-red-50', border: 'border-l-red-500' },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-heading">Inventory Tracking</h1>
        <p className="text-sm text-gray-400 mt-0.5">Track deliveries and product movement from your orders</p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {overviewStats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className={`border-l-4 ${stat.border} hover:shadow-md transition-shadow`}>
              <CardContent className="p-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.bg}`}>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Product Breakdown */}
      {categoryStats.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Product Breakdown (Delivered)</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {categoryStats.map((cat) => (
              <Card key={cat.category} className={`border-l-4 ${cat.border}`}>
                <CardContent className="p-4">
                  <p className="text-sm font-semibold text-gray-700 truncate mb-2">{cat.category}</p>
                  <p className={`text-2xl font-bold ${cat.color}`}>{cat.totalQty}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {cat.orderCount} order{cat.orderCount !== 1 ? 's' : ''} · ₹{cat.totalAmount.toLocaleString('en-IN')}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Delivery Logs */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-0">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <CardTitle className="text-base font-bold text-gray-800">Delivery Logs</CardTitle>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="pl-9 w-56" />
              </div>
              <div className="flex gap-1">
                {(['all', 'Delivered', 'Pending', 'Processing'] as const).map((s) => (
                  <Button key={s} variant={filter === s ? 'default' : 'outline'} size="sm"
                    onClick={() => setFilter(s)}
                    className={filter === s ? 'bg-[#2e7d32] hover:bg-[#256b29]' : ''}>
                    {s === 'all' ? 'All' : s} ({statusCounts[s]})
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0 mt-4">
          {filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center py-16 gap-3">
              <WarehouseIcon className="w-12 h-12 text-gray-200" />
              <p className="text-sm font-medium text-gray-400">
                {orders.length === 0 ? 'No orders found' : 'No matching delivery logs'}
              </p>
              <p className="text-xs text-gray-300">
                {orders.length === 0 ? 'Inventory data will appear as orders are placed' : 'Try adjusting your search or filter'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-50/80 border-y border-gray-100">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Qty</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log, idx) => (
                    <tr key={`${log.orderId}-${idx}`} className="hover:bg-gray-50/80 transition-colors border-b border-gray-50 last:border-0">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(log.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">{log.customer}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{log.product}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">{log.quantity}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#2e7d32]">₹{log.amount.toLocaleString('en-IN')}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getStatusVariant(log.status)}>{log.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
