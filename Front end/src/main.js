import './styles.css';
import Alpine from 'alpinejs';
import Navigo from 'navigo';
import { t, lang, setLang } from './i18n.js';
import { ic, refreshIcons, watchIcons } from './icons.js';
import { destroyWidgets } from './widgets.js';
import { registerAlpine } from './components.js';
import { startRealtime } from './realtime.js';
import { PUBLIC } from './views/public.js';
import { PORTAL, ROLES } from './views/portal.js';

registerAlpine(Alpine);
window.Alpine = Alpine;
const S = Alpine.store('s');
const root = document.getElementById('root');

const PUB_NAV = ['home', 'hospitals', 'doctors', 'medicines', 'diseases', 'calculators', 'emergency', 'pricing', 'help'];
const FOOT = [['about', 'About'], ['features', 'Features'], ['contact', 'Contact support'], ['privacy', 'Privacy policy'], ['terms', 'Terms of service'], ['accessibility', 'Accessibility']];
const logo = ic('heart-pulse', 28);

const langSelect = () => `<select class="inp !w-auto !min-h-[38px] !py-1 text-sm" data-lang aria-label="Language">${[['en', 'English'], ['hi', 'हिंदी'], ['mr', 'मराठी']].map(([v, n]) => `<option value="${v}" ${lang() === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;

function setRole(r) {
  S.role = r;
  try { r ? sessionStorage.setItem('jl-role', r) : sessionStorage.removeItem('jl-role'); } catch {}
}

const canSee = (r, v) => ROLES[r].nav.some((n) => n[0] === v) || (r === 'patient' && v === 'emergency-profile');

function publicShell(v) {
  return `<header class="top"><div class="wrap flex flex-wrap items-center gap-3.5 min-h-16 py-2">
    <a class="brand" href="#home">${logo} JeevanLink <span class="chip !text-[11px]">2.O</span></a>
    <nav class="nav flex flex-wrap gap-0.5 flex-1" aria-label="Main">${PUB_NAV.map((p) => `<a href="#${p}" class="${p === v ? 'on' : ''} ${p === 'emergency' ? '!text-co' : ''}">${t('nav.' + p)}</a>`).join('')}</nav>
    ${langSelect()}${S.role ? `<a class="btn p sm" href="#${ROLES[S.role].nav[0][0]}">${t('myPortal')}</a>` : `<a class="btn p sm" href="#login">${t('login')}</a>`}</div></header>
  <main class="py-7 pb-16"><div class="wrap">${PUBLIC[v]()}</div></main>
  <footer class="py-9"><div class="wrap grid gap-6" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">
    <div><div class="brand !text-white">${logo} JeevanLink</div><p class="text-sm mt-2">${t('tagline')}.<br>Healthier India, together.</p></div>
    <div class="grid gap-1.5 content-start">${FOOT.slice(0, 3).map((f) => `<a href="#${f[0]}">${f[1]}</a>`).join('')}</div>
    <div class="grid gap-1.5 content-start">${FOOT.slice(3).map((f) => `<a href="#${f[0]}">${f[1]}</a>`).join('')}</div>
    <div class="text-sm">Not a replacement for professional medical advice. In an emergency call 108.</div></div></footer>`;
}

function portalShell(v) {
  const r = ROLES[S.role];
  return `<div class="app"><nav class="sb" id="sb" aria-label="${r.label}"><a class="brand !text-white px-2.5 pt-1 pb-4" href="#home">${logo} JeevanLink</a>
    ${r.nav.map(([p, icon]) => `<a href="#${p}" class="${p === v ? 'on' : ''}">${ic(icon)} ${t('portal.' + p)}</a>`).join('')}
    ${S.role === 'patient' ? `<a href="#emergency-profile" class="em ${v === 'emergency-profile' ? 'on' : ''}">${ic('triangle-alert')} ${t('nav.emergency')}</a>` : ''}
    <a href="#home" data-logout class="mt-auto">${ic('log-out')} ${t('signOut')}</a></nav>
    <div><div class="bar"><button class="btn sm min-[861px]:hidden" data-menu aria-label="Menu">${ic('menu')}</button>
      <h2 class="flex-1 !text-xl max-[600px]:!text-base !leading-tight">${t('portal.' + v)}<div class="text-mute font-sans text-xs font-normal">${r.label}</div></h2>
      <a href="#notifications" class="btn sm relative" aria-label="Notifications">${ic('bell')}<span x-show="$store.s.notes.some(n => !n.read)" class="w-2 h-2 rounded-full bg-co"></span></a>
      ${langSelect()}<div class="av" title="${r.name}">${r.name.replace('Dr. ', '')[0]}</div></div>
    <div class="px-[max(2.5vw,16px)] pt-5 pb-24">${PORTAL[v](r)}</div></div></div>`;
}

function render(v) {
  if (!PUBLIC[v] && !PORTAL[v]) v = 'home';
  if (PORTAL[v] && !PUBLIC[v]) {
    if (!S.role) { v = 'login'; }
    else if (!canSee(S.role, v)) { go(ROLES[S.role].nav[0][0]); return; }
  }
  const portal = !!(PORTAL[v] && S.role && canSee(S.role, v));
  destroyWidgets();
  Alpine.store('ui').portal = portal;
  if (!portal) Alpine.store('ui').chat = false;
  root.innerHTML = portal ? portalShell(v) : publicShell(v);
  document.title = `${portal ? t('portal.' + v) : PUB_NAV.includes(v) ? t('nav.' + v) : 'JeevanLink'} · JeevanLink 2.O`;
  refreshIcons();
  window.scrollTo(0, 0);
}

// Delegated events for the shell (role picker, language, sign out, mobile menu)
root.addEventListener('click', (e) => {
  const roleBtn = e.target.closest('[data-role]');
  if (roleBtn) { setRole(roleBtn.dataset.role); go(ROLES[roleBtn.dataset.role].nav[0][0]); return; }
  if (e.target.closest('[data-logout]')) { setRole(null); Alpine.store('ui').toast('Signed out'); }
  if (e.target.closest('[data-menu]')) document.getElementById('sb')?.classList.toggle('open');
});
root.addEventListener('change', (e) => { if (e.target.matches('[data-lang]')) { setLang(e.target.value); render(current); } });
root.addEventListener('submit', (e) => { if (e.target.matches('[data-login]')) { e.preventDefault(); setRole('patient'); go('patient'); } });

// Navigo hash router: links are plain #page (kept plain so links can be bookmarked and shared)
const go = (page) => { location.hash = page; };

// Label table cells so wide tables stack into cards on phones
new MutationObserver(() => { for (const c of document.querySelectorAll('.stack td:not([data-l])')) { let i = 0, p = c; while ((p = p.previousElementSibling)) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; } }).observe(document.body, { childList: true, subtree: true });
let current = 'home';
const router = new Navigo('/', { hash: true });
router
  .on('/:page', ({ data }) => { current = data.page; render(current); })
  .on(() => { current = 'home'; render('home'); })
  .notFound(() => { current = 'home'; render('home'); });

watchIcons(document.body);
Alpine.start();
startRealtime(S);
router.resolve();
window.addEventListener('hashchange', () => router.resolve());
