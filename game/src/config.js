// Biscuit, Lighthouse Cat — shared constants.
// One scene, one clock, three hotspots. The tide comes in at 4:00 a.m.
export const VIEW = { width: 1280, height: 720 };

// The lamp must be lit before the clock runs out: 150 real seconds,
// shown as the night clock crawling from 3:41 toward 4:00.
export const CLOCK_START_SECONDS = 150;
export const CLOCK_START_LABEL = '3:41';
export const CLOCK_END_LABEL = '4:00';

// Hotspots, in scene coordinates. Exactly three, each with a label chip.
export const HOTSPOTS = {
  key: { id: 'key', label: 'BRASS KEY', x: 96, y: 128, w: 150, h: 150 },
  tin: { id: 'tin', label: 'SARDINE TIN', x: 96, y: 452, w: 190, h: 110 },
  lens: { id: 'lens', label: 'THE GREAT LENS', x: 742, y: 120, w: 380, h: 400 },
};

// The four steps of the one mechanic: borrow light, carry it, give it back.
export const STEPS = [
  { id: 'key', label: 'Steal the brass key' },
  { id: 'sardine', label: 'Take a sardine' },
  { id: 'cloth', label: 'Trade for the lens cloth' },
  { id: 'polished', label: 'Polish the lens' },
  { id: 'lit', label: 'Light the great lamp' },
];

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', color: '#e8b64c' },
  sardine: { id: 'sardine', name: 'Sardine', color: '#c9d4e6' },
  cloth: { id: 'cloth', name: 'Lens Cloth', color: '#f2ead8' },
};

// Dialogue: the ghost keeper Old Tom, and Greta the gull, answer everything.
export const LINES = {
  intro: { speaker: 'OLD TOM', text: 'The lamp is dark, the tide comes at four, and I am dead, Biscuit. So it is your job now.' },
  key: { speaker: 'OLD TOM', text: "That is my key, cat. ... Fine. Take it. The tide will not wait for either of us." },
  keyAgain: { speaker: 'BISCUIT', text: 'The brass key is already in my teeth. One thing at a time.' },
  tin: { speaker: 'OLD TOM', text: "That was my lunch, thief. The gull will want it more than I do." },
  tinAgain: { speaker: 'BISCUIT', text: 'One sardine is enough. The tin can keep the rest.' },
  lensSoot: { speaker: 'OLD TOM', text: 'Forty-one years of soot on that glass. Paws will not clean it — Greta the gull holds the only cloth.' },
  trade: { speaker: 'GRETA THE GULL', text: 'A fair trade, cat. One sardine for the cloth. Do not scratch the glass.' },
  polish: { speaker: 'OLD TOM', text: 'You missed a spot. ... There. Good. Forty-one years, gone in one minute.' },
  locked: { speaker: 'OLD TOM', text: 'The lamp cabinet is locked, and the key hangs where it always hung. On the hook, Biscuit. The hook.' },
  lit: { speaker: 'OLD TOM', text: 'About time, Biscuit. The four o’clock tide can wait one more night.' },
  win: { speaker: 'BISCUIT', text: 'The lamp is lit. Somewhere out in the dark, a ship turns toward home.' },
  lose: { speaker: 'OLD TOM', text: 'The tide came in, and the lamp stayed dark. Even ghosts hate this part.' },
  hint: { speaker: 'BISCUIT', text: 'Click a glowing hotspot. Carry what you find to the lens.' },
};
