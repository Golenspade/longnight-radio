import assert from 'node:assert/strict';
import test from 'node:test';
import {
  activeStage, advance, captureSignal, currentEnding, finishTutorial,
  isLocked, machineSnapshot, newGame, phaseLength, progressOf,
  pulseRepair, restart, restoreSave, rewind, setTuning, submitChoice, totalRecords,
} from '../src/game.mjs';
import { endings, stages, tutorial } from '../src/story.mjs';

const initialTime = 1_800_000_000_000;
const offlineInterval = 14 * 60 * 60 * 1000;
const fullArchive = stages.flatMap(stage => stage.records.map(record => record.id));
const choicesAt = [2, 5, 8];
const expectedArchiveSizes = [20, 41, 64];

function lapse(state, milliseconds = offlineInterval) {
  return advance(state, state.lastAt + milliseconds);
}

function begin() {
  const state = newGame(initialTime);
  finishTutorial(state, initialTime);
  return state;
}

function finishRoute(state, selections) {
  const allNotices = [];
  for (const [stage, option] of Object.entries(selections)) {
    const notices = lapse(state);
    allNotices.push(...notices);
    assert.deepEqual(notices.at(-1), { kind: 'choice', stage: Number(stage) });
    assert.deepEqual(
      submitChoice(state, option).map(notice => notice.kind),
      ['choice-made', 'stage'],
    );
  }
  allNotices.push(...lapse(state));
  assert.equal(state.phase, 'done');
  return allNotices;
}

test('ten stages and four tutorial exchanges, with 72 independently archived records', () => {
  assert.equal(stages.length, 10);
  assert.equal(new Set(stages.map(stage => stage.id)).size, 10);
  assert.equal(tutorial.length, 4);
  assert.ok(tutorial.every(item => item.speaker === '折影' && item.text));
  assert.deepEqual(stages.map(stage => stage.bands.length), [1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
  assert.deepEqual(stages.map(stage => stage.records.length), [6, 7, 7, 7, 7, 7, 7, 8, 8, 8]);
  assert.equal(totalRecords, 72);
  assert.equal(new Set(fullArchive).size, 72);
  assert.equal(new Set(stages.flatMap(stage => stage.records.map(record => record.text))).size, 72);

  const state = begin();
  const notices = finishRoute(state, { 2: 'preserve', 5: 'verify', 8: 'reply' });
  assert.deepEqual(notices.filter(item => item.kind === 'record').map(item => item.record.id), fullArchive);
  assert.deepEqual(state.archive, fullArchive);
});

test('offline time cannot skip the tutorial or decide at any of the three checkpoints', () => {
  const state = newGame(initialTime);
  assert.deepEqual(lapse(state), []);
  assert.equal(state.tutorialDone, false);
  assert.deepEqual(state.archive, []);
  finishTutorial(state, state.lastAt);

  for (const [index, stage] of choicesAt.entries()) {
    const notices = lapse(state);
    assert.deepEqual(notices.at(-1), { kind: 'choice', stage });
    assert.equal(state.stage, stage);
    assert.equal(state.phase, 'story');
    assert.equal(state.archive.length, expectedArchiveSizes[index]);
    assert.equal(Object.hasOwn(state.choices, stage), false);
    assert.deepEqual(state.checkpoints[stage], state.choices);
    const beforeWait = structuredClone(state);
    assert.deepEqual(lapse(state), []);
    assert.deepEqual({ ...state, lastAt: beforeWait.lastAt }, beforeWait);
    assert.deepEqual(submitChoice(state, 'unknown-option'), []);
    assert.equal(rewind(state, stage, state.lastAt), false);
    submitChoice(state, activeStage(state).decision.options[0].id);
  }
  assert.deepEqual(lapse(state).at(-1), { kind: 'ending', ending: 'true' });
});

for (const [route, preserve, verify, reply] of [
  ['normal', 'filter', 'verify', 'reply'],
  ['bad', 'preserve', 'verify', 'override'],
  ['bad', 'preserve', 'rush', 'reply'],
  ['quiet', 'filter', 'rush', 'listen'],
  ['true', 'preserve', 'verify', 'reply'],
]) {
  test(`fresh game reaches ${route} via ${preserve}, ${verify}, ${reply}, with all 72 records`, () => {
    const state = begin();
    assert.equal(currentEnding(state), null);
    const notices = finishRoute(state, { 2: preserve, 5: verify, 8: reply });
    assert.deepEqual(notices.at(-1), { kind: 'ending', ending: route });
    assert.deepEqual(state.discovered, [route]);
    assert.equal(currentEnding(state), endings[route]);
    assert.deepEqual(state.archive, fullArchive);
    assert.deepEqual(lapse(state), []);
  });
}

test('rewinding opens the pending checkpoint, retains earlier choices and never discards the collection', () => {
  const state = begin();
  finishRoute(state, { 2: 'preserve', 5: 'verify', 8: 'reply' });
  assert.equal(rewind(state, 4, state.lastAt), false);
  assert.equal(rewind(state, 8, state.lastAt), true);
  assert.equal(state.replay, true);
  assert.equal(state.phase, 'story');
  assert.deepEqual(state.choices, { 2: 'preserve', 5: 'verify' });
  assert.deepEqual(state.archive, fullArchive);
  assert.deepEqual(state.discovered, ['true']);
  assert.deepEqual(lapse(state), []);
  assert.deepEqual(submitChoice(state, 'listen').at(-1), { kind: 'stage', stage: 9 });
  assert.deepEqual(lapse(state).at(-1), { kind: 'ending', ending: 'quiet' });
  assert.deepEqual(state.archive, fullArchive);
  assert.deepEqual(state.discovered, ['true', 'quiet']);

  assert.equal(rewind(state, 5, state.lastAt), true);
  assert.deepEqual(state.choices, { 2: 'preserve' });
  submitChoice(state, 'rush');
  assert.deepEqual(lapse(state).at(-1), { kind: 'choice', stage: 8 });
  assert.deepEqual(state.checkpoints[8], { 2: 'preserve', 5: 'rush' });
  submitChoice(state, 'reply');
  assert.deepEqual(lapse(state).at(-1), { kind: 'ending', ending: 'bad' });

  restart(state, state.lastAt);
  assert.equal(state.phase, 'repair');
  assert.equal(state.stage, 0);
  assert.equal(state.replay, true);
  assert.deepEqual(state.choices, {});
  assert.deepEqual(state.discovered, ['true', 'quiet', 'bad']);
  assert.deepEqual(state.archive, fullArchive);
});

test('manual path requires the correct module and an in-tolerance manual capture', () => {
  const state = begin();
  state.auto = false;
  assert.deepEqual(lapse(state), []);
  assert.equal(pulseRepair(state, 1), false);
  assert.equal(progressOf(state), 0);
  assert.equal(pulseRepair(state, 0), true);
  assert.ok(progressOf(state) > 0);
  assert.deepEqual(lapse(state, Math.ceil(phaseLength(state) * 1000)), [{ kind: 'repair', module: 0 }]);
  assert.equal(state.phase, 'tune');
  assert.deepEqual(machineSnapshot(state).repairs, [1, 0, 0]);
  assert.equal(isLocked(state), false);
  assert.equal(captureSignal(state), false);
  assert.equal(setTuning(state, Number.NaN), false);
  assert.equal(setTuning(state, activeStage(state).target), true);
  assert.equal(machineSnapshot(state).locked, true);
  assert.deepEqual(lapse(state), []);
  assert.equal(state.phase, 'tune');
  assert.equal(captureSignal(state), true);
  const notices = lapse(state, Math.ceil(phaseLength(state) * 1000));
  assert.deepEqual(notices.map(({ kind }) => kind), ['record']);
  assert.deepEqual(state.archive, [activeStage(state).records[0].id]);
});

test('backups round-trip records, choices, checkpoints, route state and options', () => {
  const state = begin();
  finishRoute(state, { 2: 'preserve', 5: 'verify', 8: 'reply' });
  rewind(state, 8, state.lastAt);
  state.auto = false;
  state.sound = true;
  state.reduced = true;
  const saved = JSON.stringify(state);
  const restored = restoreSave(saved, state.lastAt);
  assert.deepEqual(restored, state);
  assert.deepEqual(lapse(restored), []);
  assert.equal(restored.phase, 'story');
  assert.deepEqual(restored.choices, { 2: 'preserve', 5: 'verify' });
  assert.deepEqual(restored.archive, fullArchive);
});

test('unsupported and damaged backups recover without unknown IDs or impossible settings', () => {
  assert.deepEqual(restoreSave('{broken', initialTime), newGame(initialTime));
  assert.deepEqual(restoreSave('{"version":99}', initialTime), newGame(initialTime));
  const restored = restoreSave(JSON.stringify({
    ...newGame(initialTime), phase: 'unknown', stage: 999, module: 999,
    record: -2, tuning: 42, elapsed: -5, lastAt: initialTime + 15000,
    archive: [fullArchive[0], fullArchive[0], 'E73'], discovered: ['normal', 'fake', 'normal'],
    choices: { 1: 'preserve', 2: 'wrong', 5: 'verify', 8: 'listen' },
    checkpoints: { 0: { 2: 'filter' }, 8: { 2: 'preserve', 5: 'bad-key' } },
  }), initialTime);
  assert.equal(restored.phase, 'repair');
  assert.equal(restored.stage, 9);
  assert.equal(restored.module, 2);
  assert.equal(restored.record, 0);
  assert.equal(restored.tuning, 1);
  assert.equal(restored.elapsed, 0);
  assert.equal(restored.lastAt, initialTime);
  assert.deepEqual(restored.archive, [fullArchive[0]]);
  assert.deepEqual(restored.discovered, ['normal']);
  assert.deepEqual(restored.choices, { 5: 'verify', 8: 'listen' });
  assert.deepEqual(restored.checkpoints, { 8: { 2: 'preserve' } });
});
