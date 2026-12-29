'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { hm, pct, rel } from '@/lib/format';
import { useStore } from '@/components/Store';
import { Bar, Head, Icon, Name, Ring } from '@/components/ui';

function TopicRow({ topic }) {
  const { openDialog } = useStore();
  const t = C.topic(topic.id);
  const spent = C.minutesFor('topicId', topic.id);
  const change = (e) => {
    const status = e.target.value;
    if (status === 'done' && !C.isCovered(topic.id)) return openDialog({ kind: 'complete', topicId: topic.id });
    if ((status === 'new' || status === 'progress') && t.history.length) {
      return openDialog({ kind: 'confirm', title: 'Clear revision history?', submit: 'Change status', message: 'Moving this topic back removes its completion and revision history.', action: () => C.setStatus(topic.id, status) });
    }
    return C.setStatus(topic.id, status);
  };
  const revision = t.due ? `Revision ${t.stage + 1} ${rel(t.due).toLowerCase()}`
    : t.stage >= C.INTERVALS.length ? 'All 5 revisions done'
      : t.history.length ? `${t.history.length} revisions done` : C.isCovered(topic.id) ? 'No revision scheduled' : '';
  return (
    <li className={`topic st-${t.status}`}>
      <i className="state" />
      <div>
        <strong><Name topic={topic} /></strong>
        <small>
          {topic.alt && <span lang={topic.subjectId === 'num' || topic.subjectId === 'mr' ? 'hi' : 'en'}>{topic.alt}</span>}
          {spent > 0 && <span>{hm(spent)} studied</span>}
          {revision && <span>{revision}</span>}
        </small>
        {topic.note && <p className="note"><Icon name="alert" /> {topic.note}</p>}
      </div>
      <select className={`status st-${t.status}`} value={t.status} onChange={change} aria-label={`Status of ${topic.name}`}>
        {Object.entries(C.STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
    </li>
  );
}

function Syllabus() {
  const params = useSearchParams();
  const router = useRouter();
  const subject = S.subject(params.get('s')) || S.subjects[0];
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const progress = C.progress(subject.topics);
  const q = query.trim().toLowerCase();
  const match = (t) => (filter === 'all' || C.topic(t.id).status === filter) && (!q || `${t.name} ${t.alt}`.toLowerCase().includes(q));
  const units = subject.units.map((u) => ({ ...u, shown: u.topics.filter(match) })).filter((u) => u.shown.length);

  return (
    <>
      <Head title="Subjects & Syllabus" sub={`${S.subjects.length} subjects · ${S.allTopics.length} topics · written exam of ${S.exam.questions} questions, ${S.exam.marks} marks, ${S.exam.minutes / 60} hours`} />

      <div className="tabs" role="tablist">
        {S.subjects.map((s) => (
          <button key={s.id} role="tab" aria-selected={s.id === subject.id} className={`s-${s.id} ${s.id === subject.id ? 'on' : ''}`} onClick={() => router.replace(`/subjects?s=${s.id}`, { scroll: false })}>
            <span>{s.name}</span><em>{pct(C.progress(s.topics).pct)}</em>
          </button>
        ))}
      </div>

      <section className={`panel subject-head s-${subject.id}`}>
        <Ring value={progress.pct} size={112} stroke={10}><b>{pct(progress.pct)}</b></Ring>
        <div>
          <h2 lang="hi">{subject.hi}</h2>
          <p className="muted">{progress.covered} of {progress.total} covered · {progress.progress} in progress · {progress.revise} need revision</p>
          <p className="muted">{hm(C.minutesFor('subjectId', subject.id))} studied · Appendix 1, page {subject.page}</p>
          {subject.grouping === 'app' && <p className="note">Topic names are from the notification. The unit headings were added by this app for easier tracking.</p>}
        </div>
      </section>

      <div className="filters">
        <input type="search" placeholder="Search topics" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search topics" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          <option value="all">All statuses</option>
          {Object.entries(C.STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {units.length === 0 && <p className="empty">No topics match.</p>}
      {units.map((u) => {
        const p = C.progress(u.topics);
        return (
          <details className="panel unit" key={u.id} open>
            <summary>
              <h3>{u.name}</h3><span>{p.covered}/{p.total}</span>
              <Bar value={p.pct} subject={subject.id} label={u.name} />
            </summary>
            <ul>{u.shown.map((t) => <TopicRow key={t.id} topic={t} />)}</ul>
          </details>
        );
      })}

      <details className="panel unclear">
        <summary><h3><Icon name="alert" /> What the notification leaves unclear</h3></summary>
        <ul>{S.unclear.map((u) => <li key={u}>{u}</li>)}</ul>
        <p className="muted small">Qualifying marks in the written exam: {S.exam.qualifying}.</p>
      </details>
    </>
  );
}

export default function Page() {
  return <Suspense><Syllabus /></Suspense>;
}
