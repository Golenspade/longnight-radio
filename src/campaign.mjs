import { buyProp, canDiscardProp, canUseProp, carriedProp, chapterLabel, hatProtectionLabel, kitCapacity, lattePlan, restoreKit } from './prop-kit.mjs';
import { chapters, outcomes } from './campaign-data.mjs';

export { shopAvailable } from './prop-kit.mjs';

// Keep the storage key so installed clients can migrate their existing save.
export const campaignSaveKey = 'longnight-radio:campaign:v3';
const saveVersion = 4;
const finalStage = 10;
const phases = ['arrival', 'shop', 'choice', 'repair', 'tune', 'ready', 'end'];
const reviewStart = { 3: 0, 6: 4, 9: 7 };
const endings = ['dehydrated', 'bad', 'normal', 'true'];
const clamp = (value, max = 100) => Math.max(0, Math.min(max, value));
const carrierKey = (chapter, i) => `${chapter.id}.${i + 1}`;
const recordIndex = new Map(chapters.flatMap((chapter, stage) => chapter.carriers.map((item, i) => {
  const key = carrierKey(chapter, i);
  return [key, { ...item, stage, key, index: i }];
})));
export const allCampaignRecords = Array.from(recordIndex.values());
export const galleryNames = [...new Set([
  ...chapters.flatMap(chapter => chapter.art ?? []),
  ...Object.values(outcomes).flatMap(ending => ending.art ?? []),
  ...chapters.flatMap(chapter => (chapter.beats ?? []).flatMap(beat =>
    [beat.image, ...beat.lines.map(line => line.image)].filter(Boolean))),
])];

const collectionKeys = ['known', 'discovered', 'gallery', 'heardRadio', 'options'];
const currentBeats = state => currentChapter(state).beats ?? [];
const seen = (list, id) => { if (!list.includes(id)) list.push(id); };
const guarded = state => state.kit.guardStage === state.stage;
const roundRandom = random => clamp(Number(random()) || 0, 1 - Number.EPSILON);
const openPlay = state => !state.queue.length && !['arrival', 'end'].includes(state.phase);

function shiftFields(previous) {
  return {
    version: saveVersion, stage: 0, phase: 'arrival', queue: [], elapsed: 0, work: 0, total: 0, tuning: .08,
    module: 0, openBay: false, repairStep: 0, connected: [], working: [], lock: null,
    water: 93, san: 100, stability: 72, warnings: 0, coins: 0, kit: restoreKit(),
    records: {}, submitted: [], reviews: {}, reviewStarted: false,
    buffs: [], events: [], fired: [], choices: {}, photo: null, leak: null, result: null,
    known: [...(previous?.known ?? [])], discovered: [...(previous?.discovered ?? [])],
    gallery: [...(previous?.gallery ?? [])], heardRadio: [...(previous?.heardRadio ?? [])],
    options: { sound: true, reduced: false, ...previous?.options },
  };
}

function saveCheckpoint(state) {
  const { checkpoint, ...fields } = state;
  for (const key of collectionKeys) delete fields[key];
  state.checkpoint = structuredClone(fields);
}

export function newShift(previous = null) {
  const state = shiftFields(previous);
  saveCheckpoint(state);
  return state;
}

export const currentChapter = state => chapters[state.stage];
export const partToRepair = state => currentChapter(state).repairs[state.module];
export const recordByKey = key => recordIndex.get(key);
export const requiredSignals = state => currentChapter(state).carriers.map((_, i) => carrierKey(currentChapter(state), i));
export const tuneComplete = state => requiredSignals(state).every(key => Object.hasOwn(state.records, key));
export const amountSubmitted = state => state.submitted.length;
export const pendingSignals = state => Object.keys(state.records).filter(key => !state.submitted.includes(key));
export const stabilityLimit = () => 100;

export function submittedThisCycle(state) {
  const firstStage = reviewStart[state.stage];
  if (firstStage === undefined) return 0;
  return state.submitted.filter(key => {
    const record = recordByKey(key);
    return record && !record.drift && record.stage >= firstStage && record.stage <= state.stage;
  }).length;
}

const signedCurrentChapter = state => requiredSignals(state).every(key => state.submitted.includes(key));
export const canCloseChapter = state => state.phase === 'tune' && !state.queue.length && tuneComplete(state)
  && (!currentChapter(state).submitRequired || signedCurrentChapter(state))
  && (state.stage !== 2 || Boolean(state.photo));

function enqueue(state, id) {
  state.lock = null;
  state.queue.push({ id, page: 0 });
}

// Stage directions are consumed by presentation and are never replayed from a save.
const passiveDirections = new WeakMap();
export function takeStageDirections(state) {
  const directions = passiveDirections.get(state);
  if (directions) passiveDirections.delete(state);
  return directions;
}

function trigger(state, event) {
  for (const beat of currentBeats(state)) {
    if (beat.trigger !== event || state.fired.includes(beat.id)) continue;
    state.fired.push(beat.id);
    if (!beat.lines.length && !beat.choice && !beat.audioId) {
      const directions = passiveDirections.get(state) ?? [];
      directions.push({ id: beat.id, trigger: event, chapter: state.stage, scene: beat.scene,
        beat: beat.beat ?? beat.id, carrier: beat.carrier, variant: beat.variant, sfx: beat.sfx, passive: true });
      passiveDirections.set(state, directions);
    } else enqueue(state, beat.id);
  }
}

function endingBeat(state, id) {
  const outcome = outcomes[state.result];
  if (id === 'ending') return {
    id, lines: outcome?.lines ?? [], image: outcome?.art?.[0], beat: 'ending-cg', scene: 1, variant: state.result,
  };
  return outcome?.beats?.find(beat => beat.id === id);
}

function queuedBeat(state, id) {
  return currentBeats(state).find(beat => beat.id === id)
    ?? (state.phase === 'end' ? endingBeat(state, id) : null);
}

function scenePages(beat, entry) {
  if (entry.option !== undefined) {
    const option = beat.choice?.options[entry.option];
    return [...(option?.lines ?? []), ...(beat.choice?.followup ?? [])].map((line, page) => ({ line, first: page === 0 }));
  }
  const pages = beat.lines.map((line, page) => ({ line, first: page === 0 && !beat.audioId }));
  if (beat.audioId) pages.unshift({ line: { speaker: 'narrator', pose: null, text: '' }, first: true, audio: true });
  if (beat.choice) {
    const { prompt, speaker, pose } = beat.choice;
    if (prompt != null || !beat.lines.length) pages.push({
      line: { speaker: speaker ?? 'narrator', pose: pose ?? null, text: prompt ?? '' },
      first: pages.length === 0,
    });
    pages.at(-1).choice = {
      ...beat.choice, options: beat.choice.options.map(item => ({ ...item, label: item.label ?? item.text })),
    };
  }
  return pages;
}

export function currentScene(state) {
  const entry = state.queue[0];
  if (!entry) return null;
  const beat = queuedBeat(state, entry.id);
  if (!beat) return null;

  const pages = scenePages(beat, entry);
  const selected = pages[entry.page];
  if (!selected) return null;
  const { line, choice } = selected;
  const { background, highlight, stageDirection } = { ...beat, ...line };
  const image = choice?.image ?? line.image ?? beat.image;
  const first = selected.first && entry.option === undefined;
  const bgmLeadIn = first && !entry.pauseFinished ? beat.bgmLeadIn : undefined;
  const bgm = bgmLeadIn ? beat.bgm : line.bgm ?? (first ? beat.bgm : undefined);
  const sfx = bgmLeadIn ? beat.sfx : line.sfx ?? (first ? beat.sfx : undefined);
  const audioId = line.audioId ?? (selected.audio ? beat.audioId : undefined);
  const waitForAudio = line.waitForAudio ?? (selected.audio ? beat.waitForAudio : undefined);
  const minimumSeconds = bgmLeadIn ?? line.pauseBefore;
  const heldLine = minimumSeconds && !entry.pauseFinished ? pages[entry.page - 1]?.line ?? {} : null;
  if (image && galleryNames.includes(image)) seen(state.gallery, image);
  const stagingLine = heldLine ?? line;
  const shot = stagingLine.scene ?? stagingLine.shot ?? beat.scene ?? beat.shot ?? 1;
  const directionBeat = stagingLine.beat ?? beat.beat ?? beat.id;
  const variant = stagingLine.variant ?? beat.variant ?? (beat.variantFrom === 'photo' ? state.photo : undefined);
  const id = entry.option === undefined ? entry.id : `${entry.id}:response-${entry.option}`;
  return {
    id, line, page: entry.page, length: pages.length, choice,
    image, background, bgm, bgmLeadIn, sfx, highlight, stageDirection, audioId, waitForAudio,
    recordKey: beat.carrier ? carrierKey(currentChapter(state), beat.carrier - 1) : undefined,
    pauseAfterAudio: selected.audio ? beat.pauseAfterAudio : undefined,
    audioFinished: entry.audioFinished === true, minimumSeconds, heldLine, shot, variant,
    direction: {
      chapter: state.stage, scene: shot, beat: stagingLine.cg ?? directionBeat,
      carrier: beat.carrier, cue: selected.audio ? 'playback' : choice ? 'choice' : undefined,
      variant: beat.choice?.options[entry.option]?.id ?? variant, subshot: entry.page + (heldLine && entry.page > 0 ? 0 : 1),
    },
  };
}

export function finishSceneAudio(state, id, page) {
  const scene = currentScene(state);
  if (scene?.id !== id || scene.page !== page || !scene.waitForAudio || scene.audioFinished) return false;
  state.queue[0].audioFinished = true;
  return true;
}

export function finishScenePause(state, id, page) {
  const scene = currentScene(state);
  if (scene?.id !== id || scene.page !== page || !scene.heldLine) return false;
  state.queue[0].pauseFinished = true;
  return true;
}

function beginWork(state) {
  const chapter = currentChapter(state);
  if (chapter.shopInterlude) {
    state.phase = 'shop';
    if (chapter.starterItem === 'electrolyte') grantElectrolyte(state);
    return;
  }
  if (chapter.leakChoices && !state.leak) {
    state.phase = 'choice';
    return;
  }
  startRepairs(state);
}

function startRepairs(state) {
  state.phase = 'repair';
  const effects = currentChapter(state).entryEffects;
  if (effects) {
    if (effects.san) changeSan(state, effects.san);
    if (effects.stability) changeStability(state, effects.stability);
    if (effects.water) changeWater(state, effects.water);
  }
  if (state.phase !== 'end') skipLatteModule(state);
}

export function startShift(state) {
  if (state.phase !== 'arrival' || state.queue.length || state.fired.length) return false;
  saveCheckpoint(state);
  trigger(state, 'arrival');
  if (!state.queue.length) beginWork(state);
  return true;
}

export function leaveShop(state) {
  if (state.stage !== 2 || state.phase !== 'shop' || state.queue.length) return false;
  startRepairs(state);
  trigger(state, 'shop-return');
  return true;
}

function nextChapter(state) {
  const quitSmoking = state.buffs.includes('nicotine');
  const unguarded = state.kit.slots.includes('foil-hat-burnt');
  state.stage += 1;
  Object.assign(state, {
    phase: 'arrival', elapsed: 0, work: 0, module: 0, openBay: false, repairStep: 0, connected: [],
    tuning: state.stage === 7 ? .025 : state.stage % 2 ? .94 : .07,
    working: [], buffs: [...(quitSmoking ? ['quit-smoking'] : []), ...(unguarded ? ['unguarded'] : [])],
    fired: [], lock: null, reviewStarted: false,
  });
  if (state.kit.guardStage < state.stage) delete state.kit.guardStage;
  if (quitSmoking) state.events.push('quit-smoking');
  startShift(state);
}

export function retryChapter(state) {
  if (!state.checkpoint || state.checkpoint.stage !== state.stage) return false;
  passiveDirections.delete(state);
  const progress = Object.fromEntries(collectionKeys.map(key => [key, state[key]]));
  const checkpoint = structuredClone(state.checkpoint);
  Object.assign(state, checkpoint, progress, { checkpoint });
  return startShift(state);
}

function finishSequence(state) {
  if (state.queue.length) return;
  if (state.phase === 'arrival') beginWork(state);
  else if (state.phase === 'ready') {
    if (state.stage === finalStage) state.phase = 'choice';
    else nextChapter(state);
  } else if (state.phase === 'end') {
    seen(state.discovered, state.result);
    if (state.result !== 'true') return;
    const hat = state.kit.slots.indexOf('foil-hat-burnt');
    if (hat !== -1) {
      state.kit.slots[hat] = 'clam-noodles';
      state.kit.cookPending = true;
      state.buffs = state.buffs.filter(buff => buff !== 'unguarded');
    }
  }
}

export function continueScene(state) {
  const scene = currentScene(state);
  if (!scene || scene.choice || scene.heldLine || (scene.waitForAudio && !scene.audioFinished)) return false;
  const entry = state.queue[0];
  if (scene.page + 1 < scene.length) {
    entry.page += 1;
    delete entry.audioFinished;
    delete entry.pauseFinished;
    if (state.stage === 1 && currentScene(state)?.direction.beat === 'drink-water') changeWater(state, 25);
  } else {
    state.queue.shift();
    finishSequence(state);
  }
  return true;
}

function applyLeakChoice(state, id) {
  const choices = currentChapter(state).leakChoices;
  if (state.leak || !choices || !Object.hasOwn(choices, id)) return false;
  const effects = choices[id];
  state.leak = id;
  changeStability(state, effects.stability);
  changeWater(state, effects.water);
  if (state.phase !== 'end') trigger(state, `leak:${id}`);
  return true;
}

export function chooseBanter(state, index) {
  const scene = currentScene(state);
  const option = Number.isInteger(index) ? scene?.choice?.options[index] : null;
  if (!option || scene.heldLine || (scene.waitForAudio && !scene.audioFinished)) return false;
  state.choices[scene.choice.id ?? scene.id] = option.id ?? index;
  if (scene.choice.id === 'photo') state.photo = option.id;
  if (scene.choice.id === 'leak') applyLeakChoice(state, option.id);
  if (state.phase !== 'end') respondToChoice(state, index);
  return true;
}

export function skipBanter(state) {
  const scene = currentScene(state);
  if (!scene?.choice?.optional || scene.heldLine || (scene.waitForAudio && !scene.audioFinished)) return false;
  respondToChoice(state, -1);
  return true;
}

function respondToChoice(state, option) {
  const entry = { id: state.queue[0].id, page: 0, option };
  if (scenePages(queuedBeat(state, entry.id), entry).length) state.queue[0] = entry;
  else {
    state.queue.shift();
    finishSequence(state);
  }
}

function endShift(state, result) {
  Object.assign(state, { phase: 'end', result, lock: null, queue: [], openBay: false });
  if (result !== 'dehydrated') trigger(state, 'broadcast');
  enqueueEnding(state);
}

function enqueueEnding(state) {
  const beats = outcomes[state.result]?.beats;
  if (beats?.length) for (const beat of beats) enqueue(state, beat.id);
  else enqueue(state, 'ending');
}

export function reopenEnding(state) {
  if (state.phase !== 'end' || !state.result || state.queue.length) return false;
  enqueueEnding(state);
  return true;
}

function changeWater(state, by) {
  state.water = clamp(state.water + by);
  if (state.water === 0 && state.phase !== 'end') endShift(state, 'dehydrated');
}
const changeSan = (state, by) => { state.san = clamp(state.san + by); };
function changeStability(state, by) {
  if (by < 0 && guarded(state)) return;
  state.stability = clamp(state.stability + by);
}

function grantElectrolyte(state) {
  if (state.kit.slots.length < kitCapacity(state.kit)) state.kit.slots.push('electrolyte');
  else drinkElectrolyte(state);
}

function runReview(state) {
  const chapter = currentChapter(state);
  if (!state.reviewStarted || !chapter.review || state.reviews[chapter.id]) return false;
  const submitted = submittedThisCycle(state);
  const passed = submitted >= chapter.review.quota;
  state.reviews[chapter.id] = { passed, submitted, required: chapter.review.quota };
  if (passed) {
    if (chapter.review.passReward === 'electrolyte') grantElectrolyte(state);
  } else {
    state.warnings += 1;
    changeWater(state, chapter.review.failWater ?? -29);
  }
  if (state.phase !== 'end') {
    const event = passed ? 'review:pass' : state.stage === 9 && state.warnings === 3 ? 'review:fail-final' : 'review:fail';
    trigger(state, event);
    if (state.stage === 9 && tuneComplete(state)) trigger(state, 'review-prep');
  }
  return true;
}

export function requestedReview(state) {
  const review = currentChapter(state).review;
  return openPlay(state) && Boolean(review) && submittedThisCycle(state) >= review.quota && runReview(state);
}

export function observeTime(state, seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return;
  const review = currentChapter(state).review;
  while (seconds > 0 && !state.queue.length && ['repair', 'tune'].includes(state.phase)) {
    const remaining = review && state.reviewStarted && !state.reviews[currentChapter(state).id]
      ? Math.max(0, review.deadline - state.work) : Infinity;
    if (remaining === 0) {
      runReview(state);
      return;
    }
    const step = Math.min(seconds, remaining, state.lock ? .1 : Infinity);
    const storm = state.stage === 7;
    const consumption = .034 + (storm ? .029 : 0) + (state.lock ? .024 : 0);
    const lived = Math.min(step, state.water / consumption);
    state.elapsed += lived;
    state.total += lived;
    if (Number.isFinite(remaining)) {
      state.work += lived;
      if (review.hurryAt && remaining > review.hurryAt && remaining - lived <= review.hurryAt) {
        state.events.push('review-hurry');
      }
    }
    if (storm) changeSan(state, -lived * .15);
    changeWater(state, lived < step ? -state.water : -lived * consumption);
    if (state.phase === 'end') return;
    if (step === remaining) {
      state.work = review.deadline;
      runReview(state);
      return;
    }
    if (state.lock) advanceLock(state, lived);
    seconds -= step;
  }
}

export function chooseEvent(state, choice) {
  if (state.stage === 4 && state.queue.length) {
    const scene = currentScene(state);
    if (scene?.choice?.id !== 'leak') return false;
    return chooseBanter(state, scene.choice.options.findIndex(option => option.id === choice));
  }
  if (state.queue.length || state.phase !== 'choice') return false;
  if (state.stage === 4 && applyLeakChoice(state, choice)) {
    if (state.phase !== 'end') startRepairs(state);
    return true;
  }
  if (state.stage !== finalStage || choice !== 'broadcast' || !tuneComplete(state)) return false;
  const result = state.warnings === 3 ? 'bad' : state.kit.slots.includes('foil-hat-burnt') ? 'true' : 'normal';
  endShift(state, result);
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
  const wire = part.kind === 'wire';
  if (wire && state.connected.includes(action)) return 'linked';
  const finishing = Boolean(part.completionAction && state.repairStep === part.steps.length);
  const valid = finishing ? action === part.completionAction
    : wire ? part.steps.includes(action) : part.steps[state.repairStep] === action;
  if (!valid) {
    if (part.kind === 'screw') state.repairStep = 0;
    changeStability(state, -3);
    changeWater(state, -.4);
    return 'wrong';
  }
  if (!finishing) {
    if (wire) state.connected.push(action);
    state.repairStep += 1;
    if (part.kind !== 'choice' && (state.repairStep < part.steps.length || part.completionAction)) return 'progress';
  }

  changeStability(state, state.stage === 6 || state.stage === 7 ? 10 : 6);
  advanceRepair(state);
  skipLatteModule(state);
  return 'fixed';
}

function skipLatteModule(state) {
  while (state.phase === 'repair' && state.kit.latteStage === state.stage && state.kit.latteModules.includes(state.module)) {
    state.kit.latteModules = state.kit.latteModules.filter(index => index !== state.module);
    advanceRepair(state);
  }
}

function clearLatte(state) {
  delete state.kit.latteStage;
  delete state.kit.latteModules;
}

function advanceRepair(state, next = state.module + 1) {
  const previous = state.module;
  const chapter = currentChapter(state);
  Object.assign(state, { module: next, openBay: false, repairStep: 0, connected: [] });
  for (let i = previous + 1; i <= next; i += 1) trigger(state, `repair:${i}`);
  if (next === chapter.repairs.length) {
    if (state.kit.latteStage === state.stage) clearLatte(state);
    state.phase = 'tune';
    state.reviewStarted = Boolean(chapter.review);
    trigger(state, 'work-ready');
  }
}

const noisePositions = [.9, .44, .67, .59, .68, .73, .48, .56, .73, .75, .65];
function peakWidth(state) {
  const guide = state.buffs.includes('guide-wide') ? 1.35 : state.buffs.includes('guide-narrow') ? .76 : 1;
  return (.081 - state.stage * .0048) * guide;
}

export function dialDrift(state) {
  if (guarded(state) || state.stability >= 85) return 0;
  const intensity = (85 - state.stability) * .0003 + Math.max(0, 50 - state.stability) * .0012;
  return intensity * (Math.sin(state.elapsed * 4.9) + .35 * Math.sin(state.elapsed * 7.5));
}
export const dialValue = state => clamp(state.tuning + dialDrift(state), 1);

export function signatureBeforeCapture(state) {
  if (state.phase !== 'tune') return null;
  const previous = currentChapter(state).signBeforeRecording?.[state.working.length + 1];
  const key = previous ? requiredSignals(state)[previous - 1] : null;
  return key && !state.submitted.includes(key) ? key : null;
}

export function liveSpectrum(state) {
  const chapter = currentChapter(state);
  const pending = signatureBeforeCapture(state) ? undefined : requiredSignals(state).find(key => !state.working.includes(key));
  const peaks = chapter.carriers.flatMap((carrier, index) => {
    const key = carrierKey(chapter, index);
    if (pending !== key && !state.working.includes(key)) return [];
    const amplitude = carrier.drift ? .65 : .92 - index * .085;
    const width = typeof carrier.bandwidth === 'number' ? carrier.bandwidth : carrier.drift ? .62 : 1;
    const drift = carrier.drift && pending === key ? .027 * Math.sin(state.elapsed * 1.42) + .011 * Math.sin(state.elapsed * 2.3) : 0;
    return [{ ...carrier, key, index, position: clamp(carrier.position + drift, 1), width: peakWidth(state) * width, amplitude, kind: 'carrier', rare: Boolean(carrier.drift) }];
  });
  if (state.stage > 0) peaks.push({
    key: 'noise', position: noisePositions[state.stage], width: state.stage === 5 ? .135 : .047,
    amplitude: state.stage === 5 ? 1 : .94, kind: 'noise',
  });
  return peaks;
}

export function signalReading(state) {
  const dial = dialValue(state);
  const peaks = liveSpectrum(state);
  const rows = peaks.map(peak => {
    const delta = Math.abs(dial - peak.position);
    return { peak, delta, strength: peak.amplitude * Math.exp(-.68 * (delta / peak.width) ** 2) };
  });
  const inRange = row => row.delta <= row.peak.width + .00001;
  const best = rows.filter(row => row.peak.kind === 'carrier' && inRange(row))
    .sort((a, b) => a.delta / a.peak.width - b.delta / b.peak.width)[0]
    ?? rows.find(row => row.peak.kind === 'noise' && inRange(row))
    ?? rows.reduce((closest, row) => row.strength > closest.strength ? row : closest, { strength: 0, delta: 1, peak: null });
  const status = !best.peak || !inRange(best) ? 'search' : best.peak.kind === 'noise' ? 'noise'
    : state.working.includes(best.peak.key) ? 'logged' : 'locked';
  return { ...best, status, peaks };
}

export function receiverGuide(state, read) {
  const remaining = requiredSignals(state).find(key => !state.working.includes(key));
  const key = state.lock?.key ?? remaining;
  const target = read.peaks.find(peak => peak.key === key);
  return {
    target, aligned: read.status === 'locked' && read.peak.key === key,
    pending: Boolean(remaining), signature: signatureBeforeCapture(state),
  };
}

export function tuneDial(state, value) {
  if (state.phase !== 'tune' || state.queue.length || !Number.isFinite(value)) return false;
  state.tuning = clamp(value, 1);
  return true;
}

export const turnRate = () => 1;

export function startCapture(state) {
  if (state.phase !== 'tune' || state.queue.length || signatureBeforeCapture(state)) return 'idle';
  if (state.lock) return 'tracking';
  const read = signalReading(state);
  if (read.status === 'noise' && !guarded(state)) {
    changeSan(state, -3);
    changeStability(state, -3);
  }
  if (read.status !== 'locked') return read.status;
  const seconds = read.peak.drift ? 12.5 : 4.2 + state.stage * .55;
  state.lock = { key: read.peak.key, progress: 0, loss: 0, precision: 0, seconds, rare: Boolean(read.peak.drift) };
  return 'tracking';
}

export function releaseCapture(state) {
  if (!state.lock) return false;
  state.lock = null;
  return true;
}

function advanceLock(state, seconds) {
  const lock = state.lock;
  const read = signalReading(state);
  if (read.status !== 'locked' || read.peak.key !== lock.key) {
    lock.loss += seconds;
    const previous = lock.progress;
    lock.progress = Math.max(0, lock.progress - seconds * .9);
    if (previous > 0) lock.precision *= lock.progress / previous;
    if (lock.loss >= (lock.rare ? 2.8 : 2)) {
      releaseCapture(state);
      if (lock.rare && !guarded(state)) changeSan(state, -5);
      state.events.push('lost');
    }
    return;
  }
  lock.loss = 0;
  const gained = Math.min(lock.seconds - lock.progress, seconds);
  lock.progress += gained;
  lock.precision += gained * (1 - read.delta / read.peak.width);
  if (lock.progress + 1e-8 < lock.seconds) return;

  releaseCapture(state);
  const { peak } = read;
  state.working.push(peak.key);
  state.records[peak.key] = lock.precision / lock.seconds >= .85 ? 'perfect' : 'stable';
  seen(state.known, peak.key);
  if (peak.san) changeSan(state, -Math.abs(peak.san));
  if (peak.stability) changeStability(state, -Math.abs(peak.stability));
  trigger(state, `capture:${peak.index + 1}`);
  if (state.stage === 9 && state.reviews[currentChapter(state).id] && tuneComplete(state)) trigger(state, 'review-prep');
}

export function submitSignals(state, keys = pendingSignals(state)) {
  if (state.phase !== 'tune' || state.queue.length) return { accepted: 0, paid: 0 };
  let paid = 0;
  let accepted = 0;
  const signed = [];
  for (const key of keys) {
    const record = recordByKey(key);
    if (!record || !Object.hasOwn(state.records, key) || state.submitted.includes(key)) continue;
    state.submitted.push(key);
    accepted += 1;
    const chapter = chapters[record.stage];
    const ordinal = record.index + 1;
    const share = i => Math.round(chapter.pay * i / chapter.carriers.length);
    paid += share(ordinal) - share(ordinal - 1);
    if (record.stage === state.stage) signed.push(ordinal);
  }
  state.coins += paid;
  for (const ordinal of signed.sort((a, b) => a - b)) trigger(state, `submit:${ordinal}`);
  if (signed.length && signedCurrentChapter(state)) {
    trigger(state, 'submitted-all');
    if (state.stage === 1) trigger(state, 'settled');
  }
  return { accepted, paid };
}

export function buy(state, id) {
  if (!buyProp(state, id)) return false;
  if (id === 'foil-hat') trigger(state, 'purchase:foil-hat');
  return true;
}

export function discardProp(state, index) {
  if (!canDiscardProp(state, index)) return false;
  const [id] = state.kit.slots.splice(index, 1);
  if (id === 'foil-hat' || id === 'foil-hat-worn') delete state.kit.guardStage;
  return true;
}

function drinkElectrolyte(state) {
  changeWater(state, 30);
  if (state.san < 50 && state.stability < 50) {
    changeSan(state, 8);
    changeStability(state, 8);
  }
}

function statDelta(after, before) {
  const delta = after - before;
  const sign = delta < 0 ? '−' : '+';
  const amount = Math.abs(delta);
  return sign + (amount > 0 && amount < .01 ? '<0.01' : Number(amount.toFixed(2)));
}

export function useProp(state, id, random = Math.random) {
  if (!canUseProp(state, id)) return null;
  const index = state.kit.slots.indexOf(id);
  const { action, name } = carriedProp(id);
  let receipt = name + '已使用';
  if (id === 'foil-hat') {
    state.kit.slots[index] = 'foil-hat-worn';
    state.kit.guardStage = state.stage + 1;
    return { action, receipt: `锡纸帽已戴好 · ${hatProtectionLabel(state)}` };
  }
  if (id === 'foil-hat-worn') {
    state.kit.slots[index] = 'foil-hat-burnt';
    delete state.kit.guardStage;
    seen(state.buffs, 'unguarded');
    return { action, receipt: '锡纸帽已烧毁 · 锁定一格道具槽' };
  }

  state.kit.slots.splice(index, 1);
  switch (id) {
    case 'virtual-b':
      state.coins += 30;
      receipt = '虚拟B已兑换 · +30 星币';
      break;
    case 'electrolyte': drinkElectrolyte(state); break;
    case 'ice-fu': changeSan(state, 45); break;
    case 'verdict-chart': {
      const { water, san, stability } = state;
      changeSan(state, -5);
      changeStability(state, -5);
      const roll = Math.floor(roundRandom(random) * 6);
      [changeSan, changeWater, changeStability][Math.floor(roll / 2)](state, roll % 2 ? -12 : 12);
      receipt = `实际变动 · 水分 ${statDelta(state.water, water)} · 理智 ${statDelta(state.san, san)} · 稳定度 ${statDelta(state.stability, stability)}`;
      break;
    }
    case 'lotus-sticks':
      changeSan(state, 20);
      changeStability(state, 15);
      seen(state.buffs, 'nicotine');
      changeWater(state, -5);
      break;
    case 'friends-chu':
      changeSan(state, -25);
      changeStability(state, -12);
      changeWater(state, 100);
      break;
    case 'fault-lamp':
      advanceRepair(state, currentChapter(state).repairs.length);
      receipt = '断路器已跳闸 · 本回合修机结束';
      break;
    case 'summer-spirit':
      changeSan(state, 100);
      changeStability(state, -12);
      changeWater(state, -8);
      break;
    case 'guidebook': {
      const wide = roundRandom(random) < .5;
      state.buffs = state.buffs.filter(buff => !['guide-wide', 'guide-narrow'].includes(buff));
      state.buffs.push(wide ? 'guide-wide' : 'guide-narrow');
      receipt = wide ? '善意引导 · 本关波峰变宽' : '恶意引导 · 本关波峰变窄';
      break;
    }
    case 'butter-latte': {
      const { water } = state;
      changeWater(state, 10);
      const { stage, selected, remaining } = lattePlan(state);
      const hydration = `水分 ${statDelta(state.water, water)}`;
      if (remaining.length) {
        state.kit.latteStage = stage;
        state.kit.latteModules = [...selected, remaining[Math.floor(roundRandom(random) * remaining.length)]];
        receipt = `${hydration} · ${chapterLabel(stage)}新增 1 项维修预约（共 ${state.kit.latteModules.length} 项）`;
      } else {
        receipt = `只回水 · ${hydration} · 新增 0 项维修预约`;
      }
      break;
    }
    case 'clam-noodles':
      delete state.kit.cookPending;
      receipt = '花甲粉吃完了';
      break;
  }
  return { action, receipt };
}

export function completeChapter(state) {
  if (!canCloseChapter(state)) return false;
  if (runReview(state) && (state.phase === 'end' || state.stage === 9)) return true;
  if (currentChapter(state).reward === 'drive-30tb') state.kit.expanded = true;
  state.phase = 'ready';
  trigger(state, 'close');
  if (state.stage !== 1) trigger(state, 'settled');
  if (state.stage === finalStage) trigger(state, 'broadcast-ready');
  finishSequence(state);
  return true;
}

export function machineView(state, read = signalReading(state)) {
  const chapter = currentChapter(state);
  const guide = state.phase === 'tune' ? receiverGuide(state, read) : null;
  const currentRepair = state.phase === 'repair' ? state.module : -1;
  const lowBand = chapter.storm && state.module < chapter.repairs.length && state.phase !== 'end';
  const part = partToRepair(state);
  const hold = state.lock ? Math.min(1, state.lock.progress / state.lock.seconds) : null;
  return {
    frequency: chapter.frequency, tuning: dialValue(state), target: chapter.carriers[0].position, guide,
    lowBand, displayFrequency: lowBand ? '213.700' : undefined,
    stage: state.stage, phase: state.phase === 'arrival' ? 'tutorial' : state.phase === 'end' ? 'done'
      : ['ready', 'choice', 'shop'].includes(state.phase) ? 'story' : state.phase,
    currentRepair, repairs: chapter.repairs.map((_, i) => Number(i < state.module)),
    inspecting: state.openBay, repairKind: part?.kind, repairStep: state.repairStep,
    repairTotal: part ? part.steps.length + Number(Boolean(part.completionAction)) : 0,
    installedWires: part?.kind === 'wire' ? part.steps.flatMap((line, i) => state.connected.includes(line) ? [i] : []) : undefined,
    tightenedBolts: part?.kind === 'screw' ? part.steps.slice(0, state.repairStep)
      .map(position => ['左上', '右上', '左下', '右下'].indexOf(position)) : undefined,
    spectrum: read.peaks, captured: read.peaks.filter(peak => state.working.includes(peak.key)).map(peak => peak.index),
    activeBands: chapter.repairs.length, locked: read.status === 'locked', status: read.status === 'logged' ? 'recorded' : read.status,
    strength: read.strength, progress: hold ?? (state.phase === 'repair' ? state.module / chapter.repairs.length : state.working.length / chapter.carriers.length),
    hold, overload: currentChapter(state).storm || state.stability < 55, rareHighlight: guide?.target?.rare ?? false,
  };
}

export function rememberRadioClip(state, clip) {
  if (!clip?.id || state.heardRadio.includes(clip.id)) return false;
  seen(state.heardRadio, clip.id);
  if (clip.bonus && state.phase !== 'end') changeSan(state, 5);
  return true;
}

export function stationMood(state) {
  if (['bad', 'dehydrated'].includes(state.result) || state.stage === 0 && ['arrival', 'repair'].includes(state.phase)) return 'dark';
  if (!state.result && (currentChapter(state).storm || state.stage === 6 && state.phase === 'repair')) return 'storm';
  return 'normal';
}

const asObject = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
const asList = value => Array.isArray(value) ? value : [];
const unique = values => [...new Set(values)];
const stringList = value => unique(asList(value).filter(id => typeof id === 'string'));
const numberIn = (value, fallback, max) => clamp(Number.isFinite(value) ? value : fallback, max);
const wholeIn = (value, fallback, max) => Math.trunc(numberIn(value, fallback, max));
const grades = ['stable', 'perfect'];
const statusIds = ['nicotine', 'quit-smoking', 'guide-wide', 'guide-narrow', 'unguarded'];

// Version 3 reused record ordinals for some different recordings.
const legacyRecords = new Map([
  ['first-watch.2', 'first-watch.2'],
  ['blue-counter.1', 'blue-counter.1'], ['blue-counter.2', 'blue-counter.2'],
  ['first-review.1', 'first-review.1'], ['first-review.3', 'first-review.3'],
  ['leak.1', 'leak.1'], ['leak.2', 'leak.3'], ['airwaves.2', 'airwaves.2'],
  ['overload.3', 'overload.3'], ['strange.original', 'strange.4'], ['resonance.4', 'resonance.4'],
  ...allCampaignRecords.flatMap(record => (record.legacyKeys ?? []).map(key => [key, record.key])),
]);

function restoredCollections(save, legacy = false) {
  const options = asObject(save.options);
  const known = stringList(save.known).flatMap(key => legacy ? legacyRecords.get(key) ?? [] : [key]);
  return {
    known: unique(known.filter(key => recordIndex.has(key))),
    discovered: legacy ? [] : stringList(save.discovered).filter(key => endings.includes(key)),
    gallery: stringList(save.gallery).filter(key => galleryNames.includes(key)),
    heardRadio: stringList(save.heardRadio),
    options: { sound: options.sound !== false, reduced: options.reduced === true },
  };
}

function restoreChapterFields(save) {
  if (!Number.isInteger(save.stage) || !chapters[save.stage] || !phases.includes(save.phase)) return null;
  const state = Object.assign(shiftFields(), { stage: save.stage, phase: save.phase });
  const chapter = currentChapter(state);
  for (const [key, max] of Object.entries({ tuning: 1, water: 100, san: 100, stability: 100, elapsed: Infinity, work: Infinity, total: Infinity })) {
    state[key] = numberIn(save[key], state[key], max);
  }
  state.coins = wholeIn(save.coins, 0, Number.MAX_SAFE_INTEGER);
  state.kit = restoreKit(save.kit);
  state.module = wholeIn(save.module, 0, chapter.repairs.length);
  if (state.phase === 'repair' && state.module >= chapter.repairs.length) state.module = chapter.repairs.length - 1;
  const part = partToRepair(state);
  state.openBay = state.phase === 'repair' && save.openBay === true;
  state.connected = state.openBay && part?.kind === 'wire'
    ? stringList(save.connected).filter(action => part.steps.includes(action))
      .slice(0, part.steps.length - Number(!part.completionAction))
    : [];
  state.repairStep = part?.kind === 'wire' ? state.connected.length : state.openBay && part?.kind === 'screw'
    ? wholeIn(save.repairStep, 0, part.steps.length - 1) : 0;

  state.records = Object.fromEntries(Object.entries(asObject(save.records))
    .filter(([key, value]) => recordIndex.has(key) && recordByKey(key).stage <= state.stage && grades.includes(value)));
  state.working = requiredSignals(state).filter(key => Object.hasOwn(state.records, key));
  state.submitted = stringList(save.submitted).filter(key => Object.hasOwn(state.records, key));
  state.reviewStarted = Boolean(chapter.review && state.module === chapter.repairs.length && save.reviewStarted);
  for (const id of Object.keys(asObject(save.reviews))) {
    const reviewedChapter = chapters.find((candidate, stage) => candidate.id === id && candidate.review && stage <= state.stage);
    const savedReview = asObject(save.reviews[id]);
    if (!reviewedChapter || !Number.isInteger(savedReview.submitted) || savedReview.submitted < 0) continue;
    const required = reviewedChapter.review.quota;
    state.reviews[id] = { passed: savedReview.submitted >= required, submitted: savedReview.submitted, required };
  }
  state.warnings = Object.values(state.reviews).filter(review => !review.passed).length;
  state.buffs = stringList(save.buffs).filter(id => statusIds.includes(id));
  state.events = asList(save.events).filter(id => typeof id === 'string');
  state.fired = stringList(save.fired).filter(id => currentBeats(state).some(beat => beat.id === id));
  state.choices = Object.fromEntries(Object.entries(asObject(save.choices))
    .filter(([, value]) => typeof value === 'string' || Number.isSafeInteger(value)));
  state.photo = ['night-sky', 'station-lights'].includes(save.photo) ? save.photo : null;
  state.leak = ['protect', 'drink'].includes(save.leak) ? save.leak : null;
  state.result = state.phase === 'end' && endings.includes(save.result) ? save.result : null;
  if (state.phase === 'end' && !state.result) return null;

  for (const entry of asList(save.queue)) {
    const beat = queuedBeat(state, entry?.id);
    if (!beat || !Number.isSafeInteger(entry.page) || entry.page < 0) continue;
    const savedEntry = { id: beat.id, page: entry.page };
    if (beat.choice?.options[entry.option] || entry.option === -1 && beat.choice?.optional) savedEntry.option = entry.option;
    if (entry.page >= scenePages(beat, savedEntry).length) continue;
    if (entry.audioFinished === true) savedEntry.audioFinished = true;
    if (entry.pauseFinished === true) savedEntry.pauseFinished = true;
    state.queue.push(savedEntry);
  }
  return state;
}

export function restoreShift(raw) {
  try {
    const save = JSON.parse(raw);
    if (save?.version === 3) return newShift(restoredCollections(save, true));
    if (save?.version !== saveVersion) return newShift();
    const collections = restoredCollections(save);
    const state = restoreChapterFields(save);
    const checkpoint = restoreChapterFields(asObject(save.checkpoint));
    if (!state || !checkpoint || checkpoint.stage !== state.stage || checkpoint.phase !== 'arrival' || checkpoint.queue.length) {
      return newShift(collections);
    }
    for (const key of collectionKeys) delete checkpoint[key];
    Object.assign(state, collections, { checkpoint });
    if (state.water === 0 && state.phase !== 'end') endShift(state, 'dehydrated');
    return state;
  } catch {
    return newShift();
  }
}
