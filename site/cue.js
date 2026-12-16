// The title is a subtitle cue. Subtitles don't fade or slide: a player shows the whole line on
// one video frame and it's simply there. This plays the page like a reel at 24 fps and cuts the
// title in on a frame boundary at its cue-in timecode.
//
// Timing follows broadcast and streaming subtitle practice (e.g. Netflix's timed-text guide):
//   - the cue lands on the 24 fps frame grid, never between frames;
//   - in and out are cuts, with no fade, no slide, no typewriter;
//   - the clock starts on the first frame the picture can actually be seen: fonts loaded (so
//     the line never appears in a fallback face) and the tab visible (a reel doesn't play to
//     an empty room). A tab opened in the background holds its cue until you look at it.
//
// The title stays in the accessibility tree the whole time (opacity, not display/visibility),
// so screen readers announce it on load. `?still` shows it at once, for screenshots.

const FPS = 24;
const CUE_IN = '00:00:01:00'; // HH:MM:SS:FF, from the first visible frame

const frames = (tc) => {
  const [h, m, s, f] = tc.split(':').map(Number);
  return ((h * 60 + m) * 60 + s) * FPS + f;
};

const root = document.documentElement;
const show = () => {
  root.classList.remove('cue-pending');
  performance.mark('cue-in');
};

const visible = () => new Promise((resolve) => {
  if (document.visibilityState === 'visible') return resolve();
  const on = () => {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', on);
    resolve();
  };
  document.addEventListener('visibilitychange', on);
});

const frame = () => new Promise(requestAnimationFrame);

async function play() {
  clearTimeout(window.cueFailsafe);
  if (!root.classList.contains('cue-pending')) return;
  if (new URLSearchParams(location.search).has('still')) return show();

  await document.fonts.load('500 1em "FT Basic Space"', 'Basic Space Los Angeles');
  await document.fonts.ready;
  await visible();
  const t0 = await frame(); // 00:00:00:00, the first frame the viewer sees
  performance.mark('cue-clock', { startTime: t0 });

  const frameMs = 1000 / FPS;
  const due = t0 + frames(CUE_IN) * frameMs;

  // A requestAnimationFrame callback draws the frame the display shows one refresh later. Cut on
  // the first refresh that reaches the screen at or after the cue, as a player does when a 24 fps
  // frame meets a 60, 120 or 144 Hz display: never early, at most one refresh late.
  let prev = t0;
  for (;;) {
    const now = await frame();
    const refresh = Math.min(now - prev, frameMs);
    prev = now;
    if (now + refresh >= due) return show();
  }
}

play().catch(show);
