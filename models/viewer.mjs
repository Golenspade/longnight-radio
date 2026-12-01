import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { loadCastModel } from '../src/cast-assets.mjs';
import { bindCharacterFace } from '../src/character-face.mjs';
import { expressionLabels } from '../src/expressions.mjs';

const canvas = document.querySelector('canvas');
const portrait = document.querySelector('section img');
const status = document.querySelector('output');
const picker = document.querySelector('#expression');
const closeup = document.querySelector('#closeup');
const reset = document.querySelector('#reset');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const assetRoot = new URL('../assets/cast/', document.baseURI);
const portraitRoot = new URL('../assets/campaign/portraits/', document.baseURI);
const cast = new Map();
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8998a4);
scene.add(new THREE.HemisphereLight(0xf5f4ff, 0xabaaa3, 1.75));
for (const [color, power, location] of [
  [0xfff0df, 2, [-3, 6, 5]],
  [0xd7edff, 1.1, [4, 4, -4]],
  [0xcad8ff, .5, [3, 2, 5]],
]) {
  const light = new THREE.DirectionalLight(color, power);
  light.position.set(...location);
  scene.add(light);
}
const camera = new THREE.PerspectiveCamera(33, 1, .015, 100);
const bounds = new THREE.Box3();
const center = new THREE.Vector3();
const size = new THREE.Vector3();
const modelMode = document.querySelector('#model-mode');
const portraitMode = document.querySelector('#portrait-mode');
let renderer, orbit, member, selected, focused = false;
const query = new URLSearchParams(location.search);
const speech = document.querySelector('#speech');
let showingPortrait = false, speaking = false;
focused = query.get('view') === 'face';
closeup.setAttribute('aria-pressed', String(focused));

function draw() {
  if (!renderer || !member || showingPortrait || document.hidden) return;
  member.face(picker.value, reduced.matches ? 0 : performance.now() * .001, speaking);
  renderer.render(scene, camera);
}

function frame() {
  if (!member || !renderer) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / rect.height;
  camera.updateProjectionMatrix();
  bounds.setFromObject(member.model);
  bounds.getSize(size);
  bounds.getCenter(center);
  const headSpan = selected === 'chief' ? size.y * .23
    : selected === 'mentor' ? size.y * .37 : Math.min(size.y * .76, size.x);
  const span = focused ? headSpan : size.y;
  const width = focused ? span : Math.max(size.x, size.z);
  const distance = Math.max(span, width / camera.aspect) * .53 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + size.z * (focused ? .30 : .57);
  if (focused) {
    member.model.getObjectByName('Head')?.getWorldPosition(center);
    if (selected === 'chief') center.y += size.y * .073;
  }
  orbit.minDistance = Math.max(.12, distance * .18);
  orbit.maxDistance = distance * 3.5;
  orbit.target.copy(center);
  camera.position.copy(center).add(new THREE.Vector3(distance * .07, distance * .023, distance));
  orbit.update();
  draw();
}

function displayMode(portraitOnly) {
  showingPortrait = portraitOnly;
  portraitMode.setAttribute('aria-pressed', String(portraitOnly));
  modelMode.setAttribute('aria-pressed', String(!portraitOnly));
  reset.disabled = closeup.disabled = portraitOnly;
  speech.disabled = portraitOnly || reduced.matches;
  speech.hidden = selected !== 'chief';
  document.querySelector('.hint').textContent = portraitOnly ? '角色立绘' : '拖动旋转 · 滚轮或双指缩放';
}

function usePortrait() {
  displayMode(true);
  portrait.src = new URL(selected + '-' + picker.value + '.webp', portraitRoot).href;
  portrait.hidden = false;
  canvas.hidden = true;
  status.hidden = true;
}

function startViewer() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  } catch {
    modelMode.disabled = true;
    return;
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  orbit.addEventListener('change', () => draw());
  new ResizeObserver(frame).observe(canvas.parentElement);
  const motion = () => {
    speech.disabled = showingPortrait || reduced.matches;
    renderer.setAnimationLoop(reduced.matches ? null : draw);
    draw();
  };
  reduced.addEventListener('change', motion);
  motion();
}

async function choose(role, pose) {
  speaking = false;
  speech.setAttribute('aria-pressed', 'false');
  selected = role;
  for (const button of document.querySelectorAll('button[data-role]')) {
    button.setAttribute('aria-pressed', String(button.dataset.role === role));
  }
  picker.replaceChildren(...Object.entries(expressionLabels[role]).map(([id, label]) => new Option(label + ' · ' + id, id)));
  picker.value = Object.hasOwn(expressionLabels[role], pose) ? pose : Object.keys(expressionLabels[role])[0];
  canvas.dataset.role = '';
  if (member) scene.remove(member.model);
  member = null;
  if (!renderer || showingPortrait) return usePortrait();
  await showModel();
}

async function showModel() {
  const role = selected;
  displayMode(false);
  status.hidden = false;
  portrait.hidden = true;
  if (!cast.has(role)) {
    cast.set(role, loadCastModel(role, assetRoot).then(model => ({ model, face: bindCharacterFace(model, role) })));
  }
  try {
    const loaded = await cast.get(role);
    if (selected !== role || showingPortrait) return;
    member = loaded;
    if (!member.model.parent) scene.add(member.model);
    canvas.hidden = false;
    status.hidden = true;
    frame();
    canvas.dataset.role = role;
  } catch (error) {
    cast.delete(role);
    if (selected === role) usePortrait();
    console.warn('Unable to load character model', role, error);
  }
}
picker.addEventListener('change', () => showingPortrait ? usePortrait() : draw());
modelMode.addEventListener('click', () => {
  if (renderer && showingPortrait) showModel();
});
portraitMode.addEventListener('click', usePortrait);
for (const button of document.querySelectorAll('button[data-role]')) {
  button.addEventListener('click', () => choose(button.dataset.role));
}
function setFocus(value) {
  focused = value;
  closeup.setAttribute('aria-pressed', String(focused));
  frame();
}
closeup.addEventListener('click', () => setFocus(!focused));
reset.addEventListener('click', () => setFocus(false));
speech.addEventListener('click', () => {
  speaking = !speaking;
  speech.setAttribute('aria-pressed', String(speaking));
  draw();
});
startViewer();
choose('chief', query.get('expression'));
