/* Specific study and past-question links. Pages were checked to exist on 29 Dec 2026;
 * their content is third-party and was not reviewed. */
const wiki = (lang, title) => [`Wikipedia${lang === 'hi' ? ' (Hindi)' : ''}: ${title}`, `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`];
const en = (t) => wiki('en', t);
const hi = (t) => wiki('hi', t);
const bix = (section, slug) => [`IndiaBix practice: ${slug.replace(/-/g, ' ')}`, `https://www.indiabix.com/${section}/${slug}/`];
const apt = (s) => bix('aptitude', s);
const vr = (s) => bix('verbal-reasoning', s);
const nvr = (s) => bix('non-verbal-reasoning', s);
const lr = (s) => bix('logical-reasoning', s);
const va = (s) => bix('verbal-ability', s);
const di = (s) => bix('data-interpretation', s);

const PAGES = {
  'gk-1-1': [en('Science')], 'gk-1-2': [en('Timeline of historic inventions'), en('Scientific research')],
  'gk-1-3': [en('Cybercrime'), ['Cyber crime portal', 'https://cybercrime.gov.in']], 'gk-1-4': [en('Social media')],
  'gk-2-1': [en('History of India'), en('Medieval India'), en('Indian independence movement')],
  'gk-2-2': [en('Constitution of India'), ['India Code (Acts)', 'https://www.indiacode.nic.in']],
  'gk-2-3': [en('Human rights in India'), ['NHRC', 'https://nhrc.nic.in']],
  'gk-3-1': [en('Economy of India'), en('Culture of India')], 'gk-3-2': [en('Agriculture in India')], 'gk-3-3': [en('Foreign trade of India')],
  'gk-3-4': [en('Demographics of India'), ['Census of India', 'https://censusindia.gov.in']],
  'gk-3-5': [en('2016 Indian banknote demonetisation')],
  'gk-3-6': [en('Goods and Services Tax (India)'), ['GST Council', 'https://gstcouncil.gov.in']],
  'gk-4-1': [en('Geography of India')], 'gk-4-2': [en('Geography')], 'gk-4-3': [en('Natural resource')], 'gk-4-4': [en('Environmental issues in India')],
  'gk-5-1': [en('Uttar Pradesh'), en('Culture of Uttar Pradesh')], 'gk-5-2': [en('Government of Uttar Pradesh'), en('Uttar Pradesh Police')],
  'gk-6-1': [en('Terrorism in India')], 'gk-6-2': [en('Foreign relations of India')],
  'gk-6-3': [['PIB news', 'https://www.pib.gov.in']], 'gk-6-4': [en('International organization')],
  'gk-7-1': [en('Orders, decorations, and medals of India')], 'gk-7-2': [en('List of national capitals'), en('List of circulating currencies')],
  'gk-7-3': [en('Lists of holidays')], 'gk-7-4': [en('Indian literature')],

  'hi-1-1': [hi('भारत की भाषाएँ')], 'hi-2-1': [hi('देवनागरी'), hi('वर्तनी')], 'hi-2-2': [hi('तत्सम'), hi('तद्भव')],
  'hi-2-3': [hi('पर्यायवाची'), va('synonyms')], 'hi-2-4': [hi('विलोम')], 'hi-2-8': [hi('वाक्य और वाक्य के भेद')],
  'hi-2-9': [hi('लिंग (व्याकरण)')], 'hi-2-10': [hi('वचन (व्याकरण)')], 'hi-2-11': [hi('कारक')], 'hi-2-12': [hi('सर्वनाम')],
  'hi-2-13': [hi('विशेषण')], 'hi-2-14': [hi('क्रिया (व्याकरण)')], 'hi-2-15': [hi('काल (व्याकरण)')], 'hi-2-16': [hi('वाच्य')],
  'hi-2-17': [hi('अव्यय')], 'hi-2-18': [hi('उपसर्ग')], 'hi-2-19': [hi('प्रत्यय')], 'hi-2-20': [hi('संधि (व्याकरण)')], 'hi-2-21': [hi('समास')],
  'hi-2-22': [hi('विराम (चिन्ह)')], 'hi-2-23': [hi('मुहावरा'), hi('लोकोक्ति')], 'hi-2-24': [hi('रस (काव्य शास्त्र)')], 'hi-2-25': [hi('छंद')],
  'hi-2-26': [hi('अलंकार (साहित्य)')], 'hi-4-1': [hi('हिंदी साहित्य')], 'hi-5-1': [hi('ज्ञानपीठ पुरस्कार')], 'hi-6-1': [hi('हिन्दी व्याकरण')],

  'num-1-1': [apt('numbers')], 'num-1-2': [apt('simplification'), apt('surds-and-indices')], 'num-1-3': [apt('decimal-fraction')],
  'num-1-4': [apt('problems-on-hcf-and-lcm')], 'num-1-5': [apt('ratio-and-proportion'), apt('problems-on-ages')], 'num-1-6': [apt('percentage')],
  'num-1-7': [apt('profit-and-loss')], 'num-1-8': [apt('true-discount')], 'num-1-9': [apt('simple-interest')], 'num-1-10': [apt('compound-interest')],
  'num-1-11': [apt('partnership')], 'num-1-12': [apt('average')], 'num-1-13': [apt('time-and-work'), apt('pipes-and-cistern')],
  'num-1-14': [apt('time-and-distance'), apt('problems-on-trains'), apt('boats-and-streams')],
  'num-1-15': [di('table-charts'), di('bar-charts'), di('pie-charts'), di('line-charts')], 'num-1-16': [apt('area'), apt('volume-and-surface-area')],
  'num-1-17': [apt('chain-rule')],
  'num-2-1': [vr('venn-diagrams')], 'num-2-2': [lr('letter-and-symbol-series')], 'num-2-3': [nvr('figure-matrix')], 'num-2-4': [va('ordering-of-words')],
  'num-2-5': [lr('number-series'), vr('series-completion')], 'num-2-6': [vr('analogy')], 'num-2-8': [vr('direction-sense-test')],
  'num-2-9': [vr('data-sufficiency')], 'num-2-10': [lr('statement-and-argument')], 'num-2-11': [lr('statement-and-assumption'), lr('statement-and-conclusion')],

  'mr-1-1': [vr('analogy')], 'mr-1-2': [vr('classification')], 'mr-1-3': [vr('series-completion'), nvr('series')], 'mr-1-4': [lr('artificial-language')],
  'mr-1-5': [vr('direction-sense-test')], 'mr-1-6': [vr('blood-relation-test')], 'mr-1-7': [vr('logical-sequence-of-words')],
  'mr-1-8': [apt('calendar'), apt('clock')], 'mr-1-9': [vr('venn-diagrams')], 'mr-1-10': [vr('arithmetic-reasoning')], 'mr-1-11': [vr('seating-arrangement')],
  'mr-2-1': [lr('analogies')], 'mr-2-2': [nvr('grouping-of-images')], 'mr-2-3': [lr('verbal-classification')],
  'mr-2-4': [nvr('mirror-images'), nvr('water-images'), nvr('paper-folding'), nvr('embedded-images')], 'mr-2-5': [lr('logical-problems'), lr('logical-games')],
  'mr-2-6': [lr('statement-and-conclusion')], 'mr-2-7': [lr('course-of-action'), lr('making-judgments')], 'mr-2-9': [nvr('image-analysis')],
  'mr-2-10': [nvr('pattern-completion')], 'mr-2-11': [vr('blood-relation-test')], 'mr-2-12': [lr('matching-definitions')],
  'mr-2-13': [vr('arithmetic-reasoning')], 'mr-2-14': [vr('classification'), nvr('classification')], 'mr-2-15': [lr('number-series')], 'mr-2-16': [nvr('rule-detection')],
};

/* ---------- past questions (pyqkosh.com, a community site) ---------- */
const PYQ_BASE = 'https://www.pyqkosh.com/exam/up-police-constable/subject/';
const page = (name, path) => ({ name, url: PYQ_BASE + path });
const P = {
  ancient: page('Ancient History', 'ancient-history'), medieval: page('Medieval History', 'medieval-history'), modern: page('Modern History', 'modern-history'),
  world: page('World History', 'world-history'), polity: page('Indian Polity', 'indian-polity'), geography: page('Geography', 'geography'),
  physics: page('Physics', 'physics'), chemistry: page('Chemistry', 'chemistry'), biology: page('Biology', 'biology'),
  economy: page('Economy', 'economy'), industry: page('Industrial Sector', 'economy/topic/industrial-sector'), tax: page('Tax Structure in India', 'economy/topic/tax-structure-in-india'),
  environment: page('Environment', 'environment'), current: page('Current Affairs', 'current-affairs'), static: page('Static GK', 'static-gk'),
  books: page('Books and Authors', 'static-gk/topic/books-and-authors'), capitals: page('Countries, Capitals and Currencies', 'static-gk/topic/country-capital-and-currency'),
  schemes: page('Government Schemes', 'static-gk/topic/government-schemes'), days: page('Important Days and Events', 'static-gk/topic/important-days-and-events'),
  forces: page('Indian Armed Forces', 'static-gk/topic/indian-armed-forces-of-india'), intl: page('International Organisations', 'static-gk/topic/international-organizations'),
  awards: page('National Awards', 'static-gk/topic/national-awards-of-india'), natorg: page('National Organisations', 'static-gk/topic/national-organizations-of-india'),
  neighbours: page('Neighbouring Countries', 'static-gk/topic/neighboring-countries-of-india'), states: page('States of India', 'static-gk/topic/states-of-india'),
};

export const PYQ_GROUPS = [
  ['History', [P.ancient, P.medieval, P.modern, P.world]],
  ['Polity and Economy', [P.polity, P.economy, P.tax, P.industry, P.schemes]],
  ['Geography and Environment', [P.geography, P.states, P.environment]],
  ['Science', [P.physics, P.chemistry, P.biology]],
  ['Static GK and Current Affairs', [P.current, P.static, P.awards, P.books, P.capitals, P.days, P.intl, P.natorg, P.neighbours, P.forces]],
];

export const PAPERS = [
  { name: 'Testbook: previous year papers', url: 'https://testbook.com/up-police-constable/previous-year-papers' },
  { name: 'Adda247: previous year papers', url: 'https://www.adda247.com/exams/up/up-police-constable-previous-year-question-papers/' },
];

const TOPIC_PYQ = {
  'gk-1-1': [P.physics, P.chemistry, P.biology], 'gk-2-1': [P.ancient, P.medieval, P.modern], 'gk-2-2': [P.polity], 'gk-2-3': [P.polity],
  'gk-3-1': [P.economy, P.schemes], 'gk-3-2': [P.economy], 'gk-3-3': [P.industry], 'gk-3-4': [P.geography], 'gk-3-5': [P.economy], 'gk-3-6': [P.tax],
  'gk-4-1': [P.geography, P.states], 'gk-4-2': [P.geography], 'gk-4-3': [P.geography], 'gk-4-4': [P.environment],
  'gk-5-1': [P.states], 'gk-5-2': [P.static], 'gk-6-1': [P.forces], 'gk-6-2': [P.neighbours], 'gk-6-3': [P.current], 'gk-6-4': [P.intl, P.natorg],
  'gk-7-1': [P.awards], 'gk-7-2': [P.capitals], 'gk-7-3': [P.days], 'gk-7-4': [P.books],
};

export function links(topic) {
  const q = encodeURIComponent(`UP Police Constable ${topic.en} ${topic.hi}`.trim());
  return {
    read: (PAGES[topic.id] || []).map(([name, url]) => ({ name, url })),
    pyq: TOPIC_PYQ[topic.id] || [],
    search: [
      { name: 'Search videos', url: `https://www.youtube.com/results?search_query=${q}` },
      { name: 'Search notes', url: `https://www.google.com/search?q=${q}+notes` },
    ],
  };
}

/* A ready-to-paste prompt for ChatGPT or any other AI tutor. */
export function prompt(topic, subject) {
  const language = topic.id.startsWith('hi-')
    ? 'Teach in simple Hindi, with English help where useful.'
    : 'Teach in simple Hinglish, and give the key terms in both Hindi and English.';
  return `You are my tutor for the UP Police Constable Direct Recruitment 2026 written exam (150 objective questions, 300 marks, 2 hours; Class 12 level).

Subject: ${subject}
Topic: ${topic.en}${topic.hi ? ` (${topic.hi})` : ''}
Subtopics to cover:
${topic.items.map((i, n) => `${n + 1}. ${i.text}`).join('\n')}

${language} I am starting from the basics.

Please:
1. Explain one subtopic at a time with easy examples, then wait for me to say "next".
2. After each subtopic, give a short revision summary and any memory tricks.
3. Point out what exams of this kind usually ask, and common mistakes.
4. At the end, give me 15 practice MCQs with 4 options each, one by one, and check my answers.

Be accurate. Label your questions as practice questions; do not claim a question is from a past paper unless you are certain. If you are unsure of a fact or it may have changed recently, say so.`;
}
