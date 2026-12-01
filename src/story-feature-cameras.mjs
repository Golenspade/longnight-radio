// Coordinates use the scenery's physical marks. Eyes and targets are separate
// tracks so, for example, the stranded cat stays in frame as the ship recedes.
const flights = {
  dehydrated: {
    'pv-1': [[-3.50,2.01,3.76], [-2.10,1.01,1.91], [-2.74,2.46,3.42], [-2.21,.05,2.01], 43],
    cg: [[-2.81,2.07,3.42], [-2.23,.02,2.02], null, null, 38],
  },
  bad: {
    'pv-1': [[2.18,2.13,5.58], [-.13,1.48,-.42], [3.84,2.69,6.72], [-.31,1.35,-.58], 45],
    'pv-2': [[1.53,1.51,3.40], [.05,1.38,-1.67], [1.12,1.34,2.54], [.10,1.33,-1.65], 42],
    'pv-3': [[-1.0,1.59,5.88], [-.76,1.63,-2.55], [-2.90,1.96,8.24], [.14,2.21,-4.64], 42],
    cg: [[.65,1.56,-.90], [-.47,1.57,-4.16], null, null, 51],
  },
  normal: {
    'pv-1': [[-2.96,2.30,6.28], [-1.18,1.42,-.97], [-1.37,1.82,5.86], [0,1.27,-.76], 43],
    'pv-2': [[2.51,2.60,6.45], [.30,1.47,-2.10], [1.79,1.90,5.63], [.18,1.46,-1.91], 43],
    'pv-3': [[-3.00,1.18,2.43], [-.36,1.41,-1.73], [-3.74,2.76,1.26], [.14,2.54,-2.59], 47],
  },
  true: {
    'pv-1': [[2.08,4.71,8.70], [-.70,1.26,-2.14], [3.11,4.40,8.23], [.25,2.67,-2.55], 36],
    'pv-2': [[-.23,2.58,5.52], [0,1.14,-.16], [-.08,2.51,4.86], [0,1.26,-.14], 43],
    'pv-3': [[.18,2.61,2.99], [0,.74,.09], [.12,2.05,1.99], [0,.72,.092], 35],
    cg: [[.20,2.14,6.79], [.04,1.40,.02], null, null, 40],
  },
};

const development = [[1.84,1.93,5.48], [1.73,1.81,2.10], null, null, 39];
const nightPhoto = [[-1.85,2.72,-3.13], [-1.21,2.94,-6.92], null, null, 47];
const lightPhoto = [[-1.17,1.73,1.75], [-2.33,1.35,-.36], null, null, 35];
const photoBoard = [[.24,3.17,-.42], [.019,3.08,-2.74], null, null, 44];

export function composeFeature(shot, context, aspect, eye, aim) {
  const d = context.direction;
  let track = d.ending && !d.subshot && flights[d.ending]?.[d.beat];
  if (shot.cg === 'develop-check') track = development;
  else if (d.chapter === 2 && d.scene === 2 && ['photo-frame','photo-selected'].includes(d.cue || d.beat)) {
    track = shot.focus === 'station-lights' ? lightPhoto : nightPhoto;
  } else if (d.chapter === 10 && d.scene === 4 && shot.focus === 'photo-wall') track = photoBoard;
  if (!track) return null;
  const [from, look, to, endLook, fov] = track;
  const t = context.phase * context.phase * (3 - 2 * context.phase);
  eye.fromArray(from);
  aim.fromArray(look);
  if (to) {
    eye.set(from[0] + (to[0]-from[0])*t, from[1] + (to[1]-from[1])*t, from[2] + (to[2]-from[2])*t);
    aim.set(look[0] + (endLook[0]-look[0])*t, look[1] + (endLook[1]-look[1])*t, look[2] + (endLook[2]-look[2])*t);
  }
  const widthGate = track === development ? 1.40 : .95;
  if (aspect < widthGate) eye.sub(aim).multiplyScalar(widthGate/aspect).add(aim);
  return fov;
}
