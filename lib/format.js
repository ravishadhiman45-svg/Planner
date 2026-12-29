import { C } from './core.js';

export const hm = (min) => {
  min = Math.round(min);
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h && m ? `${h}h ${m}m` : h ? `${h}h` : `${m}m`;
};
export const fmt = (k, opts) => C.date.parse(k).toLocaleDateString('en-IN', opts || { day: 'numeric', month: 'short' });
export const rel = (k) => {
  const d = C.date.diffDays(C.date.today(), k);
  if (d === 0) return 'Today';
  if (d === 1) return 'Tomorrow';
  if (d === -1) return 'Yesterday';
  return d < 0 ? `${-d} days ago` : `in ${d} days`;
};
export const time12 = (t) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};
export const pct = (v) => `${v > 0 && v < 10 ? v.toFixed(1).replace(/\.0$/, '') : Math.round(v)}%`;
export const isHindi = (s) => /[\u0900-\u097F]/.test(s);
