// Alpine.js stores and components used by the views.
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { api } from './api.js';
import { STATE, HOME, DOCTORS, MEDICINES, OCR_SAMPLE } from './data.js';
import { check, bookingSchema, registerSchema, contactSchema, emergencySchema, prescriptionSchema } from './schemas.js';
import { lineChart, barChart, hospitalMap, qrDataUrl, renderPdf } from './widgets.js';

dayjs.extend(relativeTime);
dayjs.extend(customParseFormat);

const km = (a, b) => {
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
};
const todayIso = () => dayjs().format('YYYY-MM-DD');

export function registerAlpine(Alpine) {
  let role = null;
  try { role = sessionStorage.getItem('jl-role'); } catch {}
  Alpine.store('s', { ...structuredClone(STATE), role });
  Alpine.store('ui', {
    msg: '', timer: 0, chat: false, portal: false,
    toast(m) { this.msg = m; clearTimeout(this.timer); this.timer = setTimeout(() => { this.msg = ''; }, 2400); }
  });
  const S = () => Alpine.store('s');
  const toast = (m) => Alpine.store('ui').toast(m);

  // Helpers available in templates as $fmt / $ago
  Alpine.magic('fmt', () => (iso, f = 'D MMM · h:mm A') => dayjs(iso).format(f));
  Alpine.magic('ago', () => (iso) => dayjs(iso).fromNow());

  Alpine.data('bpChart', () => ({ init() { lineChart(this.$el, ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], [124, 121, 123, 119, 121, 122, 118], 'mmHg'); } }));
  Alpine.data('branchChart', () => ({ init() { barChart(this.$el, ['Dombivli', 'Kalyan', 'Thane', 'Mumbai Central'], [142, 98, 64, 38]); } }));

  Alpine.data('finder', () => ({
    q: '', f24: false, fem: false, f5: false, sel: 1, list: [], loading: true, m: null,
    async init() {
      this.list = (await api.get('/hospitals')).data.map((h) => ({ ...h, km: +km(HOME, h).toFixed(1) })).sort((a, b) => a.km - b.km);
      this.loading = false;
      this.m = hospitalMap(this.$refs.map, (id) => { this.sel = id; });
      this.$watch('shown', () => this.m.show(this.shown, this.sel));
      this.$watch('sel', () => this.m.show(this.shown, this.sel));
      this.m.show(this.shown, this.sel);
    },
    get shown() {
      const q = this.q.toLowerCase();
      return this.list.filter((h) => (h.name + h.area).toLowerCase().includes(q) && (!this.f24 || h.open24) && (!this.fem || h.emergency) && (!this.f5 || h.km <= 5));
    },
    directions(h) { return `https://www.openstreetmap.org/directions?route=${HOME.lat}%2C${HOME.lng}%3B${h.lat}%2C${h.lng}`; }
  }));

  Alpine.data('doctorSearch', () => ({
    q: '', spec: '', list: DOCTORS, specs: [...new Set(DOCTORS.map((d) => d.spec))],
    get shown() { const q = this.q.toLowerCase(); return this.list.filter((d) => (d.name + d.spec).toLowerCase().includes(q) && (!this.spec || d.spec === this.spec)); },
    initials(n) { return n.replace('Dr. ', '').split(' ').map((p) => p[0]).join(''); }
  }));

  Alpine.data('medSearch', () => ({ q: '', get shown() { const q = this.q.toLowerCase(); return MEDICINES.filter((m) => (m[0] + m[1]).toLowerCase().includes(q)); } }));

  Alpine.data('calc', () => ({
    h: 165, w: 62, ww: 62, act: 0, lmp: '', age: 30,
    get bmi() { const h = this.h / 100; return h > 0 && this.w > 0 ? (this.w / (h * h)).toFixed(1) : '—'; },
    get bmiLabel() { const b = +this.bmi; return !b ? '' : b < 18.5 ? 'Underweight' : b < 23 ? 'Healthy (Asian range)' : b < 25 ? 'Overweight' : 'Obese'; },
    get water() { return (this.ww * 0.033 + +this.act).toFixed(1); },
    get due() { return this.lmp ? dayjs(this.lmp).add(280, 'day').format('D MMMM YYYY') : '—'; },
    get weeks() { return this.lmp ? Math.max(0, dayjs().diff(dayjs(this.lmp), 'week')) : null; },
    get zones() { const m = 220 - this.age; return [['Light', .5, .6], ['Fat burn', .6, .7], ['Cardio', .7, .8], ['Peak', .8, .9]].map((z) => [z[0], Math.round(m * z[1]), Math.round(m * z[2])]); }
  }));

  Alpine.data('contactForm', () => ({
    f: { name: '', email: '', message: '' }, errors: {}, busy: false,
    async submit() {
      this.errors = check(contactSchema, this.f);
      if (Object.keys(this.errors).length) return;
      this.busy = true; await api.post('/contact', this.f); this.busy = false;
      toast('Thanks! Support will reply within 24 hours.'); this.f = { name: '', email: '', message: '' };
    }
  }));

  Alpine.data('booking', () => ({
    doctor: `${DOCTORS[0].name}|${DOCTORS[0].spec}`, date: todayIso(), slot: '11:30 AM', patient: '', errors: {}, busy: false,
    doctors: DOCTORS, slots: ['10:00 AM', '10:30 AM', '11:30 AM', '12:00 PM', '4:00 PM', '5:30 PM'], min: todayIso(),
    async submit() {
      const staff = S().role !== 'patient';
      const data = { doctor: this.doctor, date: this.date, slot: this.slot, ...(staff ? { patient: this.patient } : {}) };
      this.errors = check(staff ? bookingSchema.required({ patient: true }) : bookingSchema, data);
      if (Object.keys(this.errors).length) return;
      this.busy = true;
      const [doctor, spec] = this.doctor.split('|');
      const when = dayjs(`${this.date} ${this.slot}`, 'YYYY-MM-DD h:mm A');
      const iso = (when.isValid() ? when : dayjs(`${this.date}T11:00`)).toISOString();
      await api.post('/appointments', { doctor, spec, when: iso, patient: this.patient || 'Priya Sharma' });
      S().appts.unshift({ doctor, spec: staff ? `${spec} · ${this.patient}` : spec, when: iso, status: 'Confirmed' });
      this.busy = false; this.patient = ''; toast('Appointment confirmed. Reminder set.');
    },
    cancel(i) { S().appts.splice(i, 1); toast('Appointment cancelled'); }
  }));

  Alpine.data('ocr', () => ({
    rows: OCR_SAMPLE.map((r) => ({ ...r })), ok: false, busy: false, img: '',
    level(c) { return c >= 0.9 ? 'High' : c >= 0.6 ? 'Review' : 'Low'; },
    async upload(e) {
      const file = e.target.files[0]; if (!file) return;
      this.img = URL.createObjectURL(file); this.busy = true; this.ok = false;
      const fd = new FormData(); fd.append('file', file);
      this.rows = (await api.post('/ocr/prescription', fd)).data.medicines;
      this.busy = false; toast('Text extracted. Please review.');
    },
    save() { toast('Prescription saved to your records'); }
  }));

  Alpine.data('pdfView', () => ({
    name: '', pages: 0, err: '', busy: false,
    async open(e) {
      const file = e.target.files[0]; if (!file) return;
      this.err = ''; this.name = file.name;
      if (file.type !== 'application/pdf') { this.err = 'Please choose a PDF report.'; return; }
      this.busy = true;
      try { this.pages = await renderPdf(file, this.$refs.canvas); } catch { this.err = 'Could not read this PDF.'; }
      this.busy = false;
    }
  }));

  Alpine.data('emProfile', () => ({
    f: { blood: 'O+', allergies: 'Penicillin', conditions: 'Type 2 diabetes', contact1: '', contact2: '' }, qr: '', errors: {},
    async makeQr() {
      const f = this.f;
      this.qr = await qrDataUrl(`JEEVANLINK EMERGENCY\nName: Priya Sharma\nBlood: ${f.blood}\nAllergies: ${f.allergies || 'None'}\nConditions: ${f.conditions || 'None'}\nContact: ${f.contact1 || '-'}\nCall 108`);
    },
    async save() {
      this.errors = check(emergencySchema, this.f);
      if (Object.keys(this.errors).length) return;
      await api.post('/emergency-profile', this.f); toast('Emergency profile saved');
    }
  }));

  Alpine.data('reception', () => ({
    get all() { return Object.values(S().queue).flat(); },
    get waiting() { return this.all.filter((t) => t.st === 'Waiting').length; },
    get inCons() { return this.all.filter((t) => t.st === 'In consultation').length; },
    call(d, i) { const t = S().queue[d][i]; t.st = 'In consultation'; toast(`${t.t} called to ${d}`); },
    done(d, i) { S().queue[d].splice(i, 1); S().completed++; toast('Consultation completed'); }
  }));

  Alpine.data('registerForm', () => ({
    f: { name: '', mobile: '', age: '', doctor: 'Dr. Mehta' }, errors: {},
    async submit() {
      this.errors = check(registerSchema, this.f);
      if (Object.keys(this.errors).length) return;
      await api.post('/patients', this.f);
      const q = S().queue[this.f.doctor];
      q.push({ t: `T-${40 + q.length}`, name: this.f.name.trim(), st: 'Waiting' });
      toast(`Added to ${this.f.doctor}'s queue`); location.hash = 'reception';
    }
  }));

  Alpine.data('rxForm', () => ({
    f: { medicine: 'Metformin 500 mg', freq: 'Twice daily', duration: '30 days', notes: 'Continue current dose. Review in 3 months with HbA1c.' }, errors: {}, approved: false,
    submit() { this.errors = check(prescriptionSchema, this.f); if (!Object.keys(this.errors).length) toast('Prescription signed and sent to patient'); }
  }));

  Alpine.data('assistant', () => ({
    q: '', msgs: [],
    open() { Alpine.store('ui').chat = !Alpine.store('ui').chat; if (!this.msgs.length) this.msgs.push({ c: 'b', t: "Hi! I can help with appointments, medicines and your records. I don't give diagnoses." }); this.$nextTick(() => this.$refs.inp?.focus()); },
    send() {
      const q = this.q.trim(); if (!q) return;
      this.msgs.push({ c: 'u', t: q }); this.q = '';
      const l = q.toLowerCase(), s = S();
      setTimeout(() => {
        let r;
        if (/chest pain|breath|unconscious|bleeding|overdose|suicid|allerg/.test(l)) r = { c: 'e', t: 'This may be an emergency. Please call 108 now or go to the nearest emergency department. Sahyadri Care Hospital, Kalyan has a 24x7 emergency unit.' };
        else if (/appoint|book|queue/.test(l)) r = { c: 'b', t: s.appts.length ? `Your next appointment is with ${s.appts[0].doctor} on ${dayjs(s.appts[0].when).format('D MMM [at] h:mm A')}. You are #${s.myQueue} in the queue.` : 'You have no upcoming appointments. Open Appointments to book one.' };
        else if (/metformin|paracetamol|medicine|tablet/.test(l)) r = { c: 'b', t: 'You take Metformin 500 mg twice daily after meals. For any dose change, please ask your doctor.' };
        else if (/report|record|hba1c/.test(l)) r = { c: 'b', t: 'Your latest blood test (12 Aug) shows HbA1c 6.4%. Your doctor has reviewed it.' };
        else r = { c: 'b', t: 'I can help with appointments, medicine information, reports and finding hospitals. Could you rephrase?' };
        this.msgs.push(r);
        this.$nextTick(() => { this.$refs.list.scrollTop = this.$refs.list.scrollHeight; });
      }, 400);
    }
  }));
}
