import { endings, stages } from './story.mjs';
import { repairExercise, spectrumFor, spectrumReading } from './workbench.mjs';

export const legacySaveKey = 'longnight-radio:observatory:v1';
export const saveKey = 'longnight-radio:observatory:v2';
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
    version: 2, tutorialDone: false, stage: 0, phase: 'repair', elapsed: 0,
    module: 0, inspecting: false, captured: [], tuning: .47, tuneHold: 0, record: 0,
    choices: {}, archive: [], discovered: [], checkpoints: {},
    auto: false, sound: false, reduced: false, lastAt: at, replay: false,
  };
}

const validOption = (index, option) => stages[index].decision?.options.some(item => item.id === option);
function cleanChoices(raw) {
  return Object.fromEntries(decisionStages.flatMap(index => validOption(index, raw?.[index]) ? [[index, raw[index]]] : []));
}

export function restoreSave(raw, at = Date.now()) {
  try {
    const value = JSON.parse(raw);
    if (value?.version !== 1 && value?.version !== 2) return newGame(at);
    const stage = int(value.stage, 0, stages.length - 1);
    const phase = phases.includes(value.phase) ? value.phase : 'repair';
    const archive = Array.isArray(value.archive) ? [...new Set(value.archive.filter(id => byId.has(id)))] : [];
    const discovered = Array.isArray(value.discovered) ? [...new Set(value.discovered.filter(id => routes.includes(id)))] : [];
    const checkpoints = Object.fromEntries(decisionStages.flatMap(index =>
      value.checkpoints?.[index] ? [[index, cleanChoices(value.checkpoints[index])]] : []));
    const choices = cleanChoices(value.choices);
    const carriers = spectrumFor(stage).filter(peak => peak.kind === 'carrier').map(peak => peak.index);
    const captured = ['capture', 'story', 'done'].includes(phase) ? carriers :
      phase === 'tune' && Array.isArray(value.captured)
        ? [...new Set(value.captured.filter(index => carriers.includes(index)))].slice(0, carriers.length - 1) : [];
    return {
      version: 2, tutorialDone: value.tutorialDone === true,
      stage, phase, elapsed: bound(numeric(value.elapsed), 0, 130),
      module: int(value.module, 0, stages[stage].bands.length - (phase === 'repair' ? 1 : 0)),
      inspecting: value.version === 2 && phase === 'repair' && value.inspecting === true, captured,
      tuning: bound(numeric(value.tuning, .47)),
      tuneHold: bound(numeric(value.tuneHold), 0, 4.5), record: int(value.record, 0, stages[stage].records.length),
      choices, archive, discovered, checkpoints,
      auto: value.version === 2 && value.auto === true, sound: value.sound === true, reduced: value.reduced === true,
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
    stage: index, phase: 'repair', elapsed: 0, module: 0, record: 0, inspecting: false, captured: [],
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

export function captureStatus(state) {
  const { peak, difference } = spectrumReading(state.stage, state.tuning);
  if (!peak || difference > peak.width + .00001) return 'search';
  if (peak.kind === 'noise') return 'noise';
  if (state.captured.includes(peak.index)) return 'recorded';
  return 'locked';
}

export function isLocked(state) {
  return captureStatus(state) === 'locked';
}

export function phaseLength(state) {
  if (state.phase === 'capture') return state.record === 0 ? .5 : .85;
  if (state.phase === 'story' && !activeStage(state).decision) return 1.8;
  return 0;
}

export function progressOf(state) {
  const total = phaseLength(state);
  if (total) return bound(state.elapsed / total);
  if (state.phase === 'repair') return state.module / activeStage(state).bands.length;
  if (state.phase === 'tune') return state.captured.length / spectrumFor(state.stage).filter(peak => peak.kind === 'carrier').length;
  return state.phase === 'done' ? 1 : 0;
}

export function inspectRepair(state, index) {
  if (state.phase !== 'repair' || index !== state.module) return false;
  state.inspecting = true;
  return true;
}

export function applyRepair(state, option) {
  if (state.phase !== 'repair' || !state.inspecting) return false;
  const exercise = repairExercise(state.stage, state.module);
  if (option !== exercise.answer) return false;
  state.module += 1;
  state.inspecting = false;
  state.elapsed = 0;
  if (state.module === activeStage(state).bands.length) state.phase = 'tune';
  return true;
}

export function setTuning(state, value) {
  if (state.phase !== 'tune' || !Number.isFinite(value)) return false;
  state.tuning = bound(value);
  state.tuneHold = 4.5;
  return true;
}

export function captureSignal(state) {
  if (state.phase !== 'tune' || !isLocked(state)) return false;
  state.captured.push(spectrumReading(state.stage, state.tuning).peak.index);
  state.captured.sort((first, second) => first - second);
  if (spectrumFor(state.stage).some(peak => peak.kind === 'carrier' && !state.captured.includes(peak.index))) {
    state.tuneHold = 0;
    return true;
  }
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
  state.captured = spectrumFor(index).filter(peak => peak.kind === 'carrier').map(peak => peak.index);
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

function sweepToCarrier(state, seconds) {
  if (!state.auto || isLocked(state)) return;
  const held = Math.min(seconds, state.tuneHold);
  state.tuneHold -= held;
  const next = spectrumFor(state.stage).find(peak => peak.kind === 'carrier' && !state.captured.includes(peak.index));
  if (!next) return;
  const distance = next.position - state.tuning;
  state.tuning += Math.sign(distance) * Math.min(Math.abs(distance), (seconds - held) * .18);
}

export function advance(state, now) {
  if (now <= state.lastAt) return [];
  let remaining = Math.min(maxOffline, (now - state.lastAt) / 1000);
  state.lastAt = now;
  if (!state.tutorialDone) return [];
  const notices = [];

  while (remaining > .00001) {
    if (state.phase === 'done' || state.phase === 'story' && activeStage(state).decision) break;
    if (state.phase === 'repair') break;
    if (state.phase === 'tune') {
      sweepToCarrier(state, remaining);
      break;
    }

    const result = consume(state, remaining);
    remaining = result.remaining;
    if (!result.finished) break;
    state.elapsed = 0;

    switch (state.phase) {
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
  const spectrum = spectrumFor(state.stage);
  const status = captureStatus(state);
  return {
    frequency: chapter.frequency, tuning: state.tuning, target: chapter.target, progress: progressOf(state),
    stage: state.stage, phase: state.phase, currentRepair: state.phase === 'repair' ? state.module : -1,
    repairs: Array.from({ length: 3 }, (_, i) => Number(i < state.module)),
    inspecting: state.inspecting, spectrum, captured: state.captured,
    locked: status === 'locked', status, strength: spectrumReading(state.stage, state.tuning).strength,
    carriers: spectrum.filter(peak => peak.kind === 'carrier').length,
  };
}

export function currentEnding(state) {
  return state.phase === 'done' ? endings[outcome(state.choices)] : null;
}
