import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseEvent, currentChapter, newShift, restoreShift, useProp } from '../src/campaign.mjs';
import { buyProp, kitCapacity, restoreKit, wornHat } from '../src/prop-kit.mjs';

const run = () => Object.assign(newShift(), { phase: 'repair', stage: 1, coins: 300 });
test('legacy load supplies a starter kit, while legitimately empty kits stay empty', () => {
  const old = run();
  delete old.kit;
  assert.deepEqual(restoreShift(JSON.stringify(old)).kit.slots, ['electrolyte', 'virtual-b']);
  assert.deepEqual(restoreKit({ slots: [], expanded: true }), { slots: [], expanded: true });
});
test('coin payout once and installation at capacity survive save/load', () => {
  const state = run();
  assert.ok(buyProp(state, 'ice-fu'));
  assert.equal(buyProp(state, 'guidebook'), false);
  assert.equal(useProp(state, 'drive-30tb').action, 'drive-30tb');
  assert.equal(useProp(state, 'drive-30tb'), null);
  assert.equal(kitCapacity(restoreShift(JSON.stringify(state)).kit), 4);
  assert.ok(buyProp(state, 'guidebook'));
  const balance = state.coins;
  assert.equal(useProp(state, 'virtual-b').action, 'virtual-b');
  assert.equal(useProp(state, 'virtual-b'), null);
  assert.equal(state.coins, balance + 30);
});
test('two hat forms occupy the head until the successful finale, then one meal is available', () => {
  const state = run();
  state.kit.slots = ['foil-hat'];
  useProp(state, 'foil-hat');
  assert.equal(wornHat(restoreShift(JSON.stringify(state)).kit), 'foil-hat');
  assert.equal(useProp(state, 'foil-hat-worn').action, 'foil-hat-burnt');
  assert.equal(wornHat(restoreShift(JSON.stringify(state)).kit), 'foil-hat-burnt');
  assert.equal(buyProp(state, 'foil-hat'), false);
  assert.equal(useProp(state, 'foil-hat-burnt'), null);
  Object.assign(state, { phase: 'choice', stage: 9, submitted: Array(24).fill('ordinary') });
  assert.ok(chooseEvent(state, 'broadcast'));
  assert.equal(state.kit.cookPending, true);
  assert.equal(wornHat(state.kit), null);
  assert.deepEqual(state.kit.slots, ['clam-noodles']);
  state.queue = [];
  assert.equal(useProp(state, 'clam-noodles').action, 'eat-clam-noodles');
  assert.equal(useProp(state, 'clam-noodles'), null);
});
test('fault lamp trips the entire turn with the usual tutorial and deep-band transitions', () => {
  for (const [stage, phase] of [[0, 'tune'], [1, 'tune'], [7, 'choice']]) {
    const state = Object.assign(run(), { stage, openBay: true });
    state.kit.slots = ['fault-lamp'];
    assert.equal(useProp(state, 'fault-lamp').action, 'fault-lamp');
    assert.equal(state.phase, phase);
    assert.equal(state.module, currentChapter(state).repairs.length);
    assert.equal(state.openBay, false);
    assert.equal(state.queue[0]?.id, stage === 0 ? 'power-on' : undefined);
  }
});
test('each consumable resolves exactly once with a valid action, and guide affects the spectrum', async () => {
  const { liveSpectrum } = await import('../src/campaign.mjs');
  for (const id of ['electrolyte', 'ice-fu', 'verdict-chart', 'lotus-sticks', 'friends-chu', 'summer-spirit', 'guidebook', 'butter-latte']) {
    const state = Object.assign(run(), { water: 40, san: 30, stability: 45 });
    state.kit.slots = [id];
    const width = liveSpectrum(state)[0].width;
    assert.equal(useProp(state, id, () => .1).action, id);
    assert.equal(useProp(state, id), null);
    assert.deepEqual(state.kit.slots, []);
    if (id === 'guidebook') assert.ok(liveSpectrum(state)[0].width > width);
    if (id === 'friends-chu') assert.equal(state.water, 100);
    if (id === 'electrolyte') assert.deepEqual([state.water, state.san, state.stability], [70, 38, 53]);
    if (id === 'summer-spirit') assert.equal(state.san, 100);
    if (id === 'butter-latte') assert.equal(restoreShift(JSON.stringify(state)).kit.latteStage, 2);
  }
});
