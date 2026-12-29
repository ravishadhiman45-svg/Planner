'use client';
import { useState } from 'react';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { fmt, hm, rel } from '@/lib/format';
import { Head, Lines } from '@/components/ui';

const TEXT = [
  ['studied', 'What I studied today'],
  ['understood', 'What I understood'],
  ['difficult', 'What I found difficult'],
  ['improve', 'What I need to improve'],
];
const SCALES = [
  ['productivity', 'Productivity', ['Very low', 'Low', 'Fair', 'Good', 'Excellent']],
  ['mood', 'Mood', ['😞', '🙁', '😐', '🙂', '😄']],
  ['motivation', 'Motivation', ['Drained', 'Low', 'Steady', 'Keen', 'Fired up']],
];
const SERIES = [{ key: 'productivity', name: 'Productivity', cls: 'l1' }, { key: 'mood', name: 'Mood', cls: 'l2' }, { key: 'motivation', name: 'Motivation', cls: 'l3' }];

export default function Journal() {
  const today = C.date.today();
  const [date, setDate] = useState(today);
  const entry = C.state.journal[date] || {};
  const entries = Object.keys(C.state.journal).sort().map((d) => ({ date: d, ...C.state.journal[d] }));
  const rated = entries.filter((e) => e.productivity || e.mood || e.motivation);
  const logged = C.state.logs.filter((l) => l.date === date);
  const topics = [...new Set(logged.map((l) => S.topicIndex[l.topicId]?.name).filter(Boolean))];

  const save = (key, value) => {
    const next = { ...entry, [key]: value };
    if (Object.values(next).some((v) => String(v || '').trim())) C.state.journal[date] = next;
    else delete C.state.journal[date];
    C.commit();
  };

  const average = (key, list) => { const v = list.map((e) => e[key]).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
  const recent = rated.slice(-7);
  const before = rated.slice(-14, -7);

  return (
    <>
      <Head title="Study Journal" sub="Saved as you type.">
        <input type="date" aria-label="Entry date" max={today} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
      </Head>
      <div className="grid-main">
        <section className="panel journal">
          <header>
            <div><h2>{rel(date)}</h2><p className="muted">{fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })}{logged.length ? ` · ${hm(C.minutesOn(date))} recorded` : ''}</p></div>
          </header>
          {TEXT.map(([key, label]) => (
            <label key={key}>{label}
              <textarea rows={3} maxLength={4000} value={entry[key] || ''} onChange={(e) => save(key, e.target.value)}
                placeholder={key === 'studied' && topics.length ? `Recorded: ${topics.join(', ')}` : ''} />
            </label>
          ))}
          {SCALES.map(([key, label, options]) => (
            <fieldset key={key}>
              <legend>{label}</legend>
              <div className="chips">
                {options.map((o, i) => (
                  <button type="button" key={o} className={`chip ${entry[key] === i + 1 ? 'on' : ''}`} aria-pressed={entry[key] === i + 1} aria-label={`${label} ${i + 1} of 5`}
                    onClick={() => save(key, entry[key] === i + 1 ? 0 : i + 1)}>{o}</button>
                ))}
              </div>
            </fieldset>
          ))}
        </section>
        <div className="stack">
          <section className="panel">
            <header><h2>Past entries</h2><span className="muted">{entries.length}</span></header>
            {entries.length === 0 && <p className="muted small">Your entries will collect here.</p>}
            <ul className="entries">
              {entries.slice().reverse().map((e) => (
                <li key={e.date}><button className={e.date === date ? 'on' : ''} onClick={() => setDate(e.date)}>
                  <b>{fmt(e.date, { day: 'numeric', month: 'short', year: 'numeric' })}</b>
                  <span>{e.studied || e.understood || e.difficult || e.improve || 'Ratings only'}</span>
                </button></li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <section className="panel">
        <header><h2>How you’re trending</h2></header>
        {rated.length === 0 ? <p className="muted">Rate a day above to start the chart.</p> : (
          <>
            <Lines entries={rated.slice(-60)} series={SERIES} />
            {before.length > 0 && (
              <p className="muted small">
                Last {recent.length} rated days against the {before.length} before: {SERIES.map((s) => {
                  const a = average(s.key, recent); const b = average(s.key, before);
                  return a && b ? `${s.name} ${a.toFixed(1)} (${a >= b ? '+' : ''}${(a - b).toFixed(1)})` : null;
                }).filter(Boolean).join(' · ')}
              </p>
            )}
          </>
        )}
      </section>
    </>
  );
}
