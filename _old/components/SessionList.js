'use client';
import { Fragment } from 'react';
import Link from 'next/link';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { hm, time12 } from '@/lib/format';
import { setTimer, timerNow, useStore } from './Store';
import { Icon, Name } from './ui';

export default function SessionList({ date, compact }) {
  const { openDialog } = useStore();
  const today = C.date.today();
  const list = (C.state.plan[date] || []).filter((x) => x.status !== 'moved');

  if (!list.length) {
    return (
      <p className="empty">
        {C.isStudyDay(date) ? 'No sessions planned for this day.' : 'Rest day. Your streak is safe.'}
        {date >= today && <> <button className="link" onClick={() => openDialog({ kind: 'session', date })}>Add a session</button></>}
      </p>
    );
  }

  const focusOn = (x) => {
    if (!timerNow().running) {
      const sec = C.state.settings.focus * 60;
      setTimer({ mode: 'focus', subjectId: x.subjectId, topicId: x.topicId, total: sec, remaining: sec, running: false });
    }
  };

  return (
    <ol className="slots">
      {list.map((x, i) => {
        const topic = S.topicIndex[x.topicId];
        const subject = S.subject(x.subjectId);
        const prev = list[i - 1];
        const gap = prev ? C.date.toMin(x.start) - C.date.toMin(prev.start) - prev.duration : 0;
        const logged = C.loggedFor(x.id);
        const done = x.status === 'done';
        const missed = x.status === 'planned' && date < today;
        return (
          <Fragment key={x.id}>
            {gap > 0 && <li className="gap">{gap <= 45 ? `Break · ${hm(gap)}` : `Free time · ${hm(gap)}`}</li>}
            <li className={`slot s-${x.subjectId} ${done ? 'done' : ''} ${x.status === 'skipped' ? 'skipped' : ''}`}>
              <button className={`tick ${done ? 'on' : ''}`} disabled={date > today} aria-pressed={done}
                aria-label={done ? `Reopen session: ${topic.name}` : `Mark session complete: ${topic.name}`}
                title={date > today ? 'You can complete this on the day' : done ? 'Undo' : 'Mark complete'}
                onClick={() => (done ? C.reopenSession(date, x.id) : openDialog({ kind: 'finish', date, id: x.id }))}>
                <Icon name="check" />
              </button>
              <div className="when"><b>{time12(x.start)}</b><span>{hm(x.duration)}</span></div>
              <div className="what">
                <strong><Name topic={topic} /></strong>
                <span>
                  {subject.name}{compact || !topic.alt ? '' : ` · ${topic.alt}`}
                  {logged > 0 && !done ? ` · ${hm(logged)} logged` : ''}
                  {missed && <em className="tag warn">Unfinished</em>}
                  {x.status === 'skipped' && <em className="tag">Skipped</em>}
                  {x.from && !done && <em className="tag">Rescheduled</em>}
                </span>
              </div>
              <div className="tools">
                {date === today && !done && <Link className="icon-btn" href="/timer" onClick={() => focusOn(x)} aria-label="Start focus timer" title="Start focus timer"><Icon name="play" /></Link>}
                {!done && date >= today && <button className="icon-btn" onClick={() => openDialog({ kind: 'session', date, id: x.id })} aria-label="Edit or reschedule" title="Edit or reschedule"><Icon name="edit" /></button>}
                {!done && date < today && <button className="icon-btn" onClick={() => C.moveSession(date, x.id, today)} aria-label="Move to today" title="Move to today"><Icon name="move" /></button>}
                {!done && !compact && date >= today && <button className="icon-btn" onClick={() => C.deleteSession(date, x.id)} aria-label="Remove session" title="Remove"><Icon name="trash" /></button>}
              </div>
            </li>
          </Fragment>
        );
      })}
    </ol>
  );
}
