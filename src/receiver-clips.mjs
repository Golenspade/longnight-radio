import { allCampaignRecords } from './campaign.mjs';
import { clips } from './radio-library.mjs';

const [debut, encouragement, radio] = clips;
const archiveUploader = '恩仙仙';
const authoredCut = (id, title, date, bvid, spans, preview) => ({
  id, title, date, credit: archiveUploader, spans, preview,
  src: `assets/radio/receiver/${id}.m4a`,
  source: `https://www.bilibili.com/video/${bvid}/?p=1&t=${Math.floor(spans[0][0])}`,
});
// Preview ranges are relative to the edited clip. Source spans above use the original stream's timecode.
const beatbox = authoredCut('chu2u-2026-09-14-beatbox', '教观众用笔敲桌练 Beatbox', '2026-09-14', 'BV1WseV6AEMV', [[3402.919833, 3454.629833]], [16.75, 23.99]);
const smokyVoice = authoredCut('chu2u-2026-09-16-smoky-voice', '小蛋糕不懂烟嗓', '2026-09-16', 'BV1F1Yf6pEtg', [[1627.3695, 1679.7995]], [15.15, 21.03]);
const spacePlan = authoredCut('chu2u-2026-10-21-space-plan', '炒股小剧场：宇宙计划', '2026-10-21', 'BV1qgnq6XEc9', [[1770.14, 1837.76]], [5.99, 9.24]);
const noStocks = authoredCut('chu2u-2026-10-21-no-more-stocks', '炒股小剧场：再也不炒了', '2026-10-21', 'BV1qgnq6XEc9', [[4386.31, 4419.40], [4424.10, 4443.57]], [0, 3.05]);
const goodShow = authoredCut('chu2u-2026-10-21-make-a-good-show', '想做对得起大家的节目', '2026-10-21', 'BV1qgnq6XEc9', [[5568.06, 5579.80], [5590.90, 5618.19]], [6.93, 11.52]);

export const receiverClips = Object.freeze([
  { ...debut, credit: '猫猫拳c', date: '2026-08-07', spans: [[453.40, 475.77]] },
  { ...encouragement, credit: '怎样能想到合适的昵称', date: '2026-09-01', spans: [[0, 16.24]] },
  { ...radio, credit: '怎样能想到合适的昵称', date: '2026-09-20', spans: [[21.45, 29.82]] },
  beatbox, smokyVoice, spacePlan, noStocks, goodShow,
]);

const chapterClips = [
  [debut, beatbox],
  [spacePlan, debut, noStocks, radio],
  [smokyVoice, goodShow, encouragement],
  [encouragement, beatbox, noStocks],
  [radio, beatbox, radio, smokyVoice],
  [noStocks, smokyVoice, spacePlan, goodShow],
  [smokyVoice, beatbox, radio, spacePlan],
  [debut, spacePlan, encouragement, goodShow],
  [goodShow, spacePlan, encouragement, noStocks],
  [debut, beatbox, goodShow, encouragement],
];

const clipsById = new Map(receiverClips.map(clip => [clip.id, clip]));
const sequence = new Array(chapterClips.length).fill(0);
const cuts = new Map(allCampaignRecords.map(record => {
  const lineup = chapterClips[record.stage];
  const place = sequence[record.stage]++;
  return [record.key, clipsById.get(lineup[place]?.id)];
}));

const recoveryRecords = new Map(allCampaignRecords.filter(record => record.clue).map(record => [`recovery.${record.clue}`, record.key]));
recoveryRecords.set('recovery.page', 'leak.3');

export const clipForRecord = key => cuts.get(recoveryRecords.get(key) ?? key);
export const clipAudioUrl = clip => new URL(clip.src, new URL(import.meta.env.BASE_URL, location.href)).href;
