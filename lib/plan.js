import { SYLLABUS as S } from './syllabus.js';
import { SUBTOPICS } from './subtopics.js';

// suggested study order for GK; other subjects follow the syllabus
const GK_FIRST = ['gk-2-1', 'gk-2-2', 'gk-1-1', 'gk-4-1', 'gk-5-1'];

// English title first; the Hindi name from the syllabus is kept underneath
const title = (t) => (t.subjectId === 'gk' || t.subjectId === 'hi' ? { en: t.alt, hi: t.name } : { en: t.name, hi: t.alt });

export const SUBJECTS = S.subjects.map((s) => {
  const order = s.id === 'gk'
    ? [...GK_FIRST.map((id) => S.topicIndex[id]), ...s.topics.filter((t) => !GK_FIRST.includes(t.id))]
    : s.topics;
  const topics = order.map((t) => {
    let n = 0;
    const days = (SUBTOPICS[t.id] || [title(t).en]).map((line, day) => line.split(';').map((raw) => {
      const text = raw.trim();
      return { id: `${t.id}:${n++}`, text: text.replace(/\*$/, ''), pyq: text.endsWith('*'), day };
    }));
    return { id: t.id, ...title(t), days, items: days.flat() };
  });
  // one "block" = one day's share of one topic
  const blocks = topics.flatMap((t) => t.days.map((items, i) => ({ id: `${t.id}/${i}`, subject: s.name, topic: t, part: i + 1, items })));
  return { id: s.id, name: s.name, topics, blocks, items: topics.flatMap((t) => t.items) };
});

export const ITEMS = SUBJECTS.flatMap((s) => s.items);

/* ticks: { itemId: 'YYYY-MM-DD' }. Today = one block per subject; later days follow on. */
export function plan(ticks, today) {
  const open = (b) => b.items.some((i) => !ticks[i.id]);
  const now = SUBJECTS.flatMap((s) => {
    const worked = s.blocks.filter((b) => b.items.some((i) => ticks[i.id] === today));
    return worked.length ? worked : s.blocks.filter(open).slice(0, 1);
  });
  const left = SUBJECTS.map((s) => s.blocks.filter((b) => open(b) && !now.includes(b)));
  const later = Array.from({ length: Math.max(...left.map((l) => l.length)) }, (_, i) => left.map((l) => l[i]).filter(Boolean));
  return { now, later };
}
