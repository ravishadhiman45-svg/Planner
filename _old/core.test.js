import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { C } from '../lib/core.js';
import { SYLLABUS as S } from '../lib/syllabus.js';

let now;
const at = (day) => { now = new Date(`${day}T10:00:00`); };
C.now = () => now;
beforeEach(() => { at('2026-12-29'); C.reset(); C.fresh = []; C.state.onboarded = true; });

const study = (minutes, subjectId = 'gk') => { C.addLog({ subjectId, topicId: `${subjectId}-1-1`, minutes, source: 'timetable' }); C.commit(); };

test('syllabus ids are unique and every subject has topics', () => {
  assert.equal(new Set(S.allTopics.map((t) => t.id)).size, S.allTopics.length);
  assert.deepEqual(S.subjects.map((s) => s.topics.length), [27, 31, 29, 27]);
});

test('each study day covers all four subjects and matches the target', () => {
  C.ensurePlan('2027-01-11');
  for (const [d, list] of Object.entries(C.state.plan)) {
    assert.equal(new Set(list.map((x) => x.subjectId)).size, 4, d);
    assert.equal(list.reduce((n, x) => n + x.duration, 0), 240, d);
  }
});

test('the plan reaches every topic and does not repeat one before then', () => {
  C.ensurePlan(C.date.addDays('2026-12-29', 40));
  const ids = Object.keys(C.state.plan).sort().flatMap((d) => C.state.plan[d].map((x) => x.topicId));
  assert.equal(new Set(ids.slice(0, 100)).size, 100);
  assert.equal(new Set(ids).size, S.allTopics.length);
});

test('rest days are empty and do not break a streak', () => {
  C.state.settings.days = [1, 2, 3, 4, 5, 6]; // Sunday off
  at('2027-01-02'); study(240);
  at('2027-01-04'); study(240);
  assert.equal(C.streaks().current, 2);
  C.ensurePlan('2027-01-10');
  assert.equal(C.state.plan['2027-01-10'].length, 0);
});

test('streak survives an unfinished today, breaks after a missed day', () => {
  study(240);
  at('2026-12-30'); study(240);
  at('2026-12-31'); assert.equal(C.streaks().current, 2);
  at('2027-01-01'); assert.equal(C.streaks().current, 0);
  assert.equal(C.streaks().longest, 2);
});

test('completing a topic schedules revisions at 1, 3, 7, 15, 30 days', () => {
  C.setStatus('gk-1-1', 'done');
  assert.equal(C.topic('gk-1-1').due, '2026-12-30');
  const gaps = [];
  for (let i = 0; i < 5; i += 1) {
    const due = C.topic('gk-1-1').due;
    at(due);
    const t = C.completeRevision('gk-1-1');
    if (t.due) gaps.push(C.date.diffDays(due, t.due));
  }
  assert.deepEqual(gaps, [3, 7, 15, 30]);
  assert.equal(C.topic('gk-1-1').due, null);
});

test('progress, XP and badges update and can be undone', () => {
  C.setStatus('gk-1-1', 'done');
  assert.equal(C.progress().covered, 1);
  assert.equal(C.xp().topics, 30);
  C.setStatus('gk-1-1', 'new');
  assert.equal(C.progress().covered, 0);
  assert.equal(C.xp().total, 0);
  study(30);
  assert.ok(C.state.unlocked['first-session']);
});

test('finishing and reopening a session records and removes its time', () => {
  C.ensurePlan('2026-12-29');
  const x = C.state.plan['2026-12-29'][0];
  C.completeSession('2026-12-29', x.id);
  assert.equal(C.minutesOn('2026-12-29'), x.duration);
  C.reopenSession('2026-12-29', x.id);
  assert.equal(C.minutesOn('2026-12-29'), 0);
});

test('a focus block fills the matching slot without double counting', () => {
  C.ensurePlan('2026-12-29');
  const x = C.state.plan['2026-12-29'][0];
  C.finishFocus({ subjectId: x.subjectId, topicId: x.topicId, minutes: 25 });
  assert.equal(x.status, 'planned');
  C.completeSession('2026-12-29', x.id);
  assert.equal(C.minutesOn('2026-12-29'), x.duration);
});

test('missed sessions move forward and history stays', () => {
  C.ensurePlan('2026-12-29');
  const before = C.plannedOn('2026-12-29');
  at('2026-12-30');
  C.ensurePlan('2027-01-05');
  assert.equal(C.missed().length, 5);
  C.spreadMissed();
  assert.equal(C.missed().length, 0);
  assert.equal(C.plannedOn('2026-12-29'), before);
});

test('backups round-trip and unrelated files are rejected', () => {
  study(50);
  const text = C.exportData();
  C.reset();
  C.importData(text);
  assert.equal(C.totalMinutes(), 50);
  assert.throws(() => C.importData('{"hello":1}'));
  assert.equal(C.totalMinutes(), 50);
});

test('removed sessions stay removed after the plan is rebuilt', () => {
  C.ensurePlan('2027-01-03');
  const day = '2027-01-01';
  C.deleteSession(day, C.state.plan[day][0].id);
  C.setStatus('gk-1-1', 'done');
  C.replan(true);
  assert.equal(C.state.plan[day].length, 4);
});

test('preparation rises with revisions, not only coverage', () => {
  C.setStatus('gk-1-1', 'done');
  const before = C.preparation();
  C.completeRevision('gk-1-1');
  assert.ok(C.preparation() > before);
});
