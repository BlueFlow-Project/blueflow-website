const copy = {
  home: ['BlueFlow 首页', 'BlueFlow home'],
  categories: ['资产分类', 'Asset categories'],
  objects: ['物体', 'Objects'],
  furniture: ['家具', 'Furniture'],
  spaces: ['空间', 'Spaces'],
  posters: ['海报', 'Posters'],
  filmNav: ['视频', 'Film'],
  filmTitle: ['场景漫游', 'Scene walkthrough'],
  filmLabel: ['BlueFlow 场景漫游视频', 'BlueFlow scene walkthrough video'],
  watchFilm: ['播放场景漫游', 'Watch the film'],
  filmControls: ['视频播放控制', 'Video playback controls'],
  filmProgress: ['视频播放进度', 'Video playback position'],
  filmFullscreen: ['进入全屏', 'Enter full screen'],
  filmExitFullscreen: ['退出全屏', 'Exit full screen'],
  filmLoadError: ['视频加载失败，请点击播放重试。', 'The film could not load. Press play to retry.'],
  collections: ['资产分类', 'Collections'],
  sceneOverview: ['BlueFlow 完整场景，与视频封面相同的全景角度', 'BlueFlow complete scene, matching the film cover'],
  sceneOverviewTitle: ['场景总览', 'Scene Overview'],
  openOverview: ['放大场景总览', 'Open Scene Overview'],
  collectionNav: ['资产分类目录', 'Collection directory'],
  backToCollections: ['返回资产圆环', 'Back to collections'],
  orbitHint: ['选择一类资产，或继续向下探索', 'Choose a collection, or scroll to explore'],
  pauseOrbit: ['暂停圆环', 'Pause orbit'],
  playOrbit: ['转动圆环', 'Rotate orbit'],
  exploreCollection: ['浏览{collection}', 'Explore {collection}'],
  language: ['页面语言', 'Page language'],
  atlas: ['资产图谱', 'Asset atlas'],
  fromTheWorld: ['第一部分 · 智能体驱动的场景重建', 'Part I · Agent-Driven Scene Reconstruction'],
  heroEyebrow: ['场景重建 · 智能体执行 · 虚实迁移', 'Scene Reconstruction · Task Execution · Sim-to-Real'],
  overviewNav: ['总览', 'Overview'],
  assetsNav: ['三维资产', '3D Assets'],
  agentNav: ['智能体控制', 'Agent Control'],
  realNav: ['真机部署', 'Real Robot'],
  findingsNav: ['核心发现', 'Findings'],
  pillBuild: ['重建 · 三维资产', 'Build · 3D Assets'],
  pillSolve: ['决策 · 智能体控制', 'Solve · Agent Control'],
  pillReal: ['部署 · 真机实测', 'Deploy · Real Robot'],
  pillRepair: ['修复 · H1 与 H2', 'Repair · H1 & H2'],
  exploreAssets: ['向下探索全流程', 'Scroll to explore'],
  pauseFilm: ['暂停视频', 'Pause film'],
  playFilm: ['播放视频', 'Play film'],
  loadingFilm: ['正在加载视频…', 'Loading film…'],
  loadingFilmLabel: ['正在加载背景视频', 'Loading background video'],
  retryFilm: ['重试播放', 'Retry film'],
  retryFilmLabel: ['重新加载并播放背景视频', 'Reload and play background video'],
  pauseFilmLabel: ['暂停背景视频', 'Pause background video'],
  playFilmLabel: ['播放背景视频', 'Play background video'],
  agents: ['基于大语言模型的具身智能体', 'LLM-based embodied agents'],
  action: ['感知、决策与行动', 'Perception, decision-making and action'],
  backToTop: ['回到顶部 ↑', 'Back to top ↑'],
  description: [
    'BlueFlow：从实景扫描到零样本行动——观看场景漫游、交互式三维资产图谱与智能体控制任务演示。',
    'BlueFlow: From Scans to Zero-Shot Action — explore the scene walkthrough, interactive 3D asset reconstructions, and zero-shot agent task demonstrations.'
  ],
  gallery: ['旋转资产展厅', 'Interactive 3D asset gallery'],
  stage: ['三维展台', '3D viewer'],
  count: ['{count} 件三维资产', '{count} 3D assets'],
  pauseAll: ['暂停全部旋转', 'Pause all rotation'],
  playAll: ['开始全部旋转', 'Resume all rotation'],
  pause: ['暂停', 'Pause'],
  spin: ['旋转', 'Rotate'],
  reset: ['复位', 'Reset'],
  expand: ['展台', 'Expand'],
  close: ['退出展台', 'Close viewer'],
  pauseAsset: ['暂停{name}旋转', 'Pause rotation of {name}'],
  playAsset: ['开始{name}旋转', 'Rotate {name}'],
  resetAsset: ['重置{name}视角', 'Reset view of {name}'],
  openAsset: ['放大{name}展台', 'Open viewer for {name}'],
  closeAsset: ['退出{name}展台', 'Close viewer for {name}'],
  assetStage: ['{name}展台', '{name} viewer'],
  model: ['{name}三维模型，{interaction}', '{name} 3D model. {interaction}'],
  orbit: ['可拖动旋转、缩放', 'Drag to rotate. Zoom in or out.'],
  posterOrbit: ['可在正面左右各 {angle}° 范围内拖动旋转、缩放', 'Drag up to {angle}° left or right from the front. Zoom in or out.'],
  interiorOrbit: ['可原地连续环看 360°，上下拖动可看天花板和桌面，可缩放', 'Look around through 360°. Drag up or down to see the ceiling and tabletop. Zoom in or out.'],
  lobbyOrbit: ['可原地左右各转 {angle}°，可缩放', 'Look up to {angle}° left or right. Zoom in or out.'],
  loading: ['正在载入模型…', 'Loading model…'],
  failed: ['模型载入失败。', 'Model could not be loaded.'],
  retry: ['重试', 'Retry'],
  north: ['看大厅侧通道', 'Lobby-side corridor'],
  northExhibit: ['看展墙', 'Exhibit wall'],
  chooseExhibit: ['选择展板', 'Choose an exhibit panel'],
  panorama: ['企业服务全景图', 'Enterprise services'],
  timeline: ['文心时间线', 'Wenxin timeline'],
  intro: ['基地简介', 'Base introduction'],
  northDesk: ['看前台', 'Reception'],
  facade: ['看房间布局', 'Room layout'],
  chooseRoom: ['选择房间视角', 'Choose a room view'],
  roomLayout: ['分隔全景', 'Floor plan'],
  roomWorkstations: ['办公室工位区', 'Office workstations'],
  roomGlazing: ['走廊玻璃', 'Corridor glazing'],
  roomMusic: ['环球赛乐', '环球赛乐 · Music room'],
  roomBlue: ['蓝色动量', '蓝色动量 · Blue Momentum'],
  roomReception: ['接待展台', 'Reception area'],
  windowCorner: ['看大厅转角窗', 'Lobby corner windows'],
  northEntry: ['看 D/E 端入口', 'D/E entrance'],
  directory: ['看蓝色立牌', 'Blue sign'],
  glass: ['看玻璃字条', 'Glass lettering'],
  doors: ['看电梯门', 'Elevator doors'],
  restroom: ['办公室侧卫生间', 'Office-side restrooms'],
  northRestroom: ['展墙侧卫生间', 'Exhibit-wall restrooms'],
  chooseRestroomView: ['选择卫生间视角', 'Choose a restroom view'],
  restroomPlan: ['看布局', 'Layout'],
  restroomWomen: ['女厕入口', 'Women’s entrance'],
  restroomMen: ['男厕入口', 'Men’s entrance'],
  corner: ['看通道尽头', 'Corridor end'],
  overview: ['返回全景', 'Back to overview'],
  showRoof: ['显示顶板', 'Show ceiling'],
  hideRoof: ['隐藏顶板', 'Hide ceiling'],
  chooseDoor: ['选择电梯门', 'Choose an elevator door'],
  doorNumber: ['门号', 'Door'],
  screen: ['G/H 广告屏', 'G/H display'],
  plaques: ['D 梯铭牌', 'D plaques'],
  threshold: ['从门口看前台', 'Reception from the doorway'],
  viewDoor: ['查看 {letter} 号电梯门', 'View elevator door {letter}'],
  resetPosters: ['一键复位', 'Reset all'],
  resetPosterGroup: ['一键复位全部 {count} 张海报', 'Reset all {count} posters'],
  prevPoster: ['上一幅海报', 'Previous poster'],
  nextPoster: ['下一幅海报', 'Next poster'],
  zoomClickHint: ['点击启用缩放', 'Click to zoom'],
  zoomUnlocked: ['滚轮缩放已开启 · 点外部锁定', 'Zoom active · click outside'],
  zoomUnlockLabel: ['点击以启用{name}的滚轮缩放', 'Click to enable wheel zoom for {name}'],
  zoomLockLabel: ['锁定{name}的滚轮缩放以恢复页面滚动', 'Lock wheel zoom for {name} to scroll page']
};

const titles = {
  zh: ['BlueFlow：', '从实景扫描到零样本行动', '基于智能体驱动的场景重建、任务执行', '与虚实迁移学习'],
  en: ['BlueFlow:', 'From Scans to Zero-Shot Action', 'via Agent-Driven Scene Reconstruction,', 'Task Execution, and Sim-to-Real Learning']
};

function urlLanguage() {
  return new URL(location.href).searchParams.get('lang') === 'zh' ? 'zh' : 'en';
}

export let language = urlLanguage();

export function t(key, values = {}) {
  const template = copy[key][language === 'en' ? 1 : 0];
  return template.replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

const switcher = document.querySelector('.language-switch');
const links = [...switcher.querySelectorAll('[data-lang]')];

function syncLinks() {
  for (const link of links) {
    const url = new URL(location.href);
    url.searchParams.set('lang', link.dataset.lang);
    link.href = url.pathname + url.search + url.hash;
    if (link.dataset.lang === language) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

function renderPageText() {
  document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN';
  const words = titles[language];
  const separator = language === 'en' ? ' ' : '';
  document.title = words.join(separator);
  const heading = document.querySelector('#page-title');
  const clauses = words.map((word, index) => {
    const span = document.createElement('span');
    span.className = index === 0 ? 'project-name' : 'title-clause';
    span.textContent = word;
    return span;
  });
  heading.replaceChildren(...clauses.flatMap((clause, i) => i ? [separator, clause] : [clause]));
  document.querySelector('meta[name="description"]').content = t('description');
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = t(el.dataset.text);
  for (const el of document.querySelectorAll('[data-label]')) el.setAttribute('aria-label', t(el.dataset.label));
  const globalSpin = document.querySelector('#global-spin');
  globalSpin.textContent = t(globalSpin.getAttribute('aria-pressed') === 'true' ? 'pauseAll' : 'playAll');
  const stage = document.querySelector('#stage-dialog');
  if (!stage.open) stage.setAttribute('aria-label', t('stage'));
}

// Translated captions can change the height of earlier rows, especially on phones.
function visibleAnchor() {
  const headerBottom = document.querySelector('.site-header').getBoundingClientRect().bottom;
  if (window.scrollY <= headerBottom || document.querySelector('#stage-dialog').open) return null;
  for (const element of document.querySelectorAll('.overview-section, .film-frame, .collection-stage, .masthead, .section-heading, .asset-card, .agent-section, .agent-card, .real-section, .findings-section, .page-footer')) {
    const rect = element.getBoundingClientRect();
    if (rect.bottom > headerBottom && rect.top < window.innerHeight && rect.right > 0 && rect.left < window.innerWidth) {
      return {element, top: rect.top};
    }
  }
  return null;
}

function syncLocation() {
  const next = urlLanguage();
  if (next !== language) {
    const anchor = visibleAnchor();
    language = next;
    renderPageText();
    document.dispatchEvent(new Event('blueflow-language'));
    if (anchor) {
      const delta = anchor.element.getBoundingClientRect().top - anchor.top;
      if (Math.abs(delta) > 1) window.scrollBy({top: delta, behavior: 'instant'});
    }
  }
  syncLinks();
}

switcher.addEventListener('click', event => {
  const link = event.target.closest('[data-lang]');
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.href !== location.href) history.pushState(null, '', link.href);
  syncLocation();
});
window.addEventListener('popstate', syncLocation);
window.addEventListener('hashchange', syncLinks);
renderPageText();
syncLinks();
