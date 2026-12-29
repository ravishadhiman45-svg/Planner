'use client';
import Link from 'next/link';
import { C } from '@/lib/core';
import { fmt, rel } from '@/lib/format';
import { useStore } from '@/components/Store';
import { Dot, Head, Icon, Name } from '@/components/ui';

export default function Revision() {
  const { openDialog, toast } = useStore();
  const today = C.date.today();
  const all = C.revisions();
  const groups = [
    ['Due now', all.filter((r) => r.due <= today)],
    ['Next 7 days', all.filter((r) => r.due > today && r.due <= C.date.addDays(today, 7))],
    ['Later', all.filter((r) => r.due > C.date.addDays(today, 7))],
  ];
  const complete = (r) => {
    const t = C.completeRevision(r.topic.id);
    toast(t.due ? `Next revision ${fmt(t.due)}.` : 'All five revisions done. This one is locked in.', 'good');
  };

  return (
    <>
      <Head title="Revision Planner" sub={`${C.revisionCount()} revisions completed · ${all.length} scheduled`} />
      <div className="intervals">
        {C.INTERVALS.map((d, i) => <div key={d}><small>Revision {i + 1}</small><b>{d === 1 ? 'Next day' : `+${d} days`}</b></div>)}
      </div>
      {all.length === 0 && (
        <div className="panel empty">
          <p>Nothing scheduled yet. Mark a topic as completed and its first revision appears here.</p>
          <Link className="btn primary" href="/subjects">Go to syllabus</Link>
        </div>
      )}
      {groups.filter(([, list]) => list.length).map(([title, list]) => (
        <section className="panel" key={title}>
          <header><h2>{title}</h2><span className="muted">{list.length}</span></header>
          <ul className="rows">
            {list.map((r) => (
              <li key={r.topic.id}>
                <Dot subject={r.topic.subjectId} />
                <span>
                  <Name topic={r.topic} />
                  <small className={r.due < today ? 'overdue' : ''}>Revision {r.stage + 1} of 5 · {rel(r.due)} · {fmt(r.due)}</small>
                </span>
                <button className="btn small" onClick={() => complete(r)}><Icon name="check" /> Revised</button>
                <button className="icon-btn" title="Reschedule" aria-label="Reschedule" onClick={() => openDialog({ kind: 'reschedule', topicId: r.topic.id })}><Icon name="calendar" /></button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
