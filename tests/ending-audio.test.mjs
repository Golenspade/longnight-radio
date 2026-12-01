import assert from 'node:assert/strict';
import test from 'node:test';
import { outcomes } from '../src/campaign-data.mjs';
import { currentScene, continueScene, newShift, reopenEnding } from '../src/campaign.mjs';
import { pvShotCue, videoShotIndex } from '../src/ending-audio.mjs';

test('ending sound follows each PV cut and the two dehydration actions, including after replay', () => {
  const expected = {
    bad: { pv: [undefined, 'hatch-lock', 'engine-recede'], cg: ['static'] },
    normal: { pv: [undefined, 'sneaking', 'engine-ignition'], cg: [] },
    true: { pv: ['cruise', 'foil-fold', 'simmer'], cg: [] },
    dehydrated: { pv: undefined, cg: ['instrument-stop', 'collapse'] },
  };
  for (const [result, { pv, cg }] of Object.entries(expected)) {
    assert.deepEqual(outcomes[result].pv?.map(shot => pvShotCue(shot, true)), pv, result);
    const fallback = result === 'normal' ? ['sneaking', 'engine-ignition', null] : pv;
    assert.deepEqual(outcomes[result].pv?.map(shot => pvShotCue(shot, false)), fallback, result);
    const state = Object.assign(newShift(), { phase: 'end', result });
    for (let run = 0; run < 2; run += 1) {
      assert.ok(reopenEnding(state));
      const sounds = [];
      while (currentScene(state)) {
        const scene = currentScene(state);
        if (scene.sfx) {
          sounds.push(scene.sfx);
          assert.equal(scene.page, sounds.length - 1);
          assert.equal(Boolean(scene.line.loopSfx), result === 'bad');
        }
        assert.ok(continueScene(state));
      }
      assert.deepEqual(sounds, cg, result);
    }
  }
});

test('the media playhead selects the authored cue cut in both directions', () => {
  const shots = outcomes.true.pv.map((shot, index) => ({ ...shot, videoStart: [0, 1.25, 3.1][index] }));
  const cueAt = time => shots[videoShotIndex(shots, time, 4)].sfx;
  assert.deepEqual([0, 1.249, 1.25, 3.099, 3.1, 3.99, .1, 1.25].map(cueAt),
    ['cruise', 'cruise', 'foil-fold', 'foil-fold', 'simmer', 'simmer', 'cruise', 'foil-fold']);
  assert.equal(videoShotIndex(outcomes.true.pv, 1.9, 6), 0);
  assert.equal(videoShotIndex(outcomes.true.pv, 2, 6), 1);
  assert.equal(videoShotIndex(outcomes.true.pv, 4, 6), 2);
  assert.equal(videoShotIndex(outcomes.true.pv, 0, NaN), 0);
});
