/**
 * Turns the chapter master in `src/content/subjects.ts` into a readable
 * syllabus document.
 *
 * The chapter list, the per-chapter weightage and the NCERT links all come
 * from the app, so the document can never drift from what the planner
 * actually uses. Everything that CBSE publishes and the app does not model —
 * official unit marks, internal assessment splits, question paper design —
 * lives in this file, with its source named.
 *
 *   npm run syllabus:md
 *
 * Where the planner's chapter weightages do not add up to the official unit
 * marks, the script says so in the output rather than hiding it. Those gaps
 * are real and worth seeing.
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SUBJECTS, type ChapterSeed } from '../src/content/subjects';

const here = dirname(fileURLToPath(import.meta.url));
const outFile = join(here, '..', 'docs', 'SYLLABUS.md');

/** Session this document describes. Papers fall in Feb and Mar 2026. */
const SESSION = '2025-26';

type OfficialUnit = {
  name: string;
  marks: number;
  /** Which `unit` labels in subjects.ts roll up into this official unit. */
  covers: string[];
  note?: string;
};

type Paper = {
  code: string;
  theory: number;
  internal: { label: string; marks: number }[];
  /** Question paper design, where CBSE publishes one. */
  design?: { label: string; value: string }[];
  units: OfficialUnit[];
  notes?: string[];
};

/**
 * Official course structures, session 2025-26.
 * Maths and Science are taken from the CBSE Academic curriculum PDFs; the
 * other three from the published course structure for the same session.
 */
const PAPERS: Record<string, Paper> = {
  maths: {
    code: '041 Standard / 241 Basic',
    theory: 80,
    internal: [
      { label: 'Pen-paper test and multiple assessment', marks: 10 },
      { label: 'Portfolio', marks: 5 },
      { label: 'Lab practical, project work and viva', marks: 5 },
    ],
    design: [
      { label: 'Basic — Remembering and Understanding', value: '60 marks, 75%' },
      { label: 'Basic — Applying', value: '12 marks, 15%' },
      { label: 'Basic — Analysing, Evaluating and Creating', value: '8 marks, 10%' },
      { label: 'Standard — Remembering and Understanding', value: '43 marks, 54%' },
      { label: 'Standard — Applying', value: '19 marks, 24%' },
      { label: 'Standard — Analysing, Evaluating and Creating', value: '18 marks, 22%' },
    ],
    units: [
      { name: 'I — Number Systems', marks: 6, covers: ['Number Systems'] },
      { name: 'II — Algebra', marks: 20, covers: ['Algebra'] },
      { name: 'III — Coordinate Geometry', marks: 6, covers: ['Coordinate Geometry'] },
      { name: 'IV — Geometry', marks: 15, covers: ['Geometry'] },
      { name: 'V — Trigonometry', marks: 12, covers: ['Trigonometry'] },
      { name: 'VI — Mensuration', marks: 10, covers: ['Mensuration'] },
      { name: 'VII — Statistics and Probability', marks: 11, covers: ['Statistics & Probability'] },
    ],
    notes: [
      'Basic and Standard share one syllabus and one chapter list. The papers differ in difficulty, not in content.',
      'Joyuu is entered for Basic, so the app hides anything tagged `standardOnly` unless the level is changed in Settings.',
      'Trigonometry in Basic is restricted to 30, 45 and 60 degrees.',
    ],
  },

  science: {
    code: '086',
    theory: 80,
    internal: [
      { label: 'Periodic assessment', marks: 10 },
      { label: 'Subject enrichment, practical work', marks: 5 },
      { label: 'Portfolio', marks: 5 },
    ],
    design: [
      { label: 'Demonstrate knowledge and understanding', value: '50%' },
      { label: 'Application of knowledge and concepts', value: '30%' },
      { label: 'Formulate, analyse, evaluate and create', value: '20%' },
    ],
    units: [
      { name: 'I — Chemical Substances, Nature and Behaviour', marks: 25, covers: ['Chemical Substances'] },
      { name: 'II — World of Living', marks: 25, covers: ['World of Living'] },
      { name: 'III — Natural Phenomena', marks: 12, covers: ['Natural Phenomena'] },
      { name: 'IV — Effects of Current', marks: 13, covers: ['Effects of Current'] },
      { name: 'V — Natural Resources', marks: 5, covers: ['Natural Resources'] },
    ],
    notes: [
      'An internal choice of roughly 33% is provided.',
      'The information presented in boxes throughout the NCERT textbooks is not assessed in the year-end examination.',
      'Fourteen prescribed practicals sit behind the five subject-enrichment marks.',
    ],
  },

  'social-science': {
    code: '087',
    theory: 80,
    internal: [
      { label: 'Periodic assessment', marks: 5 },
      { label: 'Multiple assessment', marks: 5 },
      { label: 'Portfolio', marks: 5 },
      { label: 'Subject enrichment, project work', marks: 5 },
    ],
    units: [
      { name: 'I — India and the Contemporary World II (History)', marks: 20, covers: ['History'] },
      { name: 'II — Contemporary India II (Geography)', marks: 20, covers: ['Geography'] },
      { name: 'III — Democratic Politics II (Political Science)', marks: 20, covers: ['Political Science'] },
      { name: 'IV — Understanding Economic Development (Economics)', marks: 20, covers: ['Economics'] },
      {
        name: 'Map work',
        marks: 0,
        covers: ['Map Work'],
        note: 'Worth 5 marks, but drawn out of the History and Geography totals rather than added on top.',
      },
    ],
    notes: [
      'Map work is answered on the map supplied with the paper, and is the most reliably scored part of the subject.',
    ],
  },

  english: {
    code: '184 Language and Literature',
    theory: 80,
    internal: [
      { label: 'Periodic assessment', marks: 5 },
      { label: 'Multiple assessment', marks: 5 },
      { label: 'Portfolio', marks: 5 },
      { label: 'Listening and speaking skills', marks: 5 },
    ],
    units: [
      { name: 'A — Reading Skills', marks: 20, covers: ['Reading'] },
      { name: 'B — Writing Skills and Grammar', marks: 20, covers: ['Writing & Grammar'] },
      {
        name: 'C — Literature Textbooks',
        marks: 40,
        covers: ['Literature: Prose', 'Literature: Poetry', 'Literature: Supplementary'],
      },
    ],
    notes: [
      'Textbooks are First Flight and the supplementary reader Footprints Without Feet.',
      'Reading is the single heaviest section at 20 marks and needs no chapter knowledge at all.',
    ],
  },

  hindi: {
    code: '002 Course A',
    theory: 80,
    internal: [
      { label: 'सामयिक आकलन, periodic assessment', marks: 5 },
      { label: 'बहुविध आकलन, multiple assessment', marks: 5 },
      { label: 'पोर्टफोलियो, portfolio', marks: 5 },
      { label: 'श्रवण एवं वाचन, listening and speaking', marks: 5 },
    ],
    units: [
      { name: 'क — अपठित बोध', marks: 14, covers: ['अपठित बोध'] },
      { name: 'ख — व्यावहारिक व्याकरण', marks: 16, covers: ['व्याकरण'] },
      {
        name: 'ग — पाठ्यपुस्तक एवं पूरक पाठ्यपुस्तक',
        marks: 30,
        covers: ['क्षितिज: काव्य खंड', 'क्षितिज: गद्य खंड', 'कृतिका'],
      },
      { name: 'घ — रचनात्मक लेखन', marks: 20, covers: ['लेखन'] },
    ],
    notes: [
      'Textbooks are क्षितिज भाग 2 and कृतिका भाग 2.',
      'Some chapters of both books are excluded from the board examination. Gaps in the chapter numbering below are those exclusions.',
    ],
  },
};

const CBQ_LABEL: Record<ChapterSeed['cbq'], string> = {
  low: 'low',
  medium: 'medium',
  high: 'high',
  very_high: 'very high',
};

const esc = (s: string) => s.replace(/\|/g, '\\|');

const lines: string[] = [];
const w = (s = '') => lines.push(s);

w('# CBSE Class 10 syllabus');
w();
w(`Session **${SESSION}**, papers in February and March 2026.`);
w();
w('Two different things sit side by side in this document, and it is worth keeping them apart.');
w();
w('- **Unit marks** are what CBSE publishes. They are authoritative.');
w(
  "- **Chapter weightage** is the app's own estimate of how the unit marks fall across chapters. The planner uses it to decide what gets studied first. It is a planning aid, not a promise.",
);
w();
w('Generated from `src/content/subjects.ts` by `npm run syllabus:md`. Edit the chapter data there, not this file.');
w();

// ---------------------------------------------------------------- overview
w('## The five papers');
w();
w('| Paper | Code | Date | Theory | Internal | Chapters |');
w('|---|---|---|---|---|---|');
for (const subject of SUBJECTS) {
  const paper = PAPERS[subject.slug];
  const internal = paper.internal.reduce((a, i) => a + i.marks, 0);
  w(
    `| ${esc(subject.name)} | ${paper.code} | ${subject.paperDate} | ${paper.theory} | ${internal} | ${subject.chapters.length} |`,
  );
}
w();
w('Every paper is 80 theory plus 20 internal, for 100 marks, over three hours.');
w();
w(
  'Roughly half of each paper is competency-based: case studies, source-based questions, assertion and reason, and application MCQs. That is the part that cannot be answered by recall alone.',
);
w();

// ------------------------------------------------------------- per subject
const problems: string[] = [];

for (const subject of SUBJECTS) {
  const paper = PAPERS[subject.slug];
  const plannerTotal = subject.chapters.reduce((a, c) => a + c.weightage, 0);

  w('---');
  w();
  w(`## ${subject.name}`);
  w();
  w(`Code ${paper.code} · paper on ${subject.paperDate} · ${subject.chapters.length} chapters in the app.`);
  w();

  // Official units
  w('### Marks by unit, as published');
  w();
  w('| Unit | Official marks | Chapter weightage in the app |');
  w('|---|---|---|');
  let officialTotal = 0;
  for (const unit of paper.units) {
    officialTotal += unit.marks;
    const planner = subject.chapters
      .filter((c) => unit.covers.includes(c.unit ?? ''))
      .reduce((a, c) => a + c.weightage, 0);
    const flag = unit.marks > 0 && planner !== unit.marks ? ` ⚠ ${planner}` : ` ${planner}`;
    w(`| ${esc(unit.name)} | ${unit.marks || '—'} | ${flag.trim()} |`);
    if (unit.note) w(`| | | ${esc(unit.note)} |`);
    if (unit.marks > 0 && planner !== unit.marks) {
      problems.push(
        `${subject.shortName} · ${unit.name}: official ${unit.marks}, chapter weightage adds to ${planner}`,
      );
    }
  }
  w(`| **Total** | **${officialTotal}** | **${plannerTotal}** |`);
  w();

  // Chapters
  w('### Chapters');
  w();
  const anyUrl = subject.chapters.some((c) => c.ncertUrl);
  w(`| # | Chapter | Unit | Weightage | Competency questions |${anyUrl ? ' NCERT |' : ''}`);
  w(`|---|---|---|---|---|${anyUrl ? '---|' : ''}`);
  for (const c of subject.chapters) {
    const std = c.standardOnly ? ' *(Standard only)*' : '';
    const url = anyUrl ? ` ${c.ncertUrl ? `[PDF](${c.ncertUrl})` : '—'} |` : '';
    w(`| ${c.number} | ${esc(c.name)}${std} | ${esc(c.unit ?? '—')} | ${c.weightage} | ${CBQ_LABEL[c.cbq]} |${url}`);
  }
  w();

  // Internal
  w('### Internal assessment');
  w();
  w('| Component | Marks |');
  w('|---|---|');
  for (const i of paper.internal) w(`| ${esc(i.label)} | ${i.marks} |`);
  w(`| **Total** | **${paper.internal.reduce((a, i) => a + i.marks, 0)}** |`);
  w();

  if (paper.design) {
    w('### Question paper design');
    w();
    w('| | |');
    w('|---|---|');
    for (const d of paper.design) w(`| ${esc(d.label)} | ${d.value} |`);
    w();
  }

  if (paper.notes?.length) {
    w('### Worth knowing');
    w();
    for (const n of paper.notes) w(`- ${n}`);
    w();
  }
}

// ------------------------------------------------------------------ gaps
w('---');
w();
w("## Where the app's chapter weightages do not add up");
w();
if (problems.length === 0) {
  w('Nothing to report. Every unit in the app sums to its official mark total.');
} else {
  w(
    "These are gaps between the published unit marks and the planner's per-chapter estimates in `src/content/subjects.ts`. The official figure is the one to trust. Listing them here so they are visible rather than silently wrong.",
  );
  w();
  for (const p of problems) w(`- ${p}`);
  w();
  w(
    'Most of these come from chapters that carry marks the app has not distributed yet, or from a section that is examined but has no chapter to hang off.',
  );
}
w();
w('---');
w();
w(
  'Sources: CBSE Academic curriculum documents for session 2025-26 for Mathematics (041 and 241) and Science (086), and the published course structures for Social Science (087), English Language and Literature (184) and Hindi Course A (002). Confirm against the CBSE PDFs before relying on any figure here; boards do change them.',
);
w();

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, lines.join('\n'), 'utf8');

console.log(`Wrote ${outFile}`);
console.log(`${SUBJECTS.length} subjects, ${SUBJECTS.reduce((a, s) => a + s.chapters.length, 0)} chapters`);
if (problems.length) {
  console.log(`\n${problems.length} weightage gaps reported in the document:`);
  for (const p of problems) console.log(`  - ${p}`);
}
