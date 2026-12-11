// Axios client for the NestJS REST API and the FastAPI OCR service.
// With no VITE_API_URL set, a mock adapter answers from sample data so the UI works on its own.
import axios from 'axios';
import { HOSPITALS, DOCTORS, OCR_SAMPLE } from './data.js';

const baseURL = import.meta.env.VITE_API_URL;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const routes = {
  'get /hospitals': () => HOSPITALS,
  'get /doctors': () => DOCTORS,
  'post /appointments': (body) => ({ id: Date.now(), ...body, status: 'Confirmed' }),
  'post /ocr/prescription': () => ({ medicines: OCR_SAMPLE.map((m) => ({ ...m })) }),
  'post /patients': (body) => ({ id: Date.now(), ...body }),
  'post /contact': () => ({ ok: true }),
  'post /emergency-profile': (body) => ({ ok: true, ...body })
};

async function mockAdapter(config) {
  await wait(config.url.startsWith('/ocr') ? 900 : 250);
  const key = `${config.method} ${config.url}`;
  const handler = routes[key];
  let body = config.data;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch {} }
  if (!handler) return Promise.reject(Object.assign(new Error(`No mock for ${key}`), { config }));
  return { data: handler(body), status: 200, statusText: 'OK', headers: {}, config };
}

export const api = axios.create({ baseURL: baseURL || '/api', timeout: 15000, adapter: baseURL ? undefined : mockAdapter });

api.interceptors.request.use((config) => {
  let token = null;
  try { token = sessionStorage.getItem('jl-token'); } catch {}
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
