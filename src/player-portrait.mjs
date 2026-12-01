import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { bindCatFace } from './cat-face.mjs';
import { loadCastModel } from './cast-assets.mjs';

export function mountPlayerPortrait(canvas, { getPose, getHat = () => null, reduced, suspended = () => false }) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true });
  if (!context) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  } catch {
    return;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const observer = new THREE.Group();
  scene.add(observer);
  scene.add(new THREE.HemisphereLight(0xfffaf5, 0xa1b4b9, 1.9));
  const key = new THREE.DirectionalLight(0xfff1e6, 1.45);
  key.position.set(-2, 3, 4);
  scene.add(key);
  const camera = new THREE.OrthographicCamera(-1, 1, .80, -.80, .1, 10);
  camera.position.set(0, .012, 3.0);
  camera.lookAt(0, .012, 0);

  const frameSize = canvas.parentElement;
  const target = new THREE.Vector2();
  const gaze = new THREE.Vector2();
  let pose, animateFace;
  let lastDraw = 0;
  let changedSize = true;
  let lost = false;

  const resize = new ResizeObserver(() => { changedSize = true; });
  resize.observe(frameSize);

  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    const rect = frameSize.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width * .5);
    const y = (rect.top + rect.height * .49) - event.clientY;
    const distance = Math.max(58, Math.hypot(x, y));
    target.set(x / distance, y / distance);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => target.set(0, 0));
  window.addEventListener('blur', () => target.set(0, 0));
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    lost = true;
    delete frameSize.dataset.render;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    changedSize = true;
    lost = false;
  });

  const hatRoot = new THREE.Group();
  observer.add(hatRoot);
  let requestedHat, foilLight;
  function lightFoil(model) {
    if (!foilLight) {
      const room = new RoomEnvironment();
      const pmrem = new THREE.PMREMGenerator(renderer);
      foilLight = pmrem.fromScene(room, .035);
      room.dispose();
      pmrem.dispose();
    }
    model.traverse(mesh => {
      if (!mesh.isMesh) return;
      for (const material of [].concat(mesh.material)) {
        material.envMap = foilLight.texture;
        material.envMapIntensity = .72;
      }
    });
  }
  function updateHat(id) {
    requestedHat = id;
    hatRoot.clear();
    delete frameSize.dataset.hatReady;
    changedSize = true;
    if (!id) return;
    loadCastModel(id, new URL('./assets/props/models/', document.baseURI)).then(model => {
      if (requestedHat !== id) return;
      lightFoil(model);
      // Both foil forms share the slanted brim. Seat its low fold on the crown
      // after the portrait and hat have been normalized to HUD coordinates.
      model.rotation.set(.30, 0, -.22);
      const box = new THREE.Box3().setFromObject(model, true);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const scale = .85 / size.x;
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, .233 - box.min.y * scale, -center.z * scale);
      hatRoot.add(model);
      frameSize.dataset.hatReady = id;
      changedSize = true;
    }).catch(error => { console.warn('Hat model unavailable', error); });
  }

  function draw(now) {
    requestAnimationFrame(draw);
    if (lost || document.hidden || now - lastDraw < 24 || suspended()) return;
    const hat = getHat();
    if (requestedHat !== hat) updateHat(hat);
    const nextPose = getPose();
    const quiet = reduced();
    const tracking = (quiet ? gaze.lengthSq() : gaze.distanceToSquared(target)) > .00002;
    if (quiet && !tracking && !changedSize && nextPose === pose) return;
    const elapsed = Math.min(now - lastDraw, 90);
    lastDraw = now;
    pose = nextPose;
    if (changedSize) {
      const width = frameSize.clientWidth;
      const height = frameSize.clientHeight;
      if (!width || !height) return;
      camera.top = Math.max(.56, .59 * height / width);
      camera.bottom = -camera.top;
      camera.right = camera.top * width / height;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      changedSize = false;
    }

    if (quiet) gaze.set(0, 0);
    else gaze.lerp(target, 1 - Math.exp(-elapsed / 76));
    const time = quiet ? 0 : now / 1000;
    observer.position.y = .018 * Math.sin(time * 2) - (pose === 'dry' ? .09 : 0);
    const fit = hat ? .69 : 1;
    if (hat) observer.position.y -= .092;
    observer.scale.set(fit, fit * (pose === 'dry' ? .78 : pose === 'thirst' ? .93 : 1), fit);
    observer.rotation.set(.035 - gaze.y * .11, -.43 + gaze.x * .22, pose === 'woozy' ? -.24 : -.20);
    animateFace(pose, time, false);
    renderer.render(scene, camera);
    if (!frameSize.dataset.render) frameSize.dataset.render = 'webgl';
  }

  loadCastModel('rookie').then(model => {
    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const scale = 1.12 / Math.max(size.x, size.y);
    model.scale.setScalar(scale);
    model.position.copy(center).multiplyScalar(-scale);
    observer.add(model);
    animateFace = bindCatFace(model, 'rookie');
    requestAnimationFrame(draw);
  }).catch(error => {
    resize.disconnect();
    renderer.dispose();
    console.warn('Player portrait model unavailable', error);
  });
}
