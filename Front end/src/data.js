// Sample data for the prototype. The mock API (api.js) serves this until a real backend is connected.
import dayjs from 'dayjs';

const today = dayjs();

export const HOSPITALS = [
  { id: 1, name: 'Sahyadri Care Hospital', area: 'Kalyan', lat: 19.2437, lng: 73.1305, rating: 4.6, open24: true, emergency: true },
  { id: 2, name: 'Dombivli City Clinic', area: 'Dombivli East', lat: 19.2183, lng: 73.0868, rating: 4.3, open24: true, emergency: false },
  { id: 3, name: 'Shivam Multispeciality', area: 'Dombivli West', lat: 19.2167, lng: 73.0750, rating: 4.1, open24: false, emergency: true },
  { id: 4, name: 'Thane Lifeline Hospital', area: 'Thane', lat: 19.2183, lng: 72.9781, rating: 4.7, open24: true, emergency: true },
  { id: 5, name: 'Sai Care Clinic', area: 'Thakurli', lat: 19.2253, lng: 73.0965, rating: 4.0, open24: false, emergency: false },
  { id: 6, name: 'Kalyan Heart Centre', area: 'Kalyan West', lat: 19.2403, lng: 73.1205, rating: 4.4, open24: true, emergency: true }
];
export const HOME = { lat: 19.2183, lng: 73.0868 };

export const DOCTORS = [
  { name: 'Dr. Arjun Mehta', spec: 'Cardiology', hospital: 'Sahyadri Care Hospital', exp: 14, fee: 800 },
  { name: 'Dr. Sana Khan', spec: 'General Medicine', hospital: 'Sai Care Clinic', exp: 9, fee: 400 },
  { name: 'Dr. Kavya Iyer', spec: 'Dermatology', hospital: 'Shivam Multispeciality', exp: 11, fee: 600 },
  { name: 'Dr. Rahul Joshi', spec: 'Paediatrics', hospital: 'Thane Lifeline Hospital', exp: 16, fee: 900 },
  { name: 'Dr. Meera Nair', spec: 'Gynaecology', hospital: 'Sahyadri Care Hospital', exp: 12, fee: 750 },
  { name: 'Dr. Vikram Rao', spec: 'Orthopaedics', hospital: 'Kalyan Heart Centre', exp: 20, fee: 1000 }
];

export const MEDICINES = [
  ['Paracetamol', 'Fever and mild pain', 'Do not exceed 4 g a day; avoid with heavy alcohol use.'],
  ['Metformin', 'Type 2 diabetes', 'Take with meals; may cause stomach upset at first.'],
  ['Atorvastatin', 'High cholesterol', 'Report unexplained muscle pain to your doctor.'],
  ['Pantoprazole', 'Acidity and ulcers', 'Take 30 minutes before breakfast.'],
  ['Amoxicillin', 'Bacterial infections', 'Finish the full course; tell your doctor about penicillin allergy.'],
  ['Cetirizine', 'Allergies', 'May cause drowsiness.']
];

export const DISEASES = [
  ['Diabetes', 'Long-term high blood sugar.', 'Frequent thirst, tiredness, slow healing', 'Balanced diet, regular activity, routine sugar checks'],
  ['Hypertension', 'Blood pressure that stays high.', 'Often no symptoms; headaches in some', 'Less salt, exercise, regular BP checks'],
  ['Dengue', 'Mosquito-borne viral fever.', 'High fever, body ache, rash', 'Remove standing water, use repellents'],
  ['Asthma', 'Airways narrow and swell.', 'Wheezing, breathlessness, cough', 'Avoid triggers, keep inhaler handy'],
  ['Tuberculosis', 'Bacterial infection, usually of the lungs.', 'Cough over 2 weeks, weight loss', 'Early testing, complete treatment'],
  ['Anaemia', 'Low haemoglobin in blood.', 'Tiredness, pale skin, dizziness', 'Iron-rich food, regular check-ups']
];

export const STATE = {
  appts: [
    { doctor: 'Dr. Arjun Mehta', spec: 'Cardiology', when: today.hour(11).minute(30).toISOString(), status: 'Queue #3' },
    { doctor: 'Dr. Kavya Iyer', spec: 'Dermatology', when: today.add(7, 'day').hour(16).minute(0).toISOString(), status: 'Confirmed' }
  ],
  meds: [
    { name: 'Paracetamol 500mg', when: 'After lunch', on: true },
    { name: 'Vitamin D3', when: 'Daily morning', on: true },
    { name: 'Metformin 500mg', when: 'After dinner', on: false }
  ],
  queue: {
    'Dr. Mehta': [{ t: 'T-14', name: 'Rohan Patil', st: 'In consultation' }, { t: 'T-15', name: 'Sneha Desai', st: 'Waiting' }, { t: 'T-16', name: 'Priya Sharma', st: 'Waiting' }],
    'Dr. Khan': [{ t: 'T-21', name: 'Amit Kumar', st: 'In consultation' }, { t: 'T-22', name: 'Neha Gupta', st: 'Waiting' }],
    'Dr. Iyer': [{ t: 'T-31', name: 'Farhan Shaikh', st: 'Waiting' }]
  },
  myQueue: 3,
  completed: 28,
  notes: [
    { title: 'Appointment reminder', body: 'Dr. Mehta today at 11:30 AM', at: today.subtract(20, 'minute').toISOString(), read: false },
    { title: 'Queue update', body: 'You are now #3 in line', at: today.subtract(5, 'minute').toISOString(), read: false },
    { title: 'Vaccination due', body: 'Influenza booster due soon', at: today.subtract(1, 'day').toISOString(), read: true },
    { title: 'Report ready', body: 'Blood test report uploaded', at: today.subtract(3, 'day').toISOString(), read: true }
  ],
  consent: [
    { label: 'Share records with my doctors', on: true },
    { label: 'Allow AI assistant to read de-identified records', on: true },
    { label: 'Share data with partner hospitals', on: false },
    { label: 'Receive health tips by SMS', on: false }
  ]
};

export const AUDIT = [
  ['12:41', 'Dr. Mehta', 'viewed record of Priya Sharma', '10.0.4.12'],
  ['12:38', 'Anita K.', 'called token T-14', '10.0.2.8'],
  ['12:30', 'Priya Sharma', 'updated consent settings', '49.36.x.x'],
  ['12:12', 'Admin', 'invited Dr. Sana Khan', '10.0.1.2'],
  ['11:58', 'System', 'nightly encrypted backup completed', '—'],
  ['11:40', 'Ramesh P.', 'blocked after 5 failed logins', '103.21.x.x']
];

export const OCR_SAMPLE = [
  { name: 'Metformin', dose: '500 mg', freq: 'Twice daily', conf: 0.96 },
  { name: 'Atorcpstatin', dose: '10 mg', freq: 'Once daily', conf: 0.71 },
  { name: 'Pantoprazole', dose: '40 mg', freq: 'Once daily', conf: 0.48 }
];
