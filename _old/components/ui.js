'use client';
import { useEffect, useRef, useState } from 'react';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { fmt, hm, isHindi } from '@/lib/format';

const PATHS = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  calendar: 'M4 6h16v15H4zM4 10h16M8 3v5M16 3v5',
  book: 'M12 6c-2-2-5-2-8-1v14c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v14',
  repeat: 'M17 3l4 4-4 4M3 11V9a2 2 0 012-2h16M7 21l-4-4 4-4M21 13v2a2 2 0 01-2 2H3',
  chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  pen: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3',
  timer: 'M12 8v5l3 2M9 2h6M12 5a8 8 0 100 16 8 8 0 000-16z',
  trophy: 'M8 4h8v5a4 4 0 01-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 13v4M8 21h8M9 21c0-3 1-4 3-4s3 1 3 4',
  gear: 'M12 9a3 3 0 100 6 3 3 0 000-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  flame: 'M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 2-6 2 1 3 2 3 4 2-2 2-5 1-9z',
  check: 'M5 13l4 4L19 7',
  spark: 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z',
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5',
  compass: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15 9l-2 4-4 2 2-4z',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l4 2',
  target: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8zM12 12h.01',
  play: 'M8 5v14l11-7z',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20l4-1L19 8l-3-3L5 16z',
  move: 'M5 12h14M13 6l6 6-6 6',
  trash: 'M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  alert: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  x: 'M6 6l12 12M18 6L6 18',
};

export function Icon({ name, className = '' }) {
  return <svg className={`ic ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name] || PATHS.spark} /></svg>;
}

export function Bar({ value, subject, label = 'Progress' }) {
  return (
    <div className={`bar ${subject ? `s-${subject}` : ''}`} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
      <span style={{ width: `${Math.min(100, value)}%` }} />
    </div>
  );
}

export function Ring({ value, size = 180, stroke = 14, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <defs><linearGradient id={`ring${size}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9a8cff" /><stop offset="1" stopColor="#4f46c8" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} className="ring-track" strokeWidth={stroke} />
        {value > 0 && <circle cx={size / 2} cy={size / 2} r={r} className="ring-fill" stroke={`url(#ring${size})`} strokeWidth={stroke} strokeDasharray={`${(Math.min(value, 100) / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />}
      </svg>
      <div className="ring-in">{children}</div>
    </div>
  );
}

export const Dot = ({ subject }) => <i className={`dot s-${subject}`} />;
export const Name = ({ topic }) => <span lang={isHindi(topic.name) ? 'hi' : 'en'}>{topic.name}</span>;

export function Head({ title, sub, children }) {
  return (
    <header className="page-head">
      <div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>
      {children && <div className="actions">{children}</div>}
    </header>
  );
}

export function SubjectOptions() {
  return S.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>);
}
export function TopicOptions({ subject }) {
  return S.subject(subject).units.map((u) => (
    <optgroup key={u.id} label={u.name}>
      {u.topics.map((t) => <option key={t.id} value={t.id}>{t.name}{C.isCovered(t.id) ? ' ✓' : ''}</option>)}
    </optgroup>
  ));
}

export function Heatmap({ weeks = 26 }) {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth; }, [weeks]);
  const mins = C.minutesByDate();
  const today = C.date.today();
  const start = C.date.addDays(C.date.weekStart(today), -7 * (weeks - 1));
  let prev = '';
  const cols = Array.from({ length: weeks }, (_, w) => {
    const first = C.date.addDays(start, w * 7);
    const month = fmt(first, { month: 'short' });
    const label = month !== prev && w < weeks - 2 ? month : '';
    prev = month;
    return (
      <div className="hcol" key={first}>
        <span className="hmonth">{label}</span>
        {Array.from({ length: 7 }, (_, i) => {
          const d = C.date.addDays(first, i);
          if (d > today) return <i key={d} className="cell future" />;
          const v = mins[d] || 0;
          const g = C.goalFor(d);
          const lv = !v ? 0 : v >= g ? 4 : v >= g * 0.66 ? 3 : v >= g * 0.33 ? 2 : 1;
          return <i key={d} className={`cell l${lv} ${d === today ? 'now' : ''}`} title={`${fmt(d, { weekday: 'short', day: 'numeric', month: 'short' })}: ${v ? hm(v) : 'no study'}${lv === 4 ? ', goal met' : ''}`} />;
        })}
      </div>
    );
  });
  return (
    <div className="heat-wrap">
      <div className="heat" ref={ref}>{cols}</div>
      <div className="heat-key">Less <i className="cell l0" /><i className="cell l1" /><i className="cell l2" /><i className="cell l3" /><i className="cell l4" /> Goal met</div>
    </div>
  );
}

const nice = (v) => [1, 2, 4, 10, 20, 40, 60, 120, 180, 240, 360, 480, 600, 720, 960, 1200, 1800, 2400, 3600, 4800, 6000].find((s) => s >= v) || Math.ceil(v / 1200) * 1200;

/* data: [{label, tip, values}] ; series: [{name, cls}] */
export function Columns({ data, series, format = hm, target, height = 180, label }) {
  const [hover, setHover] = useState(null);
  const top = nice(Math.max(1, target || 0, ...data.flatMap((d) => d.values)));
  const every = Math.ceil(data.length / 8);
  const h = hover === null ? null : data[hover];
  return (
    <div>
      {series.length > 1 && <div className="legend">{series.map((s) => <span key={s.name}><i className={`sw ${s.cls}`} />{s.name}</span>)}</div>}
      <div className="readout" aria-live="polite">
        {h ? <><b>{h.tip}</b> {series.map((s, j) => `${series.length > 1 ? `${s.name} ` : ''}${format(h.values[j])}`).join(' · ')}</> : <span className="muted">Point at a column for details</span>}
      </div>
      <div className="chart" style={{ height }} onMouseLeave={() => setHover(null)}>
        {[1, 0.5, 0].map((f) => <div key={f} className="gl" style={{ bottom: `${f * 100}%` }}><span>{format(top * f)}</span></div>)}
        {target ? <div className="target" style={{ bottom: `${(target / top) * 100}%` }} title={`Target ${format(target)}`} /> : null}
        <div className="cols">
          {data.map((d, i) => (
            <div key={d.tip} className={`col ${hover === i ? 'on' : ''}`} tabIndex={0} aria-label={`${d.tip}: ${d.values.map(format).join(', ')}`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onClick={() => setHover(i)}>
              <div className="stack">{d.values.map((v, j) => <b key={series[j].name} className={series[j].cls} style={{ height: `${(v / top) * 100}%` }} />)}</div>
              <small>{(data.length - 1 - i) % every === 0 ? d.label : ''}</small>
            </div>
          ))}
        </div>
      </div>
      <details className="data-table">
        <summary>View as table</summary>
        <table aria-label={label}>
          <thead><tr><th>Period</th>{series.map((s) => <th key={s.name}>{s.name}</th>)}</tr></thead>
          <tbody>{data.map((d) => <tr key={d.tip}><td>{d.tip}</td>{d.values.map((v, j) => <td key={j}>{format(v)}</td>)}</tr>)}</tbody>
        </table>
      </details>
    </div>
  );
}

/* 1–5 ratings over time */
export function Lines({ entries, series }) {
  const W = 640; const H = 170; const L = 24; const R = 10; const T = 10; const B = 26;
  const x = (i) => (entries.length === 1 ? W / 2 : L + (i / (entries.length - 1)) * (W - L - R));
  const y = (v) => T + ((5 - v) / 4) * (H - T - B);
  return (
    <>
      <div className="legend">{series.map((s) => <span key={s.key}><i className={`sw ${s.cls}`} />{s.name}</span>)}</div>
      <svg className="linechart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Ratings over time">
        {[1, 2, 3, 4, 5].map((v) => <g key={v}><line className="gridline" x1={L} x2={W - R} y1={y(v)} y2={y(v)} /><text x="4" y={y(v) + 4}>{v}</text></g>)}
        {series.map((s) => {
          const pts = entries.map((e, i) => (e[s.key] ? { x: x(i), y: y(e[s.key]), e } : null)).filter(Boolean);
          return (
            <g key={s.key} className={s.cls}>
              <polyline points={pts.map((p) => `${p.x},${p.y}`).join(' ')} />
              {pts.map((p) => <circle key={p.e.date} cx={p.x} cy={p.y} r="4"><title>{`${fmt(p.e.date)}: ${s.name} ${p.e[s.key]}/5`}</title></circle>)}
            </g>
          );
        })}
        <text x={L} y={H - 6}>{fmt(entries[0].date)}</text>
        {entries.length > 1 && <text x={W - R} y={H - 6} textAnchor="end">{fmt(entries.at(-1).date)}</text>}
      </svg>
    </>
  );
}
