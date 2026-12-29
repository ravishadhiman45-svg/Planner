'use client';
import { useEffect, useState } from 'react';
import { ITEMS, SUBJECTS, plan } from '@/lib/plan';
import { PAPERS, PYQ_GROUPS, links, prompt } from '@/lib/links';
import { QUOTES } from '@/lib/quotes';

const KEY = 'ticks.v2';

const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayAfter = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
const subjectOf = (topic) => SUBJECTS.find((s) => s.topics.some((t) => t.id === topic.id));

// topics ticked in the earlier version count as fully done
function load() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
    const old = JSON.parse(localStorage.getItem('ticks.v1')) || {};
    return Object.fromEntries(SUBJECTS.flatMap((s) => s.topics).filter((t) => old[t.id]).flatMap((t) => t.items.map((i) => [i.id, old[t.id]])));
  } catch {
    return {};
  }
}

// days in a row with at least one tick; today not being ticked yet does not break it
function streak(ticks) {
  const days = new Set(Object.values(ticks));
  let n = 0;
  for (let back = days.has(key(new Date())) ? 0 : 1; days.has(key(dayAfter(-back))); back += 1) n += 1;
  return n;
}

const Out = ({ link, kind }) => <a className={kind} href={link.url} target="_blank" rel="noreferrer">{link.name} ↗</a>;

function Copy({ text, label = 'Copy AI prompt' }) {
  const [state, setState] = useState('');
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('copied'); setTimeout(() => setState(''), 2000); }
    catch { setState('manual'); }
  };
  return (
    <>
      <button className="copy" onClick={copy}>{state === 'copied' ? '✓ Copied, paste it in your AI' : label}</button>
      {state === 'manual' && <textarea readOnly rows={8} value={text} onFocus={(e) => e.target.select()} />}
    </>
  );
}

function Study({ topic }) {
  const l = links(topic);
  return (
    <div className="study">
      <Copy text={prompt(topic, subjectOf(topic).name)} />
      <details className="more">
        <summary>Study links ({l.read.length + l.pyq.length + l.search.length})</summary>
        <div className="chips">
          {l.read.map((x) => <Out key={x.url} link={x} />)}
          {l.pyq.map((x) => <Out key={x.url} kind="pyq" link={{ ...x, name: `PYQ: ${x.name}` }} />)}
          {l.search.map((x) => <Out key={x.url} kind="search" link={x} />)}
        </div>
      </details>
    </div>
  );
}

function ThemeButton() {
  const [theme, setTheme] = useState('light');
  useEffect(() => setTheme(document.documentElement.dataset.theme), []);
  const flip = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('theme', next);
    setTheme(next);
  };
  return (
    <button className="theme" onClick={flip} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {theme === 'dark'
          ? <path d="M12 7a5 5 0 100 10 5 5 0 000-10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
          : <path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" />}
      </svg>
      <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
    </button>
  );
}

const TABS = [['today', 'Today'], ['next', 'Plan'], ['pyq', 'PYQ'], ['all', 'Topics'], ['history', 'History']];

export default function Page() {
  const [ticks, setTicks] = useState(null);
  const [tab, setTab] = useState('today');
  useEffect(() => setTicks(load()), []);
  if (!ticks) return null;

  const today = key(new Date());
  const toggle = (id) => {
    const next = { ...ticks };
    if (next[id]) delete next[id];
    else next[id] = key(new Date());
    setTicks(next);
    localStorage.setItem(KEY, JSON.stringify(next));
  };
  const count = (items) => items.filter((i) => ticks[i.id]).length;

  const item = (i) => (
    <label key={i.id} className={ticks[i.id] ? 'done' : ''}>
      <input type="checkbox" checked={!!ticks[i.id]} onChange={() => toggle(i.id)} />
      <span>{i.text}{i.pyq && <em>PYQ</em>}</span>
    </label>
  );

  // called as a function, not <Block/>, so "Copied" feedback survives re-renders
  const block = (b, { items = b.items, study = true } = {}) => (
    <article key={b.id} className={`card s${SUBJECTS.findIndex((s) => s.name === b.subject)}`}>
      <p className="subject">{b.subject}{b.topic.days.length > 1 && <b>Part {b.part} of {b.topic.days.length}</b>}</p>
      <h3>{b.topic.en}</h3>
      <small>{b.topic.hi}</small>
      {items.map(item)}
      {study && <Study topic={b.topic} />}
    </article>
  );

  const { now, later } = plan(ticks, today);
  // "Day N" counts days you actually studied, so a missed calendar day does not skip ahead
  const dates = [...new Set(Object.values(ticks).filter((v) => typeof v === 'string'))].sort();
  const dayNo = dates.filter((d) => d < today).length + 1;
  const done = count(ITEMS);
  const percent = (done / ITEMS.length) * 100;
  const todayItems = now.flatMap((b) => b.items);
  const left = todayItems.length - count(todayItems);
  const fire = streak(ticks);

  return (
    <main>
      <div className="top">
        <h1>My Syllabus</h1>
        <ThemeButton />
      </div>

      <header className="hero">
        <div className="ring" style={{ '--p': percent }}><span>{percent > 0 && percent < 10 ? percent.toFixed(1) : Math.round(percent)}%</span></div>
        <div className="stats">
          <p className="day-no">Day {dayNo}</p>
          <p>{done} of {ITEMS.length} subtopics done</p>
          <p>{fire} day{fire === 1 ? '' : 's'} streak · {left === 0 ? 'today complete' : `${left} left today`}</p>
        </div>
        <blockquote>{QUOTES[(dayNo - 1) % QUOTES.length]}</blockquote>
      </header>

      <nav>
        {TABS.map(([id, name]) => <button key={id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{name}</button>)}
      </nav>

      {tab === 'today' && (
        <>
          <h2>Today’s topics</h2>
          {now.length === 0 && <p className="empty">Syllabus complete. Time to revise.</p>}
          <div className="grid">{now.map((b) => block(b))}</div>
        </>
      )}

      {tab === 'next' && (later.length === 0
        ? <p className="empty">Nothing left to plan.</p>
        : later.map((blocks, i) => (
          <details className="day" key={i}>
            <summary><b>Day {dayNo + i + 1}</b><span>{blocks.map((b) => b.topic.en).join(' · ')}</span></summary>
            <div className="grid">{blocks.map((b) => block(b))}</div>
          </details>
        )))}

      {tab === 'pyq' && (
        <>
          <h2>Full past papers</h2>
          <div className="panel chips">{PAPERS.map((x) => <Out key={x.url} link={x} kind="pyq" />)}</div>
          <h2>Topic-wise past questions</h2>
          {PYQ_GROUPS.map(([name, pages]) => (
            <div className="panel" key={name}>
              <h3>{name}</h3>
              <div className="chips">{pages.map((x) => <Out key={x.url} link={x} kind="pyq" />)}</div>
            </div>
          ))}
          <p className="empty">No topic-wise page was found for Hindi, Maths or Reasoning. Use the full papers above for those.</p>
          <h2>Seen in past questions</h2>
          {SUBJECTS.flatMap((s) => s.topics).filter((t) => t.items.some((i) => i.pyq)).map((t) => (
            <details className="panel" key={t.id}>
              <summary>{t.en}<small>{t.items.filter((i) => i.pyq).length} subtopics</small></summary>
              {t.items.filter((i) => i.pyq).map(item)}
              <Study topic={t} />
            </details>
          ))}
        </>
      )}

      {tab === 'all' && SUBJECTS.map((s, n) => (
        <section key={s.id} className={`panel s${n}`}>
          <h2>{s.name} <small>{count(s.items)} / {s.items.length}</small></h2>
          <div className="bar"><i style={{ width: `${(count(s.items) / s.items.length) * 100}%` }} /></div>
          {s.topics.map((t) => (
            <details key={t.id}>
              <summary><span>{t.en}<small>{t.hi}</small></span><small>{count(t.items)} / {t.items.length}</small></summary>
              {t.items.map(item)}
              <Study topic={t} />
            </details>
          ))}
        </section>
      ))}

      {tab === 'history' && (done === 0
        ? <p className="empty">Nothing ticked yet. Start with today.</p>
        : [...dates].reverse().concat(Object.values(ticks).includes(true) ? [true] : []).map((d) => (
          <div key={d}>
            <h2>{d === true ? 'Earlier' : `Day ${dates.indexOf(d) + 1}`}</h2>
            <div className="grid">
              {SUBJECTS.flatMap((s) => s.blocks).map((b) => {
                const items = b.items.filter((i) => ticks[i.id] === d);
                return items.length ? block(b, { items, study: false }) : null;
              })}
            </div>
          </div>
        )))}

      <footer>Subtopics and the daily plan are suggestions, not part of the official notification. Links go to third-party pages (except government sites) whose content was not reviewed. The PYQ tag was checked for history, polity and geography only, on a small sample.</footer>
    </main>
  );
}
