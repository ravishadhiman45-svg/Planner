'use client';
import { C } from '@/lib/core';
import { fmt } from '@/lib/format';
import { Bar, Head, Icon, Ring } from '@/components/ui';

const SOURCES = [
  ['sessions', 'Study sessions', '10 per session plus 1 per 5 minutes'],
  ['topics', 'Topics completed', '30 each'],
  ['goals', 'Daily goals', '50 per day met'],
  ['streaks', 'Streak bonus', '2 × streak length, up to 60 a day'],
  ['revisions', 'Revisions', '20 each'],
];

export default function Achievements() {
  const xp = C.xp();
  const level = C.level(xp.total);
  const list = C.achievements();
  const earned = list.filter((a) => a.earned).length;
  return (
    <>
      <Head title="Achievements" sub={`${earned} of ${list.length} unlocked`} />
      <section className="panel level">
        <Ring value={(level.into / level.span) * 100} size={132} stroke={10}><b>{level.level}</b><span>level</span></Ring>
        <div>
          <h2>{level.title}</h2>
          <p className="muted">{xp.total} XP · {level.span - level.into} more to reach level {level.level + 1}</p>
          <ul className="xp">
            {SOURCES.map(([k, name, how]) => <li key={k}><span>{name}<small>{how}</small></span><b>{xp[k]}</b></li>)}
          </ul>
        </div>
      </section>
      <div className="badges">
        {list.map((a) => (
          <article key={a.id} className={`badge ${a.earned ? 'on' : ''}`}>
            <i><Icon name={a.icon} /></i>
            <h3>{a.name}</h3>
            <p>{a.desc}</p>
            {a.earned ? <small className="when-earned">Unlocked {fmt(C.state.unlocked[a.id] || C.date.today(), { day: 'numeric', month: 'short', year: 'numeric' })}</small>
              : <><Bar value={(a.value / a.goal) * 100} label={a.name} /><small>{Math.floor(a.value)} / {a.goal}</small></>}
          </article>
        ))}
      </div>
    </>
  );
}
