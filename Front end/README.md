# JeevanLink 2.O – Frontend

**Linking Jeevan with Swasthya.** The frontend of JeevanLink 2.O, a smart healthcare assistant and patient support system, built with the frontend stack chosen in the project report.

## Run it

You need Node.js 18 or newer.

```bash
npm install
npm run dev       # development server at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
```

The app works on its own with sample data. To connect real services later, copy `.env.example` to `.env` and set:

| Variable | What it connects |
|---|---|
| `VITE_API_URL` | NestJS REST API (appointments, patients, hospitals) and the FastAPI OCR endpoint |
| `VITE_SOCKET_URL` | Socket.IO server for live queue updates |

## Tech stack (from the report)

| Technology | Where it is used |
|---|---|
| HTML5, CSS3, JavaScript (ES6+) | All pages, written as ES modules |
| Vite | Dev server and production build (`vite.config.js`) |
| Tailwind CSS | Styling and theme colours (`tailwind.config.js`, `src/styles.css`) |
| Alpine.js | Interactive parts: forms, filters, toggles, queue board, AI assistant (`src/components.js`) |
| Navigo | Client-side routing between pages (`src/main.js`) |
| Axios | API client with auth header and a built-in mock API (`src/api.js`) |
| Socket.IO Client | Live queue position and notifications (`src/realtime.js`) |
| i18next | English, Hindi and Marathi (`src/i18n.js`) |
| Day.js | Appointment dates, greetings, due-date calculator, "5 minutes ago" times |
| Zod | Validation for booking, registration, contact, prescription and emergency forms (`src/schemas.js`) |
| Chart.js | Blood pressure trend and appointments-by-branch charts |
| PDF.js | Preview uploaded PDF reports on the Medical Records page |
| QRCode.js (`qrcode`) | Emergency profile QR code, updated live as details change |
| Lucide Icons | All icons (`src/icons.js`) |
| Leaflet + OpenStreetMap | Hospital finder map |
| Vite PWA + Workbox | Installable app with offline caching |

Not included yet: Google Maps/Places and reCAPTCHA v3 need API keys, so the hospital finder uses Leaflet + OpenStreetMap (the free option in the report).

## Pages

**Public:** Home, Find Hospitals, Find Doctors, Medicine Information, Disease Knowledge, Health Calculators, Emergency, Pricing, Help Center, About, Features, Contact Support, Privacy Policy, Terms of Service, Accessibility Statement, Login.

**Patient portal:** Dashboard, Appointments, Prescription Scan (OCR with confidence levels and a required human review step), Medical Records, Vaccinations, Hospital Finder, Emergency QR Profile, Notifications, Profile & Settings, Consent Center, Data Export & Account Deletion.

**Doctor portal:** Today's Queue with patient details, AI summary that needs approval, Write Prescription, Patients.

**Receptionist portal:** Live Queue board, Register Patient, Bookings.

**Admin portal:** Overview, Users & Roles with a permission table, Audit Logs, System Settings.

On the Login page, pick a role to open that portal. A floating AI assistant appears on every portal page and points to emergency services when it detects emergency words.

## Folder structure

```
Front end/
├── index.html            App shell, AI assistant and toast
├── public/icon.svg       App icon (also used by the PWA)
├── src/
│   ├── main.js           Router, page shells, language switch
│   ├── components.js     Alpine.js stores and components
│   ├── views/public.js   Public pages
│   ├── views/portal.js   Patient, doctor, receptionist and admin pages
│   ├── api.js            Axios client and mock API
│   ├── realtime.js       Socket.IO live updates
│   ├── schemas.js        Zod form schemas
│   ├── i18n.js           i18next translations
│   ├── widgets.js        Chart.js, Leaflet, QR code, PDF.js
│   ├── icons.js          Lucide icons
│   ├── data.js           Sample data
│   └── styles.css        Tailwind and theme
├── tailwind.config.js
├── vite.config.js
└── package.json
```

> All names, hospitals and numbers are sample data for demonstration. This app is not a replacement for professional medical advice.
