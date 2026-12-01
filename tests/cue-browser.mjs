// Run against Vite dev: CUES_VIDEO_FIXTURE=/path/to/three-cut.mp4 node tests/cue-browser.mjs
// The optional MP4 fixture must be four seconds long, with cuts at 1.0 and 2.2 seconds.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { campaignSaveKey, dialDrift, newShift, requiredSignals, startShift } from '../src/campaign.mjs';
import { chapters } from '../src/campaign-data.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const url = process.env.CUES_URL ?? 'http://127.0.0.1:4896/';
const movie = process.env.CUES_VIDEO_FIXTURE && await readFile(process.env.CUES_VIDEO_FIXTURE);
const stagedVideo = process.env.CUES_STAGED_VIDEO === '1';
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }),
  headless: process.env.CUES_HEADED !== '1',
  args: ['--autoplay-policy=no-user-gesture-required', '--enable-unsafe-swiftshader'] });
const metrics = {};

function fixture(stage, fields) {
  const state = Object.assign(newShift(), { stage });
  assert.ok(startShift(state));
  return Object.assign(state, { queue: [] }, fields);
}

async function open(state, run, withVideo = false) {
  const context = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1250, height: 900 } });
  const errors = [];
  try {
    await context.addInitScript(({ key, state }) => {
      localStorage.setItem(key, JSON.stringify(state));
      window.cueProbe = { tones: [], noise: [], recordings: [], videoTones: [] };
      const context = AudioContext.prototype;
      const createOscillator = context.createOscillator;
      context.createOscillator = function () {
        const oscillator = createOscillator.call(this);
        const set = oscillator.frequency.setValueAtTime;
        oscillator.frequency.setValueAtTime = function (frequency, time) {
          window.cueProbe.tones.push(frequency);
          const video = document.getElementById('pv-video');
          if (video && !video.hidden) window.cueProbe.videoTones.push([frequency, video.currentTime]);
          return set.call(this, frequency, time);
        };
        return oscillator;
      };
      const createBufferSource = context.createBufferSource;
      context.createBufferSource = function () {
        const source = createBufferSource.call(this);
        const start = source.start;
        source.start = function (...args) {
          if (args.length === 3) window.cueProbe.recordings.push({ offset: args[1], duration: args[2] });
          else window.cueProbe.noise.push({ duration: source.buffer.duration, loop: source.loop });
          return start.apply(this, args);
        };
        return source;
      };
    }, { key: campaignSaveKey, state });
    if (withVideo && !stagedVideo) {
      await context.route('**/assets/staging/endings/true.mp4', route =>
        route.fulfill({ body: movie, contentType: 'video/mp4' }));
    }
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    await page.locator('#station-transition[data-state=idle]').waitFor({ state: 'attached' });
    try { await run(page); }
    catch (error) {
      const summary = await saved(page);
      console.error({ errors, stage: summary.stage, phase: summary.phase, queue: summary.queue,
        dialogue: await page.locator('#dialogue-text').textContent(), capture: await page.locator('#capture-button').getAttribute('data-holding'),
        tuning: summary.tuning, cue: await page.evaluate(() => window.cueProbe) });
      throw error;
    }
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

const tones = page => page.evaluate(() => window.cueProbe.tones);
const noise = page => page.evaluate(() => window.cueProbe.noise);
const next = page => page.locator('#dialogue-next');
const saved = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), campaignSaveKey);
const countTone = async (page, frequency) => (await tones(page)).filter(tone => tone === frequency).length;
const waitTone = (page, frequency, count = 1) => page.waitForFunction(([frequency, count]) =>
  window.cueProbe.tones.filter(tone => tone === frequency).length >= count, [frequency, count]);
const waitNoise = (page, duration, count = 1, loop = false) => page.waitForFunction(([duration, count, loop]) =>
  window.cueProbe.noise.filter(sound => sound.loop === loop && Math.abs(sound.duration - duration) < .001).length >= count,
[duration, count, loop]);

async function captureOnly() {
  const state = fixture(1, { phase: 'tune', module: chapters[1].repairs.length, stability: 95 });
  state.tuning = chapters[1].carriers[0].position - dialDrift(state);
  await open(state, async page => {
    const capture = page.locator('#capture-button');
    const media = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/receiver/station-pilot.m4a'));
    await capture.hover();
    await page.mouse.down();
    await page.locator('#capture-button[data-holding="true"]').waitFor({ state: 'attached' });
    assert.ok((await media).ok());
    await waitTone(page, 1170);
    await page.mouse.up();
    await waitTone(page, 698);
    await page.waitForFunction(() => window.cueProbe.recordings.length > 0);
    assert.equal(await page.locator('#dialogue').isVisible(), false);
    assert.ok((await saved(page)).records['first-watch.1']);
    const recording = await page.evaluate(() => window.cueProbe.recordings[0]);
    assert.equal(recording.offset, 0);
    assert.ok(recording.duration > 3.9 && recording.duration < 4.2);
    assert.equal(await countTone(page, 1170), 1);
    assert.equal(await countTone(page, 698), 1);
    metrics.capture = recording;
  });
}

async function finalRepairs() {
  const frequencies = [1320, 1320, 1320, 1320, 133, 440, 330, 930, 311];
  for (const [index, frequency] of frequencies.entries()) {
    const stage = index + 2;
    const module = chapters[stage].repairs.length - 1;
    const part = chapters[stage].repairs[module];
    const state = fixture(stage, { phase: 'repair', module, openBay: true,
      repairStep: part.kind === 'screw' ? part.steps.length - 1 : 0 });
    await open(state, async page => {
      const options = page.locator('#repair-options');
      if (!await options.isVisible()) await page.locator('#bay-input-toggle').click();
      const finalStep = part.kind === 'screw' ? part.steps.at(-1) : part.steps[0];
      assert.equal(await countTone(page, frequency), 0);
      await options.getByRole('button', { name: finalStep, exact: true }).click();
      await waitTone(page, frequency);
      const snapshot = await saved(page);
      assert.equal(snapshot.phase, 'tune', `stage ${stage} final repair`);
      assert.equal(snapshot.reviewStarted, Boolean(chapters[stage].review));
      assert.equal(await page.locator('#dialogue').isVisible(), false);
      assert.equal(await countTone(page, frequency), 1);
    });
  }
  metrics.repairCues = frequencies.length;
}

async function reviewPause() {
  await open(fixture(6, {
    phase: 'tune', module: chapters[6].repairs.length, queue: [{ id: 'second-review-pass', page: 1 }],
  }), async page => {
    const dialogue = page.locator('#dialogue-text');
    const origin = await next(page).evaluate(button => {
      button.addEventListener('click', () => { window.revealStarted = performance.now(); }, { capture: true, once: true });
      return performance.now();
    });
    assert.ok(origin > 0);
    await next(page).click();
    assert.equal(await dialogue.textContent(), '');
    assert.ok(await next(page).isDisabled());
    assert.equal(await page.locator('#radio-audio').evaluate(audio => audio.muted), true);
    await page.waitForFunction(() => document.getElementById('dialogue-text').textContent.includes('被你看见了啊'));
    const elapsed = await page.evaluate(() => performance.now() - window.revealStarted);
    assert.ok(elapsed >= 1995, `review silence was ${elapsed} ms`);
    assert.equal(await next(page).isDisabled(), false);
    assert.equal(await page.locator('#radio-audio').evaluate(audio => audio.muted), false);
    metrics.reviewPauseMs = Math.round(elapsed);
  });
}

async function deepSpacePause() {
  const state = fixture(8, {
    phase: 'tune', module: chapters[8].repairs.length, records: { 'strange.4': 'perfect' },
    queue: [{ id: 'deep-space-peak', page: 0 }],
  });
  await open(state, async page => {
    const audio = page.locator('#dialogue-audio');
    await page.waitForFunction(() => {
      const audio = document.getElementById('dialogue-audio');
      return !audio.paused && Number.isFinite(audio.duration);
    });
    assert.match(await audio.getAttribute('src'), /chu2u-2026-10-21-make-a-good-show\.m4a$/);
    await audio.evaluate(audio => {
      audio.addEventListener('ended', () => { window.excerptEnded = performance.now(); }, { once: true });
      audio.currentTime = audio.duration - .12;
    });
    await page.waitForFunction(() => Boolean(window.excerptEnded));
    assert.ok(await next(page).isDisabled());
    assert.equal(await page.locator('#radio-audio').evaluate(audio => audio.muted), true);
    await page.waitForFunction(() => !document.getElementById('dialogue-next').disabled);
    const elapsed = await page.evaluate(() => performance.now() - window.excerptEnded);
    assert.ok(elapsed >= 1995, `excerpt silence was ${elapsed} ms`);
    await next(page).click();
    assert.match(await page.locator('#dialogue-text').textContent(), /安静了两秒/);
    metrics.deepSpacePauseMs = Math.round(elapsed);
  });
}

function broadcastFixture(result) {
  const state = fixture(10, { phase: 'choice', module: chapters[10].repairs.length,
    warnings: result === 'bad' ? 3 : 0 });
  state.records = Object.fromEntries(requiredSignals(state).map(key => [key, 'perfect']));
  if (result === 'bad') {
    state.reviews = Object.fromEntries(['first-review', 'overload', 'clearance'].map(id => [id, { submitted: 0 }]));
  }
  if (result === 'true') state.kit.slots = ['foil-hat-burnt'];
  return state;
}

async function ending(result, withVideo = false) {
  const state = result === 'dehydrated' ? fixture(10, { phase: 'end', result, water: 0,
    queue: [{ id: 'ending', page: 0 }] }) : broadcastFixture(result);
  await open(state, async page => {
    if (result === 'dehydrated') {
      await waitTone(page, 440);
      assert.equal(await countTone(page, 87), 0);
      await next(page).click();
      await waitTone(page, 87);
      metrics.death = ['instrument-stop', 'collapse'];
      return;
    }
    // Fixture-only override. The production data object is the one the app is using.
    await page.evaluate(async ({ result, withVideo, stagedVideo }) => {
      const { outcomes } = await import('/src/campaign-data.mjs');
      outcomes[result].video = withVideo ? stagedVideo ? undefined : 'assets/staging/endings/true.mp4' : '';
      if (withVideo && !stagedVideo) {
        outcomes[result].pv[1].videoStart = 1;
        outcomes[result].pv[2].videoStart = 2.2;
      }
    }, { result, withVideo, stagedVideo });
    await page.getByRole('button', { name: '开始终极广播' }).click();
    if (withVideo) {
      const video = page.locator('#pv-video');
      assert.match(await video.getAttribute('src'), /assets\/staging\/endings\/true\.mp4$/);
      await video.evaluate(video => video.play());
      await waitTone(page, 77);
      await waitNoise(page, .46);
      await waitTone(page, 170);
      await video.evaluate(video => { video.currentTime = .2; });
      await waitTone(page, 77, 2);
      await waitNoise(page, .46, 2);
      await waitTone(page, 170, 2);
      assert.equal(await countTone(page, 77), 2);
      assert.equal(await countTone(page, 170), 2);
      const videoTones = await page.evaluate(() => window.cueProbe.videoTones);
      const cruises = videoTones.filter(([frequency]) => frequency === 77).map(([, time]) => time);
      const simmers = videoTones.filter(([frequency]) => frequency === 170).map(([, time]) => time);
      assert.ok(cruises.every(time => time < .5), JSON.stringify(videoTones));
      const simmerCut = stagedVideo ? await video.evaluate(media => media.duration * 2 / 3) : 2.2;
      assert.ok(simmers.every(time => time >= simmerCut && time < simmerCut + .25), JSON.stringify(videoTones));
      metrics.video = { duration: await video.evaluate(video => video.duration), rewind: true,
        cruiseAt: cruises.map(time => Number(time.toFixed(3))), simmerAt: simmers.map(time => Number(time.toFixed(3))) };
      return;
    }
    assert.equal(await page.locator('#pv-video').isVisible(), false);
    const advance = page.locator('#pv-next');
    if (result === 'true') await waitTone(page, 77);
    else if (result === 'normal') await waitTone(page, 95);
    else assert.equal((await tones(page)).length, 0, result + ' first shot');
    await advance.click();
    if (result === 'true') await waitNoise(page, .46);
    else await waitTone(page, result === 'bad' ? 210 : 46);
    await advance.click();
    if (result === 'normal') assert.equal(await countTone(page, 46), 1);
    else await waitTone(page, result === 'bad' ? 107 : 170);
    await advance.click();
    if (result === 'bad') {
      await waitNoise(page, .33, 1, true);
      assert.equal((await noise(page)).filter(sound => sound.loop).length, 1);
      assert.ok(await next(page).isEnabled());
      await next(page).click();
      assert.equal((await noise(page)).filter(sound => sound.loop).length, 1);
    }
    while (await next(page).isVisible()) await next(page).click();
    if (result === 'true') {
      await page.getByRole('button', { name: '回看结局' }).click();
      await waitTone(page, 77, 2);
    }
    metrics[result] = 'pass';
  }, withVideo);
}

try {
  await captureOnly();
  await finalRepairs();
  await reviewPause();
  await deepSpacePause();
  for (const result of ['bad', 'normal', 'true', 'dehydrated']) await ending(result);
  if (movie || stagedVideo) await ending('true', true);
  console.log(JSON.stringify(metrics));
} finally {
  await browser.close();
}
