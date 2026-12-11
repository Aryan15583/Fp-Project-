// Logged-in portal pages for each role.
import { ic } from '../icons.js';
import { t } from '../i18n.js';
import { AUDIT } from '../data.js';
import { finder } from './public.js';

const sample = () => `<p class="note mt-3">${t('sample')}</p>`;
const err = (k) => `<span class="err" x-show="errors.${k}" x-text="errors.${k}"></span>`;
const chip = (s) => `<span class="chip ${/Done|Confirmed|High|Active|Given/.test(s) ? 'g' : /Wait|Review|Due/.test(s) ? 'a' : /Low|Missed|Blocked/.test(s) ? 'r' : ''}">${s}</span>`;
// Same colours for values only known at runtime (used inside Alpine bindings)
const chipClass = `{'g': /Done|Confirmed|High|Active|Given/.test(s), 'a': /Wait|Review|Due|Queue/.test(s), 'r': /Low|Missed|Blocked/.test(s)}`;
const sw = (bind, label) => `<button class="sw" :aria-pressed="${bind}" @click="${bind} = !${bind}" aria-label="${label}"></button>`;

export const ROLES = {
  patient: { name: 'Priya Sharma', label: 'Patient Portal', nav: [['patient', 'house'], ['appointments', 'calendar'], ['scan', 'scan-line'], ['records', 'file-text'], ['vaccines', 'syringe'], ['find', 'map-pin'], ['notifications', 'bell'], ['account', 'user'], ['consent', 'shield-check'], ['export', 'download']] },
  doctor: { name: 'Dr. Mehta', label: 'Doctor Portal', nav: [['doctor', 'list'], ['patients', 'users'], ['notifications', 'bell'], ['account', 'user']] },
  reception: { name: 'Anita (Front Desk)', label: 'Receptionist Portal', nav: [['reception', 'list'], ['register', 'user'], ['appointments', 'calendar'], ['notifications', 'bell'], ['account', 'user']] },
  admin: { name: 'Admin', label: 'Admin Portal', nav: [['admin', 'chart-line'], ['users', 'users'], ['audit', 'file-text'], ['notifications', 'bell'], ['account', 'user']] }
};

const greeting = () => { const h = new Date().getHours(); return t(h < 12 ? 'greet.morning' : h < 17 ? 'greet.afternoon' : 'greet.evening'); };

export const PORTAL = {
  patient: () => `<div class="row justify-between mb-4"><div><h1 class="!text-[28px]">${greeting()}, Priya</h1><div class="text-mute">Stay healthy, stay happy.</div></div><a class="btn p" href="#appointments">${ic('calendar')} Book appointment</a></div>
  <div class="g2">
    <div class="card grid gap-3"><div class="row">${ic('calendar')}<b>Next appointment</b></div>
      <template x-if="$store.s.appts.length"><div class="row justify-between"><div><h3 x-text="$store.s.appts[0].doctor + ', ' + $store.s.appts[0].spec"></h3><div class="text-mute text-sm" x-text="$fmt($store.s.appts[0].when)"></div></div>
      <div class="stat text-center bg-mint rounded-xl px-[18px] py-2"><span class="text-sm">Queue position</span><b x-text="'#' + $store.s.myQueue"></b></div></div></template>
      <p class="text-mute" x-show="!$store.s.appts.length">No upcoming appointments.</p>
      <div class="row"><span class="chip g">● Live</span><span class="text-sm text-mute" x-text="'About ' + ($store.s.myQueue * 5) + ' min wait'"></span></div></div>
    <div class="card"><div class="row justify-between"><b>Your health overview</b><span class="chip g">Normal</span></div><div class="text-mute text-sm">Blood pressure (mmHg, systolic)</div><div class="h-44 mt-2"><canvas x-data="bpChart"></canvas></div></div>
    <div class="card grid gap-3"><b>Medicine reminders</b><template x-for="m in $store.s.meds" :key="m.name"><div class="row justify-between !flex-nowrap"><div class="row !flex-nowrap"><div class="tile !w-9 !h-9">${ic('pill', 18)}</div><div><div x-text="m.name"></div><div class="text-mute text-sm" x-text="m.when"></div></div></div>
      <button class="sw" :aria-pressed="m.on" @click="m.on = !m.on; $store.ui.toast('Reminder ' + (m.on ? 'on' : 'off') + ': ' + m.name)" :aria-label="'Reminder for ' + m.name"></button></div></template></div>
    <div class="card grid gap-3"><div class="row justify-between"><b>Recent reports</b><a href="#records" class="text-sm">View all</a></div>${[['Blood Test Report', '12 Aug 2026'], ['ECG Report', '05 Aug 2026'], ['Chest X-Ray', '20 Jul 2026']].map((r) => `<div class="row !flex-nowrap"><span class="chip r">PDF</span><div class="flex-1">${r[0]}<div class="text-mute text-sm">${r[1]}</div></div><a class="btn sm" href="#records">Open</a></div>`).join('')}</div>
    <div class="card row !flex-nowrap"><div class="tile">${ic('syringe')}</div><div class="flex-1"><b>Influenza booster due</b><div class="text-mute text-sm">20 December 2026</div></div><a class="btn sm" href="#vaccines">Schedule</a></div>
    <a class="card row !flex-nowrap no-underline text-ink !border-co" href="#emergency-profile"><div class="tile !bg-co2 !text-co">${ic('triangle-alert')}</div><div class="flex-1"><b>Emergency profile</b><div class="text-mute text-sm">Blood group O+ · Allergy: Penicillin</div></div></a>
  </div>${sample()}`,

  appointments: () => `<div class="g2" x-data="booking">
    <form class="card grid gap-3 content-start" @submit.prevent="submit" novalidate><h3>Book an appointment</h3>
      <label class="lbl">Doctor<select class="inp" x-model="doctor"><template x-for="d in doctors" :key="d.name"><option :value="d.name + '|' + d.spec" x-text="d.name + ' · ' + d.spec"></option></template></select>${err('doctor')}</label>
      <label class="lbl">Date<input class="inp" type="date" x-model="date" :min="min">${err('date')}</label>
      <div><div class="text-mute text-sm mb-1.5">Available slots</div><div class="row"><template x-for="s in slots" :key="s"><button type="button" class="slot" :class="slot === s && 'on'" @click="slot = s" x-text="s"></button></template></div>${err('slot')}</div>
      <template x-if="$store.s.role !== 'patient'"><label class="lbl">Patient name<input class="inp" x-model="patient" placeholder="Patient name">${err('patient')}</label></template>
      <button class="btn p justify-center" :disabled="busy" x-text="busy ? 'Booking…' : 'Confirm booking'"></button></form>
    <div class="card"><h3 class="mb-2.5" x-text="$store.s.role === 'patient' ? 'My appointments' : 'Bookings'"></h3>
      <table class="t stack"><thead><tr><th>Doctor</th><th>When</th><th>Status</th><th></th></tr></thead><tbody>
      <template x-for="(a, i) in $store.s.appts" :key="a.when + a.doctor"><tr><td><b x-text="a.doctor"></b><div class="text-mute text-sm" x-text="a.spec"></div></td><td x-text="$fmt(a.when)"></td><td><span class="chip" :class="(s => (${chipClass}))(a.status)" x-text="a.status"></span></td><td><button class="btn sm" @click="cancel(i)">Cancel</button></td></tr></template>
      </tbody></table><p class="text-mute mt-3" x-show="!$store.s.appts.length">No appointments yet.</p></div></div>`,

  scan: () => `<div x-data="ocr"><div class="card row justify-between mb-4"><div class="row">${ic('scan-line')}<b>Prescription Scan</b><span class="text-mute text-sm">Upload a photo; OCR extracts the medicines for you to check.</span></div>
    <label class="btn cursor-pointer">${ic('upload')} Upload photo<input type="file" accept="image/*" class="hidden" @change="upload"></label></div>
    <div class="g2"><div><template x-if="img"><img :src="img" alt="Uploaded prescription" class="w-full rounded-xl"></template>
      <div class="rx" x-show="!img">℞<br>Tab. Metformin 500 mg — BD<br>Tab. Atorvastatin 10 mg — OD<br>Tab. Pantoprazole 40 mg — OD (empty stomach)<br><span class="opacity-60">Dr. A. Mehta · Reg. 45821</span></div></div>
    <div class="card grid gap-3 content-start"><h3>Extracted medicines</h3>
      <p class="text-mute" x-show="busy">Reading prescription…</p>
      <div class="rounded-xl bg-am2 text-am px-3.5 py-2.5 text-sm row">${ic('triangle-alert', 16)} Please review highlighted rows before saving.</div>
      <div class="overflow-x-auto"><table class="t min-w-[480px]"><thead><tr><th>Medicine</th><th>Dose</th><th>Frequency</th><th>Confidence</th></tr></thead><tbody>
      <template x-for="(r, i) in rows" :key="i"><tr :class="{'lowrow': level(r.conf) === 'Low', 'revrow': level(r.conf) === 'Review'}">
        <td><input class="cell" x-model="r.name" aria-label="Medicine"></td><td><input class="cell" x-model="r.dose" aria-label="Dose"></td><td><input class="cell" x-model="r.freq" aria-label="Frequency"></td>
        <td><span class="chip" :class="{'g': level(r.conf) === 'High', 'a': level(r.conf) === 'Review', 'r': level(r.conf) === 'Low'}" x-text="level(r.conf) + ' ' + Math.round(r.conf * 100) + '%'"></span></td></tr></template></tbody></table></div>
      <label class="row !flex-nowrap text-sm"><input type="checkbox" x-model="ok" class="w-5 h-5"> I have checked every medicine against the original</label>
      <div class="row"><label class="btn cursor-pointer">Re-scan<input type="file" accept="image/*" class="hidden" @change="upload"></label><button class="btn p" :disabled="!ok || busy" @click="save">Save prescription</button></div></div></div></div>`,

  records: () => `<div class="row justify-between mb-3.5"><h1 class="!text-[28px]">Medical records</h1></div><div class="g2">
    <div class="card"><h3 class="mb-3">Timeline</h3><div class="tl-list">${[['12 Aug 2026', 'Blood test · CBC & HbA1c', 'City Diagnostics Lab'], ['05 Aug 2026', 'ECG · normal sinus rhythm', 'Dr. Mehta'], ['20 Jul 2026', 'Chest X-Ray · clear', 'Thane Lifeline Hospital'], ['02 Jun 2026', 'Consultation · diabetes follow-up', 'Dr. Khan'], ['15 Mar 2026', 'Prescription · Metformin started', 'Dr. Khan']].map((x) => `<div><div class="text-mute text-sm">${x[0]}</div><b>${x[1]}</b><div class="text-sm">${x[2]}</div></div>`).join('')}</div></div>
    <div class="grid gap-4 content-start"><div class="card grid gap-2"><h3>Health summary</h3>${[['Blood group', 'O+'], ['Allergies', 'Penicillin'], ['Conditions', 'Type 2 diabetes'], ['Current medicines', 'Metformin 500 mg, Vitamin D3'], ['HbA1c (Aug)', '6.4 %'], ['Last BP', '118/78 mmHg']].map((r) => `<div class="row justify-between border-b border-line pb-2"><span class="text-mute">${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>
    <div class="card grid gap-3" x-data="pdfView"><div class="row justify-between"><h3>Report preview</h3><label class="btn sm cursor-pointer">${ic('upload', 16)} Upload PDF<input type="file" accept="application/pdf" class="hidden" @change="open"></label></div>
      <p class="text-mute text-sm" x-show="!name">Upload a PDF report to preview it here.</p><p class="text-mute text-sm" x-show="busy">Rendering…</p><p class="err" x-show="err" x-text="err"></p>
      <div x-show="name && !err"><div class="text-sm mb-2" x-text="name + (pages ? ' · ' + pages + ' page(s)' : '')"></div><canvas x-ref="canvas" class="w-full rounded-lg border border-line"></canvas></div></div></div></div>${sample()}`,

  vaccines: () => `<h1 class="!text-[28px] mb-3.5">Vaccinations</h1><div class="card"><table class="t stack"><thead><tr><th>Vaccine</th><th>For</th><th>Date</th><th>Status</th></tr></thead><tbody>${[['COVID-19 booster', 'Priya', '10 Jan 2026', 'Given'], ['Hepatitis B (3rd)', 'Priya', '04 Apr 2026', 'Given'], ['Influenza', 'Priya', '20 Dec 2026', 'Due'], ['MMR (2nd)', 'Aarav (son)', '15 Jan 2027', 'Due'], ['Tetanus', 'Priya', '12 Feb 2025', 'Missed']].map((v) => `<tr><td><b>${v[0]}</b></td><td>${v[1]}</td><td>${v[2]}</td><td>${chip(v[3])}</td></tr>`).join('')}</tbody></table></div>${sample()}`,

  find: () => finder(),

  'emergency-profile': () => `<div class="g2 max-w-[900px]" x-data="emProfile" x-effect="makeQr()">
    <div class="card !p-0 overflow-hidden text-center"><div class="row px-3.5 py-3.5 text-white" style="background:var(--co)">${ic('triangle-alert')}<b>Emergency Info</b></div>
      <div class="grid justify-items-center gap-2.5 p-5"><img :src="qr" alt="Emergency QR code" class="w-44 h-44 rounded-xl bg-white p-2" x-show="qr"><div class="text-mute text-sm">First responders scan to see critical details</div>
      <a class="btn sos w-full justify-center" href="tel:108">${ic('phone')} SOS – Call 108</a></div></div>
    <form class="card grid gap-3" @submit.prevent="save" novalidate><h3>Critical details</h3>
      <label class="lbl">Blood group<select class="inp" x-model="f.blood"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select></label>
      <label class="lbl">Allergies<input class="inp" x-model="f.allergies"></label><label class="lbl">Conditions<input class="inp" x-model="f.conditions"></label>
      <label class="lbl">Emergency contact 1<input class="inp" x-model="f.contact1" placeholder="Name and mobile number">${err('contact1')}</label>
      <label class="lbl">Emergency contact 2<input class="inp" x-model="f.contact2" placeholder="Name and mobile number"></label>
      <button class="btn p justify-center">Save emergency profile</button></form></div>`,

  notifications: () => `<div class="row justify-between mb-3.5"><h1 class="!text-[28px]">Notifications</h1><button class="btn sm" @click="$store.s.notes.forEach(n => n.read = true)">Mark all read</button></div>
    <div class="grid gap-3"><template x-for="n in $store.s.notes" :key="n.at + n.title"><div class="card row !flex-nowrap" :class="n.read && 'opacity-60'" @click="n.read = true">
      <div class="tile">${ic('bell')}</div><div class="flex-1"><b x-text="n.title"></b><div class="text-mute text-sm" x-text="n.body"></div></div><div class="grid justify-items-end gap-1"><span class="text-mute text-xs" x-text="$ago(n.at)"></span><span class="chip" x-show="!n.read">New</span></div></div></template></div>`,

  account: (r) => `<div class="g2"><form class="card grid gap-3 content-start" @submit.prevent="$store.ui.toast('Profile saved')"><h3>Profile</h3><label class="lbl">Full name<input class="inp" value="${r.name}"></label><label class="lbl">Mobile<input class="inp" value="+91 98765 43210"></label><button class="btn p justify-center">Save</button></form>
    <div class="card grid gap-3 content-start" x-data="{mfa: true, pass: true, motion: false}"><h3>Security & display</h3>
      <div class="row justify-between"><span>Multi-factor authentication</span>${sw('mfa', 'Multi-factor authentication')}</div>
      <div class="row justify-between"><span>Passkey sign-in</span>${sw('pass', 'Passkey sign-in')}</div>
      <div class="row justify-between"><span>Theme</span><select class="inp !w-auto" @change="document.documentElement.dataset.theme = $event.target.value"><option value="">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
      <h3 class="mt-2">Active sessions</h3><div class="row justify-between text-sm"><span>Chrome · Windows · Dombivli</span><span class="chip g">This device</span></div><div class="row justify-between text-sm"><span>Android app · Mumbai</span><button class="btn sm" @click="$el.closest('div').remove(); $store.ui.toast('Session signed out')">Sign out</button></div></div></div>`,

  consent: () => `<h1 class="!text-[28px]">Consent center</h1><p class="text-mute mt-1 mb-3">You decide who sees your health data. Changes apply immediately and are logged.</p>
    <div class="card grid gap-3 max-w-3xl"><template x-for="c in $store.s.consent" :key="c.label"><div class="row justify-between !flex-nowrap border-b border-line pb-3"><span x-text="c.label"></span>
      <button class="sw" :aria-pressed="c.on" @click="c.on = !c.on; $store.ui.toast('Consent updated and logged')" :aria-label="c.label"></button></div></template>
      <h3>Doctors with access</h3><div x-data="{list: ['Dr. Arjun Mehta · Sahyadri Care Hospital', 'Dr. Sana Khan · Sai Care Clinic']}"><template x-for="(d, i) in list" :key="d"><div class="row justify-between py-1.5"><span x-text="d"></span><button class="btn sm" @click="list.splice(i, 1); $store.ui.toast('Access revoked')">Revoke</button></div></template><p class="text-mute text-sm" x-show="!list.length">No doctors have access.</p></div></div>`,

  export: () => `<h1 class="!text-[28px] mb-3.5">Data & account</h1><div class="g2 max-w-[900px]">
    <div class="card grid gap-3"><div class="tile">${ic('download')}</div><h3>Export my data</h3><p class="text-mute text-sm">Get your profile, appointments, prescriptions and reports as a FHIR-compatible file.</p><button class="btn p justify-center" @click="$store.ui.toast('Export requested. You will get a secure link by SMS.')">Request export</button></div>
    <div class="card grid gap-3 !border-co" x-data="{ask: false}"><div class="tile !bg-co2 !text-co">${ic('triangle-alert')}</div><h3>Delete my account</h3><p class="text-mute text-sm">Your data is removed within 30 days, except records hospitals must keep by law.</p>
      <button class="btn justify-center !text-co" x-show="!ask" @click="ask = true">Request deletion</button>
      <div class="row" x-show="ask"><span class="text-sm">Are you sure? This cannot be undone.</span><button class="btn sm !text-co" @click="ask = false; $store.ui.toast('Deletion requested. We will confirm by SMS.')">Yes, delete</button><button class="btn sm" @click="ask = false">Cancel</button></div></div></div>`,

  doctor: () => `<div class="grid gap-4" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))">
    <div class="card"><div class="row justify-between"><h3>Today's queue</h3><span class="text-mute text-sm">Total: 24</span></div><table class="t mt-2"><tbody>${[['Rohan Patil', 'Done'], ['Sneha Desai', 'Done'], ['Priya Sharma', 'In consultation'], ['Amit Kumar', 'Waiting'], ['Neha Gupta', 'Waiting']].map((p, i) => `<tr class="${i === 2 ? 'bg-mint' : ''}"><td>#${i + 1}</td><td>${p[0]}</td><td>${chip(p[1])}</td></tr>`).join('')}</tbody></table></div>
    <div class="card grid gap-3 content-start" x-data="{approved: false}"><h3>Patient details</h3><div class="row !flex-nowrap"><div class="av !w-14 !h-14 text-xl">PS</div><div><b>Priya Sharma</b><div class="text-mute text-sm">Age 34 · Female · Mumbai</div></div></div>
      <span class="chip r justify-self-start">${ic('triangle-alert', 14)} Allergy: Penicillin</span><b class="text-sm">Visit timeline</b><div class="tl-list text-sm"><div>12:45 PM · Checked in</div><div>11:30 AM · Consultation booked</div><div>05 Aug · ECG normal</div></div>
      <div class="rounded-xl bg-mint p-3"><div class="row text-sm">${ic('sparkles', 16)}<b x-text="approved ? 'AI summary · approved by doctor' : 'AI summary · needs doctor approval'"></b></div><p class="text-sm my-1.5">HbA1c improved from 7.1% to 6.4% over 5 months. BP stable. No new symptoms reported.</p>
      <div class="row" x-show="!approved"><button class="btn sm p" @click="approved = true; $store.ui.toast('Summary approved and added to notes')">Approve</button><button class="btn sm">Edit</button></div></div></div>
    <form class="card grid gap-3 content-start" x-data="rxForm" @submit.prevent="submit" novalidate><h3>Write prescription</h3><label class="lbl">Medicine<input class="inp" x-model="f.medicine">${err('medicine')}</label>
      <div class="g2 !gap-3"><label class="lbl">Frequency<select class="inp" x-model="f.freq"><option>Twice daily</option><option>Once daily</option><option>Thrice daily</option></select></label><label class="lbl">Duration<input class="inp" x-model="f.duration">${err('duration')}</label></div>
      <label class="lbl">Consultation notes<textarea class="inp" rows="4" x-model="f.notes"></textarea></label><button class="btn p justify-center">Sign & send to patient</button></form></div>`,

  patients: () => `<div x-data="{q: ''}"><input class="inp max-w-sm mb-3.5" x-model="q" placeholder="Search patients" aria-label="Search patients"><div class="card"><table class="t stack"><thead><tr><th>Patient</th><th>Age</th><th>Condition</th><th>Last visit</th><th></th></tr></thead><tbody>${[['Priya Sharma', 34, 'Type 2 diabetes', 'Today'], ['Rohan Patil', 52, 'Hypertension', 'Today'], ['Sneha Desai', 28, 'Migraine', '02 Dec'], ['Amit Kumar', 61, 'Post-angioplasty', '28 Nov']].map((p) => `<tr x-show="'${p[0]} ${p[2]}'.toLowerCase().includes(q.toLowerCase())"><td><b>${p[0]}</b></td><td>${p[1]}</td><td>${p[2]}</td><td>${p[3]}</td><td><a class="btn sm" href="#doctor">Open</a></td></tr>`).join('')}</tbody></table></div>${sample()}</div>`,

  reception: () => `<div x-data="reception"><div class="g4 mb-4"><div class="card stat"><span class="text-mute text-sm">Waiting</span><b x-text="waiting"></b></div><div class="card stat"><span class="text-mute text-sm">In consultation</span><b x-text="inCons"></b></div><div class="card stat"><span class="text-mute text-sm">Completed</span><b x-text="$store.s.completed"></b></div><div class="card stat"><span class="text-mute text-sm">Avg wait</span><b>14 min</b></div></div>
    <div class="row justify-between mb-3"><div class="row"><span class="chip g">● Live</span><span class="text-mute text-sm">Queue updates in real time</span></div><a class="btn p" href="#register">${ic('user')} Register walk-in</a></div>
    <div class="g3"><template x-for="(tokens, d) in $store.s.queue" :key="d"><div class="qcol"><b x-text="d"></b>
      <template x-for="(tk, i) in tokens" :key="tk.t"><div class="tok"><div class="row justify-between"><b x-text="tk.t"></b><span class="chip" :class="tk.st === 'Waiting' ? 'a' : ''" x-text="tk.st"></span></div><div x-text="tk.name"></div>
        <div class="row"><button class="btn sm" x-show="tk.st === 'Waiting'" @click="call(d, i)">Call in</button><button class="btn sm" x-show="tk.st !== 'Waiting'" @click="done(d, i)">Mark done</button></div></div></template>
      <p class="text-mute text-sm" x-show="!tokens.length">Queue empty</p></div></template></div></div>`,

  register: () => `<form class="card grid gap-3 max-w-3xl" x-data="registerForm" @submit.prevent="submit" novalidate><h3>Register patient</h3><div class="g2 !gap-3">
    <label class="lbl">Full name<input class="inp" x-model="f.name">${err('name')}</label><label class="lbl">Mobile<input class="inp" x-model="f.mobile" placeholder="+91 98765 43210">${err('mobile')}</label>
    <label class="lbl">Age<input class="inp" type="number" x-model="f.age">${err('age')}</label><label class="lbl">Gender<select class="inp"><option>Female</option><option>Male</option><option>Other</option></select></label>
    <label class="lbl">Doctor<select class="inp" x-model="f.doctor"><template x-for="d in Object.keys($store.s.queue)" :key="d"><option :value="d" x-text="d"></option></template></select></label><label class="lbl">Visit type<select class="inp"><option>Walk-in</option><option>Follow-up</option></select></label></div>
    <button class="btn p justify-center">Register & add to queue</button></form>`,

  admin: () => `<div class="g4 mb-4">${[['Total patients', '12,480'], ['Doctors', '86'], ['Appointments today', '342'], ['Active sessions', '1,129']].map((s) => `<div class="card stat"><span class="text-mute text-sm">${s[0]}</span><b>${s[1]}</b></div>`).join('')}</div>
    <div class="g2"><div class="card"><h3 class="mb-3">Appointments by branch</h3><div class="h-64"><canvas x-data="branchChart"></canvas></div></div>
    <div class="card"><h3 class="mb-2.5">Recent audit log</h3>${AUDIT.slice(0, 5).map((a) => `<div class="row justify-between !flex-nowrap text-sm border-b border-line py-2"><span><b>${a[1]}</b> ${a[2]}</span><span class="text-mute">${a[0]}</span></div>`).join('')}<a class="btn sm mt-3" href="#audit">View all</a></div></div>${sample()}`,

  users: () => `<div class="row justify-between mb-3.5"><input class="inp max-w-xs" placeholder="Search users" aria-label="Search users"><button class="btn p" @click="$store.ui.toast('Invite sent')">${ic('user')} Invite user</button></div>
    <div class="card"><table class="t stack"><thead><tr><th>Name</th><th>Role</th><th>Branch</th><th>MFA</th><th>Status</th></tr></thead><tbody>${[['Dr. Arjun Mehta', 'Doctor', 'Kalyan', 'On', 'Active'], ['Anita Kulkarni', 'Receptionist', 'Dombivli', 'On', 'Active'], ['Priya Sharma', 'Patient', '—', 'Off', 'Active'], ['Dr. Sana Khan', 'Doctor', 'Thakurli', 'On', 'Active'], ['Ramesh Pawar', 'Receptionist', 'Thane', 'Off', 'Blocked']].map((u) => `<tr><td><b>${u[0]}</b></td><td><span class="chip">${u[1]}</span></td><td>${u[2]}</td><td>${u[3]}</td><td>${chip(u[4])}</td></tr>`).join('')}</tbody></table></div>
    <div class="card mt-4"><h3 class="mb-2.5">Role permissions</h3><div class="overflow-x-auto"><table class="t"><thead><tr><th>Permission</th><th>Patient</th><th>Doctor</th><th>Receptionist</th><th>Admin</th></tr></thead><tbody>${[['View own records', '✓', '—', '—', '—'], ['View patient records (with consent)', '—', '✓', '—', '—'], ['Write prescriptions', '—', '✓', '—', '—'], ['Manage queue', '—', '—', '✓', '✓'], ['Manage users', '—', '—', '—', '✓']].map((r) => `<tr>${r.map((c, i) => `<td class="${i ? 'text-center' : ''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`,

  audit: () => `<div class="card"><table class="t stack"><thead><tr><th>Time</th><th>User</th><th>Action</th><th>IP</th></tr></thead><tbody>${AUDIT.map((a) => `<tr><td>${a[0]}</td><td><b>${a[1]}</b></td><td>${a[2]}</td><td>${a[3]}</td></tr>`).join('')}</tbody></table></div>${sample()}`
};
