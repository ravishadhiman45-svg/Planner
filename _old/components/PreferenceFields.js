'use client';
import { C } from '@/lib/core';

const DAYS = [[1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat'], [0, 'Sun']];
const PARTS = [['Morning', '06:30', 0, 720], ['Afternoon', '16:00', 720, 1080], ['Evening', '20:00', 1080, 1440]];

export default function PreferenceFields({ value, onChange }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const slotFor = (from, to) => value.windows.find((w) => C.date.toMin(w) >= from && C.date.toMin(w) < to);
  return (
    <div className="fields">
      <div className="two">
        <label>Your name <small>optional</small><input value={value.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} /></label>
        <label>Examination<input value={value.examName} maxLength={80} onChange={(e) => set({ examName: e.target.value })} /></label>
      </div>
      <div className="two">
        <label>Exam date <small>leave blank if not announced</small><input type="date" min={C.date.today()} value={value.examDate} onChange={(e) => set({ examDate: e.target.value })} /></label>
        <label>Daily target (hours)<input type="number" min="0.5" max="16" step="0.5" required value={value.dailyMinutes ? value.dailyMinutes / 60 : ''} onChange={(e) => set({ dailyMinutes: Math.round(Number(e.target.value) * 60) })} /></label>
      </div>
      <fieldset>
        <legend>When do you like to study?</legend>
        <div className="windows">
          {PARTS.map(([label, def, from, to]) => {
            const cur = slotFor(from, to);
            const others = value.windows.filter((w) => w !== cur);
            return (
              <div key={label} className={`window ${cur ? 'on' : ''}`}>
                <label><input type="checkbox" checked={!!cur} onChange={() => set({ windows: cur ? others : [...others, def].sort() })} /> {label}</label>
                <input type="time" aria-label={`${label} start`} disabled={!cur} value={cur || def} onChange={(e) => e.target.value && set({ windows: [...others, e.target.value].sort() })} />
              </div>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend>Study days</legend>
        <div className="chips">
          {DAYS.map(([n, label]) => (
            <button type="button" key={n} className={`chip ${value.days.includes(n) ? 'on' : ''}`} aria-pressed={value.days.includes(n)}
              onClick={() => set({ days: value.days.includes(n) ? value.days.filter((d) => d !== n) : [...value.days, n] })}>{label}</button>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
