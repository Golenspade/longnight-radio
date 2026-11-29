import './bay-controls.css';
import { bays } from './bay-cats.mjs';

const $ = id => document.getElementById(id);
const corners = ['左上', '右上', '左下', '右下'];
const wireColors = ['#d89d58', '#83b5d2', '#b3cd86'];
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

export function renderBayControls({ state, chapter, part, selected, feedback, response, onOpen, onLead, onRepair }) {
  boardObserver?.disconnect();
  const controls = $('repair-controls');
  const report = $('repair-report');
  $('module-row').replaceChildren(...chapter.repairs.map((entry, i) => bayTab(entry, i, state.module, onOpen)));
  controls.dataset.inspecting = String(state.openBay);
  $('repair-button').hidden = state.openBay;
  report.hidden = !state.openBay;
  if (!state.openBay || !part) return;
  const options = $('repair-options');
  const connections = $('repair-connections');
  report.dataset.response = response;
  report.style.setProperty('--unit-tint', bays[state.module].tint);
  $('diagnosis').textContent = part.prompt;
  $('repair-feedback').textContent = feedback;
  options.dataset.kind = part.kind;
  connections.hidden = part.kind === 'choice';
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
