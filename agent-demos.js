import { language } from './language.js?v=20261209r2';

const FAMILY_META = {
  all:        { zh: '全部任务',       en: 'All Tasks' },
  delivery:   { zh: '跨房间抓放递送', en: 'Pick & Delivery' },
  navigation: { zh: '定点导航',       en: 'Point Navigation' },
  poster:     { zh: '展板识别讲解',   en: 'Poster Explanation' },
  inspection: { zh: '货架与桌面巡检', en: 'Visual Inspection' },
};

const UI_TEXT = {
  eyebrow:      ['第二部分 · 零样本纯视觉智能体控制', 'Part II · Zero-Shot Camera-Only Control'],
  heading:      ['智能体控制任务演示', 'Agent-Driven Task Execution'],
  intro:        [
    '以高空无人机俯瞰视角记录的三维物理回放：视觉语言规划智能体仅依赖机载相机画面，零样本调用导航、臂部规划与灵巧抓取技能，驱动 Unitree G1 与 BrainCo Revo2 完成全楼层任务。',
    'Elevated drone-perspective 3D physics replays of our vision-language planner commanding a Unitree G1 with BrainCo Revo2 hands from onboard cameras alone—no simulator state and no task-specific scripts.'
  ],
  metricTasks:  ['零样本演示任务', 'Zero-Shot Tasks'],
  metricCalls:  ['平均规划技能调用', 'Planner Skill Calls'],
  metricErr:    ['终端定位误差范围', 'Final Pose Error'],
  metricSucc:   ['闭环任务成功率', 'Task Success Rate'],
  droneHint:    ['1× 物理原速 · 高空无人机视角三维回放', '1× real-time · elevated drone 3D replay'],
  playVisible:  ['预览全部可见', 'Preview visible'],
  pauseAll:     ['暂停全部视频', 'Pause all'],
  play:         ['播放', 'Play'],
  pause:        ['暂停', 'Pause'],
  expand:       ['影院模式', 'Theater'],
  close:        ['关闭', 'Close'],
  prev:         ['上一个', 'Prev'],
  next:         ['下一个', 'Next'],
  promptTitle:  ['自然语言任务指令', 'Natural-Language Instruction'],
  obsTitle:     ['智能体机载视角汇报', 'Onboard Agent Observation'],
  callsUnit:    ['次调用', 'calls'],
  loading:      ['载入中…', 'Loading…'],
  speedLabel:   ['切换播放倍速', 'Toggle playback speed'],
  dialogLabel:  ['智能体任务演示影院', 'Agent demonstration theater'],
};

const u = key => UI_TEXT[key][language === 'en' ? 1 : 0];

const TASKS = [
  // 1. Pick & Delivery (3)
  {
    id: 'mission-1',
    index: '01',
    family: 'delivery',
    duration: '1:54',
    calls: 5,
    distance: '15.2 m',
    accuracy: { zh: '稳立 1.4 s', en: 'Upright 1.4 s' },
    title: { zh: '抓绿茶送至前台', en: 'Deliver Green Tea to Reception' },
    goal: {
      zh: '从 2 号货架第 3 层抓取前排绿茶，跨过走廊稳稳放置到前台台面上。',
      en: 'Pick a front-row green tea bottle from Rack 2 Tier 3 and place it upright on the reception desk.'
    },
    observation: {
      zh: '视觉语言规划器依次执行定位导航、视觉对中、无碰撞伸臂、包络抓取与柔顺放瓶，全程仅用机载相机闭环确认。',
      en: 'Sequenced navigation, visual hand centering, collision-free reaching, enveloping grasp, and compliant placement using onboard cameras only.'
    }
  },
  {
    id: 'mission-2',
    index: '02',
    family: 'delivery',
    duration: '2:00',
    calls: 5,
    distance: '18.1 m',
    accuracy: { zh: '稳立 1.4 s', en: 'Upright 1.4 s' },
    title: { zh: '抓绿茶送至 2 号卡座', en: 'Deliver Green Tea to Booth 2' },
    goal: {
      zh: '从 1 号货架第 3 层抓取绿茶，穿越办公通道送达 2 号黄色卡座桌面。',
      en: 'Pick green tea from Rack 1 Tier 3, walk across the office aisle, and place it upright on the Booth 2 table.'
    },
    observation: {
      zh: '规划器识别目标货架列并完成高位抓取，持瓶长距离通行 18.1 米后精准落位于黄色卡座桌边。',
      en: 'Located the target shelf column, executed an elevated grasp, carried the bottle 18.1 m across the floor, and settled it upright on Booth 2.'
    }
  },
  {
    id: 'mission-3',
    index: '03',
    family: 'delivery',
    duration: '1:55',
    calls: 5,
    distance: '18.7 m',
    accuracy: { zh: '稳立 1.4 s', en: 'Upright 1.4 s' },
    title: { zh: '抓可乐送至玻璃办公室', en: 'Deliver Coca-Cola to Office Desk' },
    goal: {
      zh: '从 3 号货架第 2 层抓取前排可乐，穿过玻璃门送至办公室会议桌上。',
      en: 'Pick Coca-Cola from Rack 3 Tier 2, pass through the glass office doorway, and place it on the conference table.'
    },
    observation: {
      zh: '完成货架中层可乐抓握后绕行过道并穿越玻璃门洞，将瓶装饮料平稳直立放置于会议桌面。',
      en: 'Grasped the mid-tier Coca-Cola bottle, navigated through the glass office entrance, and set the bottle upright on the conference desk.'
    }
  },
  // 2. Point Navigation (3)
  {
    id: 'nav-01',
    index: '04',
    family: 'navigation',
    duration: '0:13',
    calls: 2,
    distance: '4.72 m',
    accuracy: { zh: '误差 5.3 cm', en: '5.3 cm err' },
    title: { zh: '前往 2 号黄色卡座', en: 'Navigate to Booth 2' },
    goal: {
      zh: '去 2 号黄色卡座旁，面向桌子停下。',
      en: 'Walk to Yellow Booth 2 and stop facing the booth table.'
    },
    observation: {
      zh: '前视与下视相机确认正前方为黄色桌腿卡座桌与两侧座椅，到达误差 5.3 cm。',
      en: 'Front and downward cameras confirmed the yellow-legged booth table directly ahead between opposing seats (5.3 cm final error).'
    }
  },
  {
    id: 'nav-02',
    index: '05',
    family: 'navigation',
    duration: '0:26',
    calls: 2,
    distance: '8.69 m',
    accuracy: { zh: '误差 0.9 cm', en: '0.9 cm err' },
    title: { zh: '前往玻璃办公室会议桌', en: 'Navigate to Conference Table' },
    goal: {
      zh: '绕行走廊进入玻璃办公室，抵达长会议桌前停住。',
      en: 'Navigate around the corridor into the glass office and stop in front of the conference table.'
    },
    observation: {
      zh: '前视图可见长会议桌与环绕座椅，下视图确认已贴近桌沿，最终定位误差仅 0.9 cm。',
      en: 'Front view verified the long conference table surrounded by chairs and downward depth confirmed proximity to the edge (0.9 cm error).'
    }
  },
  {
    id: 'nav-03',
    index: '06',
    family: 'navigation',
    duration: '0:20',
    calls: 2,
    distance: '7.29 m',
    accuracy: { zh: '误差 3.8 cm', en: '3.8 cm err' },
    title: { zh: '沿通道前往大厅入口', en: 'Navigate to Lobby Entry' },
    goal: {
      zh: '沿主通道走到圆形大厅入口处停下并校验定位。',
      en: 'Follow the main corridor north to the circular lobby entrance and confirm arrival.'
    },
    observation: {
      zh: '通过机载 RGB-D 与静态地图重配准（一致度 0.998），确认抵达大厅弧形边界入口，误差 3.8 cm。',
      en: 'Re-registered onboard RGB-D against the static floor map (0.998 agreement) to confirm arrival at the curved lobby threshold (3.8 cm error).'
    }
  },
  // 3. Poster Explanation (3)
  {
    id: 'poster-01',
    index: '07',
    family: 'poster',
    duration: '0:20',
    calls: 2,
    distance: '6.62 m',
    accuracy: { zh: '误差 1.9 cm', en: '1.9 cm err' },
    title: { zh: '讲解蓝底机器狗海报', en: 'Explain Robot-Dog Poster' },
    goal: {
      zh: '到蓝底机器狗工作坊海报前，向访客介绍画面中清晰可见的内容。',
      en: 'Walk to the blue robot-dog workshop poster and describe its visible layout and elements to a visitor.'
    },
    observation: {
      zh: '智能体播报：「蓝色背景中部并排展示两个白色内容方框，下方配有两组带文字说明的二维码。」',
      en: 'Agent report: "Blue background with two side-by-side white information panels in the center and two captioned QR codes along the bottom."'
    }
  },
  {
    id: 'poster-02',
    index: '08',
    family: 'poster',
    duration: '0:26',
    calls: 2,
    distance: '8.99 m',
    accuracy: { zh: '误差 1.8 cm', en: '1.8 cm err' },
    title: { zh: '讲解白色竖版海报', en: 'Explain White Vertical Poster' },
    goal: {
      zh: '走到白色竖版展架前，根据机载画面讲解海报内容。',
      en: 'Navigate to the slim white vertical stand and summarize what can be read and seen on the poster.'
    },
    observation: {
      zh: '智能体播报：「白底蓝调竖版排布多个浅蓝模块与图标组，底部可见二维码与蓝色城市建筑轮廓。」',
      en: 'Agent report: "White vertical layout divided into light-blue sections with an icon row, bottom QR code, and blue city skyline silhouette."'
    }
  },
  {
    id: 'poster-03',
    index: '09',
    family: 'poster',
    duration: '0:28',
    calls: 2,
    distance: '10.15 m',
    accuracy: { zh: '误差 1.8 cm', en: '1.8 cm err' },
    title: { zh: '讲解红色斜立海报', en: 'Explain Red Roll-Up Poster' },
    goal: {
      zh: '沿展墙走到最远端红色卷轴海报前，为访客简要介绍展示内容。',
      en: 'Traverse 10.15 m down the exhibition corridor to the red roll-up poster and introduce its contents.'
    },
    observation: {
      zh: '智能体播报：「上方为浅色弧形背景中的红色卡通形象，下方红色网格区含定位图标与文字行。」',
      en: 'Agent report: "Rounded red cartoon character framed by a light curved backdrop above, over a red gridded lower section with location icon and text."'
    }
  },
  // 4. Visual Inspection (3)
  {
    id: 'inspect-01',
    index: '10',
    family: 'inspection',
    duration: '0:09',
    calls: 2,
    distance: '2.14 m',
    accuracy: { zh: '误差 5.3 cm', en: '5.3 cm err' },
    title: { zh: '巡检 2 号货架饮品', en: 'Inspect Rack 2 Drinks' },
    goal: {
      zh: '查看 2 号货架，报告当前能辨认的饮品类型及其所在层位。',
      en: 'Inspect Rack 2 and report recognizable drinks, their approximate tiers, and any occluded zones.'
    },
    observation: {
      zh: '智能体报告：「上层见绿色瓶装饮品，下一层见红标深色瓶装（似可乐），底层可见区空置，并如实指出后排遮挡盲区。」',
      en: 'Agent report: "Green bottled drinks on the upper tier, red-labeled dark bottles on the tier below, lower visible shelf clear; back-row occlusions flagged."'
    }
  },
  {
    id: 'inspect-02',
    index: '11',
    family: 'inspection',
    duration: '0:04',
    calls: 2,
    distance: '0.31 m',
    accuracy: { zh: '误差 6.1 cm', en: '6.1 cm err' },
    title: { zh: '巡检前台台面状态', en: 'Inspect Reception Desk' },
    goal: {
      zh: '面向前台检查台面可见区域是否有遗留物品，并说明遮挡盲区。',
      en: 'Inspect the visible reception countertop for objects and explicitly report visually occluded regions.'
    },
    observation: {
      zh: '智能体报告：「可见前台台面未见明显物品；台面后方受凸起结构遮挡、部分区域超出视野，不作臆测。」',
      en: 'Agent report: "Visible reception surface is clear of items; areas behind the raised counter ledge are occluded and explicitly marked unverified."'
    }
  },
  {
    id: 'inspect-03',
    index: '12',
    family: 'inspection',
    duration: '0:20',
    calls: 2,
    distance: '7.26 m',
    accuracy: { zh: '误差 3.6 cm', en: '3.6 cm err' },
    title: { zh: '巡检 1 号卡座桌面', en: 'Inspect Booth 1 Table' },
    goal: {
      zh: '巡检 1 号卡座桌面，确认视野内有无杯瓶或其他物品。',
      en: 'Walk down the booth aisle to inspect the Booth 1 tabletop for bottles, cups, or other items.'
    },
    observation: {
      zh: '智能体报告：「1 号卡座桌面可见区域未发现杯、瓶或其他物品，视野外角落标记为未确认。」',
      en: 'Agent report: "No bottles, cups, or objects detected across the visible Booth 1 tabletop; out-of-frame corners noted as unverified."'
    }
  },
];

// Blob URL cache ensures smooth scrubbing/looping even on non-Range static hosts
const blobCache = new Map();
const blobPending = new Map();

async function resolveVideoSrc(taskId) {
  if (blobCache.has(taskId)) return blobCache.get(taskId);
  if (blobPending.has(taskId)) return blobPending.get(taskId);
  const url = `./assets/agent-demos/${taskId}.mp4?v=20261209rt`;
  const promise = (async () => {
    try {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      const blob = await resp.blob();
      if (!blob.size) throw new Error('Empty video');
      const objUrl = URL.createObjectURL(blob);
      blobCache.set(taskId, objUrl);
      return objUrl;
    } catch {
      return url;
    } finally {
      blobPending.delete(taskId);
    }
  })();
  blobPending.set(taskId, promise);
  return promise;
}

const section = document.querySelector('#agent-control');
const dialog = document.querySelector('#agent-dialog');

if (section && dialog) {
  let activeFilter = 'all';
  let theaterTaskId = null;
  const cardControllers = new Map();

  section.innerHTML = `
    <div class="agent-header">
      <div class="agent-header-main">
        <p class="agent-eyebrow" data-agent-text="eyebrow"></p>
        <h2 id="agent-control-title" data-agent-text="heading"></h2>
      </div>
      <p class="agent-header-copy" data-agent-text="intro"></p>
    </div>
    <div class="agent-metrics">
      <div class="agent-metric"><span class="agent-metric-value">12 / 12</span><span class="agent-metric-label" data-agent-text="metricTasks"></span></div>
      <div class="agent-metric"><span class="agent-metric-value">2–5</span><span class="agent-metric-label" data-agent-text="metricCalls"></span></div>
      <div class="agent-metric"><span class="agent-metric-value">0.9–6.1 cm</span><span class="agent-metric-label" data-agent-text="metricErr"></span></div>
      <div class="agent-metric"><span class="agent-metric-value">100%</span><span class="agent-metric-label" data-agent-text="metricSucc"></span></div>
    </div>
    <div class="agent-toolbar">
      <div class="agent-tabs" role="group"></div>
      <div class="agent-toolbar-actions">
        <span data-agent-text="droneHint"></span>
        <button type="button" class="agent-play-all" id="agent-pause-all"></button>
      </div>
    </div>
    <div class="agent-grid" id="agent-grid"></div>
  `;

  dialog.innerHTML = `
    <div class="theater-shell">
      <div class="theater-top">
        <div class="theater-title-group">
          <span class="agent-card-index" id="theater-index"></span>
          <h3 id="theater-title"></h3>
          <span class="theater-sub" id="theater-meta"></span>
        </div>
        <div class="theater-actions">
          <button type="button" id="theater-prev"></button>
          <button type="button" id="theater-next"></button>
          <button type="button" id="theater-close"></button>
        </div>
      </div>
      <div class="theater-stage">
        <video id="theater-video" muted loop playsinline></video>
      </div>
      <div class="theater-controls">
        <button type="button" id="theater-toggle" aria-label="Play/Pause">▷</button>
        <span class="theater-clock" id="theater-clock">0:00 / 0:00</span>
        <input type="range" class="theater-seek" id="theater-seek" min="0" max="10" step="0.05" value="0">
        <button type="button" id="theater-speed">1×</button>
      </div>
      <div class="theater-details">
        <div class="theater-detail-block">
          <h4 data-agent-text="promptTitle"></h4>
          <p id="theater-goal"></p>
        </div>
        <div class="theater-detail-block">
          <h4 data-agent-text="obsTitle"></h4>
          <p id="theater-obs"></p>
        </div>
      </div>
    </div>
  `;

  const tabsEl = section.querySelector('.agent-tabs');
  const gridEl = section.querySelector('#agent-grid');
  const bulkBtn = section.querySelector('#agent-pause-all');

  const theaterVideo = dialog.querySelector('#theater-video');
  const theaterToggle = dialog.querySelector('#theater-toggle');
  const theaterSeek = dialog.querySelector('#theater-seek');
  const theaterClock = dialog.querySelector('#theater-clock');
  const theaterSpeed = dialog.querySelector('#theater-speed');
  let theaterRate = 1;
  let seekingTheater = false;

  const fmtTime = sec => {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };

  function visibleTasks() {
    return activeFilter === 'all' ? TASKS : TASKS.filter(t => t.family === activeFilter);
  }

  function syncBulkButton() {
    const anyPlaying = [...cardControllers.values()].some(c => !c.video.paused);
    bulkBtn.textContent = u(anyPlaying ? 'pauseAll' : 'playVisible');
    bulkBtn.dataset.mode = anyPlaying ? 'pause' : 'play';
  }

  // Build filter tabs
  const families = ['all', 'delivery', 'navigation', 'poster', 'inspection'];
  const tabButtons = families.map(fam => {
    const count = fam === 'all' ? TASKS.length : TASKS.filter(t => t.family === fam).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'agent-tab';
    btn.dataset.family = fam;
    btn.setAttribute('aria-pressed', String(fam === activeFilter));
    btn.innerHTML = `<span class="agent-tab-label"></span><span class="agent-tab-count">${count}</span>`;
    btn.addEventListener('click', () => {
      activeFilter = fam;
      for (const b of tabButtons) b.setAttribute('aria-pressed', String(b.dataset.family === fam));
      for (const [id, ctrl] of cardControllers) {
        const show = fam === 'all' || ctrl.task.family === fam;
        ctrl.card.hidden = !show;
        if (!show && !ctrl.video.paused) ctrl.pause();
      }
      syncBulkButton();
    });
    tabsEl.append(btn);
    return btn;
  });

  // Build 12 drone demo cards
  for (const task of TASKS) {
    const card = document.createElement('article');
    card.className = 'agent-card';
    card.id = 'agent-' + task.id;
    card.dataset.family = task.family;
    card.dataset.playing = 'false';

    card.innerHTML = `
      <div class="agent-media">
        <video muted loop playsinline preload="none" poster="./assets/agent-demos/${task.id}.jpg?v=20261209rt"></video>
        <div class="agent-badge-row">
          <span class="agent-family-pill" data-family="${task.family}"></span>
          <span class="agent-duration-pill">${task.duration}</span>
        </div>
        <button type="button" class="agent-play-overlay" aria-label="Play ${task.id}">
          <span class="agent-play-circle" aria-hidden="true">▷</span>
        </button>
        <span class="agent-progress-bar" aria-hidden="true"><span class="agent-progress-fill"></span></span>
      </div>
      <div class="agent-card-body">
        <div class="agent-card-head">
          <div class="agent-card-title-wrap">
            <span class="agent-card-index">${task.index}</span>
            <h3></h3>
          </div>
          <span class="agent-card-stat"></span>
        </div>
        <p class="agent-card-goal"></p>
        <p class="agent-card-quote"></p>
      </div>
      <div class="agent-card-controls">
        <div class="agent-card-tags">
          <span class="agent-mini-tag">${task.distance}</span>
          <span class="agent-mini-tag agent-calls-tag"></span>
        </div>
        <div class="agent-card-btns">
          <button type="button" class="agent-play-btn"></button>
          <button type="button" class="agent-speed-btn">1×</button>
          <button type="button" class="agent-expand-btn"></button>
        </div>
      </div>
    `;

    const media = card.querySelector('.agent-media');
    const video = card.querySelector('video');
    const playBtn = card.querySelector('.agent-play-btn');
    const speedBtn = card.querySelector('.agent-speed-btn');
    const expandBtn = card.querySelector('.agent-expand-btn');
    const progressFill = card.querySelector('.agent-progress-fill');
    let loaded = false;
    let rate = 1;

    const syncCardUI = () => {
      const playing = !video.paused && !video.ended;
      card.dataset.playing = String(playing);
      playBtn.textContent = (playing ? 'Ⅱ ' : '▷ ') + u(playing ? 'pause' : 'play');
      syncBulkButton();
    };

    const play = async (exclusive = true) => {
      if (exclusive) {
        for (const [otherId, other] of cardControllers) {
          if (otherId !== task.id && !other.video.paused) other.pause();
        }
      }
      if (!loaded) {
        playBtn.textContent = u('loading');
        const src = await resolveVideoSrc(task.id);
        video.src = src;
        loaded = true;
      }
      video.playbackRate = rate;
      try { await video.play(); } catch {}
      syncCardUI();
    };

    const pause = () => {
      video.pause();
      syncCardUI();
    };

    const toggle = () => {
      if (video.paused) play(true);
      else pause();
    };

    media.addEventListener('click', toggle);
    playBtn.addEventListener('click', toggle);
    speedBtn.addEventListener('click', () => {
      rate = rate === 1 ? 2 : rate === 2 ? 0.5 : 1;
      video.playbackRate = rate;
      speedBtn.textContent = `${rate}×`;
    });
    expandBtn.addEventListener('click', () => openTheater(task.id));

    video.addEventListener('play', syncCardUI);
    video.addEventListener('pause', syncCardUI);
    video.addEventListener('timeupdate', () => {
      if (video.duration > 0) {
        progressFill.style.width = `${Math.min(100, (100 * video.currentTime) / video.duration).toFixed(1)}%`;
      }
    });

    gridEl.append(card);
    cardControllers.set(task.id, { task, card, video, play, pause, syncCardUI });
  }

  // Pause cards automatically when scrolled out of view
  const visObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) {
        const id = entry.target.id.replace(/^agent-/, '');
        const ctrl = cardControllers.get(id);
        if (ctrl && !ctrl.video.paused) ctrl.pause();
      }
    }
  }, { threshold: 0.05 });
  for (const ctrl of cardControllers.values()) visObserver.observe(ctrl.card);

  bulkBtn.addEventListener('click', async () => {
    if (bulkBtn.dataset.mode === 'pause') {
      for (const ctrl of cardControllers.values()) ctrl.pause();
    } else {
      // Play first 3 visible tasks side-by-side for a dynamic drone overview without saturating bandwidth
      const targets = visibleTasks().slice(0, 3);
      for (const task of targets) {
        const ctrl = cardControllers.get(task.id);
        if (ctrl) ctrl.play(false);
      }
    }
  });

  // Theater modal logic
  async function loadTheaterTask(taskId) {
    const task = TASKS.find(t => t.id === taskId);
    if (!task) return;
    theaterTaskId = taskId;
    for (const ctrl of cardControllers.values()) ctrl.pause();
    updateTheaterCopy();
    theaterVideo.poster = `./assets/agent-demos/${task.id}.jpg?v=20261209rt`;
    const src = await resolveVideoSrc(task.id);
    if (theaterTaskId !== taskId) return;
    theaterVideo.src = src;
    theaterVideo.playbackRate = theaterRate;
    theaterVideo.currentTime = 0;
    try { await theaterVideo.play(); } catch {}
    syncTheaterControls();
  }

  function openTheater(taskId) {
    if (!dialog.open) dialog.showModal();
    loadTheaterTask(taskId);
  }

  function stepTheater(delta) {
    const list = visibleTasks();
    const idx = list.findIndex(t => t.id === theaterTaskId);
    if (idx < 0 || !list.length) return;
    const next = list[(idx + delta + list.length) % list.length];
    loadTheaterTask(next.id);
  }

  function syncTheaterControls() {
    const playing = !theaterVideo.paused;
    theaterToggle.textContent = playing ? 'Ⅱ' : '▷';
    const dur = Number.isFinite(theaterVideo.duration) && theaterVideo.duration > 0 ? theaterVideo.duration : 0;
    if (!seekingTheater && dur > 0) {
      theaterSeek.max = String(dur);
      theaterSeek.value = String(theaterVideo.currentTime);
    }
    theaterClock.textContent = `${fmtTime(theaterVideo.currentTime)} / ${fmtTime(dur)}`;
  }

  function updateTheaterCopy() {
    const task = TASKS.find(t => t.id === theaterTaskId);
    if (!task) return;
    const lang = language === 'en' ? 'en' : 'zh';
    dialog.querySelector('#theater-index').textContent = task.index;
    dialog.querySelector('#theater-title').textContent = task.title[lang];
    dialog.querySelector('#theater-meta').textContent =
      `${FAMILY_META[task.family][lang]} · ${task.distance} · ${task.accuracy[lang]} · ${task.calls} ${u('callsUnit')}`;
    dialog.querySelector('#theater-goal').textContent = task.goal[lang];
    dialog.querySelector('#theater-obs').textContent = task.observation[lang];
  }

  theaterToggle.addEventListener('click', () => {
    if (theaterVideo.paused) theaterVideo.play().catch(() => {});
    else theaterVideo.pause();
  });
  theaterVideo.addEventListener('click', () => {
    if (theaterVideo.paused) theaterVideo.play().catch(() => {});
    else theaterVideo.pause();
  });
  theaterSpeed.addEventListener('click', () => {
    theaterRate = theaterRate === 1 ? 2 : theaterRate === 2 ? 0.5 : 1;
    theaterVideo.playbackRate = theaterRate;
    theaterSpeed.textContent = `${theaterRate}×`;
  });
  theaterSeek.addEventListener('pointerdown', () => { seekingTheater = true; });
  theaterSeek.addEventListener('input', () => {
    theaterVideo.currentTime = Number(theaterSeek.value);
    syncTheaterControls();
  });
  theaterSeek.addEventListener('change', () => { seekingTheater = false; });
  theaterVideo.addEventListener('timeupdate', syncTheaterControls);
  theaterVideo.addEventListener('loadedmetadata', syncTheaterControls);
  theaterVideo.addEventListener('play', syncTheaterControls);
  theaterVideo.addEventListener('pause', syncTheaterControls);

  dialog.querySelector('#theater-prev').addEventListener('click', () => stepTheater(-1));
  dialog.querySelector('#theater-next').addEventListener('click', () => stepTheater(1));
  dialog.querySelector('#theater-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { theaterVideo.pause(); });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); stepTheater(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); stepTheater(1); }
  });

  function refreshLanguage() {
    const lang = language === 'en' ? 'en' : 'zh';
    for (const el of section.querySelectorAll('[data-agent-text]')) {
      el.textContent = u(el.dataset.agentText);
    }
    for (const el of dialog.querySelectorAll('[data-agent-text]')) {
      el.textContent = u(el.dataset.agentText);
    }
    dialog.setAttribute('aria-label', u('dialogLabel'));
    dialog.querySelector('#theater-prev').textContent = '← ' + u('prev');
    dialog.querySelector('#theater-next').textContent = u('next') + ' →';
    dialog.querySelector('#theater-close').textContent = '× ' + u('close');

    for (const btn of tabButtons) {
      btn.querySelector('.agent-tab-label').textContent = FAMILY_META[btn.dataset.family][lang];
    }

    for (const ctrl of cardControllers.values()) {
      const { task, card } = ctrl;
      card.querySelector('.agent-family-pill').textContent = FAMILY_META[task.family][lang];
      card.querySelector('h3').textContent = task.title[lang];
      card.querySelector('.agent-card-stat').textContent = task.accuracy[lang];
      card.querySelector('.agent-card-goal').textContent = task.goal[lang];
      card.querySelector('.agent-card-quote').textContent = task.observation[lang];
      card.querySelector('.agent-calls-tag').textContent = `${task.calls} ${u('callsUnit')}`;
      card.querySelector('.agent-speed-btn').setAttribute('aria-label', u('speedLabel'));
      card.querySelector('.agent-expand-btn').textContent = '⤢ ' + u('expand');
      ctrl.syncCardUI();
    }
    updateTheaterCopy();
    syncBulkButton();
  }

  refreshLanguage();
  document.addEventListener('blueflow-language', refreshLanguage);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      for (const ctrl of cardControllers.values()) ctrl.pause();
      theaterVideo.pause();
    }
  });
}
