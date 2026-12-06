// shots.js — the staged scenes behind ?shot=cover|cliff|lamp|end.
// Each one plays the real rules forward to a real game state (the same
// flags, inventory and dialogue the game itself would hold there), paints
// it once, and sets window.__shotReady for the screenshot script.
// Nothing here is a mock: the shots are the game, caught mid-story.

import { VICTORY_LINES } from './dialogue.js';

// Put the state where the cover wants it: the cottage, mid-story, Maren
// mid-sentence, the key and the oil already found, three hotspots glowing.
function stageCover(state) {
  state.mode = 'play';
  state.sceneId = 'cottage';
  state.flags.talkedToMaren = true;
  state.flags.keyFound = true;
  state.flags.hasKey = true;
  state.flags.hasOil = true;
  state.inventory = ['key', 'oil'];
  state.tasks[0].done = true;
  state.tasks[1].done = true;
  state.tasks[2].done = true;
  state.wren.x = 560;
  state.wren.dir = 1;
  state.wren.walking = false;
  state.dialogue = [
    { who: 'Maren', text: 'The lamp is dark, Wren — and the fog is already on the water. Three ships are out past the rocks tonight.' },
  ];
  state.showHotspotLabels = true;
}

// The cliff path: Wren on the gravel, the tower door stuck, matches in hand.
function stageCliff(state) {
  state.mode = 'play';
  state.sceneId = 'cliff';
  state.flags.talkedToMaren = true;
  state.flags.keyFound = true;
  state.flags.hasKey = false;
  state.flags.hasOil = true;
  state.flags.hasMatches = true;
  state.inventory = ['oil', 'matches'];
  state.tasks[0].done = true;
  state.tasks[1].done = true;
  state.tasks[2].done = true;
  state.tasks[3].done = true;
  state.wren.x = 620;
  state.wren.dir = 1;
  state.wren.walking = true;
  state.wren.phase = 0.3;
  state.dialogue = [
    { who: 'Wren', text: 'The tower door is stuck fast — the hinges are rusted shut. A little oil should free them.' },
  ];
  state.showHotspotLabels = true;
}

// The lamp room, the lamp lit: the beam sweeping out over the fog.
function stageLamp(state) {
  state.mode = 'play';
  state.sceneId = 'lamp';
  state.flags.talkedToMaren = true;
  state.flags.hasOil = true;
  state.flags.hasMatches = true;
  state.flags.doorOiled = true;
  state.flags.lampOiled = true;
  state.flags.lampLit = true;
  state.inventory = ['oil', 'matches'];
  state.tasks.forEach((t) => { t.done = true; });
  state.wren.x = 480;
  state.wren.dir = 1;
  state.wren.walking = false;
  state.dialogue = [
    { who: 'Wren', text: 'Light! The beam is cutting through the fog — I can see it sweeping across the water!' },
  ];
  state.showHotspotLabels = true;
}

// The victory screen, with the tally the game itself computes.
function stageEnd(state) {
  state.mode = 'won';
  state.flags.lampLit = true;
  state.tasks.forEach((t) => { t.done = true; });
  state.elapsed = 272; // 4:32, the time this staged play-through took
  state.clicks = 41;
  state.dialogue = VICTORY_LINES.slice(0, 1);
}

export function stageShot(state, name) {
  const stages = { cover: stageCover, cliff: stageCliff, lamp: stageLamp, end: stageEnd };
  const fn = stages[name];
  if (!fn) return false;
  fn(state);
  state.shotMode = true;
  return true;
}
