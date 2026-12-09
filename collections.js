import { sections } from './catalog.js?v=20261209a';
import { language, t } from './language.js?v=20261209r2';
import { prepareCollectionPreview, prepareSceneOverview } from './app.js?v=20261209r2';

const stage = document.querySelector('.collection-stage');
const arena = document.querySelector('.orbit-arena');
const track = document.querySelector('.orbit-track');
const center = document.querySelector('.orbit-center');
const nav = document.querySelector('#collection-nav');
const layout = document.querySelector('.gallery-layout');
const gallery = document.querySelector('#gallery');
const toggle = document.querySelector('#orbit-toggle');
const returnLink = document.createElement('a');
returnLink.className = 'collection-return';
returnLink.href = '#asset-atlas';
nav.append(returnLink);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const representatives = [
  {id: 'tea', direction: [.15, 1, .13]},
  {id: 'chair', direction: [.95, -1.1, .62]},
  {id: 'hall', direction: [-.8, -1.1, 1.05]},
  {id: 'poster-vla', direction: [.16, -1, .06]}
];
const clamp = n => Math.max(0, Math.min(1, n));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
let angle = -.9;
let previous = 0;
let hover = false;
let paused = reduced.matches;
let requested = 0;
let visible = false;
let lastActive = '';
let lastMode = '';
let geometry;

const items = sections.map((section, index) => {
  const link = document.createElement('a');
  link.className = 'collection-item';
  link.href = '#' + section.id;
  link.dataset.collection = section.id;
  link.innerHTML = '<span class="collection-surface"></span><canvas width="600" height="500" aria-hidden="true"></canvas>' +
    '<span class="orbit-caption"><span class="collection-number">' + String(index + 1).padStart(2, '0') + '</span><span class="collection-full"></span></span>' +
    '<span class="rail-caption"><span class="rail-number">' + String(index + 1).padStart(2, '0') + '</span><span class="collection-short"></span></span>';
  nav.append(link);
  link.addEventListener('pointerenter', () => { hover = true; });
  link.addEventListener('pointerleave', () => { hover = false; schedule(); });
  link.addEventListener('focus', schedule);
  link.addEventListener('blur', schedule);
  link.addEventListener('keydown', event => {
    const offset = {ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1}[event.key];
    if (!offset) return;
    event.preventDefault();
    items[(index + offset + items.length) % items.length].link.focus({preventScroll: true});
  });
  return {section, link, canvas: link.querySelector('canvas')};
});

function refreshText() {
  for (const {section, link} of items) {
    const title = language === 'en' ? section.headingEn : section.title;
    link.querySelector('.collection-full').textContent = title;
    link.querySelector('.collection-short').textContent = language === 'en' ?
      {objects:'Objects', furniture:'Furniture', surfaces:'Spaces', posters:'Posters'}[section.id] : section.title;
    link.setAttribute('aria-label', t('exploreCollection', {collection: title}));
  }
  nav.setAttribute('aria-label', t('collectionNav'));
  returnLink.textContent = '↖ ' + t('collections');
  returnLink.setAttribute('aria-label', t('backToCollections'));
  toggle.setAttribute('aria-pressed', String(!paused));
  toggle.setAttribute('aria-label', t(paused ? 'playOrbit' : 'pauseOrbit'));
  toggle.querySelector('[aria-hidden]').textContent = paused ? '▷' : 'Ⅱ';
  toggle.querySelector('[data-orbit-toggle-text]').textContent = t(paused ? 'playOrbit' : 'pauseOrbit');
}
refreshText();
document.addEventListener('blueflow-language', () => { refreshText(); measure(); });

function navigate(event) {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (location.hash !== link.hash) {
    history.pushState(null, '', link.hash);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }
  target.scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth', block: 'start'});
}
nav.addEventListener('click', navigate);
document.querySelector('.site-header nav')?.addEventListener('click', navigate);
document.querySelector('.orbit-enter').addEventListener('click', navigate);
toggle.addEventListener('click', () => { paused = !paused; refreshText(); schedule(); });
reduced.addEventListener('change', () => { paused = reduced.matches; refreshText(); measure(); });

function measure() {
  const arenaBox = arena.getBoundingClientRect();
  const layoutBox = layout.getBoundingClientRect();
  const header = document.querySelector('.site-header').getBoundingClientRect().bottom;
  const compact = innerWidth <= 700;
  const rail = parseFloat(getComputedStyle(layout).getPropertyValue('--collection-rail'));
  geometry = {
    arenaTop: arenaBox.top + scrollY, arenaLeft: arenaBox.left,
    width: arenaBox.width, height: arenaBox.height,
    galleryTop: gallery.getBoundingClientRect().top + scrollY,
    galleryBottom: layoutBox.bottom + scrollY,
    railLeft: layoutBox.left, rail, compact, header,
    viewport: innerHeight
  };
  schedule();
}

function schedule() {
  if (!requested) requested = requestAnimationFrame(frame);
}

function frame(now) {
  requested = 0;
  if (!geometry) return;
  const g = geometry, h = g.viewport;
  const y = scrollY;
  const galleryTop = g.galleryTop - y;
  const start = h - 100;
  const span = Math.max(180, h - g.header - 200);
  const progress = clamp((start - galleryTop) / span);
  const dock = reduced.matches ? Number(progress > .6) : smooth(progress);
  const arenaTop = g.arenaTop - y;
  const railWidth = g.compact ? g.rail : g.rail - 16;
  const railStep = Math.min(g.compact ? 91 : 105, (h - g.header - 40) / 4);
  const railHeight = Math.min(g.compact ? 80 : 86, railStep - 5);
  const railTop = Math.max(g.header + 18, (h + g.header - railStep * 4) / 2);
  const railBottom = railTop + 3 * railStep + railHeight;
  const enterFade = clamp((h - arenaTop - 45) / 130);
  const exitFade = clamp((g.galleryBottom - y - railBottom) / 140);
  const navOpacity = Math.min(enterFade, exitFade);
  visible = arenaTop < h - 60 && navOpacity > 0.01;
  nav.inert = !visible || document.querySelector('#stage-dialog').open || Boolean(document.querySelector('#agent-dialog')?.open) || Boolean(document.querySelector('#photo-dialog')?.open);
  nav.style.visibility = visible ? 'visible' : 'hidden';
  nav.style.opacity = String(navOpacity);
  const mode = dock >= .8 ? 'directory' : 'orbit';
  nav.dataset.mode = mode;
  nav.style.setProperty('--dock', dock.toFixed(4));
  track.style.opacity = String(1 - dock);
  center.style.opacity = String(1 - dock);
  const focused = nav.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  const dt = previous ? Math.min((now - previous) / 1000, .05) : 0;
  previous = now;
  if (visible && progress === 0 && !paused && !hover && !focused && !document.hidden) angle += dt * .17;

  const itemWidth = g.compact ? Math.min(148, g.width * .43) : 210;
  const itemHeight = g.compact ? 164 : 222;
  const radiusX = Math.min(g.width * .31, (g.width - itemWidth) / 2 - 6, 365);
  const radiusY = Math.min(g.height * .285, g.compact ? 151 : 170);
  const centerX = g.arenaLeft + g.width / 2;
  const centerY = arenaTop + g.height * .46;
  track.style.width = radiusX * 2 + 'px';
  track.style.height = radiusY * 2 + 'px';
  track.style.top = (g.height * .46) + 'px';
  returnLink.style.left = g.railLeft + 'px';
  returnLink.style.top = Math.max(g.header + 4, railTop - 35) + 'px';
  returnLink.style.width = railWidth + 'px';
  const dockX = g.railLeft + railWidth / 2;
  let active = sections[0].id;
  for (const section of sections) {
    const top = document.getElementById(section.id).getBoundingClientRect().top;
    if (top <= g.header + Math.min(150, h * .22)) active = section.id;
  }
  if (active !== lastActive || mode !== lastMode) {
    for (const {section, link} of items) {
      const current = section.id === active && mode === 'directory';
      if (current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    document.body.dataset.collection = mode === 'directory' ? active : '';
    lastActive = active;
    lastMode = mode;
  }
  items.forEach(({link}, i) => {
    const a = angle + i * Math.PI / 2;
    const depth = Math.sin(a);
    const scale = lerp(lerp(.87, 1.08, (depth + 1) / 2), 1, dock);
    const width = lerp(itemWidth, railWidth, dock);
    const height = lerp(itemHeight, railHeight, dock);
    const x = lerp(centerX + Math.cos(a) * radiusX, dockX, dock);
    const cy = lerp(centerY + depth * radiusY, railTop + i * railStep + railHeight / 2, dock);
    const visualWidth = lerp(itemWidth, g.compact ? 50 : 62, dock);
    const visualHeight = lerp(itemHeight - 52, g.compact ? 43 : 62, dock);
    link.style.width = width + 'px';
    link.style.height = height + 'px';
    link.style.transform = 'translate3d(' + (x - width / 2).toFixed(2) + 'px,' + (cy - height / 2).toFixed(2) + 'px,0) scale(' + scale.toFixed(4) + ')';
    link.style.zIndex = String(Math.round((depth + 1) * 20) + 1);
    link.style.setProperty('--preview-width', visualWidth + 'px');
    link.style.setProperty('--preview-height', visualHeight + 'px');
    link.style.setProperty('--preview-left', lerp(0, g.compact ? (railWidth - 50) / 2 : 4, dock) + 'px');
    link.style.setProperty('--preview-top', lerp(0, g.compact ? 2 : (railHeight - 62) / 2, dock) + 'px');
    link.style.setProperty('--caption-top', (itemHeight - 50) + 'px');
    link.style.setProperty('--depth-opacity', String(lerp(lerp(.74, 1, (depth + 1) / 2), 1, dock)));
  });
  if (visible && progress === 0 && !paused && !hover && !focused && !document.hidden) schedule();
}

const previewObserver = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return;
  items.forEach(({canvas}, i) => {
    const rep = representatives[i];
    prepareCollectionPreview(rep.id, canvas, rep.direction);
  });
  prepareSceneOverview(center.querySelector('canvas')).catch(() => {
    center.querySelector('.orbit-scene-status').textContent = t('failed');
  });
  previewObserver.disconnect();
}, {rootMargin: '450px 0px'});
previewObserver.observe(stage);
previewObserver.observe(layout);
new ResizeObserver(measure).observe(layout);
new ResizeObserver(measure).observe(stage);
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', measure, {passive:true});
window.addEventListener('pageshow', measure);
document.addEventListener('visibilitychange', () => { previous = 0; schedule(); });
document.querySelector('#stage-dialog').addEventListener('close', schedule);
new MutationObserver(schedule).observe(document.querySelector('#stage-dialog'), {attributes:true, attributeFilter:['open']});
measure();
