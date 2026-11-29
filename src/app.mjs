import './style.css';
import './campaign.css';
import { createSideRadio } from './radio.mjs';
import { clips, songs } from './radio-library.mjs';
import { characters, chapters, drops, gear, numberNotes, outcomes, supplies } from './campaign-data.mjs';
import {
  allCampaignRecords, amountSubmitted, beginRecovery, buy, campaignSaveKey, cancelRecovery, canAttemptStrange, canCloseChapter,
  chooseBanter, chooseEvent, completeChapter, continueScene, currentChapter, currentScene, enterHiddenBand, galleryNames, has,
  inspectBay, machineView, newShift, normalQuota, observeTime, partToRepair, pendingSignals, recordByKey,
  rememberRadioClip, reopenEnding, repairStep, requestedReview, requiredSignals, restoreShift, signalReading, stabilityLimit,
  startCapture, startShift, stationMood, submittedThisCycle, submitSignals, tuneComplete, tuneDial, turnRate, useItem, useOrdinaryBand,
} from './campaign.mjs';
import { createWorld } from './world.mjs';
import { enableAudio, playCue, playSignal, silenceAudio } from './audio.mjs';
import { legacySaveKey, restoreSave, saveKey } from './game.mjs';
import { stages as oldChapters } from './story.mjs';

const $ = id => document.getElementById(id);
const digits = n => String(n).padStart(2, '0');
const setText = (node, copy) => { if (node.textContent !== String(copy)) node.textContent = copy; };
const assets = `${import.meta.env.BASE_URL}assets/campaign/`;
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const icons = {
  book: '<path d="M3.5 5.9h6a3 3 0 0 1 2.5 1.4 3 3 0 0 1 2.5-1.4h6v12h-6a3 3 0 0 0-2.5 1.4 3 3 0 0 0-2.5-1.4h-6zm8.5 1.4v11.6"/>',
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
let feedback = '';
let flashUntil = 0;
let impactUntil = 0;
let stageTimer;
let noticeTimer;
let modalTrigger = null;
let modalKind = '';
let lastWrite = performance.now();
let lastTick = performance.now();
let lastDraw = '';
let previousScene = '';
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
    notice(`捕获珍贵切片 · ${clip.title}${aside ? ` · ${aside}` : ''}`);
    changed();
  },
});

const node = (tag, className, text) => {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (text != null) item.textContent = text;
  return item;
};

function button(copy, onClick, style = 'subtle', disabled = false) {
  const item = node('button', style, copy);
  item.type = 'button';
  item.disabled = disabled;
  item.addEventListener('click', onClick);
  return item;
}

function notice(copy) {
  clearTimeout(noticeTimer);
  $('notice').replaceChildren(node('div', 'notice-line', copy));
  noticeTimer = setTimeout(() => $('notice').replaceChildren(), 3000);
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
  if (!active) save();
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
  const cue = line.cue ?? (page > 0 && page % 6 === 0 ? 'chime' : null);
  if (cue && state.options.sound) playCue(cue);
  if (cue === 'impact') impactUntil = performance.now() + 650;
  if (!$('modal').open) (choice ? $('dialogue-options').firstElementChild : $('dialogue-next'))?.focus({ preventScroll: true });
}

function portraitPose() {
  if (state.result === 'bad') return 'dry';
  if (state.result === 'true' || state.result === 'hidden') return 'happy';
  if (state.water < 20) return 'dry';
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
  radio.setMix(stationMood(state) === 'storm' || scene?.line.pose === 'angry' || performance.now() < impactUntil);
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
  setImage($('player-image'), `${assets}portraits/rookie-${portraitPose()}.webp`);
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
  if (!inspectBay(state, index)) return;
  feedback = '';
  repairLead = '';
  flashUntil = performance.now() + 350;
  changed();
  $('repair-options').querySelector('button')?.focus({ preventScroll: true });
}

function doRepair(value) {
  const part = partToRepair(state);
  if (!part) return;
  const result = repairStep(state, value);
  repairLead = '';
  feedback = {
    wrong: part.kind === 'screw' ? '顺序错了，压板松开。按报告的顺序重新固定。' : '复测未通过，检查对应读数或插口标识。',
    progress: part.kind === 'wire' ? '接线通路确认。' : '压板固定一处。',
    fixed: '',
    linked: '这一路已经接好。',
  }[result] ?? '';
  if (result === 'fixed') {
    flashUntil = performance.now() + 420;
    notice(currentChapter(state).storm && state.module === 1 ? '低频互锁已解除 · 继续修复拾音链' : `${part.name} · 通过复测`);
    if (state.options.sound) playSignal('fault', 'relay');
  }
  changed();
  if (result === 'fixed') {
    ($('repair-controls').hidden ? $('dial') : $('module-row').querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
  }
}

function renderRepair() {
  const chapter = currentChapter(state);
  const part = partToRepair(state);
  const index = state.module;
  $('module-row').replaceChildren(...chapter.repairs.map((entry, bay) => {
    const item = button(bay < index ? `✓ ${entry.name}` : entry.name, () => openBay(bay), 'module', bay !== index);
    item.dataset.state = bay < index ? 'complete' : bay === index ? 'current' : 'waiting';
    return item;
  }));
  $('repair-button').hidden = state.openBay;
  $('repair-report').hidden = !state.openBay;
  if (!state.openBay || !part) return;
  setText($('diagnosis'), part.prompt);
  setText($('repair-feedback'), feedback);
  const options = $('repair-options');
  const connections = $('repair-connections');
  connections.hidden = part.kind !== 'wire';
  options.dataset.kind = part.kind;
  if (part.kind === 'wire') {
    const pins = part.steps.map(item => item.split(' → '));
    const attached = state.connected;
    connections.replaceChildren(...pins.map(([lead, port]) => node('span', '', attached.includes(`${lead} → ${port}`) ? `✓ ${lead} → ${port}` : `${lead} → …`)));
    const leadRow = node('div', 'connector-row');
    for (const [lead, port] of pins) {
      const item = button(lead, () => { repairLead = lead; renderControls(true); }, 'subtle', attached.includes(`${lead} → ${port}`));
      item.setAttribute('aria-pressed', String(repairLead === lead));
      leadRow.append(item);
    }
    const portRow = node('div', 'connector-row');
    for (const port of [...pins.map(([, port]) => port).reverse(), 'TEST']) {
      const disabled = !repairLead || attached.some(value => value.endsWith(` → ${port}`));
      portRow.append(button(port, () => doRepair(`${repairLead} → ${port}`), 'subtle', disabled));
    }
    options.replaceChildren(leadRow, portRow);
  } else if (part.kind === 'screw') {
    connections.hidden = false;
    connections.replaceChildren(node('span', '', `已拧紧 ${state.repairStep} / ${part.steps.length}`));
    options.replaceChildren(...['左上', '右上', '左下', '右下'].map(position =>
      button(position, () => doRepair(position), 'subtle', part.steps.slice(0, state.repairStep).includes(position))));
  } else {
    const sequence = part.steps.map((_, i) => part.steps[(i + state.stage + state.module + 1) % part.steps.length]);
    options.replaceChildren(...sequence.map(label => button(label, () => doRepair(label))));
  }
}

const statusLabels = { search: '搜索中', locked: '窄峰已锁定', noise: '宽峰干扰', logged: '此路已捕获' };
function renderTuning() {
  const read = signalReading(state);
  const dial = $('dial');
  const position = Math.round(state.tuning * 1000);
  if (Number(dial.value) !== position) dial.value = position;
  const chapter = currentChapter(state);
  const display = chapter.frequency + (machineView(state).tuning - chapter.carriers[0].position) * .22;
  setText($('dial-reading'), `${display.toFixed(3)} MHz`);
  setText($('signal-label'), `${statusLabels[read.status]} · ${Math.round(read.strength * 100)}%`);
  setText($('capture-button'), state.lock ? '取消锁定' : '捕获信号');
  $('capture-button').disabled = !state.lock && !['locked', 'noise'].includes(read.status);
  setText($('phase-status'), state.lock
    ? `稳频 ${state.lock.progress.toFixed(1)} / ${state.lock.seconds.toFixed(1)} s`
    : state.recovery ? '补录频段' : `${state.working.filter(key => requiredSignals(state).includes(key)).length} / ${requiredSignals(state).length} 路`);
  setText($('control-copy'), state.lock ? '跟住窄峰，直到这次录音完成。'
    : state.recovery ? '对准这段回放中的窄峰。录好后回到原波段。'
      : '调谐对准窄峰后按捕获，保持锁定。宽峰是干扰。');
  $('work-progress').value = machineView(state).progress * 100;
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
  if (state.phase !== 'repair') $('repair-report').hidden = true;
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
    setText($('control-copy'), state.openBay ? `${partToRepair(state).name} · 检修记录` : chapter.storm && state.module === 0 ? '磁暴互锁：主机卡在低频。先修滤波件。' : '打开亮起的检修仓，按报告操作。');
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
    control.append(node('small', '', state.submitted.includes(key) ? '已验收' : '待交接'), node('b', '', recordByKey(key).title));
    item.append(control);
    return item;
  }) : [node('li', 'inbox-empty', '接收盘暂无底片')]));
}

function render() {
  const scene = currentScene(state);
  renderNarrative(scene);
  renderHud(scene);
  renderControls();
  renderInbox();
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
    flashUntil = performance.now() + 500;
    if (state.options.sound) playSignal('observation', 'tracking');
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
  const dialog = $('modal');
  const fresh = !dialog.open;
  const fragment = $('modal-template').content.cloneNode(true);
  const content = fragment.querySelector('#modal-body');
  setText(fragment.querySelector('#modal-kicker'), kicker);
  setText(fragment.querySelector('#modal-title'), title);
  build(content);
  if (fresh) modalTrigger = document.activeElement;
  $('modal-content').replaceChildren(fragment);
  modalKind = kind;
  if (fresh) dialog.showModal();
  dialog.scrollTop = 0;
  $('modal-title').focus({ preventScroll: true });
}

function closeModal() {
  if ($('modal').open) $('modal').close();
}
$('modal').addEventListener('close', () => {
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
    const multiplier = has(state, 'antenna') ? ' · 增幅天线 +30%' : '';
    addText(body, `本轮已交 ${submittedThisCycle(state)} 条有效底片 · 共交 ${amountSubmitted(state)} 条${multiplier}`);
    if (!pending.length) addText(body, '前辈把空验收袋推回来。录好新的底片再找他。');
    else addList(body, '待验收', pending.map(key => itemRow(recordByKey(key).title,
      state.records[key] === 'perfect' ? '精准录制' : '稳定录制', button('交这一条', () => handoff([key])))));
    body.append(button('交全部底片', () => handoff(pending), 'primary', !pending.length));
  }, 'handoff');
}

function handoff(keys) {
  const result = submitSignals(state, keys);
  if (!result.accepted) return;
  notice(`前辈已验收 ${result.accepted} 条 · +${result.paid} 星币`);
  changed(true);
}

function showShop() {
  if (state.stage < 1 || state.phase === 'end' || currentScene(state)) return;
  makeDialog('蓝色猫的百货摊', '技术猫商店', body => {
    addText(body, `${state.coins} 星币 · 限量改装已买 ${state.owned.length} / ${gear.length}`);
    addList(body, '常驻补给', supplies.map(item => itemRow(`${item.name} · ${item.price} 星币`,
      `${item.effect} ${item.flavor}`, button('购买', () => buyItem(item.id), 'subtle', state.coins < item.price))));
    addList(body, '限量改装', gear.map(item => {
      const owned = has(state, item.id);
      const locked = state.stage + 1 < item.chapter;
      const copy = owned ? 'SOLD OUT' : locked ? `第 ${item.chapter} 关解锁` : '购买';
      return itemRow(`${item.name} · ${item.price} 星币`, `${item.effect} ${item.flavor}`,
        button(copy, () => buyItem(item.id), 'subtle', owned || locked || state.coins < item.price));
    }));
  }, 'shop');
}
function buyItem(id) {
  if (!buy(state, id)) return;
  changed(true);
}

function showBag() {
  makeDialog('RX–07 / 随身行囊', '补给与纸条', body => {
    const inventory = [...supplies, drops[0]].filter(item => state.stock[item.id]);
    if (inventory.length) addList(body, '随身补给', inventory.map(item =>
      itemRow(`${item.name} × ${state.stock[item.id]}`, item.flavor ?? item.effect,
        button('使用', () => { if (useItem(state, item.id)) changed(true); }, 'subtle', state.phase === 'end'))));
    else addText(body, '随身补给用完了。');
    addList(body, '神秘数字纸条', numberNotes.map(note =>
      itemRow(note.source, state.clues.includes(note.id) ? `${note.code} · ${note.clue}` : '尚未录到')));
    if (state.notebook) {
      addList(body, '调频笔记', [itemRow('奇异信号特征图谱',
        '低底噪间有两段错拍。第八关见到漂动的窄峰时，用解码器保住原始触发点与尾段。纸角 0417。')]);
    }
    if (state.owned.length) addList(body, '已安装改装', gear.filter(item => has(state, item.id)).map(item => itemRow(item.name, item.effect)));
  }, 'bag');
}

function showRecovery() {
  makeDialog('CH 08 / 原频回听', '查漏补录', body => {
    const missing = numberNotes.filter(note => !state.clues.includes(note.id));
    if (!missing.length) addText(body, '四张纸条已收齐。');
    else addList(body, '尚未收集', missing.map(note => itemRow(note.source, note.clue, button('切回该频段', () => {
      if (!beginRecovery(state, note.id)) return;
      closeModal();
      changed();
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
    addText(body, '「您的重力场外送即将到达管道顶端。」杂波太宽，验收台不会把它计入有效底片。');
    body.append(button('回接收台', closeModal, 'primary'));
  }, 'glitch');
}

function showRecord(key) {
  const record = recordByKey(key);
  if (!record) return;
  makeDialog(`CH ${digits(record.stage + 1)} / 接收底片`, record.title, body => {
    addText(body, record.text);
    if (record.clue) addText(body, '这段里的数字已夹进随身纸条。');
    body.append(button('试听电波', async () => { if (await enableAudio()) playSignal(record.san ? 'mystery' : 'observation', key); }),
      button('返回档案', showArchive));
  }, 'record');
}
function showArchive() {
  makeDialog('RX–07 / 观测档案', '信号档案', body => {
    addText(body, `已记入 ${state.known.length} / ${allCampaignRecords.length} 条信号 · ${state.discovered.length} / ${Object.keys(outcomes).length} 个结局`);
    const controls = node('div', 'task-actions');
    controls.append(button('结局图鉴', showEndings), button('演出图鉴', showGallery), button('副电台切片', showRadioClips));
    if (getLegacy().length) controls.append(button('上一版观测档案', showLegacy));
    body.append(controls);
    for (const [stage, chapter] of chapters.entries()) {
      const records = allCampaignRecords.filter(record => record.stage === stage && state.known.includes(record.key));
      if (records.length) addList(body, `${digits(stage + 1)} · ${chapter.name}`, records.map(record =>
        itemRow(record.title, state.submitted.includes(record.key) ? '本班已验收' : '已收录', button('查看底片', () => showRecord(record.key)))));
    }
  }, 'archive');
}

function showRadioClips() {
  makeDialog('RX–B / 广播图鉴', '副电台切片', body => {
    const opened = clips.filter(clip => state.heardRadio.includes(clip.id));
    addText(body, `已捕获 ${opened.length} / ${clips.length} 段直播切片。听到一次后会记录在这里。`);
    if (opened.length) addList(body, '已收藏频率', opened.map(clip => {
      const link = node('a', 'subtle radio-source-link', '原始出处 ↗');
      link.href = clip.source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      return itemRow(`FM ${(Number(clip.frequency) / 10).toFixed(1)} · ${clip.title}`, clip.description, link);
    }));
    body.append(button('打开副电台', () => { closeModal(); radio.show(true); }), button('返回档案', showArchive));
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
  makeDialog('上一版 / 长夜频率', '旧观测档案', body => {
    addText(body, `共保留 ${known.size} 条旧底片。`);
    for (const chapter of oldChapters) {
      const records = chapter.records.filter(record => known.has(record.id));
      if (records.length) addList(body, chapter.name, records.map(record => itemRow(record.title, record.text)));
    }
    body.append(button('返回本班档案', showArchive));
  }, 'legacy');
}
function showEndings() {
  makeDialog('RX–07 / 结局', '结局图鉴', body => {
    addList(body, '四种结局', Object.entries(outcomes).map(([id, ending]) => {
      const known = state.discovered.includes(id);
      return itemRow(known ? ending.name : `${ending.kind} · 未解锁`, known ? '已抵达' : '等下一班发掘',
        known ? button('回看', () => showEndingPage(ending)) : null);
    }));
    body.append(button('返回信号档案', showArchive), button('重开值班', confirmRestart));
  }, 'endings');
}
function showEndingPage(ending) {
  makeDialog(ending.kind, ending.name, body => {
    for (const name of ending.art) art(body, name, ending.name);
    for (const line of ending.lines) addText(body, `${characters[line.speaker].name}：${line.text}`);
    body.append(button('返回结局图鉴', showEndings));
  }, 'ending');
}
function showGallery() {
  makeDialog('RX–07 / 观测图鉴', '演出图鉴', body => {
    addText(body, `已解锁 ${state.gallery.length} / ${galleryNames.length}`);
    const grid = node('div', 'campaign-gallery');
    for (const name of state.gallery) art(grid, name);
    body.append(grid, button('返回信号档案', showArchive));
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
      itemRow('电波音效', '捕获提示、异常电波与试听使用合成音。', button(state.options.sound ? '关闭' : '开启', async () => {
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
  if (!active) return;
  if (state.san < 39 && !state.queue.length && !$('modal').open && now >= nextWhisper && state.options.sound) {
    playCue('whisper');
    nextWhisper = now + 10500;
  }
  if (!$('modal').open) observeTime(state, seconds);
  const total = Object.keys(state.records).length;
  if (total > lastRecordTotal) {
    flashUntil = now + 400;
    const record = recordByKey(Object.keys(state.records).at(-1));
    notice(`底片已录 · ${record.title}`);
    if (state.options.sound) playSignal(record.san ? 'mystery' : 'observation', record.key);
    save();
  }
  lastRecordTotal = total;
  if (state.warnings > lastWarning) {
    impactUntil = now + 820;
    if (state.options.sound) playSignal('fault', 'review');
    save();
  }
  lastWarning = state.warnings;
  if (lastStatus !== state.events.join('|')) {
    lastStatus = state.events.join('|');
    if (state.events.at(-1) === 'lost') notice('波形滑出锁定区。重新对准后再试。');
  }
  if (state.stage !== lastChapter) {
    lastChapter = state.stage;
    camera = 'station';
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
$('start-shift').addEventListener('click', () => { if (startShift(state)) changed(); });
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
stageTimer = setTimeout(booted, 1500);
try {
  world = createWorld({
    canvas: $('world'),
    getFrame: () => {
      const scene = currentScene(state);
      return {
        machine: { ...machineView(state), flash: performance.now() < flashUntil },
        tutorial: state.phase === 'arrival' ? 0 : -1, camera, reduced: reduced(),
        actor: scene?.line.speaker ?? null, pose: scene?.line.pose ?? null, station: stationMood(state),
        san: state.san, impact: performance.now() < impactUntil, ending: state.result, golden: state.clearance,
        radioOn: radio.powered(), radioFrequency: radio.frequency(),
      };
    },
    onAction: actionFromWorld,
    onTurn: delta => turn(state.tuning + delta * turnRate(state)),
    onProjected: updateFrame, onReady: booted,
    onError: recovered => { $('webgl-note').hidden = Boolean(recovered); },
  });
} catch (error) {
  $('webgl-note').hidden = false;
  console.error('WebGL 初始化失败', error);
  booted();
}
setInterval(tick, 125);
