"use client";
import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';

interface Stats {
  patients: { total: number; new_this_month: number };
  revenue: { total: number; pending: number; monthly: number };
  invoices: { pending: number; paid: number; total: number };
  appointments_today: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/analytics/dashboard/')
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex min-h-screen"><Sidebar /><div className="flex-1 p-8">Loading...</div></div>;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-500">Total Patients</p>
            <p className="text-3xl font-bold text-blue-600">{stats?.patients.total}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-500">Revenue This Month</p>
            <p className="text-3xl font-bold text-green-600">${stats?.revenue.monthly.toLocaleString()}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-500">Pending Invoices</p>
            <p className="text-3xl font-bold text-yellow-600">{stats?.invoices.pending}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <p className="text-gray-500">Today's Appointments</p>
            <p className="text-3xl font-bold text-purple-600">{stats?.appointments_today}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Revenue Overview</h2>
            <div className="space-y-3">
              <div className="flex justify-between"><span>Total Revenue</span><span className="font-bold">${stats?.revenue.total.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>Pending</span><span className="font-bold text-yellow-600">${stats?.revenue.pending.toLocaleString()}</span></div>
              <div className="flex justify-between"><span>This Month</span><span className="font-bold text-green-600">${stats?.revenue.monthly.toLocaleString()}</span></div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Invoice Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between"><span>Total Invoices</span><span className="font-bold">{stats?.invoices.total}</span></div>
              <div className="flex justify-between"><span>Paid</span><span className="font-bold text-green-600">{stats?.invoices.paid}</span></div>
              <div className="flex justify-between"><span>Pending</span><span className="font-bold text-yellow-600">{stats?.invoices.pending}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}