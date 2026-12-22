'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  TrendingUp,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Calendar,
  ArrowUpRight,
  Filter,
  RefreshCw
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import DashboardCharts from '../components/DashboardCharts';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  async function loadDashboardData() {
    setLoading(true);
    setError('');
    try {
      const statsData = await apiRequest('/admin/stats');
      setStats(statsData);

      let chartUrl = '/admin/charts';
      if (startDate && endDate) {
        chartUrl += `?startDate=${startDate}&endDate=${endDate}`;
      }
      const chartsData = await apiRequest(chartUrl);
      setCharts(chartsData);
    } catch (err: any) {
      console.error('Failed to load dashboard statistics:', err);
      setError(err.message || 'Unable to connect to backend server.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  function handleDateFilter(e: React.FormEvent) {
    e.preventDefault();
    loadDashboardData();
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-gray-200 rounded-lg w-1/4"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-28 bg-gray-200 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-xl mx-auto my-12 p-8 bg-white border border-red-200 rounded-3xl shadow-sm text-center">
        <div className="w-12 h-12 bg-red-100 text-red-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle size={24} />
        </div>
        <h2 className="font-serif text-xl font-bold text-plum mb-2">Backend API Offline</h2>
        <p className="text-xs text-gray-600 mb-6">{error}</p>
        <button
          onClick={loadDashboardData}
          className="bg-plum text-white font-bold text-xs px-6 py-3 rounded-xl shadow hover:bg-opacity-90 inline-flex items-center gap-2"
        >
          <RefreshCw size={16} /> Retry Connection
        </button>
      </div>
    );
  }

  if (!stats) return null;

  const kpis = [
    {
      title: "Today's Sales",
      value: `₹${Number(stats.todaySales || 0).toLocaleString('en-IN')}`,
      subtext: `${stats.todayOrders || 0} orders today`,
      icon: DollarSign,
      color: 'bg-emerald-500/10 text-emerald-700',
    },
    {
      title: 'Total Revenue',
      value: `₹${Number(stats.totalRevenue || 0).toLocaleString('en-IN')}`,
      subtext: 'Lifetime total earnings',
      icon: TrendingUp,
      color: 'bg-plum/10 text-plum',
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders || 0,
      subtext: 'All time processed',
      icon: ShoppingBag,
      color: 'bg-gold/20 text-charcoal',
    },
    {
      title: 'Net Profit',
      value: `₹${Number(stats.netProfit || 0).toLocaleString('en-IN')}`,
      subtext: `Expenses: ₹${Number(stats.totalExpenses || 0).toLocaleString('en-IN')}`,
      icon: DollarSign,
      color: 'bg-blue-500/10 text-blue-700',
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders || 0,
      subtext: 'Requires processing',
      icon: Clock,
      color: 'bg-amber-500/10 text-amber-700',
    },
    {
      title: 'Shipped / In Transit',
      value: stats.shippedOrders || 0,
      subtext: 'Dispatched to courier',
      icon: Truck,
      color: 'bg-indigo-500/10 text-indigo-700',
    },
    {
      title: 'Total Customers',
      value: stats.totalCustomers || 0,
      subtext: 'Registered accounts',
      icon: Users,
      color: 'bg-teal-500/10 text-teal-700',
    },
    {
      title: 'Low / Out of Stock',
      value: `${stats.lowStockProducts || 0} / ${stats.outOfStockProducts || 0}`,
      subtext: 'Products need restock',
      icon: AlertTriangle,
      color: 'bg-red-500/10 text-red-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Title & Date Filter */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-plum">Executive Dashboard</h1>
          <p className="text-xs text-gray-500 mt-0.5">Real-time metrics calculated from Supabase PostgreSQL database.</p>
        </div>

        <form onSubmit={handleDateFilter} className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-gray-200 shadow-sm text-xs">
          <Calendar size={16} className="text-gray-400 ml-2" />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="p-1 bg-ivory border border-gray-200 rounded-lg text-xs"
          />
          <span className="text-gray-400">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="p-1 bg-ivory border border-gray-200 rounded-lg text-xs"
          />
          <button type="submit" className="bg-plum text-white font-bold px-3 py-1.5 rounded-lg hover:bg-opacity-95 transition-all flex items-center gap-1">
            <Filter size={12} /> Filter
          </button>
        </form>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{kpi.title}</p>
                <h3 className="font-display font-bold text-2xl text-charcoal mt-1">{kpi.value}</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">{kpi.subtext}</p>
              </div>
              <div className={`p-3 rounded-2xl ${kpi.color}`}>
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Recharts */}
      {charts && (
        <DashboardCharts
          monthlyRevenue={charts.monthlyRevenue || []}
          categoryPerformance={charts.categoryPerformance || []}
          dailySales={charts.dailySales || []}
        />
      )}

      {/* Recent Orders & Recent Customers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders Table */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-display font-bold text-lg text-charcoal">Recent Orders</h3>
            <Link href="/orders" className="text-xs text-plum font-bold flex items-center gap-1 hover:underline">
              View All <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-100">
                <tr>
                  <th className="p-3">Order No</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {(stats.recentOrders || []).map((order: any) => (
                  <tr key={order._id} className="hover:bg-ivory/50">
                    <td className="p-3 font-mono font-bold text-plum">{order.orderNo}</td>
                    <td className="p-3 font-medium text-charcoal">{order.address?.name || 'Guest'}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-plum/10 text-plum">
                        {order.status}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-charcoal">₹{order.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Customers Card */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-display font-bold text-lg text-charcoal">Recent Customers</h3>
            <Link href="/customers" className="text-xs text-plum font-bold flex items-center gap-1 hover:underline">
              View All <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="space-y-4">
            {(stats.recentCustomers || []).map((customer: any) => (
              <div key={customer._id} className="flex items-center gap-3 p-2 hover:bg-ivory rounded-xl transition-colors">
                <div className="w-10 h-10 rounded-full bg-gold/20 text-plum font-bold flex items-center justify-center font-serif text-sm">
                  {customer.name?.[0]?.toUpperCase() || 'C'}
                </div>
                <div className="flex-1 truncate">
                  <p className="text-xs font-bold text-charcoal truncate">{customer.name}</p>
                  <p className="text-[11px] text-gray-400 truncate">{customer.email}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
