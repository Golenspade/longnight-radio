import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function disposeModel(model) {
  if (!model) return;
  const geometries = new Set(), materials = new Set(), textures = new Set();
  model.traverse(node => {
    if (!node.isMesh) return;
    geometries.add(node.geometry);
    for (const material of [].concat(node.material)) {
      materials.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    }
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) texture.dispose();
  for (const source of new Set([...textures].map(texture => texture.source.data))) source?.close?.();
}

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .92;
  const scene = new THREE.Scene();
  const room = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(room, .035);
  room.dispose();
  pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = .68;
  scene.add(new THREE.HemisphereLight(0xfff7e7, 0xb2bfb8, .43));
  const key = new THREE.DirectionalLight(0xffeedc, 1.35);
  key.position.set(3.5, 5, 4);
  // All props are normalized to radius one. Only the food needs shadows between its layers.
  Object.assign(key.shadow.camera, { left: -1.15, right: 1.15, top: 1.15, bottom: -1.15, near: 4, far: 11 });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = .003;
  renderer.shadowMap.autoUpdate = false;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xd4ebff, .8);
  rim.position.set(-3, 2, -4);
  scene.add(rim);

  const loader = new GLTFLoader();
  const camera = new THREE.PerspectiveCamera(32, 1, .025, 35);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  orbit.minDistance = 1.1;
  orbit.maxDistance = 12;
  const pivot = new THREE.Group();
  scene.add(pivot);
  let activeModel = null, id = '', sequence = 0, disposed = false;
  const defaultEye = new THREE.Vector3(.39, .32, 1);
  const eye = defaultEye.clone();

  function draw() {
    if (activeModel && !document.hidden && !canvas.hidden && !disposed) renderer.render(scene, camera);
  }
  orbit.addEventListener('change', draw);

  function reset() {
    if (!activeModel) return;
    // Models are normalized to a unit-radius sphere; the narrow axis controls framing.
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const halfAngle = Math.min(halfFov, Math.atan(Math.tan(halfFov) * camera.aspect));
    // The shallow food vessel can fill more of the frame while leaving its folded ends visible.
    const framing = id === 'clam-noodles' ? THREE.MathUtils.clamp(1 / camera.aspect, .75, 1) : 1.045;
    camera.position.copy(eye).normalize().multiplyScalar(framing / Math.sin(halfAngle));
    orbit.target.set(0, 0, 0);
    orbit.update();
    draw();
  }
  function resize() {
    const { width, height } = canvas.parentElement.getBoundingClientRect();
    if (!width || !height) return;
    const aspect = width / height;
    const scale = Math.min(1, camera.aspect) / Math.min(1, aspect);
    renderer.setSize(Math.round(width), Math.round(height), false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    if (activeModel) camera.position.multiplyScalar(scale).clampLength(orbit.minDistance, orbit.maxDistance);
    orbit.update();
    draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas.parentElement);
  function rotate(horizontal, vertical = 0) {
    const angle = new THREE.Spherical().setFromVector3(camera.position);
    angle.theta += horizontal;
    angle.phi = THREE.MathUtils.clamp(angle.phi + vertical, .06, Math.PI - .06);
    camera.position.setFromSpherical(angle);
    orbit.update();
    draw();
  }
  canvas.addEventListener('keydown', event => {
    const movement = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.16], ArrowDown: [0, .16] }[event.key];
    if (movement) {
      event.preventDefault();
      rotate(...movement);
    }
  });
  function cancel() { sequence++; }
  async function show(asset, url) {
    const request = ++sequence;
    if (id === asset && activeModel) { resize(); draw(); return; }
    const { scene: next } = await loader.loadAsync(url);
    if (request !== sequence || disposed) { disposeModel(next); return; }
    const box = new THREE.Box3().setFromObject(next, true);
    if (box.isEmpty()) { disposeModel(next); throw new Error('Empty prop model'); }
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    if (activeModel) {
      pivot.remove(activeModel);
      disposeModel(activeModel);
    }
    activeModel = next;
    id = asset;
    pivot.add(next);
    const inv = 1 / Math.max(sphere.radius, .0001);
    pivot.scale.setScalar(inv);
    pivot.position.copy(sphere.center).multiplyScalar(-inv);
    eye.copy(defaultEye);
    if (['verdict-chart', 'summer-spirit', 'drive-30tb'].includes(id)) eye.set(.36, .72, 1);
    const food = id === 'clam-noodles';
    renderer.shadowMap.enabled = key.castShadow = food;
    if (food) {
      eye.set(-.48, 1.03, 1);
      next.traverse(node => {
        if (node.isMesh) node.castShadow = node.receiveShadow = true;
      });
      renderer.shadowMap.needsUpdate = true;
    }
    resize();
    reset();
  }
  function dispose() {
    disposed = true;
    cancel();
    observer.disconnect();
    orbit.dispose();
    disposeModel(activeModel);
    env.dispose();
    key.shadow.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }
  resize();
  return { show, cancel, reset, draw, flip: () => rotate(Math.PI), dispose };
}
