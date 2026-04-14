"use client";
import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';

interface RevenueData {
  date: string;
  revenue: number;
}

interface PatientStats {
  by_gender: { gender: string; count: number }[];
  by_blood_type: { blood_type: string; count: number }[];
  total: number;
}

export default function AnalyticsPage() {
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [patientStats, setPatientStats] = useState<PatientStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/analytics/revenue/'),
      api.get('/api/analytics/patients/'),
    ])
      .then(([revenueRes, patientsRes]) => {
        setRevenueData(revenueRes.data.daily_revenue);
        setPatientStats(patientsRes.data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const maxRevenue = Math.max(...revenueData.map(d => d.revenue), 1);

  if (loading) return <div className="flex min-h-screen"><Sidebar /><div className="flex-1 p-8">Loading...</div></div>;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 p-8">
        <h1 className="text-3xl font-bold mb-8">Analytics</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Patient Demographics</h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">By Gender</h3>
                {patientStats?.by_gender.map(item => (
                  <div key={item.gender} className="flex justify-between mb-1">
                    <span>{item.gender || 'Unknown'}</span>
                    <span className="font-bold">{item.count}</span>
                  </div>
                ))}
              </div>
              <div>
                <h3 className="font-medium mb-2">By Blood Type</h3>
                {patientStats?.by_blood_type.filter(b => b.blood_type).map(item => (
                  <div key={item.blood_type} className="flex justify-between mb-1">
                    <span>{item.blood_type}</span>
                    <span className="font-bold">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-bold mb-4">Total Patients</h2>
            <p className="text-6xl font-bold text-blue-600">{patientStats?.total}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold mb-4">Daily Revenue (Last 30 Days)</h2>
          <div className="h-64 flex items-end gap-1">
            {revenueData.slice(-14).map((day, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div 
                  className="w-full bg-blue-500 rounded-t"
                  style={{ height: `${(day.revenue / maxRevenue) * 100}%`, minHeight: day.revenue > 0 ? '4px' : '0' }}
                />
                <span className="text-xs mt-1 transform -rotate-45 origin-top-left whitespace-nowrap">
                  {day.date.slice(5)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}