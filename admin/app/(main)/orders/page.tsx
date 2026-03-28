'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  ShoppingCart, Clock, CheckCircle2, DollarSign,
  Search, RefreshCw, X, MapPin, Phone, User,
  CreditCard, Camera, ChevronRight, Package, Eye,
} from 'lucide-react';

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

const statusConfig: Record<string, { variant: 'success' | 'warning' | 'info' | 'destructive'; label: string }> = {
  Pending: { variant: 'warning', label: 'Pending' },
  Processing: { variant: 'info', label: 'Processing' },
  Delivered: { variant: 'success', label: 'Delivered' },
  Cancelled: { variant: 'destructive', label: 'Cancelled' },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [showScreenshot, setShowScreenshot] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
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

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (paymentFilter !== 'all' && (o.paymentMethod || 'cod') !== paymentFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        if (!o._id.toLowerCase().includes(q) && !o.customerName.toLowerCase().includes(q) && !o.customerPhone.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, paymentFilter, search]);

  const stats = useMemo(() => {
    const total = orders.length;
    const pending = orders.filter((o) => o.status === 'Pending').length;
    const delivered = orders.filter((o) => o.status === 'Delivered').length;
    const revenue = orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);
    return { total, pending, delivered, revenue };
  }, [orders]);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full animate-spin border-4 border-gray-200 border-t-[#2e7d32]" />
          <p className="text-sm text-gray-400 font-medium">Loading orders…</p>
        </div>
      </div>
    );
  }

  const statCards = [
    { label: 'Total Orders', value: stats.total, icon: ShoppingCart, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-l-indigo-500' },
    { label: 'Pending', value: stats.pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-l-amber-500' },
    { label: 'Delivered', value: stats.delivered, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-l-emerald-500' },
    { label: 'Revenue', value: `₹${stats.revenue.toLocaleString('en-IN')}`, icon: DollarSign, color: 'text-[#2e7d32]', bg: 'bg-green-50', border: 'border-l-[#2e7d32]' },
  ];

  return (
    <>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-heading">Orders</h1>
            <p className="text-sm text-gray-400">Manage and track all customer orders</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => { setLoading(true); fetchOrders(); }}>
            <RefreshCw className="w-4 h-4 mr-1.5" /> Refresh
          </Button>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
              <Input
                placeholder="Search by name, phone, or ID…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Processing">Processing</SelectItem>
                <SelectItem value="Delivered">Delivered</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder="All Payments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="cod">COD</SelectItem>
                <SelectItem value="online">UPI</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-xs font-medium text-gray-400 ml-auto">
              {filtered.length} of {orders.length} orders
            </span>
          </CardContent>
        </Card>

        {/* Orders Table */}
        <Card className="overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Package className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-400 font-medium">No orders found</p>
              <p className="text-xs text-gray-300 mt-1">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50/80 border-b border-gray-100">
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
                      className="group cursor-pointer transition-colors hover:bg-gray-50/80 border-b border-gray-50 last:border-0"
                      onClick={() => setSelectedOrder(order)}
                    >
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-sm font-bold text-[#2e7d32]">#{order._id.slice(-6).toUpperCase()}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">{order.customerName}</p>
                        <p className="text-xs text-gray-400">{order.customerPhone}</p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-sm text-gray-600">
                          {order.items.length === 1
                            ? <>{order.items[0].productName} <span className="text-gray-400">×{order.items[0].quantity}</span></>
                            : <>{order.items.length} items</>}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="text-sm font-bold text-gray-900">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <Badge variant={(order.paymentMethod || 'cod') === 'online' ? 'info' : 'warning'}>
                          {(order.paymentMethod || 'cod') === 'online' ? 'UPI' : 'COD'}
                        </Badge>
                        {order.paymentScreenshot && <Camera className="inline w-3.5 h-3.5 text-gray-400 ml-1" />}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          disabled={updatingId === order._id}
                          className="text-xs font-semibold rounded-full px-2.5 py-1 border-0 cursor-pointer disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-[#2e7d32]/20"
                          style={{
                            background: order.status === 'Delivered' ? '#dcfce7' : order.status === 'Pending' ? '#fef3c7' : order.status === 'Processing' ? '#dbeafe' : '#fee2e2',
                            color: order.status === 'Delivered' ? '#166534' : order.status === 'Pending' ? '#92400e' : order.status === 'Processing' ? '#1e40af' : '#991b1b',
                          }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-right" onClick={(e) => e.stopPropagation()}>
                        <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(order)} className="text-[#2e7d32] hover:text-[#256b29] hover:bg-green-50">
                          <Eye className="w-4 h-4 mr-1" /> View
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

      {/* ORDER DETAIL SLIDE-OVER */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50" onClick={() => setSelectedOrder(null)}>
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="absolute right-0 top-0 bottom-0 bg-white overflow-y-auto animate-slide-in"
            style={{ width: '100%', maxWidth: '560px', boxShadow: '-8px 0 30px rgba(0,0,0,0.1)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white bg-gradient-to-br from-[#2e7d32] to-[#43a047]">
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
              <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(null)}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            <div className="px-6 py-6 space-y-5">
              {/* Status + Payment badges */}
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={statusConfig[selectedOrder.status]?.variant || 'secondary'} className="text-xs">
                  {selectedOrder.status}
                </Badge>
                <Badge variant={(selectedOrder.paymentMethod || 'cod') === 'online' ? 'info' : 'warning'} className="text-xs">
                  {(selectedOrder.paymentMethod || 'cod') === 'online' ? '📱 UPI Payment' : '💵 Cash on Delivery'}
                </Badge>
              </div>

              {/* Customer Card */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                    <User className="w-3.5 h-3.5" /> Customer
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white bg-gradient-to-br from-indigo-500 to-purple-500">
                      {selectedOrder.customerName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900">{selectedOrder.customerName}</p>
                      <p className="text-sm text-gray-500">{selectedOrder.customerPhone}</p>
                    </div>
                  </div>
                  {selectedOrder.customerAltPhone && (
                    <div className="flex items-center gap-2 text-sm text-gray-500 mt-2 pl-[52px]">
                      <Phone className="w-3.5 h-3.5" /> Alt: {selectedOrder.customerAltPhone}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Delivery Address */}
              {(selectedOrder.shippingAddress?.address || selectedOrder.shippingAddress?.location?.lat) && (
                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                      <MapPin className="w-3.5 h-3.5" /> Delivery Address
                    </div>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    {selectedOrder.shippingAddress?.address && (
                      <p className="text-sm text-gray-700 leading-relaxed">{selectedOrder.shippingAddress.address}</p>
                    )}
                    {selectedOrder.shippingAddress?.location?.lat && (
                      <Button variant="outline" size="sm" className="mt-3" onClick={() => setShowMapModal(true)}>
                        <MapPin className="w-4 h-4 mr-1.5" /> View on Map
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Items Card */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                      <ShoppingCart className="w-3.5 h-3.5" /> Items Ordered
                    </div>
                    <span className="text-xs font-bold text-gray-400">{selectedOrder.items.length} item{selectedOrder.items.length !== 1 ? 's' : ''}</span>
                  </div>
                </CardHeader>
                <CardContent className="px-0 pb-0">
                  <div className="divide-y divide-gray-50">
                    {selectedOrder.items.map((item, i) => (
                      <div key={i} className="px-4 py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-green-50 text-[#2e7d32]">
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
                  <div className="px-4 py-4 flex items-center justify-between bg-green-50/60 border-t border-green-100">
                    <span className="text-sm font-bold text-gray-900">Total Amount</span>
                    <span className="text-xl font-bold text-[#2e7d32]">₹{selectedOrder.totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Screenshot */}
              {selectedOrder.paymentScreenshot && (
                <Card>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                        <Camera className="w-3.5 h-3.5" /> Payment Screenshot
                      </div>
                      <Badge variant="info">Uploaded</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <button
                      onClick={() => setShowScreenshot(true)}
                      className="block rounded-xl overflow-hidden border-2 border-gray-200 hover:border-[#2e7d32] transition-all cursor-zoom-in"
                      style={{ maxWidth: '280px' }}
                    >
                      <img src={selectedOrder.paymentScreenshot} alt="Payment screenshot" className="w-full h-auto max-h-[300px] object-contain bg-gray-50" />
                    </button>
                  </CardContent>
                </Card>
              )}

              {/* Update Status */}
              <Card>
                <CardHeader className="pb-2 pt-4 px-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
                    ⚡ Update Status
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="flex gap-2 flex-wrap">
                    {['Pending', 'Processing', 'Delivered', 'Cancelled'].map((s) => {
                      const active = selectedOrder.status === s;
                      const cfg = statusConfig[s];
                      return (
                        <Button
                          key={s}
                          variant={active ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => handleStatusChange(selectedOrder._id, s)}
                          disabled={updatingId === selectedOrder._id || active}
                          className={active ? 'bg-[#2e7d32] hover:bg-[#256b29]' : ''}
                        >
                          {active && '● '}{cfg.label}
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-100 px-6 py-4">
              <Button className="w-full bg-[#2e7d32] hover:bg-[#256b29]" onClick={() => setSelectedOrder(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MAP MODAL */}
      {showMapModal && selectedOrder?.shippingAddress?.location && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60" onClick={() => setShowMapModal(false)}>
          <div className="bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col w-full max-w-[800px] h-[500px]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#2e7d32]" />
                <h3 className="font-bold text-gray-900">{selectedOrder.customerName}&apos;s Location</h3>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowMapModal(false)}>
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="flex-1">
              <iframe
                width="100%" height="100%" style={{ border: 0 }} loading="lazy" allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${selectedOrder.shippingAddress.location.lat},${selectedOrder.shippingAddress.location.lng}&z=15&output=embed`}
              />
            </div>
          </div>
        </div>
      )}

      {/* SCREENSHOT LIGHTBOX */}
      {showScreenshot && selectedOrder?.paymentScreenshot && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85" onClick={() => setShowScreenshot(false)}>
          <div className="relative" style={{ maxWidth: '90vw', maxHeight: '90vh' }}>
            <Button variant="secondary" size="icon" className="absolute -top-3 -right-3 rounded-full shadow-lg z-10" onClick={() => setShowScreenshot(false)}>
              <X className="w-4 h-4" />
            </Button>
            <img
              src={selectedOrder.paymentScreenshot} alt="Payment screenshot full view"
              className="rounded-xl shadow-2xl max-w-full max-h-[85vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </>
  );
}
