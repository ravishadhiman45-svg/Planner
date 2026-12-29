'use client';
import { useRef, useState } from 'react';
import { C } from '@/lib/core';
import { useStore } from '@/components/Store';
import PreferenceFields from '@/components/PreferenceFields';
import { Head } from '@/components/ui';

export default function Settings() {
  const { openDialog, toast } = useStore();
  const [draft, setDraft] = useState({ ...C.state.settings });
  const file = useRef(null);

  const save = (e) => {
    e.preventDefault();
    if (!draft.days.length || !draft.windows.length) return toast('Pick at least one study day and one study time.', 'bad');
    C.state.settings = { ...C.state.settings, ...draft, focus: C.state.settings.focus, short: C.state.settings.short, long: C.state.settings.long, sound: C.state.settings.sound, theme: C.state.settings.theme };
    const today = C.date.today();
    if (C.state.goals[today]) C.state.goals[today] = draft.dailyMinutes;
    C.replan(true);
    C.ensurePlan(C.date.addDays(today, 13));
    C.commit();
    return toast('Saved. Your plan has been updated.', 'good');
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([C.exportData()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-backup-${C.date.today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const pick = async (e) => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    const text = await f.text();
    openDialog({
      kind: 'confirm', title: 'Replace current data?', submit: 'Restore backup',
      message: `Everything recorded in this browser will be replaced by ${f.name}.`,
      action: () => {
        try { C.importData(text); setDraft({ ...C.state.settings }); toast('Backup restored.', 'good'); }
        catch (err) { toast(err.message || 'Could not read that file.', 'bad'); }
      },
    });
  };

  return (
    <>
      <Head title="Settings" />
      <form className="panel" onSubmit={save}>
        <header><h2>Study plan</h2></header>
        <PreferenceFields value={draft} onChange={setDraft} />
        <div className="two">
          <label>Session length (minutes)<input type="number" min="15" max="180" step="5" required value={draft.sessionMinutes || ''} onChange={(e) => setDraft({ ...draft, sessionMinutes: Number(e.target.value) })} /></label>
          <label>Break between sessions (minutes)<input type="number" min="0" max="60" step="5" required value={draft.breakMinutes ?? ''} onChange={(e) => setDraft({ ...draft, breakMinutes: Number(e.target.value) })} /></label>
        </div>
        <button className="btn primary">Save and update plan</button>
      </form>

      <section className="panel">
        <header><h2>Appearance</h2></header>
        <div className="seg">
          {['light', 'dark', 'system'].map((t) => <button key={t} className={C.state.settings.theme === t ? 'on' : ''} onClick={() => { C.state.settings.theme = t; C.commit(); }}>{t[0].toUpperCase() + t.slice(1)}</button>)}
        </div>
      </section>

      <section className="panel">
        <header><h2>Your data</h2></header>
        <p className="muted small">Progress is stored only in this browser. Clearing site data erases it, so download a backup now and then. The same address (including port) must be used to see it again.</p>
        <div className="row-actions">
          <button className="btn" onClick={download}>Export backup</button>
          <button className="btn" onClick={() => file.current.click()}>Restore backup</button>
          <button className="btn danger-text" onClick={() => openDialog({
            kind: 'confirm', title: 'Reset everything?', submit: 'Erase all data', word: 'RESET',
            message: 'This permanently erases your progress, sessions, journal and settings in this browser.',
            action: () => { C.reset(); C.commit(); },
          })}>Reset all data</button>
        </div>
        <input ref={file} type="file" accept="application/json,.json" hidden onChange={pick} />
      </section>
    </>
  );
}
