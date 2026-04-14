"use client";
import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';

interface Appointment {
  id: number;
  patient_name: string;
  doctor_name: string;
  appointment_date: string;
  appointment_type: string;
  status: string;
  reason: string;
}

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    patient: '', appointment_date: '', appointment_type: 'CONSULTATION', reason: ''
  });

  const fetchData = async () => {
    try {
      const [apptRes, patientsRes] = await Promise.all([
        api.get('/api/appointments/'),
        api.get('/api/patients/'),
      ]);
      setAppointments(apptRes.data);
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
      await api.post('/api/appointments/', formData);
      setShowModal(false);
      setFormData({ patient: '', appointment_date: '', appointment_type: 'CONSULTATION', reason: '' });
      fetchData();
    } catch (error) {
      console.error('Error creating appointment:', error);
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await api.post(`/api/appointments/${id}/${status}/`);
      fetchData();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SCHEDULED': return 'bg-blue-100 text-blue-800';
      case 'CONFIRMED': return 'bg-green-100 text-green-800';
      case 'COMPLETED': return 'bg-gray-100 text-gray-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) return <div className="flex min-h-screen"><Sidebar /><div className="flex-1 p-8">Loading...</div></div>;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Appointments</h1>
          <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            New Appointment
          </button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium// frontend/src/app/appointments/page.tsx (continued)
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {appointments.map(appt => (
                <tr key={appt.id}>
                  <td className="px-6 py-4">{appt.patient_name}</td>
                  <td className="px-6 py-4">{appt.appointment_type}</td>
                  <td className="px-6 py-4">{new Date(appt.appointment_date).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs ${getStatusColor(appt.status)}`}>
                      {appt.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {appt.status === 'SCHEDULED' && (
                      <button onClick={() => handleStatusChange(appt.id, 'confirm')} className="text-green-600 hover:text-green-800 mr-2">Confirm</button>
                    )}
                    {appt.status === 'CONFIRMED' && (
                      <button onClick={() => handleStatusChange(appt.id, 'complete')} className="text-blue-600 hover:text-blue-800 mr-2">Complete</button>
                    )}
                    {appt.status !== 'CANCELLED' && appt.status !== 'COMPLETED' && (
                      <button onClick={() => handleStatusChange(appt.id, 'cancel')} className="text-red-600 hover:text-red-800">Cancel</button>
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
              <h2 className="text-xl font-bold mb-4">New Appointment</h2>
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
                  <label className="block text-sm font-medium mb-1">Date & Time</label>
                  <input type="datetime-local" value={formData.appointment_date} 
                    onChange={e => setFormData({...formData, appointment_date: e.target.value})}
                    className="w-full border p-2 rounded" required />
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Type</label>
                  <select value={formData.appointment_type} onChange={e => setFormData({...formData, appointment_type: e.target.value})}
                    className="w-full border p-2 rounded">
                    <option value="CONSULTATION">Consultation</option>
                    <option value="FOLLOW_UP">Follow-up</option>
                    <option value="CHECKUP">Check-up</option>
                    <option value="EMERGENCY">Emergency</option>
                  </select>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1">Reason</label>
                  <textarea value={formData.reason} onChange={e => setFormData({...formData, reason: e.target.value})}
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
      </div>
    </div>
  );
}