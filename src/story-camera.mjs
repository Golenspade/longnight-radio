import * as THREE from 'three';
import { composeFeature } from './story-feature-cameras.mjs';

const eyeHeight = { rookie: 1.01, mentor: 2.36, tech: 1.56, chief: 2.76 };
const roomMarks = {
  left: [-2.12, 1.42], 'center-left': [-.78, 1.63], center: [0, 1.43],
  'center-right': [.78, 1.65], right: [2.06, 1.48], door: [-4.65, .52],
  console: [-1.35, 1.48], counter: [1.46, .11], window: [.22, -3.41],
  floor: [-1.55, 1.54], hatch: [-1.2, -.82], stove: [0, .92],
};
const roomFocus = {
  door: [-5.96, 1.63, .12], window: [0, 2.64, -4.70], console: [.20, 1.12, .51],
  screen: [.20, 1.43, .39], power: [-.60, 1.01, 1.45], relay: [.20, 1.01, 1.45],
  array: [1.00, 1.01, 1.45], desk: [-2.65, 1.12, .12], floor: [-1.55, .22, 1.54],
  radio: [-2.0, 1.30, 1.12], counter: [0, 1.06, -1.38], hatch: [0, 1.55, -2.20],
  ship: [0, 1.45, -1.30], stove: [0, .66, .02],
  spectrum: [-.27, 1.76, .49], 'status-bars': [-1.33, 1.12, 1.24],
  water: [-1.36, 1.10, 1.24], san: [-1.23, 1.10, 1.24], stability: [-1.10, 1.10, 1.24],
  bag: [-2.53, 1.10, .20], 'backup-meter': [1.17, 1.79, .52],
  'photo-wall': [0, 2.9, -2.88], 'bottle-note': [-2.65, 1.11, .12],
};

export function actorMark(sets, mark, role, out) {
  if (sets.mark?.(mark, role, out)) return out;
  const [x, z] = roomMarks[mark] ?? roomMarks[role === 'rookie' ? 'left' : 'right'];
  return out.set(x, -.098, z);
}

const partner = new THREE.Vector3();
const closeContact = new Set(['tap', 'rub-head', 'pinky-promise']);
export function actorPosition(shot, sets, role, out) {
  if (shot.cg === 'develop-check') {
    if (role === 'chief') return out.set(2.66, -.39, 2.11);
    if (role === 'rookie') return out.set(.66, .35, 2.22);
  }
  const who = shot.actors[role];
  actorMark(sets, who.mark, role, out);
  const other = shot.actors[who.look];
  if (closeContact.has(who.action) && other && other.visible !== false && other.mark !== 'offscreen') {
    actorMark(sets, other.mark, who.look, partner);
    const dx = out.x - partner.x;
    if (Math.abs(dx) > .88) {
      if (other.look === role && closeContact.has(other.action)) {
        out.x = (out.x + partner.x) * .5 + Math.sign(dx) * .44;
        out.z = (out.z + partner.z) * .5;
      } else {
        out.x = partner.x + Math.sign(dx) * .88;
        out.z = partner.z + .10;
      }
    }
  }
  return out;
}

export function stageFocus(shot, sets, id, out) {
  const actor = shot.actors?.[id];
  if (actor && actor.visible !== false && actor.mark !== 'offscreen') {
    actorPosition(shot, sets, id, out);
    out.y += eyeHeight[id];
    return true;
  }
  if (sets.anchor?.(id, out)) return true;
  if (Object.hasOwn(roomFocus, id)) { out.fromArray(roomFocus[id]); return true; }
  return false;
}

// Film gates specify a vertical span in world units. Ensemble shots additionally
// fit both horizontal extremes so a portrait viewport keeps the two outer actors.
const frames = {
  wide: [4.15, .44, .22], group: [3.28, .25, .10], 'two-shot': [2.88, .23, .12],
  medium: [2.00, .20, .10], close: [1.25, .12, .08], detail: [1.06, .22, .38],
  overhead: [2.60, .08, 1.30], low: [2.58, .39, -.10], profile: [1.83, 1.08, .12],
  'over-shoulder': [2.36, .68, .16],
};
export function createShotCamera() {
  const point = new THREE.Vector3();
  const bounds = new THREE.Box3();
  return function compose(shot, sets, context, aspect, eye, aim) {
    const feature = composeFeature(shot, context, aspect, eye, aim);
    if (feature != null) return feature;
    const ensemble = ['wide', 'group', 'two-shot'].includes(shot.camera);
    const [height, baseYaw, basePitch] = frames[shot.camera] ?? frames.medium;
    const hasFocus = stageFocus(shot, sets, shot.focus, aim);
    let spanX = 0, spanY = height;
    if (ensemble) {
      bounds.makeEmpty();
      for (const [role, player] of Object.entries(shot.actors ?? {})) {
        if (player.visible === false || player.mark === 'offscreen') continue;
        actorPosition(shot, sets, role, point);
        bounds.expandByPoint(point);
        point.y += eyeHeight[role] + .52;
        bounds.expandByPoint(point);
      }
      if (hasFocus) bounds.expandByPoint(aim);
      if (!bounds.isEmpty()) {
        bounds.getCenter(aim);
        bounds.getSize(point);
        spanX = point.x + 1.75;
        spanY = Math.max(spanY, point.y * 1.12);
      } else if (!hasFocus) aim.set(0, 1.50, -.6);
    } else if (!hasFocus) aim.set(.20, 1.30, .58);
    if (!ensemble && ['chief','mentor','rookie','tech'].includes(shot.focus)) {
      if (shot.camera === 'medium') aim.y -= .41;
      if (shot.camera === 'close') aim.y -= .075;
    }
    const fov = shot.camera === 'wide' ? 40 : shot.camera === 'detail' ? 30 : 35;
    const p = THREE.MathUtils.smoothstep(context.phase, 0, 1);
    let range = Math.max(spanY, spanX / aspect) * .56 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
    // Isolated objects also need their horizontal shape intact on tall screens.
    if (!ensemble) range *= Math.max(1, .89 / aspect);
    let yaw = baseYaw * (aim.x > 0 ? 1 : -1), pitch = basePitch;
    switch (shot.move) {
      case 'push': range *= 1.25 - .25 * p; break;
      case 'pull': range *= .90 + .27 * p; break;
      case 'pan-left': aim.x += (1 - p) * .86; yaw += (1 - p) * .09; break;
      case 'pan-right': aim.x -= (1 - p) * .86; yaw -= (1 - p) * .09; break;
      case 'tilt-up': aim.y -= (1 - p) * .72; break;
      case 'tilt-down': aim.y += (1 - p) * .67; break;
      case 'track': yaw += (p - .5) * .34; aim.x += (p - .5) * .26; break;
      case 'rack': range *= 1 + .10 * (1 - p); aim.y += .32 * (1 - p); break;
      case 'orbit': yaw += (p - .5) * .91; break;
      case 'shake':
        if (context.motion) yaw += .019 * (1 - p) * Math.sin(context.seconds * 25);
        break;
    }
    const r = range * Math.cos(pitch);
    eye.set(aim.x + r * Math.sin(yaw), aim.y + range * Math.sin(pitch), aim.z + r * Math.cos(yaw));
    eye.y = Math.max(.22, eye.y);
    return fov;
  };
}
