import { access } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  allCampaignRecords, continueScene, currentScene, finishSceneAudio, newShift, observeTime,
  receiverGuide, signalReading, skipBanter, startCapture, tuneDial,
} from '../src/campaign.mjs';
import { clipForRecord, clipForScene, receiverClips } from '../src/receiver-clips.mjs';

test('each playable record maps to its authored recording, and all cuts are reachable', async () => {
  const assigned = allCampaignRecords.map(record => clipForRecord(record.key));
  assert.ok(assigned.every(Boolean));
  assert.deepEqual(new Set(assigned.map(clip => clip.id)), new Set(receiverClips.map(clip => clip.id)));
  assert.equal(new Set(receiverClips.map(clip => clip.src)).size, receiverClips.length);
  await Promise.all(receiverClips.map(async clip => {
    if (clip.format === '台内信号') assert.equal(clip.source, undefined);
    else assert.match(clip.source, /^https:\/\/www\.bilibili\.com\/video\/BV/);
    assert.ok(clip.credit && clip.spans.every(([from, to]) => to > from));
    const duration = clip.spans.reduce((length, [from, to]) => length + to - from, 0);
    const [cueIn, cueOut] = clip.preview ?? [0, 5];
    assert.ok(0 <= cueIn && cueIn < cueOut && cueOut <= duration, clip.id);
    await access(new URL(`../public/${clip.src}`, import.meta.url));
  }));
});

test('CH10.4 plays the PV intro and repeated chorus, with the preview on the chorus', () => {
  const state = { ...newShift(), stage: 10, queue: [{ id: 'photos-came-back', page: 0 }] };
  const clip = clipForScene(currentScene(state));
  assert.equal(clip, clipForRecord('resonance.4'));
  assert.match(clip.source, /\/BV163tn6eE9C\//);
  assert.deepEqual(clip.spans, [[0, 1.98], [58.4, 74.7]]);
  assert.deepEqual(clip.preview, [1.905, 8.5]);
});

test('CH05.3 gates the scene mix independently of the official archive recording', async () => {
  const state = { ...newShift(), stage: 5, phase: 'tune', queue: [
    { id: 'delivery-crossover', page: 0 }, { id: 'first-287-collab', page: 0 },
  ] };
  const scene = currentScene(state);
  const official = clipForRecord(scene.recordKey);
  const mix = clipForScene(scene);
  assert.equal(scene.recordKey, 'airwaves.1');
  assert.equal(scene.sfx, undefined);
  assert.equal(official.id, 'official-truce');
  assert.match(official.source, /\/BV1oPWJ6yE4z\//);
  assert.equal(official.credit, '羽啾chu2u');
  assert.notEqual(mix.src, official.src);
  assert.match(mix.title, /宇宙外卖员广播（游戏制作）/);
  assert.ok(!receiverClips.includes(mix));
  await access(new URL(`../public/${mix.src}`, import.meta.url));

  assert.equal(continueScene(state), false);
  assert.ok(finishSceneAudio(state, scene.id, scene.page));
  assert.ok(continueScene(state));
  assert.equal(clipForScene(currentScene(state)), undefined);
  assert.ok(skipBanter(state));
  const next = currentScene(state);
  assert.equal(clipForScene(next).id, 'chu2u-debut-fantastic-baby');
  assert.equal(finishSceneAudio(state, scene.id, scene.page), false);
  assert.equal(continueScene(state), false);
});

test('the receiver marks the right peak before capture and continues an interrupted capture at the same peak', () => {
  const state = { ...newShift(), stage: 1, phase: 'tune' };
  const guide = () => receiverGuide(state, signalReading(state));
  const initial = guide();
  assert.equal(initial.aligned, false);
  assert.equal(initial.target.key, 'first-watch.1');
  tuneDial(state, initial.target.position);
  assert.equal(guide().aligned, true);
  assert.equal(startCapture(state), 'tracking');
  observeTime(state, 1);
  tuneDial(state, 0);
  assert.equal(guide().aligned, false);
  assert.equal(guide().target.key, 'first-watch.1');
  observeTime(state, .4);
  assert.ok(state.lock.progress < 1);
  tuneDial(state, initial.target.position);
  assert.equal(guide().aligned, true);
  observeTime(state, state.lock.seconds);
  assert.equal(guide().target.key, 'first-watch.2');
  assert.equal(state.records['first-watch.1'], 'perfect');
});
