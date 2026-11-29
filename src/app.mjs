import './style.css';
import { endings, stages, tutorial } from './story.mjs';
import { repairExercise } from './workbench.mjs';
import {
  activeStage, advance, applyRepair, captureSignal, finishTutorial, inspectRepair, legacySaveKey, machineSnapshot, newGame, outcome,
  restart, restoreSave, rewind, routes, saveKey, setTuning,
  submitChoice, totalRecords,
} from './game.mjs';
import { createWorld } from './world.mjs';
import { enableAudio, playSignal, silenceAudio } from './audio.mjs';

const $ = id => document.getElementById(id);
const set = (node, text) => { if (node.textContent !== String(text)) node.textContent = text; };
const digits = n => String(n).padStart(2, '0');
const bounded = value => Math.min(1, Math.max(0, value));
const systemReduced = matchMedia('(prefers-reduced-motion: reduce)');
const nodes = {
  game: $('game'), canvas: $('world'), controls: $('console'), objective: $('objective'),
  modal: $('modal'), mark: $('marker'), dial: $('dial'), caption: $('dialogue'), task: $('stage-title'),
  transition: $('station-transition'), inbox: $('inbox'), inboxList: $('inbox-list'),
};
const icons = {
  book: '<path d="M3.5 5.9h6a3 3 0 0 1 2.5 1.4 3 3 0 0 1 2.5-1.4h6v12h-6a3 3 0 0 0-2.5 1.4 3 3 0 0 0-2.5-1.4h-6zm8.5 1.4v11.6"/>',
  settings: '<path d="m10 3-1 2.5-2 .9-2.5-.9-1.7 3 1.9 1.9v2.2L2.8 14.5l1.7 3 2.6-.9 2 .9 1 2.5h3.8l1-2.5 2-.9 2.6.9 1.7-3-1.9-1.9v-2.2l1.9-1.9-1.7-3-2.5.9-2-.9L14 3z"/><circle cx="12" cy="11.5" r="2.7"/>',
  camera: '<path d="M3 7h5l2-2h4l2 2h5v12H3z"/><circle cx="12" cy="13" r="3.3"/>',
};
document.querySelectorAll('[data-icon]').forEach(node => {
  const size = node.dataset.icon === 'camera' ? 16 : 19;
  node.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${icons[node.dataset.icon]}</svg>`;
});

const order = stages.flatMap((stage, index) => stage.records.map(record => [record.id, { ...record, stage: index }]));
const recordsById = new Map(order);
const art = ['earth', 'earth', 'solar', 'solar', 'galaxy', 'anomaly', 'anomaly', 'echo', 'contact', 'contact'];
const labels = { observation: '观测', fault: '故障', mystery: '谜讯', milestone: '里程碑' };
const dots = stages.map(() => document.createElement('i'));
$('track').append(...dots);
let storageAvailable = true;
let revision = 0;
let state;
try {
  const raw = localStorage.getItem(saveKey);
  revision = getRevision(raw);
  state = restoreSave(raw ?? localStorage.getItem(legacySaveKey));
} catch {
  storageAvailable = false;
  state = newGame();
}
let tutorialStep = state.tutorialDone ? -1 : 0;
let practice = { ...newGame(), tuning: .12 };
let repairSignature = '';
let repairFeedback = '';
let camera = 'station';
let worldEnding = state.phase === 'done' ? outcome(state.choices) : null;
let noteTimer;
let lastSaved = Date.now();
let lastFocus;
let moduleSignature = '';
let archiveStage = 0;
let world;
let flashUntil = 0;
let displayedSignals = '';
let motionTimer;
const bootSince = performance.now();

function el(tag, className, copy) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (copy != null) set(node, copy);
  return node;
}
function button(copy, handler, kind = 'subtle') {
  const item = el('button', kind, copy);
  item.type = 'button';
  item.addEventListener('click', handler);
  return item;
}
function paragraphs(body, ...lines) {
  body.append(...lines.map(text => el('p', '', text)));
}
function notify(message) {
  clearTimeout(noteTimer);
  $('notice').replaceChildren(el('div', 'notice-line', message));
  noteTimer = setTimeout(() => $('notice').replaceChildren(), 3800);
}
function allowMotion() {
  return !state.reduced && !systemReduced.matches && !document.hidden;
}

function stopTransition() {
  clearTimeout(motionTimer);
  nodes.transition.dataset.state = 'idle';
}

function finishBoot() {
  if (nodes.transition.dataset.motion !== 'boot' || nodes.transition.dataset.state !== 'playing') return;
  clearTimeout(motionTimer);
  if (!allowMotion()) {
    stopTransition();
    return;
  }
  motionTimer = setTimeout(() => {
    nodes.transition.dataset.state = 'leaving';
    motionTimer = setTimeout(stopTransition, 310);
  }, Math.max(0, 680 - (performance.now() - bootSince)));
}

function showTuningTransition(index) {
  if (!allowMotion()) return;
  stopTransition();
  nodes.transition.dataset.motion = 'switch';
  set($('transition-mode'), 'connect');
  set($('transition-title'), `CH ${digits(index + 1)}`);
  set($('transition-detail'), stages[index].name);
  nodes.transition.dataset.state = 'playing';
  motionTimer = setTimeout(stopTransition, 790);
}
function getRevision(raw) {
  try {
    const value = JSON.parse(raw)?.revision;
    return Number.isSafeInteger(value) && value >= 0 ? value : 0;
  } catch { return 0; }
}
function syncSave(raw) {
  if (!storageAvailable) return false;
  try { raw ??= localStorage.getItem(saveKey); } catch { return false; }
  const newRevision = getRevision(raw);
  if (newRevision <= revision) return false;

  revision = newRevision;
  const previous = state;
  state = restoreSave(raw);
  if (state.stage !== previous.stage || state.module !== previous.module) repairFeedback = '';
  if (state.tutorialDone) tutorialStep = -1;
  worldEnding = state.phase === 'done' ? outcome(state.choices) : null;
  if (previous.sound && !state.sound) silenceAudio();
  lastSaved = Date.now();
  if (nodes.modal.open && ($('modal-kicker').textContent.includes('观测决策') || $('modal-kicker').textContent.includes(' END /'))
    && (previous.stage !== state.stage || previous.phase !== state.phase)) nodes.modal.close();
  render();
  return true;
}
function persist() {
  lastSaved = Date.now();
  if (!storageAvailable) return true;
  if (syncSave()) return false;
  try {
    localStorage.setItem(saveKey, JSON.stringify({ ...state, revision: revision + 1 }));
    revision += 1;
  } catch {
    storageAvailable = false;
    notify('当前浏览器无法保存进度。');
  }
  return true;
}

function currentMachine() {
  const session = tutorialStep < 0 ? state : practice;
  const machine = machineSnapshot(session);
  if (tutorIdle()) machine.phase = 'tutorial';
  return { ...machine, flash: performance.now() < flashUntil };
}

function nextTutorial(step) {
  tutorialStep = step;
  repairFeedback = '';
  render();
  if (step === 3) $('dialogue-next').focus({ preventScroll: true });
}

function begin() {
  if (syncSave() || state.tutorialDone) return;
  tutorialStep = -1;
  camera = 'station';
  finishTutorial(state, Date.now());
  persist();
  render();
  showTuningTransition(state.stage);
  nodes.controls.focus({ preventScroll: true });
  notify('已进入第 01 关 · 山脊开机');
}

function renderTutorial() {
  nodes.caption.hidden = tutorialStep < 0;
  if (tutorialStep < 0) return;
  set($('dialogue-step'), `${digits(tutorialStep + 1)} / 04`);
  set($('dialogue-text'), tutorial[tutorialStep].text);
  set($('dialogue-next'), ['接受委托', '定位检修仓', '靠近调谐旋钮', '开始值班'][tutorialStep]);
}

function renderStage() {
  const stage = activeStage(state);
  const inTutorial = tutorialStep >= 0;
  nodes.game.dataset.tutorial = String(tutorialStep);
  nodes.objective.hidden = inTutorial;
  nodes.controls.hidden = tutorIdle();
  const skipLink = document.querySelector('.skip');
  skipLink.href = tutorIdle() ? '#dialogue-next' : '#console';
  set(skipLink, tutorIdle() ? '跳到当前对话' : '跳到操作台');
  $('auto-indicator').dataset.auto = String(state.auto);
  set($('auto-copy'), state.auto ? '扫频辅助 · 开' : '手动值班');
  set($('track-title'), inTutorial ? '任务简报' : state.phase === 'done' ? '观测结束' : `${digits(state.stage + 1)} / ${stages.length} 关`);
  dots.forEach((dot, index) => {
    const phase = !inTutorial && (state.phase === 'done' || index < state.stage) ? 'complete'
      : !inTutorial && index === state.stage ? 'current' : 'pending';
    dot.dataset.state = phase;
  });
  set($('archive-count'), state.archive.length);
  set($('objective-index'), `STAGE ${digits(state.stage + 1)}`);
  set($('objective-code'), stage.sector);
  set(nodes.task, stage.name);
  set($('stage-intro'), stage.intro);
  set($('stage-frequency'), stage.frequency);
  set($('stage-count'), `${digits(state.record)} / ${stage.records.length}`);
  const record = recordsById.get(state.archive.at(-1));
  $('last-record').hidden = !record;
  set($('last-title'), record?.title ?? '');
  renderInbox(inTutorial);
}

function renderInbox(inTutorial) {
  nodes.inbox.hidden = inTutorial;
  const ids = state.archive.slice(-3).reverse();
  const signature = ids.join(',');
  if (displayedSignals === signature && nodes.inboxList.childElementCount) return;
  displayedSignals = signature;
  const focused = document.activeElement?.dataset.signalId;
  const rows = ids.map(id => {
    const record = recordsById.get(id);
    const row = el('li');
    const entry = button('', () => showRecord(id), 'inbox-record');
    entry.dataset.signalId = id;
    entry.append(el('small', '', `${record.id} · ${labels[record.type]}`), el('b', '', record.title));
    row.append(entry);
    return row;
  });
  if (!rows.length) rows.push(el('li', 'inbox-empty', '等待第一条信号…'));
  nodes.inboxList.replaceChildren(...rows);
  if (focused) {
    const same = rows.flatMap(row => Array.from(row.children)).find(entry => entry.dataset.signalId === focused);
    (same ?? $('archive-open')).focus({ preventScroll: true });
  }
}

function tutorIdle() { return tutorialStep === 0 || tutorialStep === 3; }

function renderModules(stage, index) {
  const signature = `${stage.id}:${index}:${tutorialStep}`;
  if (signature === moduleSignature) return;
  moduleSignature = signature;
  const row = $('module-row');
  const focused = row.contains(document.activeElement);
  row.replaceChildren(...stage.bands.map((part, i) => {
    const item = button(i < index ? `✓ ${part}` : part, () => onAction(`repair${i}`), 'module');
    item.dataset.state = i < index ? 'complete' : i === index ? 'current' : 'waiting';
    item.disabled = i !== index;
    item.setAttribute('aria-label', i === index ? `检测${part}` : `${part}，${i < index ? '已完成' : '待处理'}`);
    return item;
  }));
  if (focused) row.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}

function renderRepair(m, stage) {
  renderModules(stage, m.currentRepair);
  const report = $('repair-report');
  const detail = repairExercise(m.stage, m.currentRepair);
  $('repair-button').hidden = m.inspecting;
  set($('control-copy'), m.inspecting ? `${stage.bands[m.currentRepair]} · 检测报告`
    : tutorialStep === 1 ? '打开供电闸，读取检测报告。' : stage.fault);
  report.hidden = !m.inspecting;
  if (!m.inspecting) return;
  const signature = `${m.stage}:${m.currentRepair}`;
  if (signature !== repairSignature) {
    repairSignature = signature;
    set($('diagnosis'), detail.report);
    $('repair-options').replaceChildren(...detail.options.map(([id, label]) =>
      button(label, () => chooseRepair(id), 'subtle')));
  }
  set($('repair-feedback'), repairFeedback);
}

function chooseRepair(option) {
  if (syncSave()) return;
  const session = tutorialStep === 1 ? practice : state;
  if (session.phase !== 'repair' || !session.inspecting) return;
  const index = session.module;
  if (!applyRepair(session, option)) {
    repairFeedback = repairExercise(session.stage, index).rejection;
    renderControls();
    return;
  }
  repairFeedback = '';
  flashUntil = performance.now() + 420;
  if (state.sound) playSignal('fault', 'relay');
  if (tutorialStep === 1) {
    nextTutorial(2);
  } else {
    const part = activeStage(session).bands[index];
    persist();
    renderControls();
    notify(`${part} · 校验通过`);
  }
  const next = session.phase === 'tune' ? nodes.dial : $('module-row').querySelector('button:not(:disabled)');
  next?.focus({ preventScroll: true });
}

const phaseNames = { repair: '设备检修', tune: '频率捕获', capture: '信号归档', story: '本关记录完成', done: '本轮值班完成' };
function renderControls() {
  const m = currentMachine();
  const stage = stages[m.stage];
  const hidden = tutorIdle();
  const expectChoice = !hidden && state.phase === 'story' && stage.decision;
  set($('phase-label'), phaseNames[m.phase] ?? '第七观测站');
  $('repair-controls').hidden = m.phase !== 'repair';
  if (m.phase !== 'repair') $('repair-report').hidden = true;
  $('tune-controls').hidden = m.phase !== 'tune';
  $('passive-controls').hidden = !['capture', 'story', 'done'].includes(m.phase);
  const jump = $('continue-button');
  jump.hidden = !(expectChoice || m.phase === 'done');
  set(jump, expectChoice ? '查看观测决定' : '查看本轮结局');
  $('work-progress').value = m.progress * 100;
  set($('phase-status'), hidden ? ''
    : m.phase === 'tune' ? `${m.captured.length} / ${m.carriers} 路`
      : expectChoice ? '等候你的决定'
        : `${Math.round(m.progress * 100)}%`);
  if (m.phase === 'repair') {
    renderRepair(m, stage);
  } else if (m.phase === 'tune') {
    set($('control-copy'), tutorialStep === 2 ? '拖动旋钮，让游标对上波形峰顶，再按捕获。'
      : m.carriers > 1 ? `需要分别捕获 ${m.carriers} 路窄带。宽峰是干扰。`
        : m.spectrum.some(peak => peak.kind === 'noise') ? '捕获窄峰，避开宽峰干扰。'
          : '拖动旋钮，让游标对上峰顶，再按捕获。');
    const dialValue = Math.round(m.tuning * 1000);
    if (Number(nodes.dial.value) !== dialValue) nodes.dial.value = dialValue;
    const status = { search: '搜索中', locked: '已锁定', noise: '宽峰干扰', recorded: '此路已捕获' }[m.status];
    set($('signal-label'), `${status} · 信号 ${Math.round(m.strength * 100)}%`);
    set($('dial-reading'), `${(Number(m.frequency) + (m.tuning - m.target) * .22).toFixed(3)} MHz`);
    $('capture-button').disabled = !m.locked;
  } else if (m.phase === 'capture') {
    set($('control-copy'), `正在解调信号 · 本关已入档 ${state.record} / ${stage.records.length}`);
  } else if (m.phase === 'story') {
    set($('control-copy'), expectChoice ? '这个决定会影响后续观测与结局。' : '接收机正在切换到下一频段。');
  } else if (m.phase === 'done') {
    set($('control-copy'), '信号仍在档案中。可回溯关键节点，继续观测其他结局。');
  }

  set($('player-label'), tutorialStep === 0 ? '等待委托' : tutorialStep >= 0 ? '新人训练'
    : m.phase === 'repair' ? '接收机检修中' : m.phase === 'tune' ? '测读载频'
      : m.phase === 'capture' ? '持续守听' : m.phase === 'story' ? '记录本轮值班' : '已交班');
  const percent = tutorialStep >= 0 ? 25 + tutorialStep * 16
    : m.phase === 'repair' ? m.progress * 72 + 16 : 100;
  $('health').style.width = `${percent}%`;
}
function updateMotionSetting() {
  document.documentElement.dataset.reduced = String(state.reduced || systemReduced.matches);
  if (!allowMotion()) stopTransition();
}

function render() {
  updateMotionSetting();
  renderTutorial();
  renderStage();
  renderControls();
}

function sceneMarker(project) {
  if (nodes.modal.open || tutorIdle() || !world) {
    nodes.mark.hidden = true;
    return;
  }
  const m = currentMachine();
  const action = m.phase === 'repair' && !m.inspecting ? `repair${m.currentRepair}`
    : m.phase === 'tune' ? m.locked ? 'capture' : 'tune' : null;
  const position = action ? project(action) : null;
  nodes.mark.hidden = !position;
  if (position) {
    const canvasRect = nodes.canvas.getBoundingClientRect();
    const gameRect = nodes.game.getBoundingClientRect();
    nodes.mark.style.left = `${position.x + canvasRect.left - gameRect.left}px`;
    nodes.mark.style.top = `${position.y + canvasRect.top - gameRect.top}px`;
    set($('marker-copy'), m.phase === 'repair' ? activeStage(state).bands[m.currentRepair] : m.locked ? '捕获' : '调谐');
  }
}

function onAction(action) {
  if (syncSave() || nodes.modal.open || tutorIdle()) return;
  const session = tutorialStep < 0 ? state : practice;
  if (action.startsWith('repair')) {
    step();
    if (inspectRepair(session, Number(action.slice(-1)))) {
      if (session === state) persist();
      renderControls();
      $('repair-options').querySelector('button')?.focus({ preventScroll: true });
    }
  } else if (action === 'tune') {
    tune(session.tuning + (session.tuning >= .98 ? -.024 : .024));
  } else if (action === 'capture' && captureSignal(session)) {
    flashUntil = performance.now() + 480;
    if (session === practice) {
      if (state.sound) playSignal('observation', 'training');
      nextTutorial(3);
      return;
    }
    if (state.sound) playSignal('observation', 'lock');
    // Start the archive clock at the press, even after a stalled display.
    state.lastAt = Date.now();
    persist();
    render();
    const count = machineSnapshot(state).carriers;
    if (count > 1) notify(`载频已捕获 ${state.captured.length} / ${count}`);
    (state.phase === 'tune' ? nodes.dial : nodes.controls).focus({ preventScroll: true });
  }
}

function tune(value) {
  if (syncSave() || nodes.modal.open) return;
  const session = tutorialStep < 0 ? state : practice;
  if (!setTuning(session, value)) return;
  if (session === state) persist();
  renderControls();
}

function show(kicker, title, bodyContent, focusSelector = 'h2') {
  const fragment = $('modal-template').content.cloneNode(true);
  fragment.querySelector('#modal-kicker').textContent = kicker;
  fragment.querySelector('h2').textContent = title;
  bodyContent(fragment.querySelector('#modal-body'));
  nodes.modal.dataset.kind = kicker.includes(' END /') ? 'ending' : kicker.includes('观测决策') ? 'decision' : 'window';
  if (!nodes.modal.open) lastFocus = document.activeElement;
  $('modal-content').replaceChildren(fragment);
  if (!nodes.modal.open) nodes.modal.showModal();
  nodes.modal.scrollTop = 0;
  nodes.modal.querySelector(focusSelector)?.focus({ preventScroll: true });
}

function modalActions(body, ...buttons) {
  const actions = el('div', 'modal-actions');
  actions.append(...buttons);
  body.append(actions);
  return actions;
}
nodes.modal.addEventListener('close', () => {
  if (lastFocus?.isConnected && !lastFocus.closest('[hidden]') && !lastFocus.disabled) lastFocus.focus({ preventScroll: true });
  else if (!nodes.controls.hidden) nodes.controls.focus({ preventScroll: true });
});

function showChoice() {
  const { decision, name } = activeStage(state);
  if (!decision || state.phase !== 'story') return;
  show(`STAGE ${digits(state.stage + 1)} / 观测决策`, decision.title, body => {
    paragraphs(body, decision.text);
    const list = el('div', 'option-list');
    for (const option of decision.options) {
      const item = button('', () => {
        if (syncSave()) return;
        const signals = submitChoice(state, option.id);
        if (!signals.length) return;
        nodes.modal.close();
        handle(signals);
      }, 'option');
      item.append(el('strong', '', option.label), el('span', '', option.detail));
      list.append(item);
    }
    body.append(list, el('p', 'choice-reminder', `${name} · 本轮只记录一个决定。通关后可回到此处重选。`));
  });
}

function showEnding(key = outcome(state.choices)) {
  if (!state.discovered.includes(key)) return;
  const ending = endings[key];
  const names = { normal: 'NORMAL END', bad: 'BAD END', true: 'TRUE END', quiet: 'QUIET END' };
  show(`${names[key]} / ${ending.label}`, ending.title, body => {
    paragraphs(body, ending.text, ending.epilogue);
    modalActions(body, button('查看所有结局', showRoutes, 'primary'), button('回到接收站', () => nodes.modal.close()));
  });
}

function showRoutes() {
  show('ARCHIVE / ROUTES', '观测结局', body => {
    paragraphs(body, `已找到 ${state.discovered.length} / ${routes.length} 个结局。回溯只重走选中的节点和后续关卡，之前入档的日志都会保留。`);
    const cards = el('div', 'archive-list');
    for (const id of routes) {
      const ending = endings[id];
      const known = state.discovered.includes(id);
      const card = known ? button('', () => showEnding(id), 'outcome-card') : el('div', 'outcome-card');
      card.append(el('b', '', known ? ending.title : `${ending.label} · 未解锁`), el('small', '', known ? ending.label : ending.requirement));
      cards.append(card);
    }
    body.append(cards);
    const choices = Object.keys(state.checkpoints).map(Number);
    if (state.discovered.length) {
      const list = modalActions(body, ...choices.map(index => button(`回到第 ${index + 1} 关决定`, () => {
        if (!rewind(state, index, Date.now())) return;
        worldEnding = null;
        persist();
        render();
        showChoice();
      })));
      list.append(button('从第 1 关重新值班', () => {
        restart(state, Date.now());
        worldEnding = null;
        persist();
        render();
        nodes.modal.close();
      }));
    }
    modalActions(body, button('返回信号档案', () => showArchive(archiveStage)));
  });
}

function showRecord(id, fromArchive = false) {
  const record = recordsById.get(id);
  if (!record || !state.archive.includes(id)) return;
  const chapter = stages[record.stage];
  show(`${record.id} / ${chapter.name} · ${labels[record.type]}`, record.title, body => {
    const picture = el('img', 'record-art');
    picture.src = `${import.meta.env.BASE_URL}assets/${art[record.stage]}.webp`;
    picture.alt = '';
    body.append(picture, el('p', 'record-source', `${record.source} · ${chapter.frequency} MHz`));
    paragraphs(body, record.text);
    const listen = button('试听电波', async () => {
      if (await enableAudio()) playSignal(record.type, id);
      else notify('当前浏览器无法播放音效。');
    }, 'primary');
    modalActions(body, listen, button(fromArchive ? '返回档案' : '返回接收台', () => {
      if (fromArchive) showArchive(archiveStage, `[data-record="${id}"]`);
      else nodes.modal.close();
    }));
  });
}

function showArchive(index = state.stage, focusSelector = 'h2') {
  archiveStage = index;
  const stage = stages[index];
  show('ARCHIVE / SIGNALS', '信号档案', body => {
    paragraphs(body, `已收集 ${state.archive.length} / ${totalRecords} 条日志 · ${state.discovered.length} / ${routes.length} 个结局`);
    const tabs = el('div', 'archive-tabs');
    for (const [i, item] of stages.entries()) {
      const tab = button(digits(i + 1), () => showArchive(i, '[aria-pressed="true"]'));
      tab.setAttribute('aria-label', `第 ${i + 1} 关，${item.name}`);
      tab.setAttribute('aria-pressed', String(i === index));
      tabs.append(tab);
    }
    body.append(tabs);
    const counts = stage.records.filter(item => state.archive.includes(item.id)).length;
    body.append(el('h3', 'archive-header', `${stage.name} · ${counts} / ${stage.records.length}`));
    const list = el('div', 'archive-list');
    for (const log of stage.records) {
      const known = state.archive.includes(log.id);
      const row = known ? button('', () => showRecord(log.id, true), 'archive-entry') : el('div', 'archive-entry missing');
      if (known) row.dataset.record = log.id;
      row.append(el('small', '', log.id), el('b', '', known ? log.title : '等待接收'));
      list.append(row);
    }
    body.append(list);
    modalActions(body, button('查看所有结局', showRoutes));
  }, focusSelector);
}

function showSettings(focusSelector = 'h2') {
  show('RX–07 / SETTINGS', '值班设置', body => {
    paragraphs(body, '进度保存在当前浏览器。离站期间继续归档已捕获的信号。检修、捕获和剧情决定会等你回来。');
    body.append(el('p', 'note', '羽啾 chu2u 非官方同人游戏 · 免费游玩'));
    const list = el('div', 'setting-list');
    const definitions = [
      ['auto', '扫频辅助', '帮助游标靠近下一路载频。每路仍需要你确认捕获。'],
      ['sound', '电波音效', '新信号与设备提示使用浏览器合成音。'],
      ['reduced', '减少镜头动效', '关闭鼠标视差，减少镜头及环境动画。'],
    ];
    for (const [key, title, help] of definitions) {
      const item = button('', async () => {
        step();
        state[key] = !state[key];
        if (key === 'sound') {
          if (state.sound) {
            if (await enableAudio()) playSignal('observation', 'test');
            else { state.sound = false; notify('当前浏览器无法开启音效。'); }
          } else silenceAudio();
        }
        persist();
        render();
        showSettings(`[data-setting="${key}"]`);
      }, 'setting');
      item.dataset.setting = key;
      item.setAttribute('aria-pressed', String(state[key]));
      item.append(el('strong', '', `${title} · ${state[key] ? '开' : '关'}`), el('span', '', help));
      list.append(item);
    }
    body.append(list);
    modalActions(body, button('重读折影教程', () => {
      if (!state.tutorialDone) {
        tutorialStep = 0;
        practice = { ...newGame(), tuning: .12 };
        repairFeedback = '';
        render();
        nodes.modal.close();
      } else {
        show('FIELD GUIDE / TRAINING', '折影的值班笔记', review => {
          paragraphs(review, ...tutorial.map(item => item.text));
          modalActions(review, button('返回设置', () => showSettings()));
        });
      }
    }));
  }, focusSelector);
}

function handle(events, offline = false) {
  if (!events.length) return;
  if (!persist()) return;
  const important = events.findLast(event => ['choice', 'ending'].includes(event.kind));
  const stage = events.findLast(event => event.kind === 'stage');
  const last = events.findLast(event => event.kind === 'record');
  if (last) {
    if (!document.hidden && !offline && state.sound) playSignal(last.record.type, last.record.id);
    flashUntil = performance.now() + 290;
  }
  if (important?.kind === 'ending') worldEnding = important.ending;
  render();
  if (document.hidden) return;
  if (important?.kind === 'choice' && !nodes.modal.open) showChoice();
  else if (important?.kind === 'ending' && !nodes.modal.open) showEnding(important.ending);
  else if (stage && !offline && !nodes.modal.open) showTuningTransition(stage.stage);
  if (offline && last) notify(`离站期间收到 ${events.filter(event => event.kind === 'record').length} 条信号`);
  else if (stage) notify(`第 ${digits(stage.stage + 1)} 关 · ${stages[stage.stage].name}`);
  else if (last) notify(`新信号 · ${last.record.title}`);
}

function step(offline = false) {
  if (tutorialStep >= 0) return;
  handle(advance(state, Date.now()), offline);
  renderControls();
  if (Date.now() - lastSaved > 4500 && state.phase !== 'done' && !(state.phase === 'story' && activeStage(state).decision)) persist();
}

$('dialogue-next').addEventListener('click', () => {
  if (tutorialStep === 0) nextTutorial(1);
  else if (tutorialStep === 1) changeCamera();
  else if (tutorialStep === 2) changeCamera();
  else if (tutorialStep === 3) begin();
});
$('skip-intro').addEventListener('click', begin);
$('repair-button').addEventListener('click', () => onAction(`repair${tutorialStep === 1 ? 0 : state.module}`));
$('capture-button').addEventListener('click', () => onAction('capture'));
nodes.dial.addEventListener('input', event => tune(Number(event.target.value) / 1000));
$('continue-button').addEventListener('click', () => state.phase === 'done' ? showEnding() : showChoice());
$('archive-open').addEventListener('click', () => showArchive());
$('last-record').addEventListener('click', () => showRecord(state.archive.at(-1)));
$('settings-open').addEventListener('click', () => showSettings());
$('view-button').addEventListener('click', changeCamera);
function changeCamera() {
  camera = camera === 'station' ? 'detail' : 'station';
  $('view-button').setAttribute('aria-pressed', String(camera === 'detail'));
}
document.addEventListener('click', () => {
  if (state.sound) void enableAudio();
}, { once: true, capture: true });
window.addEventListener('storage', event => {
  if (event.key === saveKey) syncSave(event.newValue);
});
window.addEventListener('pagehide', () => {
  if (!state.tutorialDone || document.hidden || syncSave()) return;
  advance(state, Date.now());
  persist();
});
document.addEventListener('visibilitychange', () => {
  syncSave();
  if (document.hidden) {
    stopTransition();
    if (state.tutorialDone) persist();
    return;
  }
  step(true);
  if (state.tutorialDone && !nodes.modal.open) {
    if (state.phase === 'story' && activeStage(state).decision) showChoice();
    else if (state.phase === 'done' && !worldEnding) showEnding();
  }
});
systemReduced.addEventListener('change', updateMotionSetting);
nodes.canvas.addEventListener('keydown', event => {
  if (event.key === 'Tab') return;
  if (event.key.toLowerCase() === 'e') onAction(currentMachine().phase === 'tune' ? 'capture' : `repair${currentMachine().currentRepair}`);
});

render();
if (allowMotion()) motionTimer = setTimeout(finishBoot, 2200);
try {
  world = createWorld({
    canvas: nodes.canvas,
    getFrame: () => ({ machine: currentMachine(), tutorial: tutorialStep, camera, ending: worldEnding, reduced: state.reduced || systemReduced.matches }),
    onAction,
    onTurn: delta => tune((tutorialStep < 0 ? state.tuning : practice.tuning) + delta),
    onProjected: sceneMarker,
    onReady: finishBoot,
    onError: recovered => { $('webgl-note').hidden = Boolean(recovered); },
  });
} catch (error) {
  $('webgl-note').hidden = false;
  console.error('WebGL 初始化失败', error);
  finishBoot();
}
step(true);
if (state.phase === 'story' && activeStage(state).decision && !nodes.modal.open) showChoice();
if (!storageAvailable) notify('当前浏览器无法保存进度。');
setInterval(() => { if (!document.hidden) step(); }, 160);
