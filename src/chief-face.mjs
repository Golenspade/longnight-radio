import presets from './chief-expression-presets.json' with { type: 'json' };

function targetWeights(preset) {
  const [UpperL, UpperR, Lower, Slant] = preset.eyes;
  const [BrowL, BrowR, BrowKnit, Arch] = preset.brows;
  const [Gap, Smile, Width, Smirk, Shift] = preset.mouth;
  const [GazeX, GazeY] = preset.gaze;
  const [Round, Press, Teeth, Cheek] = preset.articulation ?? [0, 0, 0, 0];
  return { UpperL, UpperR, Lower, Slant, BrowL, BrowR, BrowKnit, Arch,
    Gap, Smile, Width, Smirk, Shift, GazeX, GazeY, Round, Press, Teeth, Cheek };
}

const faces = Object.fromEntries(Object.entries(presets).map(([id, p]) => [id, targetWeights(p)]));
// Eyes lead the change of attention. The brow and lip corners take longer to settle.
// Values are angular frequencies for critically damped springs in seconds.
const rates = { GazeX: 32, GazeY: 30, UpperL: 24, UpperR: 24, Lower: 22,
  Gap: 23, Round: 23, Press: 24, Teeth: 21, Smile: 14, Smirk: 15, Cheek: 13, Voice: 22 };

function ease(t) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}
function blinkAt(t) {
  if (t < 0 || t >= .227) return 0;
  return ease(t / .077) * (1 - ease((t - .090) / .137));
}

// A short speaking phrase with a rest between clauses. Rounded and spread vowels
// have different profiles even when they have the same jaw opening.
function syllable(t, center, radius) {
  return ease(1 - Math.abs(t - center) / radius);
}

export function bindChiefFace(model) {
  const channels = [];
  model.traverse(mesh => {
    for (const [key, index] of Object.entries(mesh.morphTargetDictionary ?? {})) {
      channels.push({ key, index, influences: mesh.morphTargetInfluences });
    }
  });
  const weights = { ...faces.normal, Voice: 0 };
  const velocity = Object.fromEntries(Object.keys(weights).map(key => [key, 0]));
  let previousTime, speakingTime = 0;
  return (pose, time = 0, active = false) => {
    const target = Object.hasOwn(faces, pose) ? faces[pose] : faces.normal;
    const still = !Number.isFinite(time) || time <= 0;
    // UI events can run between a browser's frame timestamp and its animation callback.
    if (!still && time < previousTime && previousTime - time < .20) time = previousTime;
    const reset = still || previousTime === undefined || previousTime > time;
    const dt = reset ? 0 : Math.min(.08, time - previousTime);
    previousTime = still ? undefined : time;
    for (const key in weights) {
      const goal = key === 'Voice' ? Number(active && !still) : target[key];
      if (reset) {
        weights[key] = goal;
        velocity[key] = 0;
      } else if (dt > 0) {
        const omega = rates[key] ?? 18;
        const delta = weights[key] - goal;
        const impulse = velocity[key] + omega * delta;
        const decay = Math.exp(-omega * dt);
        weights[key] = goal + (delta + impulse * dt) * decay;
        velocity[key] = (velocity[key] - omega * impulse * dt) * decay;
      }
    }
    if (still || (!active && weights.Voice < .01)) speakingTime = 0;
    else speakingTime += dt;
    const phase = speakingTime % 1.72;
    const open = weights.Voice * (.30 * syllable(phase, .19, .15) + .24 * syllable(phase, .48, .14)
      + .32 * syllable(phase, .88, .19) + .15 * syllable(phase, 1.14, .09));
    const round = weights.Voice * .30 * syllable(phase, .84, .20);
    const spread = weights.Voice * .19 * syllable(phase, .46, .15);
    const cycle = still ? 0 : time % 8.7;
    const glance = still ? 0 : weights.Voice * .055 * Math.sin(time * 1.65);
    for (const { key, index, influences } of channels) {
      const lidTime = cycle - (key.endsWith('R') ? .009 : 0);
      const blink = Math.max(blinkAt(lidTime - 3.86), blinkAt(lidTime - 7.44));
      let value = weights[key] ?? 0;
      if (key === 'CloseL' || key === 'CloseR') {
        const upper = weights[key === 'CloseL' ? 'UpperL' : 'UpperR'];
        value = blink + (1 - blink) * Math.max(0, -upper);
      } else if (key === 'UpperL' || key === 'UpperR') value = Math.max(0, value) * (1 - blink);
      else if (key === 'Lower' || key === 'Slant') value *= 1 - blink;
      else if (key === 'Gap') value += open * (1 - value) * (1 - .75 * weights.Press);
      else if (key === 'Round') value += round * (1 - value);
      else if (key === 'Width') value += (spread - round * .45) * (1 - Math.abs(value));
      else if (key === 'Press') value *= 1 - open;
      else if (key === 'GazeX') value += glance * (1 - Math.abs(value));
      influences[index] = Math.max(-1, Math.min(1, value));
    }
  };
}
