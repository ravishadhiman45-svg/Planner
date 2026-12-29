'use client';
import { useEffect, useRef, useState } from 'react';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { useStore } from './Store';
import { Icon, SubjectOptions, TopicOptions } from './ui';

function Modal({ title, submit, danger, onSubmit, children }) {
  const { closeDialog } = useStore();
  const ref = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    ref.current.querySelector('input,select,textarea,button.go')?.focus();
    const esc = (e) => e.key === 'Escape' && closeDialog();
    window.addEventListener('keydown', esc);
    return () => { window.removeEventListener('keydown', esc); before?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="modal-wrap" onMouseDown={(e) => e.target === e.currentTarget && closeDialog()}>
      <form ref={ref} className="modal" role="dialog" aria-modal="true" aria-label={title} onSubmit={(e) => { e.preventDefault(); if (onSubmit() !== false) closeDialog(); }}>
        <header><h3>{title}</h3><button type="button" className="icon-btn" onClick={closeDialog} aria-label="Close"><Icon name="x" /></button></header>
        <div className="modal-body">{children}</div>
        <footer>
          <button type="button" className="btn ghost" onClick={closeDialog}>Cancel</button>
          <button className={`btn go ${danger ? 'danger' : 'primary'}`}>{submit}</button>
        </footer>
      </form>
    </div>
  );
}

function RevisionDate({ value, onChange }) {
  const today = C.date.today();
  return (
    <label>First revision
      <input type="date" min={today} value={value} onChange={(e) => onChange(e.target.value)} />
      <small>Tomorrow by default. Later ones follow 3, 7, 15 and 30 days after each revision. Clear the date to skip.</small>
    </label>
  );
}

function Finish({ date, id }) {
  const slot = C.session(date, id);
  const topic = S.topicIndex[slot?.topicId];
  const [minutes, setMinutes] = useState(slot ? Math.max(slot.duration, C.loggedFor(id)) : 0);
  const covered = slot && C.isCovered(slot.topicId);
  const [finished, setFinished] = useState(false);
  const [rev, setRev] = useState(C.date.addDays(C.date.today(), 1));
  if (!slot) return null;
  return (
    <Modal title="Session complete" submit="Save session" onSubmit={() => {
      C.completeSession(date, id, Math.max(0, Number(minutes) || 0));
      if (finished) C.setStatus(topic.id, 'done', rev || null);
    }}>
      <p className="lead">{topic.name}</p>
      <label>Minutes actually studied<input type="number" min="0" max="720" value={minutes} onChange={(e) => setMinutes(e.target.value)} /></label>
      {!covered && (
        <fieldset className="choice">
          <legend>Is this topic finished?</legend>
          <label><input type="radio" checked={!finished} onChange={() => setFinished(false)} /> Still learning it</label>
          <label><input type="radio" checked={finished} onChange={() => setFinished(true)} /> Yes, mark completed</label>
        </fieldset>
      )}
      {finished && <RevisionDate value={rev} onChange={setRev} />}
    </Modal>
  );
}

function Complete({ topicId }) {
  const [rev, setRev] = useState(C.date.addDays(C.date.today(), 1));
  return (
    <Modal title="Topic completed" submit="Mark completed" onSubmit={() => C.setStatus(topicId, 'done', rev || null)}>
      <p className="lead">{S.topicIndex[topicId].name}</p>
      <RevisionDate value={rev} onChange={setRev} />
    </Modal>
  );
}

function Session({ date, id }) {
  const { toast } = useStore();
  const x = id ? C.session(date, id) : null;
  const [f, setF] = useState(() => (x
    ? { date, subjectId: x.subjectId, topicId: x.topicId, start: x.start, duration: x.duration }
    : { date, subjectId: 'gk', topicId: C.nextTopic(S.subjects[0], {}).id, start: C.nextFreeStart(date, C.state.settings.sessionMinutes), duration: C.state.settings.sessionMinutes }));
  const set = (patch) => setF((v) => ({ ...v, ...patch }));
  return (
    <Modal title={x ? 'Edit session' : 'Add session'} submit="Save" onSubmit={() => {
      if (!f.date || !f.start || !(f.duration > 0)) { toast('Add a date, start time and duration.', 'bad'); return false; }
      const fields = { subjectId: f.subjectId, topicId: f.topicId, start: f.start, duration: Number(f.duration) };
      if (x && f.date !== date) {
        C.saveSession(date, id, { subjectId: fields.subjectId, topicId: fields.topicId, duration: fields.duration });
        C.moveSession(date, id, f.date, f.start);
      } else {
        C.ensurePlan(f.date);
        C.saveSession(f.date, id, fields);
      }
      return true;
    }}>
      <div className="two">
        <label>Date<input type="date" min={C.date.today()} max={C.date.addDays(C.date.today(), 60)} value={f.date} onChange={(e) => set({ date: e.target.value })} /></label>
        <label>Start<input type="time" value={f.start} onChange={(e) => set({ start: e.target.value })} /></label>
      </div>
      <label>Subject<select value={f.subjectId} onChange={(e) => set({ subjectId: e.target.value, topicId: C.nextTopic(S.subject(e.target.value), {}).id })}><SubjectOptions /></select></label>
      <label>Topic<select value={f.topicId} onChange={(e) => set({ topicId: e.target.value })}><TopicOptions subject={f.subjectId} /></select></label>
      <label>Duration (minutes)<input type="number" min="5" max="240" step="5" value={f.duration} onChange={(e) => set({ duration: e.target.value })} /></label>
    </Modal>
  );
}

function Reschedule({ topicId }) {
  const [date, setDate] = useState(C.topic(topicId).due || C.date.today());
  return (
    <Modal title="Reschedule revision" submit="Save" onSubmit={() => C.reschedule(topicId, date)}>
      <p className="lead">{S.topicIndex[topicId].name}</p>
      <label>Revise on<input type="date" min={C.date.today()} value={date} onChange={(e) => setDate(e.target.value)} required /></label>
    </Modal>
  );
}

function Confirm({ title, message, submit, word, action }) {
  const [typed, setTyped] = useState('');
  const { toast } = useStore();
  return (
    <Modal title={title} submit={submit} danger onSubmit={() => {
      if (word && typed.trim().toUpperCase() !== word) { toast(`Type ${word} to confirm.`, 'bad'); return false; }
      action();
      return true;
    }}>
      <p>{message}</p>
      {word && <label>Type {word} to confirm<input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" /></label>}
    </Modal>
  );
}

const KINDS = { finish: Finish, complete: Complete, session: Session, reschedule: Reschedule, confirm: Confirm };

export default function Dialog({ kind, ...props }) {
  const View = KINDS[kind];
  return <View {...props} />;
}

