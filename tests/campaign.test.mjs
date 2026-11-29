import assert from 'node:assert/strict';
import test from 'node:test';
import { chapters, gear, numberNotes, outcomes, supplies } from '../src/campaign-data.mjs';
import {
  amountSubmitted, beginRecovery, buy, canAttemptStrange, chooseBanter, chooseEvent, clueDigits,
  completeChapter, continueScene, currentChapter, currentScene, enterHiddenBand, inspectBay,
  liveSpectrum, machineView, newShift, observeTime, partToRepair, repairStep, requiredSignals, restoreShift,
  signalReading, startCapture, startShift, submitSignals, tuneComplete, tuneDial, useItem,
} from '../src/campaign.mjs';

function playScenes(state, mouth = false) {
  let remaining = 90;
  while (state.queue.length && remaining-- > 0) {
    const scene = currentScene(state);
    assert.ok(scene, `unresolved stage ${state.stage + 1} scene: ${JSON.stringify(state.queue[0])}`);
    assert.ok(scene.choice ? chooseBanter(state, Number(mouth)) : continueScene(state));
  }
  assert.equal(state.queue.length, 0);
}

function begin() {
  const state = newShift();
  state.options.reduced = true;
  assert.equal(startShift(state), true);
  playScenes(state);
  return state;
}

function fixReceiver(state) {
  while (state.phase === 'repair') {
    const part = partToRepair(state);
    assert.ok(inspectBay(state, state.module));
    const solutions = part.kind === 'choice' ? part.steps.slice(0, 1) : part.steps;
    for (const step of solutions) assert.notEqual(repairStep(state, step), 'wrong');
  }
  playScenes(state);
}

function record(state, key) {
  const peak = liveSpectrum(state).find(item => item.key === key);
  assert.ok(peak, `missing ${key} in chapter ${state.stage + 1}`);
  assert.ok(tuneDial(state, peak.position));
  assert.equal(startCapture(state), 'tracking');
  for (let t = 0; t < 150 && state.lock; t++) {
    const signal = liveSpectrum(state).find(item => item.key === key);
    assert.ok(tuneDial(state, signal.position));
    observeTime(state, .125);
  }
  assert.equal(state.lock, null);
  playScenes(state);
}

function conductShift(strategy) {
  const state = begin();
  let money = 0;
  for (let stage = 0; stage < chapters.length; stage++) {
    assert.equal(state.stage, stage);
    if (strategy === 'true') {
      for (const id of ['flask', 'knob', 'headphones', 'turbine', 'antenna', 'decoder', 'compass']) buy(state, id);
      playScenes(state);
    }
    if (state.water <= 60) {
      if (!state.stock.ice && !state.stock.water) buy(state, 'water');
      useItem(state, state.stock.ice ? 'ice' : 'water');
    }
    if (state.san <= 45 && buy(state, 'mint')) useItem(state, 'mint');
    if (currentChapter(state).choice === 'leak') {
      assert.ok(chooseEvent(state, strategy === 'true' ? 'protect' : 'drink'));
      playScenes(state);
    }
    fixReceiver(state);
    if (stage === 7) {
      if (strategy === 'hidden') {
        for (const note of numberNotes.filter(note => !state.clues.includes(note.id))) {
          assert.ok(beginRecovery(state, note.id));
          record(state, `recovery.${note.id}`);
        }
      }
      const attempt = strategy === 'true';
      assert.equal(canAttemptStrange(state), attempt);
      assert.ok(chooseEvent(state, attempt ? 'attempt' : 'skip'));
      playScenes(state);
    }
    for (const key of requiredSignals(state)) record(state, key);
    if (stage === 7 && strategy === 'true') record(state, 'strange.original');
    assert.ok(tuneComplete(state));
    money += submitSignals(state).paid;
    if (stage >= 8 && strategy === 'true') {
      buy(state, 'compass');
      playScenes(state);
    }
    assert.ok(completeChapter(state));
    playScenes(state);
    if (stage === 9) {
      if (strategy === 'hidden') {
        assert.equal(enterHiddenBand(state, '2874170311420'), false);
        assert.ok(enterHiddenBand(state, clueDigits()));
      } else assert.ok(chooseEvent(state, 'broadcast'));
      playScenes(state);
    }
  }
  return { state, money };
}

test('latest design content is playable in ten chapters, with exact shop inventory and economy', () => {
  assert.deepEqual(chapters.filter(chapter => chapter.review).map(chapter => chapters.indexOf(chapter) + 1), [3, 6, 9]);
  assert.equal(chapters.reduce((time, chapter) => time + chapter.targetMinutes, 0), 43.5);
  assert.equal(supplies.length, 5);
  assert.equal(gear.length, 7);
  assert.equal(gear.reduce((n, item) => n + item.price, 0), 1020);
  assert.equal(chapters.flatMap(chapter => chapter.art).length, 14);
  assert.equal(Object.values(outcomes).flatMap(end => end.art).length, 6);
});

test('first shift needs real repair, tracking and the first signed handoff', () => {
  const state = begin();
  const startingWater = state.water;
  observeTime(state, 20);
  assert.ok(state.water < startingWater);
  assert.equal(state.phase, 'repair');
  assert.equal(inspectBay(state, 1), false);
  assert.ok(inspectBay(state, 0));
  assert.equal(repairStep(state, '短接 TEST'), 'wrong');
  assert.equal(state.repairStep, 0);
  fixReceiver(state);
  observeTime(state, 20);
  assert.equal(Object.keys(state.records).length, 0);
  for (const key of requiredSignals(state)) record(state, key);
  assert.equal(completeChapter(state), false);
  const receipt = submitSignals(state);
  assert.equal(receipt.accepted, 2);
  assert.ok(receipt.paid > 100);
  assert.deepEqual(submitSignals(state), { accepted: 0, paid: 0 });
  assert.ok(completeChapter(state));
});

test('schematic repair progress and already-earned data survive reload without an offline drain', () => {
  const state = begin();
  assert.ok(inspectBay(state, 0));
  const first = partToRepair(state).steps[0];
  assert.equal(repairStep(state, first), 'progress');
  const restored = restoreShift(JSON.stringify(state));
  assert.equal(restored.water, state.water);
  assert.equal(restored.repairStep, 1);
  assert.equal(restored.openBay, true);
});

test('an interference peak never becomes a submitted signal', () => {
  const state = begin();
  Object.assign(state, { stage: 4, phase: 'tune', module: 2 });
  const noise = liveSpectrum(state).find(item => item.kind === 'noise');
  tuneDial(state, noise.position);
  assert.equal(signalReading(state).status, 'noise');
  assert.equal(startCapture(state), 'noise');
  assert.equal(state.lock, null);
  assert.deepEqual(state.records, {});
  assert.ok(state.gallery.includes('glitch'));
});

test('a timed check counts only delivered signals, grants cold water on success and stops on the third strike', () => {
  const state = begin();
  for (const stage of [2, 5, 8]) {
    Object.assign(state, { stage, work: 0, phase: 'tune', water: 100 });
    observeTime(state, currentChapter(state).review.deadline);
    playScenes(state);
  }
  assert.equal(state.warnings, 3);
  assert.equal(state.result, 'bad');
  assert.equal(state.water, 0);
  assert.equal(state.discovered.length, 1);
});

test('dehydration alone ends an otherwise unmarked shift', () => {
  const state = begin();
  state.water = .01;
  observeTime(state, 1);
  assert.equal(state.result, 'bad');
  assert.equal(state.warnings, 0);
  assert.equal(state.phase, 'end');
});

for (const expected of ['normal', 'true', 'hidden']) {
  test(`${expected} emerges from a fresh shift with real actions and ten chapters`, () => {
    const { state, money } = conductShift(expected);
    assert.equal(state.phase, 'end');
    assert.equal(state.result, expected);
    assert.ok(amountSubmitted(state) >= 30);
    assert.ok(Object.values(state.reviews).every(review => review.passed));
    assert.ok(money >= 1350 && money <= 1650, `income ${money}`);
    assert.equal(restoreShift(JSON.stringify(state)).result, expected);
    if (expected === 'true') {
      assert.equal(state.owned.length, 7);
      assert.ok(state.clearance);
      assert.ok(machineView(state).golden);
      assert.ok(state.capturedStrange);
    }
    if (expected === 'hidden') assert.equal(state.clues.length, 4);
  });
}
