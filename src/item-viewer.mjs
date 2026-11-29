import * as THREE from 'three';

const size = 256;

export function createItemViewer(assetBase, reduced) {
  let setup;
  let renderer;
  let observer;
  let frame = 0;
  let lost = false;
  let active = new Set();
  const pending = new Set();
  const models = new Map();
  const angles = new WeakMap();
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1.34, 1.34, 1.34, -1.34, .1, 12);
  camera.position.set(1.75, 1.48, 4.6);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xf9fbeb, 0x50697b, 2.1));
  for (const [color, intensity, x, y, z] of [
    [0xfff0d0, 2.4, 3, 5, 4], [0xb4d9f5, 1.6, -4, 1, -3],
  ]) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(x, y, z);
    scene.add(light);
  }

  function queue(tile) {
    if (!active.has(tile) || lost) return;
    pending.add(tile);
    if (!frame) frame = requestAnimationFrame(draw);
  }

  async function openRenderer() {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true });
    if (!context) return null;
    const { createItemModel } = await import('./item-models.mjs');
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    renderer.setSize(size, size, false);
    renderer.setClearColor(0, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      lost = true;
      pending.clear();
      for (const tile of active) delete tile.dataset.render;
    });
    canvas.addEventListener('webglcontextrestored', () => {
      lost = false;
      for (const tile of active) queue(tile);
    });
    return createItemModel;
  }

  async function draw() {
    frame = 0;
    setup ??= openRenderer().catch(() => null);
    const createItemModel = await setup;
    if (!createItemModel || lost) {
      pending.clear();
      return;
    }
    for (const tile of pending) {
      if (!active.has(tile) || !tile.isConnected || tile.getBoundingClientRect().height === 0) continue;
      const { itemModel: id, locked } = tile.dataset;
      const key = locked ? id + '-locked' : id;
      if (!models.has(key)) models.set(key, createItemModel(id, { locked: Boolean(locked) }));
      const model = models.get(key);
      if (!model) continue;
      const canvas = tile.lastElementChild;
      const context = canvas.getContext('2d');
      if (!context) continue;
      const angle = reduced() ? 0 : angles.get(tile) ?? 0;
      model.rotation.y = angle;
      scene.add(model);
      renderer.render(scene, camera);
      scene.remove(model);
      context.clearRect(0, 0, size, size);
      context.drawImage(renderer.domElement, 0, 0);
      tile.dataset.render = 'webgl';
    }
    pending.clear();
  }

  function preview(id, locked = false) {
    const tile = document.createElement('span');
    tile.className = 'item-preview';
    tile.dataset.itemModel = id;
    if (locked) tile.dataset.locked = 'true';
    tile.setAttribute('aria-hidden', 'true');
    const image = document.createElement('img');
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    image.src = `${assetBase}assets/items/${id}${locked ? '-locked' : ''}.webp`;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    tile.append(image, canvas);
    tile.addEventListener('pointermove', event => {
      if (event.pointerType === 'touch' || reduced()) return;
      const rect = tile.getBoundingClientRect();
      angles.set(tile, (event.clientX - rect.left) / rect.width * 1.45 - .725);
      queue(tile);
    });
    tile.addEventListener('pointerleave', () => {
      angles.delete(tile);
      queue(tile);
    });
    return tile;
  }

  function mount(content) {
    observer?.disconnect();
    pending.clear();
    active = new Set(content?.querySelectorAll('[data-item-model]'));
    if (!active.size) return;
    observer ??= new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) queue(entry.target);
    }, { rootMargin: '72px' });
    for (const tile of active) observer.observe(tile);
  }

  return { preview, mount };
}
