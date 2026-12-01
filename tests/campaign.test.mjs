import assert from 'node:assert/strict';
import test from 'node:test';
import { chapters, outcomes } from '../src/campaign-data.mjs';
import {
  allCampaignRecords, amountSubmitted, buy, canCloseChapter, chooseBanter, chooseEvent, completeChapter,
  continueScene, currentChapter, currentScene, dialDrift, finishSceneAudio, finishScenePause, inspectBay,
  leaveShop, liveSpectrum, machineView, newShift, observeTime, partToRepair, pendingSignals, receiverGuide, releaseCapture,
  repairStep, requestedReview, requiredSignals, restoreShift, retryChapter, shopAvailable, signalReading,
  skipBanter, startCapture, startShift, submittedThisCycle, submitSignals, takeStageDirections, tuneComplete, tuneDial, useProp,
} from '../src/campaign.mjs';
import { kitCapacity } from '../src/prop-kit.mjs';

const reload = state => restoreShift(JSON.stringify(state));

function playScenes(state, { choose = {}, onScene = () => {}, stopAtNextChapter = false } = {}) {
  const stage = state.stage;
  for (let i = 0; state.queue.length && (!stopAtNextChapter || state.stage === stage); i += 1) {
    assert.ok(i < 100, 'the beat queue must finish');
    const scene = currentScene(state);
    assert.ok(scene, JSON.stringify(state.queue[0]));
    onScene(scene);
    if (scene.waitForAudio && !scene.audioFinished) {
      assert.equal(continueScene(state), false, 'dialogue waits for the audio');
      assert.equal(finishSceneAudio(state, 'unrelated', scene.page), false);
      assert.equal(finishSceneAudio(state, scene.id, scene.page), true);
    }
    if (scene.heldLine) {
      assert.equal(continueScene(state), false, 'dialogue waits for the silent beat');
      assert.equal(finishScenePause(state, scene.id, scene.page), true);
    }
    if (scene.choice) {
      const option = choose[scene.choice.id];
      if (scene.choice.optional && option === undefined) {
        assert.equal(skipBanter(state), true);
      } else {
        if (!scene.choice.optional) assert.equal(skipBanter(state), false);
        assert.equal(chooseBanter(state, option ?? 0), true);
      }
    } else {
      assert.equal(continueScene(state), true);
    }
  }
}

function repairChapter(state, options) {
  while (state.phase === 'repair') {
    playScenes(state, options);
    const part = partToRepair(state);
    assert.ok(inspectBay(state, state.module));
    const steps = part.kind === 'choice' ? [part.steps[0]] : part.kind === 'wire'
      ? part.steps.filter(action => !state.connected.includes(action)) : part.steps.slice(state.repairStep);
    for (const action of steps) {
      assert.ok(['fixed', 'progress'].includes(repairStep(state, action)));
    }
    if (part.completionAction) assert.equal(repairStep(state, part.completionAction), 'fixed');
  }
  playScenes(state, options);
  assert.equal(state.phase, 'tune');
}

function captureNext(state) {
  const next = () => receiverGuide(state, signalReading(state)).target;
  const target = next();
  assert.ok(target, 'the next authored station must be visible');
  assert.ok(tuneDial(state, target.position - dialDrift(state)));
  assert.equal(startCapture(state), 'tracking');
  for (let step = 0; state.lock && step < 200; step += 1) {
    if (target.drift) tuneDial(state, next().position - dialDrift(state));
    observeTime(state, .1);
  }
  assert.ok(state.records[target.key], target.key);
  return target.key;
}

test('authored action effects fire once on the held capture and each final repair without adding dialogue', () => {
  const capture = Object.assign(newShift(), { stage: 1, phase: 'tune' });
  const peak = receiverGuide(capture, signalReading(capture)).target;
  tuneDial(capture, peak.position - dialDrift(capture));
  assert.equal(startCapture(capture), 'tracking');
  observeTime(capture, .5);
  assert.equal(takeStageDirections(capture), undefined, 'the partial hold produces no capture effect');
  observeTime(capture, 10);
  assert.equal(currentScene(capture), null);
  const [event] = takeStageDirections(capture);
  assert.deepEqual([event.id, event.trigger, event.sfx], ['sync-early-archive', 'capture:1', ['capture', 'archive-sync']]);
  assert.equal(takeStageDirections(capture), undefined);

  const finalRepairCues = [
    ['clock-ready', 'clink'], ['first-review-clock', 'clink'], ['coolant-restored', 'clink'],
    ['crosstalk-repair-complete', 'clink'], ['second-review-clock', 'fan-slow'],
    ['low-band-ready', 'three-bays-ready'], ['auxiliary-lines-ready', 'calibration-chord'],
    ['final-review-clock', 'timer'], ['broadcast-lights-ready', 'broadcast-lights'],
  ];
  for (const [index, [id, sfx]] of finalRepairCues.entries()) {
    const stage = index + 2;
    const shift = Object.assign(newShift(), { stage });
    assert.ok(startShift(shift));
    playScenes(shift);
    if (stage === 2) assert.ok(leaveShop(shift));
    takeStageDirections(shift);
    for (const [index, part] of currentChapter(shift).repairs.entries()) {
      const final = index === currentChapter(shift).repairs.length - 1;
      assert.ok(inspectBay(shift, index));
      for (const step of part.kind === 'choice' ? part.steps.slice(0, 1) : part.steps) repairStep(shift, step);
      const events = takeStageDirections(shift) ?? [];
      assert.deepEqual(events.map(event => [event.id, event.trigger, event.sfx]), final ? [[id, 'work-ready', sfx]] : []);
      assert.equal(currentScene(shift), null, id);
      assert.equal(shift.reviewStarted, final && Boolean(currentChapter(shift).review), id);
      if (stage === 7) assert.equal(machineView(shift).lowBand, !final);
      assert.equal(takeStageDirections(shift), undefined);
      assert.equal(takeStageDirections(reload(shift)), undefined);
    }
  }
});

test('the review confession holds the previous shot and the deep-space excerpt holds its own audio page', () => {
  const review = Object.assign(newShift(), { stage: 6 });
  assert.ok(startShift(review));
  Object.assign(review, { phase: 'tune', queue: [{ id: 'second-review-pass', page: 1 }] });
  assert.equal(currentScene(review).direction.beat, 'backup-power');
  assert.equal(continueScene(review), true);
  const hold = currentScene(review);
  assert.equal(hold.minimumSeconds, 2);
  assert.equal(hold.direction.beat, 'backup-power');
  assert.equal(hold.heldLine.speaker, 'rookie');
  assert.equal(continueScene(review), false);
  assert.equal(continueScene(reload(review)), false);
  assert.equal(finishScenePause(review, hold.id, hold.page + 1), false);
  assert.equal(finishScenePause(review, hold.id, hold.page), true);
  assert.equal(finishScenePause(review, hold.id, hold.page), false);
  assert.equal(currentScene(review).direction.beat, 'confession');
  assert.equal(currentScene(reload(review)).heldLine, null);

  const contact = Object.assign(newShift(), { stage: 8, phase: 'tune', queue: [{ id: 'deep-space-peak', page: 0 }] });
  const recording = currentScene(contact);
  assert.equal(recording.recordKey, 'strange.4');
  assert.equal(recording.audioId, 'chu2u-2026-10-21-make-a-good-show');
  assert.equal(recording.waitForAudio, true);
  assert.equal(recording.pauseAfterAudio, 2);
  assert.equal(continueScene(contact), false);
  assert.equal(finishSceneAudio(contact, recording.id, recording.page), true);
  assert.equal(continueScene(contact), true);
  assert.match(currentScene(contact).line.text, /安静了两秒/);
  assert.equal(currentScene(contact).heldLine, null);
});

function conductShift({ failedStages = [], hat = 'none', stopBefore, choose = {}, hydrateAt = 57 } = {}) {
  const state = newShift();
  const trace = [];
  const options = { choose: { leak: 1, ...choose }, onScene(scene) {
    if (scene.choice?.id === 'photo') trace.push({ photoChoice: scene.choice.options.map(option => option.id) });
    if (scene.direction.beat === 'photo-reprise') trace.push({ photoReprise: scene.variant });
  } };
  assert.ok(startShift(state));
  for (let stage = 0; stage <= 10; stage += 1) {
    assert.equal(state.stage, stage);
    if (stage === stopBefore) return { state, trace };

    playScenes(state, options);
    if (state.phase === 'shop') {
      assert.equal(shopAvailable(state), true);
      assert.deepEqual(state.kit.slots, ['electrolyte']);
      assert.ok(leaveShop(state));
      playScenes(state, options);
    }
    if (shopAvailable(state) && state.water < hydrateAt) {
      if (!state.kit.slots.includes('electrolyte')) assert.ok(buy(state, 'electrolyte'));
      assert.ok(useProp(state, 'electrolyte'));
    }
    repairChapter(state, options);
    const failing = failedStages.includes(stage);
    if (failing && stage !== 9) {
      observeTime(state, currentChapter(state).review.deadline);
      assert.equal(state.reviews[currentChapter(state).id].passed, false);
      assert.equal(state.result, null);
      playScenes(state, options);
    }
    assert.equal(completeChapter(state), false);
    for (const [index, key] of requiredSignals(state).entries()) {
      const signFirst = currentChapter(state).signBeforeRecording?.[index + 1];
      if (signFirst) {
        const guide = receiverGuide(state, signalReading(state));
        assert.equal(guide.target, undefined);
        assert.equal(guide.signature, requiredSignals(state)[signFirst - 1]);
        assert.ok(!liveSpectrum(state).some(peak => peak.key === key));
        tuneDial(state, currentChapter(state).carriers[index].position - dialDrift(state));
        assert.equal(startCapture(state), 'idle');
        assert.equal(submitSignals(state, [requiredSignals(state)[signFirst - 1]]).accepted, 1);
        playScenes(state, options);
      }
      assert.equal(captureNext(state), key);
      playScenes(state, options);
    }
    assert.equal(tuneComplete(state), true);
    const handoff = !failing;
    if (stage < 3) assert.equal(canCloseChapter(state), false);
    if (handoff) {
      const expected = pendingSignals(state).length;
      assert.equal(submitSignals(state).accepted, expected);
      playScenes(state, options);
      assert.equal(submitSignals(state).accepted, 0);
    }
    if (currentChapter(state).review && !failing) {
      assert.ok(requestedReview(state));
      assert.equal(state.reviews[currentChapter(state).id].passed, true);
      playScenes(state, options);
    }
    if (stage === 9) {
      if (failing) {
        assert.ok(completeChapter(state), 'leaving must settle the last outstanding review');
        assert.equal(state.reviews[currentChapter(state).id].passed, false);
        assert.equal(state.result, null);
        assert.equal(state.stage, 9);
        playScenes(state, options);
      }
      assert.ok(shopAvailable(state), 'the final supply window follows review results');
      if (hat !== 'none') {
        assert.ok(buy(state, 'foil-hat'));
        assert.equal(useProp(state, 'foil-hat').action, 'foil-hat');
        if (hat === 'burned') assert.equal(useProp(state, 'foil-hat-worn').action, 'foil-hat-burnt');
      }
    }
    assert.ok(canCloseChapter(state));
    assert.equal(chooseEvent(state, 'broadcast'), false);
    const review = state.reviews[currentChapter(state).id];
    trace.push({ stage, records: state.working.length, signed: amountSubmitted(state), warnings: state.warnings,
      review: review ? { ...review } : null, water: Number(state.water.toFixed(2)), result: state.result });
    assert.ok(completeChapter(state));
    assert.equal(chooseEvent(state, 'broadcast'), false, 'the final briefing must finish first');
    if (state.stage === stage) playScenes(state, { ...options, stopAtNextChapter: true });
    if (stage >= 4) assert.equal(kitCapacity(state.kit), 4);
  }
  assert.equal(state.phase, 'choice');
  assert.equal(state.result, null);
  assert.equal(shopAvailable(state), false);
  assert.equal(buy(state, 'electrolyte'), false);
  assert.equal(useProp(state, 'foil-hat-worn'), null, 'the chance to burn ends in chapter 09');
  assert.equal(Object.keys(state.records).length, allCampaignRecords.length);
  assert.ok(chooseEvent(state, 'broadcast'));
  return { state, trace };
}

test('the data has the eleven authored stages, required records and exact timed reviews', () => {
  assert.deepEqual(chapters.map(chapter => chapter.stage), Array.from({ length: 11 }, (_, i) => i));
  assert.deepEqual(chapters.map(chapter => chapter.carriers.length), [1, 2, 2, 3, 3, 3, 4, 3, 4, 4, 4]);
  assert.deepEqual(chapters.filter(chapter => chapter.review).map(({ stage, review }) => [stage, review.deadline, review.quota]),
    [[3, 160, 6], [6, 174, 8], [9, 151, 8]]);
  assert.deepEqual(Object.keys(outcomes).sort(), ['bad', 'dehydrated', 'normal', 'true']);
  assert.ok(allCampaignRecords.every(record => !record.clue && !record.key.startsWith('recovery.')));
  assert.equal(allCampaignRecords.filter(record => record.drift).length, 1);
});

test('tutorial gates repairs, holds, signing, and the mandatory first encounter in authored order', () => {
  const state = newShift();
  const highlights = new Set();
  assert.deepEqual(state.kit.slots, []);
  assert.equal(shopAvailable(state), false);
  assert.equal(inspectBay(state, 0), false);
  assert.equal(startCapture(state), 'idle');
  assert.equal(startShift(state), true);
  assert.equal(startShift(state), false);
  playScenes(state, { onScene: scene => highlights.add(scene.highlight) });
  for (const highlight of ['water', 'san', 'stability']) assert.ok(highlights.has(highlight), highlight);
  assert.equal(inspectBay(state, 1), false);
  assert.equal(inspectBay(state, 0), true);
  const power = partToRepair(state);
  assert.equal(repairStep(state, power.completionAction), 'wrong');
  for (const action of power.steps) assert.equal(repairStep(state, action), 'progress');
  assert.equal(state.module, 0);
  assert.equal(inspectBay(state, 1), false);
  assert.equal(repairStep(state, power.completionAction), 'fixed');
  repairChapter(state, { onScene: scene => highlights.add(scene.highlight) });
  assert.ok(state.gallery.includes('opening'));
  const peak = liveSpectrum(state)[0];
  tuneDial(state, peak.position - dialDrift(state));
  assert.equal(startCapture(state), 'tracking');
  observeTime(state, 1);
  assert.equal(releaseCapture(state), true);
  observeTime(state, 15);
  assert.equal(state.records[peak.key], undefined);
  captureNext(state);
  assert.equal(currentScene(state).audioId, 'chu2u-debut');
  assert.equal(currentScene(state).waitForAudio, true);
  playScenes(state);
  assert.equal(completeChapter(state), false);
  assert.equal(submitSignals(state, [peak.key, peak.key]).accepted, 1);
  assert.equal(completeChapter(state), false);
  const choices = new Set();
  playScenes(state, { onScene: scene => { if (scene.choice) choices.add(scene.choice.optional); } });
  assert.deepEqual([...choices], [false]);
  assert.equal(shopAvailable(state), false);
  assert.ok(completeChapter(state));
  assert.equal(state.stage, 1);
});

test('review clock starts after repair, signed records alone count, and review reward auto-drinks at capacity', () => {
  const { state } = conductShift({ stopBefore: 3 });
  playScenes(state);
  observeTime(state, 31);
  assert.equal(state.work, 0);
  assert.equal(state.reviewStarted, false);
  assert.equal(requestedReview(state), false);

  repairChapter(state);
  assert.equal(state.reviewStarted, true);
  assert.equal(submittedThisCycle(state), 5);
  const key = captureNext(state);
  playScenes(state);
  assert.equal(submittedThisCycle(state), 5);
  assert.equal(requestedReview(state), false);
  assert.equal(submitSignals(state, [key]).accepted, 1);
  assert.equal(submittedThisCycle(state), 6);
  state.kit.slots = ['ice-fu', 'fault-lamp', 'virtual-b'];
  state.water = 40;
  assert.equal(requestedReview(state), true);
  assert.equal(state.water, 70);
  assert.equal(state.kit.slots.length, 3);
  playScenes(state);
  assert.equal(requestedReview(state), false);
  observeTime(state, 160);
  assert.equal(state.warnings, 0);
});

test('a timed check freezes its signed-record snapshot and preserves late submissions for payout', () => {
  const { state } = conductShift({ stopBefore: 3 });
  playScenes(state);
  repairChapter(state);
  captureNext(state);
  playScenes(state);
  observeTime(state, 130 - state.work - .01);
  assert.ok(!state.events.includes('review-hurry'));
  observeTime(state, .02);
  assert.equal(state.events.filter(event => event === 'review-hurry').length, 1);
  observeTime(state, 160 - state.work - .01);
  assert.equal(state.reviews['first-review'], undefined);
  observeTime(state, .02);
  assert.equal(state.work, 160);
  assert.deepEqual(state.reviews['first-review'], { passed: false, submitted: 5, required: 6 });
  assert.equal(state.result, null);
  playScenes(state);
  assert.equal(submitSignals(state).accepted, 1);
  assert.equal(state.reviews['first-review'].submitted, 5);
  assert.equal(requestedReview(state), false);
});

test('malformed repairs and wide crossfeed cannot issue records, and interrupted holds can re-align', () => {
  const { state } = conductShift({ stopBefore: 5 });
  playScenes(state);
  assert.ok(inspectBay(state, 0));
  assert.equal(repairStep(state, partToRepair(state).steps[1]), 'wrong');
  assert.equal(state.module, 0);
  repairChapter(state);
  const read = () => signalReading(state);
  const noise = liveSpectrum(state).find(peak => peak.kind === 'noise');
  const target = receiverGuide(state, read()).target;
  assert.ok(noise.width > target.width);
  tuneDial(state, noise.position - dialDrift(state));
  assert.equal(startCapture(state), 'noise');
  assert.ok(!state.lock);
  assert.deepEqual(state.working, []);
  tuneDial(state, target.position - dialDrift(state));
  assert.equal(startCapture(state), 'tracking');
  observeTime(state, 1);
  tuneDial(state, noise.position);
  observeTime(state, .5);
  assert.ok(state.lock.progress < 1);
  tuneDial(state, target.position - dialDrift(state));
  observeTime(state, state.lock.seconds);
  assert.ok(state.working.includes(target.key));
  assert.equal(state.working.length, 1);
});

test('leak branches and the overload and storm entry losses apply once', () => {
  const { state: leak } = conductShift({ stopBefore: 4 });
  Object.assign(leak, { water: 50, stability: 65 });
  playScenes(leak, { choose: { leak: 0 } });
  assert.deepEqual([leak.leak, leak.water, leak.stability], ['protect', 38, 77]);
  assert.ok(retryChapter(leak));
  Object.assign(leak, { water: 50, stability: 65 });
  playScenes(leak, { choose: { leak: 1 } });
  assert.deepEqual([leak.leak, leak.water, leak.stability], ['drink', 78, 35]);

  const { state: overload } = conductShift({ stopBefore: 6 });
  const beforeOverload = [overload.water, overload.stability];
  playScenes(overload);
  assert.deepEqual([overload.water, overload.stability], [beforeOverload[0] - 3, beforeOverload[1] - 20]);
  const loaded = reload(overload);
  assert.deepEqual([loaded.water, loaded.stability], [overload.water, overload.stability]);

  const { state: storm } = conductShift({ stopBefore: 7 });
  const beforeStorm = [storm.san, storm.stability];
  playScenes(storm);
  assert.deepEqual([storm.san, storm.stability], [beforeStorm[0] - 10, beforeStorm[1] - 12]);
  observeTime(storm, 10);
  assert.equal(storm.san, beforeStorm[0] - 11.5);
});

test('chapter retry through dehydration restores the checkpoint and keeps earlier earned evidence', () => {
  const { state } = conductShift({ stopBefore: 4 });
  const checkpoint = structuredClone(state.checkpoint);
  const known = [...state.known];
  state.water = 12;
  playScenes(state, { choose: { leak: 0 } });
  assert.equal(state.result, 'dehydrated');
  assert.equal(state.water, 0);
  assert.equal(state.stage, 4);
  assert.ok(!state.discovered.includes('bad'));
  const restored = reload(state);
  assert.equal(restored.result, 'dehydrated');
  playScenes(restored);
  assert.equal(retryChapter(restored), true);
  assert.equal(restored.phase, 'arrival');
  assert.equal(restored.water, checkpoint.water);
  assert.equal(restored.coins, checkpoint.coins);
  assert.deepEqual(restored.records, checkpoint.records);
  assert.deepEqual(restored.reviews, checkpoint.reviews);
  assert.deepEqual(restored.known, known);
  assert.ok(restored.discovered.includes('dehydrated'));
  assert.equal(restored.leak, null);
  playScenes(restored, { choose: { leak: 1 } });
  assert.ok(restored.water >= checkpoint.water);
  assert.equal(restored.leak, 'drink');
});

test('active work can dehydrate a fresh shift and retry makes the tutorial playable again', t => {
  const state = newShift();
  startShift(state);
  playScenes(state);
  observeTime(state, 3000);
  assert.equal(state.result, 'dehydrated');
  assert.equal(state.stage, 0);
  assert.equal(state.water, 0);
  const dead = { stage: state.stage, result: state.result, water: state.water, workTime: state.elapsed };
  playScenes(state);
  assert.ok(retryChapter(state));
  playScenes(state);
  assert.equal(state.water, 93);
  repairChapter(state);
  assert.equal(captureNext(state), 'tutorial.1');
  if (process.env.CHUXSA_TRACE === '1') {
    t.diagnostic(JSON.stringify({ dead, replayed: { stage: state.stage, result: state.result, record: state.working[0] } }));
  }
});

test('reload preserves partial repairs, active time, branching, and audio gates, without continuing a hold', () => {
  const state = newShift();
  startShift(state);
  playScenes(state);
  inspectBay(state, 0);
  repairStep(state, partToRepair(state).steps[0]);
  const partial = reload(state);
  assert.equal(partial.openBay, true);
  assert.deepEqual(partial.connected, state.connected);
  assert.equal(partial.repairStep, 1);
  assert.equal(repairStep(partial, partToRepair(partial).steps[1]), 'progress');
  const wiring = reload(partial);
  assert.equal(wiring.module, 0);
  assert.equal(wiring.connected.length, 2);
  repairChapter(wiring);
  tuneDial(wiring, liveSpectrum(wiring)[0].position);
  assert.equal(startCapture(wiring), 'tracking');
  observeTime(wiring, 1);
  const loaded = reload(wiring);
  assert.equal(loaded.elapsed, wiring.elapsed);
  assert.equal(loaded.water, wiring.water);
  assert.equal(loaded.lock, null);
  captureNext(loaded);
  const withAudio = reload(loaded);
  const scene = currentScene(withAudio);
  assert.equal(scene.audioId, 'chu2u-debut');
  assert.equal(continueScene(withAudio), false);
  finishSceneAudio(withAudio, scene.id, scene.page);
  assert.equal(continueScene(reload(withAudio)), true);
});

test('v3 migration retains compatible collection evidence and settings and applies the new tutorial flow', () => {
  const saved = restoreShift(JSON.stringify({
    version: 3, stage: 9, phase: 'choice', water: 0, warnings: 3, kit: { slots: ['foil-hat-burnt'] },
    clues: ['dispatch', 'page'], owned: ['decoder'], discovered: ['hidden', 'true'],
    known: ['first-watch.1', 'first-watch.2', 'blue-counter.4', 'airwaves.4'], gallery: ['opening', 'code'],
    heardRadio: ['earlier-listen'], options: { sound: false, reduced: true },
  }));
  assert.equal(saved.version, 4);
  assert.equal(saved.stage, 0);
  assert.equal(saved.result, null);
  assert.equal(saved.warnings, 0);
  assert.deepEqual(saved.kit.slots, []);
  assert.deepEqual(saved.known, ['tutorial.1', 'first-watch.2', 'airwaves.3']);
  assert.deepEqual(saved.discovered, []);
  assert.deepEqual(saved.gallery, ['opening']);
  assert.deepEqual(saved.heardRadio, ['earlier-listen']);
  assert.deepEqual(saved.options, { sound: false, reduced: true });
  assert.ok(startShift(saved));
  assert.ok(currentScene(saved));
});

for (const settings of [
  { result: 'normal', failedStages: [], hat: 'none', photo: 'night-sky' },
  { result: 'normal', failedStages: [3, 9], hat: 'worn', photo: 'station-lights' },
  { result: 'true', failedStages: [], hat: 'burned', photo: 'station-lights' },
  { result: 'bad', failedStages: [3, 6, 9], hat: 'burned', photo: 'night-sky' },
]) {
  test(`full public-action trace reaches ${settings.result} with ${settings.failedStages.length} misses and ${settings.hat} hat`, t => {
    const { state, trace } = conductShift({ ...settings, choose: { photo: Number(settings.photo === 'station-lights') } });
    assert.equal(state.stage, 10);
    assert.equal(state.result, settings.result);
    assert.equal(state.warnings, settings.failedStages.length);
    assert.equal(state.photo, settings.photo);
    assert.ok(trace.some(step => step.photoReprise === settings.photo));
    assert.ok(trace.every(step => step.result !== 'bad'));
    assert.ok(state.water > 0);
    assert.deepEqual(state.discovered, []);
    if (settings.hat === 'burned') assert.ok(state.kit.slots.includes('foil-hat-burnt'));
    const restored = reload(state);
    assert.equal(restored.result, settings.result);
    playScenes(restored);
    assert.deepEqual(restored.discovered, [settings.result]);
    if (settings.result === 'true') {
      assert.ok(restored.kit.cookPending);
      assert.ok(restored.kit.slots.includes('clam-noodles'));
      assert.equal(useProp(restored, 'clam-noodles').action, 'eat-clam-noodles');
      assert.equal(useProp(restored, 'clam-noodles'), null);
    } else {
      assert.equal(restored.kit.cookPending, undefined);
      assert.equal(useProp(restored, 'clam-noodles'), null);
    }
    if (!settings.failedStages.length) {
      assert.deepEqual(trace.filter(step => step.review).map(step => step.review.submitted), [8, 10, 10]);
    }
    if (settings.hat === 'none') {
      assert.equal(state.coins, chapters.reduce((total, chapter) => total + chapter.pay, 0));
    }
    if (process.env.CHUXSA_TRACE === '1') t.diagnostic(JSON.stringify({ ...settings, trace, terminal: restored.result }));
  });
}
