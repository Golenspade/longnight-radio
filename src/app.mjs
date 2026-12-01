import './style.css';
import './campaign.css';
import './service-ui.css';
import './inventory-visuals.css';
import './station-equipment.css';
import { createServiceUI } from './service-ui.mjs';
import { drawReception, signalBadge } from './signal-art.mjs';
import { createSignalPlayer } from './signal-player.mjs';
import { clipAudioUrl, clipForRecord, clipForScene, receiverClips } from './receiver-clips.mjs';
import { debutSources } from './debut-sources.mjs';
import { renderBayControls } from './bay-controls.mjs';
import { repairLayout } from './repair-layout.mjs';
import { createSideRadio } from './radio.mjs';
import { createCampaignScore, reviewFailureTrack } from './campaign-score.mjs';
import { pvShotCue, videoShotIndex } from './ending-audio.mjs';
import { clips, songs } from './radio-library.mjs';
import { characters, chapters, outcomes } from './campaign-data.mjs';
import {
  takeStageDirections, allCampaignRecords, amountSubmitted, buy, campaignSaveKey, canCloseChapter, chooseBanter, chooseEvent, completeChapter,
  continueScene, currentChapter, currentScene, discardProp, finishSceneAudio, finishScenePause, galleryNames, inspectBay, leaveShop, machineView, newShift, observeTime,
  partToRepair, pendingSignals, recordByKey, releaseCapture, rememberRadioClip, reopenEnding, repairStep,
  requestedReview, requiredSignals, restoreShift, retryChapter, shopAvailable, signalReading, skipBanter,
  startCapture, startShift, stationMood, submittedThisCycle, submitSignals, tuneComplete, tuneDial, turnRate, useProp,
} from './campaign.mjs';
import { createWorld } from './world.mjs';
import './prop-actions.css';
import { propFromId, props } from './prop-catalog.mjs';
import {
  canDiscardProp, canUseProp, carriedProp, chapterLabel, clearanceDiscount, clearanceStage,
  hatProtectionLabel, kitCapacity, lattePlan, propPrice, purchaseIssue, wornHat,
} from './prop-kit.mjs';
import { createPropCinema } from './prop-cinema.mjs';
import { mountPlayerPortrait } from './player-portrait.mjs';
import { enableAudio, loadClipRecording, playCue, playSignal, playSignalRecording, silenceAudio, startCue, stopForegroundAudio } from './audio.mjs';
import { legacySaveKey, restoreSave, saveKey } from './game.mjs';
import { stages as oldChapters } from './story.mjs';

const $ = id => document.getElementById(id);
const digits = n => String(n).padStart(2, '0');
const setText = (node, copy) => { if (node.textContent !== String(copy)) node.textContent = copy; };
const assets = `${import.meta.env.BASE_URL}assets/campaign/`;
const stagedEndingVideos = new Set(Object.keys(import.meta.glob('/public/assets/staging/endings/*.mp4')));
const stagedStills = new Set(Object.keys(import.meta.glob('/public/assets/staging/**/*.webp')));
function stagedStill(path, fallback) {
  return stagedStills.has('/public/assets/staging/' + path + '.webp')
    ? import.meta.env.BASE_URL + 'assets/staging/' + path + '.webp' : fallback;
}
function campaignArt(name) {
  const ending = Object.entries(outcomes).find(([, value]) => value.art.includes(name));
  const fallback = assets + name + '.webp';
  if (ending) return stagedStill('endings/' + ending[0] + '-cg', fallback);
  if (name === 'development-check') return stagedStill(name, assets + 'opening.webp');
  return fallback;
}
const scenery = {
  'night-sky': { url: stagedStill('photos/night-sky', `${import.meta.env.BASE_URL}assets/observatory-sky.webp`), label: '窗外夜空' },
  'station-lights': { url: stagedStill('photos/station-lights', `${assets}opening.webp`), label: '站里刚亮的灯' },
};
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const score = createCampaignScore();
const icons = {
  settings: '<path d="m10 3-1 2.5-2 .9-2.5-.9-1.7 3 1.9 1.9v2.2L2.8 14.5l1.7 3 2.6-.9 2 .9 1 2.5h3.8l1-2.5 2-.9 2.6.9 1.7-3-1.9-1.9v-2.2l1.9-1.9-1.7-3-2.5.9-2-.9L14 3z"/><circle cx="12" cy="11.5" r="2.7"/>',
  camera: '<path d="M3 7h5l2-2h4l2 2h5v12H3z"/><circle cx="12" cy="13" r="3.3"/>',
};
document.querySelectorAll('[data-icon]').forEach(node => {
  const size = node.dataset.icon === 'camera' ? 16 : 19;
  node.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[node.dataset.icon]}</svg>`;
});

const stageDots = chapters.map(() => document.createElement('i'));
$('track').append(...stageDots);

let state;
let revision = 0;
let storageAvailable = true;
try {
  const raw = localStorage.getItem(campaignSaveKey);
  state = restoreShift(raw);
  revision = readRevision(raw);
} catch {
  storageAvailable = false;
  state = newShift();
}

let world;
let camera = 'station';
let repairLead = '';
let webglReady = false;
let keyboardRepair = false;
let layoutPart;
let layout = [];
let layoutBreaker = null;
function currentLayout() {
  const part = partToRepair(state);
  const breaker = repairCompletion(part);
  if (part !== layoutPart || breaker !== layoutBreaker) {
    layoutBreaker = breaker;
    layoutPart = part;
    layout = breaker
      ? [{ id: 'breaker', type: 'switch', value: breaker, x: -.16, y: .04 }]
      : repairLayout(part, state.stage, state.module);
  }
  return layout;
}
function modelRepair() { return webglReady && !keyboardRepair; }
function focusRepair(selector) {
  if (modelRepair()) $('world').focus({ preventScroll: true });
  else document.querySelector(selector)?.focus({ preventScroll: true });
}
let bayReaction = null;
let feedback = '';
let flashUntil = 0;
let impactUntil = 0;
let stageTimer;
let noticeTimer;
let modalTrigger = null;
let modalKind = '';
let releaseRecording;
let previewPlayback;
let captureInput = null;
let titleOpen = false;
let presentedOutcome = null;
let presentedResults = false;
let pv = null;
let pvTimer;
let stopPVSfx;
let stopDeathSfx;
let currentAudioBeat = '';
let narrativeAudioTimer;
let narrativeAudio = null;
let narrativeAudioReady = true;
let finishNarrativePlayback;
let narrativeSilence = false;
let scenePauseTimer;
let stopEndingBed;
let endingBedCue;
let stageActions = [];
let currentActionUntil = 0;
let directedState;
let previewVersion = 0;
let recordingPlaying = false;
let lastWrite = performance.now();
let lastTick = performance.now();
let lastDraw = '';
let previousScene = '';
const propCinema = createPropCinema();
let hudPose = 'wet';
let lastChapter = state.stage;
let lastRecordTotal = Object.keys(state.records).length;
let lastWarning = state.warnings;
let lastStatus = '';
let nextWhisper = 0;
let comicTimer;
let lastInterference = 0;
let active = !document.hidden;
const radio = createSideRadio({
  root: document, songs, clips, assetBase: import.meta.env.BASE_URL,
  onClip(clip) {
    if (clip.frequency === '031') {
      const comic = $('radio-comic-pop');
      clearTimeout(comicTimer);
      comic.hidden = true;
      requestAnimationFrame(() => {
        comic.hidden = false;
        comicTimer = setTimeout(() => { comic.hidden = true; }, 1800);
      });
    }
    if (!rememberRadioClip(state, clip)) return;
    const aside = clip.frequency === '287' ? '前辈说，这台电台又串到有趣的频道了。' : clip.bonus && state.phase !== 'end' ? 'San +5' : '';
    notice(`捕获珍贵切片 · ${clip.title}${aside ? ` · ${aside}` : ''}`, signalBadge('recording'));
    changed();
  },
});

const node = (tag, className, text) => {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text != null) item.textContent = text;
  return item;
};
const serviceUI = createServiceUI(node);
const serviceKinds = new Set(['shop', 'bag', 'handoff', 'archive', 'record', 'receiver-gallery', 'radio-gallery', 'legacy', 'endings', 'ending', 'gallery', 'result']);

function recordingByKey(key) {
  const record = recordByKey(key);
  const clip = clipForRecord(key);
  if (!record) return null;
  const choice = record.titleChoice && chapters[record.stage].beats.find(beat => beat.choice?.id === record.titleChoice)?.choice;
  const selected = choice?.options?.find(option => option.id === state.choices[record.titleChoice]);
  return { ...record, title: selected?.archiveTitle ?? record.title, clip };

}

function stopReceiverPreview() {
  previewVersion += 1;
  previewPlayback?.stop();
  previewPlayback = null;
}

async function previewReception(clip, complete = false) {
  stopReceiverPreview();
  const version = previewVersion;
  const buffer = await loadClipRecording(clipAudioUrl(clip));
  if (!buffer || version !== previewVersion || !state.options.sound || $('modal').open || !active) return;
  const [offset, end] = complete ? [0, buffer.duration] : clip.preview ?? [0, 5];
  previewPlayback = playSignalRecording(buffer, () => {
    if (version === previewVersion) previewPlayback = null;
  }, { offset, limit: end - offset, volume: .67, fade: .035 });
}

function button(copy, onClick, style = 'subtle', disabled = false) {
  const item = node('button', style, copy);
  item.type = 'button';
  item.disabled = disabled;
  item.addEventListener('click', onClick);
  return item;
}

function notice(copy, visual) {
  clearTimeout(noticeTimer);
  const line = node('div', 'notice-line', copy);
  if (visual) line.prepend(visual);
  $('notice').replaceChildren(line);
  noticeTimer = setTimeout(() => $('notice').replaceChildren(), 3000);
}

function sfx(name) {
  if (!state.options.sound || !active || narrativeSilence || playCue(name)) return;
  const playingState = state;
  void enableAudio().then(ready => {
    if (ready && playingState === state && state.options.sound && active && !narrativeSilence) playCue(name);
  });
}

function dispatchSceneCues(cue) {
  const names = Array.isArray(cue) ? cue : cue ? [cue] : [];
  for (const name of names) sfx(({
    capture: 'chime', signature: 'handoff', 'review-bell': 'check', 'door-slam': 'door', writing: 'wire',
  })[name] ?? name);
  if (names.includes('impact')) impactUntil = performance.now() + 650;
}

function dispatchStageDirections() {
  if (directedState !== state || titleOpen || pv || state.result) {
    stageActions = [];
    currentActionUntil = 0;
    directedState = state;
  }
  const events = takeStageDirections(state) ?? [];
  if (titleOpen || pv || state.result) return false;
  stageActions.push(...events);
  for (const event of events) dispatchSceneCues(event.sfx);
  return events.some(event => event.sfx);
}

function readRevision(raw) {
  try { return Number(JSON.parse(raw)?.revision) || 0; } catch { return 0; }
}

function save() {
  lastWrite = performance.now();
  if (!storageAvailable) return;
  try {
    const raw = localStorage.getItem(campaignSaveKey);
    if (readRevision(raw) > revision) {
      acceptSave(raw);
      return;
    }
    localStorage.setItem(campaignSaveKey, JSON.stringify({ ...state, revision: ++revision }));
  } catch {
    storageAvailable = false;
    notice('浏览器无法保存这一班的进度。');
  }
}

function acceptSave(raw) {
  if (readRevision(raw) <= revision) return;
  endCapture();
  state = restoreShift(raw);
  revision = readRevision(raw);
  resetPresentation();
  render();
}

window.addEventListener('storage', event => {
  if (event.key === campaignSaveKey) acceptSave(event.newValue);
});
window.addEventListener('pagehide', save);
document.addEventListener('visibilitychange', () => {
  active = !document.hidden;
  lastTick = performance.now();
  if (!active) {
    endCapture();
    clearTimeout(pvTimer);
    if (pv && !$('pv-video').hidden) pv.resumeOnVisible = !$('pv-video').paused;
    $('pv-video').pause();
    stopPVSound();
    narrativeAudio?.pause();
    stopReceiverPreview();
    save();
  } else if (pv && $('pv-video').hidden) {
    schedulePV();
  } else if (pv?.resumeOnVisible) {
    pv.resumeOnVisible = false;
    void $('pv-video').play().catch(() => {});
  } else if (narrativeAudio && !narrativeAudioReady && !narrativeSilence && state.options.sound) {
    resumeNarrativeAudio(narrativeAudio, finishNarrativePlayback);
  }
  render();
});

function changed(renderModal = false) {
  save();
  render();
  if (renderModal) {
    if (currentScene(state)) closeModal();
    else if (modalKind === 'shop') showShop();
    else if (modalKind === 'bag') showBag();
    else if (modalKind === 'handoff') showHandoff();
  }
}

function reduced() {
  return state.options.reduced || motionPreference.matches;
}

function changeCamera() {
  camera = camera === 'station' ? 'detail' : 'station';
  $('view-button').setAttribute('aria-pressed', String(camera === 'detail'));
}

function setImage(img, url) {
  if (img.dataset.requested !== url) {
    img.dataset.requested = url;
    img.hidden = false;
    img.setAttribute('src', url);
  }
}

function storyKey(scene) {
  return scene ? `${state.stage}:${scene.id}:${scene.page}${scene.heldLine ? ':hold' : ''}` : '';
}

function focusNarrative(scene) {
  const target = scene.choice ? $('dialogue-options').firstElementChild : $('dialogue-next');
  (target?.disabled ? $('dialogue-text') : target)?.focus({ preventScroll: true });
}

function storyHighlight(scene) {
  const highlight = scene?.highlight ?? scene?.line?.highlight;
  if (Array.isArray(highlight)) return highlight.join(' ');
  return ({
    hydration: 'water', water: 'water', sanity: 'san', San: 'san', san: 'san', stability: 'stability',
    Power: 'power', Relay: 'relay', Array: 'array', qte: 'capture', phone: 'phone',
  })[highlight] ?? highlight ?? '';
}

function stopNarrativeAudio() {
  clearTimeout(narrativeAudioTimer);
  if (narrativeAudio) {
    narrativeAudio.onended = narrativeAudio.onerror = narrativeAudio.onpause = null;
    narrativeAudio.pause();
  }
  narrativeAudio = null;
  narrativeAudioReady = true;
  finishNarrativePlayback = null;
  narrativeSilence = false;
  currentAudioBeat = '';
  $('dialogue-audio').hidden = true;
  $('dialogue-audio-skip').hidden = true;
}

function resumeNarrativeAudio(audio, finish) {
  void audio.play().catch(error => {
    if (active && error.name !== 'AbortError') finish();
  });
}

function renderNarrativeAudio(scene) {
  const { audioId } = scene;
  const clip = clipForScene(scene);
  const wait = !scene.audioFinished && (scene.waitForAudio ?? scene.line.waitForAudio);
  const audioKey = audioId || wait ? `${state.stage}:${scene.id}:${scene.page}:${audioId ?? ''}` : '';
  if (audioKey === currentAudioBeat) return;
  stopNarrativeAudio();
  if (!audioKey) return;
  stopReceiverPreview();
  currentAudioBeat = audioKey;
  const audio = $('dialogue-audio');
  narrativeAudioReady = !wait;
  const unlock = () => {
    if (currentAudioBeat !== audioKey || narrativeAudioReady) return;
    narrativeSilence = false;
    narrativeAudioReady = true;
    finishSceneAudio(state, scene.id, scene.page);
    $('dialogue-next').disabled = false;
    $('dialogue-audio-skip').hidden = true;
    syncScore(scene);
    save();
  };
  finishNarrativePlayback = () => {
    if (currentAudioBeat !== audioKey || narrativeAudioReady || narrativeSilence) return;
    $('dialogue-audio-skip').hidden = true;
    if (!scene.pauseAfterAudio) {
      unlock();
      return;
    }
    narrativeSilence = true;
    stopForegroundAudio();
    syncScore(scene);
    narrativeAudioTimer = setTimeout(unlock, scene.pauseAfterAudio * 1000);
  };
  if (!clip) {
    finishNarrativePlayback();
    return;
  }
  narrativeAudio = audio;
  if (!scene.line.text) setText($('dialogue-text'), clip.title);
  audio.setAttribute('aria-label', clip.title);
  audio.muted = !state.options.sound;
  audio.src = clipAudioUrl(clip);
  audio.hidden = false;
  $('dialogue-audio-skip').hidden = !wait;
  $('dialogue-audio-skip').onclick = () => { audio.pause(); finishNarrativePlayback?.(); focusNarrative(scene); };
  audio.onended = audio.onerror = finishNarrativePlayback;
  if (!state.options.sound) finishNarrativePlayback();
  else if (!scene.audioFinished && active) resumeNarrativeAudio(audio, finishNarrativePlayback);
}

function renderNarrative(scene) {
  $('dialogue').hidden = !scene;
  const key = storyKey(scene);
  if (key === previousScene) return;
  previousScene = key;
  clearTimeout(scenePauseTimer);
  const echo = scene?.audioId && scene.recordKey ? recordByKey(scene.recordKey)?.danmaku : null;
  const echoPanel = $('reception-echo');
  echoPanel.hidden = !echo;
  echoPanel.replaceChildren();
  if (echo) {
    echoPanel.setAttribute('aria-label', '观众弹幕，' + echo.count + '条同声回应');
    echoPanel.append(node('strong', '', '观众弹幕 × ' + echo.count));
    const stream = node('div', 'echo-stream');
    // One archived chorus, without inventing sender names or timestamps.
    for (let i = 0; i < echo.count; i++) stream.append(node('div', '', echo.text));
    echoPanel.append(stream);
  }
  if (!scene) {
    stopNarrativeAudio();
    stopDeathSfx?.();
    stopDeathSfx = null;
    return;
  }
  if (scene.heldLine) {
    stopReceiverPreview();
    stopNarrativeAudio();
    narrativeSilence = !scene.bgmLeadIn;
    stopForegroundAudio();
    narrativeAudioReady = false;
    $('dialogue-next').disabled = true;
    setText($('dialogue-text'), '');
    if (!$('modal').open) focusNarrative(scene);
    if (scene.bgmLeadIn) {
      dispatchSceneCues(scene.sfx);
      return;
    }
    const pausedState = state;
    scenePauseTimer = setTimeout(() => {
      if (state === pausedState && finishScenePause(state, scene.id, scene.page)) {
        narrativeSilence = false;
        narrativeAudioReady = true;
        changed();
      }
    }, scene.minimumSeconds * 1000);
    return;
  }
  const { line, page, length, image, choice } = scene;
  const character = characters[line.speaker];
  const name = line.speakerLabel ?? character?.name ?? (scene.audioId ? '主接收机' : '波波局');
  $('dialogue').dataset.guide = String(state.stage === 0);
  $('dialogue').dataset.ending = String(Boolean(state.result));
  $('dialogue').dataset.audioOnly = String(!line.text && Boolean(scene.audioId));
  setText($('speaker-name'), name);
  setText($('speaker-role'), character?.role ?? '');
  setText($('dialogue-step'), `${digits(page + 1)} / ${digits(length)}`);
  setText($('dialogue-text'), line.text);
  $('dialogue-next').hidden = Boolean(choice);
  const options = (choice?.options ?? []).map((option, index) => {
    const control = button(option.text ?? option.label, () => {
      if (chooseBanter(state, index)) changed();
    }, index ? 'subtle' : 'primary');
    const photo = choice.id === 'photo' ? scenery[option.id] : null;
    if (photo) {
      const image = node('img', 'photo-option');
      image.alt = '';
      image.src = photo.url;
      control.prepend(image);
    }
    if (choice.id === 'leak' && option.effects) {
      const delta = value => value > 0 ? `+${value}` : `−${Math.abs(value)}`;
      control.append(node('span', 'choice-effect',
        `水分 ${delta(option.effects.water)} · 稳定度 ${delta(option.effects.stability)}`));
    }
    return control;
  });
  if (choice?.optional) options.push(button('跳过', () => { if (skipBanter(state)) changed(); }));
  $('dialogue-options').replaceChildren(...options);
  setText($('dialogue-next'), page + 1 < length ? '继续' : state.result ? '查看结算' : '继续值班');
  const portrait = $('dialogue-portrait');
  if (character && line.pose) {
    if (portrait.naturalWidth) portrait.hidden = false;
    setImage(portrait, `${assets}portraits/${line.speaker}-${line.pose}.webp`);
  } else portrait.hidden = true;
  const photo = state.stage === 10 && scene.id === 'photos-came-back' ? scenery[state.photo] : null;
  const sceneImage = photo ? stagedStill('photos/return-' + state.photo, photo.url)
    : image ? campaignArt(image) : null;
  $('scene-art').hidden = !sceneImage || Boolean(photo && webglReady);
  if (sceneImage) {
    $('scene-image').alt = photo?.label ?? (state.result ? outcomes[state.result].name : '');
    setImage($('scene-image'), sceneImage);
  }
  if (state.result === 'dehydrated' && scene.sfx) {
    stopDeathSfx?.();
    stopDeathSfx = playEndingCue(scene.sfx);
  } else if (!line.loopSfx) dispatchSceneCues(line.cue ?? scene.sfx);
  renderNarrativeAudio(scene);
  $('dialogue-next').disabled = !narrativeAudioReady;
  if (!$('modal').open) focusNarrative(scene);
}

function portraitPose(scene) {
  if (state.result === 'bad') return 'dry';
  if (state.result === 'true' || state.result === 'hidden') return 'happy';
  if (state.water < 20) return 'dry';
  if (scene?.line?.speaker === 'rookie') return scene.line.pose;
  if (state.san < 39 && state.phase !== 'end') return 'woozy';
  if (state.water < 50) return 'thirst';
  return state.phase === 'tune' ? 'listen' : 'wet';
}

function setMeter(key, value, limit = 100) {
  const meter = $(`${key}-meter`);
  meter.max = limit;
  meter.value = value;
  setText($(`${key}-count`), `${Math.ceil(value)}%`);
}

function renderHud(scene) {
  const chapter = currentChapter(state);
  const arrival = titleOpen || state.phase === 'arrival' && !scene && !pv;
  const inScene = Boolean(scene);
  const working = !arrival && !inScene && !pv && state.phase !== 'end';
  const showConsole = !arrival && !inScene && !pv;
  const pending = pendingSignals(state).length;
  const highlight = storyHighlight(scene) || (working && awaitingSignature() ? 'phone' : '') || (working && state.stage === 0
    ? state.phase === 'repair' ? ['power', 'relay', 'array'][state.module]
      : state.phase === 'tune' ? pending ? 'phone' : !tuneComplete(state) ? 'capture' : '' : '' : state.stage === 10 && working && state.phase === 'choice' ? 'broadcast' : '');
  $('game').dataset.tutorial = arrival ? '0' : '-1';
  $('game').dataset.scene = inScene ? 'dialogue' : pv ? 'pv' : state.phase === 'end' && !arrival ? 'result' : '';
  $('game').dataset.highlight = highlight;
  $('game').dataset.mood = stationMood(state);
  $('game').dataset.distortion = state.san < 25 ? 'severe' : state.san < 45 ? 'low' : 'none';
  $('game').dataset.impact = String(performance.now() < impactUntil);
  document.documentElement.dataset.reduced = String(reduced());
  radio.setMix(recordingPlaying || Boolean(previewPlayback) || narrativeAudio?.paused === false || stationMood(state) === 'storm'
    || scene?.line?.pose === 'angry' || performance.now() < impactUntil || Boolean(pv));
  $('arrival').hidden = !arrival;
  $('title-restart').hidden = !titleOpen;
  setText($('start-shift'), titleOpen ? state.phase === 'end' ? '查看本班结算' : '继续值班' : '去观测所报到');
  $('objective').hidden = !working;
  $('inbox').hidden = !working;
  $('console').hidden = !showConsole;
  $('handoff-open').disabled = arrival || inScene || Boolean(pv) || state.phase === 'end';
  $('pending-count').hidden = !pending;
  $('handoff-open').setAttribute('aria-label', pending ? `手机，${pending} 条待签收` : '手机');
  $('shop-open').hidden = state.stage < 2 || state.stage > 9 || arrival || Boolean(pv);
  $('shop-open').disabled = !working || !shopAvailable(state);
  $('bag-open').disabled = arrival || inScene || Boolean(pv);
  $('settings-open').disabled = Boolean(pv);
  $('radio-open').disabled = Boolean(pv);
  const skip = document.querySelector('.skip');
  skip.href = inScene ? (scene.choice ? '#dialogue-options' : '#dialogue-next') : pv ? '#pv-skip'
    : arrival ? '#start-shift' : '#console';
  setText(skip, inScene ? '跳到对话' : pv ? '跳到影片控制' : arrival ? '跳到报到按钮' : '跳到操作台');
  setText($('track-title'), state.result ? '本班已结束' : `第 ${digits(state.stage)} 关`);
  stageDots.forEach((dot, index) => {
    dot.dataset.state = index < state.stage || state.phase === 'end' && state.result !== 'dehydrated' ? 'complete'
      : index === state.stage ? 'current' : 'pending';
  });
  setText($('pending-count'), pending);
  setText($('wallet'), `${state.coins} 星币`);
  setText($('warnings'), `仇恨之书 ${state.warnings} / 3`);
  setMeter('water', state.water);
  setMeter('san', state.san);
  setMeter('stability', state.stability);
  hudPose = portraitPose(scene);
  const hat = wornHat(state.kit);
  const portrait = $('player-canvas').parentElement;
  if (hat) {
    portrait.dataset.headgear = hat;
    setImage($('player-hat'), new URL('./assets/prop-actions/' + hat + '-portrait.webp', document.baseURI).href);
    $('player-hat').hidden = false;
  } else {
    delete portrait.dataset.headgear;
    $('player-hat').hidden = true;
  }
  portrait.setAttribute('role', 'img');
  portrait.setAttribute('aria-label', hat ? '宇宙猫戴着锡纸帽' : '宇宙猫');
  setImage($('player-image'), `${assets}portraits/rookie-${hudPose}.webp`);
  setText($('objective-index'), `CH ${digits(state.stage)}`);
  setText($('objective-code'), chapter.zone);
  setText($('stage-title'), chapter.name);
  setText($('stage-intro'), chapter.brief ?? '');
  $('stage-intro').hidden = !chapter.brief;
  setText($('stage-frequency'), chapter.frequency.toFixed(3));
  const required = requiredSignals(state);
  const captured = required.filter(key => state.working.includes(key)).length;
  const signed = required.filter(key => state.submitted.includes(key)).length;
  setText($('stage-count'), `${captured} / ${required.length} 已录 · ${signed} 已签`);
  const review = chapter.review;
  $('review-summary').hidden = !review;
  if (review) {
    const result = state.reviews[chapter.id];
    const remaining = Math.max(0, Math.ceil(review.deadline - state.work));
    setText($('review-summary'), result ? `本轮查岗 ${result.passed ? '达标' : '未达标'}`
      : state.reviewStarted ? `查岗 ${Math.floor(remaining / 60)}:${digits(remaining % 60)} · 已签 ${submittedThisCycle(state)} / ${review.quota}`
        : `检修后开始查岗 · 目标 ${review.quota} 条签收`);
  }

}

function syncScore(scene) {
  const chapter = currentChapter(state);
  const review = chapter.review;
  const bgmLeadIn = scene?.bgmLeadIn;
  const reviewRemaining = !titleOpen && review && state.reviewStarted && !state.reviews[chapter.id]
    ? Math.max(0, review.deadline - state.work) : null;
  radio.setSceneSilence(narrativeSilence || Boolean(endingBedCue || bgmLeadIn) || scene?.bgm === 'silence');
  return score.update({
    chapter: state.stage,
    enabled: state.options.sound && active && !titleOpen && !narrativeSilence && !endingBedCue && (bgmLeadIn || $('radio-audio').paused),
    duck: !bgmLeadIn && (recordingPlaying || narrativeAudio?.paused === false || !narrativeAudioReady || Boolean(previewPlayback)),
    reviewRemaining,
    failedReview: ['fail', 'fail-final'].includes(scene?.variant),
    sceneId: scene?.id,
    cue: scene?.bgm,
    bgmLeadIn,
    withdrawal: state.buffs.includes('quit-smoking'),
    ending: state.result,
    shop: modalKind === 'shop' || state.phase === 'shop',
    key: `${state.stage}-${state.result ?? ''}`,
  }) || (Boolean(bgmLeadIn) && !state.options.sound);
}

function openBay(index) {
  if (state.openBay || !inspectBay(state, index)) return;
  sfx('panel');
  feedback = '';
  repairLead = '';
  flashUntil = performance.now() + 350;
  changed();
  focusRepair('#repair-options button:enabled');
}

function repairCompletion(part = partToRepair(state)) {
  return state.openBay && part?.completionAction && state.repairStep === part.steps.length ? part.completionAction : null;
}

function doRepair(value, control) {
  const part = partToRepair(state);
  if (!part) return;
  const index = state.module;
  const result = repairStep(state, value);
  bayReaction = { index, stage: state.stage, control, action: result, until: performance.now() + 820 };
  repairLead = '';
  const completion = repairCompletion(part);
  feedback = {
    wrong: part.kind === 'screw' ? '顺序错了，压板松开。按报告的顺序重新固定。' : '复测未通过，检查对应读数或插口标识。',
    progress: completion ? `接线完成。按「${completion}」复测。`
      : part.kind === 'wire' ? '接线通路确认。' : '压板固定一处。',
    fixed: '',
    linked: '这一路已经接好。',
  }[result] ?? '';
  if (result === 'wrong') sfx('reject');
  if (result === 'progress') sfx(part.kind === 'wire' ? 'wire' : 'bolt');
  if (result === 'fixed') {
    flashUntil = performance.now() + 420;
    notice(currentChapter(state).storm && state.phase === 'tune' ? '低频互锁已解除' : `${part.name} · 通过复测`);
    if (!dispatchStageDirections()) sfx(part.sfx ?? (state.stage === 0 && state.phase === 'tune' ? 'power' : 'service'));
  }
  changed();
  if (state.queue.length || state.phase === 'end') return;
  if (result === 'fixed') {
    if ($('repair-controls').hidden) $('dial').focus({ preventScroll: true });
    else focusRepair('#module-row button:enabled');
  } else if (completion) $('breaker-close').focus({ preventScroll: true });
  else focusRepair('#repair-options button:enabled');
}

function chooseLead(lead) {
  repairLead = lead;
  feedback = '';
  renderControls(true);
  focusRepair('#repair-options [data-terminal="port"]:enabled');
}

function renderRepair() {
  renderBayControls({
    state, chapter: currentChapter(state), part: partToRepair(state), selected: repairLead,
    feedback, response: feedback ? bayReaction?.action ?? '' : '', onOpen: openBay, onRepair: doRepair,
    onLead: chooseLead, physical: modelRepair(), webglReady,
    onSwitchInput() {
      keyboardRepair = !keyboardRepair;
      renderControls(true);
      if (modelRepair()) $('world').focus({ preventScroll: true });
      else focusRepair(state.openBay ? '#repair-options button:enabled' : '#module-row button:enabled');
    },
  });
}

function awaitingSignature() {
  if (state.phase !== 'tune') return false;
  const ordinal = currentChapter(state).signBeforeRecording?.[state.working.length + 1];
  if (!ordinal) return false;
  const key = requiredSignals(state)[ordinal - 1];
  return Object.hasOwn(state.records, key) && !state.submitted.includes(key);
}

const statusLabels = { search: '搜索中', locked: '窄峰已锁定', noise: '宽峰干扰', logged: '此路已捕获' };
function renderTuning() {
  const read = signalReading(state);
  const dial = $('dial');
  const position = Math.round(state.tuning * 1000);
  if (Number(dial.value) !== position) dial.value = position;
  const chapter = currentChapter(state);
  const view = machineView(state, read);
  const display = chapter.frequency + (view.tuning - chapter.carriers[0].position) * .22;
  const frequency = Number.isFinite(read.peak?.frequency) && read.status === 'locked' ? read.peak.frequency : display;
  const { guide } = view;
  const lock = state.lock;
  const signFirst = awaitingSignature();
  const capture = $('capture-button');
  drawReception($('reception-scope'), read.peaks, view.tuning, read.status, Boolean(lock), guide);
  setText($('dial-reading'), `${frequency.toFixed(3)} MHz`);
  dial.setAttribute('aria-valuetext', `${frequency.toFixed(3)} MHz`);
  const label = $('signal-label');
  const direction = guide?.target ? (view.tuning < guide.target.position ? '向右调' : '向左调') : '';
  label.dataset.status = lock && !guide?.aligned ? 'reacquire' : read.status;
  setText(label, lock
    ? (guide?.aligned ? '正在录音 · 保持按住' : `录音失锁${direction ? ` · ${direction}` : ''}`)
    : `${statusLabels[read.status]}${direction && !guide?.aligned ? ` · ${direction}` : ''}`);
  setText(capture, lock ? '保持按住' : '按住捕获');
  capture.dataset.holding = String(Boolean(lock));
  capture.disabled = signFirst || !lock && read.status !== 'locked' && read.status !== 'noise';
  const required = requiredSignals(state);
  setText($('phase-status'), lock
    ? `录音 ${lock.progress.toFixed(1)} / ${lock.seconds.toFixed(1)} 秒`
    : `${state.working.filter(key => required.includes(key)).length} / ${required.length} 路`);
  let captureCompleteCopy = '本关信号已收齐，请在手机中提交给前辈。';
  if (!guide?.pending && chapter.review && state.reviewStarted && !state.reviews[chapter.id]) {
    const missing = chapter.review.quota - submittedThisCycle(state);
    if (missing > 0) captureCompleteCopy = `还差 ${missing} 条签收，可打开手机交片。现在收频会提前结算，记一次警告，扣 ${Math.abs(chapter.review.failWater)} 水分。`;
  }
  setText($('control-copy'), signFirst ? '先把上一条录音提交给前辈签收，再捕获下一路。' : lock
    ? (guide?.aligned ? '读条满格后，录音会自动存入手机。' : '保持按住，用方向键把游标拨回亮区。')
    : guide?.aligned ? '已对准。按住捕获键，直到读条满格。'
      : !guide?.pending ? captureCompleteCopy
        : read.status === 'noise' ? '这是宽频干扰。试着寻找尖峰。'
          : guide?.target ? '把游标移进频谱亮区。' : '找到漂移的尖峰，保持按住捕获。');
  $('work-progress').setAttribute('aria-label', lock ? '捕获进度' : '本关录音进度');
  $('work-progress').value = view.progress * 100;
}

function renderChoices(actions, chapter) {
  if (chapter.choice === 'leak' || state.stage === 4) {
    setText($('control-copy'), '冷却液正漫向接收机。你要先护住电路，还是先补水？');
    actions.append(button('先救机器 · 水分 −12 · 稳定度 +12', () => choose('protect'), 'primary'),
      button('先补水 · 水分 +28 · 稳定度 −30', () => choose('drink')));
  } else if (state.stage === 10) {
    setText($('control-copy'), '四路信号已收齐。把这一路收到的回信发向深空。');
    actions.append(button('开始终极广播', () => choose('broadcast'), 'primary'));
  }
}

function renderControls(force = false) {
  const chapter = currentChapter(state);
  const signature = JSON.stringify([state.phase, state.stage, state.module, state.openBay, state.repairStep, feedback,
    repairLead, state.working, state.submitted, state.reviews[chapter.id], state.reviewStarted, state.result, state.queue.length,
    canCloseChapter(state)]);
  if (state.phase === 'tune') renderTuning();

  if (signature === lastDraw && !force) return;
  lastDraw = signature;
  $('repair-controls').hidden = state.phase !== 'repair';
  if (state.phase !== 'repair') {
    $('repair-report').hidden = true;
    $('bay-input-toggle')?.setAttribute('hidden', '');
  }
  $('tune-controls').hidden = state.phase !== 'tune';
  $('view-button').hidden = state.phase !== 'repair' && state.phase !== 'tune';
  const actions = $('task-actions');
  actions.replaceChildren();
  const names = { arrival: '宇宙波波局', shop: '技术猫商店', repair: '接收机检修', tune: '频率捕获', choice: '值班决定', ready: '收工简报', end: '值班结束' };
  setText($('phase-label'), state.stage === 10 && state.phase === 'choice' ? '收工简报' : names[state.phase]);
  if (state.phase !== 'tune') {
    setText($('phase-status'), state.phase === 'repair' ? `${state.module} / ${chapter.repairs.length}` : '');
    $('work-progress').setAttribute('aria-label', '检修进度');
    $('work-progress').value = state.phase === 'repair' ? state.module / chapter.repairs.length * 100 : 0;
  }
  if (state.phase === 'repair') {
    const part = partToRepair(state);
    setText($('control-copy'), state.openBay ? `${part.name} · 检修记录`
      : modelRepair() ? `点击亮灯的模块，检修「${part.name}」。`
        : '打开亮起的检修仓，按报告操作。');
    renderRepair();
    const completion = repairCompletion(part);
    if (completion) {
      $('repair-options').hidden = true;
      const breaker = button(completion, () => doRepair(completion), 'primary');
      breaker.id = 'breaker-close';
      actions.append(breaker);
    }
  } else if (state.phase === 'shop') {
    setText($('control-copy'), '技术猫的柜台开张了。可以逛店，也可以直接回主厅检修授时钟。');
    actions.append(button('逛技术猫商店', showShop, 'primary'), button('回主厅检修', returnFromShop));
  } else if (state.phase === 'choice') {
    renderChoices(actions, chapter);
  } else if (state.phase === 'tune') {
    const review = chapter.review;
    if (review && state.reviewStarted && !state.reviews[chapter.id] && submittedThisCycle(state) >= review.quota) {
      actions.append(button('请羽啾核对回执', () => { if (requestedReview(state)) changed(); }));
    }
    if (awaitingSignature()) actions.append(button('打开手机签收', showHandoff, 'primary'));
    if (tuneComplete(state)) {
      if (!canCloseChapter(state) || pendingSignals(state).length) {
        actions.append(button('打开手机签收', showHandoff, canCloseChapter(state) ? 'subtle' : 'primary'));
      }
      if (state.stage === 9 && shopAvailable(state)) actions.append(button('启航前整备', showShop));
      const closeBand = button(state.stage === 10 ? '准备终极广播' : '收起本关频段', () => {
        if (completeChapter(state)) changed();
      }, 'primary', !canCloseChapter(state));
      closeBand.setAttribute('aria-describedby', 'control-copy');
      actions.append(closeBand);
    }
  } else if (state.phase === 'end') {
    setText($('control-copy'), outcomes[state.result]?.name ?? '值班结束');
    actions.append(button('查看结算', showResults, 'primary'), button('返回标题', returnToTitle));
  }
}

function renderInbox() {
  const count = Object.keys(state.records).length;
  const ids = Object.keys(state.records).slice(-3).reverse();
  const signature = ids.join('|') + ':' + state.submitted.length;
  if ($('inbox-list').dataset.last === signature) return;
  $('inbox-list').dataset.last = signature;
  $('inbox-list').replaceChildren(...(count ? ids.map(key => {
    const item = node('li');
    const control = button('', () => showRecord(key), 'inbox-record');
    const copy = node('span', 'inbox-record-copy');
    copy.append(node('small', '', state.submitted.includes(key) ? '已验收' : '待交接'), node('b', '', recordingByKey(key).title));
    control.append(signalBadge('sheet', recordByKey(key)), copy);
    item.append(control);
    return item;
  }) : [emptyReceiver()]));
}

function emptyReceiver() {
  const empty = node('li', 'inbox-empty', '接收盘暂无底片');
  empty.prepend(signalBadge('receive'));
  return empty;
}

function render() {
  dispatchStageDirections();
  const ending = state.result;
  if (ending && !titleOpen && !propCinema.playing && presentedOutcome !== ending) {
    presentedOutcome = ending;
    if (ending !== 'dehydrated' && state.queue.length) startPV(ending);
  }
  const scene = titleOpen || pv || propCinema.playing ? null : currentScene(state);
  renderNarrative(scene);
  endingBedCue = scene?.id === 'ending' ? outcomes[ending]?.lines.find(line => line.loopSfx)?.sfx : undefined;
  if (!endingBedCue || !state.options.sound || !active) {
    stopEndingBed?.();
    stopEndingBed = null;
  } else if (!stopEndingBed) stopEndingBed = playEndingCue(endingBedCue, { loop: true });
  renderHud(scene);
  renderControls();
  renderInbox();
  if (syncScore(scene) && finishScenePause(state, scene.id, scene.page)) {
    stopForegroundAudio();
    narrativeAudioReady = true;
    changed();
    return;
  }
  if (ending && !titleOpen && !pv && !scene && !propCinema.playing && !$('modal').open && !presentedResults) showResults();
}

function updateFrame(project) {
  if (pv) $('ending-pv').dataset.directed = String(Boolean(world?.scene.userData.storyShot));
  const marker = $('marker');
  if ($('modal').open || titleOpen || pv || state.queue.length) { marker.hidden = true; return; }
  const view = machineView(state);
  const action = state.phase === 'repair' && !state.openBay ? `repair${view.currentRepair}`
    : state.phase === 'tune' ? view.locked && !state.lock ? 'capture' : 'tune' : null;
  const position = action ? project(action) : null;
  marker.hidden = !position;
  if (!position) return;
  const from = $('world').getBoundingClientRect();
  const canvas = $('game').getBoundingClientRect();
  marker.style.left = `${position.x + from.left - canvas.left}px`;
  marker.style.top = `${position.y + from.top - canvas.top}px`;
  setText($('marker-copy'), action.startsWith('repair') ? partToRepair(state).name : action === 'capture' ? '按住捕获' : '调谐');
}

function actionFromWorld(action) {
  if ($('modal').open || titleOpen || pv) return;
  if (action === 'side-radio') { radio.show(true); return; }
  if (state.queue.length) return;
  if (action === 'mentor') showHandoff();
  else if (action === 'tech' && shopAvailable(state)) showShop();
  else if (action.startsWith('repair')) openBay(Number(action.slice(-1)));
  else if (state.phase === 'repair' && state.openBay) {
    const control = currentLayout().find(item => item.id === action);
    if (!control) return;
    if (control.type === 'lead') {
      if (!state.connected.includes(partToRepair(state).steps[control.wire])) chooseLead(control.value);
    } else if (control.type === 'port') {
      if (state.connected.includes(partToRepair(state).steps[control.wire])) return;
      if (repairLead) doRepair(repairLead + ' → ' + control.value, action);
      else { feedback = '先点导线，再点目标插口。'; renderControls(true); }
    } else if (control.type !== 'bolt' || !partToRepair(state).steps.slice(0, state.repairStep).includes(control.value)) {
      doRepair(control.value, action);
    }
  }
  else if (action === 'capture') {
    $('capture-button').focus({ preventScroll: true });
    notice('在操作台按住捕获键，直到读条满格。');
  }
  else if (action === 'tune') turn(state.tuning + (state.tuning > .975 ? -.022 : .022));
}

function turn(value) {
  if ($('modal').open || titleOpen || pv || !tuneDial(state, value)) return;
  renderTuning();
}

function beginCapture(input) {
  if ($('modal').open || titleOpen || pv || captureInput || state.lock || awaitingSignature()) return false;
  const response = startCapture(state);
  if (response === 'tracking') {
    captureInput = input;
    lastTick = performance.now();
    stopReceiverPreview();
    const clip = clipForRecord(state.lock.key);
    if (clip && state.options.sound) {
      void enableAudio();
      void loadClipRecording(clipAudioUrl(clip));
    }
    flashUntil = performance.now() + 500;
    sfx('lock');
  } else if (response === 'noise' && performance.now() - lastInterference > 1800) {
    lastInterference = performance.now();
    if (state.options.sound) playSignal('fault', 'interference');
    showInterference();
  } else if (response === 'unstable') notice('机器状态不足，请恢复稳定度再试。');
  changed();
  return response === 'tracking';
}

function endCapture(input) {
  if (input && captureInput !== input) return;
  const held = captureInput;
  captureInput = null;
  if (held?.element?.hasPointerCapture(held.pointerId)) held.element.releasePointerCapture(held.pointerId);
  if (!state.lock) return;
  releaseCapture(state);
  sfx('unlock');
  if (state.phase === 'tune') renderTuning();
}

function captureKey(event) {
  return event.code === 'Space' || event.key === 'Enter';
}

function bindCapture() {
  const control = $('capture-button');
  control.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    event.preventDefault();
    control.focus({ preventScroll: true });
    if (beginCapture({ element: control, pointerId: event.pointerId })) control.setPointerCapture(event.pointerId);
  });
  const release = event => {
    if (captureInput?.element === control && captureInput.pointerId === event.pointerId) endCapture(captureInput);
  };
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) control.addEventListener(event, release);
  control.addEventListener('keydown', event => {
    if (captureKey(event)) {
      event.preventDefault();
      if (!event.repeat) beginCapture({ key: event.code });
    } else if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      const sign = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 1;
      turn(state.tuning + sign * (event.shiftKey ? .012 : .002));
    }
  });
  window.addEventListener('keyup', event => {
    if (captureInput?.key === event.code) endCapture(captureInput);
  });
  control.addEventListener('blur', () => { if (captureInput?.key) endCapture(captureInput); });
  window.addEventListener('blur', () => endCapture());
}

function choose(choice) {
  if (!chooseEvent(state, choice)) return;
  changed();
}

function makeDialog(kicker, title, build, kind) {
  endCapture();
  stopReceiverPreview();
  releaseRecording?.();
  releaseRecording = null;
  const dialog = $('modal');
  const fresh = !dialog.open;
  const sameView = !fresh && modalKind === kind;
  const service = serviceKinds.has(kind);
  const scroll = sameView && service ? dialog.scrollTop : 0;
  const activeKey = sameView && service ? document.activeElement?.closest('[data-service-key]')?.dataset.serviceKey : null;
  const fragment = $('modal-template').content.cloneNode(true);
  const content = fragment.querySelector('#modal-body');
  setText(fragment.querySelector('#modal-kicker'), kicker);
  setText(fragment.querySelector('#modal-title'), title);
  if (kind === 'shop') {
    const balance = node('span', 'service-live-balance', `${state.coins} 星币`);
    balance.setAttribute('aria-hidden', 'true');
    fragment.querySelector('.modal-close').before(balance);
  }
  build(content);
  if (fresh) modalTrigger = document.activeElement;
  modalKind = kind;
  dialog.dataset.kind = kind;
  dialog.toggleAttribute('data-service', service);
  $('modal-content').replaceChildren(fragment);
  if (fresh) dialog.showModal();
  syncScore(currentScene(state));
  dialog.scrollTop = scroll;
  const selected = activeKey ? content.querySelector(`[data-service-key="${CSS.escape(activeKey)}"]`) : null;
  (selected?.querySelector('button:not(:disabled)') ?? selected ?? $('modal-title')).focus({ preventScroll: true });
  if (service && !sameView) sfx(['shop', 'bag', 'handoff'].includes(kind) ? 'drawer' : 'archive');
}

function closeModal() {
  if ($('modal').open) $('modal').close();
}
$('modal').addEventListener('close', () => {
  if ($('modal').open) return;
  releaseRecording?.();
  releaseRecording = null;
  $('modal-body')?.querySelector('.prop-catalog-frame')?.remove();
  modalKind = '';
  lastTick = performance.now();
  const scene = !pv && !titleOpen ? currentScene(state) : null;
  if (scene) focusNarrative(scene);
  else if (modalTrigger?.isConnected && !modalTrigger.disabled) modalTrigger.focus({ preventScroll: true });
  render();
});

function addText(body, copy) { body.append(node('p', '', copy)); }
function art(body, name, alt = '') {
  const image = node('img', 'modal-art');
  image.src = campaignArt(name);
  image.alt = alt;
  body.append(image);
}
function addList(body, title, items) {
  body.append(node('h3', 'archive-header', title));
  const list = node('div', 'campaign-list');
  list.append(...items);
  body.append(list);
}
function itemRow(title, detail, action) {
  if (action && ['开启', '关闭', '购买', '使用'].includes(action.textContent)) {
    action.setAttribute('aria-label', `${action.textContent}${title.replace(/ · .*$/, '').replace(/ × .*$/, '')}`);
  }
  const item = node('div', 'campaign-row');
  const copy = node('div');
  copy.append(node('strong', '', title), node('span', '', detail));
  item.append(copy);
  if (action) item.append(action);
  return item;
}

function canSign() {
  return !titleOpen && !pv && state.phase === 'tune' && !currentScene(state);
}

function showHandoff() {
  if (titleOpen || pv || currentScene(state) || ['arrival', 'end'].includes(state.phase)) return;
  makeDialog('9527 / 手机', '录音与签收', body => {
    const pending = pendingSignals(state);
    const review = currentChapter(state).review;
    const tally = [['待签收', pending.length], ['本班已签收', amountSubmitted(state)]];
    if (review) tally.push(['本轮查岗', `${submittedThisCycle(state)} / ${review.quota}`]);
    body.append(serviceUI.summary(tally));
    if (!pending.length) body.append(node('p', 'service-empty', '没有待签收的录音。已收录的电波可从信号档案回听。'));
    else body.append(serviceUI.shelf('待签收录音', pending.map(key => {
      const record = recordingByKey(key);
      const submit = button('提交给前辈', () => handoff([key]), 'primary', !canSign());
      const listen = button('查看录音', () => showRecord(key, showHandoff));
      submit.setAttribute('aria-label', `提交给前辈 · ${record.title}`);
      listen.setAttribute('aria-label', `查看录音 · ${record.title}`);
      return serviceUI.card({ key, title: record.title, meta: `第 ${digits(record.stage)} 关`,
        visual: signalBadge('recording', record), detail: state.records[key] === 'perfect' ? '精准录制' : '稳定录制',
        action: serviceUI.actions(listen, submit), state: 'available' });
    })));
    const actions = serviceUI.actions(button('信号档案', () => showArchive()));
    if (pending.length > 1) actions.append(button('全部提交给前辈', () => handoff(pending), 'primary', !canSign()));
    body.append(actions);
  }, 'handoff');
}

function handoff(keys) {
  const result = submitSignals(state, keys);
  if (!result.accepted) return;
  sfx('handoff');
  notice(`前辈已签收 ${result.accepted} 条 · +${result.paid} 星币`);
  changed(true);
}

function openPropCatalog(returnTo, returnLabel) {
  makeDialog('CHUXSA', '道具图鉴', body => {
    const frame = node('iframe', 'prop-catalog-frame');
    frame.src = './props/?embedded=1&sound=' + Number(state.options.sound);
    frame.title = '局内道具模型、图标与使用动画';
    body.append(frame, serviceUI.actions(button(returnLabel, returnTo)));
  }, 'prop-catalog');
}

function returnFromShop() {
  if (!leaveShop(state)) return;
  closeModal();
  changed();
}

function showShop() {
  if (titleOpen || pv || !shopAvailable(state)) return;
  makeDialog('蓝色猫的百货摊', '技术猫商店', body => {
    const overview = node('div', 'service-shop-overview');
    const merchant = node('img', 'service-merchant');
    merchant.src = `${assets}portraits/tech-smug.webp`;
    merchant.alt = '';
    overview.append(merchant, serviceUI.summary([['星币', state.coins], ['道具槽', `${state.kit.slots.length} / ${kitCapacity(state.kit)}`]]));
    const controls = serviceUI.actions(button('道具图鉴', () => openPropCatalog(showShop, '返回商店')));
    if (state.kit.slots.length === kitCapacity(state.kit)) controls.append(button('打开背包腾位', () => showBag(showShop)));
    if (state.phase === 'shop') controls.append(button('回主厅检修', returnFromShop, 'primary'));
    const shelfTitle = state.stage === clearanceStage ? `启航前清仓 · 除虚拟B外每件减 ${clearanceDiscount} 星币` : '道具清单';
    body.append(overview, controls, serviceUI.shelf(shelfTitle, props.map(shopCard), 'service-props'));
  }, 'shop');
}

function shopCard(prop) {
  const price = propPrice(state.stage, prop.id);
  const issue = price == null ? '站长配发' : purchaseIssue(state, prop.id);
  const action = price == null ? null : button(issue || '购买', () => {
    if (!buy(state, prop.id)) return;
    sfx('buy');
    changed(true);
  }, 'subtle', Boolean(issue));
  if (action) {
    action.dataset.kitBuy = prop.id;
    action.setAttribute('aria-label', issue ? `${prop.name} · ${issue}` : `购买${prop.name}`);
  }
  return serviceUI.card({ key: prop.id, title: prop.name, meta: price == null ? issue : `${price} 星币`,
    visual: kitIcon(prop.id), detail: prop.detail, action, state: issue === '星币不足' ? 'insufficient'
      : issue ? 'locked' : 'available' });
}

function kitIcon(id) {
  const image = node('img', 'kit-icon');
  image.src = new URL('./assets/props/icons/' + id + '.webp', document.baseURI).href;
  image.alt = '';
  image.loading = 'lazy';
  return image;
}

function activateProp(id, refresh) {
  if (propCinema.playing) return;
  const used = useProp(state, id);
  if (!used) return;
  save();
  propCinema.show(used, state.options.sound, reduced(), () => {
    if (currentScene(state) || state.result && !presentedResults) closeModal();
    else refresh?.();
    render();
  });
  render();
}

function confirmDiscard(id, index, refresh) {
  if (propCinema.playing || !canDiscardProp(state, index) || state.kit.slots[index] !== id) return;
  const { name } = carriedProp(id);
  makeDialog('RX–07 / 背包', '确认丢弃道具', body => {
    addText(body, `丢弃「${name}」会腾出一格道具槽，且无法取回。`);
    if (id === 'foil-hat-worn' && state.kit.guardStage >= state.stage) addText(body, '锡纸帽的防护会立即取消。');
    const cancel = button('取消', refresh, 'primary');
    const confirm = button('确认丢弃', () => {
      if (state.kit.slots[index] !== id || !discardProp(state, index)) return;
      changed();
      notice(`已丢弃 ${name} · 腾出一格道具槽`);
      refresh();
    });
    confirm.dataset.kitDiscardConfirm = id;
    body.append(serviceUI.actions(cancel, confirm));
  }, 'bag');
}

function kitCard(id, index, refresh) {
  const key = `kit-${index}`;
  const meta = `道具槽 ${index + 1}`;
  const entry = carriedProp(id);
  if (!entry) return serviceUI.card({ key, title: '空槽', meta, visual: node('span', 'kit-empty', '+'), state: 'empty' });
  const locked = id === 'foil-hat-burnt';
  const usable = canUseProp(state, id);
  let label = entry.label;
  let detail = locked ? '此槽位已锁定' : propFromId(id)?.detail;
  if (id === 'fault-lamp' && state.phase !== 'repair') label = '修机时使用';
  if (id === 'foil-hat-worn') {
    detail = `${hatProtectionLabel(state)}${detail}`;
    if (state.stage === 10) label = '烧毁窗口已结束';
  }
  if (id === 'foil-hat' && state.stage === 10) label = '佩戴窗口已结束';
  if (id === 'butter-latte') {
    const { stage, selected, remaining } = lattePlan(state);
    if (remaining.length) {
      detail = `${chapterLabel(stage)}已预约 ${selected.length} 项，剩 ${remaining.length} 项可约。${detail}`;
    } else {
      const status = stage <= 10 ? `${chapterLabel(stage)}已预约 ${selected.length} 项，剩 0 项可约。` : '没有下一关维修可预约。';
      label = state.water < 100 ? '饮用（只回水）' : '水分已满';
      detail = `${status}${state.water < 100 ? '本次只回水。' : '水分已满，可留待之后饮用。'}`;
    }
  }
  const actions = [];
  if (entry.action) {
    const action = button(label, () => activateProp(id, refresh), 'subtle', !usable);
    action.dataset.kitAction = entry.action;
    actions.push(action);
  }
  if (canDiscardProp(state, index)) {
    const discard = button('丢弃', () => confirmDiscard(id, index, refresh), 'subtle');
    discard.dataset.kitDiscard = id;
    discard.setAttribute('aria-label', `丢弃${entry.name} · ${meta}`);
    actions.push(discard);
  }
  return serviceUI.card({ key, title: entry.name, visual: kitIcon(entry.icon), meta,
    detail, action: actions.length > 1 ? serviceUI.actions(...actions) : actions[0],
    state: locked ? 'locked' : 'owned' });
}

function showBag(returnToShop = null) {
  if (titleOpen || pv || currentScene(state)) return;
  const refresh = () => showBag(typeof returnToShop === 'function' ? returnToShop : null);
  makeDialog('RX–07 / 背包', '随身道具', body => {
    const capacity = kitCapacity(state.kit);
    body.append(serviceUI.summary([['水分', `${Math.ceil(state.water)}%`], ['San 值', `${Math.ceil(state.san)}%`],
      ['稳定度', `${Math.ceil(state.stability)}%`]]));
    body.append(serviceUI.shelf(`道具槽 · ${state.kit.slots.length} / ${capacity}`,
      Array.from({ length: capacity }, (_, index) => kitCard(state.kit.slots[index], index, refresh))));
    if (state.kit.expanded) body.append(serviceUI.shelf('随身设备', [serviceUI.card({
      key: 'drive-30tb', title: '30TB 硬盘', visual: kitIcon('drive-30tb'), detail: '已安装 · 增加 1 个道具槽',
      state: 'owned',
    })]));
    const controls = serviceUI.actions(button('道具图鉴', () => openPropCatalog(refresh, '返回背包')));
    if (typeof returnToShop === 'function') controls.append(button('返回商店', returnToShop, 'primary'));
    body.append(controls);
  }, 'bag');
}

function showInterference() {
  makeDialog('RX–07 / 未识别宽峰', '宇宙串台', body => {
    art(body, 'glitch', '接收机意外串台');
    addText(body, '这段是宽频干扰。回到接收台，把游标移到亮区的尖峰再捕获。');
    body.append(button('回接收台', closeModal, 'primary'));
  }, 'glitch');
}

function showRecord(key, returnToArchive = showArchive) {
  const record = recordingByKey(key);
  if (!record) return;
  makeDialog(`CH ${digits(record.stage)} / 接收底片`, record.title, body => {
    const chapter = chapters[record.stage];
    const info = node('section', 'signal-info');
    const infoCopy = node('div');
    const signed = state.submitted.includes(key);
    infoCopy.append(node('h3', '', '信号信息'), node('p', '', chapter.zone),
      node('p', '', signed ? '已签收' : state.records[key] ? '待签收' : '已收录'));
    const frequency = record.frequency ?? chapter.frequency + (record.position - chapter.carriers[0].position) * .22;
    if (Number.isFinite(frequency)) infoCopy.append(node('p', 'signal-frequency', `${frequency.toFixed(3)} MHz`));
    info.append(signalBadge('sheet', record), infoCopy);
    body.append(info);
    if (record.text) addText(body, record.text);
    if (record.danmaku) {
      const chorus = node('blockquote', 'signal-chorus');
      chorus.append(node('strong', '', '观众弹幕 × ' + record.danmaku.count), node('p', '', record.danmaku.text));
      body.append(chorus);
    }
    if (record.clip) {
      infoCopy.append(node('p', '', `${record.clip.date} · ${record.clip.format ?? '羽啾直播'}`));
      if (record.clip.source) body.append(sourceLink(`B 站原片 · ${record.clip.credit}`, record.clip.source));
      const player = createSignalPlayer(record, node, button, playing => { recordingPlaying = playing; });
      releaseRecording = player.dispose;
      body.append(player.section);
    }
    const sources = debutSources[key] ?? (record.archives ?? []).filter(entry => entry.url).map(entry => [entry.label ?? entry.title, entry.url]);
    if (sources.length) {
      const originals = node('section', 'signal-sources');
      originals.append(node('h3', '', '观测资料'));
      const list = node('ul');
      for (const [label, url] of sources) {
        const row = node('li');
        row.append(sourceLink(label, url));
        list.append(row);
      }
      originals.append(list);
      body.append(originals);
    }
    const actions = serviceUI.actions(button(returnToArchive === showHandoff ? '返回手机' : '返回档案', returnToArchive));
    if (!signed && state.records[key] && canSign()) {
      actions.append(button('提交给前辈', () => {
        handoff([key]);
        if (!currentScene(state)) returnToArchive();
      }, 'primary'));
    }
    body.append(actions);
  }, 'record');
}

function sourceLink(label, url) {
  const link = node('a', 'clip-source', label);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function showArchive(bookmark) {
  makeDialog('RX–07 / 观测档案', '信号档案', body => {
    const legacy = getLegacy();
    body.append(serviceUI.summary([['信号', `${state.known.length} / ${allCampaignRecords.length}`],
      ['结局', `${endingEntries().filter(([id]) => state.discovered.includes(id)).length} / ${endingEntries().length}`], ['副电台切片', `${state.heardRadio.length} / ${clips.length}`]]));
    const controls = serviceUI.actions(button('直播切片', showReceiverGallery), button('结局图鉴', showEndings), button('演出图鉴', showGallery), button('副电台切片', showRadioClips));
    if (legacy.length) controls.append(button('上一版观测档案', showLegacy));
    body.append(controls);
    const known = new Set(state.known);
    const accepted = new Set(state.submitted);
    const groups = chapters.map((chapter, stage) => ({ chapter, stage, records: allCampaignRecords.filter(record => record.stage === stage && known.has(record.key)) }))
      .filter(group => group.records.length);
    for (const [index, { chapter, stage, records }] of groups.entries()) {
      const group = node('details', 'service-chapter');
      group.dataset.chapter = stage;
      group.open = bookmark?.openChapters?.includes(String(stage)) ?? index === groups.length - 1;
      const name = node('summary', 'service-chapter-title');
      name.append(node('span', '', digits(stage)), node('strong', '', chapter.name), node('span', '', records.length));
      const list = node('ul', 'service-list');
      list.append(...records.map(record => {
        const submitted = accepted.has(record.key);
        return serviceUI.card({ key: record.key, title: recordingByKey(record.key).title, detail: submitted ? '本班已验收' : '已收录', visual: signalBadge('sheet', record),
          state: submitted ? 'owned' : 'available', action: button('查看底片', () => {
            const openChapters = Array.from(body.querySelectorAll('details[open]'), entry => entry.dataset.chapter);
            const scroll = $('modal').scrollTop;
            showRecord(record.key, () => showArchive({ openChapters, scroll, key: record.key }));
          }) });
      }));
      group.append(name, list);
      body.append(group);
    }
    if (!groups.length) body.append(node('p', 'service-empty', '接收盘暂无底片'));
  }, 'archive');
  if (bookmark?.key) {
    $('modal').scrollTop = bookmark.scroll;
    $('modal-body').querySelector(`[data-service-key="${CSS.escape(bookmark.key)}"] button`)?.focus({ preventScroll: true });
  }
}

function showReceiverGallery() {
  makeDialog('RX–07 / 观测档案', '主接收机原声', body => {
    const collected = new Map();
    for (const key of state.known) {
      const clip = clipForRecord(key);
      if (clip && (!collected.has(clip.id) || debutSources[key])) collected.set(clip.id, key);
    }
    body.append(serviceUI.summary([['已接收切片', `${receiverClips.filter(clip => collected.has(clip.id)).length} / ${receiverClips.length}`]]));
    const list = node('ul', 'service-list');
    for (const clip of receiverClips) {
      const key = collected.get(clip.id);
      list.append(serviceUI.card({ key: clip.id, title: clip.title, meta: clip.date,
        detail: key ? '已收录' : '待接收', visual: signalBadge('recording', recordByKey(key)),
        state: key ? 'available' : 'locked', action: key ? button('查看底片', () => showRecord(key, showReceiverGallery)) : null }));
    }
    body.append(list, serviceUI.actions(button('返回档案', showArchive)));
  }, 'receiver-gallery');
}

function showRadioClips() {
  makeDialog('RX–B / 广播图鉴', '副电台切片', body => {
    const opened = clips.filter(clip => state.heardRadio.includes(clip.id));
    addText(body, `已捕获 ${opened.length} / ${clips.length} 段直播切片。听到一次后会记录在这里。`);
    if (opened.length) body.append(serviceUI.shelf('已收藏频率', opened.map(clip => {
      const link = node('a', 'subtle radio-source-link', '原始出处 ↗');
      link.href = clip.source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return serviceUI.card({ title: clip.title, visual: signalBadge('recording'),
        meta: `FM ${(Number(clip.frequency) / 10).toFixed(1)}`, detail: clip.description, action: link });
    })));
    body.append(serviceUI.actions(button('打开副电台', () => { closeModal(); radio.show(true); }, 'primary'), button('返回档案', showArchive)));
  }, 'radio-gallery');
}
function getLegacy() {
  try {
    const raw = localStorage.getItem(saveKey) ?? localStorage.getItem(legacySaveKey);
    return restoreSave(raw).archive;
  } catch { return []; }
}
function showLegacy() {
  const known = new Set(getLegacy());
  makeDialog('上一版 / OBSERVATION', '旧观测档案', body => {
    addText(body, `共保留 ${known.size} 条旧底片。`);
    for (const chapter of oldChapters) {
      const records = chapter.records.filter(record => known.has(record.id));
      if (records.length) body.append(serviceUI.shelf(chapter.name, records.map(record => serviceUI.card({
        title: record.title, detail: record.text, visual: signalBadge('sheet'),
      }))));
    }
    body.append(serviceUI.actions(button('返回本班档案', showArchive)));
  }, 'legacy');
}
function endingEntries() {
  return ['bad', 'normal', 'true'].flatMap(id => outcomes[id] ? [[id, outcomes[id]]] : []);
}

function showEndings() {
  makeDialog('RX–07 / 结局', '结局图鉴', body => {
    body.append(serviceUI.shelf('终极广播', endingEntries().map(([id, ending]) => {
      const known = state.discovered.includes(id);
      return serviceUI.card({ title: known ? ending.name : `${ending.kind} · 未解锁`, detail: known ? '已抵达' : '等下一班发掘',
        action: known ? button('回看', () => showEndingPage(ending)) : null, state: known ? 'owned' : 'locked' });
    })));
    body.append(serviceUI.actions(button('返回信号档案', showArchive), button('重开值班', confirmRestart)));
  }, 'endings');
}
function showEndingPage(ending) {
  makeDialog(ending.kind, ending.name, body => {
    for (const name of ending.art) art(body, name, ending.name);
    for (const line of ending.lines) addText(body, `${line.speakerLabel ?? characters[line.speaker]?.name ?? '旁白'}：${line.text}`);
    body.append(serviceUI.actions(button('返回结局图鉴', showEndings)));
  }, 'ending');
}
function showGallery() {
  makeDialog('RX–07 / 观测图鉴', '演出图鉴', body => {
    addText(body, `已解锁 ${state.gallery.length} / ${galleryNames.length}`);
    const grid = node('div', 'campaign-gallery');
    for (const name of state.gallery) {
      art(grid, name);
      grid.lastElementChild.loading = 'lazy';
    }
    if (state.gallery.length) body.append(grid);
    body.append(serviceUI.actions(button('返回信号档案', showArchive)));
  }, 'gallery');
}

const fallbackPV = {
  bad: [['final-review', '主厅静了下来。'], ['ready', '飞船舱门缓缓合上。'], ['departure', '蓝色的尾焰消失在深空。']],
  normal: [['overload', '警报灯闪烁，两只猫悄悄溜进停机坪。'], ['ready', '飞船引擎点火。'], ['departure', '飞船冲过大气层，星海就在前面。']],
  true: [['departure', '飞船穿过星海。'], ['resonance', '两顶锡纸帽在炉边扣成一口锅。'], ['fleet', '炉火亮了，花甲粉咕嘟冒泡。']],
};

function playEndingCue(name, options) {
  if (!name || !state.options.sound || !active) return null;
  let cancelled = false;
  let stop = startCue(name, options);
  if (!stop) void enableAudio().then(ready => {
    if (ready && !cancelled && active && state.options.sound) stop = startCue(name, options);
  });
  return () => {
    cancelled = true;
    stop?.();
  };
}

function stopPVSound() {
  stopPVSfx?.();
  stopPVSfx = null;
}

function cinemaShowing() {
  return Boolean(pv && !$('pv-video').hidden);
}

function playPVSound() {
  if (pv.soundIndex === pv.index) return;
  stopPVSound();
  pv.soundIndex = pv.index;
  stopPVSfx = playEndingCue(pvShotCue(pv.shots[pv.index], !$('pv-video').hidden));
}

function schedulePV() {
  clearTimeout(pvTimer);
  if (active && !reduced()) pvTimer = setTimeout(nextPV, 2250);
}

function renderPVShot() {
  const { image, text } = pv.shots[pv.index];
  setImage($('pv-image'), stagedStill('endings/' + pv.id + '-pv-' + (pv.index + 1), `${assets}${image}.webp`));
  $('ending-pv').dataset.shot = String(pv.index);
  setText($('pv-step'), `${pv.index + 1} / ${pv.shots.length}`);
  setText($('pv-caption'), text);
  setText($('pv-next'), pv.index + 1 === pv.shots.length ? '观看结局 CG' : '下一幕');
  if ($('pv-video').hidden) {
    playPVSound();
    schedulePV();
  }
}

function syncPVVideo() {
  const video = $('pv-video');
  if (!pv || video.hidden || video.seeking || video.readyState < 1) return;
  clearTimeout(pvTimer);
  const index = videoShotIndex(pv.shots, video.currentTime, video.duration);
  if (index !== pv.index) {
    pv.index = index;
    renderPVShot();
  }
  if (!active || video.paused || video.ended) return;
  playPVSound();
  const next = pv.shots[index + 1];
  if (next && Number.isFinite(video.duration) && video.playbackRate > 0) {
    const cut = next.videoStart ?? video.duration * (index + 1) / pv.shots.length;
    pvTimer = setTimeout(syncPVVideo, Math.max(16, (cut - video.currentTime) * 1000 / video.playbackRate));
  }
}

function startPV(id) {
  stopPV();
  const ending = outcomes[id];
  const fallback = fallbackPV[id];
  if (!ending || !fallback) return;
  const shots = fallback.map(([image, text], index) => ({ image, text, ...ending.pv?.[index] }));
  endCapture();
  stopReceiverPreview();
  radio.show(false);
  pv = { id, index: 0, soundIndex: -1, shots };
  $('ending-pv').hidden = false;
  $('ending-pv').dataset.directed = 'false';
  $('ending-pv').dataset.ending = id;
  setText($('pv-title'), ending.name);
  const video = $('pv-video');
  const stagedPath = `assets/staging/endings/${id}.mp4`;
  const videoSource = ending.video ?? (stagedEndingVideos.has(`/public/${stagedPath}`) ? stagedPath : null);
  if (videoSource) {
    video.src = new URL(videoSource, document.baseURI).href;
    video.muted = !state.options.sound;
    video.hidden = false;
    $('pv-next').hidden = true;
    if (active && !reduced()) void video.play().catch(() => video.controls = true);
  }
  renderPVShot();
  (video.hidden ? $('pv-next') : $('pv-skip')).focus({ preventScroll: true });
}

function stopPV() {
  clearTimeout(pvTimer);
  const video = $('pv-video');
  stopPVSound();
  pv = null;
  $('ending-pv').hidden = true;
  $('pv-next').hidden = false;
  video.pause();
  video.hidden = true;
  if (video.hasAttribute('src')) {
    video.removeAttribute('src');
    video.load();
  }
}

function finishPV() {
  if (!pv) return;
  stopPV();
  render();
}

function nextPV() {
  if (!pv) return;
  if (pv.index + 1 === pv.shots.length) finishPV();
  else {
    pv.index += 1;
    renderPVShot();
  }
}

function replayEnding() {
  if (!reopenEnding(state)) return;
  closeModal();
  presentedOutcome = null;
  presentedResults = false;
  changed();
}

function showResults() {
  const id = state.result;
  const ending = outcomes[id];
  if (!ending || titleOpen || pv || currentScene(state)) return;
  presentedResults = true;
  makeDialog(id === 'dehydrated' ? 'GAME OVER' : ending.kind, ending.name, body => {
    if (ending.art?.length) art(body, ending.art.at(-1), ending.name);
    body.append(serviceUI.summary([['最后一关', digits(state.stage)], ['已签收', amountSubmitted(state)],
      ['仇恨之书', `${state.warnings} / 3`]]));
    if (id === 'dehydrated') addText(body, '水分耗尽。可以从本关开场重新值班。');
    if (state.kit.slots.includes('clam-noodles') && canUseProp(state, 'clam-noodles')) {
      delete state.kit.cookPending;
      const eat = button('吃一口花甲粉', () => activateProp('clam-noodles', showResults), 'primary');
      body.append(serviceUI.shelf('飞船炉边', [serviceUI.card({
        title: '锡纸花甲粉', visual: kitIcon('clam-noodles'), detail: '大家围在炉边，趁热分一碗。',
        action: eat, state: 'owned',
      })]));
    }
    body.append(serviceUI.actions(button('重开本关', retryCurrent, id === 'dehydrated' ? 'primary' : 'subtle'),
      button('返回标题', returnToTitle, id === 'dehydrated' ? 'subtle' : 'primary'),
      button('回看结局', replayEnding)));
  }, 'result');
}

function resetPresentation() {
  endCapture();
  stopPV();
  stopNarrativeAudio();
  clearTimeout(scenePauseTimer);
  stopDeathSfx?.();
  stopDeathSfx = null;
  stopEndingBed?.();
  stopEndingBed = null;
  endingBedCue = undefined;
  stageActions = [];
  currentActionUntil = 0;
  stopReceiverPreview();
  closeModal();
  camera = 'station';
  repairLead = '';
  feedback = '';
  bayReaction = null;
  $('view-button').setAttribute('aria-pressed', 'false');
  previousScene = '';
  presentedOutcome = null;
  presentedResults = false;
  lastDraw = '';
  lastTick = performance.now();
  lastChapter = state.stage;
  lastWarning = state.warnings;
  lastRecordTotal = Object.keys(state.records).length;
  lastStatus = state.events.join('|');
  stopTransition();
}

function retryCurrent() {
  if (!retryChapter(state)) return;
  titleOpen = false;
  resetPresentation();
  changed();
}

function returnToTitle() {
  titleOpen = true;
  resetPresentation();
  radio.show(false);
  changed();
  $('start-shift').focus({ preventScroll: true });
}

function confirmRestart() {
  makeDialog('RX–07 / 交班', '开始新的一班？', body => {
    addText(body, '将从第 00 关开始，已收录的信号与已解锁的结局仍可在档案中查看。');
    body.append(serviceUI.actions(button('取消', closeModal),
      button('确认重开', () => {
        state = newShift(state);
        titleOpen = false;
        resetPresentation();
        changed();
        $('start-shift').focus({ preventScroll: true });
      }, 'primary')));
  }, 'restart');
}

function showSettings() {
  makeDialog('RX–07 / SETTINGS', '值班设置', body => {
    addText(body, '对话、菜单和离开页面期间暂停生存计时。进度保存在此浏览器。');
    addList(body, '播放与显示', [
      itemRow('电波音效', '界面提示音、道具使用声和捕获后的自动预听。', button(state.options.sound ? '关闭' : '开启', async () => {
        state.options.sound = !state.options.sound;
        if (state.options.sound) {
          state.options.sound = await enableAudio();
          if (state.options.sound) playSignal('observation', 'test');
        } else {
          silenceAudio();
          narrativeAudio?.pause();
          finishNarrativePlayback?.();
        }
        if (narrativeAudio) narrativeAudio.muted = !state.options.sound;
        changed();
        showSettings();
      })),
      itemRow('减少动效', '平滑调谐指针与警报演出。', button(state.options.reduced ? '关闭' : '开启', () => {
        state.options.reduced = !state.options.reduced;
        changed();
        showSettings();
      })),
    ]);
    body.append(node('h3', '', '音频鸣谢'),
      sourceLink(`查岗未达标配乐《${reviewFailureTrack.title}》 · ${reviewFailureTrack.credit} · B 站原片`, reviewFailureTrack.source));
    addText(body, '羽啾 chu2u 非官方同人游戏 · 免费游玩');
    const actions = serviceUI.actions(button('开始新的一班', confirmRestart));
    if (!titleOpen && state.phase !== 'arrival') actions.append(button('返回标题', returnToTitle));
    body.append(actions);
  }, 'settings');
}

function stopTransition() {
  clearTimeout(stageTimer);
  $('station-transition').dataset.state = 'idle';
}
function showTransition(index) {
  if (reduced() || !active) return;
  stopTransition();
  const wrapper = $('station-transition');
  wrapper.dataset.motion = 'switch';
  setText($('transition-mode'), 'connect');
  setText($('transition-title'), `CH ${digits(index)}`);
  setText($('transition-detail'), chapters[index].name);
  wrapper.dataset.state = 'playing';
  stageTimer = setTimeout(stopTransition, 760);
}
function booted() {
  if ($('station-transition').dataset.motion !== 'boot') return;
  stopTransition();
}

function tick() {
  const now = performance.now();
  const seconds = Math.min(.25, (now - lastTick) / 1000);
  lastTick = now;
  if (!active || titleOpen || pv || propCinema.playing) return;
  if (state.san < 39 && state.phase !== 'end' && !state.queue.length && !$('modal').open && now >= nextWhisper && state.options.sound) {
    playCue('whisper');
    nextWhisper = now + 10500;
  }
  if (!$('modal').open) observeTime(state, seconds);
  if (!state.lock && captureInput) endCapture(captureInput);
  const total = Object.keys(state.records).length;
  if (total > lastRecordTotal) {
    flashUntil = now + 400;
    const record = recordingByKey(Object.keys(state.records).at(-1));
    notice(`底片已录 · ${record.title}`, signalBadge('recording', record));
    const scene = currentScene(state);
    if (state.options.sound && record.clip && !scene?.audioId) void previewReception(record.clip, !scene);
    save();
  }
  lastRecordTotal = total;
  if (state.warnings > lastWarning) {
    impactUntil = now + 820;
    sfx('missed');
    save();
  }
  lastWarning = state.warnings;
  if (lastStatus !== state.events.join('|')) {
    lastStatus = state.events.join('|');
    if (state.events.at(-1) === 'lost') {
      sfx('unlock');
      notice('波形滑出锁定区。重新对准后再试。');
    }
  }
  if (state.stage !== lastChapter) {
    lastChapter = state.stage;
    camera = 'station';
    sfx('advance');
    showTransition(state.stage);
    save();
  }
  render();
  if (now - lastWrite > 1800 && state.phase !== 'arrival') save();
}

$('title-archive').addEventListener('click', () => showArchive());
$('title-restart').addEventListener('click', confirmRestart);
$('settings-open').addEventListener('click', showSettings);
$('shop-open').addEventListener('click', showShop);
$('bag-open').addEventListener('click', showBag);
$('handoff-open').addEventListener('click', showHandoff);
$('start-shift').addEventListener('click', () => {
  if (titleOpen) {
    titleOpen = false;
    lastTick = performance.now();
  } else if (!startShift(state)) return;
  changed();
  if (state.options.sound) void enableAudio().then(ready => { if (ready) sfx('start'); });
  if ($('dialogue').hidden && !$('modal').open) focusConsole();
});
$('dialogue-next').addEventListener('click', () => {
  if (!continueScene(state)) return;
  feedback = '';
  repairLead = '';
  changed();
  if ($('dialogue').hidden && !pv && !$('modal').open) focusConsole();
});
$('repair-button').addEventListener('click', () => openBay(state.module));
$('view-button').addEventListener('click', changeCamera);
$('dial').addEventListener('input', event => turn(Number(event.currentTarget.value) / 1000));
$('world').addEventListener('keydown', event => {
  if (event.key.toLowerCase() !== 'e' || event.repeat) return;
  actionFromWorld(state.phase === 'repair' ? `repair${state.module}` : 'capture');
});
$('pv-next').addEventListener('click', nextPV);
$('pv-skip').addEventListener('click', finishPV);
$('pv-video').addEventListener('ended', finishPV);
for (const event of ['playing', 'timeupdate', 'seeked', 'ratechange']) {
  $('pv-video').addEventListener(event, syncPVVideo);
}
$('pv-video').addEventListener('pause', event => {
  if (!event.currentTarget.hidden) {
    clearTimeout(pvTimer);
    stopPVSound();
  }
});
$('pv-video').addEventListener('seeking', event => {
  const video = event.currentTarget;
  if (!pv || video.hidden) return;
  clearTimeout(pvTimer);
  pv.soundIndex = -1;
  stopPVSound();
});
$('pv-video').addEventListener('error', () => {
  if (!pv || $('pv-video').hidden) return;
  stopPVSound();
  pv.soundIndex = -1;
  $('pv-video').hidden = true;
  $('pv-next').hidden = false;
  renderPVShot();
});
bindCapture();

function focusConsole() {
  if ($('console').hidden) return;
  if (state.phase === 'repair') focusRepair('#module-row button:enabled');
  else if (state.stage === 0 && pendingSignals(state).length) $('handoff-open').focus({ preventScroll: true });
  else if (state.phase === 'tune' && !tuneComplete(state)) $('dial').focus({ preventScroll: true });
  else ($('task-actions').querySelector('button:enabled') ?? $('console')).focus({ preventScroll: true });
}

function frameDirection(scene) {
  if (stageActions.length) {
    const now = performance.now();
    if (currentActionUntil && now >= currentActionUntil) {
      stageActions.shift();
      currentActionUntil = 0;
    }
    if (stageActions.length) {
      if (!currentActionUntil) currentActionUntil = now + 720;
      return stageActions[0];
    }
  }
  if (titleOpen) return undefined;
  if (pv) return { chapter: state.stage, scene: 1, ending: pv.id, beat: `pv-${pv.index + 1}` };
  if (state.result && scene) return { chapter: state.stage, scene: 1, ending: state.result, beat: 'cg', subshot: scene.page + 1 };
  if (!scene) return undefined;
  const direction = scene.direction ?? { chapter: state.stage, scene: scene.shot, beat: scene.beat, variant: scene.variant };
  const beatId = scene.id.split(':response-')[0];
  const carrier = currentChapter(state).beats?.find(beat => beat.id === beatId)?.carrier;
  return carrier ? { ...direction, carrier } : direction;
}

$('dialogue-portrait').addEventListener('error', event => { event.currentTarget.hidden = true; });
$('scene-image').addEventListener('error', () => { $('scene-art').hidden = true; });
$('player-image').addEventListener('error', event => {
  const image = event.currentTarget;
  if (!image.src.endsWith('orb-cats.webp')) image.src = `${import.meta.env.BASE_URL}assets/orb-cats.webp`;
});
document.addEventListener('click', () => {
  if (!state.options.sound) return;
  void enableAudio();
}, { capture: true, once: true });
motionPreference.addEventListener('change', () => {
  if (pv && $('pv-video').hidden) schedulePV();
  render();
});
render();
mountPlayerPortrait($('player-canvas'), { getPose: () => hudPose, getHat: () => wornHat(state.kit), reduced, suspended: cinemaShowing });
stageTimer = setTimeout(booted, 1500);
try {
  world = createWorld({
    canvas: $('world'),
    getFrame: () => {
      const scene = titleOpen || pv ? null : currentScene(state);
      const line = scene?.heldLine ?? scene?.line;
      const machine = machineView(state);
      return {
        direction: frameDirection(scene),
        cinemaPlaying: cinemaShowing(),
        machine: { ...machine, phase: scene ? 'story' : machine.phase, repairLead, repairLayout: currentLayout(), flash: performance.now() < flashUntil,
          bayReaction: bayReaction?.stage === state.stage && performance.now() < bayReaction.until
            ? { index: bayReaction.index, action: bayReaction.action, control: bayReaction.control, pulse: (bayReaction.until - performance.now()) / 820 }
            : null,
        },
        tutorial: state.phase === 'arrival' ? 0 : -1, camera, reduced: reduced(),
        actor: line?.pose ? line.speaker : null, pose: line?.pose ?? null, station: stationMood(state),
        san: state.san, impact: performance.now() < impactUntil, ending: titleOpen ? null : state.result,
        radioOn: radio.powered(), radioFrequency: radio.frequency(),
      };
    },
    onAction: actionFromWorld,
    onCapturePress: pointerId => beginCapture({ worldPointer: pointerId }),
    onCaptureRelease: pointerId => {
      if (captureInput?.worldPointer === pointerId) endCapture(captureInput);
    },
    onTurn: delta => turn(state.tuning + delta * turnRate(state)),
    onProjected: updateFrame, onReady: () => { webglReady = true; renderControls(true); booted(); },
    onError: recovered => {
      webglReady = Boolean(recovered);
      $('webgl-note').hidden = webglReady;
      $('marker').hidden = true;
      $('ending-pv').dataset.directed = 'false';
      renderControls(true);
    },
  });
} catch (error) {
  $('webgl-note').hidden = false;
  console.error('WebGL 初始化失败', error);
  booted();
}
setInterval(tick, 125);
