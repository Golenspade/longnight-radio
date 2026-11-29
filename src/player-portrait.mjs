import * as THREE from 'three';
import { createObserverOrb } from './cat.mjs';

export function mountPlayerPortrait(canvas, { getPose, reduced }) {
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
  const observer = createObserverOrb();
  scene.add(observer.group);
  const camera = new THREE.OrthographicCamera(-1, 1, .80, -.80, .1, 10);
  camera.position.set(0, .080, 3.0);
  camera.lookAt(0, .080, 0);

  const frameSize = canvas.parentElement;
  const target = new THREE.Vector2();
  const gaze = new THREE.Vector2();
  let pose;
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

  function draw(now) {
    requestAnimationFrame(draw);
    if (lost || document.hidden || now - lastDraw < 24) return;
    const nextPose = getPose();
    const quiet = reduced();
    const tracking = gaze.distanceToSquared(target) > .00002;
    if (quiet && !tracking && !changedSize && nextPose === pose) return;
    const elapsed = Math.min(now - lastDraw, 90);
    lastDraw = now;
    pose = nextPose;
    if (changedSize) {
      const width = frameSize.clientWidth;
      const height = frameSize.clientHeight;
      if (!width || !height) return;
      camera.top = Math.max(.73, .66 * height / width);
      camera.bottom = -camera.top;
      camera.right = camera.top * width / height;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      changedSize = false;
    }

    if (quiet) gaze.copy(target);
    else gaze.lerp(target, 1 - Math.exp(-elapsed / 76));
    const time = quiet ? 0 : now / 1000;
    const blink = time % 5.8;
    const eyelid = blink > 5.61 ? 1 - .88 * Math.sin((blink - 5.61) / .19 * Math.PI) : 1;
    const opening = pose === 'dry' ? .48 : pose === 'thirst' ? .84 : pose === 'happy' ? .91 : 1;
    observer.lookAt(gaze.x, gaze.y, Math.max(.11, opening * eyelid));
    observer.group.position.y = .018 * Math.sin(time * 2) - (pose === 'dry' ? .09 : 0);
    observer.actor.scale.y = pose === 'dry' ? .78 : pose === 'thirst' ? .93 : 1;
    observer.group.rotation.set(quiet ? 0 : gaze.y * -.10, quiet ? 0 : gaze.x * .18, pose === 'woozy' ? -.14 : .025);
    renderer.render(scene, camera);
    if (!frameSize.dataset.render) frameSize.dataset.render = 'webgl';
  }

  requestAnimationFrame(draw);
}
