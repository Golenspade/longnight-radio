import { access } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { allCampaignRecords, newShift, observeTime, receiverGuide, signalReading, startCapture, tuneDial } from '../src/campaign.mjs';
import { clipForRecord, receiverClips } from '../src/receiver-clips.mjs';

test('each playable record maps to an existing, attributed livestream cut, and all cuts are reachable', async () => {
  const assigned = allCampaignRecords.map(record => clipForRecord(record.key));
  assert.ok(assigned.every(Boolean));
  assert.deepEqual(new Set(assigned.map(clip => clip.id)), new Set(receiverClips.map(clip => clip.id)));
  assert.equal(new Set(receiverClips.map(clip => clip.src)).size, receiverClips.length);
  await Promise.all(receiverClips.map(async clip => {
    assert.match(clip.source, /^https:\/\/www\.bilibili\.com\/video\/BV/);
    assert.ok(clip.credit && clip.spans.every(([from, to]) => to > from));
    const duration = clip.spans.reduce((length, [from, to]) => length + to - from, 0);
    const [cueIn, cueOut] = clip.preview ?? [0, 5];
    assert.ok(0 <= cueIn && cueIn < cueOut && cueOut <= duration, clip.id);
    await access(new URL(`../public/${clip.src}`, import.meta.url));
  }));
});

test('the receiver marks the right peak before capture and continues an interrupted capture at the same peak', () => {
  const state = { ...newShift(), phase: 'tune' };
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
  observeTime(state, 4);
  assert.equal(guide().target.key, 'first-watch.2');
  assert.equal(state.records['first-watch.1'], 'perfect');
});
