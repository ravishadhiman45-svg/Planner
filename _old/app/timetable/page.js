'use client';
import { useEffect, useState } from 'react';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { fmt, hm, rel } from '@/lib/format';
import { useStore } from '@/components/Store';
import SessionList from '@/components/SessionList';
import { Bar, Dot, Head, Icon } from '@/components/ui';

export default function Timetable() {
  const { openDialog, toast } = useStore();
  const today = C.date.today();
  const [date, setDate] = useState(today);
  const week = Array.from({ length: 7 }, (_, i) => C.date.addDays(C.date.weekStart(date), i));
  const mins = C.minutesByDate();
  const planned = C.plannedOn(date);
  const studied = mins[date] || 0;
  const list = (C.state.plan[date] || []).filter((x) => x.status !== 'moved');
  const missed = C.missed();
  const last = week[6];

  useEffect(() => { if (C.ensurePlan(last)) C.commit(); }, [last]);

  return (
    <>
      <Head title="My Timetable" sub="Subjects rotate, and unfinished topics come first.">
        <button className="btn ghost" onClick={() => openDialog({
          kind: 'confirm', title: 'Rebuild the plan?', submit: 'Rebuild',
          message: 'Days from today onward that you have not edited or started are regenerated from your current progress. Your edits and completed sessions stay.',
          action: () => { C.replan(true); C.ensurePlan(C.date.addDays(today, 13)); C.commit(); toast('Plan rebuilt.', 'good'); },
        })}><Icon name="repeat" /> Rebuild</button>
        {date >= today && <button className="btn primary" onClick={() => openDialog({ kind: 'session', date })}><Icon name="plus" /> Add session</button>}
      </Head>

      <div className="weeknav">
        <button className="icon-btn" aria-label="Previous week" onClick={() => setDate(C.date.addDays(date, -7))}><Icon name="left" /></button>
        <div className="week">
          {week.map((d) => {
            const p = C.plannedOn(d);
            return (
              <button key={d} className={`day ${d === date ? 'on' : ''} ${d === today ? 'today' : ''}`} onClick={() => setDate(d)} aria-pressed={d === date}>
                <small>{fmt(d, { weekday: 'short' })}</small><b>{fmt(d, { day: 'numeric' })}</b>
                <span>{p ? hm(p) : C.isStudyDay(d) ? '·' : 'Rest'}</span>
                <i style={{ width: `${p ? Math.min(100, ((mins[d] || 0) / p) * 100) : 0}%` }} />
              </button>
            );
          })}
        </div>
        <button className="icon-btn" aria-label="Next week" disabled={C.date.addDays(date, 7) > C.date.addDays(today, 60)} onClick={() => setDate(C.date.addDays(date, 7))}><Icon name="right" /></button>
      </div>

      {missed.length > 0 && (
        <div className="notice">
          <Icon name="repeat" />
          <p><b>{missed.length} unfinished</b> from earlier days. Oldest: {fmt(missed[0].date)}.</p>
          <button className="btn small" onClick={() => C.spreadMissed()}>Spread over coming days</button>
          <button className="link" onClick={() => C.skipMissed()}>Dismiss</button>
        </div>
      )}

      <div className="grid-main">
        <section className="panel">
          <header>
            <div><h2>{rel(date)}</h2><p className="muted">{fmt(date, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
            {date !== today && <button className="link" onClick={() => setDate(today)}>Back to today</button>}
          </header>
          <SessionList date={date} />
        </section>
        <div className="stack">
          <section className="panel">
            <header><h2>Planned vs actual</h2></header>
            <p className="big">{hm(studied)} <span>of {hm(planned)}</span></p>
            <Bar value={planned ? (studied / planned) * 100 : 0} label="Actual against planned" />
          </section>
          <section className="panel">
            <header><h2>Subject balance</h2><span className="muted">this day</span></header>
            <ul className="rows tight">
              {S.subjects.map((s) => {
                const m = list.filter((x) => x.subjectId === s.id).reduce((n, x) => n + x.duration, 0);
                return <li key={s.id}><Dot subject={s.id} /><span>{s.name}</span><em>{m ? hm(m) : '–'}</em></li>;
              })}
            </ul>
          </section>
          <section className="panel">
            <p className="muted small">Change daily hours, start times and study days in Settings. Times shown between sessions are your breaks.</p>
          </section>
        </div>
      </div>
    </>
  );
}
