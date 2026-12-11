// Lucide icons: write ic('name') in templates; refreshIcons() swaps the placeholders for SVGs.
import {
  createIcons, HeartPulse, House, Calendar, Pill, FileText, ScanLine, MapPin, Syringe, TriangleAlert, Bell, User,
  ShieldCheck, Download, Upload, Users, List, ChartLine, Calculator, Stethoscope, MessageCircle, Lock, LogOut,
  Phone, Menu, Search, Star, Sparkles, Send, X, Check, Heart
} from 'lucide';

const icons = { HeartPulse, House, Calendar, Pill, FileText, ScanLine, MapPin, Syringe, TriangleAlert, Bell, User, ShieldCheck, Download, Upload, Users, List, ChartLine, Calculator, Stethoscope, MessageCircle, Lock, LogOut, Phone, Menu, Search, Star, Sparkles, Send, X, Check, Heart };

export const ic = (name, size = 20) => `<i data-lucide="${name}" class="ic" style="width:${size}px;height:${size}px" aria-hidden="true"></i>`;

let queued = false;
export function refreshIcons() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; createIcons({ icons, attrs: { 'stroke-width': 2 } }); });
}

// Re-run whenever Alpine or a page render adds new placeholders.
export function watchIcons(root) {
  new MutationObserver((list) => {
    if (list.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches?.('[data-lucide]') || n.querySelector?.('i[data-lucide]'))))) refreshIcons();
  }).observe(root, { childList: true, subtree: true });
}
