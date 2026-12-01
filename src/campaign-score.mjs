// The desk radio and foreground recordings take priority over the room soundtrack.
const rooms = ['shift', 'shift', 'counter', 'shift', 'pressure', 'counter', 'pressure', 'storm', 'contact', 'pressure', 'flight'];
// Review failure excerpt by 爱尔兰精灵宝, selected by the script author.
export const reviewFailureTrack = {
  id: 'BV12pHq6BEnc', source: 'https://www.bilibili.com/video/BV12pHq6BEnc/',
  title: '羽啾地雷属性大爆发，给妹妹吓得自爆了', credit: '爱尔兰精灵宝',
};
const finalRooms = { normal: 'flight', true: 'hearth', bad: 'empty', dehydrated: 'empty' };

export function createCampaignScore() {
  const music = new Audio();
  music.loop = true;
  music.preload = 'none';
  let source = '';
  let retryAt = 0;
  let previousScene = null;
  let sceneCue;
  let leadIn;
  let leadInDeadline = 0;
  let leadInPaused = false;

  music.addEventListener('pause', () => {
    if (leadIn && music.currentSrc.includes('#t=') && music.currentTime >= leadIn - .02) leadInPaused = true;
  });

  function update({ chapter, enabled, duck, reviewRemaining, failedReview, withdrawal, ending, shop, sceneId, cue, bgmLeadIn }) {
    const sceneChanged = sceneId !== previousScene;
    const startingLeadIn = bgmLeadIn && (sceneChanged || !leadIn);
    leadIn = bgmLeadIn;
    if (sceneChanged) sceneCue = undefined;
    previousScene = sceneId;
    if (cue) sceneCue = cue;
    if (startingLeadIn || !enabled) leadInDeadline = 0;
    if (startingLeadIn) {
      source = '';
      leadInPaused = false;
    }
    if (!enabled || sceneCue === 'silence') {
      if (!music.paused) music.pause();
      return false;
    }
    const sceneRooms = { 'jinrai-song': 'storm', soft: 'hearth', 'deep-space-piano': 'contact', 'tech-shop': 'counter', 'observatory-daily': 'shift' };
    const room = finalRooms[ending] ?? sceneRooms[sceneCue] ?? (failedReview ? 'pressure' : shop ? 'counter' : rooms[chapter]);
    let path = 'score/' + (room ?? 'shift');
    if (withdrawal && !ending) path = 'receiver/official-withdrawal';
    if (sceneCue === reviewFailureTrack.id || failedReview) path = 'score/' + reviewFailureTrack.id;
    // Let the media element cut the excerpt without waiting for the game render loop.
    const track = path + '.m4a' + (leadIn ? `#t=0,${leadIn}` : '');
    if (source !== track) {
      source = track;
      music.loop = !leadIn;
      music.src = new URL(import.meta.env.BASE_URL + 'assets/radio/' + track, location.href).href;
      retryAt = 0;
    }
    const now = performance.now();
    if (leadIn) {
      // Give playback time to start, while allowing dialogue through if the browser blocks the cue.
      leadInDeadline ||= now + 15000;
      if (leadInPaused || music.error || now >= leadInDeadline) {
        music.pause();
        return true;
      }
      if (music.currentTime >= leadIn) {
        music.pause();
        return false;
      }
    }
    music.volume = duck ? 0.012 : .26;
    music.playbackRate = !ending && reviewRemaining != null && reviewRemaining > 0 && reviewRemaining <= 30 ? 1.13 : 1;
    if (music.paused && now >= retryAt) {
      retryAt = now + 1500;
      void music.play().catch(() => {});
    }
    return false;
  }
  return { update };
}
