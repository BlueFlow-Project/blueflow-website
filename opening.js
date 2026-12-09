import { t } from './language.js?v=20261209r2';

const opening = document.querySelector('.opening');
const stage = document.querySelector('.opening-stage');
const copy = document.querySelector('.opening-copy');
const pills = document.querySelector('.opening-pills');
const controls = document.querySelector('.opening-bottom');
const atlas = document.querySelector('.atlas-shell');
const film = document.querySelector('#opening-film');
const toggle = document.querySelector('#opening-playback');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.min(1, Math.max(0, value));
const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
let userPaused = reducedMotion.matches;
let onScreen = false;
let wasVisible = false;
let pendingFrame = false;
let playRequest = 0;
let requestId = 0;
let waiting = film.readyState < 3;
let blocked = false;
let startupTimer;
let recoveryUsed = false;

film.muted = true;
film.defaultMuted = true;
film.autoplay = !reducedMotion.matches;
if (userPaused) film.pause();

function restartAtCover() {
  if (film.readyState < 1 || film.currentTime <= .02) return;
  // The poster and the opening frames use the same panorama. Hide the previous
  // decoded frame while seeking, including when a page returns from history.
  film.classList.add('is-resetting');
  film.currentTime = 0;
}

function wantsPlayback() {
  return !document.hidden && onScreen && !userPaused;
}

function revealFrame() {
  if (!film.seeking && film.readyState >= 2) film.classList.remove('is-resetting');
}

function syncPlaybackLabel() {
  const state = film.dataset.sourcePending === 'true' ? 'loading' : film.error ? 'error' : !wantsPlayback() || blocked ? 'paused' :
    waiting || film.readyState < 3 || film.paused || film.seeking ? 'loading' : 'playing';
  film.dataset.playbackState = state;
  const key = {error:'retryFilm', paused:'playFilm', loading:'loadingFilm', playing:'pauseFilm'}[state];
  toggle.querySelector('.playback-icon').textContent = state === 'playing' ? 'Ⅱ' : state === 'loading' ? '◌' : '▷';
  toggle.querySelector('.playback-label').textContent = t(key);
  toggle.setAttribute('aria-label', t(key + 'Label'));
  toggle.setAttribute('aria-busy', String(state === 'loading'));
}

function syncPlayback() {
  if (film.dataset.sourcePending === 'true') { syncPlaybackLabel(); return; }
  if (!wantsPlayback()) {
    ++requestId;
    playRequest = 0;
    if (!film.paused) film.pause();
    syncPlaybackLabel();
    return;
  }
  revealFrame();
  if (!film.paused || playRequest || film.error) { syncPlaybackLabel(); return; }
  const id = ++requestId;
  playRequest = id;
  blocked = false;
  film.play().then(() => {
    if (id !== requestId) return;
    if (!wantsPlayback()) film.pause();
  }).catch(error => {
    if (id !== requestId) return;
    blocked = error.name !== 'AbortError';
  }).finally(() => {
    if (playRequest === id) playRequest = 0;
    syncPlaybackLabel();
  });
  syncPlaybackLabel();
}

function armStartupRecovery() {
  clearTimeout(startupTimer);
  if (film.dataset.sourcePending === 'true' || !wantsPlayback() || recoveryUsed || film.currentTime > .05) return;
  startupTimer = setTimeout(() => {
    // Recover one stalled initial request, without repeatedly restarting a
    // slow but progressing download or overriding an intentional pause.
    if (!wantsPlayback() || film.currentTime > .05 || film.buffered.length || blocked) return;
    recoveryUsed = true;
    ++requestId;
    playRequest = 0;
    film.load();
    syncPlayback();
  }, 12000);
}

function renderOpening() {
  pendingFrame = false;
  const rect = opening.getBoundingClientRect();
  const progress = clamp(-rect.top / Math.max(1, rect.height * .92));
  const spread = smooth(progress);
  const textFade = 1 - smooth(progress / .38);
  stage.style.setProperty('--opening-gap', (spread * 61).toFixed(3) + '%');
  stage.style.setProperty('--opening-feather', (Math.sin(progress * Math.PI) * 9).toFixed(3) + '%');
  stage.style.setProperty('--opening-scale', (1 + spread * .035).toFixed(4));
  stage.style.setProperty('--opening-opacity', (reducedMotion.matches ? 1 - progress : 1 - smooth((progress - .72) / .28)).toFixed(4));
  stage.style.setProperty('--copy-opacity', textFade.toFixed(4));
  stage.style.setProperty('--copy-shift', (-spread * 55).toFixed(2) + 'px');
  const cleared = progress >= (reducedMotion.matches ? 1 : .86);
  stage.classList.toggle('is-away', cleared);
  document.body.classList.toggle('hero-front', progress < .56);
  controls.inert = progress > .28;
  if (pills) pills.inert = progress > .28;
  atlas.inert = progress < .2;
  copy.setAttribute('aria-hidden', progress > .9 ? 'true' : 'false');
  const nextVisible = !cleared && rect.bottom > 0;
  if (nextVisible !== onScreen) {
    onScreen = nextVisible;
    // Native autoplay may already have begun. Never seek on the initial load:
    // on a non-range media host that can discard the stream and delay startup.
    if (onScreen && wasVisible) restartAtCover();
    if (onScreen) wasVisible = true;
    syncPlayback();
    armStartupRecovery();
    document.dispatchEvent(new Event('blueflow-opening-visibility'));
  }
}

function requestOpeningFrame() {
  if (pendingFrame) return;
  pendingFrame = true;
  requestAnimationFrame(renderOpening);
}

toggle.addEventListener('click', () => {
  userPaused = film.dataset.playbackState === 'playing';
  if (!userPaused && film.error) {
    ++requestId;
    playRequest = 0;
    film.load();
  }
  syncPlayback();
});
film.addEventListener('play', syncPlaybackLabel);
film.addEventListener('pause', syncPlaybackLabel);
film.addEventListener('waiting', () => { waiting = true; syncPlaybackLabel(); });
film.addEventListener('playing', () => {
  waiting = false;
  blocked = false;
  clearTimeout(startupTimer);
  revealFrame();
  syncPlaybackLabel();
});
for (const event of ['loadeddata', 'canplay', 'seeked']) film.addEventListener(event, () => {
  revealFrame();
  syncPlayback();
});
film.addEventListener('timeupdate', revealFrame);
film.addEventListener('error', syncPlaybackLabel);
// A browser may suspend background tabs or reject the first play request.
// Resume on media readiness and real user interaction, respecting user pause.
for (const event of ['pointerdown', 'keydown']) document.addEventListener(event, event => {
  if (!event.target.closest('#opening-playback') && wantsPlayback() && film.paused) syncPlayback();
}, {passive: true});
document.addEventListener('blueflow-language', syncPlaybackLabel);
document.addEventListener('visibilitychange', () => { syncPlayback(); armStartupRecovery(); });
window.addEventListener('scroll', requestOpeningFrame, { passive: true });
window.addEventListener('resize', requestOpeningFrame, { passive: true });
window.addEventListener('pageshow', event => {
  if (event.persisted) restartAtCover();
  renderOpening();
  syncPlayback();
});
reducedMotion.addEventListener('change', () => {
  userPaused = reducedMotion.matches;
  if (userPaused) restartAtCover();
  syncPlayback();
  requestOpeningFrame();
});
renderOpening();
syncPlaybackLabel();
