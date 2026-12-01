import './bay-controls.css';
import { bays } from './bay-cats.mjs';

const $ = id => document.getElementById(id);
import { corners, wireColors } from './repair-layout.mjs';
let boardObserver;

function el(tag, name, copy) {
  const elem = document.createElement(tag);
  if (name) elem.className = name;
  if (copy != null) elem.textContent = copy;
  return elem;
}
function action(label, callback, disabled = false, css = 'subtle') {
  const button = el('button', css, label);
  button.type = 'button';
  button.disabled = disabled;
  button.addEventListener('click', callback);
  return button;
}

function bayTab(part, i, current, onOpen) {
  const { code, tint } = bays[i];
  const status = i === current ? 'current' : i < current ? 'complete' : 'waiting';
  const tab = action('', () => onOpen(i), i !== current, 'module bay-tab');
  tab.dataset.state = status;
  tab.style.setProperty('--unit-tint', tint);
  tab.setAttribute('aria-label', part.name);
  tab.setAttribute('aria-description', code + ' · ' + ({ current: '可检修', complete: '已修复', waiting: '待检修' }[status]));
  const image = el('img', 'bay-model');
  image.src = `${import.meta.env.BASE_URL}assets/bays/${code.toLowerCase()}.webp`;
  image.alt = '';
  const text = el('span', 'bay-label');
  text.append(el('small', '', code), el('b', '', part.name));
  const light = el('i', 'bay-led', status === 'complete' ? '✓' : '');
  light.setAttribute('aria-hidden', 'true');
  tab.append(image, text, light);
  return tab;
}

function terminal(label, callback, disabled, type, color) {
  const elem = action(label, callback, disabled, 'subtle patch-terminal');
  elem.dataset.terminal = type;
  elem.style.setProperty('--lead-color', color);
  const jack = el('i', 'patch-jack');
  jack.setAttribute('aria-hidden', 'true');
  elem.append(jack);
  return elem;
}

function paintCords(canvas, connections) {
  const bounds = canvas.getBoundingClientRect();
  if (bounds.width < 1 || bounds.height < 1) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(bounds.width * ratio);
  canvas.height = Math.round(bounds.height * ratio);
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  const point = element => {
    const box = element.querySelector('.patch-jack').getBoundingClientRect();
    return [box.x - bounds.x + box.width / 2, box.y - bounds.y + box.height / 2];
  };
  ctx.lineCap = 'round';
  for (const pair of connections) {
    const [x, y] = point(pair.from);
    const [x2, y2] = point(pair.to);
    const bend = (x2 - x) * .64;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + bend, y + 3, x2 - bend, y2 + 3, x2, y2);
    ctx.lineWidth = 5; ctx.strokeStyle = '#28383a'; ctx.stroke();
    ctx.lineWidth = 2.7; ctx.strokeStyle = pair.color; ctx.stroke();
    for (const [tx, ty] of [[x, y], [x2, y2]]) {
      ctx.beginPath(); ctx.arc(tx, ty, 3.4, 0, Math.PI * 2); ctx.fillStyle = pair.color; ctx.fill();
    }
  }
}

function patchBoard(options, connections, state, part, selected, onLead, onRepair) {
  const wires = part.steps.map((connection, i) => {
    const [lead, port] = connection.split(' → ');
    return { lead, port, attached: state.connected.includes(connection), color: wireColors[i] };
  });
  connections.replaceChildren(...wires.map(({ lead, port, attached }) =>
    el('span', '', attached ? `✓ ${lead} → ${port}` : `${lead} → …`)));
  const left = el('div', 'connector-row');
  const right = el('div', 'connector-row');
  const terminals = new Map();
  for (const wire of wires) {
    const button = terminal(wire.lead, () => onLead(wire.lead), wire.attached, 'lead', wire.color);
    button.setAttribute('aria-pressed', String(wire.lead === selected));
    button.dataset.attached = String(wire.attached);
    left.append(button); terminals.set(wire.lead, button);
  }
  for (const port of [...wires.map(w => w.port).reverse(), 'TEST']) {
    const installed = wires.find(w => w.port === port && w.attached);
    const button = terminal(port, () => onRepair(`${selected} → ${port}`),
      !selected || Boolean(installed), 'port', installed?.color ?? '#a1b6b3');
    button.dataset.attached = String(Boolean(installed));
    right.append(button); terminals.set(port, button);
  }
  const canvas = el('canvas', 'patch-cords');
  canvas.setAttribute('aria-hidden', 'true');
  options.replaceChildren(left, right, canvas);
  const pairs = wires.filter(w => w.attached).map(w => ({
    from: terminals.get(w.lead), to: terminals.get(w.port), color: w.color,
  }));
  const draw = () => paintCords(canvas, pairs);
  boardObserver = new ResizeObserver(draw);
  boardObserver.observe(options);
  draw();
}

function fieldGuide(state, part, selected) {
  const figure = el('div', 'bay-field-guide');
  const diagram = el('canvas', 'bay-sketch');
  diagram.width = 270; diagram.height = 148;
  diagram.setAttribute('aria-hidden', 'true');
  const c = diagram.getContext('2d');
  c.lineCap = c.lineJoin = 'round';
  c.lineWidth = 4; c.strokeStyle = '#28443c'; c.fillStyle = '#d7e3bc';
  c.fillRect(0, 0, 270, 148);
  function line(points, color = '#28443c', width = 4) {
    c.strokeStyle = color; c.lineWidth = width; c.beginPath();
    points.forEach(([x,y], i) => i ? c.lineTo(x,y) : c.moveTo(x,y)); c.stroke();
  }
  function circle(x, y, radius, fill) {
    c.fillStyle = fill; c.beginPath(); c.arc(x, y, radius, 0, Math.PI * 2); c.fill();
  }
  let hint;
  if (!state.openBay) {
    c.fillStyle = '#829b80'; c.fillRect(20, 21, 144, 88);
    c.fillStyle = '#243f37'; c.fillRect(34, 40, 112, 52);
    c.fillStyle = '#adcaa1'; c.beginPath(); c.moveTo(47, 63); c.lineTo(123,63);
    c.lineTo(176,98); c.lineTo(100,98); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#476656'; c.fillRect(98,98,81,26);
    line([[180,70],[221,95],[204,95]], '#b0693e', 7);
    line([[221,95],[215,79]], '#b0693e', 7);
    hint = '点亮灯的 ' + bays[state.module].code + ' 把手，把整块组件抽到面前。';
  } else if (part.completionAction && state.repairStep === part.steps.length) {
    c.fillStyle = '#6d8e78'; c.fillRect(85, 20, 96, 107);
    line([[132,101],[132,47]], '#ffcc76', 10);
    line([[115,65],[132,47],[149,65]], '#ffcc76', 7);
    hint = '两路导线已接通，点面板上的合闸开关送电。';
  } else if (part.kind === 'screw') {
    c.fillStyle = '#6d8e78'; c.fillRect(29, 17, 209, 114);
    for (const [i, [x,y]] of [[59,42],[209,42],[59,105],[209,105]].entries()) {
      const current = i === (state.repairStep ? 3 : 0);
      circle(x, y, current ? 19 : 14, current ? '#ffcc76' : '#d9e3bf');
      line([[x-7,y],[x+7,y]], '#324a43', 4); line([[x,y-7],[x,y+7]], '#324a43', 4);
    }
    line([[84,49],[178,94],[165,94]], '#eaf0c8', 4);
    line([[178,94],[173,82]], '#eaf0c8', 4);
    hint = state.repairStep ? '现在点右下角螺丝，压紧对角。' : '点左上角十字螺丝，再点右下角。';
  } else if (part.kind === 'choice') {
    // The Array is calibrated with a three-position selector.
    circle(135, 91, 34, '#6d8e78');
    for (const angle of [-.76, 0, .76]) {
      const x = 135 + Math.sin(angle) * 61;
      const y = 91 - Math.cos(angle) * 61;
      circle(x, y, 7, angle === 0 ? '#ffcc76' : '#829b80');
    }
    line([[135,91],[135,51]], '#28443c', 6);
    hint = '查看校准旋钮上的三个方向，选择「' + part.steps[0] + '」。';
  } else {
    const pairs = part.steps.map(step => step.split(' → '));
    const next = pairs.find((_,i) => !state.connected.includes(part.steps[i])) ?? pairs[0];
    const active = selected ? pairs.find(pair => pair[0] === selected) : next;
    for (const [i,pair] of pairs.entries()) {
      const from = 44 + i * 58, to = 44 + (pairs.length - i - 1) * 58;
      line([[47,from],[83,from],[162,to],[212,to]], pair === active ? '#b47b3c' : '#91a789', pair === active ? 7 : 3);
      circle(46,from,13,'#415e50'); circle(213,to,13,'#415e50');
      circle(46,from,6,'#f2e4b1'); circle(213,to,6,'#f2e4b1');
    }
    hint = selected ? `再点 ${active[1]} 插口，接好${active[0]}线。` : `先点「${active[0]}」导线，再点 ${active[1]} 插口。`;
  }
  const copy = el('div', 'bay-field-copy');
  copy.append(el('small', '', '前辈的检修手记'), el('b', '', hint));
  figure.append(diagram, copy);
  return figure;
}

export function renderBayControls({ state, chapter, part, selected, feedback, response, onOpen, onLead, onRepair,
  physical, webglReady, onSwitchInput }) {
  boardObserver?.disconnect();
  const controls = $('repair-controls');
  const report = $('repair-report');
  let toggle = $('bay-input-toggle');
  if (!toggle) {
    toggle = action('', onSwitchInput, false, 'bay-input-toggle');
    toggle.id = 'bay-input-toggle';
    $('view-button').before(toggle);
  }
  controls.dataset.physical = String(physical);
  toggle.textContent = physical ? '键盘操作' : '模型操作';
  toggle.hidden = !webglReady;
  const row = $('module-row');
  row.hidden = physical;
  if (!physical) row.replaceChildren(...chapter.repairs.map((entry, i) => bayTab(entry, i, state.module, onOpen)));
  controls.dataset.inspecting = String(state.openBay);
  $('repair-button').hidden = physical || state.openBay;
  report.hidden = !state.openBay;
  controls.querySelector('.bay-field-guide')?.remove();
  if (state.stage === 0 && physical && part) controls.prepend(fieldGuide(state, part, selected));
  $('repair-options').hidden = physical;
  if (!state.openBay || !part) return;
  const options = $('repair-options');
  const connections = $('repair-connections');
  report.dataset.response = response;
  report.style.setProperty('--unit-tint', bays[state.module].tint);
  $('diagnosis').textContent = part.prompt;
  $('repair-feedback').textContent = feedback;
  options.dataset.kind = part.kind;
  connections.hidden = part.kind === 'choice';
  if (physical) {
    connections.hidden = true;
    return;
  }
  if (part.kind === 'wire') {
    patchBoard(options, connections, state, part, selected, onLead, onRepair);
  } else if (part.kind === 'screw') {
    connections.replaceChildren(el('span', '', `已拧紧 ${state.repairStep} / ${part.steps.length}`));
    options.replaceChildren(...corners.map(position => {
      const tight = part.steps.slice(0, state.repairStep).includes(position);
      const button = action(position, () => onRepair(position), tight, 'subtle plate-fastener');
      const head = el('i', 'bolt-head');
      head.setAttribute('aria-hidden', 'true');
      button.prepend(head);
      return button;
    }));
  } else {
    const offset = state.stage + state.module + 1;
    options.replaceChildren(...part.steps.map((_, i) => {
      const label = part.steps[(i + offset) % part.steps.length];
      return action(label, () => onRepair(label), false, 'subtle bay-selector');
    }));
  }
}
