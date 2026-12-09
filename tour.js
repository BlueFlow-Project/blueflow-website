import {t} from './language.js?v=20261209r2';
import {bindTimeline} from './tour-timeline.mjs?v=20261209r2';

// Independent HD segments do not depend on this host honoring HTTP Range requests.
const film = document.querySelector('#tour-film');
const frame = document.querySelector('.film-frame');
const start = document.querySelector('#tour-start');
const controls = document.querySelector('#tour-controls');
const toggle = document.querySelector('#tour-toggle');
const seek = document.querySelector('#tour-seek');
const clock = document.querySelector('#tour-clock');
const buffered = document.querySelector('#tour-buffered');
const fullscreen = document.querySelector('#tour-fullscreen');
const status = document.querySelector('#tour-status');
let hls, preparing, started = false, playIntent = false, statusKey = '', blobUrl;
let expanded = false, previousOverflow = '';
film.muted = film.defaultMuted = true;
film.controls = false;
controls.hidden = false;
const time = seconds => {
  const n = Math.max(0, Math.floor(Number(seconds) || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};
const duration = () => Number.isFinite(film.duration) && film.duration > 0 ? film.duration : Number(seek.max);
function message(key = '') {
  statusKey = key;
  status.textContent = key ? t(key) : '';
  status.hidden = !key;
}
function syncControl() {
  start.hidden = started || playIntent || !film.paused;
  toggle.firstElementChild.textContent = film.paused && !playIntent ? '▷' : 'Ⅱ';
  toggle.setAttribute('aria-label', t(film.paused && !playIntent ? 'playFilm' : 'pauseFilm'));
  fullscreen.setAttribute('aria-label', t(document.fullscreenElement || expanded ? 'filmExitFullscreen' : 'filmFullscreen'));
}
function preview(value) {
  clock.textContent = `${time(value)} / ${time(duration())}`;
  seek.style.setProperty('--played', `${Math.min(100, 100 * value / duration())}%`);
  seek.setAttribute('aria-valuetext', `${time(value)} / ${time(duration())}`);
}
function syncTime() {
  if (!timeline.isDragging()) seek.value = String(film.currentTime);
  preview(Number(seek.value));
}
const timeline = bindTimeline(film, seek, {preview, committed:syncTime, failed:() => message('filmLoadError')});
function syncBuffered() {
  const stops = [];
  for (let i = 0; i < film.buffered.length; i++) {
    const left = Math.max(0, 100 * film.buffered.start(i) / duration());
    const right = Math.min(100, 100 * film.buffered.end(i) / duration());
    stops.push(`transparent ${left}%`, `#aaa393 ${left}%`, `#aaa393 ${right}%`, `transparent ${right}%`);
  }
  buffered.style.background = stops.length ? `linear-gradient(to right,${stops.join(',')})` : 'none';
}

// Browsers without HLS/MSE can still seek through the same HD frames in a local Blob.
async function loadBlobFallback(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Playlist request failed');
  const playlist = await response.text();
  const init = playlist.match(/#EXT-X-MAP:URI="([^"]+)"/)?.[1];
  const names = [init, ...playlist.split(/\r?\n/).filter(line => line && !line.startsWith('#'))].filter(Boolean);
  const parts = [];
  for (const name of names) {
    const part = await fetch(new URL(name, new URL(url, location.href)));
    if (!part.ok) throw new Error('Video segment request failed');
    parts.push(await part.arrayBuffer());
  }
  blobUrl = URL.createObjectURL(new Blob(parts, {type:'video/mp4'}));
  film.src = blobUrl;
  film.load();
}
async function prepare() {
  if (preparing) return preparing;
  preparing = (async () => {
    const playlist = film.dataset.playlist;
    film.removeAttribute('src');
    film.querySelectorAll('source').forEach(source => source.remove());
    if (film.canPlayType('application/vnd.apple.mpegurl')) {
      film.src = playlist;
      film.load();
      return;
    }
    const {default:Hls} = await import('./vendor/hls.light-1.7.4.mjs');
    if (!Hls.isSupported()) return loadBlobFallback(playlist);
    await new Promise((resolve, reject) => {
      hls = new Hls({maxBufferLength:12, maxMaxBufferLength:20, backBufferLength:10, enableWorker:true});
      const timeout = setTimeout(() => { hls.destroy(); reject(new Error('Playlist timed out')); }, 20000);
      let parsed = false, mediaRecovery = false;
      hls.on(Hls.Events.MANIFEST_PARSED, () => { parsed = true; clearTimeout(timeout); resolve(); });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        if (!parsed) { clearTimeout(timeout); hls.destroy(); reject(new Error(data.details)); return; }
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !mediaRecovery) {
          mediaRecovery = true;
          hls.recoverMediaError();
        } else {
          message('filmLoadError');
          hls.stopLoad();
          playIntent = false;
          film.pause();
          syncControl();
        }
      });
      hls.loadSource(playlist);
      hls.attachMedia(film);
    });
  })().catch(error => { preparing = null; throw error; });
  return preparing;
}
async function play() {
  playIntent = true;
  syncControl();
  message('loadingFilm');
  try {
    await prepare();
    if (!playIntent || document.hidden) return;
    if (film.ended) film.currentTime = 0;
    if (hls) hls.startLoad(film.currentTime);
    await film.play();
    message();
  } catch (error) {
    if (error.name !== 'AbortError') message('filmLoadError');
  } finally { playIntent = false; syncControl(); }
}
function pause() { playIntent = false; film.pause(); syncControl(); }
const togglePlay = () => { if (film.paused && !playIntent) play(); else pause(); };
start.addEventListener('click', play);
toggle.addEventListener('click', togglePlay);
film.addEventListener('click', togglePlay);
function expandInPage(value) {
  expanded = value;
  frame.classList.toggle('is-expanded', value);
  document.body.classList.toggle('film-expanded', value);
  if (value) { previousOverflow = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
  else document.body.style.overflow = previousOverflow;
  syncControl();
}
fullscreen.addEventListener('click', async () => {
  if (expanded) return expandInPage(false);
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (frame.requestFullscreen) await frame.requestFullscreen();
    else if (film.webkitEnterFullscreen) film.webkitEnterFullscreen();
    else expandInPage(true);
  } catch { expandInPage(true); }
});
document.addEventListener('keydown', event => { if (event.key === 'Escape' && expanded) expandInPage(false); });
document.addEventListener('fullscreenchange', syncControl);
film.addEventListener('loadedmetadata', syncTime);
film.addEventListener('durationchange', () => {
  if (Number.isFinite(film.duration) && film.duration > 0) { seek.max = String(film.duration); seek.disabled = false; }
  syncTime();
});
film.addEventListener('play', () => { started = true; syncControl(); });
film.addEventListener('pause', syncControl);
film.addEventListener('ended', syncControl);
film.addEventListener('timeupdate', syncTime);
film.addEventListener('progress', syncBuffered);
film.addEventListener('waiting', () => message('loadingFilm'));
film.addEventListener('seeking', () => { message('loadingFilm'); syncTime(); });
film.addEventListener('seeked', () => { message(); syncTime(); syncBuffered(); });
film.addEventListener('playing', () => { message(); syncBuffered(); });
film.addEventListener('canplay', () => message());
film.addEventListener('error', () => message('filmLoadError'));
const visibility = new IntersectionObserver(entries => {
  if (!entries[0].isIntersecting && !document.fullscreenElement && !expanded) pause();
}, {threshold:0});
visibility.observe(film);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('blueflow-language', () => { syncControl(); syncTime(); message(statusKey); });
window.addEventListener('pagehide', event => { if (!event.persisted && blobUrl) URL.revokeObjectURL(blobUrl); });
syncControl();
syncTime();
