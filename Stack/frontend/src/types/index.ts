export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: string;
  hospital: number | null;
}

export interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  gender: string;
  blood_type: string;
  medical_history: string;
}

export interface Invoice {
  id: number;
  patient_name: string;
  invoice_number: string;
  amount: string;
  total_amount: string;
  status: string;
  created_at: string;
}

export interface Appointment {
  id: number;
  patient_name: string;
  appointment_date: string;
  appointment_type: string;
  status: string;
  reason: string;
}