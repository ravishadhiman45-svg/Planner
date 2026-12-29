'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { C } from '@/lib/core';
import { SYLLABUS as S } from '@/lib/syllabus';
import Dialog from './Dialogs';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

function beep() {
  if (!C.state.settings.sound) return;
  try {
    const ctx = beep.ctx || (beep.ctx = new (window.AudioContext || window.webkitAudioContext)());
    ctx.resume();
    [660, 784, 988].forEach((f, i) => {
      const t = ctx.currentTime + i * 0.22;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.42);
    });
  } catch { /* audio unavailable */ }
}

/* ---------- focus timer (timestamps, so it survives reloads and background tabs) ---------- */
export const MODES = { focus: 'Focus', short: 'Short break', long: 'Long break' };

export function timerNow() {
  const s = C.state.settings;
  if (C.state.timer) return C.state.timer;
  const first = (C.state.plan[C.date.today()] || []).find((x) => x.status === 'planned');
  return {
    mode: 'focus', running: false, endsAt: 0, total: s.focus * 60, remaining: s.focus * 60,
    subjectId: first?.subjectId || 'gk', topicId: first?.topicId || S.subjects[0].topics[0].id,
  };
}
export const secondsLeft = (t) => (t.running ? Math.max(0, Math.ceil((t.endsAt - Date.now()) / 1000)) : t.remaining);

export function setTimer(patch) {
  C.state.timer = { ...timerNow(), ...patch };
  C.commit();
}
export function switchMode(mode) {
  const sec = C.state.settings[mode] * 60;
  setTimer({ mode, running: false, total: sec, remaining: sec, endsAt: 0 });
}
export function startPause() {
  const t = timerNow();
  if (t.running) return setTimer({ running: false, remaining: secondsLeft(t) });
  beep.ctx?.resume();
  if (!beep.ctx && typeof window !== 'undefined') {
    try { beep.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { /* none */ }
  }
  return setTimer({ running: true, endsAt: Date.now() + t.remaining * 1000 });
}

export function StoreProvider({ children }) {
  const [version, setVersion] = useState(0);
  const [ready, setReady] = useState(false);
  const [dialog, setDialog] = useState(null);
  const [toasts, setToasts] = useState([]);
  const day = useRef('');

  const toast = useCallback((text, kind = '') => {
    const id = Math.random().toString(36).slice(2);
    setToasts((list) => [...list, { id, text, kind }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4200);
  }, []);

  /* End of a focus block or break. `minutes` is set when the user stops early. */
  const finishTimer = useCallback((minutes) => {
    const t = timerNow();
    if (t.mode === 'focus') {
      const done = minutes ?? t.total / 60;
      const when = t.running && minutes === undefined ? C.date.key(new Date(t.endsAt)) : C.date.today();
      if (minutes === undefined) C.state.cycles += 1;
      const mode = minutes === undefined && C.state.cycles % 4 === 0 ? 'long' : 'short';
      const sec = C.state.settings[mode] * 60;
      C.state.timer = { ...t, mode, running: false, total: sec, remaining: sec, endsAt: 0 };
      const { filled } = C.finishFocus({ subjectId: t.subjectId, topicId: t.topicId, minutes: done, date: when });
      toast(`${Math.round(done)} min recorded${filled ? ' and a timetable session completed' : ''}. Time for a break.`, 'good');
    } else {
      switchMode('focus');
      toast('Break over. Ready for the next focus block.');
    }
    beep();
  }, [toast]);

  useEffect(() => {
    C.load();
    const roll = () => {
      const now = C.date.today();
      if (C.state.onboarded && C.ensurePlan(C.date.addDays(now, 13))) C.commit();
      if (day.current !== now) { day.current = now; setVersion((v) => v + 1); }
    };
    const off = (ok) => {
      const fresh = C.fresh || [];
      C.fresh = [];
      fresh.forEach((a) => toast(`Badge unlocked: ${a.name}`, 'badge'));
      if (!ok) toast('Could not save. Browser storage is full or blocked. Export a backup from Settings.', 'bad');
      setVersion((v) => v + 1);
    };
    C.listeners.push(off);
    day.current = C.date.today();
    C.syncAchievements();
    C.fresh = [];
    roll();
    setReady(true);
    const tick = setInterval(() => {
      const t = C.state.timer;
      if (t?.running && secondsLeft(t) <= 0) finishTimer();
      roll();
    }, 1000);
    const sync = (e) => { if (e.key === C.KEY) { C.load(); setVersion((v) => v + 1); } };
    window.addEventListener('storage', sync);
    return () => {
      clearInterval(tick);
      window.removeEventListener('storage', sync);
      C.listeners = C.listeners.filter((f) => f !== off);
    };
  }, [toast, finishTimer]);

  const theme = ready ? C.state.settings.theme : 'light';
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => { document.documentElement.dataset.theme = theme === 'system' ? (mq.matches ? 'dark' : 'light') : theme; };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  return (
    <Ctx.Provider value={{ version, ready, toast, openDialog: setDialog, closeDialog: () => setDialog(null), finishTimer }}>
      {children}
      {dialog && <Dialog {...dialog} />}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className={`toast ${t.kind}`}>{t.text}</div>)}
      </div>
    </Ctx.Provider>
  );
}
