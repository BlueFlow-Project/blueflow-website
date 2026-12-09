import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { sections } from './catalog.js?v=20261209a';
import { language, t } from './language.js?v=20261209r2';
import { dressCoke, dressTea, stripLighting } from './tea-studio.js?v=coke-pet-22';

const gallery = document.querySelector('#gallery');
const stageDialog = document.querySelector('#stage-dialog');
const globalSpin = document.querySelector('#global-spin');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const viewers = [];
const loader = new GLTFLoader();
const collectionPreviews = new Map();

function showLoading(message) {
  const progress = message.dataset.progress;
  message.textContent = t('loading') + (progress === undefined ? '' : ' ' + progress + '%');
}

async function loadModel(asset, message) {
  if (asset.gzip) {
    let cache;
    try { if ('caches' in window) cache = await caches.open('blueflow-scene-overview-v1'); } catch {}
    let response = cache ? await cache.match(asset.model).catch(() => null) : null;
    if (!response) {
      if (asset.gzipParts) {
        const indexURL = new URL(asset.model,document.baseURI);
        const index = await fetch(indexURL);
        if (!index.ok) throw new Error('Overview manifest request failed');
        const manifest = await index.json();
        const blocks = await Promise.all(manifest.parts.map(async part => {
          const result = await fetch(new URL(part.file,indexURL));
          if (!result.ok) throw new Error('Overview part request failed');
          const bytes = new Uint8Array(await result.arrayBuffer());
          if (bytes.length !== part.bytes) throw new Error('Incomplete overview part');
          return bytes;
        }));
        const blob = new Blob(blocks,{type:'application/gzip'});
        if (blob.size !== manifest.bytes) throw new Error('Incomplete overview model');
        if (window.crypto?.subtle) {
          const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()));
          if (Array.from(digest,n => n.toString(16).padStart(2,'0')).join('') !== manifest.sha256) throw new Error('Overview checksum mismatch');
        }
        response = new Response(blob);
      } else response = await fetch(asset.model);
      if (response.ok && cache) {
        cache.put(asset.model,response.clone()).then(async () => {
          const current = new URL(asset.model,document.baseURI).href;
          for (const key of await cache.keys()) if (key.url !== current) await cache.delete(key);
        }).catch(() => {});
      }
    }
    if (!response.ok) throw new Error('Overview model request failed: ' + response.status);
    const bytes = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    return loader.parseAsync(bytes, new URL('.', new URL(asset.model, document.baseURI)).href);
  }
  if (!asset.parts) return loader.loadAsync(asset.model);
  const indexURL = new URL(asset.parts, document.baseURI);
  const index = await fetch(indexURL);
  if (!index.ok) throw new Error('模型分块清单读取失败 ' + index.status);
  const {bytes, sha256, parts} = await index.json();
  const buffer = new Uint8Array(bytes);
  let received = 0;
  async function readPart(part) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(new URL(part.file, indexURL), {cache: attempt ? 'reload' : 'default'});
        if (!response.ok) throw new Error('模型分块读取失败 ' + response.status);
        const block = new Uint8Array(await response.arrayBuffer());
        if (block.length !== part.bytes) throw new Error('模型分块不完整');
        buffer.set(block, part.offset);
        received += block.length;
        message.dataset.progress = String(Math.round(100 * received / bytes));
        showLoading(message);
        return;
      } catch (error) {
        if (attempt) throw error;
      }
    }
  }
  for (let i = 0; i < parts.length; i += 4) {
    await Promise.all(parts.slice(i, i + 4).map(readPart));
  }
  if (received !== bytes) throw new Error('模型大小不符');
  if (window.crypto?.subtle) {
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', buffer));
    const actual = Array.from(digest, n => n.toString(16).padStart(2, '0')).join('');
    if (actual !== sha256) throw new Error('模型文件校验失败');
  }
  return loader.parseAsync(buffer.buffer, new URL('.', indexURL).href);
}
let renderer, environment, expanded, placeholder, activeZoomViewer;
let renderWidth = 0, renderHeight = 0;

function setActiveZoomViewer(next) {
  if (activeZoomViewer && activeZoomViewer !== next) activeZoomViewer.setZoomActive(false);
  activeZoomViewer = next || null;
  if (activeZoomViewer) activeZoomViewer.setZoomActive(true);
}

document.addEventListener('pointerdown', event => {
  if (!activeZoomViewer || expanded === activeZoomViewer) return;
  if (!activeZoomViewer.card.contains(event.target)) setActiveZoomViewer(null);
}, true);

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && activeZoomViewer && !stageDialog.open) setActiveZoomViewer(null);
});

function studio(renderer) {
  const width = 96, height = 48, data = new Float32Array(width*height*4);
  const key = new THREE.Vector3(-.6,.6,.7).normalize();
  const rim = new THREE.Vector3(.8,-.4,.35).normalize();
  const v = new THREE.Vector3();
  for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
    const lat=((y+.5)/height-.5)*Math.PI, lon=((x+.5)/width-.5)*Math.PI*2;
    v.set(Math.cos(lon)*Math.cos(lat),Math.sin(lat),Math.sin(lon)*Math.cos(lat));
    const level=.17+.26*(v.z+1)/2+3.8*Math.max(0,v.dot(key))**18;
    const edge=2.1*Math.max(0,v.dot(rim))**22;
    const n=4*(y*width+x);data[n]=level+edge;data[n+1]=level+edge*.97;data[n+2]=level+edge*.91;data[n+3]=1;
  }
  const texture=new THREE.DataTexture(data,width,height,THREE.RGBAFormat,THREE.FloatType);
  texture.mapping=THREE.EquirectangularReflectionMapping;texture.needsUpdate=true;
  const generator=new THREE.PMREMGenerator(renderer);
  const env=generator.fromEquirectangular(texture);texture.dispose();generator.dispose();return env;
}

// The display canvases share a WebGL context and environment texture.
// Each rendered frame is copied while that WebGL drawing buffer is current.
function prepareRenderer() {
  if (renderer) return;
  renderer = new THREE.WebGLRenderer({alpha: true, antialias: true, powerPreference: 'high-performance'});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  environment = studio(renderer);
}

async function addShelfCore(content, url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('无法载入货架结构');
  const rack = await response.json();
  const group = new THREE.Group();
  group.position.fromArray(rack.position);
  group.rotation.z = rack.yaw;
  for (const part of rack.parts) {
    if (part.shape !== 'box') throw new Error('不支持的货架构件');
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...part.size),
      new THREE.MeshStandardMaterial({color: part.color, roughness: part.roughness ?? .72, metalness: part.metalness ?? .08}));
    mesh.position.fromArray(part.position);
    mesh.name = part.name;
    group.add(mesh);
  }
  content.add(group);
}

function buttonContent(button, symbol, caption) {
  const icon = document.createElement('span');
  icon.className = 'control-icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = symbol;
  button.replaceChildren(icon, caption);
}

function syncGlobal() {
  const spinning = viewers.some(view => view.spin);
  globalSpin.textContent = t(spinning ? 'pauseAll' : 'playAll');
  globalSpin.setAttribute('aria-pressed', String(spinning));
}

function posterPrintPlane(content) {
  const face = content.getObjectsByProperty('isMesh', true).find(mesh => mesh.name.endsWith('_front'));
  // Gallery posters are authored with the printed side toward local +Z (world -Y).
  if (!face) return new THREE.Plane(new THREE.Vector3(0, -1, 0));
  const plane = face.userData.printPlaneLocal;
  if (plane) {
    face.updateWorldMatrix(true, false);
    return new THREE.Plane().setFromNormalAndCoplanarPoint(
      new THREE.Vector3().fromArray(plane.normal), new THREE.Vector3().fromArray(plane.center)
    ).applyMatrix4(face.matrixWorld);
  }
  const positions = face.geometry.getAttribute('position');
  const points = [0, 1, 2].map(i => face.localToWorld(new THREE.Vector3().fromBufferAttribute(positions, i)));
  return new THREE.Plane().setFromCoplanarPoints(...points);
}

function openStage(view) {
  if (expanded || !view.ready) return;
  setActiveZoomViewer(null);
  expanded = view;
  placeholder = document.createElement('div');
  placeholder.style.height = view.card.getBoundingClientRect().height + 'px';
  view.card.before(placeholder);
  stageDialog.append(view.card);
  stageDialog.showModal();
  view.applyZoomLock();
  view.opener?.setAttribute('aria-expanded', 'true');
  view.syncStageLabel();
  view.expandButton.focus({preventScroll: true});
  view.resize();
}
stageDialog.addEventListener('close', () => {
  if (!expanded) return;
  const view = expanded;
  expanded = null;
  placeholder.replaceWith(view.card);
  view.setZoomActive(false);
  view.syncStageLabel();
  view.opener?.setAttribute('aria-expanded', 'false');
  stageDialog.setAttribute('aria-label', t('stage'));
  view.resize();
  (view.opener ?? view.expandButton).focus({preventScroll: true});
});
stageDialog.addEventListener('click', event => {
  if (event.target !== stageDialog) return;
  const box = stageDialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) stageDialog.close();
});

class AssetViewer {
  constructor(asset, card) {
    this.asset = asset;
    this.card = card;
    this.canvas = card.querySelector('canvas');
    this.host = card.querySelector('.viewer');
    this.message = card.querySelector('.viewer-message');
    this.spinButton = card.querySelector('.spin-btn');
    this.resetButton = card.querySelector('.reset-btn');
    this.expandButton = card.querySelector('.expand-btn');
    this.viewButtons = [...card.querySelectorAll('[data-route-view]')];
    for (const button of this.viewButtons) {
      button.addEventListener('click', () => {
        const key = button.dataset.routeView;
        this.setCorner(button.getAttribute('aria-pressed') === 'true' ? false : key);
      });
    }
    this.doorPicker = card.querySelector('.door-picker');
    if (this.doorPicker) this.doorPicker.addEventListener('click', e => {
      const button = e.target.closest('[data-door], [data-lift-detail]');
      if (button) this.setCorner(button.dataset.liftDetail ?? ('door-' + button.dataset.door));
    });
    this.exhibitPicker = card.querySelector('.exhibit-picker');
    if (this.exhibitPicker) this.exhibitPicker.addEventListener('click', e => {
      const button = e.target.closest('[data-exhibit]');
      if (button) this.setCorner('exhibit-' + button.dataset.exhibit);
    });
    this.roomPicker = card.querySelector('.room-picker');
    if (this.roomPicker) this.roomPicker.addEventListener('click', e => {
      const b = e.target.closest('[data-room]');
      if (b) this.setCorner(b.dataset.room);
    });
    this.restroomPicker = card.querySelector('.restroom-picker');
    if (this.restroomPicker) this.restroomPicker.addEventListener('click', e => {
      const button = e.target.closest('[data-restroom-view]');
      if (button) this.setCorner(this.restroomPicker.dataset.location+'-'+button.dataset.restroomView);
    });
    this.roofButton = card.querySelector('.roof-btn');
    if (this.roofButton) {
      this.roofs = [];
      this.roofButton.addEventListener('click', () => this.setRoof(!this.roofVisible));
    }
    this.spin = asset.manualOnly ? false : !motion.matches;
    this.visible = false;
    this.ready = false;
    this.loading = false;
    this.dirty = true;
    this.zoomActive = false;
    this.card.dataset.zoomActive = 'false';
    this.zoomPill = document.createElement('button');
    this.zoomPill.type = 'button';
    this.zoomPill.className = 'zoom-gate-pill';
    this.zoomPill.setAttribute('aria-pressed', 'false');
    this.host.append(this.zoomPill);
    this.zoomPill.addEventListener('click', event => {
      event.stopPropagation();
      if (expanded === this) return;
      setActiveZoomViewer(this.zoomActive ? null : this);
    });
    this.canvas.addEventListener('pointerdown', () => {
      if (expanded !== this && !this.zoomActive) setActiveZoomViewer(this);
    });
    this.setSpin(this.spin);
    this.refreshLabels();
    this.spinButton.addEventListener('click', () => this.setSpin(!this.spin));
    this.resetButton.addEventListener('click', () => this.reset());
    this.expandButton.addEventListener('click', () => expanded === this ? stageDialog.close() : openStage(this));
    this.canvas.addEventListener('keydown', event => {
      if (event.key === ' ') { event.preventDefault(); this.setSpin(!this.spin); }
      if (event.key.toLowerCase() === 'r') this.reset();
    });
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(this.host);
  }

  get name() {
    return language === 'en' ? this.asset.english : this.asset.title;
  }

  syncSpinLabel() {
    this.spinButton.setAttribute('aria-pressed', String(this.spin));
    this.spinButton.setAttribute('aria-label', t(this.spin ? 'pauseAsset' : 'playAsset', {name: this.name}));
    buttonContent(this.spinButton, this.spin ? 'Ⅱ' : '▷', t(this.spin ? 'pause' : 'spin'));
  }

  syncStageLabel() {
    const open = expanded === this;
    const name = this.name;
    buttonContent(this.expandButton, open ? '×' : '⤢', t(open ? 'close' : 'expand'));
    this.expandButton.setAttribute('aria-label', t(open ? 'closeAsset' : 'openAsset', {name}));
    this.expandButton.setAttribute('aria-expanded', String(open));
    if (open) stageDialog.setAttribute('aria-label', t('assetStage', {name}));
  }

  syncRouteLabels() {
    for (const button of this.viewButtons) {
      const selected = button.getAttribute('aria-pressed') === 'true';
      button.textContent = t(selected ? 'overview' : button.dataset.routeView);
    }
    if (this.roofButton) this.roofButton.textContent = t(this.roofVisible ? 'hideRoof' : 'showRoof');
  }

  applyZoomLock() {
    const allow = expanded === this || this.zoomActive;
    if (this.overviewControls) this.overviewControls.enableZoom = allow;
    if (this.cornerControls) this.cornerControls.enableZoom = allow;
    if (this.controls) this.controls.enableZoom = allow;
  }

  syncZoomLabel() {
    if (!this.zoomPill) return;
    const active = this.zoomActive && expanded !== this;
    this.zoomPill.setAttribute('aria-pressed', String(active));
    this.zoomPill.setAttribute('aria-label', t(active ? 'zoomLockLabel' : 'zoomUnlockLabel', {name: this.name}));
    this.zoomPill.innerHTML = `<span class="zoom-gate-dot" aria-hidden="true"></span><span>${t(active ? 'zoomUnlocked' : 'zoomClickHint')}</span>`;
  }

  setZoomActive(active) {
    const next = Boolean(active) && expanded !== this;
    this.zoomActive = next;
    this.card.dataset.zoomActive = String(next);
    if (!next && activeZoomViewer === this) activeZoomViewer = null;
    this.applyZoomLock();
    this.syncZoomLabel();
  }

  refreshLabels() {
    const {asset, name} = this;
    const heading = this.card.querySelector('h3');
    heading.setAttribute('aria-label', name);
    if (language === 'zh' && asset.titleLines) {
      const words = asset.titleLines.map(line => {
        const span = document.createElement('span');
        span.className = 'title-phrase';
        span.textContent = line;
        return span;
      });
      heading.replaceChildren(...words.flatMap((span, i) => i ? [document.createElement('wbr'), span] : [span]));
    } else {
      heading.textContent = name;
    }
    const subtitle = this.card.querySelector('.english');
    if (subtitle) subtitle.hidden = language === 'en';
    this.card.querySelector('.note-text').textContent = language === 'en' ? (asset.noteEn ?? asset.note) : asset.note;
    let kind = 'orbit';
    if (asset.frontOnly) kind = 'posterOrbit';
    if (asset.interior) kind = asset.interior.lookUpDown ? 'interiorOrbit' : 'lobbyOrbit';
    const interaction = t(kind, {angle: asset.sweepDegrees / 2});
    this.canvas.setAttribute('aria-label', t('model', {name, interaction}));
    buttonContent(this.resetButton, '↺', t('reset'));
    this.resetButton.setAttribute('aria-label', t('resetAsset', {name}));
    this.syncSpinLabel();
    this.syncStageLabel();
    this.syncRouteLabels();
    this.syncZoomLabel();
    if (this.doorPicker) {
      this.doorPicker.setAttribute('aria-label', t('chooseDoor'));
      this.doorPicker.querySelector('span').textContent = t('doorNumber');
      for (const door of this.doorPicker.querySelectorAll('[data-door]'))
        door.setAttribute('aria-label', t('viewDoor', {letter: door.dataset.door}));
      for (const b of this.doorPicker.querySelectorAll('[data-lift-detail]'))
        b.textContent = t(b.dataset.liftDetail);
    }
    if (this.exhibitPicker) {
      this.exhibitPicker.setAttribute('aria-label', t('chooseExhibit'));
      for (const b of this.exhibitPicker.querySelectorAll('[data-exhibit]')) b.textContent = t(b.dataset.exhibit);
    }
    if (this.roomPicker) {
      this.roomPicker.setAttribute('aria-label', t('chooseRoom'));
      for (const b of this.roomPicker.querySelectorAll('[data-room]')) b.textContent = t(b.dataset.label);
    }
    if (this.restroomPicker) {
      this.restroomPicker.setAttribute('aria-label', t('chooseRestroomView'));
      for (const b of this.restroomPicker.querySelectorAll('button')) b.textContent = t(b.dataset.label);
    }
    if (!this.ready) {
      const retry = this.message.querySelector('.retry');
      if (retry) {
        this.message.firstChild.textContent = t('failed');
        retry.textContent = t('retry');
      } else showLoading(this.message);
    }
  }

  setSpin(spin) {
    if (spin && this.cornerActive) this.setCorner(false);
    this.spin = spin;
    this.spinResumesAt = 0;
    this.holdInitialPose = false;
    this.syncSpinLabel();
    syncGlobal();
  }

  setCorner(key) {
    if (!this.ready || !this.cornerCamera || key === (this.cornerActive || false)) return;
    const cutaway = ['facade', 'room-workstations', 'room-glazing'].includes(key);
    if (key) {
      this.setSpin(false);
      if (!this.cornerActive) this.reset();
      const pose = this.viewPoses.get(key);
      this.cornerControls.enableDamping = false;
      this.cornerControls.update();
      this.cornerControls.maxDistance = cutaway ? 1.9 * pose.distance : pose.maxDistance;
      this.cornerCamera.zoom = 1;
      this.cornerCamera.position.copy(pose.eye);
      this.cornerControls.target.copy(pose.target);
      this.cornerControls.update();
      this.cornerControls.enableDamping = true;
    }
    this.cornerActive = key;
    const roomView = String(key).startsWith('room-');
    this.host.classList.toggle('exterior-daylight', ['northDesk','threshold','windowCorner'].includes(key) || (roomView && !cutaway));
    this.overviewControls.enabled = !key;
    this.cornerControls.enabled = Boolean(key);
    this.controls = key ? this.cornerControls : this.overviewControls;
    this.applyZoomLock();
    const restroom = Object.keys(this.asset.restroomViews ?? {}).find(id => key === id || String(key).startsWith(id+'-'));
    const restroomView = restroom ? String(key).slice(restroom.length+1) : '';
    this.setRoof(Boolean(key) && !cutaway && restroomView !== 'plan');
    const inDoors = key === 'doors' || String(key).startsWith('door-') || Boolean(this.asset.liftDetailViews?.[key]);
    const inExhibits = key === 'northExhibit' || String(key).startsWith('exhibit-');
    if (this.exhibitPicker) {
      this.exhibitPicker.hidden = !inExhibits;
      for (const b of this.exhibitPicker.querySelectorAll('[data-exhibit]'))
        b.setAttribute('aria-pressed', String('exhibit-' + b.dataset.exhibit === key || (key === 'northExhibit' && b.dataset.exhibit === 'panorama')));
    }
    if (this.doorPicker) {
      this.doorPicker.hidden = !inDoors;
      for (const b of this.doorPicker.querySelectorAll('button'))
        b.setAttribute('aria-pressed', String((b.dataset.liftDetail ?? ('door-'+b.dataset.door)) === key));
    }
    if (this.roomPicker) {
      this.roomPicker.hidden = key !== 'facade' && !roomView;
      for (const b of this.roomPicker.querySelectorAll('[data-room]'))
        b.setAttribute('aria-pressed', String(b.dataset.room === key));
    }
    if (this.restroomPicker) {
      this.restroomPicker.hidden = !restroom;
      this.restroomPicker.dataset.location = restroom ?? '';
      for (const b of this.restroomPicker.querySelectorAll('button'))
        b.setAttribute('aria-pressed', String(b.dataset.restroomView === restroomView));
    }
    for (const button of this.viewButtons) {
      const selected = button.dataset.routeView === key || (button.dataset.routeView === 'doors' && inDoors) ||
        (button.dataset.routeView === 'northExhibit' && inExhibits) ||
        (button.dataset.routeView === 'facade' && roomView) || button.dataset.routeView === restroom;
      button.setAttribute('aria-pressed', String(selected));
    }
    this.syncRouteLabels();
    this.resize();
    this.dirty = true;
  }

  setRoof(visible) {
    this.roofVisible = visible;
    for (const roof of this.roofs) roof.visible = visible;
    this.roofButton.setAttribute('aria-pressed', String(visible));
    this.roofButton.textContent = t(visible ? 'hideRoof' : 'showRoof');
    this.dirty = true;
  }

  async load() {
    if (this.loading || this.ready) return;
    this.loading = true;
    this.card.dataset.ready = 'false';
    delete this.message.dataset.progress;
    showLoading(this.message);
    try {
      prepareRenderer();
      const asset = this.asset;
      const content = new THREE.Group();
      content.add((await loadModel(asset, this.message)).scene);
      if (asset.cutawayRoof) {
        content.traverse(node => {
          if (/^route_(?:corridor_)?ceiling_/.test(node.name)) this.roofs.push(node);
        });
        if (this.roofs.length) this.roofButton.disabled = false;
        this.setRoof(false);
      }
      if (asset.core) await addShelfCore(content, asset.core);
      if (asset.yUp) content.rotation.x = Math.PI / 2;
      if (asset.rotationY) content.rotation.y = asset.rotationY;
      content.rotation.z = asset.rotationZ || 0;
      content.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(content, true);
      const size = box.getSize(new THREE.Vector3());
      const scale = 2 / Math.max(size.x, size.y, size.z);
      if (!(scale > 0 && Number.isFinite(scale))) throw new Error('模型边界无效');
      content.position.sub(box.getCenter(new THREE.Vector3()));
      const pivot = new THREE.Group();
      pivot.add(content);
      pivot.scale.setScalar(scale);
      this.turntable = new THREE.Group();
      this.turntable.add(pivot);
      this.tilt = new THREE.Group();
      this.tilt.add(this.turntable);
      if (asset.lean) this.tilt.rotation.set(-.04, asset.lean, 0);
      this.scene = new THREE.Scene();
      this.scene.environment = environment.texture;
      this.scene.add(this.tilt, new THREE.HemisphereLight(0xffffff, 0xb2a99b, 1.0));
      const key = new THREE.DirectionalLight(0xfffaf3, 1.5);
      key.position.set(-3, 4, 6);
      const fill = new THREE.DirectionalLight(0xffffff, .95);
      fill.position.set(3, -2, 3);
      this.scene.add(key, fill);
      if (asset.id === 'tea') dressTea(content, renderer, scale);
      if (asset.id === 'coke') dressCoke(content, renderer);
      const detailSamples = asset.id === 'coke' || asset.id === 'elevator-route' ? 16 : 8;
      const samples = Math.min(detailSamples, renderer.capabilities.getMaxAnisotropy());
      content.traverse(node => {
        if (!node.isMesh) return;
        for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
          const textures = asset.id === 'coke' ? [material.map, material.normalMap] :
            asset.id === 'elevator-route' ? [material.map, material.metalnessMap, material.roughnessMap, material.emissiveMap] : [material.map];
          for (const texture of textures) {
            if (texture && texture.anisotropy !== samples) {
              texture.anisotropy = samples;
              texture.needsUpdate = true;
            }
          }
          if (asset.polishedFrame && material.metalness > .7) {
            material.envMap = stripLighting(renderer);
            material.envMapIntensity = .95;
          } else if (!asset.lean && 'envMapIntensity' in material) material.envMapIntensity = .42;
        }
      });
      if (asset.id === 'elevator-route' && asset.doorProbes) {
        const materials = new Map();
        content.traverse(node => {
          if (node.isMesh && /^lift_steel_[A-H]$/.test(node.material?.name))
            materials.set(node.material.name.slice(-1), node.material);
        });
        if (materials.size !== 8) throw new Error('电梯门材质与模型不匹配');
        const images = new THREE.TextureLoader();
        this.doorMetals = Array.from(materials.values());
        const adjacentPlaques = new Set();
        content.traverse(n => { if (/^route_D_award_\d_\d_print$/.test(n.name)) adjacentPlaques.add(n.material); });
        // Derive the mirror map from the room at the position of this door. Rotate it with the exhibit.
        const generator = new THREE.PMREMGenerator(renderer);
        try {
          await Promise.all(Array.from(materials, async ([letter, material]) => {
            const tex = await images.loadAsync(asset.doorProbes + letter + '.jpg');
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.mapping = THREE.EquirectangularReflectionMapping;
            const target = generator.fromEquirectangular(tex);
            tex.dispose();
            material.envMap = target.texture;
            material.envMapIntensity = 1.65;
            material.needsUpdate = true;
            if (letter === 'D') for (const plate of adjacentPlaques) {
              plate.envMap = target.texture;
              plate.envMapIntensity = .60;
              plate.needsUpdate = true;
              this.doorMetals.push(plate);
            }
            (this.doorTargets ||= []).push(target);
          }));
        } finally { generator.dispose(); }
      }
      this.camera = asset.orthographic ? new THREE.OrthographicCamera(-1, 1, 1, -1, .015, asset.id === 'scene-overview' ? 12 : 65) :
        new THREE.PerspectiveCamera(32, 1, asset.interior ? .02 * scale : .015, 65);
      this.camera.up.set(0, 0, 1);
      let orbitCamera = this.camera;
      if (asset.interior) {
        const {eye, facing} = asset.interior;
        this.camera.position.copy(content.localToWorld(new THREE.Vector3(...eye)));
        if (asset.id === 'office') {
          // Soft upward bounce for the underside of the ceiling, scaled in source metres.
          const bounce = new THREE.SpotLight(0xfffbf4, 2.6 * scale * scale, 0, 1.2, .9);
          bounce.position.copy(content.localToWorld(new THREE.Vector3(eye[0], eye[1], 1.35)));
          bounce.target.position.copy(bounce.position).addScaledVector(this.camera.up, scale);
          this.scene.add(bounce, bounce.target);
        }
        const lookAt = new THREE.Vector3(...facing, eye[2]);
        this.roomForward = content.localToWorld(lookAt).sub(this.camera.position).normalize();
        this.roomTarget = new THREE.Vector3();
        // OrbitControls handles drag and pinch on this camera; the room camera turns in place.
        orbitCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 10);
        orbitCamera.up.copy(this.camera.up);
        orbitCamera.position.set(0, -1, 0);
      } else {
        this.envelope = [];
        const radius = Math.hypot(size.x, size.y) * scale / 2;
        for (const z of [-size.z * scale / 2, size.z * scale / 2]) {
          for (let i = 0; i < 48; i++) {
            const a = i * Math.PI / 24;
            this.envelope.push(new THREE.Vector3(radius * Math.cos(a), radius * Math.sin(a), z).applyEuler(this.tilt.rotation));
          }
        }
        if (asset.frontOnly) {
          this.posterPlane = posterPrintPlane(content);
          this.camera.up.projectOnPlane(this.posterPlane.normal).normalize();
        }
        this.fitSize = this.framingAtAspect(1);
      }
      this.controls = new OrbitControls(orbitCamera, this.canvas);
      if (asset.sweepDegrees && asset.sweepDegrees < 360) {
        const limit = THREE.MathUtils.degToRad(asset.sweepDegrees / 2);
        this.controls.minAzimuthAngle = -limit;
        this.controls.maxAzimuthAngle = limit;
      }
      this.controls.enableDamping = true;
      this.controls.dampingFactor = .09;
      this.controls.minDistance = .26;
      this.controls.maxDistance = 32;
      this.controls.minZoom = .35;
      this.controls.maxZoom = asset.id === 'elevator-route' ? 80 : 14;
      this.controls.zoomToCursor = asset.id === 'elevator-route';
      this.controls.maxPolarAngle = Math.PI * (asset.orthographic ? .49 : .96);
      if (asset.interior) {
        this.controls.enablePan = false;
        const polar = THREE.MathUtils.degToRad(90 - asset.interior.pitch);
        this.controls.minPolarAngle = asset.interior.lookUpDown ? .01 : polar;
        this.controls.maxPolarAngle = asset.interior.lookUpDown ? Math.PI - .01 : polar;
        this.controls.minZoom = asset.interior.minZoom ?? .92;
        this.controls.maxZoom = 4;
        this.controls.rotateSpeed = .5;
      }
      this.controls.addEventListener('start', () => this.setSpin(false));
      this.controls.addEventListener('change', () => { this.dirty = true; });
      if (asset.cornerView) {
        this.overviewControls = this.controls;
        this.viewPoses = new Map();
        const cameras = this.viewButtons.map(b => [b.dataset.routeView, asset[b.dataset.routeView + 'View']]);
        if (asset.doorViews) for (const [letter, pose] of Object.entries(asset.doorViews))
          cameras.push(['door-' + letter, pose]);
        if (asset.exhibitViews) for (const [panel, pose] of Object.entries(asset.exhibitViews))
          cameras.push(['exhibit-' + panel, pose]);
        if (asset.roomViews) for (const [room, pose] of Object.entries(asset.roomViews))
          cameras.push(['room-' + room, pose]);
        for (const entry of Object.entries(asset.liftDetailViews ?? {})) cameras.push(entry);
        for (const [area, views] of Object.entries(asset.restroomViews ?? {})) {
          for (const [view, pose] of Object.entries(views)) cameras.push([area+'-'+view, pose]);
        }
        for (const [id, {eye, yaw, pitch, fovy, distance}] of cameras) {
          const az = THREE.MathUtils.degToRad(yaw), el = THREE.MathUtils.degToRad(pitch);
          const direction = new THREE.Vector3(Math.cos(az) * Math.cos(el),
            Math.sin(az) * Math.cos(el), Math.sin(el));
          const position = content.localToWorld(new THREE.Vector3(eye[0], eye[2], -eye[1]));
          const focusDistance = distance ?? {directory:1.88, glass:.95, restroom:2.55, northRestroom:2.15, facade:21.5, screen:1.56, plaques:1.66, threshold:4.8}[id] ??
            (id.startsWith('room-') ? 1.60 : id.startsWith('door-') ? 2.80 : 4.1);
          this.viewPoses.set(id, {eye:position, target:position.clone().addScaledVector(direction, focusDistance * scale),
            distance:focusDistance*scale, maxDistance:(id.startsWith('room-') ? 2.65 : 7)*scale, fovy});
        }
        const pose = this.viewPoses.get('corner');
        this.cornerCamera = new THREE.PerspectiveCamera(pose.fovy, 1, .018 * scale, 65);
        this.cornerCamera.up.set(0, 0, 1);
        this.cornerCamera.position.copy(pose.eye);
        this.cornerControls = new OrbitControls(this.cornerCamera, this.canvas);
        this.cornerControls.target.copy(pose.target);
        this.cornerControls.minDistance = .25 * scale;
        this.cornerControls.maxDistance = 7 * scale;
        this.cornerControls.maxPolarAngle = Math.PI * .87;
        this.cornerControls.enableDamping = true;
        this.cornerControls.addEventListener('change', () => { this.dirty = true; });
        this.cornerControls.update();
        this.cornerControls.saveState();
        this.cornerControls.enabled = false;
        for (const button of this.viewButtons) button.disabled = false;
      }
      this.context = this.canvas.getContext('2d', {alpha: true});
      if (!this.context) throw new Error('画布不可用');
      this.ready = true;
      this.applyZoomLock();
      this.card.dataset.ready = 'true';
      this.message.hidden = true;
      for (const button of [this.spinButton, this.resetButton, this.expandButton]) button.disabled = false;
      this.resize();
      this.reset();
      const requested = new URL(location.href).searchParams.get('view');
      if (location.hash === '#' + asset.id && this.viewPoses?.has(requested)) {
        openStage(this);
        this.setCorner(requested);
      }
      this.draw();
      paintCollectionPreview(this);
      document.documentElement.dataset.assetsReady = String(viewers.filter(view => view.ready).length);
    } catch (error) {
      this.card.dataset.ready = 'error';
      this.message.hidden = false;
      const retry = document.createElement('button');
      retry.className = 'retry';
      retry.textContent = t('retry');
      retry.addEventListener('click', () => this.load(), {once: true});
      this.message.replaceChildren(t('failed'), retry);
      console.error(this.asset.id, error);
    } finally { this.loading = false; }
  }

  framingAtAspect(aspect) {
    const dir = new THREE.Vector3(...this.asset.direction).normalize();
    const right = new THREE.Vector3(0, 0, 1).cross(dir).normalize();
    const up = dir.clone().cross(right);
    const ortho = this.camera.isOrthographicCamera;
    const slope = ortho ? 1 : Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    let size = 0;
    for (const point of this.envelope) {
      const halfHeight = Math.max(Math.abs(point.dot(right)) / aspect, Math.abs(point.dot(up)));
      size = Math.max(size, ortho ? halfHeight : point.dot(dir) + halfHeight / slope);
    }
    return size * (ortho ? 1.045 : 1.08);
  }

  reset() {
    if (!this.ready) return;
    if (this.cornerActive) this.setCorner(false);
    if (this.roofButton) this.setRoof(false);
    // Consume any remaining drag or pan inertia before restoring the camera.
    const damping = this.controls.enableDamping;
    this.controls.enableDamping = false;
    this.controls.update();
    this.controls.enableDamping = damping;
    this.turntable.rotation.z = 0;
    this.controls.target.set(0, 0, 0);
    if (this.posterPlane) this.posterPlane.projectPoint(this.controls.target, this.controls.target);
    if (this.asset.sweepDegrees) this.sweepDirection = 1;
    const orbitCamera = this.controls.object;
    if (orbitCamera.isOrthographicCamera) {
      orbitCamera.zoom = 1;
      orbitCamera.updateProjectionMatrix();
    }
    if (this.asset.interior) {
      const pitch = THREE.MathUtils.degToRad(this.asset.interior.pitch);
      orbitCamera.position.set(0, -Math.cos(pitch), Math.sin(pitch));
    } else {
      const distance = orbitCamera.isOrthographicCamera ? 4 : this.fitSize;
      orbitCamera.position.fromArray(this.asset.direction).normalize().multiplyScalar(distance).add(this.controls.target);
    }
    this.controls.update();
    this.dirty = true;
    this.card.dataset.orbit = '0';
    this.holdInitialPose = this.spin && this.asset.poseHoldSeconds > 0;
  }

  resize() {
    if (!this.ready) return;
    const {width, height} = this.host.getBoundingClientRect();
    if (width < 1 || height < 1) return;
    const aspect = width / height;
    if (this.asset.interior) {
      this.camera.aspect = aspect;
      // Keep a rectilinear lens on the narrow cards and on a wide expanded stage.
      const halfHorizontal = THREE.MathUtils.degToRad(this.asset.interior.maxHorizontalFov / 2);
      const verticalLimit = 2 * Math.atan(Math.tan(halfHorizontal) / aspect);
      this.camera.fov = Math.min(this.asset.interior.verticalFov, THREE.MathUtils.radToDeg(verticalLimit));
    } else {
      const previous = this.fitSize;
      this.fitSize = this.framingAtAspect(aspect);
      if (this.camera.isOrthographicCamera) {
        this.camera.top = this.fitSize;
        this.camera.bottom = -this.fitSize;
        this.camera.right = this.fitSize * aspect;
        this.camera.left = -this.camera.right;
      } else {
        this.camera.aspect = aspect;
        const offset = this.camera.position.clone().sub(this.controls.target);
        this.camera.position.copy(this.controls.target).add(offset.multiplyScalar(this.fitSize / previous));
      }
    }
    this.camera.updateProjectionMatrix();
    if (this.cornerCamera) {
      this.cornerCamera.aspect = aspect;
      const original = THREE.MathUtils.degToRad(this.viewPoses.get(this.cornerActive || 'corner').fovy);
      const framingAspect = ({directory:.68, screen:.63, plaques:1.42, 'room-workstations':1.68, 'room-glazing':1.87})[this.cornerActive] ?? 4 / 3;
      const half = Math.tan(original / 2) * Math.max(1, framingAspect / aspect);
      this.cornerCamera.fov = Math.min(76, THREE.MathUtils.radToDeg(2 * Math.atan(half)));
      this.cornerCamera.updateProjectionMatrix();
    }
    let ratio = Math.min(devicePixelRatio || 1, 1.75, 2048 / Math.max(width, height));
    if (this.asset.id === 'hall') ratio = Math.min(Math.max(devicePixelRatio || 1, 1.6), 2.15, 2560 / Math.max(width, height));
    if ((expanded === this && this.asset.id === 'coke') || ['directory', 'glass', 'northDesk', 'northExhibit','screen','plaques'].includes(this.cornerActive) ||
        String(this.cornerActive).startsWith('exhibit-')) {
      // Give fine print enough samples while keeping the rotating stage bounded.
      const maxSide = Math.min(3072, renderer.capabilities.maxTextureSize);
      ratio = Math.min(Math.max(devicePixelRatio || 1, 2), 3, maxSide / Math.max(width, height),
        Math.sqrt(3000000 / (width * height)));
    }
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.controls.update();
    this.dirty = true;
  }

  draw() {
    if (!this.ready || !this.canvas.width || !this.canvas.height) return;
    if (this.roomForward) {
      const yaw = this.controls.getAzimuthalAngle();
      const polar = this.controls.getPolarAngle();
      this.roomTarget.copy(this.roomForward).applyAxisAngle(this.camera.up, -yaw).multiplyScalar(Math.sin(polar));
      this.roomTarget.addScaledVector(this.camera.up, Math.cos(polar)).add(this.camera.position);
      this.camera.lookAt(this.roomTarget);
      const zoom = this.controls.object.zoom;
      if (this.camera.zoom !== zoom) {
        this.camera.zoom = zoom;
        this.camera.updateProjectionMatrix();
      }
    }
    const {width, height} = this.canvas;
    if (renderWidth !== width || renderHeight !== height) {
      renderer.setSize(width, height, false);
      renderWidth = width;
      renderHeight = height;
    }
    renderer.toneMappingExposure = this.asset.exposure ?? 1.05;
    if (this.doorMetals) {
      for (const metal of this.doorMetals)
        metal.envMapRotation.set(Math.PI / 2, 0, this.turntable.rotation.z, 'ZXY');
    }
    renderer.render(this.scene, this.cornerActive ? this.cornerCamera : this.camera);
    this.context.clearRect(0, 0, width, height);
    this.context.drawImage(renderer.domElement, 0, 0);
    this.dirty = false;
  }

  advanceSweep(delta) {
    const limit = this.controls.maxAzimuthAngle;
    let step = .16 * delta;
    if (Number.isFinite(limit)) {
      const angle = this.controls.getAzimuthalAngle();
      const edgeEase = THREE.MathUtils.smoothstep(limit - Math.abs(angle), 0, Math.PI / 18);
      const speed = THREE.MathUtils.lerp(.06, .16, edgeEase);
      const next = THREE.MathUtils.clamp(angle + this.sweepDirection * speed * delta, -limit, limit);
      if (next === limit) this.sweepDirection = -1;
      if (next === -limit) this.sweepDirection = 1;
      step = next - angle;
    }
    const orbitCamera = this.controls.object;
    orbitCamera.position.sub(this.controls.target).applyAxisAngle(orbitCamera.up, step).add(this.controls.target);
  }

  frame(delta, now) {
    if (!this.ready) return;
    if (this.holdInitialPose) {
      this.spinResumesAt = now + this.asset.poseHoldSeconds * 1000;
      this.holdInitialPose = false;
    }
    if (this.spin && now >= this.spinResumesAt) {
      if (this.asset.sweepDegrees) {
        this.advanceSweep(delta);
      } else {
        this.turntable.rotation.z = (this.turntable.rotation.z + delta * .16) % (2 * Math.PI);
        this.card.dataset.orbit = this.turntable.rotation.z.toFixed(3);
      }
      this.dirty = true;
    }
    this.controls.update(delta);
    if (this.posterPlane) {
      // Keep even the last, subpixel increments of pan inertia on the printed sheet.
      const depth = this.posterPlane.distanceToPoint(this.controls.target);
      this.controls.target.addScaledVector(this.posterPlane.normal, -depth);
      this.camera.position.addScaledVector(this.posterPlane.normal, -depth);
    }
    if (this.asset.sweepDegrees && this.dirty) this.card.dataset.orbit = this.controls.getAzimuthalAngle().toFixed(3);
    if (this.dirty) this.draw();
  }
}

// A single still from the existing scene serves both the moving orbit and its
// compact directory. Reuse loaded models and the shared renderer, not four more
// live WebGL viewers or a second set of asset downloads.
function paintCollectionPreview(view) {
  const preview = collectionPreviews.get(view.asset.id);
  if (!view.ready || !preview || preview.canvas.dataset.ready === 'true') return;
  const {canvas, direction, width = 600, height = 500} = preview;
  const rotation = view.turntable.rotation.z;
  view.turntable.rotation.z = 0;
  view.scene.updateMatrixWorld(true);
  try {
    const box = new THREE.Box3().setFromObject(view.tilt, true);
    const center = box.getCenter(new THREE.Vector3());
    const forward = new THREE.Vector3(...direction).normalize();
    const right = new THREE.Vector3(0, 0, 1).cross(forward).normalize();
    const up = forward.clone().cross(right).normalize();
    let halfWidth = 0, halfHeight = 0;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const p = new THREE.Vector3(x, y, z).sub(center);
      halfWidth = Math.max(halfWidth, Math.abs(p.dot(right)));
      halfHeight = Math.max(halfHeight, Math.abs(p.dot(up)));
    }
    canvas.width = width;
    canvas.height = height;
    const aspect = canvas.width / canvas.height;
    const span = Math.max(halfHeight, halfWidth / aspect) * 1.12;
    const camera = new THREE.OrthographicCamera(-span * aspect, span * aspect, span, -span, .01, view.asset.id === 'scene-overview' ? 16 : 100);
    camera.up.set(0, 0, 1);
    camera.position.copy(center).addScaledVector(forward, 8);
    camera.lookAt(center);
    renderer.setSize(canvas.width, canvas.height, false);
    renderWidth = canvas.width;
    renderHeight = canvas.height;
    renderer.toneMappingExposure = view.asset.exposure ?? 1.05;
    renderer.render(view.scene, camera);
    const context = canvas.getContext('2d', {alpha: true});
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(renderer.domElement, 0, 0);
    canvas.dataset.ready = 'true';
  } finally {
    view.turntable.rotation.z = rotation;
    view.dirty = true;
  }
}

export function prepareCollectionPreview(id, canvas, direction) {
  const view = viewers.find(item => item.asset.id === id);
  if (!view) return;
  collectionPreviews.set(id, {canvas, direction});
  if (view.ready) paintCollectionPreview(view);
  else view.load();
}

// The orbit portrait and its expanded stage share one loaded model and the
// gallery renderer. Only an opened stage draws live frames.
let sceneOverviewPromise, sceneOverviewViewer;
export function prepareSceneOverview(canvas) {
  if (sceneOverviewPromise) return sceneOverviewPromise;
  sceneOverviewPromise = (async () => {
    const id = 'scene-overview';
    if (!sceneOverviewViewer) {
      const parking = document.createElement('div');
      parking.hidden = true;
      const card = document.createElement('article');
      card.className = 'asset-card';
      card.id = id;
      card.setAttribute('aria-labelledby', 'scene-overview-title');
      card.innerHTML = '<header class="card-heading"><div class="asset-title"><h3 id="scene-overview-title"></h3></div><p class="asset-note"><span class="note-text"></span></p></header>' +
        '<div class="viewer"><canvas tabindex="0"></canvas><div class="viewer-message" role="status"></div></div>' +
        '<footer class="card-controls"><button class="spin-btn" type="button" disabled></button><button class="reset-btn" type="button" disabled></button><button class="expand-btn" type="button" aria-expanded="false" disabled></button></footer>';
      parking.append(card);
      document.body.append(parking);
      sceneOverviewViewer = new AssetViewer({id, title:'场景总览', english:'Scene Overview',
        note:'完整重建场景', noteEn:'Complete reconstructed environment',
        model:'./assets/models/overview-494687bad448/parts.json', gzip:true, gzipParts:true,
        direction:[33, -39, 41.3], orthographic:true, manualOnly:true}, card);
      sceneOverviewViewer.opener = document.querySelector('#overview-open');
    }
    collectionPreviews.set(id, {canvas, direction:[33, -39, 41.3], width:1100, height:700});
    await sceneOverviewViewer.load();
    if (!sceneOverviewViewer.ready) throw new Error('Overview model could not load');
    return sceneOverviewViewer;
  })().catch(error => { sceneOverviewPromise = null; throw error; });
  return sceneOverviewPromise;
}

document.querySelector('#overview-open').addEventListener('click', async event => {
  const button = event.currentTarget;
  if (button.getAttribute('aria-busy') === 'true') return;
  button.setAttribute('aria-busy', 'true');
  try {
    const view = await prepareSceneOverview(button.querySelector('canvas'));
    openStage(view);
  } catch {
    button.querySelector('.orbit-scene-status').textContent = t('failed');
  } finally { button.removeAttribute('aria-busy'); }
});

function addPosterControls(region, grid, posters) {
  const toolbar = document.createElement('div');
  toolbar.className = 'poster-tools';
  grid.id = 'poster-strip';
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'poster-reset';
  reset.setAttribute('aria-controls', grid.id);
  reset.addEventListener('click', () => {
    const resumeAt = performance.now() + 2400;
    for (const poster of posters) {
      poster.reset();
      poster.spinResumesAt = resumeAt;
    }
  });
  const nav = document.createElement('div');
  nav.className = 'poster-nav';
  nav.hidden = true;
  nav.innerHTML = '<button type="button" aria-controls="poster-strip">←</button><button type="button" aria-controls="poster-strip">→</button>';
  const [prev, next] = nav.children;
  function refreshLabels() {
    reset.setAttribute('aria-label', t('resetPosterGroup', {count: posters.length}));
    buttonContent(reset, '↺', t('resetPosters'));
    prev.setAttribute('aria-label', t('prevPoster'));
    next.setAttribute('aria-label', t('nextPoster'));
  }
  refreshLabels();
  document.addEventListener('blueflow-language', refreshLabels);
  const update = () => {
    const end = grid.scrollWidth - grid.clientWidth;
    nav.hidden = end < 3;
    prev.disabled = grid.scrollLeft <= 2;
    next.disabled = grid.scrollLeft >= end - 2;
  };
  function step(forward) {
    const left = grid.scrollLeft, end = grid.scrollWidth - grid.clientWidth;
    const start = grid.getBoundingClientRect().left;
    const columns = [...grid.children].map(card =>
      Math.round(Math.min(end, Math.max(0, card.getBoundingClientRect().left - start + left))));
    const stops = [...new Set(columns)].sort((a, b) => a - b);
    const target = forward ? (stops.find(x => x > left + 3) ?? end) :
      (stops.reverse().find(x => x < left - 3) ?? 0);
    grid.scrollTo({left: target, behavior: motion.matches ? 'instant' : 'smooth'});
  }
  prev.addEventListener('click', () => step(false));
  next.addEventListener('click', () => step(true));
  grid.addEventListener('scroll', update, {passive: true});
  toolbar.append(reset, nav);
  region.querySelector('.section-heading').append(toolbar);
  new ResizeObserver(update).observe(grid);
  update();
}

for (const section of sections) {
  const region = document.createElement('section');
  region.id = section.id;
  region.className = 'asset-section ' + section.layout;
  region.setAttribute('aria-labelledby', section.id + '-title');
  region.innerHTML = `<div class="section-heading"><h2 id="${section.id}-title"></h2><span lang="en">${section.english}</span></div><div class="asset-grid"></div>`;
  function refreshSectionTitle() {
    region.querySelector('h2').textContent = language === 'en' ? section.headingEn : section.title;
    region.querySelector('.section-heading > span').hidden = language === 'en';
  }
  refreshSectionTitle();
  document.addEventListener('blueflow-language', refreshSectionTitle);
  const grid = region.querySelector('.asset-grid');
  const isPoster = section.id === 'posters';
  const sectionViewers = [];
  for (const [index, asset] of section.assets.entries()) {
    const card = document.createElement('article');
    card.id = asset.id; card.className = isPoster ? 'asset-card poster-card' : 'asset-card'; card.dataset.ready = 'false';
    card.setAttribute('aria-labelledby', asset.id + '-title');
    const title = `<div class="asset-title"><h3 id="${asset.id}-title"></h3>${isPoster ? '' : '<span class="english" lang="en">' + asset.english + '</span>'}</div>`;
    const note = `<p class="asset-note">${isPoster ? '<span class="plate-number" aria-hidden="true">' + String(index + 1).padStart(2, '0') + '</span>' : ''}<span class="note-text"></span></p>`;
    const heading = `<header class="card-heading">${isPoster ? note + title : title + note}</header>`;
    const stage = '<div class="viewer"><canvas tabindex="0"></canvas><div class="viewer-message" role="status"></div></div>';
    card.innerHTML = (isPoster ? stage + heading : heading + stage) +
      '<footer class="card-controls"><button class="spin-btn" type="button" disabled></button><button class="reset-btn" type="button" disabled></button><button class="expand-btn" type="button" aria-expanded="false" disabled></button></footer>';
    if (asset.cutawayRoof) {
      const roof = document.createElement('button');
      roof.className = 'roof-btn';
      roof.type = 'button';
      roof.setAttribute('aria-pressed', 'false');
      roof.disabled = true;
      card.querySelector('.card-controls').prepend(roof);
    }
    for (const key of ['directory', 'glass', 'doors', 'restroom', 'northRestroom', 'corner', 'northEntry', 'facade', 'windowCorner', 'northDesk', 'northExhibit', 'north']) {
      if (!asset[key + 'View']) continue;
      const button = document.createElement('button');
      button.className = key + '-btn';
      button.type = 'button';
      button.dataset.routeView = key;
      button.setAttribute('aria-pressed', 'false');
      button.disabled = true;
      card.querySelector('.card-controls').prepend(button);
    }
    if (asset.doorViews) {
      const row = document.createElement('div');
      row.className = 'door-picker'; row.hidden = true;
      row.setAttribute('role', 'group');
      row.append(document.createElement('span'));
      for (const letter of Object.keys(asset.doorViews)) {
        const b = document.createElement('button'); b.type='button'; b.textContent=letter;
        b.dataset.door=letter;
        b.setAttribute('aria-pressed','false'); row.append(b);
      }
      for (const detail of Object.keys(asset.liftDetailViews ?? {})) {
        const b=document.createElement('button'); b.type='button'; b.dataset.liftDetail=detail;
        b.setAttribute('aria-pressed','false'); row.append(b);
      }
      card.querySelector('.card-controls').prepend(row);
    }
    if (asset.exhibitViews) {
      const row = document.createElement('div');
      row.className = 'exhibit-picker'; row.hidden = true; row.setAttribute('role','group');
      for (const panel of Object.keys(asset.exhibitViews)) {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.exhibit = panel;
        b.setAttribute('aria-pressed','false'); row.append(b);
      }
      card.querySelector('.card-controls').prepend(row);
    }
    if (asset.roomViews) {
      const row = document.createElement('div');
      row.className = 'room-picker'; row.hidden = true; row.setAttribute('role','group');
      const rooms = [['facade','roomLayout'],['room-music','roomMusic'],['room-blue','roomBlue'],['room-reception','roomReception']];
      if (asset.roomViews.workstations) rooms.push(['room-workstations','roomWorkstations']);
      if (asset.roomViews.glazing) rooms.push(['room-glazing','roomGlazing']);
      for (const [id,label] of rooms) {
        const b = document.createElement('button'); b.type='button'; b.dataset.room=id; b.dataset.label=label;
        b.setAttribute('aria-pressed','false'); row.append(b);
      }
      card.querySelector('.card-controls').prepend(row);
    }
    if (asset.restroomViews) {
      const row = document.createElement('div');
      row.className = 'restroom-picker'; row.hidden = true; row.setAttribute('role','group');
      for (const [view, label] of [['plan','restroomPlan'],['women','restroomWomen'],['men','restroomMen']]) {
        const button = document.createElement('button');
        button.type = 'button'; button.dataset.restroomView = view; button.dataset.label = label;
        button.setAttribute('aria-pressed','false'); row.append(button);
      }
      card.querySelector('.card-controls').prepend(row);
    }
    grid.append(card);
    sectionViewers.push(new AssetViewer(asset, card));
  }
  viewers.push(...sectionViewers);
  gallery.append(region);
  if (isPoster) addPosterControls(region, grid, sectionViewers);
}
function syncGalleryLabels() {
  document.querySelector('#asset-count').textContent = t('count', {count: viewers.length});
  syncGlobal();
}
document.addEventListener('blueflow-language', () => {
  for (const view of viewers) view.refreshLabels();
  sceneOverviewViewer?.refreshLabels();
  syncGalleryLabels();
});
globalSpin.addEventListener('click', () => {
  const next = !viewers.some(view => view.spin);
  viewers.forEach(view => view.setSpin(next));
});
motion.addEventListener('change', event => viewers.forEach(view => view.setSpin(!event.matches)));
syncGalleryLabels();
const lookup = new Map(viewers.map(view => [view.card, view]));
const preload = new IntersectionObserver(changes => {
  for (const entry of changes) if (entry.isIntersecting) {
    lookup.get(entry.target).load();
    preload.unobserve(entry.target);
  }
}, {rootMargin: '550px 0px'});
const visibility = new IntersectionObserver(changes => {
  for (const entry of changes) {
    const view = lookup.get(entry.target);
    view.visible = entry.isIntersecting;
    if (!entry.isIntersecting && view.zoomActive && expanded !== view) view.setZoomActive(false);
  }
});
viewers.forEach(view => { preload.observe(view.card); visibility.observe(view.card); });
function restoreAssetBookmark() {
  if (location.hash === '#poster-base-directory') location.replace('#poster-activity-schedule');
  if (location.hash === '#floor' || location.hash === '#wall') location.replace('#hall');
}
restoreAssetBookmark();
window.addEventListener('hashchange', restoreAssetBookmark);
if (location.hash) {
  const target = document.getElementById(location.hash.slice(1));
  if (target) requestAnimationFrame(() => target.scrollIntoView({behavior: 'instant'}));
}
let last = 0;
function animate(now) {
  requestAnimationFrame(animate);
  if (document.hidden || now - last < 1000 / 30) return;
  const delta = Math.min(.1, (now - last) / 1000);
  last = now;
  if (expanded) expanded.frame(delta, now);
  else for (const view of viewers) if (view.visible) view.frame(delta, now);
}
requestAnimationFrame(animate);
