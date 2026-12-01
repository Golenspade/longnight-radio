import { chapters } from './campaign-data.mjs';
import { clips } from './radio-library.mjs';

const [debut, encouragement, radio] = clips;
const archiveUploader = '恩仙仙';
const authoredCut = (id, title, date, bvid, spans, preview, credit = archiveUploader, format = '羽啾直播') => ({
  id, title, date, credit, format, spans, preview,
  src: `assets/radio/receiver/${id}.m4a`,
  source: `https://www.bilibili.com/video/${bvid}/?p=1&t=${Math.floor(spans[0][0])}`,
});
// Preview ranges are relative to the edited clip. Source spans above use the original stream's timecode.
const beatbox = authoredCut('chu2u-2026-09-14-beatbox', '教观众用笔敲桌练 Beatbox', '2026-09-14', 'BV1WseV6AEMV', [[3402.919833, 3454.629833]], [16.75, 23.99]);
const smokyVoice = authoredCut('chu2u-2026-09-16-smoky-voice', '小蛋糕不懂烟嗓', '2026-09-16', 'BV1F1Yf6pEtg', [[1627.3695, 1679.7995]], [15.15, 21.03]);
const spacePlan = authoredCut('chu2u-2026-10-21-space-plan', '炒股小剧场：宇宙计划', '2026-10-21', 'BV1qgnq6XEc9', [[1770.14, 1837.76]], [5.99, 9.24]);
const noStocks = authoredCut('chu2u-2026-10-21-no-more-stocks', '炒股小剧场：再也不炒了', '2026-10-21', 'BV1qgnq6XEc9', [[4386.31, 4419.40], [4424.10, 4443.57]], [0, 3.05]);
const goodShow = authoredCut('chu2u-2026-10-21-make-a-good-show', '想做对得起大家的节目', '2026-10-21', 'BV1qgnq6XEc9', [[5568.06, 5579.80], [5590.90, 5618.19]], [6.93, 11.52]);

const apology = authoredCut('chu2u-debut-apology', '首播尾声', '2026-08-07', 'BV1CRu86JEMX', [[30.02, 39.2], [48.0, 72.5]], [9.2, 18.0], '不要念我的名字我社恐');
const observation = authoredCut('chu2u-debut-observation-site', '以上，是从n次观测地发送回来的。', '2026-08-07', 'BV1m8uH6eEbs', [[5.8, 27.0]], [1.8, 9.5], '羽啾chu2u', '官方投稿');
const dreamPower = authoredCut('chu2u-debut-u-dream-power', 'U咩哇帕瓦', '2026-08-09', 'BV114uS6gE7q', [[0, 6.058563]], [0, 6], '爱猫楚平方');
const naturalVoice = authoredCut('chu2u-debut-natural-voice', '主播能不能用本音唱首歌', '2026-08-10', 'BV1F2ud6QE2x', [[5.7, 17.9], [73.6, 89.2]], [12.2, 20.5], '圆圆帽小莫');
const fukakai = authoredCut('chu2u-debut-fukakai', '《不可解》现场', '2026-08-13', 'BV1Yqgs6nEL1', [[47.65, 64.2]], [0, 8.0], '冷酷无情虾手');
const fantastic = authoredCut('chu2u-debut-fantastic-baby', '287 首次会晤 · Fantastic Baby', '2026-08-16', 'BV1sebR6zELD', [[7.62, 14.81]], [4.45, 7.11], '明前奶牛', '287 联动');
const bonusPV = authoredCut('chu2u-debut-bonus-pv', '界隈の動物園 · 首播解谜彩蛋', '2026-09-02', 'BV163tn6eE9C', [[0, 1.98], [58.4, 74.7]], [1.905, 8.5], '羽啾chu2u', '官方投稿');

// The game-made PA voice belongs to the scene mix. The receiver keeps the official recording.
const deliveryMix = {
  id: 'delivery-crossfeed',
  title: '《白白绿绿和好吧》原声 · 宇宙外卖员广播（游戏制作）',
  src: 'assets/radio/receiver/ch05-delivery-crossfeed.m4a',
};

const official = (id, title, date, bv, start, duration) =>
  authoredCut('official-' + id, title, date, bv, [[start, start + duration]], [0, 5], '羽啾chu2u', '官方投稿');
const station = (id, title) => ({
  id: 'station-' + id, title, credit: '波波局接收机', format: '台内信号', date: '值班录音',
  spans: [[0, 4]], preview: [0, 4], src: 'assets/radio/receiver/station-' + id + '.m4a',
});

export const receiverClips = Object.freeze([
  { ...debut, credit: '猫猫拳c', date: '2026-08-07', spans: [[453.40, 475.77]] },
  station('pilot', '台内常规短音'), apology,
  observation, dreamPower,
  naturalVoice, station('receipt', '短波监测回执'), { ...encouragement, credit: '怎样能想到合适的昵称', date: '2026-09-01', spans: [[0, 16.24]] },
  fukakai, official('yuai', '羽爱', '2026-10-10', 'BV1pGpv6hEnN', 25.6, 15.6), beatbox,
  official('truce', '白白绿绿和好吧👋', '2026-11-08', 'BV1oPWJ6yE4z', 20.0, 18.5), fantastic, official('nicotine', '我是一个尼古丁过敏的帅哥', '2026-10-01', 'BV1cHa66AEHA', 10.8, 15.0),
  official('overload', '感觉要坏掉了！', '2026-08-31', 'BV14zt86KENJ', 10.2, 17.4), official('awoke', '当V后醒来', '2026-10-26', 'BV1U1no6hEcV', 18.0, 16.4), spacePlan, noStocks,
  official('internet', 'INTERNET OVERDOSE', '2026-11-12', 'BV1FPWd6HETZ', 28.0, 17.8), official('lover', '恋人', '2026-09-26', 'BV1NDhR61EL8', 17.2, 18.6), smokyVoice,
  official('kami', '君の神様になりたい。', '2026-11-19', 'BV1xYs86bEsc', 34.0, 14.0), station('echo', '回响辅助频率'), goodShow,
  official('sirius', '住在天狼星的那个人', '2026-09-17', 'BV1vyeP6tEqj', 38.8, 13.2), official('pokemon', '宝学弟妈中毒', '2026-11-08', 'BV1Nr4W62Eev', 24.4, 13.8), { ...radio, credit: '怎样能想到合适的昵称', date: '2026-09-20', spans: [[21.45, 29.82]] }, official('dream', '人生处处是美梦', '2026-11-14', 'BV1oZWq6hE29', 19.6, 16.6),
  station('standard', '启门前的标准音'), station('optical', '光路上的第二根线'), station('window', '窗前最后一轮'), bonusPV,
]);

const catalog = new Map(receiverClips.map(clip => [clip.id, clip]));
const cuts = new Map(chapters.flatMap(chapter => chapter.carriers.map((carrier, i) =>
  [chapter.id + '.' + (i + 1), catalog.get(carrier.audioId)])));
export const clipForRecord = key => cuts.get(key);
export function clipForScene({ audioId, recordKey }) {
  if (audioId === deliveryMix.id) return deliveryMix;
  const recording = clipForRecord(recordKey);
  return recording?.id === audioId ? recording : catalog.get(audioId);
}
export const clipAudioUrl = clip => new URL(clip.src, new URL(import.meta.env.BASE_URL, location.href)).href;
