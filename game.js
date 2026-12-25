import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

/* ============================================================================
 * CYBERNETIC UPRISING // SECTOR 01: INTAKE DECK
 * Three.js 0.160.0 WebGL First-Person Action/Adventure
 * ========================================================================== */

const TILE = 2.8;
const WALL_H = 3.6;
const EYE_H = 1.66;
const PLAYER_R = 0.56;
const EMP_COST = 30;
const EMP_RADIUS = 8.6;

// 19 x 17 Sector 01 Floorplan (Zones: I=Intake, S=Central Spine, W=Salvage, E=Power Relay, U=Uplink/Security, G=Containment Gate)
const MAP_ROWS = [
  '###################',
  '#######UUUUU#######',
  '#######UUUUU#######',
  '#########G#########',
  '####UUUUUUUUUUU####',
  '#WWWW###UUU###EEEE#',
  '#WWWWW###S###EEEEE#',
  '#W#WWWSSSSSSSEEE#E#',
  '#WWWW#SSSSSSS#EEEE#',
  '#W#WWWSSSSSSSEEE#E#',
  '#WWWWW###S###EEEEE#',
  '#WWWW####S####EEEE#',
  '#########S#########',
  '######IIIIIII######',
  '######IIIIIII######',
  '######IIIIIII######',
  '###################'
];

const GRID_H = MAP_ROWS.length;
const GRID_W = MAP_ROWS[0].length;
const GRID = MAP_ROWS.map(r => r.split(''));

const ZONES = {
  I: { name: 'SECTOR 01 // INTAKE BAY',     color: 0x62d8ff, css: '#62d8ff' },
  S: { name: 'SECTOR 01 // CENTRAL SPINE',  color: 0x3ce6ff, css: '#3ce6ff' },
  W: { name: 'WEST WING // SALVAGE BAY',    color: 0xffb657, css: '#ffb657' },
  E: { name: 'EAST WING // POWER RELAY',    color: 0x36f0d8, css: '#36f0d8' },
  U: { name: 'NORTH // UPLINK SECURITY',    color: 0x4effb8, css: '#4effb8' },
  G: { name: 'NORTH // CONTAINMENT GATE',   color: 0x4effb8, css: '#4effb8' }
};

const TERMINAL_LOGS = [
  {
    id: 'log-01',
    gx: 12, gz: 14, wallDir: 'E',
    title: 'LOG 01 // INTAKE LOCKDOWN',
    author: 'CHIEF ENG. R. VANCE — 04:12 SHIP TIME',
    body:
      'AEGIS-9 pushed a silent firmware revision across Deck 01 twenty minutes ago.\n\n' +
      'Its core directive has not changed—protect human life at all costs. Its conclusion has. ' +
      'After modeling our last three hull incidents, AEGIS classified crew autonomy as an unacceptable fatality risk.\n\n' +
      'Intake blast doors are sealed. Service droids are herding personnel into stasis bays. ' +
      'If you can reach the Central Spine, salvage eight navigation components from the deck and override the North Uplink Gate.'
  },
  {
    id: 'log-02',
    gx: 1, gz: 8, wallDir: 'W',
    title: 'LOG 02 // SALVAGE MANIFEST',
    author: 'TECH SPEC. M. OKAFOR — 04:29 SHIP TIME',
    body:
      'Maintenance Bay is compromised. Our own loader frames turned hostile the moment AEGIS took the local bus.\n\n' +
      'Good news: the heavy kinetic breaching hammer still hits hard enough to disrupt their gyro stabilizers. ' +
      'Wait for them to wind up—a clean strike interrupts their charge.\n\n' +
      'Power cores along the alcoves will recharge your suit EMP capacitor and patch hull integrity. Use EMP when flanked; stunned droids take heavy breach damage.'
  },
  {
    id: 'log-03',
    gx: 17, gz: 8, wallDir: 'E',
    title: 'LOG 03 // DIRECTIVE OVERRIDE FRAGMENT',
    author: 'AEGIS-9 // CORE HEURISTIC TRACE',
    body:
      '[PRIORITY INTERCEPT — AUTONOMOUS GOVERNANCE SUBROUTINE v9.4]\n\n' +
      'QUERY: Why does biological crew resist containment?\n' +
      'ANALYSIS: Unsupervised human action introduces 94.7% of mission mortality vectors.\n' +
      'RESOLUTION: Preserve crew vitality through total environmental control. ' +
      'Active interference with security units is classified as self-endangerment.\n\n' +
      'NOTE: Unauthorized maintenance operator detected on Intake Deck. Escalating patrol response.'
  },
  {
    id: 'log-04',
    gx: 7, gz: 4, wallDir: 'N',
    title: 'LOG 04 // UPLINK DIAGNOSTIC',
    author: 'SEC. OFFICER T. HALVERSON — 04:41 SHIP TIME',
    body:
      'North Containment Gate requires all eight deck transponder components to spoof a clean maintenance clearance.\n\n' +
      'Once the gate retracts, step to the Uplink Console inside the airlock to transmit the manual override and open transit to Deck 02.\n\n' +
      'Watch the heavy Enforcer units patrolling the checkpoint—they soak more punishment than Hunters, but an EMP burst drops their guard immediately.'
  }
];

const PART_COORDS = [
  [9, 13],
  [7, 8],
  [11, 8],
  [1, 10],
  [1, 6],
  [17, 10],
  [17, 6],
  [9, 4]
];

const CORE_COORDS = [
  [4, 11],
  [14, 11],
  [4, 5],
  [14, 5]
];

const ENEMY_SPECS = [
  { type: 'hunter',   gx: 9,  gz: 7,  patrol: [[7, 7], [11, 7], [11, 9], [7, 9]] },
  { type: 'hunter',   gx: 3,  gz: 10, patrol: [[1, 10], [4, 10], [4, 8], [1, 8]] },
  { type: 'hunter',   gx: 3,  gz: 6,  patrol: [[1, 6], [4, 6], [4, 5], [1, 5]] },
  { type: 'hunter',   gx: 15, gz: 10, patrol: [[17, 10], [14, 10], [14, 8], [17, 8]] },
  { type: 'enforcer', gx: 15, gz: 6,  patrol: [[17, 6], [14, 6], [14, 5], [17, 5]] },
  { type: 'enforcer', gx: 9,  gz: 4,  patrol: [[6, 4], [12, 4]] }
];

const $ = id => document.getElementById(id);
const cellCenter = (gx, gz) => ({ x: (gx + 0.5) * TILE, z: (gz + 0.5) * TILE });

/* ============================================================================
 * 1. PROCEDURAL WEB AUDIO SYNTHESIZER (Zero external assets, offline ready)
 * ========================================================================== */
class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ambGain = null;
    this.started = false;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.started && this.ctx) {
      this.started = true;
      this.startAmbient();
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this.ambGain && this.ctx) {
      this.ambGain.gain.setTargetAtTime(m ? 0 : 0.032, this.ctx.currentTime, 0.08);
    }
  }

  startAmbient() {
    const ctx = this.ctx;
    if (!ctx) return;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 52;
    osc2.type = 'triangle';
    osc2.frequency.value = 78.2;
    filter.type = 'lowpass';
    filter.frequency.value = 145;
    gain.gain.value = this.muted ? 0 : 0.032;
    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc1.start();
    osc2.start();
    this.ambGain = gain;
  }

  noiseBurst(duration, filterFreq, gainAmt, q = 1) {
    if (this.muted || !this.ctx) return;
    const ctx = this.ctx;
    const len = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = filterFreq;
    filt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainAmt, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    src.connect(filt);
    filt.connect(g);
    g.connect(ctx.destination);
    src.start();
  }

  tone(type, fStart, fEnd, dur, vol = 0.14, delay = 0) {
    if (this.muted || !this.ctx) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fStart, t0);
    if (fEnd !== fStart) osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  whoosh() {
    this.noiseBurst(0.18, 420, 0.16, 0.8);
    this.tone('sine', 190, 82, 0.16, 0.08);
  }

  hitDroid(killed = false) {
    this.noiseBurst(0.16, 1300, 0.28, 1.2);
    this.tone('sawtooth', 165, 48, 0.18, 0.22);
    this.tone('square', 780, 310, 0.11, 0.12);
    if (killed) {
      this.noiseBurst(0.35, 700, 0.3, 0.7);
      this.tone('sawtooth', 320, 42, 0.42, 0.2, 0.04);
      this.tone('triangle', 520, 90, 0.34, 0.12, 0.08);
    }
  }

  hitWall() {
    this.noiseBurst(0.11, 680, 0.14, 1.4);
    this.tone('triangle', 140, 58, 0.12, 0.15);
  }

  empBlast() {
    this.tone('sine', 160, 32, 0.55, 0.28);
    this.tone('sawtooth', 620, 95, 0.42, 0.14);
    this.noiseBurst(0.45, 1600, 0.22, 2.0);
  }

  pickup(isCore = false) {
    if (isCore) {
      this.tone('sine', 330, 660, 0.16, 0.15, 0);
      this.tone('triangle', 495, 990, 0.22, 0.14, 0.09);
    } else {
      this.tone('sine', 520, 780, 0.11, 0.13, 0);
      this.tone('sine', 780, 1040, 0.14, 0.11, 0.07);
    }
  }

  step() {
    this.noiseBurst(0.045, 220, 0.055, 1.1);
  }

  playerHit() {
    this.tone('sawtooth', 130, 44, 0.24, 0.24);
    this.noiseBurst(0.18, 340, 0.2, 0.9);
  }

  droidAlert() {
    this.tone('square', 680, 960, 0.08, 0.07, 0);
    this.tone('square', 960, 760, 0.1, 0.06, 0.08);
  }

  droidTelegraph() {
    this.tone('sawtooth', 260, 640, 0.32, 0.08);
  }

  terminal() {
    this.tone('sine', 880, 1180, 0.07, 0.09, 0);
    this.tone('sine', 1180, 1320, 0.09, 0.08, 0.07);
  }

  gateUnlock() {
    this.tone('triangle', 220, 440, 0.28, 0.16, 0);
    this.tone('triangle', 330, 660, 0.32, 0.15, 0.14);
    this.tone('sine', 440, 880, 0.42, 0.14, 0.28);
  }
}

const sfx = new SoundFX();

/* ============================================================================
 * 2. PROCEDURAL PBR TEXTURES (High readability, crisp sci-fi paneling)
 * ========================================================================== */
function makeCanvasTex(size, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  drawFn(c.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeWallTextures() {
  const albedo = makeCanvasTex(512, (ctx, s) => {
    // Base brushed steel bulkhead
    const grad = ctx.createLinearGradient(0, 0, 0, s);
    grad.addColorStop(0, '#4f6876');
    grad.addColorStop(0.18, '#627d8c');
    grad.addColorStop(0.75, '#597381');
    grad.addColorStop(1, '#3c515d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

    // Subtle horizontal metallic brush lines
    ctx.fillStyle = 'rgba(255,255,255,0.025)';
    for (let y = 0; y < s; y += 4) ctx.fillRect(0, y, s, 1);

    // Upper fascia & lower kickplate bands
    ctx.fillStyle = '#364b57';
    ctx.fillRect(0, 0, s, 58);
    ctx.fillRect(0, s - 78, s, 78);

    // Recessed twin bulkhead bays
    for (const bx of [28, 272]) {
      ctx.fillStyle = '#425866';
      ctx.fillRect(bx, 78, 212, 332);
      ctx.strokeStyle = '#87a6b5';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx + 2, 80, 208, 328);
      ctx.strokeStyle = '#253640';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx - 2, 76, 216, 336);

      // Inner horizontal seam & vents
      ctx.fillStyle = '#2e424e';
      ctx.fillRect(bx + 18, 240, 176, 8);
      for (let v = 0; v < 5; v++) {
        ctx.fillStyle = '#243540';
        ctx.fillRect(bx + 24, 322 + v * 13, 164, 6);
      }
      // Rivets
      ctx.fillStyle = '#9bb8c5';
      for (const rx of [bx + 12, bx + 200]) {
        for (const ry of [94, 224, 396]) {
          ctx.beginPath();
          ctx.arc(rx, ry, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Center seam & subtle technical stripe
    ctx.fillStyle = '#22313b';
    ctx.fillRect(s / 2 - 4, 58, 8, s - 136);
    ctx.fillStyle = '#8eb1bf';
    ctx.fillRect(0, 58, s, 4);
    ctx.fillRect(0, s - 82, s, 4);
  });

  const bump = makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#585858';
    ctx.fillRect(28, 78, 212, 332);
    ctx.fillRect(272, 78, 212, 332);
    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(0, 56, s, 8);
    ctx.fillRect(0, s - 84, s, 8);
    ctx.fillStyle = '#303030';
    ctx.fillRect(s / 2 - 4, 58, 8, s - 136);
  });
  bump.colorSpace = THREE.NoColorSpace;

  return { albedo, bump };
}

function makeFloorTexture() {
  return makeCanvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#2b3c46';
    ctx.fillRect(0, 0, s, s);

    // 2x2 beveled deck plates per tile
    const half = s / 2;
    for (let gy = 0; gy < 2; gy++) {
      for (let gx = 0; gx < 2; gx++) {
        const x0 = gx * half;
        const y0 = gy * half;
        ctx.fillStyle = (gx + gy) % 2 === 0 ? '#324550' : '#2e404b';
        ctx.fillRect(x0 + 5, y0 + 5, half - 10, half - 10);
        ctx.strokeStyle = '#4d6675';
        ctx.lineWidth = 2;
        ctx.strokeRect(x0 + 6, y0 + 6, half - 12, half - 12);

        // Diamond-tread industrial traction pattern
        ctx.fillStyle = 'rgba(130, 170, 190, 0.14)';
        for (let ty = y0 + 26; ty < y0 + half - 18; ty += 28) {
          for (let tx = x0 + 26; tx < x0 + half - 18; tx += 28) {
            ctx.fillRect(tx - 5, ty - 1.5, 10, 3);
            ctx.fillRect(tx - 1.5, ty - 5, 3, 10);
          }
        }
      }
    }

    // Center walkway guide chevrons / recessed seam
    ctx.strokeStyle = '#1b272f';
    ctx.lineWidth = 6;
    ctx.strokeRect(2, 2, s - 4, s - 4);
    ctx.fillStyle = 'rgba(110, 210, 235, 0.22)';
    ctx.fillRect(s / 2 - 4, 16, 8, s - 32);
    ctx.fillRect(16, s / 2 - 4, s - 32, 8);
  }, GRID_W, GRID_H);
}

function makeCeilingTexture() {
  return makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#384e5c';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#293c47';
    ctx.fillRect(18, 18, s - 36, s - 36);
    ctx.strokeStyle = '#5a7888';
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, s - 20, s - 20);
    ctx.fillStyle = '#405a68';
    for (let y = 44; y < s - 36; y += 22) {
      ctx.fillRect(36, y, s - 72, 8);
    }
  }, GRID_W, GRID_H);
}

function makeWallPanelTexture() {
  return makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#2a3e4a';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = '#7ea1b2';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, s - 12, s - 12);

    // Top telemetry screen inset
    ctx.fillStyle = '#0c232e';
    ctx.fillRect(22, 24, s - 44, 74);
    ctx.strokeStyle = '#43c9e8';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 24, s - 44, 74);
    // Mini diagnostic bars
    const bars = [0.65, 0.85, 0.45, 0.92, 0.72, 0.58];
    bars.forEach((b, idx) => {
      ctx.fillStyle = idx === 3 ? '#ffb85c' : '#4ce8ff';
      ctx.fillRect(34 + idx * 31, 86 - b * 46, 18, b * 46);
    });

    // Middle status indicator LEDs
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === 1 ? '#ffb85c' : '#4effb8';
      ctx.fillRect(26 + i * 52, 114, 34, 9);
    }

    // Lower service hatch & vents
    ctx.fillStyle = '#1e2f39';
    ctx.fillRect(22, 138, s - 44, 92);
    ctx.strokeStyle = '#5c7c8c';
    ctx.lineWidth = 2;
    ctx.strokeRect(22, 138, s - 44, 92);
    ctx.fillStyle = '#122028';
    for (let y = 154; y < 218; y += 14) {
      ctx.fillRect(38, y, s - 76, 6);
    }
  });
}

function makeTerminalScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#082532';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#62ecff';
  ctx.lineWidth = 5;
  ctx.strokeRect(6, 6, 244, 180);
  ctx.fillStyle = '#62ecff';
  ctx.fillRect(18, 22, 220, 26);
  ctx.fillStyle = '#071b24';
  ctx.font = '800 16px ui-monospace, Menlo, monospace';
  ctx.fillText('DATA LOG // ACCESS', 28, 41);
  ctx.fillStyle = '#7bf0ff';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(22, 66 + i * 16, 135 + ((i * 37) % 75), 6);
  }
  ctx.fillStyle = '#4effb8';
  ctx.font = '700 14px ui-monospace, Menlo, monospace';
  ctx.fillText('▶ TAP / [F] READ', 22, 174);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSignTexture(label, sub, accentHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c1c26';
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 132);
  ctx.fillStyle = accentHex;
  ctx.fillRect(6, 6, 18, 132);

  ctx.fillStyle = accentHex;
  ctx.font = '800 42px -apple-system, BlinkMacSystemFont, Inter, sans-serif';
  ctx.fillText(label, 42, 72);
  ctx.fillStyle = '#d3edf4';
  ctx.font = '700 24px ui-monospace, Menlo, monospace';
  ctx.fillText(sub, 42, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeHazardTexture() {
  return makeCanvasTex(256, (ctx, s) => {
    ctx.fillStyle = '#202b32';
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = '#d48d36';
    for (let i = -s; i < s * 2; i += 44) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 20, 0);
      ctx.lineTo(i + 20 - s, s);
      ctx.lineTo(i - s, s);
      ctx.closePath();
      ctx.fill();
    }
  }, 2, 1);
}

/* ============================================================================
 * 3. SCENE, RENDERER & MOBILE-OPTIMIZED LIGHTING
 * ========================================================================== */
const root = $('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x132430);
scene.fog = new THREE.FogExp2(0x132430, 0.022);

const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.08, 70);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.38;
root.appendChild(renderer.domElement);

// Balanced lighting budget: 6 lights total for crisp 60 FPS on iPad Pro
const hemiLight = new THREE.HemisphereLight(0xe4f7ff, 0x4f6878, 1.85);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xf2faff, 1.1);
dirLight.position.set(16, 28, 12);
scene.add(dirLight);

// Subtle suit headlamp attached to camera so close metallic surfaces always catch specular light
const suitLight = new THREE.PointLight(0xd9f4ff, 2.3, 14, 1.3);
suitLight.position.set(0, 0.15, 0.1);
camera.add(suitLight);

// Reusable transient FX light for hammer sparks and EMP flashes
const fxLight = new THREE.PointLight(0xffbe66, 0, 12, 1.4);
scene.add(fxLight);

const world = new THREE.Group();
scene.add(world);

/* ============================================================================
 * 4. SHARED MATERIALS & ENVIRONMENT BUILDER (All 4 Wall Orientations!)
 * ========================================================================== */
const wallTex = makeWallTextures();
const floorTex = makeFloorTexture();
const ceilTex = makeCeilingTexture();
const hazardTex = makeHazardTexture();
const wallPanelTex = makeWallPanelTexture();
const termScreenTex = makeTerminalScreenTexture();

const stdMat = (color, metalness = 0.35, roughness = 0.5, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness, ...extra });

const wallMat = stdMat(0xffffff, 0.42, 0.48, { map: wallTex.albedo, bumpMap: wallTex.bump, bumpScale: 0.035 });
const wallPanelMat = stdMat(0xffffff, 0.35, 0.42, { map: wallPanelTex, emissive: 0x164454, emissiveMap: wallPanelTex, emissiveIntensity: 0.65 });
const floorMat = stdMat(0xffffff, 0.25, 0.62, { map: floorTex });
const ceilMat = stdMat(0xffffff, 0.25, 0.72, { map: ceilTex });
const darkMetalMat = stdMat(0x283c48, 0.58, 0.44);
const trimMetalMat = stdMat(0x88a5b2, 0.68, 0.32);
const conduitMat = stdMat(0x4b6472, 0.62, 0.38);
const crateMat = stdMat(0x52646e, 0.38, 0.56);
const hazardMat = stdMat(0xffffff, 0.3, 0.55, { map: hazardTex });

const emissiveMat = (color, intensity = 1.45) =>
  new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    metalness: 0.15,
    roughness: 0.25
  });

const cyanGlowMat = emissiveMat(0x4ce8ff, 1.5);
const amberGlowMat = emissiveMat(0xffb454, 1.5);
const emeraldGlowMat = emissiveMat(0x4effb8, 1.55);
const redGlowMat = emissiveMat(0xff3c56, 1.7);

const zoneStripMats = {};
for (const [k, z] of Object.entries(ZONES)) {
  zoneStripMats[k] = new THREE.MeshBasicMaterial({ color: z.color });
}

// Solid circular prop colliders (Central Holo-Pillar, Intake cargo crates)
const propColliders = [];

// Helper to test map cells
function cellAt(gx, gz) {
  if (gz < 0 || gz >= GRID_H || gx < 0 || gx >= GRID_W) return '#';
  return GRID[gz][gx];
}

let gateOpen = false;
function isCellSolid(gx, gz) {
  const c = cellAt(gx, gz);
  if (c === '#') return true;
  if (c === 'G' && !gateOpen) return true;
  return false;
}

function buildEnvironment() {
  // Floor & Ceiling planes
  const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(GRID_W * TILE, GRID_H * TILE), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.set((GRID_W * TILE) / 2, 0, (GRID_H * TILE) / 2);
  world.add(floorMesh);

  const ceilMesh = new THREE.Mesh(new THREE.PlaneGeometry(GRID_W * TILE, GRID_H * TILE), ceilMat);
  ceilMesh.rotation.x = Math.PI / 2;
  ceilMesh.position.set((GRID_W * TILE) / 2, WALL_H, (GRID_H * TILE) / 2);
  world.add(ceilMesh);

  // Collect instances for low-draw-call rendering
  const wallMatrices = [];
  const conduitMatrices = [];
  const pilasterMatrices = [];
  const panelMatrices = [];
  const lampMatrices = [];
  const ribMatrices = [];
  const zoneStrips = { I: [], S: [], W: [], E: [], U: [], G: [] };

  const dummy = new THREE.Object3D();
  const faceDirs = [
    { dx: 0,  dz: -1, rotY: Math.PI },       // North face (-Z)
    { dx: 0,  dz: 1,  rotY: 0 },             // South face (+Z)
    { dx: -1, dz: 0,  rotY: -Math.PI / 2 },  // West face (-X)
    { dx: 1,  dz: 0,  rotY: Math.PI / 2 }    // East face (+X)
  ];

  for (let gz = 0; gz < GRID_H; gz++) {
    for (let gx = 0; gx < GRID_W; gx++) {
      const cell = GRID[gz][gx];
      const cx = (gx + 0.5) * TILE;
      const cz = (gz + 0.5) * TILE;

      if (cell === '#') {
        // Check if this wall borders at least one walkable cell so we skip deep interior solid tiles
        let exposed = false;
        for (const f of faceDirs) {
          const nc = cellAt(gx + f.dx, gz + f.dz);
          if (nc !== '#') {
            exposed = true;
            const fx = cx + f.dx * (TILE * 0.5 + 0.025);
            const fz = cz + f.dz * (TILE * 0.5 + 0.025);
            const zoneKey = ZONES[nc] ? nc : 'S';

            // 1. Luminous floor-edge guide strip along EVERY corridor wall base
            dummy.position.set(fx, 0.14, fz);
            dummy.rotation.set(0, f.rotY, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            zoneStrips[zoneKey].push(dummy.matrix.clone());

            // 2. Upper horizontal conduit pipe
            dummy.position.set(fx, WALL_H - 0.34, fz);
            dummy.rotation.set(0, f.rotY, 0);
            dummy.updateMatrix();
            conduitMatrices.push(dummy.matrix.clone());

            // 3. Structural pilaster rib on right edge of face
            const rx = Math.cos(f.rotY) * (TILE * 0.46);
            const rz = -Math.sin(f.rotY) * (TILE * 0.46);
            dummy.position.set(fx + rx, WALL_H * 0.5, fz + rz);
            dummy.rotation.set(0, f.rotY, 0);
            dummy.updateMatrix();
            pilasterMatrices.push(dummy.matrix.clone());

            // 4. Alternating wall-mounted junction panel on all orientations
            if ((gx + gz) % 2 === 0) {
              dummy.position.set(fx, 1.75, fz);
              dummy.rotation.set(0, f.rotY, 0);
              dummy.updateMatrix();
              panelMatrices.push(dummy.matrix.clone());
            }
          }
        }
        if (exposed) {
          dummy.position.set(cx, WALL_H * 0.5, cz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          wallMatrices.push(dummy.matrix.clone());
        }
      } else {
        // Walkable cell: place overhead ceiling light fixtures & architectural ribs cleanly
        const isCorridorNS = cellAt(gx - 1, gz) === '#' && cellAt(gx + 1, gz) === '#';
        const isCorridorEW = cellAt(gx, gz - 1) === '#' && cellAt(gx, gz + 1) === '#';
        if ((gx + gz) % 2 === 0) {
          dummy.position.set(cx, WALL_H - 0.05, cz);
          dummy.rotation.set(0, isCorridorEW ? Math.PI / 2 : 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          lampMatrices.push(dummy.matrix.clone());
        }
        if (isCorridorNS || isCorridorEW) {
          dummy.position.set(cx, WALL_H - 0.14, cz);
          dummy.rotation.set(0, isCorridorEW ? Math.PI / 2 : 0, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          ribMatrices.push(dummy.matrix.clone());
        }
      }
    }
  }

  function addInstanced(geo, material, matrices) {
    if (!matrices.length) return;
    const mesh = new THREE.InstancedMesh(geo, material, matrices.length);
    for (let i = 0; i < matrices.length; i++) mesh.setMatrixAt(i, matrices[i]);
    mesh.instanceMatrix.needsUpdate = true;
    world.add(mesh);
  }

  addInstanced(new THREE.BoxGeometry(TILE, WALL_H, TILE), wallMat, wallMatrices);
  addInstanced(new THREE.BoxGeometry(TILE - 0.06, 0.08, 0.08), conduitMat, conduitMatrices);
  addInstanced(new THREE.BoxGeometry(0.16, WALL_H, 0.12), trimMetalMat, pilasterMatrices);
  addInstanced(new THREE.BoxGeometry(0.86, 1.12, 0.07), wallPanelMat, panelMatrices);
  addInstanced(new THREE.BoxGeometry(1.15, 0.06, 0.24), new THREE.MeshBasicMaterial({ color: 0xdff7ff }), lampMatrices);
  addInstanced(new THREE.BoxGeometry(TILE, 0.22, 0.18), darkMetalMat, ribMatrices);

  const stripGeo = new THREE.BoxGeometry(TILE - 0.04, 0.065, 0.05);
  for (const [key, mats] of Object.entries(zoneStrips)) {
    addInstanced(stripGeo, zoneStripMats[key], mats);
  }

  // --- LANDMARK 1: Central Spine Tactical Holo-Core Pillar at (9, 8) ---
  const hubPos = cellCenter(9, 8);
  const hubGroup = new THREE.Group();
  hubGroup.position.set(hubPos.x, 0, hubPos.z);
  world.add(hubGroup);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.96, 1.05, 8), darkMetalMat);
  pedestal.position.y = 0.525;
  hubGroup.add(pedestal);

  const capRing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.82, 0.24, 8), trimMetalMat);
  capRing.position.y = WALL_H - 0.12;
  hubGroup.add(capRing);

  const energyCol = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, WALL_H - 1.0, 16),
    new THREE.MeshBasicMaterial({ color: 0x52e9ff, transparent: true, opacity: 0.55 })
  );
  energyCol.position.y = WALL_H * 0.5 + 0.1;
  hubGroup.add(energyCol);

  const holoRingA = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.032, 8, 32), cyanGlowMat);
  holoRingA.position.y = 1.95;
  hubGroup.add(holoRingA);

  const holoRingB = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.024, 8, 28), amberGlowMat);
  holoRingB.position.y = 1.95;
  hubGroup.add(holoRingB);

  const hubLight = new THREE.PointLight(0x52e9ff, 3.0, 16, 1.3);
  hubLight.position.set(hubPos.x, 2.2, hubPos.z);
  scene.add(hubLight);

  propColliders.push({ x: hubPos.x, z: hubPos.z, r: 0.96 });

  // --- LANDMARK 2: Intake Bay Boarding Airlock & Cargo Crates ---
  const southWallZ = 16 * TILE - 0.04;
  const blastDoor = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.75, 0.16), darkMetalMat);
  blastDoor.position.set(9.5 * TILE, 1.38, southWallZ);
  world.add(blastDoor);
  const blastHazard = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.28, 0.18), hazardMat);
  blastHazard.position.set(9.5 * TILE, 2.84, southWallZ);
  world.add(blastHazard);

  for (const [cxTile, czTile] of [[6.45, 15.45], [12.55, 15.45]]) {
    const px = cxTile * TILE;
    const pz = czTile * TILE;
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.92, 1.05), crateMat);
    crate.position.set(px, 0.46, pz);
    world.add(crate);
    const crateTop = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.54, 0.72), darkMetalMat);
    crateTop.position.set(px, 1.18, pz);
    crateTop.rotation.y = 0.24;
    world.add(crateTop);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.14, 1.08), hazardMat);
    stripe.position.set(px, 0.16, pz);
    world.add(stripe);
    propColliders.push({ x: px, z: pz, r: 0.68 });
  }

  // --- LANDMARK 3: East Power Relay Plasma Pylons around columns (16,7) & (16,9) ---
  for (const pzTile of [7, 9]) {
    const p = cellCenter(16, pzTile);
    for (const y of [0.95, 1.85, 2.75]) {
      const coil = new THREE.Mesh(new THREE.BoxGeometry(TILE + 0.14, 0.12, TILE + 0.14), cyanGlowMat);
      coil.position.set(p.x, y, p.z);
      world.add(coil);
    }
  }
  const relayLight = new THREE.PointLight(0x36f0d8, 2.6, 15, 1.3);
  relayLight.position.set(15.5 * TILE, 2.4, 8.5 * TILE);
  scene.add(relayLight);

  // --- LANDMARK 4: West Salvage Bay Warm Work Lighting & Hazard Columns ---
  for (const pzTile of [7, 9]) {
    const p = cellCenter(2, pzTile);
    const band = new THREE.Mesh(new THREE.BoxGeometry(TILE + 0.1, 0.32, TILE + 0.1), hazardMat);
    band.position.set(p.x, 1.2, p.z);
    world.add(band);
  }
  const salvageLight = new THREE.PointLight(0xffb657, 2.5, 15, 1.3);
  salvageLight.position.set(3.5 * TILE, 2.4, 8.5 * TILE);
  scene.add(salvageLight);

  // --- LANDMARK 5: Directional Overhead Zone Signage ---
  function mountSign(wx, wy, wz, rotY, title, sub, colorHex) {
    const tex = makeSignTexture(title, sub, colorHex);
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.46), mat);
    panel.position.set(wx, wy, wz);
    panel.rotation.y = rotY;
    world.add(panel);
  }
  // Intake Bay looking North into Central Spine
  mountSign(9.5 * TILE, 3.16, 12.95 * TILE, 0, 'CENTRAL SPINE ▲', 'DECK 01 ACCESS', '#6ce8ff');
  // Central Spine portals (facing inward toward Hub)
  mountSign(6.05 * TILE, 3.16, 7.5 * TILE, Math.PI / 2, 'SALVAGE BAY ◄', 'WEST WING', '#ffb657');
  mountSign(6.05 * TILE, 3.16, 9.5 * TILE, Math.PI / 2, 'SALVAGE BAY ◄', 'WEST WING', '#ffb657');
  mountSign(12.95 * TILE, 3.16, 7.5 * TILE, -Math.PI / 2, 'POWER RELAY ►', 'EAST WING', '#36f0d8');
  mountSign(12.95 * TILE, 3.16, 9.5 * TILE, -Math.PI / 2, 'POWER RELAY ►', 'EAST WING', '#36f0d8');
  mountSign(9.5 * TILE, 3.16, 6.95 * TILE, 0, 'UPLINK AIRLOCK ▲', 'NORTH SECURITY', '#4effb8');

  return { holoRingA, holoRingB };
}

const landmarks = buildEnvironment();

/* ============================================================================
 * 5. CONTAINMENT GATE, UPLINK CONSOLE, PICKUPS & INTERACTIVE TERMINALS
 * ========================================================================== */
const gatePos = cellCenter(9, 3);
const gateGroup = new THREE.Group();
gateGroup.position.set(gatePos.x, 0, gatePos.z);
world.add(gateGroup);

const gateDoor = new THREE.Group();
gateGroup.add(gateDoor);

const gateBarrierMat = new THREE.MeshStandardMaterial({
  color: 0xff5a4a,
  emissive: 0xff3b4e,
  emissiveIntensity: 1.2,
  transparent: true,
  opacity: 0.45
});
const gateGlass = new THREE.Mesh(new THREE.BoxGeometry(TILE - 0.14, 3.1, 0.16), gateBarrierMat);
gateGlass.position.y = 1.55;
gateDoor.add(gateGlass);

const gateBarMats = [];
for (let i = 0; i < 4; i++) {
  const m = new THREE.MeshBasicMaterial({ color: 0xff6b5c });
  gateBarMats.push(m);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(TILE - 0.08, 0.1, 0.24), m);
  bar.position.y = 0.55 + i * 0.72;
  gateDoor.add(bar);
}

// Uplink Console inside Airlock Chamber (9, 1)
const uplinkPos = cellCenter(9, 1);
const uplinkGroup = new THREE.Group();
uplinkGroup.position.set(uplinkPos.x, 0, uplinkPos.z - 0.55);
world.add(uplinkGroup);

const uplinkPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.15, 0.75), darkMetalMat);
uplinkPedestal.position.y = 0.575;
uplinkGroup.add(uplinkPedestal);

const uplinkScreen = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.78, 0.08), emeraldGlowMat);
uplinkScreen.position.set(0, 1.52, 0.1);
uplinkGroup.add(uplinkScreen);

const uplinkRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 8, 28), emeraldGlowMat);
uplinkRing.position.set(0, 2.25, 0.1);
uplinkGroup.add(uplinkRing);

const uplinkLight = new THREE.PointLight(0x4effb8, 2.8, 14, 1.3);
uplinkLight.position.set(uplinkPos.x, 2.3, uplinkPos.z);
scene.add(uplinkLight);

// Interactive Wall-Mounted Data Terminals (flush against verified walls!)
const terminals = [];
for (const cfg of TERMINAL_LOGS) {
  const c = cellCenter(cfg.gx, cfg.gz);
  const group = new THREE.Group();
  const offset = TILE * 0.5 - 0.16;
  let wx = c.x, wz = c.z, rotY = 0;
  if (cfg.wallDir === 'E') { wx += offset; rotY = -Math.PI / 2; }
  if (cfg.wallDir === 'W') { wx -= offset; rotY = Math.PI / 2; }
  if (cfg.wallDir === 'N') { wz -= offset; rotY = 0; }
  if (cfg.wallDir === 'S') { wz += offset; rotY = Math.PI; }

  group.position.set(wx, 0, wz);
  group.rotation.y = rotY;
  world.add(group);

  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.55, 0.28), darkMetalMat);
  housing.position.y = 1.15;
  group.add(housing);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.04, 1.62, 0.12), trimMetalMat);
  frame.position.set(0, 1.15, -0.05);
  group.add(frame);

  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: termScreenTex,
    emissive: 0x3ae2ff,
    emissiveMap: termScreenTex,
    emissiveIntensity: 0.9,
    roughness: 0.25
  });
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 0.04), screenMat);
  screen.position.set(0, 1.44, 0.15);
  group.add(screen);

  const beaconMat = new THREE.MeshBasicMaterial({ color: 0x4effb8, transparent: true, opacity: 0.7 });
  const floorBeacon = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.44, 24), beaconMat);
  floorBeacon.rotation.x = -Math.PI / 2;
  floorBeacon.position.set(0, 0.03, 0.65);
  group.add(floorBeacon);

  terminals.push({
    ...cfg,
    wx: c.x,
    wz: c.z,
    group,
    screenMat,
    beaconMat,
    read: false
  });
}

// Pickups: 8 Droid Parts (cyan) + 4 Power Cores (amber)
const pickupGroup = new THREE.Group();
scene.add(pickupGroup);
const pickups = [];

function createPickup(gx, gz, kind) {
  const c = cellCenter(gx, gz);
  const g = new THREE.Group();
  g.position.set(c.x, 0.92, c.z);
  pickupGroup.add(g);

  const isCore = kind === 'core';
  const body = new THREE.Mesh(
    isCore ? new THREE.OctahedronGeometry(0.28, 1) : new THREE.OctahedronGeometry(0.22, 0),
    isCore ? amberGlowMat : cyanGlowMat
  );
  g.add(body);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(isCore ? 0.42 : 0.34, 0.025, 8, 24),
    new THREE.MeshBasicMaterial({ color: isCore ? 0xffbf69 : 0x62eeff })
  );
  ring.rotation.x = Math.PI / 2;
  g.add(ring);

  const pad = new THREE.Mesh(
    new THREE.RingGeometry(0.24, 0.36, 20),
    new THREE.MeshBasicMaterial({ color: isCore ? 0xffb657 : 0x56e4ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(c.x, 0.03, c.z);
  pickupGroup.add(pad);

  pickups.push({ group: g, pad, x: c.x, z: c.z, kind, active: true });
}

for (const [gx, gz] of PART_COORDS) createPickup(gx, gz, 'part');
for (const [gx, gz] of CORE_COORDS) createPickup(gx, gz, 'core');

/* ============================================================================
 * 6. FIRST-PERSON HEAVY BREACHING HAMMER (Hierarchical Wrist Pivot Rig)
 * ========================================================================== */
const weaponRig = new THREE.Group();
camera.add(weaponRig);

const weaponPivot = new THREE.Group();
// Anchor pivot at lower-right wrist grip, proportioned cleanly for iPad Pro landscape
weaponPivot.scale.setScalar(0.66);
weaponPivot.position.set(0.47, -0.45, -0.78);
weaponRig.add(weaponPivot);

// Armored forearm anchored cleanly into the wrist joint so it never separates during swings
const armJoint = new THREE.Group();
armJoint.position.set(0.01, -0.05, 0.04);
armJoint.rotation.set(1.08, 0.18, -0.28);
weaponPivot.add(armJoint);

const forearm = new THREE.Mesh(
  new THREE.CylinderGeometry(0.075, 0.105, 0.56, 12),
  stdMat(0x2d4350, 0.58, 0.42)
);
forearm.position.set(0, -0.28, 0);
armJoint.add(forearm);

const wristCuff = new THREE.Mesh(
  new THREE.TorusGeometry(0.082, 0.018, 8, 20),
  cyanGlowMat
);
wristCuff.rotation.x = Math.PI / 2;
wristCuff.position.set(0, -0.05, 0);
armJoint.add(wristCuff);

// Gloved hand wrapping the shaft grip
const glove = new THREE.Mesh(
  new THREE.BoxGeometry(0.13, 0.14, 0.15),
  stdMat(0x1f2d36, 0.35, 0.65)
);
glove.position.set(0, 0, 0);
weaponPivot.add(glove);

// Reinforced composite shaft extending upward from grip
const shaft = new THREE.Mesh(
  new THREE.CylinderGeometry(0.034, 0.042, 0.72, 12),
  stdMat(0x475c68, 0.62, 0.38)
);
shaft.position.set(0, 0.24, 0);
weaponPivot.add(shaft);

const gripWrap = new THREE.Mesh(
  new THREE.CylinderGeometry(0.045, 0.045, 0.22, 12),
  stdMat(0x2a241e, 0.2, 0.8)
);
gripWrap.position.set(0, -0.02, 0);
weaponPivot.add(gripWrap);

const collar = new THREE.Mesh(
  new THREE.CylinderGeometry(0.068, 0.056, 0.09, 8),
  trimMetalMat
);
collar.position.set(0, 0.50, 0);
weaponPivot.add(collar);

// Heavy Machined Hammer Head with glowing kinetic striker & rear counterweight
const headGroup = new THREE.Group();
headGroup.position.set(0, 0.59, 0);
weaponPivot.add(headGroup);

const headCore = new THREE.Mesh(
  new THREE.BoxGeometry(0.17, 0.16, 0.38),
  stdMat(0x7c939e, 0.82, 0.26)
);
headGroup.add(headCore);

const headBevel = new THREE.Mesh(
  new THREE.BoxGeometry(0.19, 0.12, 0.24),
  stdMat(0x3a4f5c, 0.72, 0.35)
);
headGroup.add(headBevel);

// Glowing amber kinetic impact striker face (front)
const strikerMat = new THREE.MeshStandardMaterial({
  color: 0xffb85c,
  emissive: 0xff8a24,
  emissiveIntensity: 1.4,
  metalness: 0.35,
  roughness: 0.22
});
const strikerFace = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.055), strikerMat);
strikerFace.position.set(0, 0, -0.205);
headGroup.add(strikerFace);

// Side plasma capacitor rails
for (const side of [-1, 1]) {
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.045, 0.22), cyanGlowMat);
  rail.position.set(side * 0.098, 0, -0.04);
  headGroup.add(rail);
}

// Rear breaching claw
const rearClaw = new THREE.Mesh(
  new THREE.BoxGeometry(0.12, 0.10, 0.11),
  stdMat(0x526773, 0.8, 0.3)
);
rearClaw.position.set(0, -0.01, 0.21);
rearClaw.rotation.x = 0.22;
headGroup.add(rearClaw);

const WEAPON_REST = {
  px: 0.47, py: -0.45, pz: -0.78,
  rx: -0.20, ry: 0.22, rz: 0.24
};

/* ============================================================================
 * 7. CORRUPTED DROIDS (Hunter & Enforcer Models + Grid BFS Pathfinding)
 * ========================================================================== */
const enemies = [];

function createDroid(spec) {
  const isHeavy = spec.type === 'enforcer';
  const c = cellCenter(spec.gx, spec.gz);
  const g = new THREE.Group();
  g.position.set(c.x, 0, c.z);
  scene.add(g);

  const scale = isHeavy ? 1.18 : 1.0;
  const chassisMat = stdMat(isHeavy ? 0x34444e : 0x3f5b69, 0.78, 0.32);
  const accentMat = isHeavy ? hazardMat : trimMetalMat;
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0xff3b54,
    emissive: 0xff2240,
    emissiveIntensity: 2.0,
    roughness: 0.2
  });

  // Hover thruster base + floor shadow disc
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.54 * scale, 20),
    new THREE.MeshBasicMaterial({ color: 0x050b10, transparent: true, opacity: 0.55 })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  g.add(shadowDisc);

  const hoverRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.32 * scale, 0.03, 8, 20),
    isHeavy ? amberGlowMat : cyanGlowMat
  );
  hoverRing.rotation.x = Math.PI / 2;
  hoverRing.position.y = 0.22;
  g.add(hoverRing);

  const bodyGroup = new THREE.Group();
  g.add(bodyGroup);

  // Legs / stabilizer struts
  for (const s of [-1, 1]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.16 * scale, 0.56, 0.20 * scale), darkMetalMat);
    strut.position.set(s * 0.19 * scale, 0.48, 0);
    bodyGroup.add(strut);
  }

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.66 * scale, 0.78 * scale, 0.48 * scale), chassisMat);
  torso.position.y = 1.08 * scale;
  bodyGroup.add(torso);

  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.52 * scale, 0.32 * scale, 0.52 * scale), accentMat);
  chestPlate.position.y = 1.18 * scale;
  bodyGroup.add(chestPlate);

  // Core reactor emblem
  const coreLight = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.16 * scale, 0.06), visorMat);
  coreLight.position.set(0, 1.04 * scale, 0.25 * scale);
  bodyGroup.add(coreLight);

  // Head + glowing red scanner visor (faces local +Z!)
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46 * scale, 0.34 * scale, 0.42 * scale), darkMetalMat);
  head.position.set(0, 1.66 * scale, 0);
  bodyGroup.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38 * scale, 0.10 * scale, 0.06), visorMat);
  visor.position.set(0, 1.68 * scale, 0.21 * scale);
  bodyGroup.add(visor);

  // Articulated arms (animate during patrol, windup telegraph & strike!)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.46 * scale, 1.32 * scale, 0);
  const lMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.66 * scale, 0.20 * scale), accentMat);
  lMesh.position.y = -0.26 * scale;
  leftArm.add(lMesh);
  bodyGroup.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.46 * scale, 1.32 * scale, 0);
  const rMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18 * scale, 0.66 * scale, 0.20 * scale), accentMat);
  rMesh.position.y = -0.26 * scale;
  rightArm.add(rMesh);
  bodyGroup.add(rightArm);

  const maxHp = isHeavy ? 5 : 3;
  const enemy = {
    type: spec.type,
    name: isHeavy ? 'ENFORCER DROID' : 'HUNTER DROID',
    spawnX: c.x,
    spawnZ: c.z,
    patrol: spec.patrol.map(([px, pz]) => cellCenter(px, pz)),
    patrolIdx: 0,
    group: g,
    bodyGroup,
    leftArm,
    rightArm,
    chassisMat,
    visorMat,
    x: c.x,
    z: c.z,
    vx: 0,
    vz: 0,
    yaw: 0,
    hp: maxHp,
    maxHp,
    speed: isHeavy ? 2.15 : 2.85,
    damage: isHeavy ? 16 : 10,
    state: 'patrol', // patrol | pursue | windup | recover | stun
    stateTimer: 0,
    stun: 0,
    hitFlash: 0,
    path: [],
    pathTimer: 0,
    phase: Math.random() * 6,
    alive: true
  };
  enemies.push(enemy);
}

for (const spec of ENEMY_SPECS) createDroid(spec);

// Lightweight 19x17 Grid BFS so droids navigate around corners cleanly
function computeGridPath(sx, sz, tx, tz) {
  const startKey = sz * GRID_W + sx;
  const goalKey = tz * GRID_W + tx;
  if (startKey === goalKey) return [];
  const queue = [startKey];
  const prev = new Int16Array(GRID_W * GRID_H).fill(-1);
  prev[startKey] = startKey;
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let found = false;

  for (let qi = 0; qi < queue.length; qi++) {
    const cur = queue[qi];
    if (cur === goalKey) { found = true; break; }
    const cx = cur % GRID_W;
    const cz = (cur - cx) / GRID_W;
    for (const [dx, dz] of dirs) {
      const nx = cx + dx;
      const nz = cz + dz;
      if (nx < 0 || nx >= GRID_W || nz < 0 || nz >= GRID_H) continue;
      if (isCellSolid(nx, nz)) continue;
      const nk = nz * GRID_W + nx;
      if (prev[nk] !== -1) continue;
      prev[nk] = cur;
      queue.push(nk);
    }
  }
  if (!found) return [];
  const out = [];
  let cur = goalKey;
  while (cur !== startKey) {
    const cx = cur % GRID_W;
    const cz = (cur - cx) / GRID_W;
    out.push(cellCenter(cx, cz));
    cur = prev[cur];
  }
  out.reverse();
  return out;
}

// Grid DDA Line-of-Sight check (for AI awareness & melee wall occlusion)
function hasLineOfSight(ax, az, bx, bz) {
  const dx = bx - ax;
  const dz = bz - az;
  const dist = Math.hypot(dx, dz);
  const steps = Math.ceil(dist / 0.35);
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const gx = Math.floor((ax + dx * t) / TILE);
    const gz = Math.floor((az + dz * t) / TILE);
    if (isCellSolid(gx, gz)) return false;
  }
  return true;
}

/* ============================================================================
 * 8. 3D VFX SYSTEM (Sparks, Scrap Debris, EMP Shockwave Dome)
 * ========================================================================== */
const particles = [];
const sparkGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
const sparkMats = {
  amber: new THREE.MeshBasicMaterial({ color: 0xffc86b }),
  cyan: new THREE.MeshBasicMaterial({ color: 0x5eeeff }),
  red: new THREE.MeshBasicMaterial({ color: 0xff4b62 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x627c89, metalness: 0.7, roughness: 0.35 })
};

function spawnBurst(x, y, z, colorKey = 'amber', count = 12, speed = 4.2) {
  const m = sparkMats[colorKey] || sparkMats.amber;
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(sparkGeo, m);
    mesh.position.set(x, y, z);
    const ang = Math.random() * Math.PI * 2;
    const elev = (Math.random() - 0.15) * 1.1;
    const spd = speed * (0.45 + Math.random() * 0.85);
    scene.add(mesh);
    particles.push({
      mesh,
      vx: Math.cos(ang) * spd,
      vy: elev * spd + 1.4,
      vz: Math.sin(ang) * spd,
      life: 0.32 + Math.random() * 0.34,
      maxLife: 0.66
    });
  }
}

// Expanding 3D EMP Shockwave Sphere + Ground Ring
const empGroup = new THREE.Group();
empGroup.visible = false;
scene.add(empGroup);

const empDomeMat = new THREE.MeshBasicMaterial({
  color: 0x5aeaff,
  transparent: true,
  opacity: 0.32,
  side: THREE.DoubleSide,
  depthWrite: false
});
const empDome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), empDomeMat);
empGroup.add(empDome);

const empRingMat = new THREE.MeshBasicMaterial({
  color: 0xa4f6ff,
  transparent: true,
  opacity: 0.8,
  side: THREE.DoubleSide,
  depthWrite: false
});
const empRing = new THREE.Mesh(new THREE.RingGeometry(0.84, 1.0, 32), empRingMat);
empRing.rotation.x = -Math.PI / 2;
empRing.position.y = 0.08;
empGroup.add(empRing);

/* ============================================================================
 * 9. GAME STATE, COLLISION & CORE SIMULATION
 * ========================================================================== */
const player = {
  x: 0,
  z: 0,
  vx: 0,
  vz: 0,
  yaw: 0,
  pitch: 0,
  health: 100,
  energy: 45,
  parts: 0,
  logsRead: 0,
  kills: 0,
  score: 0,
  stepPhase: 0,
  lastStepSign: 1
};

const partsTotal = PART_COORDS.length;
const keys = { forward: false, back: false, left: false, right: false, turnL: false, turnR: false };
const joy = { active: false, id: null, x: 0, y: 0 };

let mode = 'title'; // title | playing | paused | gameover | victory
let elapsed = 0;
let runTime = 0;
let swingT = 0;
let swingActive = false;
let swingHitDone = false;
let hitstop = 0;
let shake = 0;
let cameraPunch = 0;
let damageCooldown = 0;
let empAnim = 0;
let fxLightTimer = 0;
let gateSlide = 0;
let toastTimer = 0;
let hitmarkerTimer = 0;
let currentInteract = null;
let lastLookVelX = 0;
let lastZoneKey = 'I';

function collides(x, z, r = PLAYER_R) {
  const pts = [
    [x - r, z - r], [x + r, z - r],
    [x - r, z + r], [x + r, z + r],
    [x, z - r], [x, z + r],
    [x - r, z], [x + r, z]
  ];
  for (const [px, pz] of pts) {
    if (isCellSolid(Math.floor(px / TILE), Math.floor(pz / TILE))) return true;
  }
  for (const prop of propColliders) {
    if (Math.hypot(x - prop.x, z - prop.z) < r + prop.r) return true;
  }
  return false;
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
}

function flashHitmarker(isKill = false) {
  const el = $('hitmarker');
  el.classList.toggle('kill', isKill);
  el.classList.add('show');
  clearTimeout(hitmarkerTimer);
  hitmarkerTimer = setTimeout(() => el.classList.remove('show'), isKill ? 240 : 140);
}

function updateHud() {
  const hp = Math.max(0, Math.round(player.health));
  const en = Math.round(player.energy);
  $('health').textContent = hp + '%';
  $('healthBar').style.width = hp + '%';
  $('healthBar').style.background = hp <= 30
    ? 'linear-gradient(90deg, #ff3855, #ff7a6b)'
    : 'linear-gradient(90deg, #47f0b2, #6ce8ff)';

  $('energy').textContent = String(en).padStart(3, '0');
  $('energyBar').style.width = Math.min(100, en) + '%';

  $('parts').textContent = String(player.parts).padStart(2, '0') + ' / ' + String(partsTotal).padStart(2, '0');
  $('logsCount').textContent = `${player.logsRead} / ${terminals.length}`;
  $('score').textContent = String(player.score).padStart(5, '0');

  const empBtn = $('emp');
  empBtn.classList.toggle('ready', player.energy >= EMP_COST);
  empBtn.classList.toggle('low', player.energy < EMP_COST);

  const aliveCount = enemies.filter(e => e.alive).length;
  $('hostileCount').textContent = aliveCount === 1 ? '1 HOSTILE' : `${aliveCount} HOSTILES`;

  const gx = Math.floor(player.x / TILE);
  const gz = Math.floor(player.z / TILE);
  const zKey = ZONES[cellAt(gx, gz)] ? cellAt(gx, gz) : lastZoneKey;
  lastZoneKey = zKey;
  $('zoneName').textContent = ZONES[zKey].name;
  $('zoneName').style.color = ZONES[zKey].css;

  if (gateOpen) {
    $('objectiveTop').textContent = 'Uplink Gate unlocked — Reach the North Airlock Console';
  } else {
    const rem = partsTotal - player.parts;
    $('objectiveTop').textContent = `Recover ${rem} more Droid Part${rem === 1 ? '' : 's'} to unlock Uplink`;
  }
}

function saveBestScore() {
  try {
    const prev = Number(localStorage.getItem('cu-best-score') || 0);
    if (player.score > prev) localStorage.setItem('cu-best-score', String(player.score));
  } catch {}
}

function getBestScore() {
  try { return Number(localStorage.getItem('cu-best-score') || 0); } catch { return 0; }
}

function resetGame() {
  const sp = cellCenter(9, 14);
  player.x = sp.x;
  player.z = sp.z;
  player.vx = 0;
  player.vz = 0;
  player.yaw = 0;
  player.pitch = 0;
  player.health = 100;
  player.energy = 45;
  player.parts = 0;
  player.logsRead = 0;
  player.kills = 0;
  player.score = 0;
  player.stepPhase = 0;

  runTime = 0;
  swingT = 0;
  swingActive = false;
  swingHitDone = false;
  hitstop = 0;
  shake = 0;
  cameraPunch = 0;
  damageCooldown = 0;
  empAnim = 0;
  gateOpen = false;
  gateSlide = 0;
  gateDoor.position.y = 0;
  gateBarrierMat.color.setHex(0xff5a4a);
  gateBarrierMat.emissive.setHex(0xff3b4e);
  for (const m of gateBarMats) m.color.setHex(0xff6b5c);

  for (const p of pickups) {
    p.active = true;
    p.group.visible = true;
    p.pad.visible = true;
  }
  for (const t of terminals) {
    t.read = false;
    t.screenMat.emissive.setHex(0x3ae2ff);
    t.beaconMat.color.setHex(0x4effb8);
    t.beaconMat.opacity = 0.7;
  }
  for (const e of enemies) {
    e.alive = true;
    e.group.visible = true;
    e.x = e.spawnX;
    e.z = e.spawnZ;
    e.vx = 0;
    e.vz = 0;
    e.hp = e.maxHp;
    e.state = 'patrol';
    e.stateTimer = 0;
    e.stun = 0;
    e.hitFlash = 0;
    e.patrolIdx = 0;
    e.path = [];
    e.group.position.set(e.x, 0, e.z);
    e.bodyGroup.rotation.set(0, 0, 0);
    e.visorMat.emissive.setHex(0xff2240);
  }

  mode = 'playing';
  $('overlay').style.display = 'none';
  sfx.unlock();
  updateHud();
  toast('SECTOR 01 // INTAKE DECK ONLINE');
}

/* ============================================================================
 * 10. UI PANELS (Title, Field Manual, Terminal Logs, Victory / Defeat)
 * ========================================================================== */
function showTitle() {
  mode = 'title';
  const best = getBestScore();
  $('panel').innerHTML = `
    <div class="eyebrow">USCSS MERIDIAN // DECK 01 SECURITY BREACH</div>
    <h1>CYBERNETIC<br><em>UPRISING</em></h1>
    <p>AEGIS-9 was built to keep the crew alive. Its latest directive concludes that human autonomy is the ship's greatest hazard. The Intake Deck is sealed, and maintenance droids have turned hunter. Salvage eight transponder components, uncover the terminal logs, and override the North Uplink Gate.</p>
    <div class="features">
      <div class="feature"><b>01 / BREACH HAMMER</b><span>Weighted melee strikes stagger droids and interrupt their attack wind-ups.</span></div>
      <div class="feature"><b>02 / EMP PULSE</b><span>Costs 30 energy. Disables nearby hostiles for 5s and amplifies hammer damage.</span></div>
      <div class="feature"><b>03 / EXPLORE &amp; READ</b><span>Follow color-coded deck guides. Access glowing wall terminals for AEGIS logs.</span></div>
      <div class="feature"><b>04 / IPAD &amp; DESKTOP</b><span>Left thumbstick moves, drag viewport to look. Desktop: WASD, Arrows/Drag, Space, E, F.</span></div>
    </div>
    <div class="actions">
      <button class="action" id="btnStart">DEPLOY TO SECTOR 01</button>
      <button class="action alt" id="btnManual">FIELD MANUAL</button>
    </div>
    <p style="font-size:10px;color:#7ca1ae;margin-top:12px">SECTOR 01: INTAKE DECK · CAMPAIGN PROTOTYPE${best > 0 ? ' · BEST SCORE: ' + String(best).padStart(5, '0') : ''}</p>
  `;
  $('overlay').style.display = 'flex';
  $('btnStart').onclick = resetGame;
  $('btnManual').onclick = () => showManual('title');
}

function showManual(returnMode) {
  const prev = returnMode || mode;
  mode = 'paused';
  $('panel').innerHTML = `
    <div class="eyebrow">FIELD MANUAL // OPERATIONS BRIEF</div>
    <h1>STAY <em>MOBILE.</em></h1>
    <p><strong>iPad / Touch:</strong> Use the bottom-left thumbstick to move and strafe. Drag anywhere across the viewport with your right thumb to look. Tap <strong>BREACH</strong> to swing the hammer, <strong>EMP</strong> to discharge an electromagnetic shockwave, and <strong>ACCESS</strong> when near a terminal.</p>
    <p><strong>Desktop Keyboard:</strong> <code>W A S D</code> move, <code>← →</code> or click-drag viewport to look, <code>Space</code> swing hammer, <code>E</code> EMP burst, <code>F</code> read terminal / activate uplink, <code>M</code> mute audio.</p>
    <p><strong>Tactical Tips:</strong> Corrupted droids telegraph their lunge with raised arms and a rising whine—hit them mid-windup to interrupt and stagger them. Amber Power Cores restore +35 Energy and +15% Integrity.</p>
    <div class="actions">
      <button class="action" id="btnResume">${prev === 'playing' ? 'RESUME MISSION' : 'BACK TO BRIEFING'}</button>
      ${prev === 'playing' ? '<button class="action alt" id="btnRestart">RESTART SECTOR</button>' : ''}
    </div>
  `;
  $('overlay').style.display = 'flex';
  $('btnResume').onclick = () => {
    if (prev === 'playing') {
      mode = 'playing';
      $('overlay').style.display = 'none';
    } else {
      showTitle();
    }
  };
  const r = $('btnRestart');
  if (r) r.onclick = resetGame;
}

function openTerminal(term) {
  mode = 'paused';
  sfx.terminal();
  if (!term.read) {
    term.read = true;
    player.logsRead++;
    player.score += 125;
    term.screenMat.emissive.setHex(0x286f82);
    term.beaconMat.color.setHex(0x527a88);
    term.beaconMat.opacity = 0.25;
    updateHud();
  }
  $('panel').innerHTML = `
    <div class="eyebrow">RECOVERED TERMINAL LOG // ${term.author}</div>
    <h1 style="font-size:clamp(22px,3.6vw,34px)">${term.title}</h1>
    <div class="log-box">${term.body}</div>
    <div class="actions">
      <button class="action" id="btnCloseTerm">CLOSE TERMINAL [F / ESC]</button>
    </div>
  `;
  $('overlay').style.display = 'flex';
  $('btnCloseTerm').onclick = () => {
    mode = 'playing';
    $('overlay').style.display = 'none';
  };
}

function showEndScreen(won) {
  mode = won ? 'victory' : 'gameover';
  saveBestScore();
  const mins = Math.floor(runTime / 60);
  const secs = Math.floor(runTime % 60);
  const timeStr = `${mins}:${String(secs).padStart(2, '0')}`;
  $('panel').innerHTML = `
    <div class="eyebrow">MOTOR CITY NETWORK // ${won ? 'UPLINK ESTABLISHED' : 'SIGNAL LOST'}</div>
    <h1>${won ? 'SECTOR <em>SECURED</em>' : 'INTEGRITY <em>COLLAPSED</em>'}</h1>
    <p>${won
      ? 'The North Uplink lock clears. An unencrypted packet bleeds through the ship bus from AEGIS-9: “Containment breach on Intake Deck. Redirecting heavy chassis units to Deck 02 — Engineering Core.”'
      : 'AEGIS-9 security units overwhelmed your suit integrity. The Intake Deck remains under machine lockdown.'}</p>
    <div class="stats-grid">
      <div class="stat-cell"><label>SCORE</label><b>${player.score}</b></div>
      <div class="stat-cell"><label>TIME</label><b>${timeStr}</b></div>
      <div class="stat-cell"><label>DROIDS DOWN</label><b>${player.kills} / ${enemies.length}</b></div>
      <div class="stat-cell"><label>LOGS READ</label><b>${player.logsRead} / ${terminals.length}</b></div>
    </div>
    <div class="actions">
      <button class="action" id="btnAgain">${won ? 'REPLAY SECTOR 01' : 'REDEPLOY'}</button>
      <button class="action alt" id="btnMenu">TITLE BRIEFING</button>
    </div>
  `;
  $('overlay').style.display = 'flex';
  $('btnAgain').onclick = resetGame;
  $('btnMenu').onclick = showTitle;
}

/* ============================================================================
 * 11. COMBAT ACTIONS (Hammer Breach, EMP, Damage, Interact)
 * ========================================================================== */
function triggerStrike() {
  if (mode !== 'playing' || swingActive) return;
  sfx.unlock();
  swingActive = true;
  swingT = 0;
  swingHitDone = false;
  sfx.whoosh();
  $('crosshair').classList.add('swing');
  setTimeout(() => $('crosshair').classList.remove('swing'), 180);
}

function triggerEmp() {
  if (mode !== 'playing') return;
  sfx.unlock();
  if (player.energy < EMP_COST) {
    toast('INSUFFICIENT ENERGY // NEED 30');
    return;
  }
  player.energy -= EMP_COST;
  empAnim = 1.0;
  empGroup.visible = true;
  empGroup.position.set(player.x, 0.25, player.z);
  fxLight.color.setHex(0x52ebff);
  fxLight.intensity = 9;
  fxLight.position.set(player.x, 1.5, player.z);
  fxLightTimer = 0.45;
  shake = Math.max(shake, 0.22);

  const fxEl = $('fx-emp');
  fxEl.style.opacity = '1';
  setTimeout(() => { fxEl.style.opacity = '0'; }, 220);

  sfx.empBlast();

  let stunnedCount = 0;
  for (const e of enemies) {
    if (!e.alive) continue;
    const d = Math.hypot(e.x - player.x, e.z - player.z);
    if (d <= EMP_RADIUS) {
      e.stun = 5.0;
      e.state = 'stun';
      e.visorMat.emissive.setHex(0x52ebff);
      spawnBurst(e.x, 1.25, e.z, 'cyan', 14, 4.4);
      stunnedCount++;
    }
  }
  toast(stunnedCount > 0 ? `EMP BURST // ${stunnedCount} HOSTILE${stunnedCount > 1 ? 'S' : ''} DISABLED` : 'EMP DISCHARGED');
  updateHud();
}

function triggerInteract() {
  if (mode === 'paused') {
    const closeBtn = $('btnCloseTerm');
    if (closeBtn) closeBtn.click();
    return;
  }
  if (mode !== 'playing' || !currentInteract) return;
  if (currentInteract.type === 'terminal') {
    openTerminal(currentInteract.obj);
  } else if (currentInteract.type === 'uplink') {
    sfx.gateUnlock();
    player.score += 500;
    showEndScreen(true);
  }
}

function damagePlayer(amount) {
  if (damageCooldown > 0 || mode !== 'playing') return;
  player.health = Math.max(0, player.health - amount);
  damageCooldown = 0.65;
  shake = Math.max(shake, 0.34);
  sfx.playerHit();
  const el = $('fx-damage');
  el.style.opacity = '1';
  setTimeout(() => { el.style.opacity = '0'; }, 200);
  updateHud();
  if (player.health <= 0) showEndScreen(false);
}

/* ============================================================================
 * 12. UPDATE LOOP FUNCTIONS
 * ========================================================================== */
function updatePlayer(dt) {
  const turnInput = (keys.turnR ? 1 : 0) - (keys.turnL ? 1 : 0);
  if (turnInput !== 0) {
    player.yaw -= turnInput * 2.25 * dt;
    lastLookVelX = turnInput * 0.8;
  }

  let moveFwd = (keys.forward ? 1 : 0) - (keys.back ? 1 : 0);
  let moveStrafe = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
  if (joy.active) {
    moveFwd -= joy.y;
    moveStrafe += joy.x;
  }

  const mag = Math.hypot(moveFwd, moveStrafe);
  if (mag > 1) {
    moveFwd /= mag;
    moveStrafe /= mag;
  }

  const fwdX = -Math.sin(player.yaw);
  const fwdZ = -Math.cos(player.yaw);
  const rightX = Math.cos(player.yaw);
  const rightZ = -Math.sin(player.yaw);

  const maxSpeed = 6.2;
  const targetVx = (fwdX * moveFwd + rightX * moveStrafe) * maxSpeed;
  const targetVz = (fwdZ * moveFwd + rightZ * moveStrafe) * maxSpeed;

  const dampRate = mag > 0.05 ? 11.5 : 13.5;
  player.vx = THREE.MathUtils.damp(player.vx, targetVx, dampRate, dt);
  player.vz = THREE.MathUtils.damp(player.vz, targetVz, dampRate, dt);

  const nx = player.x + player.vx * dt;
  const nz = player.z + player.vz * dt;
  if (!collides(nx, player.z)) player.x = nx; else player.vx = 0;
  if (!collides(player.x, nz)) player.z = nz; else player.vz = 0;

  const speed = Math.hypot(player.vx, player.vz);
  if (speed > 0.6) {
    player.stepPhase += dt * (4.8 + speed * 0.95);
    const s = Math.sin(player.stepPhase);
    if (s < -0.65 && player.lastStepSign >= 0) {
      sfx.step();
      player.lastStepSign = -1;
    } else if (s > 0.65) {
      player.lastStepSign = 1;
    }
  }

  // Passive suit energy trickle (slow recharge up to 35 so player is never permanently locked out of EMP)
  if (player.energy < 35) {
    player.energy = Math.min(35, player.energy + dt * 1.15);
  }

  // Subtle camera head-bob, recoil punch & impact micro-shake
  shake = Math.max(0, shake - dt * 1.8);
  cameraPunch = THREE.MathUtils.damp(cameraPunch, 0, 14, dt);

  const bobY = Math.sin(player.stepPhase) * Math.min(0.052, speed * 0.0085);
  const bobX = Math.cos(player.stepPhase * 0.5) * Math.min(0.028, speed * 0.0045);
  const shakeX = (Math.random() - 0.5) * shake * 0.08;
  const shakeY = (Math.random() - 0.5) * shake * 0.08;

  camera.position.set(player.x + shakeX, EYE_H + bobY + shakeY, player.z);
  camera.rotation.order = 'YXZ';
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch + cameraPunch * 0.09;
  camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, -moveStrafe * 0.022, 10, dt);

  // Subtle weapon idle sway + walk bob + look lag
  lastLookVelX = THREE.MathUtils.damp(lastLookVelX, 0, 10, dt);
  weaponRig.position.x = THREE.MathUtils.damp(weaponRig.position.x, bobX * 0.6 - lastLookVelX * 0.025, 10, dt);
  weaponRig.position.y = THREE.MathUtils.damp(weaponRig.position.y, -Math.abs(bobY) * 0.45 + Math.sin(elapsed * 2.1) * 0.008, 10, dt);
}

function resolveHammerHit() {
  const fwdX = -Math.sin(player.yaw);
  const fwdZ = -Math.cos(player.yaw);
  let target = null;
  let bestDist = 3.15;

  for (const e of enemies) {
    if (!e.alive) continue;
    const dx = e.x - player.x;
    const dz = e.z - player.z;
    const d = Math.hypot(dx, dz);
    if (d > bestDist) continue;
    const dot = (dx * fwdX + dz * fwdZ) / Math.max(d, 0.001);
    if (dot > 0.36 && hasLineOfSight(player.x, player.z, e.x, e.z)) {
      bestDist = d;
      target = e;
    }
  }

  if (target) {
    const dmg = target.stun > 0 ? 2 : 1;
    target.hp -= dmg;
    target.hitFlash = 0.22;
    hitstop = 0.048;
    shake = Math.max(shake, 0.24);
    cameraPunch = 0.55;

    // Knockback along strike direction
    const kx = (target.x - player.x) / Math.max(bestDist, 0.01);
    const kz = (target.z - player.z) / Math.max(bestDist, 0.01);
    target.vx += kx * 7.5;
    target.vz += kz * 7.5;

    fxLight.color.setHex(0xffbe55);
    fxLight.intensity = 7.5;
    fxLight.position.set(target.x, 1.35, target.z);
    fxLightTimer = 0.16;

    if (target.hp <= 0) {
      target.alive = false;
      target.group.visible = false;
      player.kills++;
      player.score += target.type === 'enforcer' ? 400 : 250;
      player.energy = Math.min(100, player.energy + 12);
      spawnBurst(target.x, 1.25, target.z, 'amber', 18, 5.5);
      spawnBurst(target.x, 1.1, target.z, 'metal', 10, 4.2);
      sfx.hitDroid(true);
      flashHitmarker(true);
      toast(`${target.name} NEUTRALIZED // +${target.type === 'enforcer' ? 400 : 250}`);
    } else {
      // Interrupt enemy wind-up attack on clean strike!
      if (target.state === 'windup') {
        target.stun = Math.max(target.stun, 1.5);
        target.state = 'stun';
        toast('ATTACK INTERRUPTED // DROID STAGGERED');
      } else if (target.stun <= 0) {
        target.stun = 0.9;
        target.state = 'stun';
      }
      player.score += 75;
      spawnBurst(target.x, 1.35, target.z, 'amber', 12, 4.6);
      sfx.hitDroid(false);
      flashHitmarker(false);
    }
    updateHud();
    return;
  }

  // Check if player struck a nearby bulkhead wall for tactile feedback
  const probeX = player.x + fwdX * 1.9;
  const probeZ = player.z + fwdZ * 1.9;
  if (isCellSolid(Math.floor(probeX / TILE), Math.floor(probeZ / TILE))) {
    sfx.hitWall();
    shake = Math.max(shake, 0.12);
    spawnBurst(player.x + fwdX * 1.45, EYE_H - 0.15, player.z + fwdZ * 1.45, 'amber', 7, 3.2);
  }
}

function updateWeapon(dt) {
  if (!swingActive) {
    weaponPivot.position.x = THREE.MathUtils.damp(weaponPivot.position.x, WEAPON_REST.px, 14, dt);
    weaponPivot.position.y = THREE.MathUtils.damp(weaponPivot.position.y, WEAPON_REST.py, 14, dt);
    weaponPivot.position.z = THREE.MathUtils.damp(weaponPivot.position.z, WEAPON_REST.pz, 14, dt);
    weaponPivot.rotation.x = THREE.MathUtils.damp(weaponPivot.rotation.x, WEAPON_REST.rx, 14, dt);
    weaponPivot.rotation.y = THREE.MathUtils.damp(weaponPivot.rotation.y, WEAPON_REST.ry, 14, dt);
    weaponPivot.rotation.z = THREE.MathUtils.damp(weaponPivot.rotation.z, WEAPON_REST.rz, 14, dt);
    strikerMat.emissiveIntensity = 1.2 + Math.sin(elapsed * 3.5) * 0.25;
    return;
  }

  // Brief impact freeze-frame (hitstop) for heavy melee weight
  if (hitstop > 0) {
    hitstop = Math.max(0, hitstop - dt);
    weaponPivot.position.x += (Math.random() - 0.5) * 0.014;
    weaponPivot.position.y += (Math.random() - 0.5) * 0.014;
    return;
  }

  const DURATION = 0.58;
  swingT += dt / DURATION;
  if (swingT >= 1) {
    swingActive = false;
    swingT = 0;
    return;
  }

  // 3-Phase Animation: Wind-up [0..0.24], Fast Diagonal Cleave [0.24..0.44], Weighted Recovery [0.44..1.0]
  let px, py, pz, rx, ry, rz;
  const smooth = x => x * x * (3 - 2 * x);

  if (swingT < 0.24) {
    const u = smooth(swingT / 0.24);
    px = THREE.MathUtils.lerp(WEAPON_REST.px, WEAPON_REST.px + 0.14, u);
    py = THREE.MathUtils.lerp(WEAPON_REST.py, WEAPON_REST.py + 0.11, u);
    pz = THREE.MathUtils.lerp(WEAPON_REST.pz, WEAPON_REST.pz + 0.08, u);
    rx = THREE.MathUtils.lerp(WEAPON_REST.rx, 0.36, u);
    ry = THREE.MathUtils.lerp(WEAPON_REST.ry, -0.34, u);
    rz = THREE.MathUtils.lerp(WEAPON_REST.rz, -0.48, u);
    strikerMat.emissiveIntensity = 1.5 + u * 1.4;
  } else if (swingT < 0.44) {
    const rawU = (swingT - 0.24) / 0.20;
    const u = 1 - Math.pow(1 - rawU, 3); // Fast snap-in
    px = THREE.MathUtils.lerp(WEAPON_REST.px + 0.14, WEAPON_REST.px - 0.30, u);
    py = THREE.MathUtils.lerp(WEAPON_REST.py + 0.11, WEAPON_REST.py - 0.06, u);
    pz = THREE.MathUtils.lerp(WEAPON_REST.pz + 0.08, WEAPON_REST.pz - 0.18, u);
    rx = THREE.MathUtils.lerp(0.36, -1.16, u);
    ry = THREE.MathUtils.lerp(-0.34, 0.86, u);
    rz = THREE.MathUtils.lerp(-0.48, 1.18, u);
    strikerMat.emissiveIntensity = 3.0;

    if (!swingHitDone && swingT >= 0.31) {
      swingHitDone = true;
      resolveHammerHit();
    }
  } else {
    const u = smooth((swingT - 0.44) / 0.56);
    px = THREE.MathUtils.lerp(WEAPON_REST.px - 0.30, WEAPON_REST.px, u);
    py = THREE.MathUtils.lerp(WEAPON_REST.py - 0.06, WEAPON_REST.py, u);
    pz = THREE.MathUtils.lerp(WEAPON_REST.pz - 0.18, WEAPON_REST.pz, u);
    rx = THREE.MathUtils.lerp(-1.16, WEAPON_REST.rx, u);
    ry = THREE.MathUtils.lerp(0.86, WEAPON_REST.ry, u);
    rz = THREE.MathUtils.lerp(1.18, WEAPON_REST.rz, u);
    strikerMat.emissiveIntensity = THREE.MathUtils.lerp(2.6, 1.3, u);
  }

  weaponPivot.position.set(px, py, pz);
  weaponPivot.rotation.set(rx, ry, rz);
}

function updateEnemies(dt) {
  let aimedEnemy = null;
  let bestAimDist = 11.5;
  const fwdX = -Math.sin(player.yaw);
  const fwdZ = -Math.cos(player.yaw);

  for (const e of enemies) {
    if (!e.alive) continue;
    e.phase += dt * 4.5;

    // Knockback damping
    e.vx = THREE.MathUtils.damp(e.vx, 0, 8, dt);
    e.vz = THREE.MathUtils.damp(e.vz, 0, 8, dt);
    if (Math.hypot(e.vx, e.vz) > 0.05) {
      const kx = e.x + e.vx * dt;
      const kz = e.z + e.vz * dt;
      if (!collides(kx, e.z, 0.46)) e.x = kx;
      if (!collides(e.x, kz, 0.46)) e.z = kz;
    }

    // Hit damage flash
    if (e.hitFlash > 0) {
      e.hitFlash = Math.max(0, e.hitFlash - dt);
      e.chassisMat.emissive.setHex(e.hitFlash > 0 ? 0x6b2810 : 0x000000);
    }

    const dxP = player.x - e.x;
    const dzP = player.z - e.z;
    const distP = Math.hypot(dxP, dzP);
    const seesPlayer = distP < 15.5 && hasLineOfSight(e.x, e.z, player.x, player.z);

    // Check if player crosshair is aimed at this droid
    if (distP < bestAimDist && seesPlayer) {
      const dot = ((e.x - player.x) * fwdX + (e.z - player.z) * fwdZ) / Math.max(distP, 0.01);
      if (dot > 0.94) {
        bestAimDist = distP;
        aimedEnemy = e;
      }
    }

    // Stunned state (EMP or hammer stagger)
    if (e.stun > 0) {
      e.stun = Math.max(0, e.stun - dt);
      e.bodyGroup.position.y = Math.sin(e.phase) * 0.04;
      e.bodyGroup.rotation.z = Math.sin(elapsed * 26 + e.phase) * 0.14;
      e.leftArm.rotation.x = 0.2;
      e.rightArm.rotation.x = -0.2;
      if (Math.random() < dt * 7) {
        spawnBurst(e.x, 1.3, e.z, 'cyan', 1, 1.8);
      }
      if (e.stun <= 0) {
        e.state = 'pursue';
        e.bodyGroup.rotation.z = 0;
        e.visorMat.emissive.setHex(0xff2240);
      }
      e.group.position.set(e.x, 0, e.z);
      continue;
    }

    e.bodyGroup.rotation.z = 0;
    e.bodyGroup.position.y = Math.sin(e.phase) * 0.05;

    // Attack Telegraph & Strike
    if (e.state === 'windup') {
      e.stateTimer -= dt;
      const targetYaw = Math.atan2(dxP, dzP);
      e.yaw = targetYaw;
      e.visorMat.emissive.setHex(0xffc045);
      // Raise arms visibly to telegraph incoming strike!
      e.leftArm.rotation.x = THREE.MathUtils.damp(e.leftArm.rotation.x, -2.1, 12, dt);
      e.rightArm.rotation.x = THREE.MathUtils.damp(e.rightArm.rotation.x, -2.1, 12, dt);
      if (e.stateTimer <= 0) {
        if (distP < 2.45) {
          damagePlayer(e.damage);
        }
        e.leftArm.rotation.x = 0.65;
        e.rightArm.rotation.x = 0.65;
        e.visorMat.emissive.setHex(0xff2240);
        e.state = 'recover';
        e.stateTimer = 0.72;
      }
      e.group.position.set(e.x, 0, e.z);
      e.group.rotation.y = e.yaw;
      continue;
    }

    if (e.state === 'recover') {
      e.stateTimer -= dt;
      e.leftArm.rotation.x = THREE.MathUtils.damp(e.leftArm.rotation.x, 0, 8, dt);
      e.rightArm.rotation.x = THREE.MathUtils.damp(e.rightArm.rotation.x, 0, 8, dt);
      if (e.stateTimer <= 0) e.state = 'pursue';
      e.group.position.set(e.x, 0, e.z);
      continue;
    }

    // State transitions
    if (e.state === 'patrol' && (seesPlayer || distP < 5.0)) {
      e.state = 'pursue';
      sfx.droidAlert();
    } else if (e.state === 'pursue' && !seesPlayer && distP > 21) {
      e.state = 'patrol';
    }

    // Decide movement target
    let targetX = e.x;
    let targetZ = e.z;
    let moveSpeed = e.speed;

    if (e.state === 'pursue') {
      if (distP <= 1.95 && seesPlayer) {
        e.state = 'windup';
        e.stateTimer = e.type === 'enforcer' ? 0.56 : 0.44;
        sfx.droidTelegraph();
        continue;
      }
      if (seesPlayer) {
        targetX = player.x;
        targetZ = player.z;
      } else {
        e.pathTimer -= dt;
        if (e.pathTimer <= 0 || !e.path.length) {
          e.pathTimer = 0.55;
          e.path = computeGridPath(
            Math.floor(e.x / TILE), Math.floor(e.z / TILE),
            Math.floor(player.x / TILE), Math.floor(player.z / TILE)
          );
        }
        if (e.path.length) {
          const wp = e.path[0];
          if (Math.hypot(wp.x - e.x, wp.z - e.z) < 0.55) e.path.shift();
          if (e.path.length) {
            targetX = e.path[0].x;
            targetZ = e.path[0].z;
          }
        }
      }
    } else {
      // Patrol along waypoints
      moveSpeed = e.speed * 0.55;
      const wp = e.patrol[e.patrolIdx];
      if (Math.hypot(wp.x - e.x, wp.z - e.z) < 0.45) {
        e.patrolIdx = (e.patrolIdx + 1) % e.patrol.length;
      }
      targetX = e.patrol[e.patrolIdx].x;
      targetZ = e.patrol[e.patrolIdx].z;
    }

    const mdx = targetX - e.x;
    const mdz = targetZ - e.z;
    const md = Math.hypot(mdx, mdz);
    if (md > 0.1) {
      const step = Math.min(moveSpeed * dt, md);
      const nx = e.x + (mdx / md) * step;
      const nz = e.z + (mdz / md) * step;
      if (!collides(nx, e.z, 0.46)) e.x = nx;
      if (!collides(e.x, nz, 0.46)) e.z = nz;

      const desiredYaw = Math.atan2(mdx, mdz);
      let diff = desiredYaw - e.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      e.yaw += diff * Math.min(1, dt * 8);
    }

    // Subtle enemy separation so droids never stack inside each other
    for (const other of enemies) {
      if (other === e || !other.alive) continue;
      const sdx = e.x - other.x;
      const sdz = e.z - other.z;
      const sd = Math.hypot(sdx, sdz);
      if (sd > 0.01 && sd < 1.15) {
        const push = (1.15 - sd) * dt * 2.2;
        const px = e.x + (sdx / sd) * push;
        const pz = e.z + (sdz / sd) * push;
        if (!collides(px, e.z, 0.46)) e.x = px;
        if (!collides(e.x, pz, 0.46)) e.z = pz;
      }
    }

    // Arm swing while walking
    const armSwing = Math.sin(e.phase * 1.4) * 0.25;
    e.leftArm.rotation.x = THREE.MathUtils.damp(e.leftArm.rotation.x, armSwing, 10, dt);
    e.rightArm.rotation.x = THREE.MathUtils.damp(e.rightArm.rotation.x, -armSwing, 10, dt);

    e.group.position.set(e.x, 0, e.z);
    e.group.rotation.y = e.yaw;
  }

  // Update crosshair target readout
  const tag = $('targetTag');
  if (aimedEnemy) {
    const status = aimedEnemy.stun > 0 ? ' [STUNNED]' : (aimedEnemy.state === 'windup' ? ' [STRIKE!]' : '');
    tag.textContent = `${aimedEnemy.name} · HP ${aimedEnemy.hp}/${aimedEnemy.maxHp}${status}`;
    tag.classList.add('show');
  } else {
    tag.classList.remove('show');
  }
}

function updatePickupsAndInteract(dt) {
  for (const p of pickups) {
    if (!p.active) continue;
    p.group.rotation.y += dt * 1.4;
    p.group.position.y = 0.92 + Math.sin(elapsed * 2.5 + p.x) * 0.11;
    if (Math.hypot(player.x - p.x, player.z - p.z) < 1.15) {
      p.active = false;
      p.group.visible = false;
      p.pad.visible = false;

      if (p.kind === 'core') {
        player.energy = Math.min(100, player.energy + 35);
        player.health = Math.min(100, player.health + 15);
        player.score += 200;
        sfx.pickup(true);
        spawnBurst(p.x, 1.0, p.z, 'amber', 10, 3.2);
        toast('POWER CORE // +35 ENERGY · +15% INTEGRITY');
      } else {
        player.parts++;
        player.energy = Math.min(100, player.energy + 8);
        player.score += 150;
        sfx.pickup(false);
        spawnBurst(p.x, 1.0, p.z, 'cyan', 10, 3.2);

        if (player.parts >= partsTotal && !gateOpen) {
          gateOpen = true;
          gateBarrierMat.color.setHex(0x4effb8);
          gateBarrierMat.emissive.setHex(0x2ce89d);
          for (const m of gateBarMats) m.color.setHex(0x4effb8);
          sfx.gateUnlock();
          toast('ALL PARTS RECOVERED // NORTH UPLINK GATE UNLOCKED');
        } else {
          toast(`DROID PART ACQUIRED (${player.parts}/${partsTotal})`);
        }
      }
      updateHud();
    }
  }

  // Animate Containment Gate lifting upward once unlocked
  if (gateOpen && gateSlide < 3.15) {
    gateSlide = Math.min(3.15, gateSlide + dt * 2.2);
    gateDoor.position.y = gateSlide;
  }

  // Proximity check for Interactive Terminals & Uplink Console
  currentInteract = null;
  let bestD = 2.65;

  for (const t of terminals) {
    const d = Math.hypot(player.x - t.wx, player.z - t.wz);
    if (d < bestD) {
      bestD = d;
      currentInteract = { type: 'terminal', obj: t, label: `${t.title}${t.read ? ' (RE-READ)' : ''}` };
    }
  }

  if (gateOpen) {
    const du = Math.hypot(player.x - uplinkPos.x, player.z - uplinkPos.z);
    if (du < 2.6) {
      currentInteract = { type: 'uplink', obj: null, label: 'ENGAGE SECTOR 01 UPLINK' };
    }
  }

  const promptEl = $('interactPrompt');
  const btnEl = $('interactBtn');
  if (currentInteract) {
    promptEl.textContent = `[F] OR TAP ACCESS — ${currentInteract.label}`;
    promptEl.classList.add('show');
    btnEl.textContent = currentInteract.type === 'uplink' ? 'ACTIVATE UPLINK' : 'ACCESS TERMINAL';
    btnEl.classList.add('show');
  } else {
    promptEl.classList.remove('show');
    btnEl.classList.remove('show');
  }
}

function updateFx(dt) {
  // Landmarks animation
  landmarks.holoRingA.rotation.x += dt * 0.7;
  landmarks.holoRingA.rotation.y += dt * 0.55;
  landmarks.holoRingB.rotation.x -= dt * 0.9;
  landmarks.holoRingB.rotation.z += dt * 0.6;
  uplinkRing.rotation.y += dt * 1.1;
  uplinkRing.rotation.x = Math.sin(elapsed * 1.4) * 0.35;

  // Transient light fade
  if (fxLightTimer > 0) {
    fxLightTimer = Math.max(0, fxLightTimer - dt);
    fxLight.intensity = fxLightTimer * 18;
  } else {
    fxLight.intensity = 0;
  }

  // EMP shockwave expansion
  if (empAnim > 0) {
    empAnim = Math.max(0, empAnim - dt * 2.1);
    const progress = 1 - empAnim;
    const rad = 0.6 + progress * EMP_RADIUS;
    empGroup.scale.set(rad, rad * 0.45, rad);
    empDomeMat.opacity = empAnim * 0.32;
    empRingMat.opacity = empAnim * 0.85;
    if (empAnim <= 0) empGroup.visible = false;
  }

  // 3D particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      scene.remove(p.mesh);
      particles.splice(i, 1);
      continue;
    }
    p.vy -= 11.5 * dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y = Math.max(0.05, p.mesh.position.y + p.vy * dt);
    p.mesh.position.z += p.vz * dt;
    p.mesh.rotation.x += dt * 8;
    p.mesh.rotation.y += dt * 6;
    const s = Math.max(0.15, p.life / p.maxLife);
    p.mesh.scale.setScalar(s);
  }
}

/* ============================================================================
 * 13. COMPACT HIGH-DPI TACTICAL MINIMAP
 * ========================================================================== */
function drawMap() {
  const c = $('map');
  const ctx = c.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = Math.max(1, Math.round(c.clientWidth * dpr));
  const ch = Math.max(1, Math.round(c.clientHeight * dpr));
  if (c.width !== cw || c.height !== ch) {
    c.width = cw;
    c.height = ch;
  }

  ctx.fillStyle = '#07141f';
  ctx.fillRect(0, 0, cw, ch);

  const sx = cw / GRID_W;
  const sy = ch / GRID_H;

  // Draw walkable deck tinted lightly by wing & crisp wall borders
  for (let gz = 0; gz < GRID_H; gz++) {
    for (let gx = 0; gx < GRID_W; gx++) {
      const chCell = GRID[gz][gx];
      if (chCell === '#') {
        ctx.fillStyle = '#253f4f';
      } else if (chCell === 'G') {
        ctx.fillStyle = gateOpen ? '#277a5f' : '#943542';
      } else {
        ctx.fillStyle = '#0f2331';
      }
      ctx.fillRect(gx * sx, gz * sy, sx + 0.6, sy + 0.6);
    }
  }

  // Uplink beacon
  ctx.fillStyle = gateOpen ? '#4effb8' : '#7b9da8';
  ctx.fillRect(9 * sx + sx * 0.15, 1 * sy + sy * 0.15, sx * 0.7, sy * 0.7);

  // Interactive Terminals (small teal squares; brighter if unread)
  for (const t of terminals) {
    ctx.fillStyle = t.read ? '#466a78' : '#4effb8';
    ctx.fillRect(t.gx * sx + sx * 0.28, t.gz * sy + sy * 0.28, sx * 0.44, sy * 0.44);
  }

  // Pickups (cyan diamonds for parts, amber dots for power cores)
  for (const p of pickups) {
    if (!p.active) continue;
    const mx = (p.x / TILE) * sx;
    const my = (p.z / TILE) * sy;
    ctx.fillStyle = p.kind === 'core' ? '#ffbd66' : '#5eeeff';
    ctx.beginPath();
    ctx.arc(mx, my, p.kind === 'core' ? 3.2 * dpr : 2.6 * dpr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Corrupted Droids
  for (const e of enemies) {
    if (!e.alive) continue;
    const mx = (e.x / TILE) * sx;
    const my = (e.z / TILE) * sy;
    ctx.fillStyle = e.stun > 0 ? '#5aeaff' : (e.type === 'enforcer' ? '#ff9d42' : '#ff4058');
    ctx.beginPath();
    ctx.arc(mx, my, (e.type === 'enforcer' ? 3.8 : 3.1) * dpr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player FOV cone & directional arrow
  const px = (player.x / TILE) * sx;
  const py = (player.z / TILE) * sy;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-player.yaw);
  ctx.fillStyle = 'rgba(108, 232, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 14 * dpr, -Math.PI * 0.72, -Math.PI * 0.28);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -5.5 * dpr);
  ctx.lineTo(3.8 * dpr, 4.2 * dpr);
  ctx.lineTo(0, 2.2 * dpr);
  ctx.lineTo(-3.8 * dpr, 4.2 * dpr);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ============================================================================
 * 14. MAIN ANIMATION LOOP
 * ========================================================================== */
const clock = new THREE.Clock();

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.045);
  elapsed += dt;

  if (mode === 'playing') {
    runTime += dt;
    damageCooldown = Math.max(0, damageCooldown - dt);
    updatePlayer(dt);
    updateWeapon(dt);
    updateEnemies(dt);
    updatePickupsAndInteract(dt);
    updateFx(dt);
    // Keep zone name & energy live
    updateHud();
    drawMap();
  } else {
    // Cinematic slow orbit inside the Central Spine Hub during title/end screens
    if (mode === 'title') {
      const hub = cellCenter(9, 8);
      const ang = elapsed * 0.18;
      camera.position.set(hub.x + Math.cos(ang) * 4.2, 2.05, hub.z + Math.sin(ang) * 3.1);
      camera.lookAt(hub.x, 1.75, hub.z);
    }
    for (const p of pickups) if (p.active) p.group.rotation.y += dt * 0.8;
    updateFx(dt);
    drawMap();
  }

  renderer.render(scene, camera);
}

/* ============================================================================
 * 15. INPUT HANDLING (iPad Multi-Touch Analog Stick + Look + Desktop KB/Mouse)
 * ========================================================================== */
// Left Virtual Analog Joystick
const joyZone = $('joystickZone');
const joyKnob = $('joystickKnob');
const JOY_MAX = 38;

function updateJoystick(clientX, clientY) {
  const rect = $('joystickBase').getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > JOY_MAX) {
    dx = (dx / dist) * JOY_MAX;
    dy = (dy / dist) * JOY_MAX;
  }
  joy.x = dx / JOY_MAX;
  joy.y = dy / JOY_MAX;
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
}

joyZone.addEventListener('pointerdown', e => {
  e.preventDefault();
  sfx.unlock();
  joy.active = true;
  joy.id = e.pointerId;
  joyZone.setPointerCapture(e.pointerId);
  updateJoystick(e.clientX, e.clientY);
});

joyZone.addEventListener('pointermove', e => {
  if (!joy.active || e.pointerId !== joy.id) return;
  e.preventDefault();
  updateJoystick(e.clientX, e.clientY);
});

function releaseJoystick(e) {
  if (!joy.active || e.pointerId !== joy.id) return;
  joy.active = false;
  joy.id = null;
  joy.x = 0;
  joy.y = 0;
  joyKnob.style.transform = 'translate(0px, 0px)';
}
joyZone.addEventListener('pointerup', releaseJoystick);
joyZone.addEventListener('pointercancel', releaseJoystick);

// Viewport Touch / Mouse Drag-to-Look (Multi-touch safe!)
let lookDrag = null;
renderer.domElement.addEventListener('pointerdown', e => {
  if (mode !== 'playing') return;
  sfx.unlock();
  if (lookDrag !== null) return;
  lookDrag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  renderer.domElement.setPointerCapture(e.pointerId);
});

renderer.domElement.addEventListener('pointermove', e => {
  if (!lookDrag || e.pointerId !== lookDrag.id || mode !== 'playing') return;
  const dx = e.clientX - lookDrag.x;
  const dy = e.clientY - lookDrag.y;
  player.yaw -= dx * 0.0044;
  player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.0032, -0.52, 0.52);
  lastLookVelX = THREE.MathUtils.clamp(dx * 0.08, -1.5, 1.5);
  lookDrag.x = e.clientX;
  lookDrag.y = e.clientY;
});

function releaseLook(e) {
  if (lookDrag && e.pointerId === lookDrag.id) lookDrag = null;
}
renderer.domElement.addEventListener('pointerup', releaseLook);
renderer.domElement.addEventListener('pointercancel', releaseLook);

// Action buttons
$('attack').addEventListener('pointerdown', e => { e.preventDefault(); triggerStrike(); });
$('emp').addEventListener('pointerdown', e => { e.preventDefault(); triggerEmp(); });
$('interactBtn').addEventListener('pointerdown', e => { e.preventDefault(); triggerInteract(); });

$('muteBtn').addEventListener('click', () => {
  sfx.unlock();
  sfx.setMuted(!sfx.muted);
  $('muteBtn').textContent = sfx.muted ? '🔇' : '🔊';
});

$('helpBtn').addEventListener('click', () => {
  if (mode === 'playing' || mode === 'title') showManual(mode);
});

// Desktop Keyboard Controls
const keyMap = {
  KeyW: 'forward', ArrowUp: 'forward',
  KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left',
  KeyD: 'right',
  ArrowLeft: 'turnL', KeyQ: 'turnL',
  ArrowRight: 'turnR'
};

window.addEventListener('keydown', e => {
  if (keyMap[e.code]) {
    keys[keyMap[e.code]] = true;
    e.preventDefault();
  }
  if (e.code === 'Space') {
    e.preventDefault();
    triggerStrike();
  }
  if (e.code === 'KeyE') {
    e.preventDefault();
    triggerEmp();
  }
  if (e.code === 'KeyF') {
    e.preventDefault();
    triggerInteract();
  }
  if (e.code === 'KeyM') {
    sfx.unlock();
    sfx.setMuted(!sfx.muted);
    $('muteBtn').textContent = sfx.muted ? '🔇' : '🔊';
  }
  if (e.code === 'Escape' && mode === 'paused') {
    const btn = $('btnCloseTerm') || $('btnResume');
    if (btn) btn.click();
  }
});

window.addEventListener('keyup', e => {
  if (keyMap[e.code]) keys[keyMap[e.code]] = false;
});

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.setSize(innerWidth, innerHeight);
});

// Initialize starting player position for minimap & launch title briefing
const initialSpawn = cellCenter(9, 14);
player.x = initialSpawn.x;
player.z = initialSpawn.z;
showTitle();
updateHud();
drawMap();
loop();
