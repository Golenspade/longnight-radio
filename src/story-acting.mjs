import { MathUtils, Quaternion, Vector3 } from 'three';
import { actorPosition, stageFocus } from './story-camera.mjs';

// Shoulder flexion reaches toward +Z. Spread is signed against each shoulder's
// own x position because the human and jelly rigs name left/right differently.
// Tuples: head nod, body pitch, dominant reach/spread, other reach/spread.
const gestures = {
  point: [-.05,.08,1.32,.33,.18,.06], listen: [.11,-.03,.22,.06,.13,.07],
  operate: [.21,.15,.91,.23,.69,.18], inspect: [.18,.19,.71,.14,.35,.12],
  reach: [.02,.13,1.20,.22,.25,.12], offer: [.03,.10,1.23,.14,.48,.09],
  drink: [-.22,-.08,1.85,-.25,.20,.11], write: [.25,.13,1.05,-.16,1.18,-.20],
  'close-book': [.28,.07,.92,-.21,1.0,-.22], knock: [-.03,.11,1.55,.12,.22,.1],
  tap: [.08,.10,1.18,.15,.28,.09], 'rub-head': [.11,.14,1.44,.30,.19,.08],
  applaud: [-.05,-.02,1.07,-.32,1.07,-.32], flinch: [-.18,-.13,.90,.55,1.04,.43],
  stagger: [.22,.14,.52,.43,.84,.47], brace: [.16,.21,.78,.28,1.08,.27],
  lift: [-.16,-.07,1.57,-.17,1.47,-.17], lean: [.09,.17,.33,.20,.14,.08],
  'look-down': [.31,.045,.14,.08,.21,.09], 'remove-headphones': [.10,.02,1.97,-.05,1.95,-.05],
  'pinky-promise': [-.05,.10,1.19,.32,.25,.07], pack: [.28,.13,.85,.19,.65,.12],
  sneak: [.06,.16,.48,-.08,.71,.12], unfold: [.15,.10,1.04,.43,1.10,.41],
  eat: [.09,.06,1.76,-.25,.95,-.18], stir: [.20,.14,1.21,-.10,.61,.12],
  wave: [-.08,-.02,2.10,.61,.16,.10], peek: [-.04,.03,.43,.18,.36,.10],
  'sit-back': [.04,-.19,.2,.15,.25,.15], collapse: [.36,.27,.05,.34,.12,.35],
  enter: [-.03,.05,.28,.13,.35,.14], exit: [.04,.05,.36,.16,.22,.12],
};
const equipmentInserts = new Set(['spectrum', 'scope', 'screen', 'photo-wall', 'backup-meter', 'status-bars']);
const gaze = new Vector3(), origin = new Vector3();
const forward = new Vector3(), hand = new Vector3(), desiredRotation = new Quaternion();

export function placeActor(member, role, shot, sets, context, step) {
  const player = shot.actors?.[role];
  const root = member.root;
  const dropped = role === 'rookie' && shot.set === 'desiccated' && context.phase >= .5;
  const insert = !context.direction.passive && shot.camera === 'detail' && equipmentInserts.has(shot.focus);
  const shown = Boolean(player && player.visible !== false && player.mark !== 'offscreen' && !dropped && !insert);
  const wasOnStage = root.visible && root.userData.directed;
  root.visible = shown;
  root.userData.directed = true;
  if (!shown) return false;
  actorPosition(shot, sets, role, origin);
  const t = MathUtils.smoothstep(context.phase, 0, 1);
  // Entries and exits travel through the intended side of the frame. Static
  // and reduced-motion viewers see the composed pose without the traverse.
  const side = origin.x < 0 ? -1 : 1;
  if (player.action === 'enter') origin.x += side * (1 - t) * 1.7;
  if (player.action === 'exit' && context.motion) origin.x += side * t * 1.7;
  if (player.action === 'sneak') origin.z += t * .42;
  if (player.action === 'peek') origin.x += side * .16 * (1 - t);
  root.position.lerp(origin, wasOnStage ? step : 1);
  root.scale.setScalar(1);
  const directedGaze = player.look && player.look !== role && stageFocus(shot, sets, player.look, gaze);
  const yaw = directedGaze ? Math.atan2(gaze.x - origin.x, Math.max(.44, gaze.z - origin.z))
    : -.10 * side;
  const turn = shot.set === 'empty-station' && player.look === 'window' ? -2.85
    : shot.cg === 'develop-check' ? (role === 'chief' ? -.50 : .39) : MathUtils.clamp(yaw,-.82,.82);
  root.rotation.y = MathUtils.lerp(root.rotation.y, turn, wasOnStage ? step : 1);
  root.userData.action = player.action ?? '';
  root.userData.pose = player.pose ?? '';
  return true;
}

export function articulate({ figure, head, leftArm, rightArm, slate, spanner, role, stand, context, shot, sets }) {
  const action = stand.action, shape = gestures[action];
  if (!shape) return;
  const [nod, lean, reach, spread, support, supportSpread] = shape;
  const t = MathUtils.smoothstep(context.phase, 0, 1);
  const wave = context.motion ? Math.sin(context.seconds * 5.8) : .48;
  const beat = context.motion ? Math.sin(context.seconds * 3.3) : .30;
  const travel = context.motion ? Math.sin(Math.PI * t) : 0;
  const strength = context.motion && !context.cut ? .38 + .62 * MathUtils.smoothstep(context.phase,0,.27) : 1;
  const towardsRight = stand.look && stageFocus(shot, sets, stand.look, gaze)
    ? gaze.x > figure.parent.position.x : role !== 'chief';
  const dominant = (leftArm?.position.x > 0) === towardsRight ? leftArm : rightArm;
  const other = dominant === leftArm ? rightArm : leftArm;
  function arm(node, flex, opening) {
    if (!node) return;
    node.rotation.x = -flex * strength;
    node.rotation.z = Math.sign(node.position.x) * opening * strength;
  }
  arm(dominant,reach,spread);
  arm(other,support,supportSpread);
  figure.rotation.x = lean * strength;
  if (head) {
    head.rotation.x = nod * strength;
    head.rotation.y = (towardsRight ? 1 : -1) * (action === 'peek' ? .24 : .08);
  }
  switch (action) {
    case 'knock': case 'tap': case 'write': case 'operate': case 'stir':
      if (dominant) {
        dominant.rotation.x -= wave * (action === 'knock' ? .34 : .14);
        dominant.rotation.z += beat * (action === 'stir' ? .27 : .07);
      }
      break;
    case 'applaud': case 'unfold':
      for (const node of [leftArm,rightArm]) if (node) node.rotation.z += Math.sign(node.position.x) * (action === 'applaud' ? .20 * wave : .22 * t);
      break;
    case 'rub-head': case 'wave': case 'eat':
      if (dominant) dominant.rotation.z += wave * (action === 'wave' ? .28 : .13);
      break;
    case 'flinch': case 'brace': figure.position.z -= .18 * travel; break;
    case 'stagger': figure.rotation.z += .17 + .10 * beat; break;
    case 'peek': figure.rotation.z += towardsRight ? -.22 : .22; break;
    case 'sit-back': figure.position.z -= .21 * t; figure.position.y -= .13 * t; break;
    case 'sneak': figure.position.y -= .13 + .025 * wave; break;
    case 'enter': case 'exit': figure.rotation.z += .05 * wave * travel; break;
    case 'collapse': figure.position.y -= .29 * t; figure.rotation.z += .56 * t; break;
  }
  if (slate) slate.visible = action === 'write' || action === 'close-book' || action === 'inspect';
  if (spanner) spanner.visible = action === 'operate' || action === 'brace';
  // Align the actual shoulder-to-palm vector with the other actor's head.
  // This keeps the hand in contact when a taller chief leans over a jelly cat.
  if (dominant && (action === 'tap' || action === 'rub-head') && shot.actors[stand.look]) {
    stageFocus(shot, sets, stand.look, gaze);
    gaze.y += .32;
    if (shot.cg === 'develop-check') {
      gaze.y += .035;
      gaze.z += .23;
    }
    gaze.x += Math.sign(figure.parent.position.x - gaze.x) * .19;
    dominant.parent.worldToLocal(gaze);
    forward.copy(gaze).sub(dominant.position).normalize();
    if (role === 'chief') hand.set(Math.sign(dominant.position.x) * .27,-1.75,.10);
    else hand.set(Math.sign(dominant.position.x) * .11,-.79,.13);
    hand.normalize();
    desiredRotation.setFromUnitVectors(hand, forward);
    dominant.quaternion.slerp(desiredRotation, strength);
  }
  return dominant;
}
