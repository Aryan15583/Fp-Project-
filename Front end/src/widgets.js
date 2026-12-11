// Chart.js charts, Leaflet hospital map, QRCode.js and PDF.js preview.
import { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, BarController, BarElement, Tooltip, Filler } from 'chart.js';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import QRCode from 'qrcode';
import { HOME } from './data.js';

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, BarController, BarElement, Tooltip, Filler);

const live = { charts: [], map: null };

// Resolve a CSS variable (which may use light-dark()) to a real colour for canvas drawing.
export function cssColor(name) {
  const p = document.createElement('span');
  p.style.color = `var(${name})`;
  document.body.appendChild(p);
  const c = getComputedStyle(p).color;
  p.remove();
  return c;
}

function baseOptions() {
  const mute = cssColor('--mute'), line = cssColor('--line');
  return {
    responsive: true, maintainAspectRatio: false, animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? false : undefined,
    plugins: { legend: { display: false }, tooltip: { intersect: false } },
    scales: { x: { grid: { display: false }, ticks: { color: mute } }, y: { grid: { color: line }, ticks: { color: mute }, border: { display: false } } }
  };
}

export function lineChart(canvas, labels, data, unit = '') {
  const tl = cssColor('--tl');
  const c = new Chart(canvas, {
    type: 'line',
    data: { labels, datasets: [{ data, borderColor: tl, backgroundColor: tl.replace('rgb', 'rgba').replace(')', ', .12)'), fill: true, tension: .35, pointRadius: 4, pointBackgroundColor: tl }] },
    options: { ...baseOptions(), plugins: { legend: { display: false }, tooltip: { callbacks: { label: (x) => `${x.parsed.y} ${unit}` } } } }
  });
  live.charts.push(c);
  return c;
}

export function barChart(canvas, labels, data) {
  const c = new Chart(canvas, {
    type: 'bar',
    data: { labels, datasets: [{ data, backgroundColor: cssColor('--tl'), borderRadius: 8, maxBarThickness: 46 }] },
    options: baseOptions()
  });
  live.charts.push(c);
  return c;
}

const pinIcon = (on) => L.divIcon({
  className: '', iconSize: [30, 30], iconAnchor: [15, 30],
  html: `<svg viewBox="0 0 24 24" width="30" height="30" class="pin ${on ? 'on' : ''}" fill="currentColor" stroke="#fff" stroke-width="1.5"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="#fff"/></svg>`
});

export function hospitalMap(el, onSelect) {
  const map = L.map(el, { zoomControl: true, attributionControl: true }).setView([HOME.lat, HOME.lng], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
  L.circleMarker([HOME.lat, HOME.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#3b82f6', fillOpacity: 1 }).addTo(map).bindTooltip('You are here');
  const layer = L.layerGroup().addTo(map);
  live.map = map;
  const alive = () => live.map === map;
  setTimeout(() => { if (alive()) map.invalidateSize(); }, 50);
  return {
    show(list, selId) {
      if (!alive()) return;
      layer.clearLayers();
      list.forEach((h) => L.marker([h.lat, h.lng], { icon: pinIcon(h.id === selId), title: h.name }).addTo(layer).on('click', () => onSelect(h.id)));
      const sel = list.find((h) => h.id === selId);
      if (sel) map.panTo([sel.lat, sel.lng], { animate: false });
    }
  };
}

export const qrDataUrl = (text) => QRCode.toDataURL(text, { margin: 1, width: 340, errorCorrectionLevel: 'M', color: { dark: '#0b1f22', light: '#ffffff' } });

export async function renderPdf(file, canvas) {
  const pdfjs = await import('pdfjs-dist');
  const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url');
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const page = await doc.getPage(1);
  const base = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: (canvas.parentElement.clientWidth || 500) / base.width });
  canvas.width = vp.width; canvas.height = vp.height;
  await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
  return doc.numPages;
}

export function destroyWidgets() {
  live.charts.forEach((c) => c.destroy());
  live.charts.length = 0;
  if (live.map) { const m = live.map; live.map = null; m.stop(); m.off(); m.remove(); }
}
