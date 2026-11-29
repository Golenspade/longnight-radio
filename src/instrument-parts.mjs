import * as THREE from 'three';

export function object(parent, geometry, material, x, y, z, solid = false) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = solid;
  mesh.receiveShadow = solid;
  parent.add(mesh);
  return mesh;
}

export function box(parent, material, x, y, z, w, h, d) {
  return object(parent, new THREE.BoxGeometry(w, h, d), material, x, y, z);
}

export function panel(parent, material, x, y, z, w, h, depth, corner, shade = false) {
  const x0 = -w / 2;
  const x1 = w / 2;
  const y0 = -h / 2;
  const y1 = h / 2;
  const r = Math.min(corner, h / 2, w / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x1 - r, y0);
  shape.quadraticCurveTo(x1, y0, x1, y0 + r);
  shape.lineTo(x1, y1 - r);
  shape.quadraticCurveTo(x1, y1, x1 - r, y1);
  shape.lineTo(x0 + r, y1);
  shape.quadraticCurveTo(x0, y1, x0, y1 - r);
  shape.lineTo(x0, y0 + r);
  shape.quadraticCurveTo(x0, y0, x0 + r, y0);
  const bevel = Math.min(r * 0.35, depth * 0.19);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelSegments: 2, bevelSize: bevel,
    bevelThickness: bevel, curveSegments: 5, steps: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  return object(parent, geometry, material, x, y, z, shade);
}

export function disc(parent, material, x, y, z, radius, depth, segments = 28) {
  const mesh = object(parent, new THREE.CylinderGeometry(radius, radius, depth, segments), material, x, y, z);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

export function ring(parent, material, x, y, z, radius, thickness) {
  return object(parent, new THREE.TorusGeometry(radius, thickness, 8, 40), material, x, y, z);
}

export function cable(parent, material, points, radius) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
  return object(parent, new THREE.TubeGeometry(curve, 24, radius, 8, false), material, 0, 0, 0);
}

export function surface(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, context, texture };
}

export function tag(parent, x, y, z, w, h, draw) {
  const { context, texture } = surface(384, 96);
  draw(context);
  texture.needsUpdate = true;
  const paint = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
  const decal = object(parent, new THREE.PlaneGeometry(w, h), paint, x, y, z);
  decal.renderOrder = 2;
  return decal;
}

export function fastener(parent, materials, x, y, z, size = 0.025) {
  disc(parent, materials.dark, x, y, z, size * 1.13, 0.018, 12);
  disc(parent, materials.steel, x, y, z + 0.012, size, 0.014, 6);
  const mark = box(parent, materials.ink, x, y, z + 0.02, size * 1.12, 0.006, 0.004);
  mark.rotation.z = 0.55;
}
