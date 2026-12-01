// Run against a built-game URL served on loopback. Use xvfb-run on Jiaolong without a display.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { hostname } from 'node:os';
import { campaignSaveKey, newShift, restoreShift, startShift } from '../src/campaign.mjs';
import { chapters } from '../src/campaign-data.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const url = process.argv[2];
assert.ok(url, 'Pass the built-game URL');
const path = '/assets/radio/score/BV12pHq6BEnc.m4a';
const coldLine = '……三轮全都没过啊。9527，我给过你三次机会了。';
const webgl = process.env.FAILURE_BGM_WEBGL !== '0';
const browser = await chromium.launch({ headless: false, args: [webgl ? '--enable-unsafe-swiftshader' : '--disable-webgl'] });

function fixture(stage, fields) {
  const state = Object.assign(newShift(), { stage });
  assert.ok(startShift(state));
  Object.assign(state, { phase: 'tune', module: chapters[stage].repairs.length, water: 94, queue: [] }, fields);
  return restoreShift(JSON.stringify(state));
}

function reviewFixture(stage, earlierFailures = []) {
  return fixture(stage, {
    reviewStarted: true, work: chapters[stage].review.deadline - 2,
    reviews: Object.fromEntries([3, 6].filter(prior => prior < stage).map(prior => [chapters[prior].id, {
      submitted: earlierFailures.includes(prior) ? 0 : chapters[prior].review.quota,
    }])),
  });
}

async function run(state, check) {
  const context = await browser.newContext({ viewport: { width: 960, height: 760 }, reducedMotion: 'reduce' });
  const errors = [];
  try {
    await context.addInitScript(({ key, state, path, coldLine }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(state));
      const proof = window.scoreProof = { events: [] };
      const line = () => document.getElementById('dialogue-text')?.textContent;
      function record(type, audio) {
        proof.events.push({ type, at: performance.now(), media: audio.currentTime,
          path: new URL(audio.currentSrc || audio.src, location.href).pathname,
          paused: audio.paused, ended: audio.ended, audioBytes: audio.webkitAudioDecodedByteCount,
          muted: audio.muted, volume: audio.volume, line: line(), radioMuted: document.getElementById('radio-audio').muted,
          advanceDisabled: document.getElementById('dialogue-next').disabled });
      }
      window.Audio = class extends Audio {
        constructor(...args) {
          super(...args);
          proof.audio = this;
          for (const type of ['playing', 'timeupdate', 'pause', 'ended', 'error']) {
            this.addEventListener(type, () => record(type, this));
          }
        }
        pause() {
          const wasPlaying = !this.paused && this.currentSrc && new URL(this.currentSrc).pathname === path;
          super.pause();
          if (wasPlaying) record('pause-call', this);
        }
      };
      new MutationObserver(() => {
        if (!proof.cold && line() === coldLine) {
          proof.cold = { at: performance.now(), paused: proof.audio.paused, media: proof.audio.currentTime };
        }
      }).observe(document, { subtree: true, childList: true, characterData: true });
    }, { key: campaignSaveKey, state, path, coldLine });
    const page = await context.newPage();
    page.setDefaultTimeout(18000);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    try {
      const result = await check(page);
      assert.deepEqual(errors, []);
      return result;
    } catch (error) {
      const proof = await page.evaluate(() => ({ events: window.scoreProof.events.slice(-20), cold: window.scoreProof.cold }));
      console.error({ stage: state.stage, priorWarnings: state.warnings, errors, ...proof });
      throw error;
    }
  } finally {
    await context.close();
  }
}

const next = page => page.locator('#dialogue-next');
const copy = page => page.locator('#dialogue-text');
const readSave = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), campaignSaveKey);
const ms = value => Math.round(value);
const seconds = value => Number(value.toFixed(3));

async function failure(page, expectedBeat, abrupt = false) {
  // Give normal browser autoplay policy a genuine user interaction before the review expires.
  await page.locator('#stage-title').click();
  await page.waitForFunction(path => window.scoreProof.events.some(event => event.path === path && event.type === 'playing'), path);
  await page.waitForFunction(({ path, abrupt }) => window.scoreProof.events.some(event =>
    event.path === path && (event.type === 'timeupdate' && event.media >= 0.20 || abrupt && event.type === 'pause')), { path, abrupt });
  const events = () => page.evaluate(path => window.scoreProof.events.filter(event => event.path === path), path);
  const playing = (await events()).find(event => event.type === 'playing');
  const advanced = (await events()).find(event => event.type === 'timeupdate' && event.media >= 0.20);
  assert.ok(!playing.paused && !playing.muted && playing.volume > 0);
  assert.ok(advanced.media > playing.media && advanced.audioBytes > 0);
  const saved = await readSave(page);
  assert.equal(saved.queue[0].id, expectedBeat);
  assert.equal(saved.reviews[chapters[saved.stage].id].passed, false);
  const evidence = { beat: expectedBeat, warnings: saved.warnings, event: 'playing',
    mediaAtPlayingSec: seconds(playing.media), mediaAtTimeupdateSec: seconds(advanced.media),
    decodedAudioBytes: advanced.audioBytes, unmutedVolume: playing.volume };
  if (!abrupt) {
    assert.match(await copy(page).textContent(), /^啪！/);
    return evidence;
  }
  assert.equal(playing.line, '');
  assert.equal(playing.advanceDisabled, true);
  assert.equal(playing.radioMuted, true);
  await copy(page).getByText(coldLine, { exact: true }).waitFor();
  await page.waitForFunction(path => window.scoreProof.cold && window.scoreProof.events.some(event =>
    event.path === path && event.type === 'pause'), path);
  const log = await events();
  const paused = log.find(event => event.type === 'pause');
  const pauseCall = log.find(event => event.type === 'pause-call');
  const cut = pauseCall ?? paused;
  const cold = await page.evaluate(() => window.scoreProof.cold);
  assert.ok(cut.paused && !cut.ended && paused.paused && !paused.ended);
  assert.ok(cut.media >= 0.73 && cut.media < 1.1, `cut at ${cut.media}s`);
  assert.equal(cut.volume, playing.volume);
  assert.equal(cut.line, '');
  assert.ok(cut.at <= cold.at && cold.paused);
  assert.equal(cold.media, cut.media);
  await next(page).click();
  assert.match(await copy(page).textContent(), /明晚把最后一次/);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await copy(page).getByText(/明晚把最后一次/).waitFor();
  await next(page).click();
  assert.match(await copy(page).textContent(), /走吧，把最后一班值完/);
  const stayedSilent = await page.evaluate(() => window.scoreProof.audio.paused && window.scoreProof.events.every(event => event.type !== 'playing'));
  assert.ok(stayedSilent);
  assert.ok(await page.locator('#radio-audio').evaluate(audio => audio.muted));
  return { ...evidence, lineHiddenAtOnset: true, advanceLockedAtOnset: true, radioMuted: true,
    cut: { event: 'pause', method: pauseCall ? 'explicit pause' : 'native media fragment',
      mediaSec: seconds(cut.media), afterPlayingMs: ms(cut.at - playing.at),
      beforeColdLineMs: ms(cold.at - cut.at), lineAtPause: cut.line, unchangedVolume: true, ended: false },
    coldLine, silentAfterAdvanceAndReload: true };
}

async function reviewSilence(page) {
  await copy(page).getByText(/墙角那块地下备用电表/).waitFor();
  await next(page).evaluate(button => button.addEventListener('click', () => {
    window.silenceStart = performance.now();
    const text = document.getElementById('dialogue-text');
    const observer = new MutationObserver(() => {
      if (!text.textContent.includes('被你看见了啊')) return;
      window.silenceEnd = performance.now();
      observer.disconnect();
    });
    observer.observe(text, { childList: true, characterData: true, subtree: true });
  }, { capture: true, once: true }));
  await next(page).click();
  assert.equal(await copy(page).textContent(), '');
  assert.ok(await next(page).isDisabled());
  assert.ok(await page.evaluate(() => window.scoreProof.audio.paused && document.getElementById('radio-audio').muted));
  await copy(page).getByText(/被你看见了啊/).waitFor();
  const durationMs = await page.evaluate(() => window.silenceEnd - window.silenceStart);
  assert.ok(durationMs >= 1995 && (webgl || durationMs < 2800), `CH06 silence ${durationMs}ms`);
  assert.ok(await next(page).isEnabled());
  return { durationMs: ms(durationMs), scorePausedAndRadioMutedDuringHold: true };
}

async function excerptSilence(page) {
  await next(page).click();
  const clip = page.locator('#dialogue-audio');
  await page.waitForFunction(() => document.getElementById('dialogue-audio').currentTime > 0.2);
  assert.match(await clip.getAttribute('src'), /chu2u-2026-10-21-make-a-good-show\.m4a$/);
  await clip.evaluate(audio => audio.addEventListener('ended', () => {
    window.silenceStart = performance.now();
  }, { once: true }));
  // Let the unmodified clip finish naturally so the actual ended event starts the hold.
  await page.waitForFunction(() => window.silenceStart, undefined, { timeout: 50000 });
  assert.ok(await next(page).isDisabled());
  assert.ok(await page.evaluate(() => window.scoreProof.audio.paused && document.getElementById('radio-audio').muted));
  await page.waitForFunction(() => !document.getElementById('dialogue-next').disabled);
  const durationMs = await page.evaluate(() => performance.now() - window.silenceStart);
  assert.ok(durationMs >= 1995 && (webgl || durationMs < 2800), `CH08 silence ${durationMs}ms`);
  await next(page).click();
  assert.match(await copy(page).textContent(), /安静了两秒/);
  return { durationMs: ms(durationMs), excerptEnd: 'natural', scorePausedAndRadioMutedDuringHold: true };
}

async function credits(page) {
  await page.getByRole('button', { name: '设置', exact: true }).click();
  await page.getByRole('heading', { name: '音频鸣谢', exact: true }).waitFor();
  const link = page.getByRole('link', { name: /查岗未达标配乐.*爱尔兰精灵宝/ });
  assert.equal(await link.getAttribute('href'), 'https://www.bilibili.com/video/BV12pHq6BEnc/');
  return { uploader: '爱尔兰精灵宝', source: await link.getAttribute('href'), location: '值班设置 / 音频鸣谢' };
}

try {
  const asset = await readFile(new URL(`../public${path}`, import.meta.url));
  const hash = value => createHash('sha256').update(value).digest('hex');
  const served = await fetch(new URL(path, url));
  assert.ok(served.ok);
  assert.equal(hash(Buffer.from(await served.arrayBuffer())), hash(asset));
  const report = {
    timestamp: new Date().toISOString(), host: hostname(), browser: `headed Chromium ${browser.version()}`,
    rendering: webgl ? 'WebGL enabled' : 'game fallback with WebGL disabled',
    url, fixture: 'Generated campaign saves. Review deadlines expire in the game with standard autoplay policy.',
    asset: { path, bytes: asset.length, sha256: hash(asset) },
    failedReviews: {
      CH03: await run(reviewFixture(3), page => failure(page, 'first-review-fail')),
      CH06: await run(reviewFixture(6, [3]), page => failure(page, 'second-review-fail')),
      CH09_B1: await run(reviewFixture(9), page => failure(page, 'final-review-fail')),
      CH09_B2: await run(reviewFixture(9, [3, 6]), page => failure(page, 'final-review-fail-final', true)),
    },
    timedSilences: {
      CH06: await run(fixture(6, { queue: [{ id: 'second-review-pass', page: 1 }] }), reviewSilence),
      CH08: await run(fixture(8, { records: { 'strange.4': 'perfect' },
        queue: [{ id: 'auxiliary-resonance', page: 0 }, { id: 'deep-space-peak', page: 0 }] }), excerptSilence),
    },
    credits: await run(fixture(3, {}), credits),
  };
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
