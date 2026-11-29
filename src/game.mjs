import { endings, stages } from './story.mjs';

export const saveKey = 'longnight-radio:observatory:v1';
export const totalRecords = stages.reduce((sum, stage) => sum + stage.records.length, 0);
export const routes = ['normal', 'bad', 'quiet', 'true'];
const byId = new Set(stages.flatMap(stage => stage.records.map(record => record.id)));
const phases = ['repair', 'tune', 'capture', 'story', 'done'];
const decisionStages = stages.flatMap((stage, index) => stage.decision ? [index] : []);
const maxOffline = 12 * 60 * 60;
const bound = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const numeric = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const int = (value, low, high) => Math.floor(bound(numeric(value, low), low, high));

export function newGame(at = Date.now()) {
  return {
    version: 1, tutorialDone: false, stage: 0, phase: 'repair', elapsed: 0,
    module: 0, armed: false, tuning: .47, tuneHold: 0, record: 0,
    choices: {}, archive: [], discovered: [], checkpoints: {},
    auto: true, sound: false, reduced: false, lastAt: at, replay: false,
  };
}

const validOption = (index, option) => stages[index].decision?.options.some(item => item.id === option);
function cleanChoices(raw) {
  return Object.fromEntries(decisionStages.flatMap(index => validOption(index, raw?.[index]) ? [[index, raw[index]]] : []));
}

export function restoreSave(raw, at = Date.now()) {
  try {
    const value = JSON.parse(raw);
    if (value?.version !== 1) return newGame(at);
    const stage = int(value.stage, 0, stages.length - 1);
    const phase = phases.includes(value.phase) ? value.phase : 'repair';
    const archive = Array.isArray(value.archive) ? [...new Set(value.archive.filter(id => byId.has(id)))] : [];
    const discovered = Array.isArray(value.discovered) ? [...new Set(value.discovered.filter(id => routes.includes(id)))] : [];
    const checkpoints = Object.fromEntries(decisionStages.flatMap(index =>
      value.checkpoints?.[index] ? [[index, cleanChoices(value.checkpoints[index])]] : []));
    const choices = cleanChoices(value.choices);
    return {
      version: 1, tutorialDone: value.tutorialDone === true,
      stage, phase, elapsed: bound(numeric(value.elapsed), 0, 130),
      module: int(value.module, 0, stages[stage].bands.length - (phase === 'repair' ? 1 : 0)),
      armed: value.armed === true, tuning: bound(numeric(value.tuning, .47)),
      tuneHold: bound(numeric(value.tuneHold), 0, 4.5), record: int(value.record, 0, stages[stage].records.length),
      choices, archive, discovered, checkpoints,
      auto: value.auto !== false, sound: value.sound === true, reduced: value.reduced === true,
      lastAt: Math.min(at, numeric(value.lastAt, at)), replay: value.replay === true,
    };
  } catch {
    return newGame(at);
  }
}

export function outcome(choices) {
  const [filter, review, reply] = decisionStages.map(index => choices[index]);
  if (reply === 'override' || (review === 'rush' && reply === 'reply')) return 'bad';
  if (filter === 'preserve' && review === 'verify' && reply === 'reply') return 'true';
  if (reply === 'listen') return 'quiet';
  return 'normal';
}

export function activeStage(state) {
  return stages[state.stage];
}

function establishStage(state, index) {
  Object.assign(state, {
    stage: index, phase: 'repair', elapsed: 0, module: 0, record: 0, armed: false,
    tuning: bound(stages[index].target + (index % 2 === 0 ? -.36 : .36)),
    tuneHold: 0,
  });
}

export function finishTutorial(state, now) {
  if (state.tutorialDone) return;
  state.tutorialDone = true;
  state.lastAt = now;
  establishStage(state, 0);
}

export function tolerance(index) {
  return Math.max(.034, .147 - index * .012);
}

export function isLocked(state) {
  return Math.abs(state.tuning - activeStage(state).target) <= tolerance(state.stage) + .00001;
}

export function signalStrength(state) {
  const delta = Math.abs(state.tuning - activeStage(state).target);
  return bound(1 - delta * (state.stage >= 6 ? 2.65 : 2.2));
}

export function phaseLength(state) {
  if (state.phase === 'repair') return (7.2 + state.stage * .9 + state.module * 1.8) * (state.replay ? .53 : 1);
  if (state.phase === 'tune') return 2.3 + state.stage * .20;
  if (state.phase === 'capture') {
    const active = activeStage(state).records[state.record];
    if (!active) return 0;
    if (state.replay && state.archive.includes(active.id)) return 1.8;
    return state.record === 0 ? 3.4 + state.stage * .38
      : 6.1 + state.stage * .69 + (active.type === 'mystery' ? 2 : 0);
  }
  if (state.phase === 'story' && !activeStage(state).decision) return state.replay ? 1.2 : 4;
  return 0;
}

export function progressOf(state) {
  const total = phaseLength(state);
  return total ? bound(state.elapsed / total) : state.phase === 'done' ? 1 : 0;
}

export function pulseRepair(state, index) {
  if (state.phase !== 'repair' || index !== state.module) return false;
  state.armed = true;
  state.elapsed = Math.min(phaseLength(state) - .065, state.elapsed + phaseLength(state) * .36);
  return true;
}

export function setTuning(state, value, assisted = false) {
  if (state.phase !== 'tune' || !Number.isFinite(value)) return false;
  state.tuning = bound(value);
  state.tuneHold = assisted ? 0 : 4.5;
  if (!isLocked(state)) state.elapsed = 0;
  return true;
}

export function captureSignal(state) {
  if (state.phase !== 'tune' || !isLocked(state)) return false;
  state.phase = 'capture';
  state.elapsed = 0;
  return true;
}

function enterInterlude(state, notices) {
  state.phase = 'story';
  const stage = activeStage(state);
  if (stage.decision) state.checkpoints[state.stage] = { ...state.choices };
  notices.push({ kind: stage.decision ? 'choice' : 'stage-clear', stage: state.stage });
}

function finishStage(state, notices) {
  if (state.stage + 1 < stages.length) {
    establishStage(state, state.stage + 1);
    notices.push({ kind: 'stage', stage: state.stage });
  } else {
    state.phase = 'done';
    const ending = outcome(state.choices);
    if (!state.discovered.includes(ending)) state.discovered.push(ending);
    notices.push({ kind: 'ending', ending });
  }
}

export function submitChoice(state, option) {
  if (state.phase !== 'story' || !validOption(state.stage, option)) return [];
  state.choices[state.stage] = option;
  const notices = [{ kind: 'choice-made', stage: state.stage, option }];
  finishStage(state, notices);
  return notices;
}

export function rewind(state, index, now) {
  const checkpoint = state.checkpoints[index];
  if (!state.discovered.length || !checkpoint || !decisionStages.includes(index)) return false;
  state.lastAt = now;
  state.replay = true;
  state.choices = { ...checkpoint };
  establishStage(state, index);
  state.phase = 'story';
  state.module = activeStage(state).bands.length;
  state.record = activeStage(state).records.length;
  return true;
}

export function restart(state, now) {
  state.lastAt = now;
  state.replay = state.discovered.length > 0;
  state.choices = {};
  establishStage(state, 0);
}

function consume(state, remaining) {
  const need = Math.max(0, phaseLength(state) - state.elapsed);
  const seconds = Math.min(need, remaining);
  state.elapsed += seconds;
  return { remaining: remaining - seconds, finished: seconds >= need - .00001 };
}

function approachLock(state, seconds) {
  if (isLocked(state)) return seconds;
  const held = Math.min(seconds, state.tuneHold);
  state.tuneHold -= held;
  seconds -= held;
  if (!state.auto) return 0;
  const target = activeStage(state).target;
  const distance = Math.abs(state.tuning - target);
  const speed = state.replay ? .14 : .069 - state.stage * .0022;
  const toLock = Math.max(0, (distance - tolerance(state.stage) + .00003) / speed);
  const used = Math.min(toLock, seconds);
  const step = Math.min(distance, used * speed);
  state.tuning += Math.sign(target - state.tuning) * step;
  return toLock <= seconds ? seconds - toLock : 0;
}

export function advance(state, now) {
  if (now <= state.lastAt) return [];
  let remaining = Math.min(maxOffline, (now - state.lastAt) / 1000);
  state.lastAt = now;
  if (!state.tutorialDone) return [];
  const notices = [];

  while (remaining > .00001) {
    if (state.phase === 'done' || state.phase === 'story' && activeStage(state).decision) break;
    if (state.phase === 'repair' && !state.auto && !state.armed) break;
    if (state.phase === 'tune') {
      remaining = approachLock(state, remaining);
      if (remaining <= .00001 || !state.auto) break;
    }

    const result = consume(state, remaining);
    remaining = result.remaining;
    if (!result.finished) break;
    state.elapsed = 0;

    switch (state.phase) {
      case 'repair':
        notices.push({ kind: 'repair', module: state.module });
        state.module += 1;
        state.armed = false;
        if (state.module === activeStage(state).bands.length) state.phase = 'tune';
        break;
      case 'tune':
        captureSignal(state);
        break;
      case 'capture': {
        const record = activeStage(state).records[state.record];
        if (record && !state.archive.includes(record.id)) state.archive.push(record.id);
        if (record) notices.push({ kind: 'record', record, stage: state.stage });
        state.record += 1;
        if (state.record >= activeStage(state).records.length) enterInterlude(state, notices);
        break;
      }
      case 'story':
        finishStage(state, notices);
        break;
    }
  }
  return notices;
}

export function machineSnapshot(state) {
  const chapter = activeStage(state);
  return {
    frequency: chapter.frequency, tuning: state.tuning, target: chapter.target, progress: progressOf(state),
    stage: state.stage, phase: state.phase, currentRepair: state.phase === 'repair' ? state.module : -1,
    repairs: Array.from({ length: 3 }, (_, i) => i < state.module ? 1 : i === state.module && state.phase === 'repair' ? progressOf(state) : 0),
    locked: isLocked(state), strength: signalStrength(state), activeBands: chapter.bands.length,
  };
}

export function currentEnding(state) {
  return state.phase === 'done' ? endings[outcome(state.choices)] : null;
}
