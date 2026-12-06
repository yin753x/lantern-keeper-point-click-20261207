// main.js — the game itself: state, the loop, the dialogue box, walking,
// and what a click does. Bootstraps from index.html, paints at 60fps,
// and stages ?shot= scenes for the screenshots.
//
// ?seed=N is accepted and ignored (the game is deterministic); ?shot=
// cover|cliff|lamp|end stages that scene, paints it, and sets
// window.__shotReady for a screenshot.

import { SCENES, drawPlayer, paintTitle, paintVictory } from './scenes.js';
import { SPEAKER_COLORS } from './dialogue.js';
import { actOn, makeTasks, nextTaskLabel } from './puzzles.js';
import { ITEMS, drawInventoryStrip, itemAt } from './inventory.js';
import { cursorFor, handleKey, hotspotAt, hoverLabel, toGameCoords } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);

// --- state -----------------------------------------------------------------

const state = {
  mode: 'title', // title | play | won
  sceneId: 'cottage',
  flags: {
    talkedToMaren: false,
    keyFound: false,
    hasKey: false,
    hasOil: false,
    hasMatches: false,
    doorOiled: false,
    lampOiled: false,
    lampLit: false,
  },
  inventory: [],
  selectedItem: null,
  hoverItem: null,
  tasks: makeTasks(),
  tasksDone: 0,
  dialogue: [],
  wren: { x: 420, dir: 1, walking: false, phase: 0, targetX: null, pending: null },
  hover: null,
  pointer: { x: -1, y: -1 },
  clicks: 0,
  startedAt: null,
  elapsed: 0,
  shotMode: false,
  showHotspotLabels: false,
  marenClicks: 0,
  get scene() { return SCENES[this.sceneId]; },
  itemName(id) { return ITEMS[id] ? ITEMS[id].name : id; },
  nextTaskLabel() { return nextTaskLabel(this); },
  goScene(id) {
    this.sceneId = id;
    const s = SCENES[id];
    this.wren.x = id === 'cottage' ? 1150 : id === 'cliff' ? 120 : 480;
    this.wren.dir = id === 'cottage' ? -1 : 1;
    this.wren.targetX = null;
    this.wren.walking = false;
    this.wren.pending = null;
    this.hover = null;
  },
  advanceDialogue() {
    this.dialogue.shift();
  },
  victory() {
    this.mode = 'won';
    this.elapsed = this.startedAt ? (Date.now() - this.startedAt) / 1000 : 0;
  },
};

// --- walking ----------------------------------------------------------------
// Wren walks at once when clicked: the answer to a click is movement, not a
// wait. The pending action fires the moment she arrives.

const WALK_SPEED = 300; // px per second

function walkTo(x, pending) {
  const w = state.wren;
  const s = state.scene;
  w.targetX = Math.max(s.walkMin, Math.min(s.walkMax, x));
  w.pending = pending || null;
  w.walking = true;
  w.dir = w.targetX >= w.x ? 1 : -1;
}

function stepWalk(dt) {
  const w = state.wren;
  if (!w.walking || w.targetX === null) return;
  const dx = w.targetX - w.x;
  const step = WALK_SPEED * dt;
  w.phase += dt * 2.2;
  if (Math.abs(dx) <= step) {
    w.x = w.targetX;
    w.walking = false;
    w.targetX = null;
    const pending = w.pending;
    w.pending = null;
    if (pending) pending();
  } else {
    w.x += Math.sign(dx) * step;
    w.dir = dx > 0 ? 1 : -1;
  }
}

// --- clicking ---------------------------------------------------------------

function onClick(clientX, clientY) {
  const p = toGameCoords(canvas, clientX, clientY);
  state.clicks++;
  if (state.mode === 'title') {
    state.mode = 'play';
    state.startedAt = Date.now();
    state.dialogue = [
      { who: 'Narrator', text: 'Dusk on the cliff. The lighthouse lamp is dark, the fog is rolling in, and three ships are out past the rocks.' },
      { who: 'Maren', text: 'Wren! There you are. Come here, child — we have a light to save.' },
    ];
    announce('The game begins. Maren is calling you.');
    return;
  }
  if (state.mode === 'won') {
    restart();
    return;
  }
  // dialogue open: a click advances it (and never walks through it)
  if (state.dialogue.length > 0) {
    state.advanceDialogue();
    return;
  }
  // inventory strip: pick an item up, or put it back down
  if (p.y >= 600) {
    const item = itemAt(state, p.x, p.y);
    if (item) {
      state.selectedItem = state.selectedItem === item ? null : item;
      announce(state.selectedItem ? `${ITEMS[item].name} selected. Click something to use it on.` : `${ITEMS[item].name} put away.`);
    }
    return;
  }
  const spot = hotspotAt(state, p.x, p.y);
  if (spot) {
    const used = state.selectedItem;
    state.selectedItem = null;
    walkTo(spot.standX, () => actOn(state, spot.id, used));
    announce(`${spot.label}. Wren walks over.`);
    return;
  }
  // open floor: just walk there
  walkTo(p.x, null);
}

function restart() {
  const fresh = {
    mode: 'play',
    sceneId: 'cottage',
    flags: {
      talkedToMaren: false, keyFound: false, hasKey: false, hasOil: false,
      hasMatches: false, doorOiled: false, lampOiled: false, lampLit: false,
    },
    inventory: [],
    selectedItem: null,
    hoverItem: null,
    tasks: makeTasks(),
    tasksDone: 0,
    dialogue: [],
    marenClicks: 0,
  };
  Object.assign(state, fresh);
  state.wren = { x: 420, dir: 1, walking: false, phase: 0, targetX: null, pending: null };
  state.startedAt = Date.now();
  state.elapsed = 0;
  state.clicks = 0;
  state.dialogue = [
    { who: 'Narrator', text: 'Dusk on the cliff, again. The lamp is dark, the fog is rolling in — and this time, you know the way.' },
  ];
  announce('A new night. The lamp is dark again.');
}

function announce(text) {
  statusEl.textContent = text;
}

// --- painting ---------------------------------------------------------------

function drawDialogueBox() {
  if (state.dialogue.length === 0) return;
  const line = state.dialogue[0];
  const boxX = 90;
  const boxY = 480;
  const boxW = 1100;
  const boxH = 118;
  ctx.save();
  ctx.fillStyle = 'rgba(10,16,28,0.92)';
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = SPEAKER_COLORS[line.who] || '#cfd6de';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(line.who, boxX + 24, boxY + 30);
  ctx.fillStyle = '#f4ead0';
  ctx.font = '19px Georgia, serif';
  wrapText(line.text, boxX + 24, boxY + 58, boxW - 48, 26);
  // "more" hint when the conversation continues
  if (state.dialogue.length > 1) {
    ctx.fillStyle = '#e8a13c';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', boxX + boxW - 18, boxY + boxH - 12);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

function wrapText(text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy);
      line = word;
      yy += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, yy);
}

function drawHotspots(t) {
  const spots = state.scene.hotspots;
  const showLabels = state.showHotspotLabels || state.hover;
  for (const s of spots) {
    const cx = s.x + s.w / 2;
    const cy = s.y + s.h / 2;
    const pulse = 0.45 + Math.sin(t / 350 + s.x) * 0.2;
    // a soft gold shimmer at the hotspot's centre
    ctx.save();
    ctx.globalAlpha = state.hover === s ? 0.9 : pulse;
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(cx, cy, state.hover === s ? 7 : 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = (state.hover === s ? 0.35 : 0.15);
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // its label: on hover, or always in a staged shot
    if (showLabels && (state.showHotspotLabels || state.hover === s)) {
      ctx.save();
      ctx.font = 'bold 14px Georgia, serif';
      const w = ctx.measureText(s.label).width + 18;
      let lx = Math.max(8, Math.min(1272 - w, cx - w / 2));
      let ly = Math.max(8, s.y - 30);
      ctx.fillStyle = 'rgba(10,16,28,0.9)';
      ctx.strokeStyle = '#c9a86a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(lx, ly, w, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f4ead0';
      ctx.textAlign = 'center';
      ctx.fillText(s.label, lx + w / 2, ly + 17);
      ctx.restore();
    }
  }
}

function drawHoverHint() {
  if (state.mode !== 'play' || state.dialogue.length > 0) return;
  const label = hoverLabel(state, state.pointer.x, state.pointer.y);
  if (!label) return;
  ctx.save();
  ctx.font = 'italic 15px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const x = Math.max(8, Math.min(1272 - w, state.pointer.x + 14));
  const y = Math.max(8, state.pointer.y - 34);
  ctx.fillStyle = 'rgba(10,16,28,0.9)';
  ctx.strokeStyle = '#5a6b85';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 26, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#dbe4f0';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 10, y + 18);
  ctx.restore();
}

function drawSceneName() {
  ctx.save();
  ctx.fillStyle = 'rgba(10,16,28,0.55)';
  ctx.beginPath();
  ctx.roundRect(16, 12, 250, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.scene.name, 28, 33);
  ctx.restore();
}

function frame(t, dt) {
  ctx.clearRect(0, 0, 1280, 720);
  if (state.mode === 'title') {
    paintTitle(ctx, t);
    return;
  }
  if (state.mode === 'won') {
    paintVictory(ctx, state, t);
    drawDialogueBox();
    return;
  }
  // play
  state.scene.paint(ctx, state, t);
  drawHotspots(t);
  drawPlayer(ctx, state, t);
  drawSceneName();
  drawInventoryStrip(ctx, state);
  drawDialogueBox();
  drawHoverHint();
}

// --- the loop ---------------------------------------------------------------

let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.mode === 'play') stepWalk(dt);
  frame(now, dt);
  requestAnimationFrame(loop);
}

// --- events -----------------------------------------------------------------

canvas.addEventListener('pointermove', (e) => {
  const p = toGameCoords(canvas, e.clientX, e.clientY);
  state.pointer = p;
  state.hover = state.mode === 'play' && p.y < 600 ? hotspotAt(state, p.x, p.y) : null;
  state.hoverItem = state.mode === 'play' && p.y >= 600 ? itemAt(state, p.x, p.y) : null;
  canvas.style.cursor = cursorFor(state, p.x, p.y);
});

canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  onClick(e.clientX, e.clientY);
});

window.addEventListener('keydown', (e) => {
  if (handleKey(state, e.key)) e.preventDefault();
});

// --- boot -------------------------------------------------------------------

// A handle for automated play-testing: the live state, read-only from the
// page's own console. The game never reads it back.
window.__gameState = state;

const shot = params.get('shot');
if (shot) {
  state.startedAt = Date.now();
  if (stageShot(state, shot)) {
    frame(performance.now(), 0);
    frame(performance.now() + 16, 0.016);
    window.__shotReady = true;
  }
} else {
  requestAnimationFrame(loop);
}
