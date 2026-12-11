// Zod schemas for every form. The backend should validate with the same rules.
import { z } from 'zod';

const mobile = z.string().trim().regex(/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/, 'Enter a valid Indian mobile number');

export const bookingSchema = z.object({
  doctor: z.string().min(1, 'Choose a doctor'),
  date: z.string().min(1, 'Choose a date').refine((d) => d >= new Date(Date.now() - 864e5).toISOString().slice(0, 10), 'Date cannot be in the past'),
  slot: z.string().min(1, 'Choose a time slot'),
  patient: z.string().trim().min(2, 'Enter the patient name').optional()
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter the full name'),
  mobile,
  age: z.preprocess((v) => (v === '' || v == null ? undefined : Number(v)), z.number({ required_error: 'Enter age', invalid_type_error: 'Enter age' }).int('Enter a valid age').min(0, 'Enter a valid age').max(120, 'Enter a valid age')),
  doctor: z.string().min(1)
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name'),
  email: z.string().trim().email('Enter a valid email'),
  message: z.string().trim().min(10, 'Message should be at least 10 characters')
});

export const emergencySchema = z.object({
  blood: z.string().min(1),
  allergies: z.string().trim().max(200),
  conditions: z.string().trim().max(200),
  contact1: z.string().trim().min(5, 'Add at least one emergency contact'),
  contact2: z.string().trim().optional()
});

export const prescriptionSchema = z.object({
  medicine: z.string().trim().min(2, 'Enter a medicine'),
  duration: z.string().trim().min(1, 'Enter a duration'),
  notes: z.string().trim().max(1000)
});

// Returns {} when valid, or { field: 'first error message' }.
export function check(schema, data) {
  const r = schema.safeParse(data);
  if (r.success) return {};
  const out = {};
  for (const i of r.error.issues) out[i.path[0]] ??= i.message;
  return out;
}
