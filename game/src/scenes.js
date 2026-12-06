// scenes.js — the three places Wren walks through, painted in code.
// Each scene knows its floor line (where feet stand), its hotspots (what
// answers a click), and how to paint itself: cottage, cliff, lamp room.

import { drawBeam, drawFire, drawFog, drawLamp, drawMaren, drawWren, glow, nightWindow, plankWall, stoneFloor, wash } from './art.js';

// A hotspot: a rectangle in scene space, a label, where Wren stands to use
// it, and the id puzzles.js acts on. `always` hotspots stay clickable even
// while a dialogue is open; the rest wait for the conversation to end.
function spot(id, x, y, w, h, label, standX) {
  return { id, x, y, w, h, label, standX };
}

export const SCENES = {
  cottage: {
    name: 'The Keeper’s Cottage',
    floorY: 470,
    walkMin: 90,
    walkMax: 1190,
    paint(ctx, state, t) {
      // dusk light through the window, warm fire on the right of the room
      wash(ctx, 0, 0, 1280, 600, '#2a2118', '#171310');
      plankWall(ctx, 0, 0, 1280, 560, '#3a2c1e', 'rgba(0,0,0,0.35)');
      // window, left, looking out at the foggy sea
      nightWindow(ctx, 90, 70, 210, 180, false);
      // portrait of Grandfather Anselm above the hearth
      ctx.fillStyle = '#c9a86a';
      ctx.fillRect(548, 66, 96, 118);
      ctx.fillStyle = '#22344e';
      ctx.fillRect(556, 74, 80, 102);
      ctx.fillStyle = '#e8c98a';
      ctx.beginPath();
      ctx.arc(596, 108, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2e4a6b';
      ctx.fillRect(572, 126, 48, 50);
      ctx.fillStyle = '#c8c4c0';
      ctx.beginPath();
      ctx.arc(596, 96, 17, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9b48a';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Anselm, Keeper', 596, 202);
      ctx.textAlign = 'left';
      // the hearth, right of centre, fire dancing
      ctx.fillStyle = '#55595f';
      ctx.fillRect(700, 300, 200, 260);
      ctx.fillStyle = '#2c2f33';
      ctx.fillRect(716, 316, 168, 150);
      drawFire(ctx, 736, 452, 128, 110, t);
      glow(ctx, 800, 400, 260, '#ff9d2e', 0.28);
      // mantel shelf with the clock and the matches
      ctx.fillStyle = '#5a3d24';
      ctx.fillRect(700, 292, 200, 14);
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath();
      ctx.arc(740, 276, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#2a2118';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(740, 276);
      ctx.lineTo(740, 266);
      ctx.moveTo(740, 276);
      ctx.lineTo(748, 280);
      ctx.stroke();
      // matchbox on the mantel, right end
      ctx.fillStyle = '#8a3b2e';
      ctx.fillRect(846, 272, 34, 18);
      ctx.fillStyle = '#c9a86a';
      ctx.fillRect(846, 272, 34, 7);
      // the rug, blue as deep water, with something lumpy under it
      ctx.fillStyle = '#2e4a6b';
      ctx.beginPath();
      ctx.ellipse(420, 500, 150, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7a9cc4';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(420, 500, 132, 26, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (!state.flags.keyFound) {
        // the lump: the key's hiding place, visible if you look
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(452, 488, 22, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // the sea chest, right, iron-bound
      ctx.fillStyle = '#4a3220';
      ctx.fillRect(1020, 452, 150, 108);
      ctx.fillStyle = '#5a3d24';
      ctx.beginPath();
      ctx.ellipse(1095, 452, 75, 26, 0, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#2a2118';
      ctx.lineWidth = 4;
      ctx.strokeRect(1020, 452, 150, 108);
      ctx.beginPath();
      ctx.moveTo(1095, 426);
      ctx.lineTo(1095, 560);
      ctx.stroke();
      ctx.fillStyle = '#c9a86a';
      ctx.fillRect(1083, 470, 24, 18);
      // the door out to the cliff, far right
      ctx.fillStyle = '#3d2c1c';
      ctx.fillRect(1200, 300, 80, 260);
      ctx.strokeStyle = '#241a10';
      ctx.lineWidth = 3;
      ctx.strokeRect(1200, 300, 80, 260);
      ctx.fillStyle = '#c9a86a';
      ctx.beginPath();
      ctx.arc(1214, 430, 5, 0, Math.PI * 2);
      ctx.fill();
      // Maren, seated by the fire in her chair
      drawMaren(ctx, 640, 470, state.dialogue.length > 0);
      // floor boards in front
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, 458, 1280, 12);
      stoneFloor(ctx, 0, 470, 1280, 130, '#241c14', 'rgba(0,0,0,0.3)');
    },
    hotspots: [
      spot('maren', 596, 440, 90, 120, 'Talk to Maren', 700),
      spot('fireplace', 716, 300, 168, 170, 'The fireplace', 800),
      spot('portrait', 548, 60, 96, 130, 'Grandfather’s portrait', 596),
      spot('window', 90, 70, 210, 180, 'Look out the window', 200),
      spot('rug', 300, 460, 240, 70, 'Lift the rug', 420),
      spot('chest', 1020, 420, 150, 140, 'The sea chest', 1095),
      spot('mantel', 700, 250, 200, 56, 'The mantel', 800),
      spot('door', 1200, 300, 80, 260, 'Out to the cliff', 1180),
    ],
  },

  cliff: {
    name: 'The Cliff Path',
    floorY: 470,
    walkMin: 90,
    walkMax: 1190,
    paint(ctx, state, t) {
      // night sky, fog rolling in off the sea
      wash(ctx, 0, 0, 1280, 600, '#16233c', '#0a1428');
      ctx.fillStyle = '#f4ead0';
      ctx.beginPath();
      ctx.arc(180, 90, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(244,234,208,0.2)';
      ctx.beginPath();
      ctx.arc(180, 90, 34, 0, Math.PI * 2);
      ctx.fill();
      // the sea, black glass under the fog
      ctx.fillStyle = '#0e1c30';
      ctx.fillRect(0, 380, 1280, 180);
      ctx.strokeStyle = 'rgba(180,205,235,0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const wy = 400 + i * 30;
        ctx.beginPath();
        ctx.moveTo(0, wy);
        ctx.quadraticCurveTo(320, wy - 6, 640, wy + 2);
        ctx.quadraticCurveTo(960, wy + 8, 1280, wy - 2);
        ctx.stroke();
      }
      // the lighthouse: white stone, the clear focal point, dark lamp room
      ctx.fillStyle = '#d8d2c4';
      ctx.beginPath();
      ctx.moveTo(880, 560);
      ctx.lineTo(920, 120);
      ctx.lineTo(1060, 120);
      ctx.lineTo(1100, 560);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath();
      ctx.moveTo(940, 560);
      ctx.lineTo(968, 120);
      ctx.lineTo(1060, 120);
      ctx.lineTo(1100, 560);
      ctx.closePath();
      ctx.fill();
      // red bands on the tower
      ctx.fillStyle = '#a33b2e';
      ctx.fillRect(905, 300, 170, 34);
      ctx.fillRect(915, 200, 150, 26);
      // the lamp room, dark until the end
      ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#1c2733';
      ctx.fillRect(912, 66, 156, 58);
      ctx.strokeStyle = '#2a2118';
      ctx.lineWidth = 5;
      ctx.strokeRect(912, 66, 156, 58);
      ctx.fillStyle = '#2a2118';
      ctx.beginPath();
      ctx.moveTo(900, 66);
      ctx.lineTo(990, 30);
      ctx.lineTo(1080, 66);
      ctx.closePath();
      ctx.fill();
      if (state.flags.lampLit) {
        glow(ctx, 990, 95, 220, '#ffd76a', 0.55);
        drawBeam(ctx, 990, 95, -0.18 + Math.sin(t / 2400) * 0.22, 700, 0.5);
      }
      // the tower door, iron-bound, rusted hinges
      ctx.fillStyle = '#3d2c1c';
      ctx.fillRect(950, 440, 80, 120);
      ctx.strokeStyle = '#241a10';
      ctx.lineWidth = 3;
      ctx.strokeRect(950, 440, 80, 120);
      ctx.fillStyle = state.flags.doorOiled ? '#c9a86a' : '#8a6a3e';
      ctx.fillRect(946, 470, 14, 8);
      ctx.fillRect(946, 520, 14, 8);
      // the cliff path: pale gravel winding from the cottage to the tower
      ctx.fillStyle = '#3a3630';
      ctx.beginPath();
      ctx.moveTo(0, 470);
      ctx.lineTo(1280, 470);
      ctx.lineTo(1280, 600);
      ctx.lineTo(0, 600);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a463e';
      ctx.beginPath();
      ctx.ellipse(420, 500, 320, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(820, 502, 260, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      // the winch for the oil barrels
      ctx.strokeStyle = '#5a4630';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(300, 520);
      ctx.lineTo(300, 390);
      ctx.lineTo(360, 390);
      ctx.stroke();
      ctx.fillStyle = '#6b543a';
      ctx.beginPath();
      ctx.arc(330, 430, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3d2c1c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(330, 430, 22, 0, Math.PI * 2);
      ctx.stroke();
      // a gull sheltering on a post
      ctx.fillStyle = '#5a4630';
      ctx.fillRect(140, 440, 10, 80);
      ctx.fillStyle = '#e8e4da';
      ctx.beginPath();
      ctx.ellipse(145, 432, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8a13c';
      ctx.beginPath();
      ctx.moveTo(157, 430);
      ctx.lineTo(166, 433);
      ctx.lineTo(157, 436);
      ctx.closePath();
      ctx.fill();
      // fog drifting in, low over the sea
      drawFog(ctx, (t / 40) % 1280 - 200, 470, 1280, 90, 0.35);
      drawFog(ctx, 1280 - ((t / 55) % 1280), 500, 1280, 70, 0.3);
    },
    hotspots: [
      spot('towerDoor', 940, 430, 100, 130, 'The tower door', 990),
      spot('tower', 880, 120, 220, 320, 'The lighthouse', 990),
      spot('crank', 290, 380, 90, 140, 'The winch', 330),
      spot('gull', 120, 410, 60, 110, 'A sheltering gull', 160),
      spot('sea', 0, 420, 700, 140, 'The foggy sea', 300),
      spot('pathBack', 0, 460, 90, 100, 'Back to the cottage', 60),
    ],
  },

  lamp: {
    name: 'The Lamp Room',
    floorY: 470,
    walkMin: 300,
    walkMax: 1100,
    paint(ctx, state, t) {
      wash(ctx, 0, 0, 1280, 600, '#1c2733', '#0d1520');
      // curved walls of the lamp room
      ctx.fillStyle = '#232d3a';
      ctx.fillRect(0, 0, 1280, 560);
      ctx.fillStyle = '#2c3846';
      for (let i = 0; i < 8; i++) {
        ctx.fillRect(40 + i * 160, 0, 6, 560);
      }
      // round windows all around, showing the fog and the sea far below
      for (const wx of [120, 420, 1160]) {
        ctx.fillStyle = '#0a1428';
        ctx.beginPath();
        ctx.arc(wx, 180, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#6b5a2e';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(wx, 180, 62, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(wx - 62, 180);
        ctx.lineTo(wx + 62, 180);
        ctx.moveTo(wx, 118);
        ctx.lineTo(wx, 242);
        ctx.stroke();
        ctx.fillStyle = 'rgba(180,205,235,0.25)';
        ctx.beginPath();
        ctx.ellipse(wx - 10, 205, 34, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // the spare oil tank, left
      ctx.fillStyle = '#5a6b7a';
      ctx.fillRect(180, 420, 120, 140);
      ctx.fillStyle = '#7a8b9c';
      ctx.fillRect(180, 420, 120, 16);
      ctx.fillStyle = '#e8a13c';
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('OIL', 240, 500);
      ctx.textAlign = 'left';
      // the spiral stair down, right
      ctx.fillStyle = '#1a222c';
      ctx.fillRect(1120, 420, 160, 140);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#2c3846' : '#232d3a';
        ctx.fillRect(1120, 420 + i * 28, 160 - i * 12, 14);
      }
      ctx.fillStyle = '#7a8ba3';
      ctx.font = 'italic 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('down to the cottage', 1200, 580);
      ctx.textAlign = 'left';
      // the great lamp, centre: the focal point of the whole game
      drawLamp(ctx, 640, 480, state.flags.lampLit, t);
      if (state.flags.lampLit) {
        drawBeam(ctx, 640, 402, -0.12 + Math.sin(t / 2200) * 0.2, 620, 0.45);
        drawBeam(ctx, 640, 402, Math.PI + 0.12 - Math.sin(t / 2200) * 0.2, 620, 0.45);
      }
      // the floor: worn brass plates around the lamp
      ctx.fillStyle = 'rgba(232,161,60,0.10)';
      ctx.beginPath();
      ctx.ellipse(640, 486, 180, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      stoneFloor(ctx, 0, 470, 1280, 130, '#1a222c', 'rgba(0,0,0,0.4)');
    },
    hotspots: [
      spot('lamp', 560, 300, 160, 180, 'The great lamp', 640),
      spot('oilTank', 180, 420, 120, 140, 'The spare oil tank', 260),
      spot('stairs', 1120, 420, 160, 140, 'Down the spiral stair', 1140),
    ],
  },
};

// Paint the title screen: the lighthouse in the fog, the title, the ask.
export function paintTitle(ctx, t) {
  wash(ctx, 0, 0, 1280, 720, '#16233c', '#0a1428');
  ctx.fillStyle = '#0e1c30';
  ctx.fillRect(0, 420, 1280, 300);
  drawFog(ctx, (t / 60) % 1280 - 200, 430, 1280, 120, 0.4);
  // the tower, small and far, its lamp dark
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(560, 520);
  ctx.lineTo(600, 180);
  ctx.lineTo(680, 180);
  ctx.lineTo(720, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33b2e';
  ctx.fillRect(585, 340, 110, 24);
  ctx.fillStyle = '#1c2733';
  ctx.fillRect(596, 140, 88, 44);
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.moveTo(588, 140);
  ctx.lineTo(640, 112);
  ctx.lineTo(692, 140);
  ctx.closePath();
  ctx.fill();
  drawFog(ctx, 1280 - ((t / 80) % 1280), 500, 1280, 100, 0.35);
  // title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4ead0';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText('The Lantern Keeper’s', 640, 96);
  ctx.fillText('Last Night', 640, 162);
  ctx.fillStyle = '#e8a13c';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('A point-and-click tale of one lamp, one fog, and three ships at sea.', 640, 205);
  ctx.fillStyle = '#cfd6de';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click to walk. Click people and things to talk, look, and use what you carry.', 640, 600);
  ctx.fillText('Talk to Maren, find the key, fetch the oil and the matches — and light the lamp before midnight.', 640, 630);
  const pulse = 0.6 + Math.sin(t / 300) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('— Click anywhere to begin —', 640, 680);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// Paint the victory screen: the beam sweeping, the ships safe, the tally.
export function paintVictory(ctx, state, t) {
  wash(ctx, 0, 0, 1280, 720, '#1c2c4a', '#0a1428');
  // the lighthouse with its beam, big in the frame
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(520, 720);
  ctx.lineTo(580, 240);
  ctx.lineTo(700, 240);
  ctx.lineTo(760, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a33b2e';
  ctx.fillRect(545, 480, 190, 30);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(566, 180, 148, 64);
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 5;
  ctx.strokeRect(566, 180, 148, 64);
  glow(ctx, 640, 212, 260, '#ffd76a', 0.6);
  drawBeam(ctx, 640, 212, -0.15 + Math.sin(t / 2000) * 0.25, 900, 0.55);
  drawBeam(ctx, 640, 212, Math.PI + 0.15 - Math.sin(t / 2000) * 0.25, 900, 0.55);
  // three little ships turning toward the light
  for (let i = 0; i < 3; i++) {
    const sx = 180 + i * 130;
    const sy = 640 - i * 12;
    ctx.fillStyle = '#3a4a63';
    ctx.beginPath();
    ctx.moveTo(sx - 26, sy);
    ctx.lineTo(sx + 26, sy);
    ctx.lineTo(sx + 16, sy + 12);
    ctx.lineTo(sx - 16, sy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a9ab2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, sy - 30);
    ctx.stroke();
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 30);
    ctx.lineTo(sx + 18, sy - 12);
    ctx.lineTo(sx, sy - 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#0e1c30';
  ctx.fillRect(0, 660, 1280, 60);
  // the tally
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('The light is burning!', 640, 92);
  ctx.fillStyle = '#f4ead0';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Three ships turn toward the harbour. The fog has lost tonight.', 640, 132);
  const mins = Math.floor(state.elapsed / 60);
  const secs = Math.floor(state.elapsed % 60);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Tasks completed: 6 / 6      Time: ${mins}:${String(secs).padStart(2, '0')}      Clicks: ${state.clicks}`, 640, 178);
  const pulse = 0.6 + Math.sin(t / 300) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('— Click to play again —', 640, 700);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

// Draw Wren wherever she stands, in the current scene.
export function drawPlayer(ctx, state, t) {
  const w = state.wren;
  drawWren(ctx, w.x, state.scene.floorY, w.dir, w.walking ? w.phase : 0, 1);
}
