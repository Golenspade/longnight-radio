export function videoShotIndex(shots, time, duration) {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  for (let index = shots.length - 1; index > 0; index -= 1) {
    const cut = shots[index].videoStart ?? duration * index / shots.length;
    if (time >= cut) return index;
  }
  return 0;
}

export function pvShotCue(shot, videoShowing) {
  return !videoShowing && Object.hasOwn(shot, 'fallbackSfx') ? shot.fallbackSfx : shot.sfx;
}
