import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { props, catalogEntries, propFromId } from '../src/prop-catalog.mjs';

const root = new URL('../public/assets/props/', import.meta.url);
const ids = props.flatMap(prop => (prop.forms ?? [prop]).map(form => form.id));

test('all twelve story items and their selectable forms resolve to matching art files', () => {
  assert.equal(new Set(props.map(prop => prop.id)).size, 12);
  assert.equal(new Set(ids).size, 14);
  for (const prop of props) {
    assert.equal(propFromId(prop.id), prop);
    for (const form of prop.forms ?? []) assert.equal(propFromId(form.id), prop);
  }
  assert.deepEqual(propFromId('foil-hat').forms.map(form => form.id), ['foil-hat', 'foil-hat-burnt', 'clam-noodles']);
  for (const [folder, extension] of [['models', 'glb'], ['icons', 'webp']]) {
    const files = readdirSync(new URL(folder, root)).filter(name => name.endsWith('.' + extension)).sort();
    assert.deepEqual(files, ids.map(id => id + '.' + extension).sort());
  }
});

test('the cooked noodles have a direct catalog entry and share the hat story sequence', () => {
  assert.equal(catalogEntries.length, 13);
  assert.equal(new Set(catalogEntries.map(entry => entry.id)).size, 13);
  const dish = catalogEntries.find(entry => entry.id === 'clam-noodles');
  assert.equal(dish.name, '锡纸花甲粉');
  assert.match(dish.detail, /粉丝/);
  assert.ok(propFromId('foil-hat').forms.includes(dish));
  assert.ok(!catalogEntries.some(entry => entry.id === 'foil-hat-burnt'));
});

test('every prop has a separate self-contained GLB and transparent 512px illustration', () => {
  const icons = new Set(), models = new Set();
  for (const id of ids) {
    const glb = readFileSync(new URL('models/' + id + '.glb', root));
    assert.equal(glb.toString('ascii', 0, 4), 'glTF', id);
    assert.equal(glb.readUInt32LE(8), glb.length, id);
    const model = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString());
    assert.ok(model.meshes.some(mesh => mesh.primitives.some(p => Number.isInteger(p.attributes.POSITION) && model.materials[p.material])), id);
    assert.ok(model.buffers.every(buffer => !buffer.uri), id);
    assert.ok((model.images ?? []).every(image => !image.uri && Number.isInteger(image.bufferView)), id);
    const webp = readFileSync(new URL('icons/' + id + '.webp', root));
    assert.equal(webp.toString('ascii', 8, 12), 'WEBP', id);
    if (webp.toString('ascii', 12, 16) === 'VP8L') {
      const header = webp.readUInt32LE(21);
      assert.deepEqual([header & 0x3fff, (header >>> 14) & 0x3fff], [511, 511], id);
      assert.ok(header & (1 << 28), id);
    } else {
      assert.equal(webp.toString('ascii', 12, 16), 'VP8X', id);
      assert.ok(webp[20] & 0x10, id);
      assert.deepEqual([webp.readUIntLE(24, 3), webp.readUIntLE(27, 3)], [511, 511], id);
    }
    icons.add(createHash('sha256').update(webp).digest('hex'));
    models.add(createHash('sha256').update(glb).digest('hex'));
  }
  assert.equal(icons.size, ids.length);
  assert.equal(models.size, ids.length);
});
