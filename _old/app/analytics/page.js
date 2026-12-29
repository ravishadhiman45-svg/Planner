'use client';
import { useState } from 'react';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { fmt, hm, pct } from '@/lib/format';
import { Bar, Columns, Dot, Head, Heatmap } from '@/components/ui';

export default function Analytics() {
  const [range, setRange] = useState(14);
  const today = C.date.today();
  const mins = C.minutesByDate();
  const days = Array.from({ length: range }, (_, i) => C.date.addDays(today, i - range + 1));
  const weeks = Array.from({ length: 8 }, (_, i) => C.date.addDays(C.date.weekStart(today), (i - 7) * 7));
  const inWeek = (start) => Array.from({ length: 7 }, (_, i) => C.date.addDays(start, i));
  const weekMins = (start) => inWeek(start).reduce((n, d) => n + (mins[d] || 0), 0);
  const covered = (start) => {
    const end = C.date.addDays(start, 6);
    return Object.values(C.state.topics).filter((t) => t.completedAt >= start && t.completedAt <= end).length;
  };
  const thisWeek = weeks[7];
  const lastWeek = weeks[6];
  const elapsed = inWeek(thisWeek).filter((d) => d <= today);
  const goalDays = elapsed.filter((d) => (mins[d] || 0) >= C.goalFor(d)).length;
  const planned = elapsed.reduce((n, d) => n + C.plannedOn(d), 0);
  const total = C.totalMinutes();
  const active = Object.keys(mins).length;
  const bySubject = S.subjects.map((s) => ({ s, m: C.minutesFor('subjectId', s.id), p: C.progress(s.topics) }));
  const maxSubject = Math.max(1, ...bySubject.map((x) => x.m));
  const diff = weekMins(thisWeek) - weekMins(lastWeek);
  const label = (d) => fmt(d, { day: 'numeric', month: 'short' });
  const neglected = total ? bySubject.reduce((a, b) => (b.m < a.m ? b : a)) : null;

  return (
    <>
      <Head title="Study Analytics" sub="Everything here comes from sessions you have recorded." />
      <dl className="stats">
        <div><dt>Total study time</dt><dd>{hm(total)}</dd></div>
        <div><dt>This week</dt><dd>{hm(weekMins(thisWeek))}</dd></div>
        <div><dt>Average per active day</dt><dd>{hm(active ? total / active : 0)}</dd></div>
        <div><dt>Goals met</dt><dd>{C.streaks().metDays}</dd></div>
      </dl>

      <section className="panel summary">
        <header><h2>Weekly performance</h2><span className="muted">{fmt(thisWeek)} – {fmt(C.date.addDays(thisWeek, 6))}</span></header>
        <p>
          You studied <b>{hm(weekMins(thisWeek))}</b>{planned ? <> of {hm(planned)} planned so far</> : null}, met your goal on <b>{goalDays} of {elapsed.length}</b> {elapsed.length === 1 ? 'day' : 'days'} and covered <b>{covered(thisWeek)}</b> {covered(thisWeek) === 1 ? 'topic' : 'topics'}.
          {weekMins(lastWeek) > 0 && <> That is {hm(Math.abs(diff))} {diff >= 0 ? 'more' : 'less'} than all of last week.</>}
          {neglected && <> {neglected.s.name} has had the least time overall.</>}
        </p>
      </section>

      <section className="panel">
        <header>
          <h2>Daily study hours</h2>
          <div className="seg">{[7, 14, 30].map((n) => <button key={n} className={range === n ? 'on' : ''} onClick={() => setRange(n)}>{n} days</button>)}</div>
        </header>
        <Columns label="Daily study hours" target={C.state.settings.dailyMinutes} series={[{ name: 'Studied', cls: 'c1' }]}
          data={days.map((d) => ({ label: label(d), tip: fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }), values: [mins[d] || 0] }))} />
      </section>

      <div className="grid-two">
        <section className="panel">
          <header><h2>Planned vs actual</h2><span className="muted">14 days</span></header>
          <Columns label="Planned against actual" series={[{ name: 'Planned', cls: 'c0' }, { name: 'Actual', cls: 'c1' }]}
            data={Array.from({ length: 14 }, (_, i) => C.date.addDays(today, i - 13)).map((d) => ({ label: fmt(d, { day: 'numeric' }), tip: label(d), values: [C.plannedOn(d), mins[d] || 0] }))} />
        </section>
        <section className="panel">
          <header><h2>Weekly study hours</h2><span className="muted">8 weeks</span></header>
          <Columns label="Weekly study hours" series={[{ name: 'Studied', cls: 'c1' }]}
            data={weeks.map((w) => ({ label: label(w), tip: `Week of ${label(w)}`, values: [weekMins(w)] }))} />
        </section>
        <section className="panel">
          <header><h2>Topics completed per week</h2></header>
          <Columns label="Topics completed per week" format={(v) => String(Math.round(v * 10) / 10)} series={[{ name: 'Topics', cls: 'c2' }]}
            data={weeks.map((w) => ({ label: label(w), tip: `Week of ${label(w)}`, values: [covered(w)] }))} />
        </section>
        <section className="panel">
          <header><h2>Time by subject</h2></header>
          <ul className="meter-list">
            {bySubject.map(({ s, m }) => (
              <li key={s.id}>
                <span><Dot subject={s.id} />{s.name}</span><em>{hm(m)}{total ? ` · ${pct((m / total) * 100)}` : ''}</em>
                <Bar value={(m / maxSubject) * 100} subject={s.id} label={s.name} />
              </li>
            ))}
          </ul>
          <header className="second"><h2>Completion by subject</h2></header>
          <ul className="meter-list">
            {bySubject.map(({ s, p }) => (
              <li key={s.id}>
                <span><Dot subject={s.id} />{s.name}</span><em>{p.covered}/{p.total} · {pct(p.pct)}</em>
                <Bar value={p.pct} subject={s.id} label={s.name} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="panel">
        <header><h2>Daily consistency</h2><span className="muted">Last 52 weeks</span></header>
        <Heatmap weeks={52} />
      </section>
    </>
  );
}
