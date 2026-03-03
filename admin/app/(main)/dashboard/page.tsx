'use client';

import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const API_base_url = "http://localhost:5000";

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    revenue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    recentOrders: [],
    statusDistribution: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_base_url}/api/orders/dashboard-stats`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const map: Record<string, { bg: string; color: string }> = {
      Delivered: { bg: '#dcfce7', color: '#166534' },
      Pending: { bg: '#fef9c3', color: '#854d0e' },
      Processing: { bg: '#dbeafe', color: '#1e40af' },
      Cancelled: { bg: '#fee2e2', color: '#991b1b' },
    };
    return map[status] || { bg: '#f3f4f6', color: '#374151' };
  };

  const pieData = stats.statusDistribution.map((item: any) => ({
    name: item._id,
    value: item.count
  }));

  const COLORS = ['#f59e0b', '#3b82f6', '#22c55e', '#ef4444'];

  const statCards = [
    { label: 'Total Orders', value: stats.totalOrders, icon: '📦', accent: '#3b82f6', bg: '#eff6ff' },
    { label: 'Pending', value: stats.pendingOrders, icon: '⏳', accent: '#f59e0b', bg: '#fffbeb' },
    { label: 'Delivered', value: stats.deliveredOrders, icon: '✅', accent: '#22c55e', bg: '#f0fdf4' },
    { label: 'Revenue', value: `₹${stats.revenue.toLocaleString()}`, icon: '💰', accent: '#8b5cf6', bg: '#f5f3ff' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 rounded-full animate-spin" style={{ borderColor: '#e5e7eb', borderTopColor: '#2e7d32' }} />
          <p className="text-gray-400 text-sm">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: stat.bg }}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-800 mt-0.5">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center">
            <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide">Recent Orders</h2>
            <a href="/orders" className="text-xs font-semibold hover:underline" style={{ color: '#2e7d32' }}>View All →</a>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-gray-50" style={{ background: '#fafafa' }}>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Order</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Customer</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Amount</th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wide">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {stats.recentOrders.map((order: any) => {
                  const badge = getStatusBadge(order.status);
                  return (
                    <tr key={order._id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap text-sm font-bold text-gray-700">
                        #{order._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div>
                          <p className="text-sm font-medium text-gray-800">{order.customerName || 'Guest'}</p>
                          {order.customerPhone && (
                            <p className="text-xs text-gray-400">{order.customerPhone}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-sm font-bold text-gray-800">₹{order.totalAmount}</td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-semibold rounded-md"
                          style={{ background: badge.bg, color: badge.color }}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {stats.recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-5 py-10 text-center text-gray-400 text-sm">No recent orders found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 flex flex-col">
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wide mb-4">Order Status</h2>
          {pieData.length > 0 ? (
            <div className="flex-1 min-h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={78}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((_entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '13px' }}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value: string) => <span className="text-xs text-gray-600 ml-1">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-300">
              <div className="text-center">
                <p className="text-3xl mb-2">📊</p>
                <p className="text-sm text-gray-400">No data yet</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
