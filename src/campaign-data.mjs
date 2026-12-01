import { expressionLabels } from './expressions.mjs';
import { debutSources } from './debut-sources.mjs';
import chapter00 from './chapter-scripts/chapter-00.mjs';
import chapter01 from './chapter-scripts/chapter-01.mjs';
import chapter02 from './chapter-scripts/chapter-02.mjs';
import chapter03 from './chapter-scripts/chapter-03.mjs';
import chapter04 from './chapter-scripts/chapter-04.mjs';
import chapter05 from './chapter-scripts/chapter-05.mjs';
import chapter06 from './chapter-scripts/chapter-06.mjs';
import chapter07 from './chapter-scripts/chapter-07.mjs';
import chapter08 from './chapter-scripts/chapter-08.mjs';
import chapter09 from './chapter-scripts/chapter-09.mjs';
import chapter10 from './chapter-scripts/chapter-10.mjs';
export { outcomes } from './chapter-scripts/endings.mjs';

const scripts = [
  chapter00, chapter01, chapter02, chapter03, chapter04, chapter05,
  chapter06, chapter07, chapter08, chapter09, chapter10,
];

export const chapters = scripts.map(chapter => ({
  ...chapter,
  carriers: chapter.carriers.map(carrier => {
    const { archivesFrom, ...record } = carrier;
    if (!archivesFrom) return record;
    return {
      ...record,
      archives: debutSources[archivesFrom].map(([title, url]) => ({ title, url })),
    };
  }),
}));

export const reviewScenes = Object.fromEntries(chapters.filter(chapter => chapter.review).map(chapter => [
  chapter.id,
  Object.fromEntries(chapter.beats.filter(beat => beat.trigger.startsWith('review:')).map(beat => [
    beat.trigger.slice('review:'.length), beat,
  ])),
]));

export const banterScenes = Object.fromEntries(chapters.map(chapter => [
  chapter.id, chapter.beats.filter(beat => beat.choice),
]));

export const characters = {
  chief: { name: '羽啾', role: '观测所站长', poses: Object.keys(expressionLabels.chief) },
  mentor: { name: '惊人的老猫', role: '西装球头前辈', poses: Object.keys(expressionLabels.mentor) },
  tech: { name: '蓝色技术猫', role: '工程师兼店主', poses: Object.keys(expressionLabels.tech) },
  rookie: { name: '一般路过宇宙猫', role: '信号观测员', poses: Object.keys(expressionLabels.rookie) },
  narrator: { name: '旁白', role: '', poses: [] },
};

// Compatibility exports for the retired equipment and number-note views.
export const gear = [];
export const supplies = [];
export const numberNotes = [];
export const drops = [];
export const clearout = [];
export const branchScenes = {};
export const statusLines = {};
export const powerOnScene = chapter00.beats.find(beat => beat.id === 'power-on');
