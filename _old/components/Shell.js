'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { C } from '@/lib/core';
import { MODES, secondsLeft, useStore } from './Store';
import Onboarding from './Onboarding';
import { Icon } from './ui';

const NAV = [
  ['/', 'home', 'Dashboard', 'Home'],
  ['/timetable', 'calendar', 'My Timetable', 'Plan'],
  ['/subjects', 'book', 'Subjects & Syllabus', 'Syllabus'],
  ['/revision', 'repeat', 'Revision Planner', 'Revise'],
  ['/analytics', 'chart', 'Study Analytics', 'Stats'],
  ['/journal', 'pen', 'Study Journal', 'Journal'],
  ['/timer', 'timer', 'Focus Timer', 'Focus'],
  ['/achievements', 'trophy', 'Achievements', 'Awards'],
  ['/settings', 'gear', 'Settings', 'Settings'],
];
const PRIMARY = ['/', '/timetable', '/subjects', '/timer'];

export const clock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export function useTick(active) {
  const [, set] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => set((n) => n + 1), 500);
    return () => clearInterval(id);
  }, [active]);
}

export default function Shell({ children }) {
  const { ready } = useStore();
  const path = usePathname();
  const [more, setMore] = useState(false);
  const timer = ready ? C.state.timer : null;
  useTick(timer?.running);
  useEffect(() => setMore(false), [path]);
  useEffect(() => {
    document.title = timer?.running ? `${clock(secondsLeft(timer))} · ${MODES[timer.mode]}` : 'Study Planner';
  });

  if (!ready) return <div className="boot">Loading your plan…</div>;
  if (!C.state.onboarded) return <Onboarding />;

  const level = C.level();
  const revisions = C.dueRevisions().length;
  const link = ([href, icon, name, short], small) => (
    <Link key={href} href={href} className={path === href ? 'on' : ''} aria-current={path === href ? 'page' : undefined} title={name}>
      <Icon name={icon} /><span>{small ? short : name}</span>
      {href === '/revision' && revisions > 0 && <b className="count">{revisions}</b>}
    </Link>
  );

  return (
    <div className="app">
      <aside className="side">
        <div className="brand"><i><Icon name="target" /></i><span>{C.state.settings.examName}</span></div>
        <nav aria-label="Main">{NAV.map((n) => link(n))}</nav>
        <div className="side-foot">
          <div className="side-streak"><Icon name="flame" /><b>{C.streaks().current}</b><span>day streak</span></div>
          <small>Level {level.level} · {level.title}</small>
          <div className="bar"><span style={{ width: `${(level.into / level.span) * 100}%` }} /></div>
        </div>
      </aside>
      <main className="main">
        {children}
      </main>
      {timer?.running && path !== '/timer' && (
        <Link href="/timer" className="timer-pill"><Icon name="timer" /> {MODES[timer.mode]} <b>{clock(secondsLeft(timer))}</b></Link>
      )}
      <nav className="bottom" aria-label="Main">
        {NAV.filter((n) => PRIMARY.includes(n[0])).map((n) => link(n, true))}
        <button onClick={() => setMore(!more)} aria-expanded={more}><Icon name="more" /><span>More</span></button>
      </nav>
      {more && <div className="sheet" onClick={() => setMore(false)}><nav>{NAV.filter((n) => !PRIMARY.includes(n[0])).map((n) => link(n))}</nav></div>}
    </div>
  );
}
