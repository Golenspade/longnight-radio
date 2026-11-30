import './style.css';
import './campaign.css';
import './service-ui.css';
import './inventory-visuals.css';
import './station-equipment.css';
import { createServiceUI } from './service-ui.mjs';
import { createItemViewer } from './item-viewer.mjs';
import { drawReception, signalBadge } from './signal-art.mjs';
import { createSignalPlayer } from './signal-player.mjs';
import { clipAudioUrl, clipForRecord, receiverClips } from './receiver-clips.mjs';
import { renderBayControls } from './bay-controls.mjs';
import { repairLayout } from './repair-layout.mjs';
import { createSideRadio } from './radio.mjs';
import { clips, songs } from './radio-library.mjs';
import { characters, chapters, drops, gear, numberNotes, outcomes, supplies } from './campaign-data.mjs';
import {
  allCampaignRecords, amountSubmitted, beginRecovery, buy, campaignSaveKey, cancelRecovery, canAttemptStrange, canCloseChapter,
  chooseBanter, chooseEvent, completeChapter, continueScene, currentChapter, currentScene, enterHiddenBand, galleryNames, has,
  inspectBay, machineView, newShift, normalQuota, observeTime, partToRepair, pendingSignals, recordByKey,
  rememberRadioClip, reopenEnding, repairStep, requestedReview, requiredSignals, restoreShift, signalReading, stabilityLimit,
  startCapture, startShift, stationMood, submittedThisCycle, submitSignals, tuneComplete, tuneDial, turnRate, useItem, useOrdinaryBand, useProp,
} from './campaign.mjs';
import { createWorld } from './world.mjs';
import './prop-actions.css';
import { props } from './prop-catalog.mjs';
import { buyProp, canUseProp, carriedProp, kitCapacity, propPrices, purchaseIssue, wornHat } from './prop-kit.mjs';
import { createPropCinema } from './prop-cinema.mjs';
import { mountPlayerPortrait } from './player-portrait.mjs';
import { enableAudio, loadClipRecording, playCue, playSignal, playSignalRecording, silenceAudio } from './audio.mjs';
import { legacySaveKey, restoreSave, saveKey } from './game.mjs';
import { stages as oldChapters } from './story.mjs';

const $ = id => document.getElementById(id);
const digits = n => String(n).padStart(2, '0');
const setText = (node, copy) => { if (node.textContent !== String(copy)) node.textContent = copy; };
const assets = `${import.meta.env.BASE_URL}assets/campaign/`;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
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
function currentLayout() {
  const part = partToRepair(state);
  if (part !== layoutPart) {
    layoutPart = part;
    layout = repairLayout(part, state.stage, state.module);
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
const itemView = createItemViewer(import.meta.env.BASE_URL, reduced);
const serviceKinds = new Set(['shop', 'bag', 'handoff', 'archive', 'record', 'receiver-gallery', 'radio-gallery', 'legacy', 'endings', 'ending', 'gallery', 'recovery']);

function recordingByKey(key) {
  const record = recordByKey(key);
  const clip = clipForRecord(key);
  return clip ? { ...record, title: clip.title, clip } : record;
}

function stopReceiverPreview() {
  previewVersion += 1;
  previewPlayback?.stop();
  previewPlayback = null;
}

async function previewReception(clip) {
  stopReceiverPreview();
  const version = previewVersion;
  const buffer = await loadClipRecording(clipAudioUrl(clip));
  if (!buffer || version !== previewVersion || !state.options.sound || $('modal').open || !active) return;
  const [offset, end] = clip.preview ?? [0, 5];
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
  if (state.options.sound) playCue(name);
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
  state = restoreShift(raw);
  revision = readRevision(raw);
  camera = 'station';
  repairLead = '';
  feedback = '';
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
    stopReceiverPreview();
    save();
  }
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
  return scene ? `${state.stage}:${scene.id}:${scene.page}` : '';
}

function renderNarrative(scene) {
  $('dialogue').hidden = !scene;
  const key = storyKey(scene);
  if (key === previousScene) return;
  previousScene = key;
  if (!scene) return;
  const { line, page, length, image, choice } = scene;
  const character = characters[line.speaker];
  $('dialogue').dataset.guide = String(state.stage === 0 && ['intro', 'banter', 'banter-0', 'banter-1', 'power-on'].includes(scene.id));
  setText($('speaker-name'), character.name);
  setText($('speaker-role'), character.role);
  setText($('dialogue-step'), `${digits(page + 1)} / ${digits(length)}`);
  setText($('dialogue-text'), line.text);
  $('dialogue-next').hidden = Boolean(choice);
  $('dialogue-options').replaceChildren(...(choice?.options ?? []).map((option, index) =>
    button(option.label, () => { if (chooseBanter(state, index)) changed(); }, index ? 'subtle' : 'primary')));
  setText($('dialogue-next'), page + 1 === length ? (scene.id === 'intro' ? '前往接收台' : '收起对话') : '继续');
  setImage($('dialogue-portrait'), `${assets}portraits/${line.speaker}-${line.pose}.webp`);
  $('scene-art').hidden = !image;
  if (image) setImage($('scene-image'), `${assets}${image}.webp`);
  const arrivalCue = page === 0 && (['pass', 'secondPass', 'lastPass'].includes(scene.id) ? 'check'
    : scene.id === 'ending' && state.result !== 'bad' ? 'resolve' : null);
  const cue = line.cue ?? (arrivalCue || (page > 0 && page % 6 === 0 ? 'chime' : null));
  if (cue) sfx(cue);
  if (cue === 'impact') impactUntil = performance.now() + 650;
  if (!$('modal').open) (choice ? $('dialogue-options').firstElementChild : $('dialogue-next'))?.focus({ preventScroll: true });
}

function portraitPose(scene) {
  if (state.result === 'bad') return 'dry';
  if (state.result === 'true' || state.result === 'hidden') return 'happy';
  if (state.water < 20) return 'dry';
  if (scene?.line.speaker === 'rookie') return scene.line.pose;
  if (state.san < 39) return 'woozy';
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
  const arrival = state.phase === 'arrival' && !scene;
  const inScene = Boolean(scene);
  $('game').dataset.tutorial = arrival || inScene ? '0' : '-1';
  $('game').dataset.scene = inScene ? 'dialogue' : '';
  $('game').dataset.mood = stationMood(state);
  $('game').dataset.distortion = state.san < 25 ? 'severe' : state.san < 45 ? 'low' : 'none';
  $('game').dataset.impact = String(performance.now() < impactUntil);
  document.documentElement.dataset.reduced = String(reduced());
  radio.setMix(recordingPlaying || Boolean(previewPlayback) || stationMood(state) === 'storm' || scene?.line.pose === 'angry' || performance.now() < impactUntil);
  $('arrival').hidden = !arrival;
  $('objective').hidden = arrival || inScene;
  $('inbox').hidden = arrival || inScene;
  $('console').hidden = arrival || inScene;
  $('handoff-open').disabled = state.phase === 'end' || arrival || inScene;
  $('shop-open').hidden = state.stage < 1;
  $('shop-open').disabled = state.phase === 'end' || inScene;
  $('bag-open').disabled = arrival || inScene;
  const skip = document.querySelector('.skip');
  skip.href = inScene ? (scene.choice ? '#dialogue-options' : '#dialogue-next') : arrival ? '#start-shift' : '#console';
  setText(skip, inScene ? '跳到对话' : arrival ? '跳到报到按钮' : '跳到操作台');
  setText($('track-title'), state.result ? '本班已结束' : `${digits(state.stage + 1)} / ${chapters.length} 关`);
  stageDots.forEach((dot, index) => {
    dot.dataset.state = index < state.stage || state.phase === 'end' && state.result !== 'bad' ? 'complete'
      : index === state.stage ? 'current' : 'pending';
  });
  setText($('archive-count'), state.known.length);
  setText($('pending-count'), pendingSignals(state).length);
  setText($('wallet'), `${state.coins} 星币`);
  setText($('warnings'), `查岗失手 ${state.warnings} / 3`);
  setMeter('water', state.water);
  setMeter('san', state.san);
  setMeter('stability', state.stability, stabilityLimit(state));
  hudPose = portraitPose(scene);
  const hat = wornHat(state.kit);
  const portrait = $('player-canvas').parentElement;
  if (hat) {
    portrait.dataset.headgear = hat;
    setImage($('player-hat'), new URL('./assets/prop-actions/' + hat + '-portrait.webp', document.baseURI).href);
  } else {
    delete portrait.dataset.headgear;
    $('player-hat').hidden = true;
  }
  portrait.setAttribute('role', 'img');
  portrait.setAttribute('aria-label', hat === 'foil-hat-burnt' ? '宇宙猫戴着烧毁的锡纸帽' : hat ? '宇宙猫戴着锡纸帽' : '宇宙猫');
  setImage($('player-image'), `${assets}portraits/rookie-${hudPose}.webp`);
  setText($('objective-index'), `CH ${digits(state.stage + 1)}`);
  setText($('objective-code'), chapter.zone);
  setText($('stage-title'), chapter.name);
  setText($('stage-intro'), chapter.brief ?? '');
  $('stage-intro').hidden = !chapter.brief;
  setText($('stage-frequency'), chapter.frequency.toFixed(3));
  setText($('stage-count'), `${state.working.filter(key => requiredSignals(state).includes(key)).length} / ${requiredSignals(state).length} 已录`);
  const review = chapter.review;
  $('review-summary').hidden = !review;
  if (review) {
    const reviewResult = state.reviews[chapter.id];
    const remaining = Math.max(0, Math.ceil(review.deadline - state.work));
    setText($('review-summary'), reviewResult ? `本轮查岗 ${reviewResult.passed ? '达标' : '未达标'}`
      : `查岗 ${Math.floor(remaining / 60)}:${digits(remaining % 60)} · 已交 ${submittedThisCycle(state)} / ${review.quota}`);
  }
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

function doRepair(value, control) {
  const part = partToRepair(state);
  if (!part) return;
  const index = state.module;
  const result = repairStep(state, value);
  bayReaction = { index, stage: state.stage, control, action: result, until: performance.now() + 820 };
  repairLead = '';
  feedback = {
    wrong: part.kind === 'screw' ? '顺序错了，压板松开。按报告的顺序重新固定。' : '复测未通过，检查对应读数或插口标识。',
    progress: part.kind === 'wire' ? '接线通路确认。' : '压板固定一处。',
    fixed: '',
    linked: '这一路已经接好。',
  }[result] ?? '';
  if (result === 'wrong') sfx('reject');
  if (result === 'progress') sfx(part.kind === 'wire' ? 'wire' : 'bolt');
  if (result === 'fixed') {
    flashUntil = performance.now() + 420;
    notice(currentChapter(state).storm && state.module === 1 ? '低频互锁已解除 · 继续修复拾音链' : `${part.name} · 通过复测`);
    sfx(state.stage === 0 && state.phase === 'tune' ? 'power' : 'service');
  }
  changed();
  if (state.queue.length || state.phase === 'end') return;
  if (result === 'fixed') {
    if ($('repair-controls').hidden) $('dial').focus({ preventScroll: true });
    else focusRepair('#module-row button:enabled');
  } else {
    focusRepair('#repair-options button:enabled');
  }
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

const statusLabels = { search: '搜索中', locked: '窄峰已锁定', noise: '宽峰干扰', logged: '此路已捕获' };
function renderTuning() {
  const read = signalReading(state);
  const dial = $('dial');
  const position = Math.round(state.tuning * 1000);
  if (Number(dial.value) !== position) dial.value = position;
  const chapter = currentChapter(state);
  const view = machineView(state, read);
  const display = chapter.frequency + (view.tuning - chapter.carriers[0].position) * .22;
  const { guide } = view;
  drawReception($('reception-scope'), read.peaks, view.tuning, read.status, Boolean(state.lock), guide);
  setText($('dial-reading'), `${display.toFixed(3)} MHz`);
  const label = $('signal-label');
  const direction = guide.target ? (view.tuning < guide.target.position ? '向右调' : '向左调') : '';
  label.dataset.status = state.lock && !guide.aligned ? 'reacquire' : read.status;
  setText(label, state.lock
    ? (guide.aligned ? '正在录音 · 保持在亮区' : `录音失锁${direction ? ` · ${direction}` : ''}`)
    : `${statusLabels[read.status]}${direction && !guide.aligned ? ` · ${direction}` : ''}`);
  setText($('capture-button'), state.lock ? '取消锁定' : '捕获信号');
  $('capture-button').disabled = !state.lock && read.status !== 'locked' && read.status !== 'noise';
  setText($('phase-status'), state.lock
    ? `稳频 ${state.lock.progress.toFixed(1)} / ${state.lock.seconds.toFixed(1)} s`
    : state.recovery ? '补录频段' : `${state.working.filter(key => requiredSignals(state).includes(key)).length} / ${requiredSignals(state).length} 路`);
  setText($('control-copy'), state.lock
    ? (guide.aligned ? '等进度条走完，录音会存入档案。' : '把游标拨回亮区即可继续录音。')
    : guide.aligned ? '已对准。按「捕获信号」开始录音。'
      : !guide.pending ? '本关常规信号已收齐。'
        : read.status === 'noise' ? '这是宽频干扰。试着寻找尖峰。'
          : guide.target ? '把游标移进频谱亮区。' : '找到漂移的尖峰后按「捕获信号」。');
  $('work-progress').value = view.progress * 100;
}

function renderChoices(actions, chapter) {
  if (chapter.choice === 'leak') {
    setText($('control-copy'), '冷却液正漫向接收机。你要先护住电路，还是先补水？');
    actions.append(button('先救机器 · 含水量 −12', () => choose('protect'), 'primary'),
      button('先补水 · 稳定度 −30', () => choose('drink')));
  } else if (state.stage === 7) {
    const possible = canAttemptStrange(state);
    setText($('control-copy'), possible ? '解码器与稳频条件齐备，可以尝试跟踪漂移的奇异窄峰。'
      : '奇异波段需要解码器、镀金旋钮或散热涡轮，以及至少 72% 稳定度。');
    actions.append(button('尝试奇异波段', () => choose('attempt'), 'primary', !possible),
      button('只录常规信号', () => choose('skip')), button('补找数字线索', showRecovery));
  } else if (state.stage === 9) {
    const submitted = amountSubmitted(state);
    setText($('control-copy'), submitted < normalQuota
      ? `终播至少需要交齐 ${normalQuota} 条常规底片。已交 ${submitted} 条。` : '总闸已就位。可以发送终极广播，也可以输入隐藏波段。');
    actions.append(button('开始终极广播', () => choose('broadcast'), 'primary', submitted < normalQuota),
      button('输入隐藏波段', showCode), button('交剩余底片', showHandoff, 'subtle', !pendingSignals(state).length));
  }
}

function renderControls(force = false) {
  const chapter = currentChapter(state);
  const signature = JSON.stringify([state.phase, state.stage, state.module, state.openBay, state.repairStep, feedback,
    repairLead, state.recovery, state.deep, state.capturedStrange, state.clues.length, state.working.length, state.submitted.length,
    state.reviews[chapter.id], state.stability >= 72, state.owned.length, state.result, state.queue.length]);
  if (state.phase === 'tune') renderTuning();

  if (signature === lastDraw && !force) return;
  lastDraw = signature;
  $('repair-controls').hidden = state.phase !== 'repair';
  if (state.phase !== 'repair') {
    $('repair-report').hidden = true;
    $('bay-input-toggle')?.setAttribute('hidden', '');
  }
  $('tune-controls').hidden = state.phase !== 'tune';
  const actions = $('task-actions');
  actions.replaceChildren();
  const names = { arrival: '第七观测站', repair: '接收机检修', tune: '频率捕获', choice: '值班决定', ready: '收工简报', end: '值班结束' };
  setText($('phase-label'), names[state.phase]);
  if (state.phase !== 'tune') {
    setText($('phase-status'), state.phase === 'repair' ? `${state.module} / ${chapter.repairs.length}` : '');
    $('work-progress').value = state.phase === 'repair' ? state.module / chapter.repairs.length * 100 : 0;
  }
  if (state.phase === 'repair') {
    setText($('control-copy'), state.openBay ? `${partToRepair(state).name} · 检修记录` : modelRepair() ? `点击亮灯的 ${['POWER', 'RELAY', 'ARRAY'][state.module]} 模块，将它抽出检修。` : chapter.storm && state.module === 0 ? '磁暴互锁：主机卡在低频。先修滤波件。' : '打开亮起的检修仓，按报告操作。');
    renderRepair();
  } else if (state.phase === 'choice') {
    renderChoices(actions, chapter);
  } else if (state.phase === 'tune') {
    if (state.recovery) actions.append(button('返回主波段', () => { cancelRecovery(state); changed(); }));
    else {
      if (state.stage === 7) {
        if (state.clues.length < numberNotes.length) actions.append(button('补找数字线索', showRecovery));
        if (state.deep === 'attempt' && !state.capturedStrange) actions.append(button('改录常规信号', () => { useOrdinaryBand(state); changed(); }));
      }
      const review = chapter.review;
      if (review && !state.reviews[chapter.id] && submittedThisCycle(state) >= review.quota) {
        actions.append(button('请羽啾核对回执', () => { requestedReview(state); changed(); }));
      }
      if (tuneComplete(state)) {
        actions.append(button('交信号给前辈', showHandoff, 'subtle', !pendingSignals(state).length),
          button(state.stage === 9 ? '准备终极广播' : '收起本关频段', () => {
            if (completeChapter(state)) changed();
          }, 'primary', !canCloseChapter(state)));
      }
    }
  } else if (state.phase === 'end') {
    setText($('control-copy'), `已抵达「${outcomes[state.result]?.name ?? '值班结束'}」。`);
    actions.append(button('回看结局', () => { reopenEnding(state); changed(); }), button('开始下一班', confirmRestart, 'primary'));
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
  const scene = currentScene(state);
  renderNarrative(scene);
  renderHud(scene);
  renderControls();
  renderInbox();
  if (state.kit.cookPending && !propCinema.playing) {
    delete state.kit.cookPending;
    save();
    propCinema.show({ action: 'clam-noodles', receipt: '两顶锡纸帽合成了一锅花甲粉' }, state.options.sound, reduced());
  }
}

function updateFrame(project) {
  const marker = $('marker');
  if ($('modal').open || state.queue.length) { marker.hidden = true; return; }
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
  setText($('marker-copy'), action.startsWith('repair') ? partToRepair(state).name : action === 'capture' ? '捕获' : '调谐');
}

function actionFromWorld(action) {
  if ($('modal').open) return;
  if (action === 'side-radio') { radio.show(true); return; }
  if (state.queue.length) return;
  if (action === 'mentor') showHandoff();
  else if (action === 'tech' && state.stage > 0) showShop();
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
  else if (action === 'capture') takeSignal();
  else if (action === 'tune') turn(state.tuning + (state.tuning > .975 ? -.022 : .022));
}

function turn(value) {
  if ($('modal').open || !tuneDial(state, value)) return;
  renderTuning();
}

function takeSignal() {
  if ($('modal').open) return;
  const response = startCapture(state);
  if (response === 'tracking') {
    stopReceiverPreview();
    const clip = clipForRecord(state.lock.key);
    if (clip && state.options.sound) {
      void enableAudio();
      void loadClipRecording(clipAudioUrl(clip));
    }
    flashUntil = performance.now() + 500;
    sfx('lock');
  } else if (response === 'cancelled') {
    sfx('unlock');
  } else if (response === 'noise' && performance.now() - lastInterference > 1800) {
    lastInterference = performance.now();
    if (state.options.sound) playSignal('fault', 'interference');
    showInterference();
  } else if (response === 'unstable') notice('机器状态不足，请恢复稳定度再试。');
  changed();
}

function choose(choice) {
  if (!chooseEvent(state, choice)) return;
  changed();
}

function makeDialog(kicker, title, build, kind) {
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
  itemView.mount(content);
  dialog.scrollTop = scroll;
  const selected = activeKey ? content.querySelector(`[data-service-key="${CSS.escape(activeKey)}"]`) : null;
  (selected?.querySelector('button:not(:disabled)') ?? selected ?? $('modal-title')).focus({ preventScroll: true });
  if (service && !sameView) sfx(['shop', 'bag', 'handoff'].includes(kind) ? 'drawer' : 'archive');
}

function closeModal() {
  if ($('modal').open) $('modal').close();
}
$('modal').addEventListener('close', () => {
  releaseRecording?.();
  releaseRecording = null;
  itemView.mount();
  $('modal-body')?.querySelector('.prop-catalog-frame')?.remove();
  modalKind = '';
  lastTick = performance.now();
  const scene = currentScene(state);
  if (scene) (scene.choice ? $('dialogue-options').firstElementChild : $('dialogue-next'))?.focus({ preventScroll: true });
  else if (modalTrigger?.isConnected && !modalTrigger.disabled) modalTrigger.focus({ preventScroll: true });
});

function addText(body, copy) { body.append(node('p', '', copy)); }
function art(body, name, alt = '') {
  const image = node('img', 'modal-art');
  image.src = `${assets}${name}.webp`;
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

function showHandoff() {
  if (currentScene(state) || ['arrival', 'end'].includes(state.phase)) return;
  makeDialog('RX–07 / 验收台', '交信号给西装前辈', body => {
    const pending = pendingSignals(state);
    const tally = [['本轮已交', submittedThisCycle(state)], ['共交', amountSubmitted(state)]];
    if (has(state, 'antenna')) tally.push(['增幅天线', '+30%']);
    body.append(serviceUI.summary(tally));
    if (!pending.length) body.append(node('p', 'service-empty', '前辈把空验收袋推回来。录好新的底片再找他。'));
    else body.append(serviceUI.shelf('待验收', pending.map(key => serviceUI.card({ key, title: recordingByKey(key).title,
      visual: signalBadge('recording', recordByKey(key)), detail: state.records[key] === 'perfect' ? '精准录制' : '稳定录制',
      action: button('交这一条', () => handoff([key])) }))));
    body.append(serviceUI.actions(button('交全部底片', () => handoff(pending), 'primary', !pending.length)));
  }, 'handoff');
}

function handoff(keys) {
  const result = submitSignals(state, keys);
  if (!result.accepted) return;
  sfx('handoff');
  notice(`前辈已验收 ${result.accepted} 条 · +${result.paid} 星币`);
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

function showShop() {
  if (state.stage < 1 || state.phase === 'end' || currentScene(state)) return;
  makeDialog('蓝色猫的百货摊', '技术猫商店', body => {
    const overview = node('div', 'service-shop-overview');
    const merchant = node('img', 'service-merchant');
    merchant.src = `${assets}portraits/tech-smug.webp`;
    merchant.alt = '';
    overview.append(merchant, serviceUI.summary([['星币', state.coins], ['限量改装已买', `${state.owned.length} / ${gear.length}`]]));
    body.append(overview, serviceUI.actions(button('道具图鉴', () => openPropCatalog(showShop, '返回商店'))));
    const shelves = node('div', 'service-shelves');
    const categories = [
      serviceUI.shelf('常驻补给', supplies.map(shopCard), 'service-consumables'),
      serviceUI.shelf('限量改装', gear.map(shopCard), 'service-upgrades'),
      serviceUI.shelf('局内道具', props.filter(prop => Object.hasOwn(propPrices, prop.id)).map(prop => {
        const issue = purchaseIssue(state, prop.id);
        const action = button(issue || '购买', () => {
          if (buyProp(state, prop.id)) { sfx('buy'); changed(true); }
        }, 'subtle', Boolean(issue));
        action.dataset.kitBuy = prop.id;
        action.setAttribute('aria-label', '购买' + prop.name);
        return serviceUI.card({ key: prop.id, title: prop.name, meta: propPrices[prop.id] + ' 星币',
          visual: kitIcon(prop.id), detail: prop.detail, action });
      })),
    ];
    const jump = serviceUI.actions(...categories.map(shelf => {
      const heading = shelf.firstElementChild;
      heading.tabIndex = -1;
      return button(heading.textContent, () => {
        shelf.scrollIntoView({ block: 'start' });
        heading.focus({ preventScroll: true });
      });
    }));
    jump.classList.add('service-jump');
    shelves.append(...categories);
    body.append(jump, shelves);
  }, 'shop');
}

function shopCard(item) {
  const owned = has(state, item.id);
  const locked = state.stage + 1 < item.chapter;
  const unavailable = state.coins < item.price;
  const copy = owned ? 'SOLD OUT' : locked ? `第 ${item.chapter} 关解锁` : unavailable ? '星币不足' : '购买';
  const action = button(copy, () => buyItem(item.id), 'subtle', owned || locked || unavailable);
  if (!action.disabled) action.setAttribute('aria-label', `购买${item.name}`);
  return serviceUI.card({ key: item.id, title: item.name, meta: `${item.price} 星币`, detail: item.effect,
    flavor: item.flavor, visual: itemView.preview(item.id), action,
    state: owned ? 'owned' : locked ? 'locked' : unavailable ? 'insufficient' : 'available' });
}

function buyItem(id) {
  if (!buy(state, id)) return;
  sfx('buy');
  changed(true);
}

function kitIcon(id) {
  const image = node('img', 'kit-icon');
  image.src = new URL('./assets/props/icons/' + id + '.webp', document.baseURI).href;
  image.alt = '';
  image.loading = 'lazy';
  return image;
}

function kitCard(id, index) {
  const entry = carriedProp(id);
  const label = id === 'fault-lamp' && state.phase !== 'repair' ? '修机时使用' : entry.label;
  const action = button(label, () => {
    if (propCinema.playing) return;
    const used = useProp(state, id);
    if (!used) return;
    changed();
    propCinema.show(used, state.options.sound, reduced(), () => {
      if (currentScene(state)) closeModal();
      else if (modalKind === 'bag') showBag();
    });
  }, 'subtle', !canUseProp(state, id));
  action.dataset.kitAction = entry.action ?? id;
  return serviceUI.card({ key: 'kit-' + index, title: entry.name, visual: kitIcon(entry.icon),
    meta: id === 'drive-30tb' ? '站长配发' : '槽 ' + (index + 1), action });
}

function showBag() {
  makeDialog('RX–07 / 随身行囊', '补给与纸条', body => {
    body.append(serviceUI.actions(button('道具图鉴', () => openPropCatalog(showBag, '返回行囊'))));
    const inventory = [...supplies, drops[0]].filter(item => state.stock[item.id]);
    body.append(serviceUI.summary([['含水量', `${Math.ceil(state.water)}%`], ['San', `${Math.ceil(state.san)}%`],
      ['稳定度', `${Math.ceil(state.stability)}%`]]));
    const kit = state.kit;
    const cards = kit.slots.map(kitCard);
    if (state.stage >= 1 && !kit.expanded && state.phase !== 'end') cards.push(kitCard('drive-30tb', 'drive'));
    body.append(serviceUI.shelf('装备槽 · ' + kit.slots.length + ' / ' + kitCapacity(kit), cards));
    if (inventory.length) body.append(serviceUI.shelf('随身补给', inventory.map(item => {
      const action = button('使用', () => {
        if (!useItem(state, item.id)) return;
        sfx(item.id === 'tape' ? 'patch' : item.id === 'mint' ? 'calm' : 'hydrate');
        changed(true);
      }, 'subtle', state.phase === 'end');
      action.setAttribute('aria-label', `使用${item.name}`);
      return serviceUI.card({ key: item.id, title: item.name, meta: `× ${state.stock[item.id]}`,
        detail: item.effect, flavor: item.flavor, visual: itemView.preview(item.id), action, state: 'available' });
    })));
    else body.append(node('p', 'service-empty', '随身补给用完了。'));
    body.append(serviceUI.shelf('神秘数字纸条', numberNotes.map(note => {
      const found = state.clues.includes(note.id);
      return serviceUI.card({ key: note.id, title: note.source, visual: itemView.preview(note.id, !found),
        detail: found ? `${note.code} · ${note.clue}` : '尚未录到', state: found ? 'owned' : 'locked' });
    })));
    if (state.notebook) {
      body.append(serviceUI.shelf('调频笔记', [serviceUI.card({ title: '奇异信号特征图谱',
        visual: itemView.preview('notes'),
        detail: '低底噪间有两段错拍。第八关见到漂动的窄峰时，用解码器保住原始触发点与尾段。纸角 0417。' })]));
    }
    if (state.owned.length) body.append(serviceUI.shelf('已安装改装', gear.filter(item => has(state, item.id))
      .map(item => serviceUI.card({ key: item.id, title: item.name, detail: item.effect, visual: itemView.preview(item.id), state: 'owned' }))));
  }, 'bag');
}

function showRecovery() {
  makeDialog('CH 08 / 原频回听', '查漏补录', body => {
    const missing = numberNotes.filter(note => !state.clues.includes(note.id));
    if (!missing.length) addText(body, '四张纸条已收齐。');
    else body.append(serviceUI.shelf('尚未收集', missing.map(note => serviceUI.card({
      title: note.source, detail: note.clue, visual: itemView.preview(note.id, true),
      action: button('切回该频段', () => {
        if (!beginRecovery(state, note.id)) return;
        closeModal();
        changed();
      }),
    }))));
  }, 'recovery');
}

function showCode() {
  makeDialog('CH 10 / 加密频段', '输入隐藏波段', body => {
    addText(body, `已收到 ${state.clues.length} / ${numberNotes.length} 张纸条。按来源先后输入，保留开头的零。`);
    if (state.clues.length !== numberNotes.length) return;
    art(body, 'code', '接收机的加密波段界面');
    const form = node('form', 'band-form');
    const label = node('label', '', '四组波段数字');
    const field = node('input');
    field.setAttribute('inputmode', 'numeric');
    field.setAttribute('autocomplete', 'off');
    field.setAttribute('maxlength', '20');
    field.id = 'code-field';
    label.htmlFor = field.id;
    const submit = node('button', 'primary', '试播');
    submit.type = 'submit';
    const failure = node('p', 'repair-feedback');
    failure.setAttribute('role', 'status');
    form.append(label, field, submit, failure);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!enterHiddenBand(state, field.value)) {
        setText(failure, '没有回音。核对四张纸条的顺序和前导零。');
        return;
      }
      closeModal();
      changed();
    });
    body.append(form);
  }, 'code');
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
  if (!record?.clip) return;
  makeDialog(`CH ${digits(record.stage + 1)} / 接收底片`, record.title, body => {
    const chapter = chapters[record.stage];
    const info = node('section', 'signal-info');
    const infoCopy = node('div');
    infoCopy.append(node('h3', '', '信号信息'), node('p', '', chapter.zone), node('p', '', `${record.clip.date} · 羽啾直播`));
    if (Number.isFinite(record.position)) {
      const frequency = chapter.frequency + (record.position - chapter.carriers[0].position) * .22;
      infoCopy.append(node('p', 'signal-frequency', `${frequency.toFixed(3)} MHz`));
    }
    info.append(signalBadge('sheet', record), infoCopy);
    const origin = node('a', 'clip-source', `B 站原片 · ${record.clip.credit}`);
    origin.href = record.clip.source;
    origin.target = '_blank';
    origin.rel = 'noopener noreferrer';
    body.append(info, origin);
    if (record.clue) body.append(node('p', 'service-empty', '本次接收获得了一张数字纸条。'));
    const player = createSignalPlayer(record, node, button, playing => { recordingPlaying = playing; });
    releaseRecording = player.dispose;
    body.append(player.section, serviceUI.actions(button('返回档案', returnToArchive)));
  }, 'record');
}
function showArchive(bookmark) {
  makeDialog('RX–07 / 观测档案', '信号档案', body => {
    const legacy = getLegacy();
    body.append(serviceUI.summary([['信号', `${state.known.length} / ${allCampaignRecords.length}`],
      ['结局', `${state.discovered.length} / ${Object.keys(outcomes).length}`], ['副电台切片', `${state.heardRadio.length} / ${clips.length}`]]));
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
      name.append(node('span', '', digits(stage + 1)), node('strong', '', chapter.name), node('span', '', records.length));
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
  makeDialog('RX–07 / 观测档案', '主接收机直播切片', body => {
    const collected = new Map(state.known.map(key => [clipForRecord(key)?.id, key]));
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
function showEndings() {
  makeDialog('RX–07 / 结局', '结局图鉴', body => {
    body.append(serviceUI.shelf('四种结局', Object.entries(outcomes).map(([id, ending]) => {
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
    for (const line of ending.lines) addText(body, `${characters[line.speaker].name}：${line.text}`);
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

function confirmRestart() {
  makeDialog('RX–07 / 交班', '重开值班？', body => {
    addText(body, '将从入职重新开始，信号图鉴和已解锁结局可继续查看。');
    body.append(button('继续本班', closeModal),
      button('确认重开', () => {
        state = newShift(state);
        camera = 'station';
        closeModal();
        changed();
      }, 'primary'));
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
        } else silenceAudio();
        changed();
        showSettings();
      })),
      itemRow('减少动效', '平滑调谐指针与警报演出。', button(state.options.reduced ? '关闭' : '开启', () => {
        state.options.reduced = !state.options.reduced;
        changed();
        showSettings();
      })),
    ]);
    addText(body, '羽啾 chu2u 非官方同人游戏 · 免费游玩');
    body.append(button('重开值班', confirmRestart));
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
  setText($('transition-title'), `CH ${digits(index + 1)}`);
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
  if (!active || propCinema.playing) return;
  if (state.san < 39 && !state.queue.length && !$('modal').open && now >= nextWhisper && state.options.sound) {
    playCue('whisper');
    nextWhisper = now + 10500;
  }
  const recovery = state.recovery;
  if (!$('modal').open) observeTime(state, seconds);
  const total = Object.keys(state.records).length;
  if (total > lastRecordTotal) {
    flashUntil = now + 400;
    const record = recordingByKey(Object.keys(state.records).at(-1));
    notice(`底片已录 · ${record.title}`, signalBadge('recording', record));
    if (state.options.sound && record.clip) void previewReception(record.clip);
    save();
  } else if (recovery && !state.recovery && state.clues.includes(recovery)) {
    const clip = clipForRecord(`recovery.${recovery}`);
    if (clip && state.options.sound) void previewReception(clip);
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

$('archive-open').addEventListener('click', showArchive);
$('settings-open').addEventListener('click', showSettings);
$('shop-open').addEventListener('click', showShop);
$('bag-open').addEventListener('click', showBag);
$('handoff-open').addEventListener('click', showHandoff);
$('start-shift').addEventListener('click', () => {
  if (!startShift(state)) return;
  changed();
  if (state.options.sound) void enableAudio().then(ready => { if (ready) sfx('start'); });
});
$('dialogue-next').addEventListener('click', () => {
  if (!continueScene(state)) return;
  feedback = '';
  repairLead = '';
  changed();
  if (!$('dialogue').hidden) return;
  $('console').focus({ preventScroll: true });
});
$('repair-button').addEventListener('click', () => openBay(state.module));
$('view-button').addEventListener('click', changeCamera);
$('dial').addEventListener('input', event => turn(Number(event.currentTarget.value) / 1000));
$('capture-button').addEventListener('click', takeSignal);
$('world').addEventListener('keydown', event => {
  if (event.key.toLowerCase() === 'e') actionFromWorld(state.phase === 'repair' ? `repair${state.module}` : 'capture');
});
$('dialogue-portrait').addEventListener('error', event => { event.currentTarget.hidden = true; });
$('scene-image').addEventListener('error', () => { $('scene-art').hidden = true; });
$('player-image').addEventListener('error', event => {
  const image = event.currentTarget;
  if (!image.src.endsWith('orb-cats.webp')) image.src = `${import.meta.env.BASE_URL}assets/orb-cats.webp`;
});
document.addEventListener('click', () => { if (state.options.sound) void enableAudio(); }, { capture: true, once: true });
motionPreference.addEventListener('change', render);
render();
mountPlayerPortrait($('player-canvas'), { getPose: () => hudPose, getHat: () => wornHat(state.kit), reduced });
stageTimer = setTimeout(booted, 1500);
try {
  world = createWorld({
    canvas: $('world'),
    getFrame: () => {
      const scene = currentScene(state);
      return {
        machine: { ...machineView(state), repairLead, repairLayout: currentLayout(), flash: performance.now() < flashUntil,
          bayReaction: bayReaction?.stage === state.stage && performance.now() < bayReaction.until
            ? { index: bayReaction.index, action: bayReaction.action, control: bayReaction.control, pulse: (bayReaction.until - performance.now()) / 820 }
            : null,
        },
        tutorial: state.phase === 'arrival' ? 0 : -1, camera, reduced: reduced(),
        actor: scene?.line.speaker ?? null, pose: scene?.line.pose ?? null, station: stationMood(state),
        san: state.san, impact: performance.now() < impactUntil, ending: state.result, golden: state.clearance,
        radioOn: radio.powered(), radioFrequency: radio.frequency(),
      };
    },
    onAction: actionFromWorld,
    onTurn: delta => turn(state.tuning + delta * turnRate(state)),
    onProjected: updateFrame, onReady: () => { webglReady = true; renderControls(true); booted(); },
    onError: recovered => {
      webglReady = Boolean(recovered);
      $('webgl-note').hidden = webglReady;
      $('marker').hidden = true;
      renderControls(true);
    },
  });
} catch (error) {
  $('webgl-note').hidden = false;
  console.error('WebGL 初始化失败', error);
  booted();
}
setInterval(tick, 125);
