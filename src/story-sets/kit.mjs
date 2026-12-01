import * as THREE from 'three';
import { loadCastModel } from '../cast-assets.mjs';

export const palette = {
  black: 0x172535, ink: 0x27394b, blue: 0x526b82, blueLight: 0x7195aa, steel: 0xa6b8be,
  white: 0xdce0d4, paper: 0xe5d6a5, gold: 0xffca83, aqua: 0x7beee7, amber: 0xfac469, red: 0xff6174,
};

export function makeKit() {
  const disposables = new Set();
  const materials = new Map();
  const assets = new Map();
  const replacementAssets = new Map();
  let alive = true;

  function own(resource) {
    disposables.add(resource);
    return resource;
  }

  function material(color, type = 'metal') {
    const id = `${type}:${color}`;
    if (materials.has(id)) return materials.get(id);
    const surface = type === 'light'
      ? new THREE.MeshBasicMaterial({ color, toneMapped: false })
      : new THREE.MeshStandardMaterial({ color, roughness: type === 'metal' ? .48 : .81, metalness: type === 'metal' ? .37 : .02 });
    materials.set(id, own(surface));
    return surface;
  }

  function translucent(color, opacity, extra = {}) {
    return own(new THREE.MeshBasicMaterial({ color, opacity, transparent: true, depthWrite: false, toneMapped: false, ...extra }));
  }

  function mesh(parent, geometry, surface, x = 0, y = 0, z = 0) {
    const item = new THREE.Mesh(own(geometry), typeof surface === 'number' ? material(surface) : surface);
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }

  function group(parent, x = 0, y = 0, z = 0) {
    const root = new THREE.Group();
    root.position.set(x, y, z);
    parent.add(root);
    return root;
  }

  function box(parent, paint, x, y, z, w, h, d) {
    return mesh(parent, new THREE.BoxGeometry(w, h, d), paint, x, y, z);
  }

  function cylinder(parent, paint, x, y, z, top, bottom, height, segments = 18, openEnded = false) {
    return mesh(parent, new THREE.CylinderGeometry(top, bottom, height, segments, 1, openEnded), paint, x, y, z);
  }

  function sphere(parent, paint, x, y, z, sx, sy = sx, sz = sx) {
    const item = mesh(parent, new THREE.SphereGeometry(1, 12, 9), paint, x, y, z);
    item.scale.set(sx, sy, sz);
    return item;
  }

  function ring(parent, paint, x, y, z, radius, thickness, segments = 32) {
    return mesh(parent, new THREE.TorusGeometry(radius, thickness, 6, segments), paint, x, y, z);
  }

  function tube(parent, paint, points, radius, segments = 16) {
    const curve = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)));
    return mesh(parent, new THREE.TubeGeometry(curve, segments, radius, 6, false), paint);
  }

  function line(parent, paint, points) {
    const geometry = new THREE.BufferGeometry().setFromPoints(points.map(point => new THREE.Vector3(...point)));
    return polyline(parent, paint, geometry);
  }

  function polyline(parent, paint, geometry) {
    const surface = own(new THREE.LineBasicMaterial({ color: paint, toneMapped: false }));
    const item = new THREE.Line(own(geometry), surface);
    parent.add(item);
    return item;
  }

  function art(parent, path, x, y, z, w, h, tint = 0xffffff) {
    const surface = own(new THREE.MeshBasicMaterial({ color: tint, toneMapped: false }));
    if (typeof document !== 'undefined') {
      if (!assets.has(path)) {
        const map = new THREE.TextureLoader().load(`${import.meta.env?.BASE_URL ?? './'}assets/${path}`);
        map.colorSpace = THREE.SRGBColorSpace;
        assets.set(path, own(map));
      }
      surface.map = assets.get(path);
    }
    return mesh(parent, new THREE.PlaneGeometry(w, h), surface, x, y, z);
  }

  function useArtWhenReady(surface, path) {
    if (typeof document === 'undefined') return;
    if (!replacementAssets.has(path)) {
      const url = `${import.meta.env?.BASE_URL ?? './'}assets/${path}`;
      replacementAssets.set(path, new THREE.TextureLoader().loadAsync(url).then(map => {
        map.colorSpace = THREE.SRGBColorSpace;
        if (alive) own(map);
        else map.dispose();
        return map;
      }).catch(() => null));
    }
    replacementAssets.get(path).then(map => {
      if (!alive || !map) return;
      surface.map = map;
      surface.needsUpdate = true;
    });
  }

  function placard(parent, lines, x, y, z, w, h, options = {}) {
    const { ink = '#d8ecf2', background = '#26394b' } = options;
    const surface = own(new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = Math.max(64, Math.round(512 * h / w));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const row = canvas.height / (lines.length + .44);
      for (const [index, label] of lines.entries()) {
        ctx.font = `600 ${Math.round(Math.min(row * .74, 83))}px ui-monospace, monospace`;
        ctx.fillText(label, canvas.width / 2, row * (index + .72), canvas.width * .88);
      }
      const map = own(new THREE.CanvasTexture(canvas));
      map.colorSpace = THREE.SRGBColorSpace;
      surface.map = map;
    } else {
      surface.color.set(background);
    }
    return mesh(parent, new THREE.PlaneGeometry(w, h), surface, x, y, z);
  }

  function prop(parent, id, x, y, z, size, fallback, rotation = null) {
    const root = group(parent, x, y, z);
    if (rotation) root.rotation.set(...rotation);
    if (fallback) root.add(fallback);
    if (typeof document !== 'undefined') {
      const path = new URL(`${import.meta.env?.BASE_URL ?? './'}assets/props/models/`, document.baseURI);
      loadCastModel(id, path).then(model => {
        if (!alive) return;
        const bounds = new THREE.Box3().setFromObject(model);
        if (bounds.isEmpty()) return;
        const extent = bounds.getSize(new THREE.Vector3());
        const center = bounds.getCenter(new THREE.Vector3());
        const scale = size / Math.max(extent.x, extent.y, extent.z);
        model.scale.multiplyScalar(scale);
        model.position.addScaledVector(new THREE.Vector3(-center.x, -bounds.min.y, -center.z), scale);
        root.add(model);
        if (fallback) fallback.visible = false;
      }).catch(() => {});
    }
    return root;
  }

  function dispose() {
    alive = false;
    for (const item of disposables) item.dispose();
    disposables.clear();
    replacementAssets.clear();
  }

  return { material, translucent, mesh, group, box, cylinder, sphere, ring, tube, line, polyline, art, useArtWhenReady, placard, prop, own, dispose };
}

export function valueNoise(seed) {
  const value = Math.sin(seed * 137.131 + 517.7) * 6123.236;
  return value - Math.floor(value);
}

export function makeStars(k, parent, { width, height, depth = 0, count, seed = 0 }) {
  const points = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const odd = new THREE.Color(0xffb58c);
  const even = new THREE.Color(0xb4deff);
  for (let i = 0; i < count; i++) {
    const offset = i * 3;
    points[offset] = (valueNoise(i * 3 + seed) - .5) * width;
    points[offset + 1] = (valueNoise(i * 3 + seed + 1) - .5) * height;
    points[offset + 2] = -valueNoise(i * 3 + seed + 2) * depth;
    const color = i % 6 === 0 ? odd : even;
    const scale = .31 + .69 * valueNoise(i + seed + 283);
    colors[offset] = color.r * scale;
    colors[offset + 1] = color.g * scale;
    colors[offset + 2] = color.b * scale;
  }
  const geometry = k.own(new THREE.BufferGeometry());
  geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = k.own(new THREE.PointsMaterial({ size: .039, vertexColors: true, transparent: true, opacity: .94, depthWrite: false, toneMapped: false }));
  const stars = new THREE.Points(geometry, material);
  parent.add(stars);
  return stars;
}
