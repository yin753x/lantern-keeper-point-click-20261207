// puzzles.js — the story's spine: six tasks, each unlocked by the one
// before it, and what every hotspot does when Wren reaches it.
// Nothing here combines everything with everything: each puzzle is solved
// from the story, and Maren's lines are the hints.

import { EXAMINE, MAREN_FIRST_TALK, MAREN_NUDGES, VICTORY_LINES, WRONG_USE, marenRememberedLine } from './dialogue.js';

export function makeTasks() {
  return [
    { id: 'talk', label: 'Ask Maren about the dark lamp', done: false },
    { id: 'key', label: 'Find grandfather’s brass key', done: false },
    { id: 'oil', label: 'Open the sea chest and take the oil', done: false },
    { id: 'matches', label: 'Take the matches from the mantel', done: false },
    { id: 'door', label: 'Oil the tower door and climb up', done: false },
    { id: 'lamp', label: 'Fill the lamp and light it', done: false },
  ];
}

export function nextTaskLabel(state) {
  const t = state.tasks.find((t) => !t.done);
  return t ? 'Next: ' + t.label : 'The light is burning. The ships are safe.';
}

// --- helpers ---------------------------------------------------------------

function say(state, lines) {
  state.dialogue = state.dialogue.concat(lines);
}

function completeTask(state, id) {
  const t = state.tasks.find((t) => t.id === id);
  if (t && !t.done) {
    t.done = true;
    state.tasksDone = (state.tasksDone || 0) + 1;
  }
}

function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

function takeItem(state, id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

// --- talking ---------------------------------------------------------------

export function talkToMaren(state) {
  state.marenClicks = (state.marenClicks || 0) + 1;
  if (!state.flags.talkedToMaren) {
    state.flags.talkedToMaren = true;
    completeTask(state, 'talk');
    say(state, MAREN_FIRST_TALK);
    return;
  }
  const remembered = marenRememberedLine(state.flags);
  if (remembered && state.marenClicks <= 6) {
    say(state, [remembered]);
    return;
  }
  say(state, [MAREN_NUDGES[state.marenClicks % MAREN_NUDGES.length]]);
}

// --- hotspot actions --------------------------------------------------------
// Each returns nothing; it queues dialogue and mutates flags, inventory
// and tasks. `used` is the selected inventory item, or null.

export function actOn(state, hotspotId, used) {
  const f = state.flags;

  // --- the rug hides the key ---------------------------------------------
  if (hotspotId === 'rug') {
    if (used) { say(state, [WRONG_USE.generic]); return; }
    if (f.hasKey || f.keyFound) { say(state, [EXAMINE.rugAfterKey]); return; }
    if (!f.talkedToMaren) { say(state, [EXAMINE.rug]); return; }
    f.keyFound = true;
    f.hasKey = true;
    giveItem(state, 'key');
    completeTask(state, 'key');
    say(state, [
      { who: 'Wren', text: 'Under the rug — the brass key! It is heavier than it looks, and still warm from the fire.' },
      { who: 'Maren', text: 'There it is. Your grandfather hid it there the winter the roof leaked. The sea chest, child!' },
    ]);
    return;
  }

  // --- the sea chest ------------------------------------------------------
  if (hotspotId === 'chest') {
    if (used === 'oil') { say(state, [WRONG_USE.generic]); return; }
    if (used === 'matches') { say(state, [WRONG_USE.matchesOnFireplace]); return; }
    if (f.hasOil) { say(state, [EXAMINE.chestOpen]); return; }
    if (used === 'key' || f.hasKey) {
      f.hasOil = true;
      giveItem(state, 'oil');
      takeItem(state, 'key');
      completeTask(state, 'oil');
      say(state, [
        { who: 'Wren', text: 'The key turns — the chest opens with a smell of tar and old voyages.' },
        { who: 'Wren', text: 'The oil can! Dented, heavy, and still full. The lamp will drink well tonight.' },
      ]);
      return;
    }
    if (used) { say(state, [WRONG_USE.generic]); return; }
    say(state, [EXAMINE.chestLocked]);
    return;
  }

  // --- the mantel and its matches -----------------------------------------
  if (hotspotId === 'mantel') {
    if (used) { say(state, [WRONG_USE.generic]); return; }
    if (f.hasMatches) { say(state, [EXAMINE.mantel]); return; }
    f.hasMatches = true;
    giveItem(state, 'matches');
    completeTask(state, 'matches');
    say(state, [
      { who: 'Wren', text: 'Matches — a whole box of them, dry as bone. One of these will wake the lamp.' },
    ]);
    return;
  }

  // --- the cottage door ----------------------------------------------------
  if (hotspotId === 'door') {
    if (used) { say(state, [WRONG_USE.keyOnDoor]); return; }
    if (!f.talkedToMaren) { say(state, [EXAMINE.doorBeforeTalk]); return; }
    state.goScene('cliff');
    say(state, [{ who: 'Narrator', text: 'The cliff path: rain, wind, and the lighthouse standing dark against the fog.' }]);
    return;
  }

  // --- Maren herself --------------------------------------------------------
  if (hotspotId === 'maren') {
    if (used === 'oil') { say(state, [WRONG_USE.oilOnMaren]); return; }
    if (used === 'matches') { say(state, [WRONG_USE.matchesOnMaren]); return; }
    if (used) { say(state, [WRONG_USE.generic]); return; }
    talkToMaren(state);
    return;
  }

  // --- plain examinations ---------------------------------------------------
  if (hotspotId === 'portrait') { say(state, [EXAMINE.portrait]); return; }
  if (hotspotId === 'window') { say(state, [EXAMINE.window]); return; }
  if (hotspotId === 'fireplace') {
    if (used === 'oil') { say(state, [WRONG_USE.oilOnFireplace]); return; }
    if (used === 'matches') { say(state, [WRONG_USE.matchesOnFireplace]); return; }
    say(state, [EXAMINE.fireplace]);
    return;
  }

  // --- the cliff: tower door ------------------------------------------------
  if (hotspotId === 'towerDoor') {
    if (f.doorOiled) {
      state.goScene('lamp');
      say(state, [{ who: 'Narrator', text: 'Up the spiral stair — ninety-nine steps — and the lamp room opens above the fog.' }]);
      return;
    }
    if (used === 'oil') {
      f.doorOiled = true;
      // A few drops only: the can stays in hand — the lamp still needs it.
      completeTask(state, 'door');
      say(state, [
        { who: 'Wren', text: 'A few drops of oil on each hinge… there. The door swings open, smooth as a ship on calm water.' },
      ]);
      return;
    }
    if (used) { say(state, [WRONG_USE.generic]); return; }
    say(state, [EXAMINE.towerDoorStuck]);
    return;
  }

  if (hotspotId === 'tower') { say(state, [EXAMINE.tower]); return; }
  if (hotspotId === 'sea') { say(state, [EXAMINE.sea]); return; }
  if (hotspotId === 'gull') { say(state, [EXAMINE.gull]); return; }
  if (hotspotId === 'crank') { say(state, [EXAMINE.crank]); return; }

  // --- the lamp room ---------------------------------------------------------
  if (hotspotId === 'lamp') {
    if (f.lampLit) { say(state, [EXAMINE.lampLit]); return; }
    if (used === 'matches' && f.lampOiled) {
      f.lampLit = true;
      takeItem(state, 'matches');
      completeTask(state, 'lamp');
      state.victory();
      say(state, VICTORY_LINES);
      return;
    }
    if (used === 'matches') { say(state, [{ who: 'Wren', text: 'A match alone will not do it — the lamp is dry. It needs oil first.' }]); return; }
    if (used === 'oil') {
      f.lampOiled = true;
      takeItem(state, 'oil');
      say(state, [
        { who: 'Wren', text: 'I pour the oil in, slow and steady. The wick drinks it dark. Now — a match.' },
      ]);
      return;
    }
    if (used === 'key') { say(state, [WRONG_USE.keyOnLamp]); return; }
    if (used) { say(state, [WRONG_USE.generic]); return; }
    say(state, [f.lampOiled ? EXAMINE.lampOiled : EXAMINE.lampEmpty]);
    return;
  }

  if (hotspotId === 'oilTank') { say(state, [EXAMINE.oilTank]); return; }
  if (hotspotId === 'stairs') {
    state.goScene('cottage');
    say(state, [{ who: 'Narrator', text: 'Back down the spiral stair, into the warmth of the cottage.' }]);
    return;
  }

  // --- the cliff path back ---------------------------------------------------
  if (hotspotId === 'pathBack') {
    state.goScene('cottage');
    say(state, [{ who: 'Narrator', text: 'Back inside, out of the wind. The fire is still burning.' }]);
    return;
  }

  say(state, [WRONG_USE.generic]);
}
