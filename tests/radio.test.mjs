import assert from 'node:assert/strict';
import test from 'node:test';
import { newShift, rememberRadioClip, restoreShift } from '../src/campaign.mjs';
import { nextTrack, radioBand, radioLevel, readFrequency, songFallback } from '../src/radio.mjs';

const clips = [
  { id: 'debut', frequency: '287' },
  { id: 'quiet', frequency: '0417', bonus: 5 },
  { id: 'comedy', frequency: '031' },
];
test('the separate tuner accepts both exact paper codes and decimal MHz', () => {
  assert.equal(readFrequency('287', clips), 287);
  assert.equal(readFrequency('0417', clips), 417);
  assert.equal(readFrequency('FM 41.7', clips), 417);
  assert.equal(readFrequency('031', clips), 31);
  assert.equal(readFrequency('88.0', clips), 880);
  assert.equal(readFrequency('200.0', clips), null);
  assert.deepEqual(radioBand(287, clips), { type: 'clip', clip: clips[0] });
  assert.equal(radioBand(990, clips).type, 'music');
  assert.equal(radioBand(991, clips).type, 'static');
});
test('music ordering wraps, shuffle changes tracks, and stream mix ducks independently', () => {
  assert.equal(nextTrack(7, 8, 1, false), 0);
  assert.equal(nextTrack(0, 8, -1, false), 7);
  assert.equal(nextTrack(2, 8, 1, true, () => 0), 3);
  assert.equal(nextTrack(2, 8, 1, true, () => .99), 1);
  assert.equal(radioLevel(50, { muted: true, tense: false, stream: false, type: 'music' }), 0);
  assert.ok(radioLevel(50, { tense: true, stream: true, type: 'music' }) < .04);
  assert.ok(radioLevel(50, { tense: false, stream: true, type: 'clip' }) > .25);
});
test('a real clip receipt is saved once and optional San recovery cannot repeat', () => {
  const state = newShift();
  state.san = 32;
  assert.ok(rememberRadioClip(state, clips[1]));
  assert.equal(state.san, 37);
  assert.equal(rememberRadioClip(state, clips[1]), false);
  const restored = restoreShift(JSON.stringify(state));
  assert.equal(rememberRadioClip(restored, clips[1]), false);
  assert.equal(restored.san, 37);
  assert.deepEqual(restored.heardRadio, ['quiet']);
});

test('only VR287 catalogue audio can fall back to the main website with its path intact', () => {
  assert.equal(songFallback('https://media.vr287.com/media-store/audio/official/key.m4a'),
    'https://vr287.com/media-store/audio/official/key.m4a');
  assert.equal(songFallback('https://media.vr287.com/assets/alternate.mp3'), null);
  assert.equal(songFallback('assets/radio/clip.mp3'), null);
});
