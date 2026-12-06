// art.js — the painted look: gradients, light and shadow, and the two people
// who live in this game. Everything is drawn with the canvas 2D API; no
// image files, no network, so the game stays a handful of static files.

export function lerp(a, b, t) { return a + (b - a) * t; }

// A soft vertical wash, the cheapest way to make a flat fill feel painted.
export function wash(ctx, x, y, w, h, top, bottom) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
}

// A radial glow: lamp light, firelight, the beam spilling from a window.
export function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// A plank wall: horizontal boards with a little grain and a darker seam.
export function plankWall(ctx, x, y, w, h, base, seam) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  const rows = Math.max(2, Math.round(h / 46));
  for (let i = 0; i <= rows; i++) {
    const yy = y + (h / rows) * i;
    ctx.strokeStyle = seam;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();
    // grain: two faint strokes per board, seeded by row so it never flickers
    ctx.strokeStyle = 'rgba(0,0,0,0.10)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 2; k++) {
      const gy = yy + 10 + k * 16 + ((i * 37 + k * 11) % 13);
      ctx.beginPath();
      ctx.moveTo(x + 8, gy);
      ctx.bezierCurveTo(x + w * 0.3, gy + 3, x + w * 0.6, gy - 3, x + w - 8, gy + 1);
      ctx.stroke();
    }
  }
}

// A stone floor with big uneven slabs.
export function stoneFloor(ctx, x, y, w, h, base, seam) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = seam;
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const sx = x + ((i * 197) % w);
    ctx.beginPath();
    ctx.moveTo(sx, y);
    ctx.lineTo(sx + 26, y + h);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.45);
  ctx.lineTo(x + w, y + h * 0.45);
  ctx.stroke();
}

// A window frame with night sky, rain streaks and a hint of the sea.
export function nightWindow(ctx, x, y, w, h, lit) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  wash(ctx, x, y, w, h, '#1b2c4e', '#0a1428');
  // moon
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(244,234,208,0.25)';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + h * 0.26, 22, 0, Math.PI * 2);
  ctx.fill();
  // sea
  ctx.fillStyle = '#12233d';
  ctx.fillRect(x, y + h * 0.68, w, h * 0.32);
  ctx.strokeStyle = 'rgba(180,205,235,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    const wy = y + h * (0.72 + i * 0.09);
    ctx.beginPath();
    ctx.moveTo(x + 6, wy);
    ctx.quadraticCurveTo(x + w * 0.4, wy - 4, x + w - 6, wy + 2);
    ctx.stroke();
  }
  // rain
  ctx.strokeStyle = 'rgba(200,220,245,0.30)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    const rx = x + ((i * 53 + 17) % w);
    const ry = y + ((i * 89) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 5, ry + 14);
    ctx.stroke();
  }
  if (lit) glow(ctx, x + w * 0.72, y + h * 0.26, 46, '#ffe9a8', 0.35);
  ctx.restore();
  // frame
  ctx.strokeStyle = '#4a3423';
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

// Wren, the apprentice keeper: a small hooded figure with an amber scarf,
// drawn to read by silhouette at a glance. `walk` is 0..1 leg swing phase.
export function drawWren(ctx, x, floorY, dir, walk, scale) {
  const s = scale || 1;
  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(dir * s, s);
  const bob = walk > 0 ? Math.sin(walk * Math.PI * 2) * 2 : 0;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // cloak
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.moveTo(-16, -58 + bob);
  ctx.quadraticCurveTo(-22, -20, -18, 0);
  ctx.lineTo(18, 0);
  ctx.quadraticCurveTo(22, -20, 16, -58 + bob);
  ctx.closePath();
  ctx.fill();
  // cloak rim light
  ctx.strokeStyle = 'rgba(255,214,140,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -58 + bob);
  ctx.quadraticCurveTo(-22, -20, -18, 0);
  ctx.stroke();
  // legs
  const swing = walk > 0 ? Math.sin(walk * Math.PI * 2) * 7 : 0;
  ctx.strokeStyle = '#1d2f45';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6 + swing, 0);
  ctx.moveTo(6, -8);
  ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // head + hood
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(2, -68 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e4a6b';
  ctx.beginPath();
  ctx.arc(0, -70 + bob, 14, Math.PI * 0.85, Math.PI * 2.05);
  ctx.quadraticCurveTo(14, -82 + bob, 8, -62 + bob);
  ctx.closePath();
  ctx.fill();
  // amber scarf, the one warm note in the silhouette
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-8, -58 + bob);
  ctx.quadraticCurveTo(4, -54 + bob, 12, -58 + bob);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(10, -56 + bob);
  ctx.lineTo(18, -40 + bob + (walk > 0 ? Math.sin(walk * Math.PI * 2 + 1) * 3 : 0));
  ctx.stroke();
  // lantern in hand when the lamp is lit (carried light)
  ctx.restore();
}

// Old Maren, seated by the fire in her shawl, grey bun, knitting in her lap.
export function drawMaren(ctx, x, floorY, talking) {
  ctx.save();
  ctx.translate(x, floorY);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // chair
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(-30, -52, 8, 52);
  ctx.fillRect(-30, -52, 62, 8);
  ctx.fillRect(24, -52, 8, 52);
  // shawl body
  ctx.fillStyle = '#7a4a5e';
  ctx.beginPath();
  ctx.moveTo(-24, -52);
  ctx.quadraticCurveTo(-30, -10, -22, 0);
  ctx.lineTo(22, 0);
  ctx.quadraticCurveTo(30, -10, 24, -52);
  ctx.closePath();
  ctx.fill();
  // shawl fringe
  ctx.strokeStyle = '#d9b48a';
  ctx.lineWidth = 2;
  for (let i = -20; i <= 20; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, -2);
    ctx.lineTo(i, 6);
    ctx.stroke();
  }
  // head + grey bun
  ctx.fillStyle = '#eec39e';
  ctx.beginPath();
  ctx.arc(0, -64, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c8c4c0';
  ctx.beginPath();
  ctx.arc(-4, -74, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -76, 9, Math.PI, Math.PI * 2);
  ctx.fill();
  // eyes that follow you
  ctx.fillStyle = '#222';
  ctx.fillRect(-5, -66, 2.5, 2.5);
  ctx.fillRect(3, -66, 2.5, 2.5);
  // knitting: two needles and a small ball of yarn that bobs while she talks
  const bob = talking ? Math.sin(Date.now() / 180) * 2 : 0;
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -22 + bob);
  ctx.lineTo(6, -30 + bob);
  ctx.moveTo(-8, -20 - bob);
  ctx.lineTo(10, -28 - bob);
  ctx.stroke();
  ctx.fillStyle = '#b56a7a';
  ctx.beginPath();
  ctx.arc(14, -16, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A flickering fire in a stone hearth.
export function drawFire(ctx, x, y, w, h, t) {
  ctx.save();
  // hearth
  ctx.fillStyle = '#6b6f75';
  ctx.fillRect(x - 14, y - 6, w + 28, 14);
  ctx.fillStyle = '#3a3f45';
  ctx.fillRect(x - 8, y - h, w + 16, h);
  // logs
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(x + 8, y - 16, w - 16, 8);
  ctx.fillRect(x + 12, y - 24, w - 24, 8);
  // flames: three layered tongues, seeded by time so they dance
  const flames = [
    { dx: 0.5, s: 1.0, c: '#ff9d2e' },
    { dx: 0.32, s: 0.7, c: '#ffc93c' },
    { dx: 0.68, s: 0.7, c: '#ffc93c' },
    { dx: 0.5, s: 0.45, c: '#fff3b0' },
  ];
  for (const f of flames) {
    const wob = Math.sin(t / 160 + f.dx * 9) * 5;
    const fh = h * 0.62 * f.s * (1 + Math.sin(t / 210 + f.dx * 5) * 0.12);
    ctx.fillStyle = f.c;
    ctx.beginPath();
    ctx.moveTo(x + w * f.dx - 12 * f.s + wob, y - 12);
    ctx.quadraticCurveTo(x + w * f.dx - 14 * f.s + wob, y - 12 - fh * 0.6, x + w * f.dx + wob, y - 12 - fh);
    ctx.quadraticCurveTo(x + w * f.dx + 14 * f.s + wob, y - 12 - fh * 0.6, x + w * f.dx + 12 * f.s + wob, y - 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// The lighthouse lamp: brass housing, glass panes, and — when lit — a beam.
export function drawLamp(ctx, x, y, lit, t) {
  ctx.save();
  ctx.translate(x, y);
  // pedestal
  ctx.fillStyle = '#3d4450';
  ctx.fillRect(-46, 0, 92, 26);
  ctx.fillStyle = '#565e6a';
  ctx.fillRect(-38, -14, 76, 16);
  // brass frame
  ctx.strokeStyle = '#a87f2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, -78, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = lit ? '#ffe9a8' : '#202a38';
  ctx.beginPath();
  ctx.arc(0, -78, 46, 0, Math.PI * 2);
  ctx.fill();
  // glass panes
  ctx.strokeStyle = '#6b5a2e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 46, -78 + Math.sin(a) * 46);
    ctx.lineTo(0, -78);
    ctx.stroke();
  }
  // the burner flame
  if (lit) {
    const flick = 1 + Math.sin(t / 130) * 0.08;
    ctx.fillStyle = '#ffcf5e';
    ctx.beginPath();
    ctx.ellipse(0, -78, 14 * flick, 22 * flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6cf';
    ctx.beginPath();
    ctx.ellipse(0, -78, 7 * flick, 12 * flick, 0, 0, Math.PI * 2);
    ctx.fill();
    glow(ctx, 0, -78, 190, '#ffd76a', 0.5);
  } else {
    // unlit: a dark wick and a faint hope of light
    ctx.fillStyle = '#141a24';
    ctx.fillRect(-3, -96, 6, 20);
  }
  // roof cap
  ctx.fillStyle = '#7a5a1e';
  ctx.beginPath();
  ctx.moveTo(-58, -128);
  ctx.lineTo(0, -158);
  ctx.lineTo(58, -128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8a13c';
  ctx.beginPath();
  ctx.arc(0, -160, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// A beam of light sweeping out of the lamp room window.
export function drawBeam(ctx, x, y, angle, length, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, length, 0);
  g.addColorStop(0, `rgba(255,225,140,${alpha})`);
  g.addColorStop(1, 'rgba(255,225,140,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(length, -90);
  ctx.lineTo(length, 90);
  ctx.lineTo(0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// A small drifting fog bank, drawn as soft overlapping ellipses.
export function drawFog(ctx, x, y, w, h, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#b8c4d4';
  for (let i = 0; i < 7; i++) {
    const fx = x + ((i * 97) % w);
    const fy = y + ((i * 41) % h);
    ctx.beginPath();
    ctx.ellipse(fx, fy, 70 + (i % 3) * 26, 16 + (i % 2) * 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
