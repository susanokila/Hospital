"use client";
import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';

interface Invoice {
  id: number;
  patient_name: string;
  invoice_number: string;
  amount: string;
  total_amount: string;
  status: string;
  created_at: string;
}

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [phone, setPhone] = useState('');
  const [formData, setFormData] = useState({ patient: '', amount: '', description: '' });

  const fetchData = async () => {
    try {
      const [invoicesRes, patientsRes] = await Promise.all([
        api.get('/api/billing/invoices/'),
        api.get('/api/patients/'),
      ]);
      setInvoices(invoicesRes.data);
      setPatients(patientsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/billing/invoices/', formData);
      setShowModal(false);
      setFormData({ patient: '', amount: '', description: '' });
      fetchData();
    } catch (error) {
      console.error('Error creating invoice:', error);
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    try {
      await api.post('/api/billing/stk-push/', { invoice_id: selectedInvoice.id, phone });
      alert('STK Push sent! Check your phone.');
      setShowPaymentModal(false);
      setPhone('');
    } catch (error) {
      console.error('Error initiating payment:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'OVERDUE': return 'bg-red-100 text-red-800';
      case 'CANCELLED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) return <div className="flex min-h-screen"><Sidebar /><div className="flex-1 p-8">Loading...</div></div>;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Billing & Invoices</h1>
          <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Create Invoice
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded shadow">
            <p className="text-gray-500">Total Invoices</p>
            <p className="text-2xl font-bold">{invoices.length}</p>
          </div>
          <div className="bg-white p-4 rounded shadow">
            <p className="text-gray-500">Pending</p>
            <p className="text-2xl font-bold text-yellow-600">{invoices.filter(i => i.status === 'PENDING').length}</p>
          </div>
          <div className="bg-white p-4 rounded shadow">
            <p className="text-gray-500">Paid</p>
            <p className="text-2xl font-bold text-green-600">{invoices.filter(i => i.status === 'PAID').length}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {invoices.map(invoice => (
                <tr key={invoice.id}>
                  <td className="px-6 py-4">{invoice.invoice_number}</td>
                  <td className="px-6 py-4">{invoice.patient_name}</td>
                  <td className="px-6 py-4">${invoice.total_amount}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs ${getStatusColor(invoice.status)}`}>
                      {invoice.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">{new Date(invoice.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    {invoice.status === 'PENDING' && (
                      <button onClick={() => { setSelectedInvoice(invoice); setShowPaymentModal(true); }}
                        className="text-green-600 hover:text-green-800 mr-3">Pay</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Create Invoice</h2>
              <form onSubmit={handleSubmit}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Patient</label>
                  <select value={formData.patient} onChange={e => setFormData({...formData, patient: e.target.value})}
                    className="w-full border p-2 rounded" required>
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Amount</label>
                  <input type="number" step="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})}
                    className="w-full border p-2 rounded" required />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full border p-2 rounded" rows={3} />
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Create</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {showPaymentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Pay with M-Pesa</h2>
              <p className="mb-4">Invoice: {selectedInvoice?.invoice_number} - ${selectedInvoice?.total_amount}</p>
              <form onSubmit={handlePayment}>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Phone Number</label>
                  <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                    placeholder="2547XXXXXXXX" className="w-full border p-2 rounded" required />
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowPaymentModal(false)} className="px-4 py-2 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded">Send STK</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}