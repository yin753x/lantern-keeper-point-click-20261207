// dialogue.js — every line anyone says, and Maren's memory.
// Maren remembers what you have done: her lines change with the flags you
// set, so the same chair gives you a different conversation on the way back.

export const SPEAKER_COLORS = {
  Maren: '#e8b4c4',
  Wren: '#9fd0e8',
  Narrator: '#cfd6de',
};

// Maren's first conversation: the story, the ask, and the first hint.
export const MAREN_FIRST_TALK = [
  { who: 'Maren', text: 'There you are, Wren. The lamp went dark an hour ago, and the fog is already on the water.' },
  { who: 'Maren', text: 'Three ships are out past the rocks tonight. If that light does not burn by midnight, they will not find the harbour.' },
  { who: 'Wren', text: 'Then I will light it. What do I need?' },
  { who: 'Maren', text: 'Oil for the lamp, and a steady hand. Your grandfather’s brass key is somewhere in this room — the sea chest holds the oil can.' },
  { who: 'Maren', text: 'And take the matches from the mantel. Mind the wind on the cliff path, mind your feet, and mind the dark.' },
];

// What Maren says afterwards depends on what you have already done.
export function marenRememberedLine(flags) {
  if (flags.lampLit) return { who: 'Maren', text: 'Look at that beam, child. Your grandfather would be proud — the ships can see us now.' };
  if (flags.doorOiled) return { who: 'Maren', text: 'You got the door open? Good. The lamp is thirsty, Wren — fill it, then strike a match.' };
  if (flags.hasMatches && flags.hasOil) return { who: 'Maren', text: 'Oil and matches both. Go on, then — the tower door sticks, but a little oil works wonders on old hinges.' };
  if (flags.hasOil) return { who: 'Maren', text: 'You found the oil. Now the matches on the mantel, Wren — the lamp will not light itself.' };
  if (flags.hasKey) return { who: 'Maren', text: 'You found your grandfather’s key! The sea chest, child — the oil can is inside.' };
  if (flags.talkedToMaren) return { who: 'Maren', text: 'The key is somewhere in this room, Wren. I hid it myself, years ago, under something soft. Have a proper look.' };
  return null;
}

// Short barks when Maren is clicked again and again: she is fond, not patient.
export const MAREN_NUDGES = [
  { who: 'Maren', text: 'Yes, dear? The lamp will not light itself, you know.' },
  { who: 'Maren', text: 'I am still here, still knitting, still waiting for that light.' },
  { who: 'Maren', text: 'Go on, Wren. The fog does not wait for anyone.' },
];

// Lines for examining things and for using the wrong item on a hotspot.
// The game answers with a story reason, never a bare "that does not work".
export const EXAMINE = {
  portrait: { who: 'Wren', text: 'Grandfather Anselm, keeper before me. He kept this light burning for forty winters without missing a night.' },
  window: { who: 'Wren', text: 'Rain on the glass, fog on the water. Somewhere out there, three ships are steering by a light that is not lit.' },
  fireplace: { who: 'Wren', text: 'The fire is warm, but its light reaches no further than this room. The ships need the lamp, not the hearth.' },
  rug: { who: 'Wren', text: 'A rug my grandmother wove — blue as deep water. Something lumpy hides underneath it…' },
  rugAfterKey: { who: 'Wren', text: 'Just the rug now, flat as the sea on a calm day. The key is already in my pocket.' },
  chestLocked: { who: 'Wren', text: 'The sea chest, locked tight. The brass key must fit it — if I can find the key.' },
  chestOpen: { who: 'Wren', text: 'The chest stands open, smelling of tar and old voyages. The oil can was inside.' },
  mantel: { who: 'Wren', text: 'The mantel: a clock that stopped in 1974, a photograph, and a box of matches, right where Maren always keeps them.' },
  door: { who: 'Wren', text: 'The cottage door, out to the cliff path. The night is cold, and the wind is getting up.' },
  doorBeforeTalk: { who: 'Maren', text: 'Not yet, Wren. Come and sit a moment — the lamp is dark, and you should know why before you climb that tower.' },
  sea: { who: 'Wren', text: 'The sea tonight is black glass under the fog. No light out there at all — except, soon, ours.' },
  gull: { who: 'Wren', text: 'A gull, sheltering from the wind. Even the birds are waiting for the light.' },
  tower: { who: 'Wren', text: 'The lighthouse — white stone, forty metres of it, and the lamp room at the top, dark as a closed eye.' },
  towerDoorStuck: { who: 'Wren', text: 'The tower door is stuck fast. The hinges are rusted shut — salt air, forty winters of it.' },
  towerDoorOpen: { who: 'Wren', text: 'The door swings open now, oiled and willing. The lamp room is up the spiral stair.' },
  crank: { who: 'Wren', text: 'The winch that hauls the oil barrels up the cliff. It groans, but it still turns.' },
  lampEmpty: { who: 'Wren', text: 'The great lamp, cold and dry. It needs oil before it can hold a flame.' },
  lampOiled: { who: 'Wren', text: 'The lamp is full of oil now, its wick dark and waiting. One struck match, and the night will have its light back.' },
  lampLit: { who: 'Wren', text: 'There it burns — steady, golden, turning. Every ship for twenty miles can see it now.' },
  stairs: { who: 'Wren', text: 'The spiral stair winds down to the cottage. Maren will want to hear that the light is burning.' },
  oilTank: { who: 'Wren', text: 'The spare oil tank. There is enough here for a month of nights — but the lamp itself is what matters.' },
};

export const WRONG_USE = {
  keyOnDoor: { who: 'Wren', text: 'The cottage door is not locked — no key needed. The tower door is the stubborn one.' },
  keyOnChest: null, // the right use; handled by puzzles.js
  oilOnFireplace: { who: 'Wren', text: 'Pour lamp oil on the hearth fire? Maren would have my head — and the ships need that oil in the lamp.' },
  oilOnMaren: { who: 'Wren', text: 'Maren raises one eyebrow. I put the oil can down very carefully.' },
  matchesOnFireplace: { who: 'Wren', text: 'The fire is already burning. The lamp is the thing that needs a match.' },
  matchesOnMaren: { who: 'Wren', text: 'Maren does not even look up from her knitting. "Not on me, child."' },
  keyOnLamp: { who: 'Wren', text: 'The lamp has no keyhole — it has a wick, and it is thirsty for oil.' },
  oilOnLamp: null, // the right use; handled by puzzles.js
  matchesOnLamp: null, // the right use; handled by puzzles.js
  generic: { who: 'Wren', text: 'That does not belong there. The story will tell me what does — Maren usually knows.' },
};

// The victory lines, spoken as the beam sweeps out over the fog.
export const VICTORY_LINES = [
  { who: 'Wren', text: 'Light! The beam is cutting through the fog — I can see it sweeping across the water!' },
  { who: 'Narrator', text: 'Out on the black sea, three ships turn toward the light. The harbour bell rings once, twice, three times.' },
  { who: 'Maren', text: 'Forty winters your grandfather kept this light. Tonight, Wren, it is yours.' },
];
