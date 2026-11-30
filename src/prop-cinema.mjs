// One player and one sound track per action. The browser owns A/V sync and volume.
export function createPropCinema() {
  const dialog = document.querySelector('#prop-cinema');
  const video = dialog.querySelector('video');
  const caption = dialog.querySelector('output');
  const finish = dialog.querySelector('button');
  const resultBeat = {
    electrolyte: 3.38, 'virtual-b': 2.33, 'ice-fu': 2.50, 'verdict-chart': 2.42, 'lotus-sticks': 3.62,
    'friends-chu': 3.0, 'fault-lamp': 1.71, 'summer-spirit': 2.67, guidebook: 2.08,
    'butter-latte': 2.38, 'foil-hat': 1.96, 'foil-hat-burnt': 2.46,
    'clam-noodles': 2.17, 'eat-clam-noodles': 2.63, 'drive-30tb': 2.63,
  };
  let onFinish, receiptText;
  video.addEventListener('timeupdate', () => {
    if (dialog.open && video.currentTime >= resultBeat[video.dataset.action] && caption.textContent !== receiptText) {
      caption.textContent = receiptText;
    }
  });
  function close() { if (dialog.open) dialog.close(); }
  video.addEventListener('ended', close);
  document.addEventListener('visibilitychange', () => { if (document.hidden && dialog.open) video.pause(); });
  finish.addEventListener('click', close);
  dialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    const done = onFinish;
    onFinish = null;
    done?.();
  });
  video.addEventListener('error', () => {
    if (dialog.open) caption.textContent = '动画未能载入，可以返回游戏。';
  });
  return {
    get playing() { return dialog.open; },
    show({ action, receipt }, sound, reduced, done) {
      if (dialog.open) return;
      onFinish = done;
      video.muted = !sound;
      video.src = new URL('./assets/prop-actions/' + action + '.mp4', document.baseURI).href;
      video.dataset.action = action;
      video.setAttribute('aria-label', receipt);
      receiptText = receipt;
      caption.textContent = '';
      dialog.showModal();
      if (!reduced) video.play().catch(() => { /* Native play remains available. */ });
    },
  };
}
