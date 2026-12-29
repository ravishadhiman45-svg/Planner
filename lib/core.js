/* State, persistence, planning, streaks, XP and achievements. No DOM access. */
import { SYLLABUS as S } from './syllabus.js';

const KEY = 'examPlanner.v1';
const INTERVALS = [1, 3, 7, 15, 30]; // days after the previous step
const STATUS = { new: 'Not Started', progress: 'In Progress', done: 'Completed', revise: 'Needs Revision' };

/* ---------- dates (local time, YYYY-MM-DD) ---------- */
const pad = (n) => String(n).padStart(2, '0');
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return key(d); };
const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
const today = () => key(C.now());
const weekStart = (k) => addDays(k, -((parse(k).getDay() + 6) % 7)); // Monday
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const toTime = (m) => { m = Math.min(Math.max(m, 0), 1439); return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };

let seq = 0;
const uid = () => `${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/* ---------- state ---------- */
const defaults = () => ({
  version: 1,
  onboarded: false,
  settings: {
    name: '', examName: 'UP Police Constable 2026', examDate: '',
    dailyMinutes: 240, sessionMinutes: 50, breakMinutes: 10,
    windows: ['06:30', '16:00', '20:00'], days: [0, 1, 2, 3, 4, 5, 6],
    focus: 25, short: 5, long: 15, theme: 'light', sound: true,
  },
  topics: {},     // id -> {status, completedAt, minutes, stage, due, history[]}
  plan: {},       // date -> [session]
  logs: [],       // {id, date, hour, subjectId, topicId, minutes, source, planId}
  goals: {},      // date -> target minutes in force that day
  journal: {},    // date -> entry
  unlocked: {},   // achievement id -> date
  timer: null,
  cycles: 0,
  dismissed: {},
  edited: {},     // date -> true once the user removes something from that day
});

const storage = () => { try { return globalThis.localStorage; } catch (e) { return null; } };

/* Accepts a parsed backup; throws if it is not one of ours. */
function normalise(data) {
  if (!data || typeof data !== 'object' || data.version !== 1 || typeof data.settings !== 'object' || !Array.isArray(data.logs)) {
    throw new Error('This file is not a study tracker backup.');
  }
  const base = defaults();
  const out = Object.assign(base, data);
  out.settings = Object.assign(defaults().settings, data.settings);
  const isDate = (k) => /^\d{4}-\d{2}-\d{2}$/.test(k);
  const safeId = (v) => (typeof v === 'string' && /^[\w-]*$/.test(v) ? v : '');
  out.logs = out.logs.filter((l) => l && isDate(l.date)).map((l) => ({ ...l, id: safeId(l.id) || uid(), minutes: Math.max(0, Number(l.minutes) || 0) }));
  const plan = {};
  Object.keys(out.plan || {}).filter(isDate).forEach((d) => {
    plan[d] = (out.plan[d] || []).filter((x) => x && S.topicIndex[x.topicId]).map((x) => ({
      ...x, id: safeId(x.id) || uid(), duration: Number(x.duration) || 30,
      start: /^\d\d:\d\d$/.test(x.start) ? x.start : '09:00',
    }));
  });
  out.plan = plan;
  if (out.settings.examDate && !isDate(out.settings.examDate)) out.settings.examDate = '';
  return out;
}

export const C = {
  now: () => new Date(),
  INTERVALS, STATUS,
  date: { key, parse, addDays, diffDays, today, weekStart, toMin, toTime },
  state: defaults(),
  listeners: [],

  load() {
    const ls = storage();
    const raw = ls && ls.getItem(KEY);
    if (!raw) { C.state = defaults(); return; }
    try { C.state = normalise(JSON.parse(raw)); }
    catch (e) {
      // keep the unreadable copy instead of silently overwriting it
      ls.setItem(`${KEY}.corrupt`, raw);
      C.state = defaults();
    }
  },
  save() {
    const ls = storage();
    if (!ls) return false;
    try { ls.setItem(KEY, JSON.stringify(C.state)); return true; } catch (e) { return false; }
  },
  commit() {
    C.syncAchievements();
    const ok = C.save();
    C.listeners.forEach((f) => f(ok));
  },
  exportData: () => JSON.stringify(C.state, null, 2),
  importData(text) { C.state = normalise(JSON.parse(text)); C.commit(); },
  reset() { C.state = defaults(); const ls = storage(); if (ls) ls.removeItem(KEY); },
  KEY,

  /* ---------- topics ---------- */
  topic(id) {
    return C.state.topics[id] || { status: 'new', completedAt: null, stage: 0, due: null, history: [] };
  },
  edit(id) {
    if (!C.state.topics[id]) C.state.topics[id] = { status: 'new', completedAt: null, stage: 0, due: null, history: [] };
    return C.state.topics[id];
  },
  isCovered: (id) => ['done', 'revise'].includes(C.topic(id).status),

  setStatus(id, status, revisionDate) {
    const t = C.edit(id);
    const was = C.isCovered(id);
    t.status = status;
    if (status === 'done' || status === 'revise') {
      if (!t.completedAt) t.completedAt = today();
      if (status === 'done' && !was) {
        t.stage = 0;
        t.due = revisionDate === null ? null : revisionDate || addDays(today(), INTERVALS[0]);
      }
      if (status === 'revise' && (!t.due || t.due > today())) t.due = today();
    } else {
      t.completedAt = null; t.stage = 0; t.due = null; t.history = [];
    }
    C.replan();
    C.commit();
  },
  reschedule(id, date) { C.edit(id).due = date || null; C.commit(); },
  completeRevision(id) {
    const t = C.edit(id);
    t.history.push(today());
    t.stage += 1;
    t.status = 'done';
    t.due = t.stage < INTERVALS.length ? addDays(today(), INTERVALS[t.stage]) : null;
    C.commit();
    return t;
  },
  revisions() {
    return S.allTopics
      .filter((t) => C.topic(t.id).due)
      .map((t) => ({ topic: t, ...C.topic(t.id) }))
      .sort((a, b) => a.due.localeCompare(b.due));
  },
  dueRevisions: () => C.revisions().filter((r) => r.due <= today()),
  /* Coverage counts once, each of the five revisions once more. */
  preparation() {
    const revised = S.allTopics.reduce((n, t) => n + Math.min((C.topic(t.id).history || []).length, INTERVALS.length), 0);
    return ((C.progress().covered + revised) / (S.allTopics.length * (INTERVALS.length + 1))) * 100;
  },
  revisionCount: () => Object.values(C.state.topics).reduce((n, t) => n + (t.history || []).length, 0),

  /* ---------- progress ---------- */
  progress(list) {
    const topics = list || S.allTopics;
    const counts = { new: 0, progress: 0, done: 0, revise: 0 };
    topics.forEach((t) => { counts[C.topic(t.id).status] += 1; });
    const covered = counts.done + counts.revise;
    return { ...counts, total: topics.length, covered, pct: topics.length ? (covered / topics.length) * 100 : 0 };
  },

  /* ---------- study log ---------- */
  addLog({ subjectId, topicId, minutes, source, planId, date }) {
    minutes = Math.round(minutes);
    if (!(minutes > 0)) return null;
    const d = date || today();
    const log = { id: uid(), date: d, hour: C.now().getHours(), subjectId, topicId: topicId || '', minutes, source, planId: planId || '' };
    C.state.logs.push(log);
    if (!C.state.goals[d]) C.state.goals[d] = C.state.settings.dailyMinutes;
    if (topicId && C.topic(topicId).status === 'new') C.edit(topicId).status = 'progress';
    return log;
  },
  removeLog(id) { C.state.logs = C.state.logs.filter((l) => l.id !== id); C.commit(); },
  minutesByDate() {
    const m = {};
    C.state.logs.forEach((l) => { m[l.date] = (m[l.date] || 0) + l.minutes; });
    return m;
  },
  minutesOn: (d) => C.state.logs.reduce((n, l) => n + (l.date === d ? l.minutes : 0), 0),
  minutesFor: (field, id) => C.state.logs.reduce((n, l) => n + (l[field] === id ? l.minutes : 0), 0),
  totalMinutes: () => C.state.logs.reduce((n, l) => n + l.minutes, 0),
  goalFor: (d) => C.state.goals[d] || C.state.settings.dailyMinutes,
  plannedOn: (d) => (C.state.plan[d] || []).reduce((n, x) => n + x.duration, 0),
  isStudyDay: (d) => C.state.settings.days.includes(parse(d).getDay()),

  /* ---------- streaks ----------
   * A day counts when logged minutes reach that day's target.
   * Rest days never break a streak; today does not break it until it is over. */
  streaks() {
    const mins = C.minutesByDate();
    const met = Object.keys(mins).filter((d) => mins[d] >= C.goalFor(d)).sort();
    const metSet = new Set(met);
    let longest = 0; let run = 0; let current = 0;
    const perDay = {};
    if (met.length) {
      const end = today();
      for (let d = met[0]; d <= end; d = addDays(d, 1)) {
        if (metSet.has(d)) { run += 1; perDay[d] = run; }
        else if (C.isStudyDay(d) && d !== end) run = 0;
        longest = Math.max(longest, run);
      }
      current = run;
    }
    return { current, longest, metDays: met.length, perDay };
  },

  /* ---------- XP (derived, so undoing an action also removes its XP) ---------- */
  xp() {
    const st = C.streaks();
    const parts = {
      sessions: C.state.logs.reduce((n, l) => n + (l.minutes >= 10 ? 10 : 0) + Math.floor(l.minutes / 5), 0),
      topics: C.progress().covered * 30,
      goals: st.metDays * 50,
      streaks: Object.values(st.perDay).reduce((n, len) => n + (len > 1 ? Math.min(len, 30) * 2 : 0), 0),
      revisions: C.revisionCount() * 20,
    };
    return { ...parts, total: Object.values(parts).reduce((a, b) => a + b, 0) };
  },
  level(total) {
    const xp = total === undefined ? C.xp().total : total;
    const titles = ['Aspirant', 'Recruit', 'Trainee', 'Cadet', 'Steady Cadet', 'Contender', 'Achiever', 'Specialist', 'Expert', 'Exam Ready'];
    const floor = (n) => 150 * (n - 1) * n; // level n starts here: 0, 300, 900, 1800 …
    let n = 1;
    while (xp >= floor(n + 1)) n += 1;
    return { level: n, title: titles[Math.min(n, titles.length) - 1], into: xp - floor(n), span: floor(n + 1) - floor(n), xp };
  },

  /* ---------- achievements ---------- */
  achievements() {
    const st = C.streaks();
    const pr = C.progress();
    const hours = C.totalMinutes() / 60;
    const rev = C.revisionCount();
    const bigUnits = S.subjects.flatMap((s) => s.units).filter((u) => u.topics.length >= 3);
    const unitsDone = bigUnits.filter((u) => u.topics.every((t) => C.isCovered(t.id))).length;
    const subjectsByDay = {};
    C.state.logs.forEach((l) => { (subjectsByDay[l.date] = subjectsByDay[l.date] || new Set()).add(l.subjectId); });
    const variety = Math.max(0, ...Object.values(subjectsByDay).map((x) => x.size));
    const a = (id, icon, name, desc, value, goal) => ({ id, icon, name, desc, value: Math.min(value, goal), goal, earned: value >= goal });
    return [
      a('first-session', 'spark', 'First Study Session', 'Record your first session', C.state.logs.length, 1),
      a('first-chapter', 'book', 'First Chapter Completed', 'Finish every topic in one unit', unitsDone, 1),
      a('topics-5', 'check', '5 Topics Completed', 'Cover five topics', pr.covered, 5),
      a('topics-25', 'layers', 'Quarter Century', 'Cover 25 topics', pr.covered, 25),
      a('all-four', 'compass', 'All-Rounder', 'Study all four subjects in one day', variety, 4),
      a('early', 'sun', 'Early Start', 'Record a session before 8 am', C.state.logs.some((l) => l.hour < 8 && l.source !== 'manual') ? 1 : 0, 1),
      a('streak-3', 'flame', '3-Day Spark', 'Meet your goal 3 days running', st.longest, 3),
      a('streak-7', 'flame', '7-Day Warrior', 'Meet your goal 7 days running', st.longest, 7),
      a('streak-14', 'flame', 'Fortnight Focus', '14-day streak', st.longest, 14),
      a('streak-30', 'flame', 'Month of Discipline', '30-day streak', st.longest, 30),
      a('streak-50', 'flame', 'Fifty Strong', '50-day streak', st.longest, 50),
      a('streak-100', 'flame', 'Century Streak', '100-day streak', st.longest, 100),
      a('hours-10', 'clock', '10 Study Hours', 'Log 10 hours in total', hours, 10),
      a('hours-100', 'clock', '100 Study Hours', 'Log 100 hours in total', hours, 100),
      a('half', 'target', 'Halfway There', 'Cover half the syllabus', pr.covered, Math.ceil(pr.total / 2)),
      a('syllabus', 'trophy', 'Syllabus Completed', 'Cover every topic', pr.covered, pr.total),
      a('rev-1', 'repeat', 'First Recall', 'Complete a revision', rev, 1),
      a('rev-50', 'repeat', 'Revision Master', 'Complete 50 revisions', rev, 50),
      a('journal-7', 'pen', 'Reflective Learner', 'Write 7 journal entries', Object.keys(C.state.journal).length, 7),
    ];
  },
  syncAchievements() {
    C.fresh = C.fresh || [];
    C.achievements().forEach((a) => {
      if (a.earned && !C.state.unlocked[a.id]) { C.state.unlocked[a.id] = today(); C.fresh.push(a); }
      if (!a.earned) delete C.state.unlocked[a.id];
    });
  },

  /* ---------- planner ---------- */
  nextTopic(subject, taken) {
    const rank = { revise: 0, progress: 1, new: 2, done: 3 };
    const order = subject.topics
      .map((t, i) => ({ t, i, r: rank[C.topic(t.id).status] }))
      .sort((a, b) => a.r - b.r || (taken[a.t.id] || 0) - (taken[b.t.id] || 0) || a.i - b.i);
    // unfinished topics that are not already planned, then whatever has been planned least
    const open = order.find((x) => x.r < 3 && !taken[x.t.id]);
    if (open) return open.t;
    return order.slice().sort((a, b) => (taken[a.t.id] || 0) - (taken[b.t.id] || 0) || a.r - b.r || a.i - b.i)[0].t;
  },
  durations() {
    const { dailyMinutes, sessionMinutes } = C.state.settings;
    const n = Math.max(1, Math.round(dailyMinutes / sessionMinutes));
    const each = Math.floor(dailyMinutes / n / 5) * 5 || 5;
    const list = Array(n).fill(each);
    let rest = dailyMinutes - each * n;
    for (let i = 0; rest > 0; i = (i + 1) % n) { const add = Math.min(5, rest); list[i] += add; rest -= add; }
    return list;
  },
  startTimes(durations) {
    const { windows, breakMinutes } = C.state.settings;
    const blocks = (windows.length ? windows : ['09:00']).map(toMin).sort((a, b) => a - b);
    const per = Math.ceil(durations.length / blocks.length);
    let cursor = 0;
    return durations.map((d, i) => {
      if (i % per === 0) cursor = Math.max(blocks[i / per], cursor);
      const start = cursor;
      cursor += d + breakMinutes;
      return toTime(start);
    });
  },
  /* Fill the missing days from today up to `until` (at most 60 ahead). */
  ensurePlan(until) {
    const start = today();
    const end = until > addDays(start, 60) ? addDays(start, 60) : until;
    const taken = {};
    let rotation = Object.keys(C.state.plan).filter((d) => d < start).reduce((n, d) => n + C.state.plan[d].length, 0);
    let changed = false;
    for (let d = start; d <= end; d = addDays(d, 1)) {
      if (!C.state.plan[d]) {
        changed = true;
        if (!C.isStudyDay(d)) { C.state.plan[d] = []; continue; }
        const durations = C.durations();
        const times = C.startTimes(durations);
        C.state.plan[d] = durations.map((duration, i) => {
          const subject = S.subjects[(rotation + i) % S.subjects.length];
          const t = C.nextTopic(subject, taken);
          taken[t.id] = (taken[t.id] || 0) + 1;
          return { id: uid(), subjectId: subject.id, topicId: t.id, start: times[i], duration, status: 'planned', pinned: false };
        });
        rotation += durations.length;
      } else {
        C.state.plan[d].forEach((x) => { if (x.status !== 'moved' && x.status !== 'skipped') taken[x.topicId] = (taken[x.topicId] || 0) + 1; });
        rotation += C.state.plan[d].length;
      }
    }
    return changed;
  },
  /* Rebuild future days that the user has not touched, so finished topics drop out. */
  replan(all) {
    const now = today();
    const dates = Object.keys(C.state.plan).sort();
    const last = dates[dates.length - 1];
    dates.filter((d) => d >= now).forEach((d) => {
      const day = C.state.plan[d];
      const touched = C.state.edited[d] || day.some((x) => x.pinned || x.status !== 'planned');
      if (!touched && (all || d > now)) delete C.state.plan[d];
    });
    // days kept as they are: swap out topics that have since been covered
    const taken = {};
    Object.keys(C.state.plan).filter((d) => d >= now).sort().forEach((d) => {
      C.state.plan[d].forEach((x) => {
        if (x.status === 'planned' && !x.pinned && C.isCovered(x.topicId)) {
          x.topicId = C.nextTopic(S.subject(x.subjectId), taken).id;
        }
        taken[x.topicId] = (taken[x.topicId] || 0) + 1;
      });
    });
    if (last && last >= now) C.ensurePlan(last);
  },
  session: (date, id) => (C.state.plan[date] || []).find((x) => x.id === id),
  loggedFor: (planId) => C.state.logs.reduce((n, l) => n + (l.planId === planId ? l.minutes : 0), 0),
  finishFocus({ subjectId, topicId, minutes, date }) {
    const d = date || today();
    const slot = (C.state.plan[d] || []).find((x) => x.status === 'planned' && x.topicId === topicId);
    const log = C.addLog({ subjectId, topicId, minutes, source: 'pomodoro', planId: slot && slot.id, date: d });
    let filled = false;
    if (slot && C.loggedFor(slot.id) >= slot.duration) { slot.status = 'done'; filled = true; }
    C.commit();
    return { log, filled };
  },
  completeSession(date, id, actualMinutes) {
    const x = C.session(date, id);
    if (!x || x.status === 'done') return;
    const already = C.loggedFor(id);
    const actual = actualMinutes === undefined ? Math.max(x.duration, already) : actualMinutes;
    // a lower figure than what the timer recorded leaves the timer's record alone
    if (actual > already) C.addLog({ subjectId: x.subjectId, topicId: x.topicId, minutes: actual - already, source: 'timetable', planId: id, date: today() });
    x.status = 'done';
    C.commit();
  },
  reopenSession(date, id) {
    const x = C.session(date, id);
    if (!x) return;
    x.status = 'planned';
    C.state.logs = C.state.logs.filter((l) => !(l.planId === id && l.source === 'timetable'));
    C.commit();
  },
  saveSession(date, id, fields) {
    C.state.plan[date] = C.state.plan[date] || [];
    let x = id && C.session(date, id);
    if (!x) { x = { id: uid(), status: 'planned' }; C.state.plan[date].push(x); }
    Object.assign(x, fields, { pinned: true });
    C.state.plan[date].sort((a, b) => a.start.localeCompare(b.start));
    C.commit();
    return x;
  },
  deleteSession(date, id) {
    C.state.edited[date] = true;
    C.state.plan[date] = (C.state.plan[date] || []).filter((x) => x.id !== id);
    C.commit();
  },
  nextFreeStart(date, duration) {
    const open = (C.state.plan[date] || []).filter((x) => x.status !== 'moved');
    const end = open.reduce((m, x) => Math.max(m, toMin(x.start) + x.duration + C.state.settings.breakMinutes), 0);
    let start = end || toMin(C.state.settings.windows[0] || '09:00');
    if (date === today()) {
      const now = C.now();
      start = Math.max(start, Math.ceil((now.getHours() * 60 + now.getMinutes()) / 5) * 5);
    }
    return toTime(Math.min(start, 1439 - duration));
  },
  /* The old slot stays as "moved" so planned-vs-actual history stays honest. */
  moveSession(from, id, to, start) {
    const x = C.session(from, id);
    if (!x || x.status === 'done') return;
    C.ensurePlan(to);
    C.state.plan[to] = C.state.plan[to] || [];
    if (from !== to) C.state.edited[from] = true;
    if (from === to) { x.start = start || x.start; x.pinned = true; }
    else {
      const copy = { ...x, id: uid(), status: 'planned', pinned: true, start: start || C.nextFreeStart(to, x.duration), from };
      C.state.plan[to].push(copy);
      if (from < today()) x.status = 'moved';
      else C.state.plan[from] = C.state.plan[from].filter((y) => y.id !== id);
      C.state.logs.forEach((l) => { if (l.planId === id) l.planId = copy.id; });
    }
    C.state.plan[to].sort((a, b) => a.start.localeCompare(b.start));
    C.commit();
  },
  missed() {
    const now = today();
    return Object.keys(C.state.plan).filter((d) => d < now && d >= addDays(now, -14)).sort()
      .flatMap((d) => C.state.plan[d].filter((x) => x.status === 'planned').map((x) => ({ date: d, ...x })));
  },
  /* Spread missed sessions over coming study days, at most one extra per day. */
  spreadMissed() {
    let d = today();
    C.missed().forEach((m) => {
      while (!C.isStudyDay(d)) d = addDays(d, 1);
      C.moveSession(m.date, m.id, d);
      d = addDays(d, 1);
    });
  },
  skipMissed() {
    C.missed().forEach((m) => { C.session(m.date, m.id).status = 'skipped'; });
    C.commit();
  },

  /* Topics per study day needed, keeping the last 20% of the runway for revision. */
  pace() {
    const { examDate } = C.state.settings;
    if (!examDate) return null;
    const days = diffDays(today(), examDate);
    if (days <= 0) return null;
    const runway = Math.max(1, Math.floor(days * 0.8));
    let study = 0;
    for (let i = 0; i < Math.min(runway, 1500); i += 1) if (C.isStudyDay(addDays(today(), i))) study += 1;
    const left = S.allTopics.length - C.progress().covered;
    return { left, studyDays: study, perDay: left / Math.max(1, study), finishBy: addDays(today(), runway) };
  },
};

