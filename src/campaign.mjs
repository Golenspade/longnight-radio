import { canUseProp, carriedProp, restoreKit } from './prop-kit.mjs';
import * as narrative from './campaign-data.mjs';
import { branchScenes, chapters, clearout, drops, gear, numberNotes, outcomes, reviewScenes, supplies } from './campaign-data.mjs';

export const campaignSaveKey = 'longnight-radio:campaign:v3';
export const normalQuota = 24;
const clamp = (value, max = 100) => Math.max(0, Math.min(max, value));
const readings = new Map([...supplies, ...drops].map(item => [item.id, item]));
const upgradeById = new Map(gear.map(item => [item.id, item]));
const clueById = new Map(numberNotes.map(item => [item.id, item]));
const modes = ['arrival', 'repair', 'tune', 'choice', 'ready', 'end'];
const artExtras = ['glitch', 'code', 'clue', 'gallery'];
const carrierKey = (stage, i) => `${chapters[stage].id}.${i + 1}`;
const recordIndex = new Map(chapters.flatMap((chapter, stage) => chapter.carriers.map((item, i) => [
  carrierKey(stage, i), { ...item, stage, key: carrierKey(stage, i) },
])));
const strangeSignal = { key: 'strange.original', stage: 7, title: '奇异电波原件', text: '底片上有两路互相错开的短音，中间那一拍干净地留给下一次。解码器补齐了尾段和触发时间，罗盘从这份原件里找到了方向。' };
recordIndex.set(strangeSignal.key, strangeSignal);
export const allCampaignRecords = Array.from(recordIndex.values());
export const galleryNames = [...new Set([
  ...chapters.flatMap(chapter => chapter.art), ...Object.values(outcomes).flatMap(ending => ending.art), ...artExtras,
])];

export function newShift(previous = null) {
  return {
    version: 3, kit: restoreKit(), stage: 0, phase: 'arrival', queue: [], elapsed: 0, work: 0, total: 0, tuning: .08,
    module: 0, openBay: false, repairStep: 0, connected: [], working: [], drift: 0,
    water: 93, san: 100, stability: 72, warnings: 0, coins: 0, stock: { water: 1 }, owned: [],
    records: {}, submitted: [], reviewBase: 0, reviews: {}, clues: [], notebook: false,
    buffs: [], events: [], deep: null, capturedStrange: false, clearance: false, recovery: null,
    lock: null, result: null, known: [...(previous?.known ?? [])], discovered: [...(previous?.discovered ?? [])],
    gallery: [...(previous?.gallery ?? [])], heardRadio: [...(previous?.heardRadio ?? [])], options: { sound: true, reduced: false, ...previous?.options },
  };
}

export const currentChapter = state => chapters[state.stage];
export const partToRepair = state => currentChapter(state).repairs[state.module];
export const recordByKey = key => recordIndex.get(key);
export const has = (state, id) => state.owned.includes(id);
export const stabilityLimit = state => has(state, 'turbine') ? 115 : 100;
export const canAttemptStrange = state => state.stability >= 72 && has(state, 'decoder') && (has(state, 'knob') || has(state, 'turbine'));
export const clueDigits = () => numberNotes.map(note => note.code).join('');
export const amountSubmitted = state => state.submitted.filter(key => !recordByKey(key)?.clue && key !== strangeSignal.key).length;
export const submittedThisCycle = state => Math.max(0, amountSubmitted(state) - state.reviewBase);
export const pendingSignals = state => Object.keys(state.records).filter(key => !state.submitted.includes(key));
export const requiredSignals = state => currentChapter(state).carriers.flatMap((carrier, i) => carrier.clue ? [] : [carrierKey(state.stage, i)]);
export const canCloseChapter = state => state.stage !== 0 || state.submitted.some(key => recordByKey(key)?.stage === 0);
export const tuneComplete = state => requiredSignals(state).every(key => state.working.includes(key))
  && (state.stage !== 7 || state.deep === 'skip' || state.capturedStrange);

function seen(list, id) {
  if (!list.includes(id)) list.push(id);
}
function unlockArt(state, names) {
  for (const name of names) if (galleryNames.includes(name)) seen(state.gallery, name);
  if (state.known.length === recordIndex.size && galleryNames.every(name => name === 'gallery' || state.gallery.includes(name))) {
    seen(state.gallery, 'gallery');
  }
}
function enqueue(state, id) {
  state.lock = null;
  state.queue.push({ id, page: 0 });
}

export function currentScene(state) {
  const entry = state.queue[0];
  if (!entry) return null;
  const chapter = currentChapter(state);
  let lines;
  let art = [];
  switch (entry.id) {
    case 'intro':
      lines = chapter.intro;
      art = state.stage === 0 ? [] : chapter.art.slice(0, 1);
      break;
    case 'outro':
      lines = chapter.outro;
      art = chapter.art.slice(1);
      break;
    case 'banter': {
      const choice = narrative.banterScenes?.[chapter.id];
      if (!choice) return null;
      const line = { speaker: choice.speaker ?? (state.stage === 0 ? 'chief' : 'rookie'), pose: choice.pose ?? (state.stage === 0 ? 'annoyed' : 'listen'), text: choice.prompt };
      return { id: entry.id, line, choice, page: 0, length: 1 };
    }
    case 'power-on':
      lines = narrative.powerOnScene?.lines ?? [{ speaker: 'mentor', pose: 'pleased', text: '电表亮了。现在把游标拧到窄峰，按下捕获。' }];
      art = ['opening'];
      break;
    case 'clearout':
      lines = clearout;
      art = ['final-review'];
      break;
    case 'ending':
      ({ lines, art } = outcomes[state.result]);
      break;
    case 'clue':
      lines = [{ speaker: 'rookie', pose: 'listen', text: '这串数字先夹在值班本里。以后要用，把前面的零也念出来。' }];
      art = ['clue'];
      break;
    default:
      if (entry.id.startsWith('banter-')) {
        lines = narrative.banterScenes?.[chapter.id]?.options[Number(entry.id.slice(7))]?.lines;
      } else if (entry.id.startsWith('branch-')) {
        lines = branchScenes[entry.id.slice(7)];
        if (entry.id === 'branch-deepCaptured') art = ['decode'];
      } else if (entry.id.startsWith('status-')) {
        lines = narrative.statusLines?.[entry.id.slice(7)];
      } else if (entry.id.startsWith('interlude-')) {
        const middle = chapter.interludes?.[Number(entry.id.slice(10))];
        lines = middle?.lines;
        art = middle?.art ? [middle.art] : [];
      } else {
        lines = entry.id === 'pass' && state.stage === 5 ? reviewScenes.secondPass ?? reviewScenes.pass : reviewScenes[entry.id];
        art = ['first-review', 'chief-review', 'final-review'].filter((_, i) => i === [2, 5, 8].indexOf(state.stage));
      }
  }
  if (!lines?.[entry.page]) return null;
  unlockArt(state, art);
  const image = art.length === 2 ? art[entry.page >= Math.ceil(lines.length / 2) ? 1 : 0] : art[0];
  return { id: entry.id, line: lines[entry.page], page: entry.page, length: lines.length, image };
}

export function startShift(state) {
  if (state.phase !== 'arrival' || state.queue.length) return false;
  enqueue(state, 'intro');
  return true;
}

function beginWork(state) {
  const chapter = currentChapter(state);
  if (chapter.choice === 'leak') state.phase = 'choice';
  else {
    state.phase = 'repair';
    if (state.stage === 1) state.stock.water = (state.stock.water ?? 0) + 1;
    if (state.stage === 5) {
      changeStability(state, has(state, 'turbine') ? -9 : -26);
      changeWater(state, -3);
    }
    if (chapter.storm) {
      changeStability(state, has(state, 'turbine') ? -6 : -16);
      changeSan(state, -10);
    }
    skipLatteModule(state);
  }
}

function nextChapter(state) {
  state.stage += 1;
  Object.assign(state, {
    phase: 'arrival', elapsed: 0, work: 0, module: 0, openBay: false, repairStep: 0, connected: [],
    tuning: currentChapter(state).storm ? .025 : state.stage % 2 ? .94 : .07, working: [], buffs: [], lock: null, recovery: null,
  });
  enqueue(state, 'intro');
}

export function continueScene(state) {
  const scene = currentScene(state);
  if (!scene || scene.choice) return false;
  if (scene.page + 1 < scene.length) {
    state.queue[0].page += 1;
    return true;
  }
  state.queue.shift();
  if (scene.id === 'intro') {
    if (state.stage === 0 && narrative.banterScenes?.[currentChapter(state).id]) enqueue(state, 'banter');
    else beginWork(state);
  }
  if (state.stage === 0 && scene.id.startsWith('banter-')) beginWork(state);
  if (scene.id === 'outro') {
    if (state.stage === 3) state.notebook = true;
    if (state.stage === 3 && !state.clues.includes('page')) {
      seen(state.clues, 'page');
      unlockArt(state, ['clue']);
    }
    if (state.stage === chapters.length - 1) state.phase = 'choice';
    else nextChapter(state);
  }
  return true;
}

export function chooseBanter(state, index) {
  const scene = currentScene(state);
  if (!scene?.choice?.options[index]) return false;
  state.queue[0] = { id: `banter-${index}`, page: 0 };
  return true;
}

function addBanter(state, count) {
  const chapter = currentChapter(state);
  const banter = narrative.banterScenes?.[chapter.id];
  const key = `banter:${chapter.id}`;
  if (!banter || banter.after !== count || state.events.includes(key)) return;
  seen(state.events, key);
  enqueue(state, 'banter');
}

function warnBodyStatus(state) {
  if (state.lock || state.queue.length) return;
  const warning = state.water <= 22 ? 'dry' : state.san <= 20 ? 'hallucination'
    : state.water <= 45 ? 'thirst' : state.san <= 42 ? 'woozy' : null;
  if (!warning || !narrative.statusLines?.[warning] || state.events.includes(`warning:${warning}`)) return;
  seen(state.events, `warning:${warning}`);
  enqueue(state, `status-${warning}`);
}

function endShift(state, ending, after = null) {
  Object.assign(state, { phase: 'end', result: ending, lock: null, queue: [] });
  const hat = state.kit.slots.indexOf('foil-hat-burnt');
  if (hat !== -1 && ['normal', 'true'].includes(ending)) {
    state.kit.slots[hat] = 'clam-noodles';
    state.kit.cookPending = true;
  }
  seen(state.discovered, ending);
  if (after) enqueue(state, after);
  enqueue(state, 'ending');
}

export function reopenEnding(state) {
  if (state.phase !== 'end' || !state.result || state.queue.length) return false;
  enqueue(state, 'ending');
  return true;
}

function changeWater(state, by) {
  state.water = clamp(state.water + by);
  if (state.water <= 0 && state.phase !== 'end') endShift(state, 'bad');
}
const changeSan = (state, by) => { state.san = clamp(state.san + (by < 0 && has(state, 'headphones') ? by / 2 : by)); };
function changeStability(state, by) {
  if (by < 0 && state.kit.guardStage === state.stage) return;
  state.stability = clamp(state.stability + by, stabilityLimit(state));
}

function runReview(state) {
  const chapter = currentChapter(state);
  if (!chapter.review || state.reviews[chapter.id]) return false;
  const submitted = submittedThisCycle(state);
  const passed = submitted >= chapter.review.quota;
  state.reviews[chapter.id] = { passed, submitted, required: chapter.review.quota };
  state.reviewBase = amountSubmitted(state);
  if (passed) {
    if (state.stage !== 8) state.stock.ice = (state.stock.ice ?? 0) + 1;
    enqueue(state, state.stage === 8 ? 'lastPass' : 'pass');
  } else {
    state.warnings += 1;
    if (state.warnings >= 3 || state.water <= 29) {
      state.water = 0;
      endShift(state, 'bad', state.warnings >= 3 ? 'final' : 'fail');
    } else {
      changeWater(state, -29);
      enqueue(state, 'fail');
    }
  }
  return true;
}

export function requestedReview(state) {
  const review = currentChapter(state).review;
  if (state.queue.length || state.phase === 'end' || !review || submittedThisCycle(state) < review.quota) return false;
  return runReview(state);
}

export function observeTime(state, seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0 || state.queue.length || !['repair', 'tune', 'ready'].includes(state.phase)) return;
  state.work += seconds;
  state.elapsed += seconds;
  state.total += seconds;
  const storm = currentChapter(state).storm;
  const overheat = state.stage === 5 && state.phase === 'repair';
  const consumption = (.034 + (storm ? .029 : 0) + (overheat ? .017 : 0) + (state.lock ? .024 : 0))
    * (has(state, 'flask') ? .7 : 1);
  changeWater(state, -seconds * consumption);
  if (state.phase === 'end') return;
  if (storm) changeSan(state, -seconds * .15);
  if (overheat && !has(state, 'turbine')) changeStability(state, -seconds * .11);
  const review = currentChapter(state).review;
  if (review && state.work >= review.deadline && runReview(state)) return;
  if (state.lock) advanceLock(state, seconds);
  warnBodyStatus(state);
}

export function chooseEvent(state, choice) {
  if (state.queue.length || state.phase !== 'choice') return false;
  if (currentChapter(state).choice === 'leak') {
    if (choice === 'protect') {
      changeWater(state, -12);
      changeStability(state, 12);
    } else if (choice === 'drink') {
      changeWater(state, 28);
      changeStability(state, -30);
    } else return false;
    if (state.phase !== 'end') {
      state.phase = 'repair';
      skipLatteModule(state);
      enqueue(state, choice === 'protect' ? 'branch-leakProtect' : 'branch-leakDrink');
    }
    return true;
  }
  if (state.stage === 7) {
    if (choice === 'attempt' && !canAttemptStrange(state)) return false;
    if (choice !== 'attempt' && choice !== 'skip') return false;
    state.deep = choice;
    state.phase = 'tune';
    state.tuning = .51;
    enqueue(state, choice === 'attempt' ? 'branch-deepAttempt' : 'branch-deepSkip');
    return true;
  }
  if (state.stage === 9 && choice === 'broadcast' && amountSubmitted(state) >= normalQuota) {
    endShift(state, state.capturedStrange && state.clearance && state.stability >= 72 ? 'true' : 'normal');
    return true;
  }
  return false;
}

export function enterHiddenBand(state, input) {
  if (state.stage !== 9 || state.phase !== 'choice' || state.queue.length) return false;
  if (state.clues.length !== numberNotes.length || String(input).replace(/[^0-9]/g, '') !== clueDigits()) return false;
  unlockArt(state, ['code']);
  endShift(state, 'hidden');
  return true;
}

export function inspectBay(state, index) {
  if (state.phase !== 'repair' || state.queue.length || index !== state.module) return false;
  state.openBay = true;
  return true;
}

export function repairStep(state, action) {
  if (!state.openBay || state.phase !== 'repair' || state.queue.length) return 'idle';
  const part = partToRepair(state);
  if (!part) return 'idle';
  const valid = part.kind === 'wire' ? part.steps.includes(action) && !state.connected.includes(action)
    : action === part.steps[state.repairStep];
  if (!valid) {
    if (part.kind === 'wire' && state.connected.includes(action)) return 'linked';
    if (part.kind === 'screw') state.repairStep = 0;
    changeStability(state, -3);
    changeWater(state, -.4);
    return 'wrong';
  }
  if (part.kind === 'wire') state.connected.push(action);
  state.repairStep += 1;
  if (part.kind !== 'choice' && state.repairStep < part.steps.length) return 'progress';

  changeStability(state, state.stage === 5 || state.stage === 6 ? 10 : 6);
  advanceRepair(state);
  skipLatteModule(state);
  return 'fixed';
}

function skipLatteModule(state) {
  if (state.phase === 'repair' && state.kit.latteStage === state.stage && state.kit.latteModule === state.module) {
    delete state.kit.latteStage;
    delete state.kit.latteModule;
    advanceRepair(state);
  }
}
function advanceRepair(state, next = state.module + 1) {
  state.module = next;
  state.openBay = false;
  state.repairStep = 0;
  state.connected = [];
  if (state.module === currentChapter(state).repairs.length) {
    state.phase = state.stage === 7 && state.deep == null ? 'choice' : 'tune';
    if (state.stage === 0) enqueue(state, 'power-on');
  }
}

const defaultNoise = [.9, .44, .67, .59, .68, .73, .48, .56, .73, .75];
const width = state => (.081 - state.stage * .0056) * (has(state, 'knob') ? 1.34 : 1) * (state.buffs.includes('isotonic') ? 1.18 : 1)
  * (state.buffs.includes('guide-wide') ? 1.35 : state.buffs.includes('guide-narrow') ? .76 : 1);
const rareDrift = state => .83 + .027 * Math.sin(state.elapsed * 1.42) + .011 * Math.sin(state.elapsed * 2.3);
export const dialDrift = state => Math.max(0, 48 - state.san) * .00042
  * (Math.sin(state.elapsed * 4.9) + .35 * Math.sin(state.elapsed * 7.5));
export const dialValue = state => clamp(state.tuning + (state.options.reduced ? 0 : dialDrift(state)), 1);

export function liveSpectrum(state) {
  if (state.recovery) {
    return [
      { key: `recovery.${state.recovery}`, position: .22 + numberNotes.findIndex(note => note.id === state.recovery) * .164, width: width(state), amplitude: .78, kind: 'carrier', clue: state.recovery, index: 0 },
      { key: 'noise', position: .09, width: .065, amplitude: .9, kind: 'noise' },
    ];
  }
  const chapter = currentChapter(state);
  const captured = state.working.filter(key => requiredSignals(state).includes(key)).length;
  const pending = requiredSignals(state)[captured];
  const peaks = chapter.carriers.map((carrier, i) => ({
    ...carrier, key: carrierKey(state.stage, i), index: i,
    width: width(state), amplitude: carrier.clue ? .55 : .92 - i * .085, kind: 'carrier',
  })).filter(peak => peak.clue || peak.key === pending || state.working.includes(peak.key));
  if (state.stage >= 1) peaks.push({ key: 'noise', position: defaultNoise[state.stage], width: .047, amplitude: .94, kind: 'noise' });
  if (state.stage === 7 && state.deep === 'attempt' && !pending) {
    peaks.push({ ...strangeSignal, position: rareDrift(state), width: width(state) * .7, amplitude: .65, kind: 'carrier', index: 4, rare: true });
  }
  return peaks;
}

export function signalReading(state) {
  const dial = dialValue(state);
  const peaks = liveSpectrum(state);
  const rows = peaks.map(peak => {
    const delta = Math.abs(dial - peak.position);
    const strength = peak.amplitude * Math.exp(-.68 * (delta / peak.width) ** 2);
    return { peak, delta, strength };
  });
  // A broad interfering peak remains visible even where a distinct narrow carrier can be separated.
  const strongest = rows.filter(row => row.peak.kind === 'carrier' && row.delta <= row.peak.width + .00001)
    .sort((a, b) => a.delta / a.peak.width - b.delta / b.peak.width)[0]
    ?? rows.reduce((best, row) => row.strength > best.strength ? row : best, { strength: 0, delta: 1, peak: null });
  const { peak, delta } = strongest;
  const status = !peak || delta > peak.width + .00001 ? 'search'
    : peak.kind === 'noise' ? 'noise'
      : state.working.includes(peak.key) ? 'logged' : 'locked';
  return { ...strongest, status, peaks };
}

export function receiverGuide(state, read) {
  const required = requiredSignals(state);
  const remaining = required.find(key => !state.working.includes(key));
  const rare = read.peaks.find(peak => peak.rare);
  const key = state.lock?.key ?? (read.status === 'locked' ? read.peak.key
    : state.recovery ? `recovery.${state.recovery}` : remaining ?? (has(state, 'antenna') ? rare?.key : null));
  const target = read.peaks.find(peak => peak.key === key);
  const aligned = read.status === 'locked' && read.peak.key === key;
  return { target, aligned, pending: Boolean(state.recovery || remaining || (rare && !state.capturedStrange)) };
}

export function tuneDial(state, value) {
  if (state.phase !== 'tune' || state.queue.length || !Number.isFinite(value)) return false;
  state.tuning = clamp(value, 1);
  return true;
}

export const turnRate = state => state.buffs.includes('coffee') ? 1.2 : 1;

export function startCapture(state) {
  if (state.phase !== 'tune' || state.queue.length) return 'idle';
  if (state.lock) {
    state.lock = null;
    return 'cancelled';
  }
  const read = signalReading(state);
  if (read.status === 'noise') {
    unlockArt(state, ['glitch']);
    return 'noise';
  }
  if (read.status !== 'locked') return read.status;
  if (read.peak.rare && !canAttemptStrange(state)) return 'unstable';
  const seconds = read.peak.rare ? 12.5 : state.recovery ? 3 : 4.2 + state.stage * .78;
  state.lock = { key: read.peak.key, progress: 0, loss: 0, precision: 0, seconds, rare: !!read.peak.rare };
  return 'tracking';
}

function recordClue(state, id) {
  if (!id || state.clues.includes(id)) return;
  state.clues.push(id);
  unlockArt(state, ['clue']);
}

function advanceLock(state, seconds) {
  const lock = state.lock;
  const read = signalReading(state);
  if (read.status !== 'locked' || read.peak.key !== lock.key) {
    lock.loss += seconds;
    lock.progress = Math.max(0, lock.progress - seconds * .9);
    if (lock.loss >= (lock.rare ? 2.8 : 2)) {
      state.lock = null;
      changeSan(state, lock.rare ? -5 : 0);
      seen(state.events, 'lost');
    }
    return;
  }
  lock.loss = 0;
  lock.progress += seconds;
  lock.precision += seconds * (1 - read.delta / read.peak.width);
  if (lock.rare) changeSan(state, -seconds * .85);
  if (lock.progress < lock.seconds) return;

  state.lock = null;
  if (state.recovery) {
    recordClue(state, state.recovery);
    enqueue(state, 'clue');
    const original = allCampaignRecords.find(record => record.clue === state.recovery);
    if (original) seen(state.known, original.key);
    state.recovery = null;
    if (state.deep == null) state.phase = 'choice';
    return;
  }

  const peak = read.peak;
  const key = peak.key;
  const grade = lock.precision / lock.progress >= .85 ? 'perfect' : 'stable';
  seen(state.working, key);
  state.records[key] = grade;
  seen(state.known, key);
  const newClue = peak.clue && !state.clues.includes(peak.clue);
  recordClue(state, peak.clue);
  if (newClue) enqueue(state, 'clue');
  if (peak.san) changeSan(state, -peak.san);
  if (peak.flare) changeStability(state, -8);
  if (peak.rare) {
    state.capturedStrange = true;
    changeSan(state, -12);
    unlockArt(state, ['decode']);
    enqueue(state, 'branch-deepCaptured');
  }
  unlockArt(state, []);
  const n = state.working.filter(record => !recordByKey(record)?.clue).length;
  (currentChapter(state).interludes ?? []).forEach(({ after }, index) => {
    if (after === n && !state.events.includes(`chapter-${state.stage}-${index}`)) {
      seen(state.events, `chapter-${state.stage}-${index}`);
      enqueue(state, `interlude-${index}`);
    }
  });
  if (!peak.clue && !peak.rare) addBanter(state, n);
  if (peak.flare && !state.events.includes('odd-flare')) {
    seen(state.events, 'odd-flare');
    unlockArt(state, ['glitch']);
  }
}

export function beginRecovery(state, id) {
  if (state.stage !== 7 || !['tune', 'choice'].includes(state.phase) || state.queue.length || state.clues.includes(id) || !clueById.has(id)) return false;
  state.recovery = id;
  state.phase = 'tune';
  state.lock = null;
  state.tuning = .96;
  return true;
}

export function cancelRecovery(state) {
  if (!state.recovery) return false;
  state.recovery = null;
  state.lock = null;
  if (state.stage === 7 && state.deep == null) state.phase = 'choice';
  return true;
}

export function useOrdinaryBand(state) {
  if (state.stage !== 7 || state.deep !== 'attempt' || state.capturedStrange || state.queue.length || state.recovery) return false;
  state.deep = 'skip';
  enqueue(state, 'branch-deepSkip');
  return true;
}

export function submitSignals(state, keys = pendingSignals(state)) {
  if (state.phase === 'end' || state.queue.length) return { accepted: 0, paid: 0 };
  let paid = 0;
  let accepted = 0;
  const multiplier = has(state, 'antenna') ? 1.3 : 1;
  for (const key of keys) {
    const record = recordByKey(key);
    if (!record || !state.records[key] || state.submitted.includes(key)) continue;
    state.submitted.push(key);
    accepted += 1;
    if (record.clue) continue;
    const chapter = chapters[record.stage];
    const usable = chapter.carriers.filter(carrier => !carrier.clue).length;
    let reward = key === strangeSignal.key ? 18 : Math.round(chapter.pay / usable);
    if (state.records[key] === 'perfect') reward += 2;
    paid += Math.round(reward * multiplier);
  }
  state.coins += paid;
  return { accepted, paid };
}

export function buy(state, id) {
  if (state.stage < 1 || state.phase === 'end' || state.queue.length) return false;
  const item = upgradeById.get(id) ?? supplies.find(supply => supply.id === id);
  if (!item || state.coins < item.price || item.chapter > state.stage + 1 || has(state, id)) return false;
  state.coins -= item.price;
  if (!item.chapter) state.stock[id] = (state.stock[id] ?? 0) + 1;
  else {
    state.owned.push(id);
    if (id === 'turbine') changeStability(state, 12);
    if (gear.every(upgrade => has(state, upgrade.id))) {
      state.clearance = true;
      changeStability(state, 14);
      enqueue(state, 'clearout');
    }
  }
  return true;
}

export function useItem(state, id) {
  if (state.phase === 'end' || !state.stock[id] || !readings.has(id)) return false;
  state.stock[id] -= 1;
  switch (id) {
    case 'water': changeWater(state, 25); break;
    case 'isotonic': changeWater(state, 55); seen(state.buffs, id); break;
    case 'mint': changeSan(state, 35); break;
    case 'coffee': changeSan(state, 20); seen(state.buffs, id); changeWater(state, -5); break;
    case 'tape': changeStability(state, 30); break;
    case 'ice': changeWater(state, 50); break;
  }
  return true;
}

export function useProp(state, id, random = Math.random) {
  if (!canUseProp(state, id)) return null;
  const index = state.kit.slots.indexOf(id);
  const { action, name } = carriedProp(id);
  let receipt = name + '已使用';
  switch (id) {
    case 'drive-30tb':
      state.kit.expanded = true;
      return { action, receipt: '硬盘已接通 · 装备槽 3 → 4' };
    case 'foil-hat':
      state.kit.slots[index] = 'foil-hat-worn';
      state.kit.guardStage = state.stage + 1;
      return { action, receipt: '锡纸帽已戴好' };
    case 'foil-hat-worn':
      state.kit.slots[index] = 'foil-hat-burnt';
      delete state.kit.guardStage;
      return { action, receipt: '帽沿已烧穿 · 烧毁的帽子仍戴在头上' };
    case 'virtual-b':
      state.coins += 30;
      receipt = '虚拟B已兑换 · +30 星币';
      break;
    case 'electrolyte':
      changeWater(state, 30);
      if (state.san < 50 && state.stability < 50) { changeSan(state, 8); changeStability(state, 8); }
      break;
    case 'ice-fu': changeSan(state, 45); break;
    case 'verdict-chart': {
      changeSan(state, -5);
      changeStability(state, -5);
      const roll = Math.floor(random() * 6);
      [changeSan, changeWater, changeStability][Math.floor(roll / 2)](state, roll % 2 ? -12 : 12);
      receipt = '整列已划销 · ' + ['理智 +12', '理智 −12', '水分 +12', '水分 −12', '稳定度 +12', '稳定度 −12'][roll];
      break;
    }
    case 'lotus-sticks':
      changeSan(state, 20); changeStability(state, 15); changeWater(state, -5);
      break;
    case 'friends-chu':
      changeWater(state, 100); changeSan(state, -25); changeStability(state, -12);
      break;
    case 'fault-lamp':
      advanceRepair(state, currentChapter(state).repairs.length);
      receipt = '断路器已跳闸 · 本回合修机结束';
      break;
    case 'summer-spirit':
      changeSan(state, 100); changeStability(state, -12); changeWater(state, -8);
      break;
    case 'guidebook': {
      const wide = random() < .5;
      state.buffs = state.buffs.filter(buff => !['guide-wide', 'guide-narrow'].includes(buff));
      state.buffs.push(wide ? 'guide-wide' : 'guide-narrow');
      receipt = wide ? '善意引导 · 本关波峰变宽' : '恶意引导 · 本关波峰变窄';
      break;
    }
    case 'butter-latte': {
      changeWater(state, 10);
      const next = chapters[state.stage + 1];
      if (next?.repairs.length) {
        state.kit.latteStage = state.stage + 1;
        state.kit.latteModule = Math.floor(random() * next.repairs.length);
      }
      break;
    }
    case 'clam-noodles': receipt = '花甲粉吃完了'; break;
  }
  state.kit.slots.splice(index, 1);
  return { action, receipt };
}

export function completeChapter(state) {
  if (state.phase !== 'tune' || state.queue.length || !tuneComplete(state) || !canCloseChapter(state) || state.recovery) return false;
  runReview(state);
  if (state.phase === 'end') return true;
  state.phase = 'ready';
  enqueue(state, 'outro');
  return true;
}

export function machineView(state, read = signalReading(state)) {
  const chapter = currentChapter(state);
  const captured = read.peaks.filter(peak => state.working.includes(peak.key));
  const guide = state.phase === 'tune' ? receiverGuide(state, read) : null;
  const target = chapter.carriers[0].position;
  const currentRepair = state.phase === 'repair' ? state.module : -1;
  const lowBand = chapter.storm && state.module === 0 && state.phase !== 'end';
  const part = partToRepair(state);
  return {
    frequency: chapter.frequency, tuning: dialValue(state), target, guide,
    lowBand, displayFrequency: lowBand ? '213.700' : undefined,
    stage: state.stage, phase: state.phase === 'arrival' ? 'tutorial' : state.phase === 'ready' || state.phase === 'choice' ? 'story' : state.phase === 'end' ? 'done' : state.phase,
    currentRepair, repairs: chapter.repairs.map((_, i) => Number(i < state.module)),
    inspecting: state.openBay, repairKind: part?.kind, repairStep: state.repairStep,
    repairTotal: part?.steps.length ?? 0,
    installedWires: part?.kind === 'wire' ? part.steps.flatMap((line, i) => state.connected.includes(line) ? [i] : []) : undefined,
    tightenedBolts: part?.kind === 'screw' ? part.steps.slice(0, state.repairStep).map(position => ['左上', '右上', '左下', '右下'].indexOf(position)) : undefined, spectrum: read.peaks, captured: captured.map(peak => peak.index),
    activeBands: chapter.repairs.length, locked: read.status === 'locked', status: read.status === 'logged' ? 'recorded' : read.status,
    strength: read.strength, progress: state.lock ? Math.min(1, state.lock.progress / state.lock.seconds)
      : state.phase === 'repair' ? state.module / chapter.repairs.length : state.working.filter(key => requiredSignals(state).includes(key)).length / requiredSignals(state).length,
    hold: state.lock ? Math.min(1, state.lock.progress / state.lock.seconds) : null, overload: currentChapter(state).storm || state.stability < 55, golden: state.clearance,
    rareHighlight: has(state, 'antenna') && state.stage === 7 && state.deep === 'attempt',
  };
}

export function rememberRadioClip(state, clip) {
  if (!clip?.id || state.heardRadio.includes(clip.id)) return false;
  seen(state.heardRadio, clip.id);
  if (clip.bonus && state.phase !== 'end') changeSan(state, 5);
  return true;
}

export function stationMood(state) {
  if (state.result === 'bad' || state.stage === 0 && state.phase !== 'tune' && state.phase !== 'ready') return 'dark';
  if (!state.result && (currentChapter(state).storm || state.stage === 5 && state.phase === 'repair')) return 'storm';
  return 'normal';
}

export function restoreShift(raw) {
  try {
    const save = JSON.parse(raw);
    if (save?.version !== 3 || !chapters[save.stage] || !modes.includes(save.phase)) return newShift();
    // Timers are relative active-play durations, so restoring the tab never charges time away.
    const base = newShift();
    const state = { ...base, ...save, kit: restoreKit(save.kit), lock: null };
    for (const key of ['queue', 'connected', 'working', 'owned', 'submitted', 'clues', 'buffs', 'events', 'known', 'discovered', 'gallery', 'heardRadio']) {
      if (!Array.isArray(state[key])) state[key] = base[key];
    }
    for (const key of ['stock', 'records', 'reviews', 'options']) {
      if (!state[key] || typeof state[key] !== 'object' || Array.isArray(state[key])) state[key] = base[key];
    }
    state.owned = [...new Set(state.owned.filter(id => upgradeById.has(id)))];
    state.clues = [...new Set(state.clues.filter(id => clueById.has(id)))];
    state.gallery = [...new Set(state.gallery.filter(id => galleryNames.includes(id)))];
    state.known = [...new Set(state.known.filter(id => recordIndex.has(id)))];
    state.submitted = [...new Set(state.submitted.filter(id => recordIndex.has(id) && state.records[id]))];
    const bounded = (key, max) => clamp(Number.isFinite(save[key]) ? save[key] : base[key], max);
    state.water = bounded('water', 100);
    state.san = bounded('san', 100);
    state.stability = bounded('stability', stabilityLimit(state));
    state.tuning = bounded('tuning', 1);
    state.coins = Math.max(0, Number.isSafeInteger(save.coins) ? save.coins : 0);
    state.module = Math.trunc(bounded('module', currentChapter(state).repairs.length - Number(state.phase === 'repair')));
    state.options = { sound: state.options.sound !== false, reduced: state.options.reduced === true };
    if (state.phase === 'end' && !Object.hasOwn(outcomes, state.result)) return newShift();
    state.queue = state.queue.filter(event => typeof event?.id === 'string' && Number.isSafeInteger(event.page) && event.page >= 0);
    while (state.queue.length && !currentScene(state)) state.queue.shift();
    return state;
  } catch {
    return newShift();
  }
}
