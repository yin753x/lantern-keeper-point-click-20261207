// inventory.js — the strip at the bottom of the screen: what Wren carries,
// how each object looks, and what happens when one is picked up or chosen.

export const ITEMS = {
  key: {
    name: 'Brass Key',
    blurb: 'Grandfather Anselm’s brass key, warm from the rug. It fits the sea chest.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.strokeStyle = '#d9b45a';
      ctx.lineWidth = 3;
      ctx.fillStyle = '#d9b45a';
      ctx.beginPath();
      ctx.arc(0, -4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#2a2118';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.lineTo(0, 14);
      ctx.moveTo(0, 10);
      ctx.lineTo(6, 10);
      ctx.moveTo(0, 14);
      ctx.lineTo(6, 14);
      ctx.stroke();
      ctx.restore();
    },
  },
  oil: {
    name: 'Oil Can',
    blurb: 'A dented tin oil can, still heavy. Enough to fill the great lamp twice over.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = '#5a6b7a';
      ctx.beginPath();
      ctx.moveTo(-9, -8);
      ctx.lineTo(9, -8);
      ctx.lineTo(11, 12);
      ctx.lineTo(-11, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#7a8b9c';
      ctx.fillRect(-9, -8, 18, 5);
      // spout
      ctx.strokeStyle = '#8b9aa8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(9, -6);
      ctx.lineTo(17, -14);
      ctx.stroke();
      // handle
      ctx.strokeStyle = '#3d4a56';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(-1, -8, 6, Math.PI, 0);
      ctx.stroke();
      // oil sheen
      ctx.fillStyle = 'rgba(232,161,60,0.85)';
      ctx.beginPath();
      ctx.arc(-3, 4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },
  },
  matches: {
    name: 'Matches',
    blurb: 'A box of matches from the mantel. Strike one, and the lamp will answer.',
    draw(ctx, x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = '#8a3b2e';
      ctx.fillRect(-11, -9, 22, 18);
      ctx.fillStyle = '#c9a86a';
      ctx.fillRect(-11, -9, 22, 5);
      ctx.fillStyle = '#e8dcc0';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(-8 + i * 7, 0, 4, 8);
        ctx.fillStyle = '#d95f2e';
        ctx.beginPath();
        ctx.arc(-6 + i * 7, -1, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#e8dcc0';
      }
      ctx.restore();
    },
  },
};

// The strip: five slots, the selected one lifted and gold-rimmed, a label
// for the hovered or selected object, and the task progress on the right.
export function drawInventoryStrip(ctx, state) {
  const y0 = 600;
  ctx.fillStyle = '#101826';
  ctx.fillRect(0, y0, 1280, 120);
  ctx.fillStyle = '#1d2b40';
  ctx.fillRect(0, y0, 1280, 3);
  // slots
  const slotX = 24;
  const slotY = y0 + 18;
  const slotW = 84;
  const slotH = 84;
  state.inventory.forEach((id, i) => {
    const x = slotX + i * (slotW + 12);
    const selected = state.selectedItem === id;
    ctx.fillStyle = selected ? '#2c3f5c' : '#1a2436';
    ctx.strokeStyle = selected ? '#e8a13c' : '#3a4a63';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.roundRect(x, slotY + (selected ? -6 : 0), slotW, slotH, 10);
    ctx.fill();
    ctx.stroke();
    ITEMS[id].draw(ctx, x + slotW / 2, slotY + slotH / 2 + (selected ? -6 : 0), 1.5);
    // hover tooltip is drawn by main.js; the selected name sits under its slot
    if (selected) {
      ctx.fillStyle = '#e8c98a';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].name, x + slotW / 2, slotY + slotH + 14);
    }
  });
  // empty slots, faint, so the strip reads as a strip even at the start
  for (let i = state.inventory.length; i < 5; i++) {
    const x = slotX + i * (slotW + 12);
    ctx.strokeStyle = 'rgba(90,110,140,0.35)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.roundRect(x, slotY, slotW, slotH, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // hovered item blurb, or the selected item's, beside the slots
  const shown = state.hoverItem || state.selectedItem;
  if (shown && ITEMS[shown]) {
    ctx.fillStyle = '#9fb2cc';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(ITEMS[shown].blurb, 560, slotY + 30);
    ctx.fillStyle = '#e8c98a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(ITEMS[shown].name, 560, slotY + 52);
  } else if (state.inventory.length === 0) {
    ctx.fillStyle = '#7a8ba3';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Your pockets are empty. Talk to Maren — she knows where everything is.', 560, slotY + 40);
  }
  // task progress, right side
  const done = state.tasks.filter((t) => t.done).length;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#e8c98a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`Tasks  ${done} / ${state.tasks.length}`, 1256, slotY + 26);
  ctx.fillStyle = '#7a8ba3';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(state.nextTaskLabel(), 1256, slotY + 50);
  // stars for completed tasks
  for (let i = 0; i < state.tasks.length; i++) {
    const sx = 1256 - (state.tasks.length - 1 - i) * 24;
    drawStar(ctx, sx, slotY + 70, 8, state.tasks[i].done ? '#e8a13c' : 'rgba(120,135,160,0.35)');
  }
  ctx.textAlign = 'left';
}

function drawStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// Hit-testing for the strip: returns the item id under the point, or null.
export function itemAt(state, px, py) {
  const slotX = 24;
  const slotY = 618;
  const slotW = 84;
  const slotH = 84;
  for (let i = 0; i < state.inventory.length; i++) {
    const x = slotX + i * (slotW + 12);
    if (px >= x && px <= x + slotW && py >= slotY - 6 && py <= slotY + slotH) return state.inventory[i];
  }
  return null;
}
