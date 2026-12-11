// Public pages (no login needed).
import { ic } from '../icons.js';
import { t } from '../i18n.js';
import { DISEASES } from '../data.js';

const sample = () => `<p class="note mt-3">${t('sample')}</p>`;
const err = (k) => `<span class="err" x-show="errors.${k}" x-text="errors.${k}"></span>`;
const legal = (title, sections) => `<div class="card max-w-3xl"><h1>${title}</h1><p class="text-mute text-sm mt-2">Last updated 1 December 2026</p>${sections.map((s) => `<h3 class="mt-5">${s[0]}</h3><p class="mt-1.5">${s[1]}</p>`).join('')}</div>`;

export const ROLE_CARDS = [
  ['patient', 'Patient Portal', 'Priya Sharma', 'heart-pulse'],
  ['doctor', 'Doctor Portal', 'Dr. Mehta', 'stethoscope'],
  ['reception', 'Receptionist Portal', 'Anita (Front Desk)', 'users'],
  ['admin', 'Admin Portal', 'Admin', 'shield-check']
];

export const PUBLIC = {
  home: () => `
  <section class="grid md:grid-cols-[1.05fr_1fr] gap-8 items-center pt-5 pb-9">
    <div>
      <span class="chip">${ic('sparkles', 14)} ${t('tagline')}</span>
      <h1 class="my-3.5">${t('hero.title')}</h1>
      <p class="text-mute text-[17px] max-w-[52ch]">${t('hero.sub')}</p>
      <div class="row mt-5"><a class="btn p" href="#login">${ic('calendar')} ${t('hero.book')}</a><a class="btn" href="#hospitals">${ic('map-pin')} ${t('hero.find')}</a></div>
      <div class="row text-mute text-sm mt-4">${ic('shield-check', 16)} DPDP Act 2023 ready · ${ic('lock', 16)} Encrypted records · Works offline</div>
    </div>
    <div class="card !p-0 overflow-hidden">
      <div class="row justify-between px-[18px] py-4" style="background:var(--tl);color:var(--on)"><b>Good morning, Priya</b><span class="chip" style="background:#ffffff26;color:#fff">Live</span></div>
      <div class="grid gap-4 p-[18px]">
        <div class="row justify-between"><div><div class="text-mute text-sm">Next appointment</div><b>Dr. Mehta · Cardiology</b><div class="text-sm">11:30 AM today</div></div>
          <div class="stat text-center bg-mint rounded-xl px-4 py-2"><span class="text-sm">Queue</span><b x-text="'#' + $store.s.myQueue"></b></div></div>
        <div><div class="text-mute text-sm">Blood pressure this week</div><div class="h-40"><canvas x-data="bpChart"></canvas></div></div>
        <div class="row"><span class="chip g">High</span><span class="text-sm">Prescription scanned: Metformin 500 mg</span></div>
      </div>
    </div>
  </section>
  <h2 class="mb-3.5">Everything in one place</h2>
  <div class="g3">${[['calendar', 'Appointments', 'Book, reschedule and track your live queue position.'], ['scan-line', 'Prescription scan', 'Photo to medicine list with OCR and a human review step.'], ['file-text', 'Medical records', 'Reports, prescriptions and visits on one timeline.'], ['map-pin', 'Hospital finder', 'Nearby hospitals with emergency and 24x7 filters.'], ['triangle-alert', 'Emergency QR', 'Blood group, allergies and contacts in one scan.'], ['message-circle', 'AI health assistant', 'Role-aware help that never replaces your doctor.']]
    .map((f) => `<div class="card"><div class="tile">${ic(f[0])}</div><h3 class="mt-3 mb-1">${f[1]}</h3><p class="text-mute text-sm">${f[2]}</p></div>`).join('')}</div>
  <div class="g4 mt-7">${[['heart-pulse', 'For patients', 'Easy access'], ['stethoscope', 'For doctors', 'Smart tools'], ['users', 'For receptionists', 'Smooth operations'], ['shield-check', 'For hospital admins', 'Better management']]
    .map((r) => `<div class="row !flex-nowrap"><div class="tile">${ic(r[0])}</div><div><b>${r[1]}</b><div class="text-mute text-sm">${r[2]}</div></div></div>`).join('')}</div>`,

  hospitals: () => finder(),

  doctors: () => `<div x-data="doctorSearch"><h1>Find doctors</h1>
    <div class="row my-4"><input class="inp max-w-sm" x-model="q" placeholder="Search by name or speciality" aria-label="Search doctors">
    <select class="inp max-w-[220px]" x-model="spec" aria-label="Speciality"><option value="">All specialities</option><template x-for="s in specs" :key="s"><option :value="s" x-text="s"></option></template></select></div>
    <div class="g3"><template x-for="d in shown" :key="d.name"><div class="card grid gap-3">
      <div class="row !flex-nowrap"><div class="av !w-12 !h-12" x-text="initials(d.name)"></div><div><b x-text="d.name"></b><div class="text-mute text-sm" x-text="d.spec + ' · ' + d.exp + ' yrs'"></div></div></div>
      <div class="text-sm" x-text="d.hospital"></div>
      <div class="row justify-between"><b x-text="'₹' + d.fee.toLocaleString('en-IN')"></b><a class="btn sm p" href="#login">Book</a></div></div></template></div>
    <p class="text-mute" x-show="!shown.length">No doctors match your search.</p>${sample()}</div>`,

  medicines: () => `<div x-data="medSearch"><h1>Medicine information</h1><p class="text-mute mt-2">General information only. Always follow your doctor's prescription.</p>
    <input class="inp max-w-md my-3" x-model="q" placeholder="Search medicines, e.g. Metformin" aria-label="Search medicines">
    <div class="g2"><template x-for="m in shown" :key="m[0]"><div class="card row !flex-nowrap !items-start"><div class="tile">${ic('pill')}</div><div><b x-text="m[0]"></b><div class="text-sm" x-text="'Used for: ' + m[1]"></div><div class="text-mute text-sm mt-1" x-text="m[2]"></div></div></div></template></div>
    <p class="text-mute" x-show="!shown.length">No medicine found.</p></div>`,

  diseases: () => `<h1>Disease knowledge</h1><p class="text-mute mt-2">Simple, trusted explanations of common conditions.</p>
    <div class="g3 mt-4">${DISEASES.map((d) => `<details class="card"><summary class="cursor-pointer"><b>${d[0]}</b><div class="text-mute text-sm">${d[1]}</div></summary><p class="text-sm mt-2"><b>Common signs:</b> ${d[2]}</p><p class="text-sm mt-1"><b>Prevention:</b> ${d[3]}</p></details>`).join('')}</div>`,

  calculators: () => `<h1>Health calculators</h1><div class="g2 mt-4" x-data="calc">
    <div class="card grid gap-3"><h3>BMI calculator</h3><div class="g2 !gap-3"><label class="lbl">Height (cm)<input class="inp" type="number" x-model.number="h"></label><label class="lbl">Weight (kg)<input class="inp" type="number" x-model.number="w"></label></div><div class="stat"><b x-text="bmi"></b><span class="text-mute" x-text="bmiLabel"></span></div></div>
    <div class="card grid gap-3"><h3>Daily water intake</h3><label class="lbl">Weight (kg)<input class="inp" type="number" x-model.number="ww"></label><label class="lbl">Activity<select class="inp" x-model="act"><option value="0">Light</option><option value="0.5">Moderate</option><option value="1">Active</option></select></label><div class="stat"><b x-text="water"></b><span class="text-mute">litres per day</span></div></div>
    <div class="card grid gap-3"><h3>Pregnancy due date</h3><label class="lbl">First day of last period<input class="inp" type="date" x-model="lmp"></label><div class="stat"><b x-text="due"></b><span class="text-mute" x-text="weeks !== null ? weeks + ' weeks pregnant' : 'estimated due date'"></span></div></div>
    <div class="card grid gap-3"><h3>Heart rate zones</h3><label class="lbl">Age<input class="inp" type="number" x-model.number="age"></label><template x-for="z in zones" :key="z[0]"><div class="row justify-between text-sm"><span x-text="z[0]"></span><b x-text="z[1] + '–' + z[2] + ' bpm'"></b></div></template></div></div>`,

  emergency: () => `<div class="card !border-0 text-white" style="background:var(--co)"><h1>${t('emergencyCall')}</h1><p class="my-3">Ambulance 108 · Police 112 · Women's helpline 1091 · Poison control 1800-116-117</p><div class="row"><a class="btn" href="tel:108">${ic('phone')} Call 108</a><a class="btn" href="#hospitals">Nearest emergency department</a></div></div>
    <div class="g2 mt-4">${[['Chest pain', 'Sit down, loosen tight clothing, call 108. Chew aspirin only if a doctor has advised it.'], ['Severe bleeding', 'Press firmly on the wound with a clean cloth and keep pressing until help arrives.'], ['Breathing difficulty', 'Keep the person upright and calm; use their inhaler if they have one.'], ['Burns', 'Cool under running water for 20 minutes; do not apply ice or toothpaste.'], ['Unconscious', 'Check breathing, place in the recovery position, call 108.'], ['Allergic reaction', 'Use an adrenaline pen if prescribed and call 108 immediately.']]
      .map((e) => `<div class="card"><h3 class="text-co">${e[0]}</h3><p class="text-sm mt-1.5">${e[1]}</p></div>`).join('')}</div>`,

  pricing: () => `<h1>Plans for every clinic</h1><p class="text-mute mt-2">Patients always use JeevanLink free.</p><div class="g3 mt-4">${[['Clinic', '₹0', 'Single clinic, up to 2 doctors', ['Appointments & queue', 'Prescription OCR', 'Patient records']], ['Hospital', '₹4,999/mo', 'Up to 50 doctors, multiple departments', ['Everything in Clinic', 'Receptionist portal', 'AI assistant', 'Analytics']], ['Network', 'Custom', 'Multiple branches and hospital networks', ['Everything in Hospital', 'Tenant isolation per branch', 'SSO & audit exports', 'Dedicated support']]]
    .map((p, i) => `<div class="card grid gap-3 ${i === 1 ? '!border-2 !border-tl' : ''}"><h3>${p[0]}</h3><div class="stat"><b>${p[1]}</b></div><p class="text-mute text-sm">${p[2]}</p>${p[3].map((f) => `<div class="row text-sm">${ic('check', 16)} ${f}</div>`).join('')}<a class="btn ${i === 1 ? 'p' : ''}" href="#contact">Get started</a></div>`).join('')}</div>`,

  help: () => `<h1>Help center</h1><div class="g2 mt-4">${[['How do I book an appointment?', 'Sign in, open Appointments, choose a doctor and a free slot, then confirm.'], ['Is the prescription scan accurate?', 'OCR marks each medicine with a confidence level. You must review and correct low-confidence rows before saving.'], ['Who can see my records?', "Only you and the doctors you allow in the Consent Center. Each hospital's data is kept separate."], ['Can the AI assistant diagnose me?', 'No. It gives information and helps with tasks; medical decisions are always made by a doctor.'], ['How do I download or delete my data?', 'Go to Data & Account in your portal to export everything or request account deletion.'], ['Does it work without internet?', 'Yes. JeevanLink is an installable app, and core screens work offline once loaded.']]
    .map((q) => `<details class="card"><summary class="cursor-pointer"><b>${q[0]}</b></summary><p class="text-sm text-mute mt-2">${q[1]}</p></details>`).join('')}</div>`,

  about: () => `<h1>About JeevanLink 2.O</h1><div class="g2 mt-4"><div class="card grid gap-3"><p>JeevanLink 2.O turns an ordinary hospital website into a secure, multilingual smart healthcare system. It connects patients, doctors, receptionists and administrators, from local clinics to hospital networks.</p><p>AI works as permission-controlled assistants that reduce paperwork, while every important medical decision stays with a healthcare professional.</p></div>
    <div class="card grid gap-4">${[['shield-check', 'Privacy first', "Built around India's DPDP Act 2023, ready for GDPR and HIPAA."], ['users', 'Multi-tenant', "Each hospital's data is isolated by organisation."], ['heart-pulse', 'FHIR aligned', 'Patient, Practitioner and MedicationRequest concepts.']].map((x) => `<div class="row !flex-nowrap"><div class="tile">${ic(x[0])}</div><div><b>${x[1]}</b><div class="text-mute text-sm">${x[2]}</div></div></div>`).join('')}</div></div>`,

  features: () => `<h1>Features</h1><div class="g3 mt-4">${[['Role-based dashboards', 'Patients, doctors, receptionists and admins each see only what they need.'], ['Live queues', 'Real-time queue positions and alerts over Socket.IO.'], ['OCR with human review', 'Confidence scoring on every extracted medicine.'], ['Emergency QR profile', 'Critical details available in one scan.'], ['Vaccination tracking', 'Schedules and reminders for the whole family.'], ['Multilingual', 'English, Hindi and Marathi with i18next.'], ['Offline PWA', 'Installable and usable on weak networks.'], ['Accessibility', 'Dark mode, keyboard support and reduced motion.'], ['Audit logs', 'Every access is recorded for compliance.']]
    .map((f) => `<div class="card"><h3>${f[0]}</h3><p class="text-mute text-sm mt-1.5">${f[1]}</p></div>`).join('')}</div>`,

  contact: () => `<h1>Contact support</h1><div class="g2 mt-4"><form class="card grid gap-3" x-data="contactForm" @submit.prevent="submit" novalidate>
    <label class="lbl">Name<input class="inp" x-model="f.name">${err('name')}</label><label class="lbl">Email<input class="inp" type="email" x-model="f.email">${err('email')}</label>
    <label class="lbl">Topic<select class="inp"><option>Patient help</option><option>Hospital onboarding</option><option>Technical issue</option></select></label>
    <label class="lbl">Message<textarea class="inp" rows="4" x-model="f.message"></textarea>${err('message')}</label>
    <button class="btn p" :disabled="busy" x-text="busy ? 'Sending…' : 'Send message'"></button></form>
    <div class="card grid gap-3 content-start"><div class="row">${ic('phone')} Helpline: 1800-000-0000 (9 AM–9 PM)</div><div class="row">${ic('message-circle')} support@jeevanlink.example</div><p class="note">Sample contact details for the prototype.</p></div></div>`,

  privacy: () => legal('Privacy policy', [['What we collect', 'Only the details needed for care: profile, appointments, prescriptions and reports you upload.'], ['How we use it', 'To provide appointments, records and reminders. AI features receive de-identified data only.'], ['Your rights', 'Under the DPDP Act 2023 you can access, correct, export or delete your data from the Consent Center.'], ['Security', 'Field-level encryption, signed file links, audit logs and multi-factor login.']]),
  terms: () => legal('Terms of service', [['Not medical advice', 'JeevanLink provides information and workflow support and does not replace a licensed professional.'], ['Accounts', 'Keep your login secure; enable multi-factor authentication.'], ['Hospitals', "Each organisation is responsible for the accuracy of its doctors' details and schedules."]]),
  accessibility: () => legal('Accessibility statement', [['Our goal', 'JeevanLink aims to meet WCAG 2.2 AA.'], ['Supported', 'Keyboard navigation, screen readers, dark mode, reduced motion, and three languages.'], ['Feedback', 'Tell us about any barrier through Contact support.']]),

  login: () => `<div class="g2 items-center max-w-[980px] mx-auto"><div><h1>Welcome back</h1><p class="text-mute mt-2">Sign in to your portal. In this prototype, pick a role to preview it.</p>
    <div class="g2 mt-5">${ROLE_CARDS.map((r) => `<button class="card row !flex-nowrap text-left" data-role="${r[0]}"><div class="tile">${ic(r[3])}</div><div><b>${r[1]}</b><div class="text-mute text-sm">${r[2]}</div></div></button>`).join('')}</div></div>
    <form class="card grid gap-3" data-login><h3>Sign in</h3><label class="lbl">Email or mobile<input class="inp" placeholder="you@example.com"></label><label class="lbl">Password<input class="inp" type="password" placeholder="••••••••"></label>
    <button class="btn p justify-center">Sign in</button><button type="button" class="btn justify-center" data-role="patient">Continue with Google</button><button type="button" class="btn justify-center" data-role="patient">${ic('lock')} Use a passkey</button><p class="note">Protected by multi-factor authentication.</p></form></div>`
};

export const finder = () => `<div x-data="finder"><h1>Find hospitals</h1>
  <div class="row my-3.5"><input class="inp max-w-sm" x-model="q" placeholder="Search hospitals near Dombivli" aria-label="Search hospitals">
  <button class="btn sm" :class="f24 && 'p'" @click="f24 = !f24" :aria-pressed="f24">24x7</button><button class="btn sm" :class="fem && 'p'" @click="fem = !fem" :aria-pressed="fem">Emergency</button><button class="btn sm" :class="f5 && 'p'" @click="f5 = !f5" :aria-pressed="f5">Within 5 km</button></div>
  <div class="g2"><div class="map" x-ref="map" aria-label="Map of hospitals"></div>
  <div class="grid gap-3 content-start"><p class="text-mute" x-show="loading">Loading hospitals…</p>
    <template x-for="h in shown" :key="h.id"><div class="card row !flex-nowrap cursor-pointer" :class="h.id === sel && '!border-2 !border-tl'" @click="sel = h.id">
      <div class="tile">${ic('heart-pulse')}</div><div class="flex-1"><div class="row justify-between"><b x-text="h.name"></b><span class="text-sm" x-text="'★ ' + h.rating"></span></div>
      <div class="text-mute text-sm" x-text="h.km + ' km · ' + h.area"></div>
      <div class="row mt-1.5"><span class="chip g" x-show="h.open24">Open 24x7</span><span class="chip r" x-show="h.emergency">Emergency</span></div>
      <div class="row mt-2"><a class="btn sm" href="tel:108" @click.stop>Call</a><a class="btn sm p" :href="directions(h)" target="_blank" rel="noopener" @click.stop>Directions</a></div></div></div></template>
    <p class="text-mute" x-show="!loading && !shown.length">No hospitals match these filters.</p></div></div>
  <p class="note mt-3">Sample hospitals for demonstration. Map tiles © OpenStreetMap contributors.</p></div>`;
