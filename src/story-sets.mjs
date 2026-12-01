import * as THREE from 'three';
import { makeKit } from './story-sets/kit.mjs';
import { buildProp, supportTables, updateTables } from './story-sets/props.mjs';
import {
  broadcast, coolant, crosstalk, deepSpace, emptyStation, nightPhoto, overload, prep, shutter, southConsole, storm,
} from './story-sets/hall.mjs';
import { airlock, cabin, desiccated, exterior, galley, hangar, shop } from './story-sets/travel.mjs';

const builders = {
  'shop-shutter': shutter,
  shop,
  'south-console': southConsole,
  'coolant-leak': coolant,
  crosstalk,
  overload,
  'magnetic-storm': storm,
  'deep-space': deepSpace,
  'launch-prep': prep,
  broadcast,
  'empty-station': emptyStation,
  airlock,
  hangar,
  'ship-exterior': exterior,
  'ship-cabin': cabin,
  'ship-galley': galley,
  desiccated,
};

const independentSets = new Set(['shop', 'airlock', 'hangar', 'ship-exterior', 'ship-cabin', 'ship-galley']);

const fixed = {
  room: [.04, 1.39, -.63],
  hall: [.04, 1.39, -.63],
  'hall-dim': [.04, 1.39, -.63],
  window: [-1.30, 2.61, -5.24],
  door: [-4.70, 1.57, -.9],
  floor: [2.90, -.083, .92],
  'station-lights': [-1.96, 1.23, -.22],
  desk: [-2.96, .96, -.15],
};

const alternateAnchors = {
  spectrum: 'scope',
  screen: 'scope',
  'coolant-pipe': 'coolant-leak',
  pipe: 'coolant-leak',
  'heat-vent': 'overload',
  'backup-meter': 'power-cell',
  'floor-cat': 'desiccated',
};

const marks = {
  shop: {
    left: [-1.44, -.10, .75], 'center-left': [-.48, -.10, .76], 'center-right': [.75, -.10, .19],
    right: [1.58, -.10, .51], counter: [1.04, -.10, -.30], door: [2.69, -.10, -.59],
  },
  'shop-shutter': {
    door: [3.36, -.10, -.29], counter: [3.54, -.10, -.15],
  },
  airlock: {
    hatch: [.32, -.10, -.74], door: [.32, -.10, -.74], 'center-left': [-1.08, -.1, -.47],
  },
  hangar: {
    left: [-1.76, -.10, .12], 'center-left': [-.88, -.10, -.78], 'center-right': [.82, -.10, -.48],
    right: [2.56, -.10, -.38], hatch: [1.42, .13, -1.82], door: [-2.76, -.10, -3.39],
  },
  'ship-cabin': {
    left: [-1.42, -.10, .31], 'center-left': [-.79, -.10, .38], 'center-right': [.93, -.10, .15],
    right: [1.51, -.10, .43], window: [.93, -.10, -.43],
  },
  'ship-galley': {
    left: [-.92, -.10, .88], 'center-left': [-1.42, -.10, -.21], 'center-right': [1.01, -.10, -.48],
    right: [1.49, -.10, .54], window: [.96, -.10, -.60],
  },
  'empty-station': {
    window: [-.24, -.10, -3.29], 'center-left': [-1.8, -.10, -3.18],
  },
  desiccated: {
    floor: [-2.04, -.10, 1.94], 'center-left': [-2.88, -.10, 1.15], 'center-right': [-1.31, -.10, 2.73],
  },
};

const roleMarks = {
  shop: { tech: [1.04, -.10, -.30], mentor: [.05, -.10, .80], rookie: [-1.44, -.10, .75] },
  'ship-galley': { chief: [.96, -.10, -.48], mentor: [-1.42, -.10, -.21], tech: [1.49, -.10, .54], rookie: [-.87, -.10, .89] },
};

export function createStorySets(scene) {
  const root = new THREE.Group();
  root.name = 'Story scenery';
  scene.add(root);
  const k = makeKit();
  const mount = k.group(root);
  const propsRoot = k.group(root);
  const sets = new Map();
  const props = new Map();
  const tables = supportTables(k, propsRoot);
  let photoSky;
  let active = null;
  let visibleProps = [];
  let set = '';

  function makeSet(name) {
    const group = k.group(mount);
    group.name = `Story set: ${name}`;
    const anchors = new Map();
    const addAnchor = (id, landmark, x = 0, y = 0, z = 0) => {
      anchors.set(id, { landmark, offset: new THREE.Vector3(x, y, z) });
    };
    const update = builders[name]?.(k, group, addAnchor);
    const scenery = { group, anchors, update };
    sets.set(name, scenery);
    return scenery;
  }

  function update(shot, { phase = 1, time = 0, motion = true, mobile = false, direction = {} } = {}) {
    const next = shot?.set ?? 'hall';
    if (!shot || direction.passive && independentSets.has(next)) {
      root.visible = false;
      return { replaceRoom: false };
    }
    root.visible = true;
    if (set !== next) {
      if (active) active.group.visible = false;
      active = sets.get(next) ?? makeSet(next);
      active.group.visible = true;
      set = next;
    }
    const replaceRoom = independentSets.has(set);
    const requested = Array.isArray(shot.props) ? shot.props : [];
    const normalizedDirection = direction.beat === 'ending-cg' ? { ...direction, beat: 'cg' } : direction;
    const context = { phase: THREE.MathUtils.clamp(phase, 0, 1), time, motion, mobile, direction: normalizedDirection, props: requested, shot };
    active.update?.(context);
    const seeNight = Number(direction.chapter) === 2 && Number(direction.scene) === 2 &&
      ['night-sky', 'photo-night'].includes(direction.variant) && (shot.focus === 'window' || requested.includes('photo-night'));
    if (seeNight && !photoSky) photoSky = nightPhoto(k, mount);
    if (photoSky) photoSky.visible = seeNight;
    for (const id of visibleProps) {
      const entry = props.get(id);
      if (entry) entry.root.visible = false;
    }
    visibleProps = replaceRoom ? [] : requested.filter(id => !active.anchors.has(id));
    for (const id of visibleProps) {
      if (!props.has(id)) props.set(id, buildProp(k, propsRoot, id));
      const entry = props.get(id);
      if (!entry) continue;
      entry.root.visible = true;
      entry.update?.(context);
    }
    updateTables(tables, visibleProps, set);
    return { replaceRoom };
  }

  function anchor(id, target) {
    if (!root.visible || !active || typeof id !== 'string') return false;
    const alias = alternateAnchors[id];
    const landmark = active.anchors.get(id) ?? active.anchors.get(alias);
    if (landmark?.landmark.visible) {
      target.copy(landmark.offset);
      landmark.landmark.localToWorld(target);
      return true;
    }
    const prop = props.get(id) ?? props.get(alias);
    if (prop?.root.visible) {
      target.copy(prop.offset);
      prop.root.localToWorld(target);
      return true;
    }
    if (!independentSets.has(set) && fixed[id]) {
      target.fromArray(fixed[id]);
      return true;
    }
    return false;
  }

  function mark(id, role, target) {
    if (!root.visible || id === 'offscreen') return false;
    const point = set === 'ship-galley' && (id === 'center-left' || id === 'center-right' || id === 'left' || id === 'right' || id === 'window')
      ? roleMarks[set][role] : marks[set]?.[id] ?? roleMarks[set]?.[role];
    if (!point) return false;
    target.fromArray(point);
    return true;
  }

  function dispose() {
    root.removeFromParent();
    k.dispose();
    sets.clear();
    props.clear();
  }

  root.visible = false;
  return { update, anchor, mark, dispose };
}
