import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS, SUBJECTS, plan } from '../lib/plan.js';
import { SUBTOPICS } from '../lib/subtopics.js';
import { SYLLABUS } from '../lib/syllabus.js';

test('every syllabus topic has its own breakdown', () => {
  assert.deepEqual(Object.keys(SUBTOPICS).sort(), SYLLABUS.allTopics.map((t) => t.id).sort());
});

test('the daily plan covers every subtopic exactly once', () => {
  const { now, later } = plan({}, '2026-12-29');
  const ids = [now, ...later].flat().flatMap((b) => b.items.map((i) => i.id));
  assert.equal(ids.length, ITEMS.length);
  assert.equal(new Set(ids).size, ITEMS.length);
  assert.equal(now.length, 4);
  console.log('days', later.length + 1, 'subtopics', ITEMS.length, SUBJECTS.map((s) => s.blocks.length).join('/'));
});

test('an unfinished day carries over to the next', () => {
  const first = plan({}, '2026-12-29').now[0];
  const ticks = { [first.items[0].id]: '2026-12-29' };
  assert.equal(plan(ticks, '2026-12-30').now[0].id, first.id);
});

test('every topic has a prompt and at least one specific or search link', async () => {
  const { links, prompt } = await import('../lib/links.js');
  for (const s of SUBJECTS) for (const t of s.topics) {
    const l = links(t);
    assert.ok([...l.read, ...l.search].length >= 2, t.id);
    assert.ok(prompt(t, s.name).includes(t.items[0].text), t.id);
  }
  const specific = SUBJECTS.flatMap((s) => s.topics).filter((t) => links(t).read.length);
  console.log('topics with a specific page', specific.length);
});
