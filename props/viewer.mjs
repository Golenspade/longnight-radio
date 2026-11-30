import { props, catalogEntries, propFromId } from '../src/prop-catalog.mjs';

const byId = id => document.getElementById(id);
const canvas = document.querySelector('canvas');
const illustration = byId('illustration');
const status = byId('status');
const modelButton = byId('show-model');
const iconButton = byId('show-icon');
const forms = byId('forms');
const download = byId('download');
const assetRoot = new URL('../assets/props/', document.baseURI);
const assetUrl = (id, kind) => new URL(kind === 'model' ? 'models/' + id + '.glb' : 'icons/' + id + '.webp', assetRoot).href;
let mode = 'model', id, generation = 0, stage, initializing;
const embedded = new URLSearchParams(location.search).get('embedded') === '1';
document.body.classList.toggle('embedded', embedded);

function select(id) {
  if (embedded) {
    history.replaceState(null, '', '#' + id);
    displaySelection();
  } else if (location.hash.slice(1) !== id) location.hash = id;
}
function message(copy) {
  status.hidden = !copy;
  status.textContent = copy;
}
function updateControls() {
  const isModel = mode === 'model';
  modelButton.setAttribute('aria-pressed', String(isModel));
  iconButton.setAttribute('aria-pressed', String(!isModel));
  byId('turn').disabled = byId('reset').disabled = !isModel || canvas.hidden;
  download.href = assetUrl(id, mode);
  download.download = id + (isModel ? '.glb' : '.webp');
  download.textContent = isModel ? '下载模型 · GLB' : '下载图标 · WebP';
}
function showIcon(notice = '') {
  mode = 'icon';
  generation++;
  stage?.cancel();
  delete canvas.dataset.prop;
  canvas.hidden = true;
  illustration.hidden = false;
  message(notice);
  updateControls();
}
async function showModel() {
  mode = 'model';
  const ticket = ++generation;
  delete canvas.dataset.prop;
  canvas.hidden = true;
  illustration.hidden = false;
  message('正在载入模型…');
  updateControls();
  try {
    initializing ??= import('./stage.mjs').then(({ createStage }) => (stage = createStage(canvas)));
    const viewer = await initializing;
    if (ticket !== generation) return;
    await viewer.show(id, assetUrl(id, 'model'));
    if (ticket !== generation) return;
    canvas.hidden = false;
    illustration.hidden = true;
    canvas.dataset.prop = id;
    viewer.draw();
    message('');
    updateControls();
  } catch (error) {
    if (ticket !== generation) return;
    if (!stage) modelButton.disabled = true;
    showIcon(stage ? '模型载入失败，已显示图标。' : '当前浏览器显示 2D 图标。');
    console.warn('Prop preview is using its illustration.', error);
  }
}
for (const prop of catalogEntries) {
  const button = document.createElement('button');
  button.className = 'entry';
  button.type = 'button';
  button.dataset.item = prop.id;
  button.setAttribute('aria-pressed', 'false');
  const img = new Image();
  img.src = assetUrl(prop.id, 'icon');
  img.alt = '';
  img.decoding = 'async';
  const name = document.createElement('span');
  name.textContent = prop.name;
  button.append(img, name);
  button.addEventListener('click', () => select(prop.id));
  byId('items').append(button);
}

function displaySelection() {
  const hash = location.hash.slice(1);
  const owner = propFromId(hash);
  const prop = owner ?? props[0];
  const nextId = owner ? hash : prop.id;
  if (id === nextId) return;
  id = nextId;
  const form = prop.forms?.find(form => form.id === id);
  const entry = form?.listed ? form : prop;
  byId('name').textContent = entry.name;
  byId('detail').textContent = entry.detail;
  illustration.alt = (form && !form.listed ? prop.name + ' · ' + form.name : entry.name) + '的绘制图标';
  illustration.src = assetUrl(id, 'icon');
  const list = byId('items');
  for (const button of list.children) button.setAttribute('aria-pressed', String(button.dataset.item === entry.id));
  const active = list.querySelector('[aria-pressed="true"]');
  if (active && list.scrollWidth > list.clientWidth) {
    const item = active.getBoundingClientRect(), bounds = list.getBoundingClientRect();
    if (item.left < bounds.left) list.scrollLeft += item.left - bounds.left;
    else if (item.right > bounds.right) list.scrollLeft += item.right - bounds.right;
  }
  const refocus = forms.contains(document.activeElement);
  forms.hidden = !prop.forms;
  if (prop.forms) forms.setAttribute('aria-label', prop.name + '的剧情形态');
  forms.replaceChildren(...(prop.forms ?? []).map(form => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = form.name;
    button.setAttribute('aria-pressed', String(form.id === id));
    button.addEventListener('click', () => select(form.id));
    return button;
  }));
  if (refocus) forms.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
  if (mode === 'model') void showModel();
  else showIcon();
}

canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  modelButton.disabled = true;
  showIcon('三维画面已中断，已显示图标。');
});
canvas.addEventListener('webglcontextrestored', () => {
  modelButton.disabled = false;
  message('');
});
modelButton.addEventListener('click', () => { if (mode !== 'model') void showModel(); });
iconButton.addEventListener('click', () => showIcon());
byId('turn').addEventListener('click', () => stage?.flip());
byId('reset').addEventListener('click', () => stage?.reset());
window.addEventListener('hashchange', displaySelection);
window.addEventListener('pagehide', event => {
  if (!event.persisted) { generation++; stage?.dispose(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) stage?.draw(); });
displaySelection();
