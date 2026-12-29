'use client';
import Link from 'next/link';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { fmt, hm, pct, rel } from '@/lib/format';
import { useStore } from '@/components/Store';
import SessionList from '@/components/SessionList';
import { Bar, Dot, Heatmap, Icon, Name, Ring } from '@/components/ui';

const MILESTONES = [3, 7, 14, 30, 50, 100];

export default function Dashboard() {
  const { openDialog } = useStore();
  const { settings } = C.state;
  const today = C.date.today();
  const progress = C.progress();
  const streak = C.streaks();
  const studied = C.minutesOn(today);
  const goal = C.goalFor(today);
  const planned = C.plannedOn(today);
  const revisions = C.dueRevisions();
  const missed = C.missed();
  const level = C.level();
  const pace = C.pace();
  const hour = C.now().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const daysLeft = settings.examDate ? C.date.diffDays(today, settings.examDate) : null;
  const next = MILESTONES.find((m) => m > streak.current);
  const goalMet = studied >= goal;
  const toApply = C.date.diffDays(today, S.exam.applyBy);
  const up = (C.state.plan[today] || []).find((x) => x.status === 'planned');

  const message = goalMet ? 'Today’s goal is done. Anything more is a bonus.'
    : studied ? `${hm(goal - studied)} to go to ${streak.current ? 'extend your streak' : 'start a streak'}.`
      : up ? `Start with ${S.topicIndex[up.topicId].alt && S.subject(up.subjectId).id === 'hi' ? S.topicIndex[up.topicId].alt : S.topicIndex[up.topicId].name}. One session is all it takes to begin.`
        : 'A small step today still counts.';

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">{fmt(today, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <h1>{greeting}{settings.name ? `, ${settings.name}` : ''}</h1>
          <p className="muted">{message}</p>
        </div>
        <Link href="/settings" className="countdown">
          {daysLeft === null ? <><b>—</b><span>Set exam date</span></>
            : daysLeft >= 0 ? <><b>{daysLeft}</b><span>{daysLeft === 1 ? 'day' : 'days'} to exam</span></>
              : <><b>✓</b><span>Exam date passed</span></>}
        </Link>
      </section>

      {toApply >= 0 && toApply <= 45 && !C.state.dismissed.apply && (
        <div className="notice">
          <Icon name="alert" />
          <p><b>Applications close {fmt(S.exam.applyBy, { day: 'numeric', month: 'long', year: 'numeric' })}</b> ({toApply === 0 ? 'today' : `${toApply} days left`}). Certificates you rely on must be issued by then.</p>
          <button className="link" onClick={() => { C.state.dismissed.apply = true; C.commit(); }}>I have applied</button>
        </div>
      )}
      {missed.length > 0 && (
        <div className="notice">
          <Icon name="repeat" />
          <p><b>{missed.length} unfinished {missed.length === 1 ? 'session' : 'sessions'}</b> from earlier days.</p>
          <button className="btn small" onClick={() => C.spreadMissed()}>Spread over coming days</button>
          <button className="link" onClick={() => C.skipMissed()}>Dismiss</button>
        </div>
      )}

      <section className="panel overview">
        <Ring value={progress.pct} size={188} stroke={14}>
          <b>{pct(progress.pct)}</b><span>syllabus covered</span>
        </Ring>
        <div className="subject-mini">
          {S.subjects.map((s) => {
            const p = C.progress(s.topics);
            return (
              <Link key={s.id} href={`/subjects?s=${s.id}`}>
                <span><Dot subject={s.id} />{s.name}</span><em>{p.covered}/{p.total}</em>
                <Bar value={p.pct} subject={s.id} label={s.name} />
              </Link>
            );
          })}
        </div>
        <dl className="facts">
          <div><dt>Topics completed</dt><dd>{progress.covered}</dd></div>
          <div><dt>Topics remaining</dt><dd>{progress.total - progress.covered}</dd></div>
          <div><dt>Overall preparation</dt><dd title="Each topic counts once when covered and once for each of its five revisions">{pct(C.preparation())} <small>with revisions</small></dd></div>
          {pace && <div><dt>Pace needed</dt><dd>{pace.perDay.toFixed(1)} topics / study day</dd></div>}
        </dl>
      </section>

      <div className="grid-main">
        <section className="panel mission">
          <header>
            <div><h2>Today’s Mission</h2><p className="muted">{planned ? `${hm(planned)} planned across ${(C.state.plan[today] || []).filter((x) => x.status !== 'moved').length} sessions` : 'Nothing scheduled'}</p></div>
            <Link href="/timetable" className="link">Full timetable</Link>
          </header>
          <SessionList date={today} compact />
          {revisions.length > 0 && (
            <>
              <h3>Revisions due</h3>
              <ul className="rows">
                {revisions.slice(0, 5).map((r) => (
                  <li key={r.topic.id}>
                    <Dot subject={r.topic.subjectId} />
                    <span><Name topic={r.topic} /><small>Revision {r.stage + 1} · {rel(r.due)}</small></span>
                    <button className="btn small" onClick={() => C.completeRevision(r.topic.id)}>Done</button>
                    <button className="icon-btn" aria-label="Reschedule" onClick={() => openDialog({ kind: 'reschedule', topicId: r.topic.id })}><Icon name="calendar" /></button>
                  </li>
                ))}
              </ul>
              {revisions.length > 5 && <Link className="link" href="/revision">{revisions.length - 5} more</Link>}
            </>
          )}
        </section>

        <div className="stack">
          <section className={`panel streak ${streak.current ? 'lit' : ''}`}>
            <div className="flame"><Icon name="flame" /></div>
            <div><b>{streak.current}</b><span>day streak</span></div>
            <p>Longest: <b>{streak.longest}</b></p>
            <div className="milestones">
              {MILESTONES.map((m) => <span key={m} className={streak.longest >= m ? 'on' : ''} title={`${m}-day milestone`}>{m}</span>)}
            </div>
            {next && <small>{next - streak.current} more {next - streak.current === 1 ? 'day' : 'days'} to the {next}-day milestone</small>}
          </section>

          <section className="panel">
            <header><h2>Today’s hours</h2>{goalMet && <em className="tag good"><Icon name="check" /> Goal met</em>}</header>
            <p className="big">{hm(studied)} <span>of {hm(goal)} target</span></p>
            <Bar value={(studied / goal) * 100} label="Daily goal" />
          </section>

          <section className="panel">
            <header><h2>Level {level.level}</h2><span className="muted">{level.title}</span></header>
            <Bar value={(level.into / level.span) * 100} label="Level progress" />
            <p className="muted small">{level.xp} XP · {level.span - level.into} to next level</p>
          </section>
        </div>
      </div>

      <section className="panel">
        <header><h2>Consistency</h2><span className="muted">Last 26 weeks</span></header>
        <Heatmap weeks={26} />
      </section>
    </>
  );
}
