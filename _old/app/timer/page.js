'use client';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { hm } from '@/lib/format';
import { MODES, secondsLeft, setTimer, startPause, switchMode, timerNow, useStore } from '@/components/Store';
import { clock, useTick } from '@/components/Shell';
import { Dot, Head, Name, Ring, SubjectOptions, TopicOptions } from '@/components/ui';

export default function Timer() {
  const { finishTimer } = useStore();
  const t = timerNow();
  useTick(t.running);
  const left = secondsLeft(t);
  const elapsed = t.total - left;
  const today = C.date.today();
  const logs = C.state.logs.filter((l) => l.date === today).slice().reverse();

  const setLength = (key, value) => {
    const n = Math.min(180, Math.max(1, Math.round(Number(value) || 0)));
    if (!value) return;
    C.state.settings[key] = n;
    if (t.mode === key && !t.running) setTimer({ total: n * 60, remaining: n * 60 });
    else C.commit();
  };

  return (
    <>
      <Head title="Focus Timer" sub="One topic, no distractions." />
      <section className="panel focus">
        <div className="seg">{Object.entries(MODES).map(([k, v]) => <button key={k} className={t.mode === k ? 'on' : ''} disabled={t.running} onClick={() => switchMode(k)}>{v}</button>)}</div>

        <Ring value={(elapsed / t.total) * 100} size={280} stroke={10}>
          <b role="timer" className="time">{clock(left)}</b>
          <span>{t.running ? MODES[t.mode] : elapsed > 0 ? 'Paused' : 'Ready'}</span>
        </Ring>

        <div className="controls">
          <button className="btn primary big-btn" onClick={startPause}>{t.running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}</button>
          <button className="btn ghost" onClick={() => switchMode(t.mode)}>Reset</button>
          {t.mode === 'focus' && elapsed >= 60 && <button className="btn ghost" onClick={() => finishTimer(Math.floor(elapsed / 60))}>Finish and record {Math.floor(elapsed / 60)} min</button>}
          {t.mode !== 'focus' && <button className="btn ghost" onClick={() => switchMode('focus')}>Skip break</button>}
        </div>

        <div className="two pick">
          <label>Subject<select value={t.subjectId} disabled={t.running} onChange={(e) => setTimer({ subjectId: e.target.value, topicId: C.nextTopic(S.subject(e.target.value), {}).id })}><SubjectOptions /></select></label>
          <label>Topic<select value={t.topicId} disabled={t.running} onChange={(e) => setTimer({ topicId: e.target.value })}><TopicOptions subject={t.subjectId} /></select></label>
        </div>

        <details className="durations">
          <summary>Change durations</summary>
          <div className="three">
            {Object.entries(MODES).map(([k, v]) => (
              <label key={k}>{v} (min)<input type="number" min="1" max="180" value={C.state.settings[k]} onChange={(e) => setLength(k, e.target.value)} /></label>
            ))}
          </div>
          <label className="check"><input type="checkbox" checked={C.state.settings.sound} onChange={(e) => { C.state.settings.sound = e.target.checked; C.commit(); }} /> Chime when a block ends</label>
        </details>
      </section>

      <section className="panel">
        <header><h2>Today’s study history</h2><span className="muted">{hm(C.minutesOn(today))}</span></header>
        {logs.length === 0 && <p className="muted small">Finished focus blocks and completed sessions appear here.</p>}
        <ul className="rows">
          {logs.map((l) => {
            const topic = S.topicIndex[l.topicId];
            return (
              <li key={l.id}>
                <Dot subject={l.subjectId} />
                <span>{topic ? <Name topic={topic} /> : S.subject(l.subjectId)?.name}<small>{l.source === 'pomodoro' ? 'Focus timer' : 'Timetable'} · {hm(l.minutes)}</small></span>
                <button className="link" onClick={() => C.removeLog(l.id)}>Remove</button>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
