import assert from 'node:assert/strict';
import test from 'node:test';

import { currentScene, newShift } from '../src/campaign.mjs';
import { chapters, outcomes } from '../src/campaign-data.mjs';
import { expressionLabels } from '../src/expressions.mjs';
import { getStoryShot, storyShotCoverage } from '../src/story-shots.mjs';

test('all 57 formal script shots resolve to distinct staged views', () => {
  const counts = [5, 5, 4, 7, 6, 6, 6, 4, 4, 5, 5];
  assert.deepEqual(storyShotCoverage.chapters.map(chapter => chapter.scenes.length), counts);
  const keys = new Set();
  for (const [chapter, { id, scenes }] of storyShotCoverage.chapters.entries()) {
    for (const [index, name] of scenes.entries()) {
      const shot = getStoryShot({ chapter, scene: index + 1 });
      assert.equal(getStoryShot({ chapter: id, scene: name }).key, shot.key);
      for (const field of ['camera', 'focus', 'move', 'set', 'description']) {
        assert.equal(typeof shot[field], 'string', `${shot.key} needs ${field}`);
      }
      assert.ok(Array.isArray(shot.props));
      for (const [role, settings] of Object.entries(shot.actors)) {
        assert.ok(Object.hasOwn(expressionLabels[role], settings.pose), `${shot.key} has an unknown pose for ${role}`);
        assert.ok(settings.mark && settings.look, `${shot.key} needs a position and sight line for ${role}`);
      }
      keys.add(shot.key);
    }
    assert.equal(getStoryShot({ chapter, scene: scenes.length + 1 }), null);
  }
  assert.equal(keys.size, 57);
  assert.equal(getStoryShot(null), null);
  assert.equal(getStoryShot({ chapter: 0 }), null);
  assert.equal(getStoryShot({ chapter: 11, scene: 1 }), null);
  assert.equal(getStoryShot({ chapter: 10, scene: 1, ending: 'constructor' }), null);
});

test('campaign dialogue and option responses keep the speaking character in the shot', () => {
  for (const chapter of chapters) {
    for (const entry of chapter.beats) {
      const pages = [
        ...entry.lines.map(line => [line, entry.variant]),
        ...(entry.choice?.options ?? []).flatMap(option => option.lines.map(line => [line, option.id])),
      ];
      for (const [line, variant] of pages) {
        const shot = getStoryShot({
          chapter: chapter.stage,
          scene: line.scene ?? entry.scene ?? entry.shot,
          beat: line.beat ?? entry.beat ?? entry.id,
          carrier: entry.carrier,
          variant: line.variant ?? variant,
        }, line.speaker, line.pose);
        assert.ok(shot, `${chapter.id}/${entry.id} needs a stage view`);
        if (!Object.hasOwn(expressionLabels, line.speaker)) continue;
        assert.equal(shot.actors[line.speaker]?.pose, line.pose, `${entry.id}/${line.speaker}`);
        assert.notEqual(shot.actors[line.speaker].visible, false, `${entry.id}/${line.speaker}`);
      }
    }
  }
});

test('tutorial status gauges, repair modules and the first inspection have their own framing', () => {
  for (const beat of ['water', 'san', 'stability']) {
    assert.deepEqual(getStoryShot({ chapter: 0, scene: 2, beat }).highlight, [beat]);
  }
  const relay = getStoryShot({ chapter: 0, scene: 3, beat: 'relay' });
  assert.equal(relay.focus, 'relay');
  assert.equal(relay.actors.rookie.action, 'operate');
  const opening = getStoryShot({ chapter: 0, scene: 3, beat: 'power-on' });
  assert.equal(opening.set, 'hall');
  assert.equal(opening.cg, 'opening');
  const inspection = getStoryShot({ chapter: 0, scene: 5, beat: 'develop-check' }, 'chief', 'satisfied');
  assert.equal(inspection.camera, 'two-shot');
  assert.equal(inspection.actors.chief.action, 'tap');
  assert.equal(inspection.actors.rookie.action, 'flinch');
  assert.equal(inspection.actors.mentor.visible, false);
  assert.equal(inspection.actors.chief.pose, 'satisfied');
});

test('both landscape selections have separate unobstructed views and return to the correct card', () => {
  for (const [variant, photo, focus] of [
    ['night-sky', 'photo-night', 'window'],
    ['station-lights', 'photo-light', 'station-lights'],
  ]) {
    const picked = getStoryShot({ chapter: 2, scene: 2, beat: 'photo-frame', variant });
    assert.equal(picked.focus, focus);
    assert.ok(Object.values(picked.actors).every(settings => settings.visible === false));
    const recalled = getStoryShot({ chapter: 10, scene: 4, beat: 'photo-return', variant });
    assert.equal(recalled.camera, 'close');
    assert.equal(recalled.focus, 'photo-wall');
    assert.equal(recalled.photo, photo);
    assert.ok(recalled.props.includes(photo));
  }
});

test('repair choices and three evaluation outcomes map to the authored branch actions', () => {
  const base = { chapter: 4, scene: 2 };
  assert.equal(getStoryShot({ ...base, variant: 'protect' }).actors.rookie.action, 'lift');
  assert.equal(getStoryShot({ ...base, variant: 'drink' }).actors.rookie.action, 'drink');

  for (const [chapter, scene, target] of [[3, 6, 'electrolyte'], [6, 5, 'electrolyte'], [9, 4, 'boarding-list']]) {
    assert.equal(getStoryShot({ chapter, scene, variant: 'pass' }).focus, target);
    const failure = getStoryShot({ chapter, scene, variant: 'fail' });
    assert.ok(failure.props.includes('hate-book'));
    assert.equal(failure.fx, 'impact');
  }
  const lowPower = getStoryShot({ chapter: 6, scene: 5, variant: 'pass', beat: 'low-reserve-meter' });
  assert.equal(lowPower.focus, 'backup-meter');
  const finalFailure = getStoryShot({ chapter: 9, scene: 4, variant: 'fail-final' });
  assert.equal(finalFailure.fx, 'silence');
  assert.equal(finalFailure.actors.chief.action, 'close-book');
});

test('combined capture scenes select each carrier and keep the main playback clear', () => {
  const grouped = { chapter: 6, scene: 4, beat: 'capture' };
  const ordinary = getStoryShot({ ...grouped, carrier: 2 });
  const deep = getStoryShot({ ...grouped, carrier: 3 });
  assert.equal(ordinary.capture, 2);
  assert.equal(deep.capture, 3);
  assert.equal(deep.fx, 'slight-double');
  assert.notEqual(ordinary.key, deep.key);
  assert.equal(getStoryShot({ ...grouped, cue: 'candidate-band' }).capture, 4);
  assert.equal(getStoryShot({ chapter: 4, scene: 'capture-3' }).capture, 3);

  const climax = { chapter: 8, scene: 4, beat: 'capture', carrier: 4 };
  assert.equal(getStoryShot(climax).cg, 'decode');
  assert.equal(getStoryShot(climax, 'rookie', 'listen').camera, 'close');
  const listening = getStoryShot({ ...climax, cue: 'playback' }, 'narrator');
  assert.equal(listening.timing, 'until-audio-ends');
  assert.equal(listening.suppressInterruptions, true);
  const after = getStoryShot({ ...climax, cue: 'post-playback' }, 'rookie', 'listen');
  assert.equal(after.holdMs, 2000);
  assert.equal(after.actors.rookie.action, 'remove-headphones');
});

test('campaign scenes send the playback, photo choice and grouped carrier coordinates to the director', () => {
  const state = newShift();
  const stage = (chapter, id, page = 0, option) => {
    state.stage = chapter;
    state.queue = [{ id, page, option }];
    const { direction, line } = currentScene(state);
    return getStoryShot(direction, line.speaker, line.pose);
  };
  assert.equal(stage(8, 'deep-space-peak').suppressInterruptions, true);
  assert.equal(stage(6, 'vent-listening').capture, 3);
  assert.equal(stage(2, 'observation-and-photo', 0, 1).focus, 'station-lights');
  state.photo = 'station-lights';
  assert.equal(stage(10, 'photos-came-back', 1).photo, 'photo-light');
  assert.equal(stage(9, 'final-review-fail-final').fx, 'silence');
});

test('each authored ending has its own PV order and final composition', () => {
  for (const [ending, outcome] of Object.entries(outcomes)) {
    const chapter = ending === 'dehydrated' ? 4 : 10;
    const seen = new Set();
    for (const direction of outcome.pv ?? []) {
      const shot = getStoryShot({ chapter, ...direction });
      assert.ok(shot);
      seen.add(shot.key);
    }
    const cg = getStoryShot({ chapter, scene: 1, variant: ending, beat: 'cg' });
    assert.equal(cg.cg, outcome.art[0]);
    seen.add(cg.key);
    assert.equal(seen.size, ending === 'dehydrated' ? 1 : 4);
  }
  assert.equal(getStoryShot({ chapter: 2, ending: 'dehydrated', beat: 'pv-1' }).set, 'desiccated');
  const good = getStoryShot({ chapter: 10, ending: 'normal', beat: 'cg' }, 'mentor', 'pleased');
  assert.equal(good.actors.mentor.visible, false);
  const abandoned = getStoryShot({ chapter: 10, ending: 'bad', beat: 'cg' }, 'chief', 'normal');
  assert.equal(abandoned.actors.chief.mark, 'offscreen');
  const shared = { chapter: 10, ending: 'true', beat: 'cg' };
  assert.equal(getStoryShot({ ...shared, subshot: 2 }, 'rookie', 'happy').actors.rookie.action, 'point');
  assert.equal(getStoryShot({ ...shared, cue: 6 }, 'rookie', 'happy').actors.rookie.action, 'eat');
  assert.equal(getStoryShot({ ...shared, beat: 'pv-3' }).focus, 'noodle-pot');
});
