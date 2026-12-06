// input.js — mouse, touch and keyboard: where the pointer is, what it
// hovers, what cursor it deserves, and what a click means.
// The cursor answers at once: a hotspot shows its label the moment the
// pointer finds it, and a selected item turns the cursor into a "use" hand.

import { itemAt } from './inventory.js';

// Convert a client-space pointer event to 1280x720 canvas space.
export function toGameCoords(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * 1280,
    y: ((clientY - r.top) / r.height) * 720,
  };
}

// The hotspot under a point, if any (topmost first: last in the list wins).
export function hotspotAt(state, x, y) {
  const spots = state.scene.hotspots;
  for (let i = spots.length - 1; i >= 0; i--) {
    const s = spots[i];
    if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return s;
  }
  return null;
}

// What the cursor should say: default, talk, look, use, or walk-to.
export function cursorFor(state, x, y) {
  if (state.mode !== 'play') return 'pointer';
  if (y >= 600) {
    return itemAt(state, x, y) ? 'pointer' : 'default';
  }
  if (state.dialogue.length > 0) return 'pointer';
  const spot = hotspotAt(state, x, y);
  if (spot) {
    if (state.selectedItem) return 'cell';
    if (spot.id === 'maren') return 'pointer';
    return 'pointer';
  }
  return 'default';
}

// The label the pointer earns: a hotspot's name, or a hint about the item
// in hand, or nothing.
export function hoverLabel(state, x, y) {
  if (state.mode !== 'play') return null;
  if (y >= 600) {
    const item = itemAt(state, x, y);
    return item ? state.itemName(item) : null;
  }
  const spot = hotspotAt(state, x, y);
  if (!spot) return null;
  if (state.selectedItem) return `Use ${state.itemName(state.selectedItem)} on ${spot.label}`;
  return spot.label;
}

// Keyboard: number keys pick an inventory item, Enter/Space advances a
// dialogue line, Escape puts the selected item away.
export function handleKey(state, key) {
  if (key === 'Escape') {
    state.selectedItem = null;
    return true;
  }
  if (state.mode === 'play' && state.dialogue.length > 0 && (key === 'Enter' || key === ' ')) {
    state.advanceDialogue();
    return true;
  }
  if (state.mode === 'play' && /^[1-5]$/.test(key)) {
    const i = Number(key) - 1;
    if (state.inventory[i]) {
      state.selectedItem = state.selectedItem === state.inventory[i] ? null : state.inventory[i];
      return true;
    }
  }
  return false;
}
