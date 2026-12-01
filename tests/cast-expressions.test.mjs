import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import * as script from '../src/campaign-data.mjs';
import { expressionLabels } from '../src/expressions.mjs';
import { bindChiefFace } from '../src/chief-face.mjs';

function readCast(role) {
  const file = readFileSync(new URL(`../public/assets/cast/${role}.glb`, import.meta.url));
  return JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString());
}

function* dialogueNodes(value) {
  if (!value || typeof value !== 'object') return;
  if (value.speaker && (value.text || value.prompt)) yield value;
  for (const child of Object.values(value)) yield* dialogueNodes(child);
}

test('dialogue, choices and stat warnings point at registered character expressions', () => {
  for (const { speaker, pose } of dialogueNodes(script)) {
    assert.ok(Object.hasOwn(expressionLabels[speaker], pose), `${speaker}: ${pose}`);
  }
});

test('every selectable expression has a corresponding WebP portrait asset', () => {
  for (const [role, poses] of Object.entries(expressionLabels)) {
    const keys = Object.keys(poses);
    if (role === 'chief') assert.ok(keys.length > 32);
    else assert.ok(keys.length <= 16 && keys.length > 0);
    for (const id of keys) {
      const portrait = readFileSync(new URL(`../public/assets/campaign/portraits/${role}-${id}.webp`, import.meta.url));
      assert.equal(portrait.toString('ascii', 8, 12), 'WEBP');
    }
  }
});

test('exported cat faces start neutral and expose each script pose on both eyes and the mouth', () => {
  for (const role of ['rookie', 'mentor', 'tech']) {
    const gltf = readCast(role);
    const patches = gltf.nodes.filter(node => node.extras?.catFacePart);
    assert.deepEqual(patches.map(node => node.extras.catFacePart).sort(), ['eye', 'eye', 'mouth']);
    for (const node of patches) {
      const mesh = gltf.meshes[node.mesh];
      const names = mesh.extras.targetNames;
      for (const pose of Object.keys(expressionLabels[role])) {
        assert.ok(names.includes(pose), `${role}/${node.name} lacks ${pose}`);
      }
      assert.ok((node.weights ?? mesh.weights ?? []).every(weight => weight === 0));
    }
  }
});

test('the four neutral head meshes retain their modeled depth without hair or equipment', () => {
  for (const role of ['rookie', 'mentor', 'tech', 'chief']) {
    const { meshes, materials, accessors } = readCast(role);
    const skin = role === 'chief' ? 'Hand-painted complexion' : 'Mantle • ' + role;
    const bounds = meshes.flatMap(mesh => mesh.primitives)
      .filter(piece => materials[piece.material].name === skin)
      .map(piece => accessors[piece.attributes.POSITION]);
    assert.ok(bounds.length, role);
    const extent = (box, axis) => box.max[axis] - box.min[axis];
    // The complexion is also used on small facial patches. Measure the skull itself.
    const head = bounds.reduce((a, b) => extent(a, 0) >= extent(b, 0) ? a : b);
    const depthWidth = extent(head, 2) / extent(head, 0);
    assert.ok(depthWidth >= .89, role + ' head depth/width = ' + depthWidth.toFixed(3));
  }
});

test('the chief opens in a resting pose and each still expression drives a distinct combination of exported shapes', () => {
  const gltf = readCast('chief');
  const surfaces = [];
  for (const node of gltf.nodes) {
    const mesh = gltf.meshes[node.mesh];
    const names = mesh?.extras?.targetNames;
    if (!names) continue;
    const resting = node.weights ?? mesh.weights ?? names.map(() => 0);
    surfaces.push({
      morphTargetDictionary: Object.fromEntries(names.map((name, index) => [name, index])),
      morphTargetInfluences: [...resting],
    });
  }
  const setFace = bindChiefFace({ traverse: visit => surfaces.forEach(visit) });
  const exportedRest = surfaces.flatMap(surface => surface.morphTargetInfluences);
  setFace('normal', 0, false);
  const scriptedRest = surfaces.flatMap(surface => surface.morphTargetInfluences);
  assert.ok(scriptedRest.every((weight, i) => Math.abs(weight - exportedRest[i]) < 1e-6),
    'opening the exported GLB should show the same resting face as the script');
  const snapshots = new Set();
  const poses = Object.keys(expressionLabels.chief);
  for (const pose of poses) {
    setFace(pose, 0, false);
    snapshots.add(JSON.stringify(surfaces.flatMap(surface => surface.morphTargetInfluences)));
  }
  assert.equal(snapshots.size, poses.length);
});

test('the exported coat positions its print independently of the woven grain', () => {
  const { materials, meshes, textures, images } = readCast('chief');
  const jacket = materials.findIndex(material => material.name === 'Screen-printed coat twill');
  const material = materials[jacket];
  const print = material.pbrMetallicRoughness.baseColorTexture;
  const roughness = material.pbrMetallicRoughness.metallicRoughnessTexture;
  const grain = material.normalTexture;
  assert.equal(roughness.texCoord ?? 0, grain.texCoord ?? 0);
  assert.notEqual(print.texCoord ?? 0, grain.texCoord ?? 0);
  for (const map of [print, roughness, grain]) {
    assert.ok(Number.isInteger(images[textures[map.index].source].bufferView), 'texture is embedded');
  }
  const shell = meshes.flatMap(mesh => mesh.primitives).filter(piece => piece.material === jacket);
  assert.ok(shell.length > 0);
  for (const { attributes } of shell) {
    assert.ok(Object.hasOwn(attributes, `TEXCOORD_${print.texCoord ?? 0}`));
    assert.ok(Object.hasOwn(attributes, `TEXCOORD_${grain.texCoord ?? 0}`));
  }
});

test('both sides of the chief’s hair part export a raised lip and a recessed surface attached to the head', () => {
  const { nodes, meshes, accessors, materials } = readCast('chief');
  const head = nodes.find(node => node.name === 'Head');
  const patches = { rim: [], recess: [] };
  function visit(node) {
    for (const primitive of meshes[node.mesh]?.primitives ?? []) {
      const part = /intake (rim|recess)$/.exec(materials[primitive.material].name)?.[1];
      if (!part) continue;
      assert.ok(Object.hasOwn(primitive.attributes, 'NORMAL') && Object.hasOwn(primitive.attributes, 'COLOR_0'));
      patches[part].push(accessors[primitive.attributes.POSITION]);
    }
    for (const child of node.children ?? []) visit(nodes[child]);
  }
  visit(head);
  for (const [part, geometry] of Object.entries(patches)) {
    assert.ok(geometry.some(p => p.min[0] < -0.01) && geometry.some(p => p.max[0] > 0.01), part);
    assert.ok(geometry.some(p => p.max[2] - p.min[2] > 0.01), `${part} has depth`);
  }
});

test('the chief keeps expression velocity through repeat draws and interrupted transitions', () => {
  const dictionary = { Gap: 0, CloseL: 1, GazeX: 2, Smile: 3, Round: 4, Press: 5 };
  const surface = { morphTargetDictionary: dictionary, morphTargetInfluences: Array(6).fill(0) };
  const face = bindChiefFace({ traverse: visit => visit(surface) });
  const sample = (pose, time) => { face(pose, time); return [...surface.morphTargetInfluences]; };
  sample('normal', 1);
  const start = sample('panic', 1 + 1 / 60);
  const repeated = sample('panic', 1 + 1 / 60);
  assert.deepEqual(start, repeated);
  assert.deepEqual(start, sample('panic', 1.009));
  const middle = sample('panic', 1.09);
  const interrupted = sample('satisfied', 1.09);
  assert.deepEqual(middle, interrupted);
  const after = sample('satisfied', 1.10);
  assert.ok(after.every((w, i) => Math.abs(w - middle[i]) < .18));
  const end = sample('panic', 0);
  assert.ok(start[0] < middle[0] && middle[0] < end[0]);
  assert.deepEqual(sample('normal', 0), Array(6).fill(0));
});
