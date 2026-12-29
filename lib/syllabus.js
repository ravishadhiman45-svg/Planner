/* Syllabus transcribed from Appendix-1 (pages 27–28) of
 * UPPRPB_Constable_Notification_2026.pdf. Topic names are as printed.
 * English glosses on Hindi topics are translations added for convenience.
 * Do not reorder topics: saved progress is keyed by position.
 */
// "name|gloss|note"
const unit = (name, topics, extra) => Object.assign({ name, raw: topics }, extra || {});

const subjects = [
  {
    id: 'gk', name: 'General Knowledge', hi: 'सामान्य ज्ञान', short: 'GK', page: 27,
    grouping: 'app',
    units: [
      unit('Science, Discovery & Technology', [
        'सामान्य विज्ञान|General Science',
        'अनुसंधान एवं खोज|Research and discoveries',
        'साइबर क्राइम|Cyber crime',
        'सोशल मीडिया कम्युनिकेशन|Social media communication',
      ]),
      unit('History, Constitution & Rights', [
        'भारत का इतिहास|History of India',
        'भारतीय संविधान|Indian Constitution',
        'मानवाधिकार|Human rights',
      ]),
      unit('Economy & Society', [
        'भारतीय अर्थव्यवस्था एवं संस्कृति|Indian economy and culture',
        'भारतीय कृषि|Indian agriculture',
        'वाणिज्य एवं व्यापार|Commerce and trade',
        'जनसंख्या|Population',
        'विमुद्रीकरण और उसका प्रभाव|Demonetisation and its impact',
        'वस्तु एवं सेवाकर|Goods and Services Tax (GST)',
      ]),
      unit('Geography & Environment', [
        'भारत का भूगोल|Geography of India',
        'विश्व भूगोल|World geography',
        'प्राकृतिक संसाधन|Natural resources',
        'पर्यावरण एवं नगरीकरण|Environment and urbanisation',
      ]),
      unit('Uttar Pradesh', [
        'उ०प्र० की शिक्षा संस्कृति और सामाजिक प्रथाओं के सम्बन्ध में विशिष्ट जानकारी|UP: education, culture and social customs|Printed as "शिक्षा संस्कृति" with no comma; kept as one topic.',
        'उ०प्र० में राजस्व, पुलिस व सामान्य प्रशासनिक व्यवस्था|UP: revenue, police and general administration',
      ]),
      unit('Security & World Affairs', [
        'आंतरिक सुरक्षा तथा आतंकवाद|Internal security and terrorism',
        'भारत और उसके पड़ोसी देशों के बीच सम्बन्ध|India and its neighbours',
        'राष्ट्रीय तथा अन्तर्राष्ट्रीय महत्व के समसामयिक विषय|National and international current affairs',
        'राष्ट्रीय तथा अन्तर्राष्ट्रीय संगठन|National and international organisations',
      ]),
      unit('Static GK', [
        'पुरस्कार और सम्मान|Awards and honours',
        'देश / राजधानी / मुद्रायें|Countries, capitals and currencies',
        'महत्वपूर्ण दिवस|Important days',
        'पुस्तक और उनके लेखक|Books and authors',
      ]),
    ],
  },
  {
    id: 'hi', name: 'General Hindi', hi: 'सामान्य हिन्दी', short: 'Hindi', page: 27,
    grouping: 'pdf',
    units: [
      unit('1 · हिन्दी और अन्य भारतीय भाषायें', ['हिन्दी और अन्य भारतीय भाषायें|Hindi and other Indian languages']),
      unit('2 · हिन्दी व्याकरण का मौलिक ज्ञान', [
        'हिन्दी वर्णमाला|Hindi alphabet',
        'तद्भव – तत्सम|Tadbhav and tatsam words',
        'पर्यायवाची|Synonyms',
        'विलोम|Antonyms',
        'अनेकार्थक|Words with several meanings',
        'वाक्यांशों के स्थान पर एक शब्द|One word for a phrase',
        'समरूपी भिन्नार्थक शब्द|Similar-sounding words',
        'अशुद्ध वाक्यों को शुद्ध करना|Sentence correction',
        'लिंग|Gender',
        'वचन|Number',
        'कारक|Case',
        'सर्वनाम|Pronoun',
        'विशेषण|Adjective',
        'क्रिया|Verb',
        'काल|Tense',
        'वाच्य|Voice',
        'अव्यय|Indeclinables',
        'उपसर्ग|Prefixes',
        'प्रत्यय|Suffixes',
        'सन्धि|Sandhi',
        'समास|Samas (compounds)',
        'विराम – चिन्ह|Punctuation',
        'मुहावरे एवं लोकोक्तियां|Idioms and proverbs',
        'रस|Ras',
        'छन्द|Chhand (metre)',
        'अलंकार|Alankar (figures of speech)|The list ends with "आदि" (etc.), so the grammar list is open-ended.',
      ]),
      unit('3 · अपठित बोध', ['अपठित बोध|Unseen passage comprehension']),
      unit('4 · प्रसिद्ध कवि, लेखक एवं रचनायें', ['प्रसिद्ध कवि, लेखक एवं उनकी प्रसिद्ध रचनायें|Famous poets, writers and works']),
      unit('5 · हिन्दी भाषा में पुरस्कार', ['हिन्दी भाषा में पुरस्कार|Awards in Hindi']),
      unit('6 · विविध', ['विविध|Miscellaneous|No contents are specified in the notification.']),
    ],
  },
  {
    id: 'num', name: 'Numerical & Mental Ability', hi: 'संख्यात्मक एवं मानसिक योग्यता', short: 'Numerical', page: 27,
    grouping: 'app',
    units: [
      unit('Numerical Ability', [
        'Number System|संख्या पद्धति',
        'Simplification|सरलीकरण',
        'Decimals and Fraction|दशमलव और भिन्न',
        'Highest Common Factor and Lowest Common Multiple|महत्तम समापवर्तक और लघुत्तम समापवर्तक',
        'Ratio and Proportion|अनुपात और समानुपात',
        'Percentage|प्रतिशतता',
        'Profit and Loss|लाभ और हानि',
        'Discount|छूट',
        'Simple Interest|साधारण ब्याज',
        'Compound Interest|चक्रवृद्धि ब्याज',
        'Partnership|भागीदारी',
        'Average|औसत',
        'Time and Work|समय और कार्य',
        'Time and Distance|समय और दूरी',
        'Use of Tables and Graphs|सारणी और ग्राफ का प्रयोग',
        'Mensuration|मेन्सुरेशन',
        'Arithmetical computations and other analytical functions|अंकगणितीय संगणना व अन्य विश्लेषणात्मक कार्य',
        'Miscellaneous|विविध|No contents are specified in the notification.',
      ]),
      unit('Mental Ability', [
        'Logical Diagrams|तार्किक आरेख',
        'Symbol-Relationship Interpretation|संकेत–सम्बन्ध विश्लेषण',
        'Perception Test|प्रत्यक्ष ज्ञान बोध',
        'Word Formation Test|शब्द रचना परीक्षण',
        'Letter and Number Series|अक्षर और संख्या श्रृंखला',
        'Word and Alphabet Analogy|शब्द और वर्णमाला में आंशिक समरूपता',
        'Common Sense Test|व्यावहारिक ज्ञान परीक्षण',
        'Direction Sense Test|दिशा ज्ञान परीक्षण|Also listed under Mental Aptitude & Reasoning.',
        'Logical Interpretation of Data|आंकड़ों का तार्किक विश्लेषण',
        'Forcefulness of Argument|प्रभावी तर्क',
        'Determining Implied Meanings|अंतर्निहित भावों का विनिश्चय',
      ]),
    ],
  },
  {
    id: 'mr', name: 'Mental Aptitude, IQ & Reasoning', hi: 'मानसिक अभिरूचि, बुद्धिलब्धि एवं तार्किक क्षमता', short: 'Reasoning', page: 28,
    grouping: 'app',
    units: [
      unit('Reasoning Tests', [
        'Relationship and Analogy Test|सम्बन्ध व आंशिक समानता परीक्षण',
        'Spotting out the Dissimilar|असमान को चिन्हित करना',
        'Series Completion Test|श्रृंखला पूरी करने का परीक्षण',
        'Coding and Decoding Test|संकेत लिपि और सांकेतिक लिपि को समझना',
        'Direction Sense Test|दिशा ज्ञान परीक्षण|Also listed under Numerical & Mental Ability.',
        'Blood Relation|रक्त सम्बन्ध',
        'Problems based on Alphabet|वर्णमाला पर आधारित प्रश्न',
        'Time Sequence Test|समय–क्रम परीक्षण',
        'Venn Diagram and Chart Type Test|वेन आरेख और चार्ट सदृश परीक्षण',
        'Mathematical Ability Test|गणितीय योग्यता परीक्षण',
        'Arranging in Order|क्रम में व्यवस्थित करना',
      ]),
      unit('Aptitude & IQ', [
        'Analogies|समरूपता',
        'Similarities|समानता',
        'Differences|भिन्नता',
        'Space Visualization|खाली स्थान भरना|English says "Space visualization" but the Hindi beside it means "fill in the blanks". Check which is meant.',
        'Problem Solving|समस्या को सुलझाना',
        'Analysis Judgement|विश्लेषण निर्णय',
        'Decision-making|निर्णायक क्षमता',
        'Visual Memory|दृश्य स्मृति',
        'Discrimination|विभेदन क्षमता',
        'Observation|पर्यवेक्षण',
        'Relationship|सम्बन्ध',
        'Concepts|अवधारणा',
        'Arithmetical Reasoning|अंकगणितीय तर्क',
        'Verbal and Figure Classification|शब्द और आकृति वर्गीकरण',
        'Arithmetical Number Series|अंकगणितीय संख्या श्रृंखला',
        'Abilities to deal with abstract ideas and symbols and their relationships|अमूर्त विचारों व प्रतीकों तथा उनके सम्बन्धों से सामंजस्य की क्षमता',
      ]),
    ],
  },
];

const topicIndex = {};
const allTopics = [];
subjects.forEach((s) => {
  s.topics = [];
  s.units.forEach((u, ui) => {
    u.id = `${s.id}-${ui + 1}`;
    u.topics = u.raw.map((line, ti) => {
      const [name, alt, note] = line.split('|');
      const t = { id: `${u.id}-${ti + 1}`, name, alt: alt || '', note: note || '', subjectId: s.id, unitId: u.id };
      topicIndex[t.id] = t;
      s.topics.push(t);
      allTopics.push(t);
      return t;
    });
    delete u.raw;
  });
});

export const SYLLABUS = {
  subjects,
  topicIndex,
  allTopics,
  subject: (id) => subjects.find((s) => s.id === id),
  exam: {
    name: 'UP Police Constable Direct Recruitment 2026',
    questions: 150,
    marks: 300,
    minutes: 120,
    applyBy: '2027-01-10',
    qualifying: 'General 30% · EWS 25% · OBC 25% · SC/ST 20%',
  },
  /* Things the notification leaves open. Shown in the app rather than guessed. */
  unclear: [
    'The exam date is not announced. The notification says it will be published on uppbpb.gov.in.',
    'The 150 questions / 300 marks are a combined total. No per-subject split is given.',
    'Negative marking is not mentioned either way.',
    'Only General Hindi has numbered units. Unit headings in the other three subjects were added by this app to group topics.',
    'General Hindi grammar ends with "etc.", and "Miscellaneous" entries have no listed contents.',
    '"Space Visualization" is paired with a Hindi phrase meaning "fill in the blanks".',
    '"Direction Sense Test" appears under two subjects. Both copies are tracked separately.',
  ],
};
