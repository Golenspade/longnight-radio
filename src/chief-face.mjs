import presets from './chief-expression-presets.json' with { type: 'json' };

// Linear eyelid, brow, iris and lip shape keys live on the corresponding
// surface only. GLTFLoader.clone creates independent influences per actor.
function targetWeights(preset) {
  const [UpperL, UpperR, Lower, Slant] = preset.eyes;
  const [BrowL, BrowR, BrowKnit, Arch] = preset.brows;
  const [Gap, Smile, Width, Smirk, Shift] = preset.mouth;
  const [GazeX, GazeY] = preset.gaze;
  return { UpperL, UpperR, Lower, Slant, BrowL, BrowR, BrowKnit, Arch,
    Gap, Smile, Width, Smirk, Shift, GazeX, GazeY };
}

const faces = Object.fromEntries(Object.entries(presets)
  .map(([id, preset]) => [id, targetWeights(preset)]));

export function bindChiefFace(model) {
  const channels = [];
  model.traverse(mesh => {
    for (const [key, index] of Object.entries(mesh.morphTargetDictionary ?? {})) {
      channels.push({ key, index, influences: mesh.morphTargetInfluences });
    }
  });
  const weights = { ...faces.normal };
  let previousTime;
  return (pose, time = 0, active = false) => {
    const target = Object.hasOwn(faces, pose) ? faces[pose] : faces.normal;
    // Deterministic still frames and reduced motion have no saccades or speech.
    const elapsed = previousTime == null ? Infinity : time - previousTime;
    const blend = !time || elapsed <= 0 || elapsed > .4 ? 1 : 1 - Math.exp(-elapsed * 17);
    previousTime = time;
    for (const key in target) weights[key] += (target[key] - weights[key]) * blend;
    const phase = time % 4.17;
    const blink = pose === 'blink' ? 1 : !time || phase < 3.88 ? 0
      : Math.max(0, Math.min(1, (phase - 3.88) / .084, (4.105 - phase) / .13));
    // Separate lip timing from the blink; keep long vowels open and close
    // between syllables. The still sample at time zero is the portrait pose.
    const syllable = Math.max(0, Math.sin(time * 13.1) + .42 * Math.sin(time * 22.4));
    const speech = active && time > 0 ? Math.min(.21, .15 * syllable) : 0;
    const glance = active && time > 0 ? .075 * Math.sin(time * 1.7) : 0;
    for (const { key, index, influences } of channels) {
      let value = weights[key] ?? 0;
      if (key === 'CloseL' || key === 'CloseR') {
        const upper = weights[key === 'CloseL' ? 'UpperL' : 'UpperR'];
        value = blink + (1 - blink) * Math.max(0, -upper);
      }
      if (key === 'UpperL' || key === 'UpperR') value = Math.max(0, value);
      if (key === 'UpperL' || key === 'UpperR' || key === 'Lower' || key === 'Slant') value *= 1 - blink;
      if (key === 'Gap') value += speech * (1 - value);
      if (key === 'GazeX') value += glance * (1 - Math.abs(value));
      influences[index] = value;
    }
  };
}
