"use client";
import { useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import api from '@/lib/api';

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  blood_type: string;
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', email: '', phone: '',
    date_of_birth: '', gender: 'MALE', blood_type: '',
  });

  const fetchPatients = () => {
    api.get('/api/patients/')
      .then(res => setPatients(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => fetchPatients(), []);

  const handleSearch = () => {
    if (!search) { fetchPatients(); return; }
    api.get(`/api/patients/search/?q=${search}`).then(res => setPatients(res.data));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/api/patients/', formData);
    setShowModal(false);
    setFormData({ first_name: '', last_name: '', email: '', phone: '', date_of_birth: '', gender: 'MALE', blood_type: '' });
    fetchPatients();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this patient?')) return;
    await api.delete(`/api/patients/${id}/`);
    fetchPatients();
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Patients</h1>
          <button onClick={() => setShowModal(true)} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Add Patient
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          <input type="text" placeholder="Search patients..." value={search} onChange={e => setSearch(e.target.value)}
            className="border p-2 rounded flex-1" onKeyDown={e => e.key === 'Enter' && handleSearch()} />
          <button onClick={handleSearch} className="bg-gray-600 text-white px-4 py-2 rounded">Search</button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">DOB</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Gender</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {patients.map(p => (
                <tr key={p.id}>
                  <td className="px-6 py-4">{p.first_name} {p
                  // frontend/src/app/patients/page.tsx (continued)
                  <td className="px-6 py-4">{p.email}</td>
                  <td className="px-6 py-4">{p.phone}</td>
                  <td className="px-6 py-4">{p.date_of_birth}</td>
                  <td className="px-6 py-4">{p.gender}</td>
                  <td className="px-6 py-4">
                    <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:text-red-800">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {patients.length === 0 && <p className="p-4 text-center text-gray-500">No patients found</p>}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h2 className="text-xl font-bold mb-4">Add New Patient</h2>
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <input type="text" placeholder="First Name" value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} className="border p-2 rounded" required />
                  <input type="text" placeholder="Last Name" value={formData.last_name} onChange={e => setFormData({...formData, last_name: e.target.value})} className="border p-2 rounded" required />
                </div>
                <div className="mb-4">
                  <input type="email" placeholder="Email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full border p-2 rounded" required />
                </div>
                <div className="mb-4">
                  <input type="text" placeholder="Phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border p-2 rounded" required />
                </div>
                <div className="mb-4">
                  <input type="date" value={formData.date_of_birth} onChange={e => setFormData({...formData, date_of_birth: e.target.value})} className="w-full border p-2 rounded" required />
                </div>
                <div className="mb-4">
                  <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full border p-2 rounded">
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="mb-4">
                  <select value={formData.blood_type} onChange={e => setFormData({...formData, blood_type: e.target.value})} className="w-full border p-2 rounded">
                    <option value="">Select Blood Type</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                  </select>
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Add Patient</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}