'use client';
import { useRef, useState } from 'react';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import { useStore } from './Store';
import PreferenceFields from './PreferenceFields';

export default function Onboarding() {
  const { toast } = useStore();
  const [draft, setDraft] = useState({ ...C.state.settings });
  const file = useRef(null);

  const start = (e) => {
    e.preventDefault();
    if (!draft.days.length) return toast('Pick at least one study day.', 'bad');
    if (!draft.windows.length) return toast('Pick at least one study time.', 'bad');
    C.state.settings = { ...draft, examName: draft.examName.trim() || 'My examination' };
    C.state.onboarded = true;
    C.ensurePlan(C.date.addDays(C.date.today(), 13));
    C.commit();
    return null;
  };

  const restore = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try { C.importData(await f.text()); toast('Backup restored.', 'good'); }
    catch (err) { toast(err.message || 'Could not read that file.', 'bad'); }
  };

  return (
    <main className="onboard">
      <form className="panel" onSubmit={start}>
        <p className="eyebrow">Set up once</p>
        <h1>Plan your preparation</h1>
        <p className="muted">{S.subjects.length} subjects and {S.allTopics.length} topics from your notification are ready. These choices build your first timetable, and you can change them any time.</p>
        <PreferenceFields value={draft} onChange={setDraft} />
        <button className="btn primary wide">Build my study plan</button>
        <p className="center"><button type="button" className="link" onClick={() => file.current.click()}>Restore from a backup instead</button></p>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={restore} />
      </form>
    </main>
  );
}
