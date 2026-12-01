import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buy, chooseEvent, completeChapter, continueScene, currentChapter, currentScene, dialDrift, discardProp, finishSceneAudio,
  inspectBay, liveSpectrum, newShift, observeTime, repairStep, requiredSignals, restoreShift,
  shopAvailable, startCapture, startShift, tuneDial, useProp,
} from '../src/campaign.mjs';
import { buyProp, carriedProp, hatProtectionLabel, kitCapacity, propPrice, propPrices, purchaseIssue, restoreKit, wornHat } from '../src/prop-kit.mjs';

const run = (stage = 2, phase = 'repair') => Object.assign(newShift(), { stage, phase, coins: 300 });
const use = (state, id, random) => {
  assert.ok(useProp(state, id, random), id);
};
const enter = state => {
  assert.ok(startShift(state));
  while (state.queue.length) {
    const scene = currentScene(state);
    if (scene.waitForAudio) finishSceneAudio(state, scene.id, scene.page);
    assert.ok(continueScene(state));
  }
};

test('shop choices respect availability, stock cap, money and the equipment reward', () => {
  const state = run(1);
  assert.equal(shopAvailable(state), false);
  assert.equal(buyProp(state, 'electrolyte'), false);
  assert.equal(buyProp(state, 'decoder'), false);
  state.stage = 2;
  assert.equal(Object.keys(propPrices).length, 11);
  for (const id of ['ice-fu', 'virtual-b', 'guidebook']) assert.ok(buyProp(state, id));
  assert.equal(kitCapacity(state.kit), 3);
  assert.equal(purchaseIssue(state, 'electrolyte'), '道具槽已满');
  assert.equal(buyProp(state, 'drive-30tb'), false);
  assert.equal(useProp(state, 'drive-30tb'), null);
  const balance = state.coins;
  use(state, 'virtual-b');
  assert.equal(useProp(state, 'virtual-b'), null);
  assert.equal(state.coins, balance + 30);
  assert.equal(purchaseIssue(state, 'virtual-b'), '本关已购');
  assert.equal(purchaseIssue({ ...state, kit: restoreKit(state.kit) }, 'virtual-b'), '本关已购');

  state.stage = 4;
  state.phase = 'tune';
  assert.equal(completeChapter(state), false);
  assert.equal(kitCapacity(state.kit), 3);
  state.records = Object.fromEntries(requiredSignals(state).map(key => [key, 'stable']));
  assert.ok(completeChapter(state));
  assert.equal(kitCapacity(state.kit), 4);
  assert.deepEqual(state.kit.slots, ['ice-fu', 'guidebook']);
});

test('chapter 09 prices govern both affordability and the exact wallet charge', () => {
  const state = run(9);
  for (const [id, price] of [['electrolyte', 25], ['fault-lamp', 60], ['virtual-b', 20]]) {
    assert.equal(propPrice(state.stage, id), price);
    state.coins = price - 1;
    assert.equal(purchaseIssue(state, id), '星币不足');
    assert.equal(buy(state, id), false);
    state.coins = price;
    assert.ok(buy(state, id));
    assert.equal(state.coins, 0);
  }
});

test('kit persistence validates slots and retains the burned hat in exactly one locked position', () => {
  const state = run(9);
  state.kit.slots = ['ice-fu', 'foil-hat', 'electrolyte'];
  assert.equal(buy(state, 'foil-hat'), false);
  use(state, 'foil-hat');
  assert.equal(wornHat(state.kit), 'foil-hat');
  assert.equal(state.kit.guardStage, 10);
  use(state, 'foil-hat-worn');
  assert.equal(wornHat(state.kit), null);
  assert.ok(state.buffs.includes('unguarded'));
  assert.equal(carriedProp('foil-hat-burnt').action, null);
  assert.equal(useProp(state, 'foil-hat-burnt'), null);
  assert.equal(discardProp(state, 1), false);
  assert.equal(buy(state, 'foil-hat'), false);
  const kit = restoreKit({ ...state.kit, slots: ['invalid', ...state.kit.slots, 'foil-hat-burnt'] });
  assert.deepEqual(kit.slots, ['ice-fu', 'foil-hat-burnt', 'electrolyte']);
  assert.equal(kit.guardStage, undefined);
  assert.deepEqual(restoreKit({ slots: [], expanded: true }), { slots: [], expanded: true });
  assert.deepEqual(restoreKit(), { slots: [], expanded: false });
});

test('discarding a specific slot clears pending or active hat defense without creating a burned hat', () => {
  const state = run(7, 'tune');
  state.kit.slots = ['fault-lamp', 'foil-hat', 'fault-lamp'];
  assert.ok(discardProp(state, 2));
  assert.deepEqual(state.kit.slots, ['fault-lamp', 'foil-hat']);
  assert.equal(discardProp(state, 2), false);
  assert.ok(discardProp(structuredClone(state), 1));
  use(state, 'foil-hat');
  assert.equal(hatProtectionLabel(state), '防护将在第 08 关开始时生效，关末结束。');
  const pending = structuredClone(state);
  assert.ok(discardProp(pending, 1));
  assert.equal(pending.kit.guardStage, undefined);
  state.stage = 8;
  assert.equal(hatProtectionLabel(state), '第 08 关防护中，关末结束。');
  assert.ok(discardProp(state, 1));
  assert.equal(state.kit.guardStage, undefined);
  assert.deepEqual(state.kit.slots, ['fault-lamp']);
  assert.deepEqual(state.buffs, []);
});

test('hat guards only the following chapter and protects misfires without recording noise', () => {
  const state = run(8, 'tune');
  state.kit.slots = ['foil-hat'];
  state.stability = 41;
  state.elapsed = .35;
  use(state, 'foil-hat');
  assert.notEqual(dialDrift(state), 0);
  const stage9 = Object.assign(newShift(), { stage: 9, kit: restoreKit(state.kit), stability: 41 });
  enter(stage9);
  assert.ok(inspectBay(stage9, 0));
  assert.equal(repairStep(stage9, currentChapter(stage9).repairs[0].steps[1]), 'wrong');
  assert.equal(stage9.stability, 41);
  stage9.phase = 'tune';
  observeTime(stage9, 1);
  assert.equal(dialDrift(stage9), 0);
  const noise = liveSpectrum(stage9).find(peak => peak.kind === 'noise');
  tuneDial(stage9, noise.position);
  assert.equal(startCapture(stage9), 'noise');
  assert.equal(stage9.san, 100);
  assert.equal(stage9.stability, 41);
  assert.equal(stage9.lock, null);
  assert.deepEqual(stage9.records, {});
  use(stage9, 'foil-hat-worn');
  assert.notEqual(dialDrift(stage9), 0);
});

test('fault lamp bypasses a repair round after tutorial and arms review through the same transition', () => {
  const tutorial = run(0);
  tutorial.kit.slots = ['fault-lamp'];
  assert.equal(useProp(tutorial, 'fault-lamp'), null);
  const state = run(6);
  state.kit.slots = ['fault-lamp'];
  assert.ok(inspectBay(state, 0));
  use(state, 'fault-lamp');
  assert.equal(state.phase, 'tune');
  assert.equal(state.module, currentChapter(state).repairs.length);
  assert.equal(state.openBay, false);
  assert.equal(state.reviewStarted, true);
  assert.equal(state.work, 0);
  assert.equal(useProp(state, 'fault-lamp'), null);
});

test('lotus transitions to a one-chapter quit-smoking status and lattes skip distinct next-chapter modules', () => {
  const state = run(2, 'tune');
  state.water = 40;
  state.san = 30;
  state.stability = 60;
  state.kit.slots = ['lotus-sticks', 'butter-latte', 'butter-latte'];
  use(state, 'lotus-sticks');
  assert.deepEqual([state.water, state.san, state.stability], [35, 50, 75]);
  assert.deepEqual(state.buffs, ['nicotine']);
  use(state, 'butter-latte', () => .9);
  use(state, 'butter-latte', () => .9);
  assert.deepEqual(state.kit.latteModules, [1, 0]);
  state.records = Object.fromEntries(requiredSignals(state).map(key => [key, 'stable']));
  state.submitted = requiredSignals(state);
  state.photo = 'night-sky';
  assert.ok(completeChapter(state));
  while (state.queue.length) assert.ok(continueScene(state));
  assert.equal(state.stage, 3);
  assert.deepEqual(state.buffs, ['quit-smoking']);
  assert.ok(state.events.includes('quit-smoking'));
  assert.equal(state.phase, 'tune');
  assert.ok(state.reviewStarted);
  assert.equal(state.kit.latteModules, undefined);
  assert.deepEqual(restoreShift(JSON.stringify(state)).buffs, ['quit-smoking']);
});

test('every consumable is used once with the correct stat direction and all six verdict outcomes', () => {
  for (const [id, expected] of [
    ['electrolyte', [70, 38, 53]], ['ice-fu', [40, 75, 45]],
    ['friends-chu', [100, 5, 33]], ['summer-spirit', [32, 100, 33]], ['butter-latte', [50, 30, 45]],
  ]) {
    const state = Object.assign(run(), { water: 40, san: 30, stability: 45 });
    state.kit.slots = [id];
    use(state, id, () => .1);
    assert.deepEqual([state.water, state.san, state.stability], expected, id);
    assert.deepEqual(state.kit.slots, []);
    assert.equal(useProp(state, id), null, id);
  }
  for (const [roll, expected] of [
    [.01, [40, 37, 40]], [.2, [40, 13, 40]], [.4, [52, 25, 40]], [.6, [28, 25, 40]],
    [.8, [40, 25, 52]], [.99, [40, 25, 28]],
  ]) {
    const state = Object.assign(run(), { water: 40, san: 30, stability: 45 });
    state.kit.slots = ['verdict-chart'];
    use(state, 'verdict-chart', () => roll);
    assert.deepEqual([state.water, state.san, state.stability], expected, roll);
  }
  const state = run();
  state.kit.slots = ['guidebook', 'guidebook'];
  const base = liveSpectrum(state)[0].width;
  use(state, 'guidebook', () => .1);
  assert.ok(liveSpectrum(state)[0].width > base);
  use(state, 'guidebook', () => .9);
  assert.ok(liveSpectrum(state)[0].width < base);
  assert.deepEqual(state.buffs, ['guide-narrow']);
});

test('latte stays in the bag at full water when no repairs can be reserved', () => {
  const state = run(5, 'tune');
  state.water = 100;
  state.kit.slots = ['butter-latte', 'butter-latte', 'butter-latte'];
  assert.match(useProp(state, 'butter-latte', () => .01).receipt, /水分 \+0.*共 1 项/);
  assert.match(useProp(state, 'butter-latte', () => .01).receipt, /共 2 项/);
  assert.equal(useProp(state, 'butter-latte'), null);
  assert.deepEqual(state.kit.slots, ['butter-latte']);
  state.water = 97;
  assert.equal(useProp(state, 'butter-latte').receipt, '只回水 · 水分 +3 · 新增 0 项维修预约');
  assert.equal(state.water, 100);
  assert.deepEqual(state.kit.latteModules, [0, 1]);
});

test('verdict receipt uses applied deltas across the caps, guard and lethal water loss', () => {
  const state = run(7, 'tune');
  state.san = 2;
  state.stability = 98;
  state.water = 100;
  state.kit = { slots: ['foil-hat-worn', 'verdict-chart', 'verdict-chart'], guardStage: 7 };
  assert.equal(useProp(state, 'verdict-chart', () => .4).receipt, '实际变动 · 水分 +0 · 理智 −2 · 稳定度 +0');
  state.water = 2.5;
  assert.equal(useProp(state, 'verdict-chart', () => .6).receipt, '实际变动 · 水分 −2.5 · 理智 +0 · 稳定度 +0');
  assert.equal(state.result, 'dehydrated');
});

test('an item that consumes the last water enters dehydration without allowing another item to resurrect', () => {
  const state = run(7, 'tune');
  state.water = 8;
  state.kit.slots = ['summer-spirit', 'electrolyte'];
  use(state, 'summer-spirit');
  assert.equal(state.water, 0);
  assert.equal(state.result, 'dehydrated');
  assert.equal(useProp(state, 'electrolyte'), null);
  assert.equal(chooseEvent(state, 'broadcast'), false);
});
