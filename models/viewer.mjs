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
const lighting = {
  studio: { background: 0x8998a4, sky: 0xf5f4ff, ground: 0xabaaa3, fill: 1.75,
    lamps: [[0xfff0df, 2, -3, 6, 5], [0xd7edff, 1.1, 4, 4, -4], [0xcad8ff, .5, 3, 2, 5]] },
  warm: { background: 0x9d7c69, sky: 0xffddba, ground: 0xba8b83, fill: 1.3,
    lamps: [[0xffcf9c, 2.4, -5, 3, 4], [0xffdeb5, .8, 4, 5, -3], [0xffe7d5, .4, 2, 1, 6]] },
  cool: { background: 0x536882, sky: 0xc7deff, ground: 0x717eac, fill: 1.5,
    lamps: [[0xbbd8ff, 2.4, 5, 4, 4], [0xc7bdff, .95, -3, 3, -3], [0xdce9ff, .5, -1, 1, 5]] },
  rim: { background: 0x384451, sky: 0xc3d5e7, ground: 0x7d788c, fill: .92,
    lamps: [[0xffdeb8, 3.2, -4, 3, -5], [0xbad5f9, .78, 4, 2, -2], [0xe1e9ff, .46, 1, 2, 5]] },
};
scene.background = new THREE.Color();
const sky = new THREE.HemisphereLight();
const lamps = lighting.studio.lamps.map(() => new THREE.DirectionalLight());
scene.add(sky, ...lamps);

function setLight(name) {
  const rig = lighting[name];
  scene.background.setHex(rig.background);
  sky.color.setHex(rig.sky);
  sky.groundColor.setHex(rig.ground);
  sky.intensity = rig.fill;
  rig.lamps.forEach(([color, intensity, x, y, z], i) => {
    lamps[i].color.setHex(color);
    lamps[i].intensity = intensity;
    lamps[i].position.set(x, y, z);
  });
}

const camera = new THREE.PerspectiveCamera(33, 1, .015, 100);
const bounds = new THREE.Box3();
const center = new THREE.Vector3();
const size = new THREE.Vector3();
const modelMode = document.querySelector('#model-mode');
const portraitMode = document.querySelector('#portrait-mode');
let renderer, orbit, member, selected;
const query = new URLSearchParams(location.search);
const requestedYaw = Number.parseFloat(query.get('angle'));
const initialYaw = Number.isFinite(requestedYaw) ? THREE.MathUtils.degToRad(requestedYaw) : Math.atan(.07);
const speech = document.querySelector('#speech');
const light = document.querySelector('#light');
const hairView = document.querySelector('#hair-view');
let showingPortrait = false, speaking = false;
let view = ['face', 'hair'].includes(query.get('view')) ? query.get('view') : 'full';
light.value = Object.hasOwn(lighting, query.get('light')) ? query.get('light') : 'studio';
setLight(light.value);

function updateViewButtons() {
  closeup.setAttribute('aria-pressed', String(view === 'face'));
  hairView.setAttribute('aria-pressed', String(view === 'hair'));
}

function remember(parameters) {
  const url = new URL(location.href);
  for (const [key, value] of Object.entries(parameters)) url.searchParams.set(key, value);
  history.replaceState(history.state, '', url);
}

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
  const catFace = view === 'face' && member.mantle;
  // The mentor's suit and the rookie's aerials make whole-character bounds
  // unreliable for a head close-up. Frame the bell in its own world position.
  bounds.setFromObject(catFace || member.model);
  bounds.getSize(size);
  bounds.getCenter(center);
  const focused = view !== 'full';
  let height = size.y;
  let width = Math.max(size.x, size.z);
  if (catFace) {
    height *= 1.22;
    width *= 1.12;
  } else if (focused) {
    member.model.getObjectByName('Head')?.getWorldPosition(center);
    if (view === 'hair') {
      height *= .205;
      center.y += size.y * .145;
      center.z += size.y * .035;
    } else if (selected === 'chief') {
      height *= .23;
      center.y += size.y * .073;
    } else {
      height = selected === 'mentor' ? size.y * .37 : Math.min(size.y * .76, size.x);
    }
    width = height;
  }
  const distance = Math.max(height, width / camera.aspect) * .53 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + size.z * (focused ? .30 : .57);
  orbit.minDistance = Math.max(.12, distance * .18);
  orbit.maxDistance = distance * 3.5;
  orbit.target.copy(center);
  camera.position.copy(center).add(new THREE.Vector3(
    distance * Math.sin(initialYaw), distance * .023, distance * Math.cos(initialYaw)));
  orbit.update();
  draw();
}

function displayMode(portraitOnly) {
  showingPortrait = portraitOnly;
  portraitMode.setAttribute('aria-pressed', String(portraitOnly));
  modelMode.setAttribute('aria-pressed', String(!portraitOnly));
  reset.disabled = closeup.disabled = hairView.disabled = light.disabled = portraitOnly;
  hairView.hidden = selected !== 'chief';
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
  if (role !== 'chief' && view === 'hair') view = 'face';
  updateViewButtons();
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
    cast.set(role, loadCastModel(role, assetRoot).then(model => {
      let mantle;
      if (role !== 'chief') model.traverse(node => {
        if (node.material?.name === 'Mantle • ' + role) mantle = node;
      });
      return { model, face: bindCharacterFace(model, role), mantle };
    }));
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
picker.addEventListener('change', () => {
  remember({ expression: picker.value });
  if (showingPortrait) usePortrait();
  else draw();
});
modelMode.addEventListener('click', () => {
  if (renderer && showingPortrait) showModel();
});
portraitMode.addEventListener('click', usePortrait);
for (const button of document.querySelectorAll('button[data-role]')) {
  button.addEventListener('click', () => {
    const role = button.dataset.role;
    choose(role);
    remember({ role, expression: picker.value, view });
  });
}
function setView(value) {
  view = value;
  updateViewButtons();
  remember({ view });
  frame();
}
light.addEventListener('change', () => {
  setLight(light.value);
  remember({ light: light.value });
  draw();
});
closeup.addEventListener('click', () => setView(view === 'face' ? 'full' : 'face'));
hairView.addEventListener('click', () => setView(view === 'hair' ? 'full' : 'hair'));
reset.addEventListener('click', () => setView('full'));
speech.addEventListener('click', () => {
  speaking = !speaking;
  speech.setAttribute('aria-pressed', String(speaking));
  draw();
});
startViewer();
const requestedRole = query.get('role');
choose(Object.hasOwn(expressionLabels, requestedRole) ? requestedRole : 'chief', query.get('expression'));
