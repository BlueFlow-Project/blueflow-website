import { language } from './language.js?v=20261209r2';

const REAL_UI = {
  // Overview strip
  ovEyebrow:   ['闭环框架 · Build → Solve → Learn → Repair', 'Closed-Loop Architecture · Build → Solve → Learn → Repair'],
  ovHeading:   ['从实景扫描到真机闭环行动', 'From Raw Scans to Closed-Loop Real Action'],
  ovSummary:   [
    'BlueFlow 让大模型智能体聚焦于擅长的场景建模与视觉高层决策，而将连续控制交给经典运动规划与可验证数据飞轮：先重建并校准仿真环境，再零样本执行跨房间任务，进而通过仿真数据飞轮训练可部署到真机的 π0.5 VLA 策略，并在闭环中诊断修复策略短板。',
    'BlueFlow keeps agents on what they do best—generating verified simulation assets and choosing high-level actions from onboard images—while delegating continuous motion to classical controllers and feeding verified runs into a data flywheel that trains and repairs a real-robot π0.5 VLA policy.'
  ],
  // Part III Real Robot
  realEyebrow: ['第三部分 · 真机部署与虚实对齐验证', 'Part III · Real-Robot Deployment & Sim-to-Real Verification'],
  realHeading: ['真机货架抓取与虚实同步实测', 'Real-World Hardware & Sim-to-Real'],
  realIntro:   [
    '规划智能体与两阶段定向修复后的 π0.5 VLA 策略均已直接部署至配备 BrainCo Revo2 灵巧手与校准机载相机的 Unitree G1 人形真机，在真实冲孔货架上完成端到端闭环抓取。',
    'Both the zero-shot planner agent and the two-stage repaired π0.5 VLA policy deploy directly to a physical Unitree G1 fitted with BrainCo Revo2 dexterous hands and calibrated onboard cameras for closed-loop shelf grasping.'
  ],
  mRealSucc:   ['真机闭环 VLA 抓取成功率', 'Real-Robot VLA Grasps'],
  mFreq:       ['真机动作块控制频率', 'Closed-Loop Control Rate'],
  mCalib:      ['相机与灵巧手实拍校准项', 'Calibrated Hardware Checks'],
  mRealDemos:  ['协同微调真机示教轨迹', 'Real Demos Mixed with Sim'],
  realBanner:  [
    '以下均为 1× 实机原速录制：左侧为 Unitree G1 真机货架抓绿茶完整闭环过程，右侧为校准 MuJoCo 仿真与真机双相机画面及七轴关节轨迹同步对照。',
    'Both hardware clips play at 1× real-time: physical Unitree G1 autonomous shelf grasping (left) and synchronized calibrated MuJoCo simulation vs. real onboard cameras & 7-DoF joint trajectories (right).'
  ],
  rvsTitle:    ['交互式「真机实拍 ↔ 仿真渲染」细节对照', 'Interactive Real ↔ Sim Visual Fidelity'],
  rvsSub:      ['左右拖动滑块，逐一比对 14 处真机机载视角、硬件铭牌与办公实景的虚实还原', 'Drag the divider to compare real robot cameras & phone photos against MuJoCo renders across 14 calibrated details'],
  rvsRealTag:  ['REAL · 真机实拍', 'REAL · Photo'],
  rvsSimTag:   ['SIM · MuJoCo 仿真', 'SIM · MuJoCo'],
  rvsDragHint: ['左右拖动滑块对比', 'Drag to compare'],
  rvsReset:    ['50 / 50 居中', 'Reset 50 / 50'],
  rvsPlateBtn: ['十图总览 ↗', 'Full 10-Pair Plate ↗'],
  rvsPrev:     ['上一组对照', 'Previous pair'],
  rvsNext:     ['下一组对照', 'Next pair'],
  rvsSliderAria: ['真机实拍与仿真渲染对比滑块', 'Real photo versus simulation render comparison slider'],
  evTitle:     ['真机多品货架与灵巧手抓取实拍', 'Physical Shelf & Dexterous Grasp Stills'],
  evHint:      ['点击任意实拍图查看大图', 'Click any still to inspect full resolution'],
  // Findings
  findEyebrow: ['第四部分 · 闭环评估中的两项探索性发现', 'Part IV · Exploratory Findings from Closing the Loop'],
  findHeading: ['渲染边缘噪声敏感度与免全量重训定向修复', 'Edge-Noise Sensitivity (H1) & Targeted Policy Repair (H2)'],
  findIntro:   [
    '将仿真到真机闭环打通后，闭环评测暴露出两项容易被忽视的深层现象：极少量物体边缘像素的渲染抖动足以翻转 VLA 策略成败（H1），而按阶段诊断误差后可通过局部微调与投影权重编辑免重训修复抓取失败（H2）。',
    'Closing the real-to-sim-to-real loop revealed two unexpected behaviors: tiny GPU edge-pixel flicker can flip closed-loop VLA rollouts even when strong global noise does not (H1), and per-phase action diagnostics enable targeted weight repair without full retraining (H2).'
  ],
  play:        ['播放', 'Play'],
  pause:       ['暂停', 'Pause'],
  loading:     ['载入中…', 'Loading…'],
  fullscreen:  ['全屏', 'Fullscreen'],
  close:       ['关闭', 'Close'],
  photoLabel:  ['高清实拍图预览', 'High-resolution hardware image preview'],
};

const tr = key => REAL_UI[key][language === 'en' ? 1 : 0];

const LOOP_STEPS = [
  {
    num: '01', href: '#asset-atlas',
    title: { zh: 'Build · 智能体场景重建', en: 'Build · Agent Scene Reconstruction' },
    desc:  {
      zh: '从实景 RGB-D 扫描与 CAD 自动构建 MuJoCo 办公楼层与货架，逐次通过留出深度与物理稳定性校验，并完成六项真机相机与 Revo2 灵巧手校准。',
      en: 'Turns raw walkthrough scans and CAD into a verified MuJoCo office floor with held-out depth checks, physics drop tests, and six hardware camera/hand calibrations.'
    },
    kpi:   { zh: '15 件交互式三维资产 · 39 m 连续通道', en: '15 interactive 3D assets · 39 m continuous routes' }
  },
  {
    num: '02', href: '#agent-control',
    title: { zh: 'Solve · 纯视觉零样本规划', en: 'Solve · Zero-Shot Camera-Only Control' },
    desc:  {
      zh: '规划智能体仅凭机载头视、下视与腕部画面，零样本调用导航、视觉对中、无碰撞伸臂与柔顺放瓶技能，无需读取仿真器隐状态或逐任务脚本。',
      en: 'Commands navigation, visual centering, BiRRT reaching, dexterous grasping, and compliant placement strictly from onboard cameras—no simulator state, no task scripts.'
    },
    kpi:   { zh: '12/12 演示任务零样本成功 · 2–5 次调用', en: '12/12 zero-shot demos · 2–5 planner calls' }
  },
  {
    num: '03', href: '#real-robot',
    title: { zh: 'Learn & Deploy · 飞轮与真机', en: 'Learn & Deploy · Flywheel & Hardware' },
    desc:  {
      zh: '自动筛选并域随机化 230 条基础仿真轨迹（约 137k 帧 + 19k 恢复帧），结合 30 条真机示教微调 π0.5 VLA，并直接部署至 Unitree G1 真机验证。',
      en: 'Filters and randomizes verified runs (137k frames + 19k recovery labels) with 30 real demos to train π0.5 VLA, deploying directly to our physical Unitree G1.'
    },
    kpi:   { zh: '6/10 真机闭环货架抓取 · 30 Hz 实测', en: '6/10 real-robot closed-loop grasps · 30 Hz' }
  },
  {
    num: '04', href: '#findings',
    title: { zh: 'Repair · 闭环诊断与定向修复', en: 'Repair · Closed-Loop Diagnosis & Repair' },
    desc:  {
      zh: '定位渲染边缘微噪放大（H1）与闭合前夹爪误差突增（H2），冻结视觉语言主干做两阶段定向修复，将未见货架摆放位抓取成功率从 73% 提升至 90%。',
      en: 'Pinpoints GPU edge-jitter amplification (H1) and pre-close gripper drift (H2); two-stage targeted repair lifts unseen shelf grasp success from 73% to 90% without retraining the backbone.'
    },
    kpi:   { zh: '未见摆放位 22/30 → 27/30 (+17%)', en: 'Unseen placements 22/30 → 27/30 (+17%)' }
  }
];

const REAL_VIDEOS = [
  {
    id: 'real-g1-greentea',
    portrait: true,
    kind: 'hardware',
    tag: { zh: 'Unitree G1 + Revo2 真机实测', en: 'Unitree G1 + Revo2 · Hardware' },
    duration: '0:35',
    title: { zh: '真机货架绿茶自主抓取与稳妥撤回', en: 'Physical Unitree G1 Shelf Green Tea Grasp' },
    desc: {
      zh: 'Unitree G1 在真实白色冲孔金属货架前完成完整闭环：伸臂对准、BrainCo Revo2 五指包络抓握 500 mL 绿茶瓶、清晰抬离层板并平稳撤回。',
      en: 'Unedited 1× real-time hardware rollout on the physical perforated metal shelf: approach, five-finger BrainCo Revo2 wrap around the 500 mL green tea bottle, clean lift clear of the rail, and stable retract.'
    },
    meta: { zh: '1× 真机原速 · 500 mL 绿茶 · 无人工遥操', en: '1× real-time · 500 mL green tea · autonomous' }
  },
  {
    id: 'real-sim-aligned',
    portrait: false,
    kind: 'aligned',
    tag: { zh: '仿真 vs 真机 同步对齐', en: 'Aligned Sim vs. Real · Dual Cam' },
    duration: '0:13',
    title: { zh: '校准仿真与真机双视角及七轴轨迹同步回放', en: 'Synchronized Calibrated Sim vs. Real Hardware Replay' },
    desc: {
      zh: '左侧为校准后的 MuJoCo 仿真，右侧为真机 Unitree G1 实拍：同步展示头部下视与 116° 广角右腕相机画面，以及肩/肘/腕/灵巧手关节实时重合曲线。',
      en: 'Side-by-side 1× replay of our calibrated MuJoCo simulation (left) against physical Unitree G1 hardware (right), matching head-down & 116° wide-angle wrist views plus live 7-DoF arm and gripper traces.'
    },
    meta: { zh: '头部下视 + 116° 腕部相机 · 实时关节对齐', en: 'Head-down + 116° wrist cam · live joint sync' }
  }
];

const REAL_VS_SIM_PAIRS = [
  {
    slug: '11-onboard-head-grasp',
    title: { zh: '机载头视 · 货架抓握', en: 'Onboard head cam · Grasp' },
    desc:  { zh: 'Unitree G1 头部下视机载相机：真实绿茶瓶、金属冲孔货架与 Revo2 抓握姿态 1:1 对齐', en: 'G1 head-down onboard camera: real shelf rail, green tea bottle & BrainCo Revo2 grasp aligned 1:1.' }
  },
  {
    slug: '12-onboard-wrist-grasp',
    title: { zh: '116° 右腕 · 指尖包络', en: '116° wrist cam · Wrap' },
    desc:  { zh: '校准 D405 广角腕部视角：自动曝光白平衡、广角暗角、袖套与指尖包络虚实重合', en: 'Calibrated 116° wrist camera: auto-exposure, wide-angle vignette, sleeve & finger wrap matched.' }
  },
  {
    slug: '13-metal-plaques',
    title: { zh: '电梯厅九块金属铭牌', en: 'Nine metal plaques' },
    desc:  { zh: 'D 梯旁九块拉丝不锈钢与烫金荣誉铭牌，实拍金属反光与高清复原纹理像素级对齐', en: 'Nine brushed-steel & gold institutional plaques beside Elevator D matched to sub-pixel precision.' }
  },
  {
    slug: '14-reception-desk',
    title: { zh: '前台弧形接待台', en: 'Reception desk' },
    desc:  { zh: '电梯厅门口直视视角：弧形蓝白前台、立体字标、后墙曲边与地贴透视精准贴合', en: 'Elevator doorway view: curved reception counter, 3D logo lettering, back trim & floor decal.' }
  },
  {
    slug: '10-meeting-room',
    title: { zh: '玻璃会议室', en: 'Meeting room' },
    desc:  { zh: '会议长桌、转椅、玻璃门框与室内光影透视精确对齐', en: 'Conference table, swivel chairs, glass door, and room perspective aligned.' }
  },
  {
    slug: '03-bottle-labels',
    title: { zh: '饮品瓶身标签', en: 'Bottle labels' },
    desc:  { zh: '绿茶与可乐营养成分表高解析印刷纹理 1:1 复原', en: 'High-resolution green tea & Coca-Cola nutrition labels matched 1:1.' }
  },
  {
    slug: '06-exhibition-mural',
    title: { zh: '展厅全景主墙', en: 'Exhibition mural' },
    desc:  { zh: '同心圆弧结构、多层级文字与右侧信息栏完整还原', en: 'Concentric diagram arcs, hierarchy typography, and side callouts.' }
  },
  {
    slug: '04-rollup-posters',
    title: { zh: '双幅易拉宝展架', en: 'Roll-up posters' },
    desc:  { zh: '机械臂与人形机器人主题易拉宝版面及尺寸精准匹配', en: 'Robotic arm & humanoid roll-up standee artwork and framing.' }
  },
  {
    slug: '08-elevator-doors',
    title: { zh: '电梯厅门与电子屏', en: 'Elevator doors' },
    desc:  { zh: '拉丝不锈钢门套、门号标识与壁挂液晶广告屏实景校准', en: 'Brushed steel elevator doors, signage, and wall-mounted display.' }
  },
  {
    slug: '07-floor-decal',
    title: { zh: '地面十字导视贴', en: 'Floor decal' },
    desc:  { zh: '地毯拼接质感与四向箭头导视地贴几何透视贴合', en: 'Carpet tile texture and four-way directional floor decal geometry.' }
  },
  {
    slug: '09-exhibit-corner',
    title: { zh: '展台与机器人角', en: 'Exhibit corner' },
    desc:  { zh: '蓝色展桌、展示机器人与叠放宣传方柱空间还原', en: 'Blue draped demo booth, display robot, and stacked signage cubes.' }
  },
  {
    slug: '02-office-booths',
    title: { zh: '开放卡座与大厅', en: 'Office booths' },
    desc:  { zh: '木纹拱形卡座隔断、桌椅及后方环形大厅层次对齐', en: 'Wooden arched booths, seating, and circular lobby backdrop.' }
  },
  {
    slug: '05-partner-wall',
    title: { zh: '生态合作标识墙', en: 'Partner logo wall' },
    desc:  { zh: '整墙多排合作企业铭牌矩阵与走廊斜视透视一致复现', en: 'Multi-row partner plaque matrix and corridor perspective.' }
  },
  {
    slug: '01-slogan-mural',
    title: { zh: '书法标语文化墙', en: 'Slogan mural' },
    desc:  { zh: '红紫渐变分缝墙板与毛笔书法笔触色彩保真复原', en: 'Gradient wall panels, vertical seams, and brush calligraphy.' }
  }
];

const EVIDENCE_PHOTOS = [
  {
    file: 'real-shelf-multisku.jpg',
    title: { zh: '真实多品货架场景（可乐与绿茶）', en: 'Multi-SKU Real Shelf (Coca-Cola & Green Tea)' },
    sub:   { zh: 'Unitree G1 面对真实冲孔货架上的可乐与绿茶阵列', en: 'Unitree G1 positioned at the real perforated shelf stocked with Coca-Cola & Green Tea' }
  },
  {
    file: 'real-g1-wrap-closeup.jpg',
    title: { zh: 'BrainCo Revo2 真机灵巧指包络特写', en: 'BrainCo Revo2 Dexterous Finger Wrap' },
    sub:   { zh: '哑光黑橡胶指垫稳定包络瓶身，腕部校准 D405 支架清晰可见', en: 'Matte-black rubber pads wrapping the bottle with calibrated D405 wrist mount' }
  },
  {
    file: 'real-g1-lift-closeup.jpg',
    title: { zh: '货架层板净空抬离验证', en: 'Clean Rail Clearance & Bottle Lift' },
    sub:   { zh: '无碰撞抬离货架护栏并保持瓶身直立稳固', en: 'Collision-free lift clear of the front shelf rail with stable upright hold' }
  }
];

const FULL_PLATE_PHOTO = {
  file: 'real-vs-sim-plate.jpg',
  title: { zh: '十项真实实拍 vs MuJoCo 仿真细节总览', en: 'Real Photos vs. MuJoCo Renders (10-Pair Overview)' },
  sub:   { zh: '涵盖书法墙、开放卡座、绿茶/可乐标签、易拉宝展架、电梯门与玻璃会议室', en: 'Slogan mural, booths, green tea & Coca-Cola labels, posters, elevator doors, and meeting room' }
};

const FINDINGS = [
  {
    id: 'H1',
    badge: { zh: '探索性发现 H1 · 视觉鲁棒性', en: 'Exploratory Finding H1 · Vision Robustness' },
    title: { zh: '渲染器物体边缘微噪敏感度', en: 'Renderer Edge-Noise Sensitivity' },
    body:  {
      zh: '在相同随机种子下，GPU 多重采样抗锯齿（MSAA）仅导致二百万像素中 5–86 个物体边缘像素产生 1 个灰度级抖动，却在视觉编码器内逐层放大约 1000 倍并翻转闭环抓取结果；相反，整图施加强度大得多的全局高斯噪声（42 dB PSNR）仍保持 8/8 全成功。',
      en: 'Under identical seeds, GPU multisample anti-aliasing shifts just 5–86 edge pixels out of two million by one intensity level—yet those edge perturbations survive downsampling, amplify by ~10³× inside the vision encoder, and flip closed-loop outcomes even at 83.5 dB PSNR, while 42 dB whole-image Gaussian noise still succeeds at 8/8.'
    },
    stats: [
      { v: '~10³×', l: { zh: '编码器内特征漂移放大', en: 'Vision feature drift growth' } },
      { v: '8/8 → 6/8', l: { zh: '仅扰动 200 个边缘像素', en: '200 edge pixels perturbed' } },
      { v: '8/8', l: { zh: '42 dB 全图高斯噪声仍稳', en: '42 dB global Gaussian noise' } },
    ]
  },
  {
    id: 'H2',
    badge: { zh: '探索性发现 H2 · 递归自修复', en: 'Exploratory Finding H2 · Targeted Repair (RSI)' },
    title: { zh: '免全量重训的两阶段定向策略修复', en: 'Targeted Policy Repair Without Full Retraining' },
    body:  {
      zh: '按阶段拆解动作误差发现，闭合前瞬间的夹爪误差骤增至接近阶段的约 80 倍。我们冻结大视觉语言主干，先在失败回放上短时微调 LoRA 适配器与动作解码器，再施加正交投影输出层编辑以保护既有正常接近技能，将未见货架位置的闭环抓取成功率从 73% 提升至 90%。',
      en: 'Per-phase diagnostics show gripper error spikes ~80× right before closing. Freezing the vision-language backbone, our two-stage repair briefly fine-tunes LoRA adapters and the action head on failure episodes, then applies a projected output-layer edit that preserves working approach phases—raising unseen shelf grasp success from 73% to 90%.'
    },
    stats: [
      { v: '73% → 90%', l: { zh: '未见摆放位 (22/30 → 27/30)', en: 'Unseen placements (22/30 → 27/30)' } },
      { v: '4/8 → 8/8', l: { zh: '已见摆放位闭环成功率', en: 'Seen placements closed-loop' } },
      { v: '0', l: { zh: '无需重训 VLM 骨干网络', en: 'VLM backbone retrainings' } },
    ]
  }
];

const realBlobCache = new Map();
const realBlobPending = new Map();

async function resolveRealVideoSrc(id) {
  if (realBlobCache.has(id)) return realBlobCache.get(id);
  if (realBlobPending.has(id)) return realBlobPending.get(id);
  const url = `./assets/real-robot/${id}.mp4?v=20261209r1`;
  const p = (async () => {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const b = await r.blob();
      if (!b.size) throw new Error('Empty');
      const obj = URL.createObjectURL(b);
      realBlobCache.set(id, obj);
      return obj;
    } catch {
      return url;
    } finally {
      realBlobPending.delete(id);
    }
  })();
  realBlobPending.set(id, p);
  return p;
}

const overviewEl = document.querySelector('#overview');
const realEl = document.querySelector('#real-robot');
const findingsEl = document.querySelector('#findings');
const photoDialog = document.querySelector('#photo-dialog');
const realControllers = new Map();

// Build Overview section
if (overviewEl) {
  overviewEl.innerHTML = `
    <div class="overview-top">
      <div>
        <p class="overview-eyebrow" data-ps-text="ovEyebrow"></p>
        <h2 id="overview-title" data-ps-text="ovHeading"></h2>
      </div>
      <p class="overview-summary" data-ps-text="ovSummary"></p>
    </div>
    <div class="loop-grid">
      ${LOOP_STEPS.map(s => `
        <a class="loop-step" href="${s.href}" data-loop="${s.num}">
          <div class="loop-step-head">
            <span class="loop-num">${s.num}</span>
            <span class="loop-arrow" aria-hidden="true">↗</span>
          </div>
          <h3></h3>
          <p></p>
          <span class="loop-kpi"></span>
        </a>
      `).join('')}
    </div>
  `;
}

// Build Part III Real Robot section
if (realEl) {
  const makeCardHTML = item => `
    <article class="real-card ${item.portrait ? 'real-card--portrait' : ''}" id="card-${item.id}" data-playing="false">
      <div class="real-media">
        <video muted loop playsinline preload="none" poster="./assets/real-robot/${item.id}.jpg?v=20261209r1"></video>
        <div class="agent-badge-row">
          <span class="real-tag-pill" data-kind="${item.kind}"></span>
          <span class="agent-duration-pill">${item.duration}</span>
        </div>
        <button type="button" class="agent-play-overlay" aria-label="Play ${item.id}">
          <span class="agent-play-circle" aria-hidden="true">▷</span>
        </button>
        <span class="agent-progress-bar" aria-hidden="true"><span class="agent-progress-fill"></span></span>
      </div>
      <div class="agent-card-body">
        <div class="agent-card-head">
          <h3></h3>
        </div>
        <p class="agent-card-goal"></p>
      </div>
      <div class="agent-card-controls">
        <div class="agent-card-tags"><span class="agent-mini-tag real-meta-tag"></span></div>
        <div class="agent-card-btns">
          <button type="button" class="agent-play-btn"></button>
          <button type="button" class="agent-speed-btn">1×</button>
          <button type="button" class="agent-expand-btn"></button>
        </div>
      </div>
    </article>
  `;

  realEl.innerHTML = `
    <div class="agent-header">
      <div class="agent-header-main">
        <p class="agent-eyebrow" data-ps-text="realEyebrow"></p>
        <h2 id="real-robot-title" data-ps-text="realHeading"></h2>
      </div>
      <p class="agent-header-copy" data-ps-text="realIntro"></p>
    </div>
    <div class="agent-metrics">
      <div class="agent-metric"><span class="agent-metric-value">6 / 10</span><span class="agent-metric-label" data-ps-text="mRealSucc"></span></div>
      <div class="agent-metric"><span class="agent-metric-value">30 Hz</span><span class="agent-metric-label" data-ps-text="mFreq"></span></div>
      <div class="agent-metric"><span class="agent-metric-value">6</span><span class="agent-metric-label" data-ps-text="mCalib"></span></div>
      <div class="agent-metric"><span class="agent-metric-value">30</span><span class="agent-metric-label" data-ps-text="mRealDemos"></span></div>
    </div>
    <div class="real-note-banner"><span data-ps-text="realBanner"></span></div>
    <div class="real-showcase">
      ${makeCardHTML(REAL_VIDEOS[0])}
      ${makeCardHTML(REAL_VIDEOS[1])}
    </div>
    <div class="rvs-block" id="real-vs-sim-slider">
      <div class="rvs-heading">
        <div>
          <h3 data-ps-text="rvsTitle"></h3>
          <p class="rvs-sub" data-ps-text="rvsSub"></p>
        </div>
        <div class="rvs-heading-actions">
          <button type="button" class="rvs-action-btn" id="rvs-reset-btn" data-ps-text="rvsReset"></button>
          <button type="button" class="rvs-action-btn rvs-action-btn--accent" id="rvs-plate-btn" data-ps-text="rvsPlateBtn"></button>
        </div>
      </div>
      <div class="rvs-layout">
        <div class="rvs-stage-col">
          <div class="rvs-stage" id="rvs-stage" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" style="--split: 50%;" data-interacted="false">
            <img class="rvs-img rvs-img--sim" id="rvs-sim-img" src="./assets/real-vs-sim/${REAL_VS_SIM_PAIRS[0].slug}-sim.jpg?v=20261209r2" alt="" draggable="false">
            <div class="rvs-real-layer">
              <img class="rvs-img rvs-img--real" id="rvs-real-img" src="./assets/real-vs-sim/${REAL_VS_SIM_PAIRS[0].slug}-real.jpg?v=20261209r2" alt="" draggable="false">
            </div>
            <span class="rvs-corner-pill rvs-corner-pill--real" data-ps-text="rvsRealTag"></span>
            <span class="rvs-corner-pill rvs-corner-pill--sim" data-ps-text="rvsSimTag"></span>
            <span class="rvs-drag-hint" data-ps-text="rvsDragHint"></span>
            <div class="rvs-divider" aria-hidden="true">
              <span class="rvs-handle">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg>
              </span>
            </div>
          </div>
          <div class="rvs-caption-bar">
            <div class="rvs-caption-copy">
              <div class="rvs-caption-top">
                <span class="rvs-counter" id="rvs-counter">01 / ${REAL_VS_SIM_PAIRS.length}</span>
                <strong id="rvs-pair-title"></strong>
              </div>
              <p id="rvs-pair-desc"></p>
            </div>
            <div class="rvs-step-nav">
              <button type="button" class="rvs-step-btn" id="rvs-prev-btn">←</button>
              <button type="button" class="rvs-step-btn" id="rvs-next-btn">→</button>
            </div>
          </div>
        </div>
        <div class="rvs-picker" role="listbox" id="rvs-picker">
          ${REAL_VS_SIM_PAIRS.map((pair, idx) => `
            <button type="button" class="rvs-thumb-btn" role="option" data-rvs-idx="${idx}" aria-selected="${idx === 0 ? 'true' : 'false'}">
              <span class="rvs-thumb-img">
                <img loading="lazy" src="./assets/real-vs-sim/${pair.slug}-real.jpg?v=20261209r2" alt="" draggable="false">
              </span>
              <span class="rvs-thumb-meta">
                <span class="rvs-thumb-num">${String(idx + 1).padStart(2, '0')}</span>
                <span class="rvs-thumb-label"></span>
              </span>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
    <div class="evidence-heading">
      <h3 data-ps-text="evTitle"></h3>
      <span data-ps-text="evHint"></span>
    </div>
    <div class="evidence-grid">
      ${EVIDENCE_PHOTOS.map((ph, idx) => `
        <button type="button" class="evidence-card" data-photo-idx="${idx}">
          <span class="evidence-thumb"><img loading="lazy" src="./assets/real-robot/${ph.file}?v=20261209r1" alt=""></span>
          <span class="evidence-caption"><strong></strong><span></span></span>
        </button>
      `).join('')}
    </div>
  `;

  // Wire video playback & fullscreen
  for (const item of REAL_VIDEOS) {
    const card = realEl.querySelector('#card-' + item.id);
    const media = card.querySelector('.real-media');
    const video = card.querySelector('video');
    const playBtn = card.querySelector('.agent-play-btn');
    const speedBtn = card.querySelector('.agent-speed-btn');
    const fsBtn = card.querySelector('.agent-expand-btn');
    const fill = card.querySelector('.agent-progress-fill');
    let loaded = false;
    let rate = 1;

    const syncUI = () => {
      const playing = !video.paused && !video.ended;
      card.dataset.playing = String(playing);
      playBtn.textContent = (playing ? 'Ⅱ ' : '▷ ') + tr(playing ? 'pause' : 'play');
    };

    const play = async () => {
      for (const [oid, other] of realControllers) {
        if (oid !== item.id && !other.video.paused) other.video.pause();
      }
      if (!loaded) {
        playBtn.textContent = tr('loading');
        video.src = await resolveRealVideoSrc(item.id);
        loaded = true;
      }
      video.playbackRate = rate;
      try { await video.play(); } catch {}
      syncUI();
    };

    const toggle = () => { if (video.paused) play(); else { video.pause(); syncUI(); } };
    media.addEventListener('click', toggle);
    playBtn.addEventListener('click', toggle);
    speedBtn.addEventListener('click', () => {
      rate = rate === 1 ? 2 : rate === 2 ? 0.5 : 1;
      video.playbackRate = rate;
      speedBtn.textContent = `${rate}×`;
    });
    fsBtn.addEventListener('click', async () => {
      if (!loaded) await play();
      try {
        if (video.requestFullscreen) await video.requestFullscreen();
        else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      } catch {}
    });
    video.addEventListener('play', syncUI);
    video.addEventListener('pause', syncUI);
    video.addEventListener('timeupdate', () => {
      if (video.duration > 0) fill.style.width = `${Math.min(100, (100 * video.currentTime) / video.duration).toFixed(1)}%`;
    });
    realControllers.set(item.id, { item, card, video, syncUI });
  }

  // Pause real videos when scrolled off-screen
  const obs = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) {
        const id = e.target.id.replace(/^card-/, '');
        const c = realControllers.get(id);
        if (c && !c.video.paused) c.video.pause();
      }
    }
  }, { threshold: 0.05 });
  for (const c of realControllers.values()) obs.observe(c.card);

  // Wire interactive Real vs. Sim comparison slider
  const rvsStage = realEl.querySelector('#rvs-stage');
  const rvsRealImg = realEl.querySelector('#rvs-real-img');
  const rvsSimImg = realEl.querySelector('#rvs-sim-img');
  const rvsCounter = realEl.querySelector('#rvs-counter');
  const rvsPairTitle = realEl.querySelector('#rvs-pair-title');
  const rvsPairDesc = realEl.querySelector('#rvs-pair-desc');
  const rvsPrevBtn = realEl.querySelector('#rvs-prev-btn');
  const rvsNextBtn = realEl.querySelector('#rvs-next-btn');
  const rvsResetBtn = realEl.querySelector('#rvs-reset-btn');
  const rvsPlateBtn = realEl.querySelector('#rvs-plate-btn');
  const rvsThumbs = [...realEl.querySelectorAll('.rvs-thumb-btn')];
  let rvsIdx = 0;
  let rvsSplit = 50;
  let rvsDragging = false;

  const setRvsSplit = (pct, userActed = false) => {
    rvsSplit = Math.max(0, Math.min(100, pct));
    rvsStage.style.setProperty('--split', rvsSplit.toFixed(2) + '%');
    rvsStage.setAttribute('aria-valuenow', String(Math.round(rvsSplit)));
    rvsStage.dataset.nearLeft = String(rvsSplit < 15);
    rvsStage.dataset.nearRight = String(rvsSplit > 85);
    if (userActed && rvsStage.dataset.interacted !== 'true') {
      rvsStage.dataset.interacted = 'true';
    }
  };

  const updateRvsCopy = () => {
    const lang = language === 'en' ? 'en' : 'zh';
    const pair = REAL_VS_SIM_PAIRS[rvsIdx];
    rvsCounter.textContent = `${String(rvsIdx + 1).padStart(2, '0')} / ${REAL_VS_SIM_PAIRS.length}`;
    rvsPairTitle.textContent = pair.title[lang];
    rvsPairDesc.textContent = pair.desc[lang];
    rvsRealImg.alt = `${pair.title[lang]} — ${tr('rvsRealTag')}`;
    rvsSimImg.alt = `${pair.title[lang]} — ${tr('rvsSimTag')}`;
    rvsStage.setAttribute('aria-label', `${tr('rvsSliderAria')}: ${pair.title[lang]}`);
    rvsPrevBtn.setAttribute('aria-label', tr('rvsPrev'));
    rvsNextBtn.setAttribute('aria-label', tr('rvsNext'));
    rvsThumbs.forEach((btn, i) => {
      btn.querySelector('.rvs-thumb-label').textContent = REAL_VS_SIM_PAIRS[i].title[lang];
      btn.querySelector('img').alt = REAL_VS_SIM_PAIRS[i].title[lang];
    });
  };

  const selectRvsPair = idx => {
    rvsIdx = (idx + REAL_VS_SIM_PAIRS.length) % REAL_VS_SIM_PAIRS.length;
    const pair = REAL_VS_SIM_PAIRS[rvsIdx];
    const v = '?v=20261209r2';
    rvsRealImg.src = `./assets/real-vs-sim/${pair.slug}-real.jpg${v}`;
    rvsSimImg.src = `./assets/real-vs-sim/${pair.slug}-sim.jpg${v}`;
    rvsThumbs.forEach((btn, i) => btn.setAttribute('aria-selected', String(i === rvsIdx)));
    if (rvsSplit < 12 || rvsSplit > 88) setRvsSplit(50);
    updateRvsCopy();
    // Preload next pair quietly
    const nextPair = REAL_VS_SIM_PAIRS[(rvsIdx + 1) % REAL_VS_SIM_PAIRS.length];
    new Image().src = `./assets/real-vs-sim/${nextPair.slug}-real.jpg${v}`;
    new Image().src = `./assets/real-vs-sim/${nextPair.slug}-sim.jpg${v}`;
  };

  const splitFromPointer = event => {
    const rect = rvsStage.getBoundingClientRect();
    if (rect.width <= 0) return;
    setRvsSplit(((event.clientX - rect.left) / rect.width) * 100, true);
  };

  rvsStage.addEventListener('pointerdown', event => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    rvsDragging = true;
    rvsStage.dataset.dragging = 'true';
    rvsStage.setPointerCapture(event.pointerId);
    splitFromPointer(event);
  });
  rvsStage.addEventListener('pointermove', event => {
    if (!rvsDragging) return;
    splitFromPointer(event);
  });
  const endRvsDrag = event => {
    if (!rvsDragging) return;
    rvsDragging = false;
    rvsStage.dataset.dragging = 'false';
    try { rvsStage.releasePointerCapture(event.pointerId); } catch {}
  };
  rvsStage.addEventListener('pointerup', endRvsDrag);
  rvsStage.addEventListener('pointercancel', endRvsDrag);
  rvsStage.addEventListener('keydown', event => {
    const step = event.shiftKey ? 1 : 5;
    if (event.key === 'ArrowLeft') { event.preventDefault(); setRvsSplit(rvsSplit - step, true); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); setRvsSplit(rvsSplit + step, true); }
    else if (event.key === 'Home') { event.preventDefault(); setRvsSplit(0, true); }
    else if (event.key === 'End') { event.preventDefault(); setRvsSplit(100, true); }
  });
  rvsResetBtn.addEventListener('click', () => setRvsSplit(50, true));
  rvsPrevBtn.addEventListener('click', () => selectRvsPair(rvsIdx - 1));
  rvsNextBtn.addEventListener('click', () => selectRvsPair(rvsIdx + 1));
  rvsThumbs.forEach((btn, idx) => btn.addEventListener('click', () => selectRvsPair(idx)));
  realEl._refreshRvs = updateRvsCopy;
  setRvsSplit(50, false);

  // Wire photo lightbox
  if (photoDialog) {
    photoDialog.innerHTML = `
      <div class="photo-dialog-top">
        <h3 id="photo-dialog-title"></h3>
        <button type="button" id="photo-dialog-close"></button>
      </div>
      <img class="photo-dialog-img" id="photo-dialog-img" alt="">
      <p class="photo-dialog-desc" id="photo-dialog-desc"></p>
    `;
    const pImg = photoDialog.querySelector('#photo-dialog-img');
    const pTitle = photoDialog.querySelector('#photo-dialog-title');
    const pDesc = photoDialog.querySelector('#photo-dialog-desc');
    const pClose = photoDialog.querySelector('#photo-dialog-close');
    let activePhoto = EVIDENCE_PHOTOS[0];

    const openPhoto = ph => {
      activePhoto = ph;
      const lang = language === 'en' ? 'en' : 'zh';
      pImg.src = `./assets/real-robot/${ph.file}?v=20261209r1`;
      pImg.alt = ph.title[lang];
      pTitle.textContent = ph.title[lang];
      pDesc.textContent = ph.sub[lang];
      if (!photoDialog.open) photoDialog.showModal();
    };
    pClose.addEventListener('click', () => photoDialog.close());
    photoDialog.addEventListener('click', e => {
      if (e.target !== photoDialog) return;
      const b = photoDialog.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) photoDialog.close();
    });
    for (const btn of realEl.querySelectorAll('.evidence-card')) {
      btn.addEventListener('click', () => openPhoto(EVIDENCE_PHOTOS[Number(btn.dataset.photoIdx)]));
    }
    rvsPlateBtn?.addEventListener('click', () => openPhoto(FULL_PLATE_PHOTO));
    photoDialog._refresh = () => {
      const ph = activePhoto;
      const lang = language === 'en' ? 'en' : 'zh';
      pTitle.textContent = ph.title[lang];
      pDesc.textContent = ph.sub[lang];
      pClose.textContent = '× ' + tr('close');
      photoDialog.setAttribute('aria-label', tr('photoLabel'));
    };
  }
}

// Build Findings section
if (findingsEl) {
  findingsEl.innerHTML = `
    <div class="agent-header">
      <div class="agent-header-main">
        <p class="agent-eyebrow" data-ps-text="findEyebrow"></p>
        <h2 id="findings-title" data-ps-text="findHeading"></h2>
      </div>
      <p class="agent-header-copy" data-ps-text="findIntro"></p>
    </div>
    <div class="findings-grid">
      ${FINDINGS.map(f => `
        <article class="finding-card" data-finding="${f.id}">
          <span class="finding-badge"></span>
          <h3></h3>
          <p></p>
          <div class="finding-stats">
            ${f.stats.map((st, i) => `<div class="finding-stat" data-si="${i}"><strong>${st.v}</strong><span></span></div>`).join('')}
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

// Smooth scroll for Overview & Hero pills
for (const root of [overviewEl, document.querySelector('.opening-pills')]) {
  root?.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.getElementById(a.hash.slice(1));
    if (!target) return;
    e.preventDefault();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
  });
}

function refreshProjectSections() {
  const lang = language === 'en' ? 'en' : 'zh';
  for (const el of document.querySelectorAll('[data-ps-text]')) {
    el.textContent = tr(el.dataset.psText);
  }
  if (overviewEl) {
    for (const s of LOOP_STEPS) {
      const card = overviewEl.querySelector(`[data-loop="${s.num}"]`);
      if (!card) continue;
      card.querySelector('h3').textContent = s.title[lang];
      card.querySelector('p').textContent = s.desc[lang];
      card.querySelector('.loop-kpi').textContent = s.kpi[lang];
    }
  }
  if (realEl) {
    for (const c of realControllers.values()) {
      const { item, card } = c;
      card.querySelector('.real-tag-pill').textContent = item.tag[lang];
      card.querySelector('h3').textContent = item.title[lang];
      card.querySelector('.agent-card-goal').textContent = item.desc[lang];
      card.querySelector('.real-meta-tag').textContent = item.meta[lang];
      card.querySelector('.agent-expand-btn').textContent = '⛶ ' + tr('fullscreen');
      c.syncUI();
    }
    for (const btn of realEl.querySelectorAll('.evidence-card')) {
      const ph = EVIDENCE_PHOTOS[Number(btn.dataset.photoIdx)];
      btn.querySelector('img').alt = ph.title[lang];
      btn.querySelector('strong').textContent = ph.title[lang];
      btn.querySelector('.evidence-caption span').textContent = ph.sub[lang];
    }
    realEl._refreshRvs?.();
    photoDialog?._refresh?.();
  }
  if (findingsEl) {
    for (const f of FINDINGS) {
      const card = findingsEl.querySelector(`[data-finding="${f.id}"]`);
      if (!card) continue;
      card.querySelector('.finding-badge').textContent = f.badge[lang];
      card.querySelector('h3').textContent = f.title[lang];
      card.querySelector('p').textContent = f.body[lang];
      f.stats.forEach((st, i) => {
        card.querySelector(`[data-si="${i}"] span`).textContent = st.l[lang];
      });
    }
  }
}

refreshProjectSections();
document.addEventListener('blueflow-language', refreshProjectSections);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    for (const c of realControllers.values()) c.video.pause();
  }
});
