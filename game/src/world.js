// Biscuit, Lighthouse Cat — the world: one room, one clock, three hotspots.
// The single mechanic is BORROW LIGHT: carry a flame from the candle to the
// great lamp, and every step is a trade with someone who talks back.
//   key hook -> brass key | sardine tin -> sardine | lens + sardine -> cloth
//   lens + cloth -> polished lens | lens + key, polished -> LIT (win)
// The clock runs 150 seconds (3:41 -> 4:00). Dark at 4:00 is a loss.
import { CLOCK_START_SECONDS, HOTSPOTS, ITEMS, LINES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

export const EVENT_NONE = 0;
export const EVENT_STEP = 1;
export const EVENT_HINT = 2;
export const EVENT_WIN = 4;
export const EVENT_LOSE = 8;

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      screen: SCREEN_TITLE,
      clock: CLOCK_START_SECONDS,
      key: false,
      sardine: false,
      cloth: false,
      polished: false,
      lit: false,
      inventory: [],
      selected: null,
      dialogue: LINES.intro,
      feed: [LINES.intro.text],
      paws: 0,
      gullGone: false,
      stars: Array.from({ length: 90 }, () => ({
        x: random() * 1280,
        y: random() * 300,
        r: 0.6 + random() * 1.6,
        tw: random() * Math.PI * 2,
      })),
    };
  }

  function reset() {
    Object.assign(state, freshState());
  }

  function start() {
    state.screen = SCREEN_PLAY;
    state.dialogue = LINES.intro;
    say(LINES.intro);
  }

  function say(line) {
    state.dialogue = line;
    state.feed.unshift(line.text);
    if (state.feed.length > 3) state.feed.length = 3;
  }

  function take(item) {
    if (state.inventory.length >= 2) return false;
    state.inventory.push(item);
    state.selected = item;
    return true;
  }

  function drop(item) {
    const i = state.inventory.indexOf(item);
    if (i >= 0) state.inventory.splice(i, 1);
    if (state.selected === item) state.selected = state.inventory[0] ?? null;
  }

  function stepsDone() {
    return (
      (state.key ? 1 : 0) +
      (state.sardine || state.cloth || state.polished || state.lit ? 1 : 0) +
      (state.cloth || state.polished || state.lit ? 1 : 0) +
      (state.polished || state.lit ? 1 : 0) +
      (state.lit ? 1 : 0)
    );
  }

  function itemName(id) {
    return ITEMS[id]?.name ?? id;
  }

  // Click a hotspot. Returns an event mask; the dialogue always explains why.
  function clickHotspot(id) {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    if (id === 'key') {
      if (state.key) {
        say(LINES.keyAgain);
        return EVENT_HINT;
      }
      state.key = true;
      take('key');
      say(LINES.key);
      return EVENT_STEP;
    }
    if (id === 'tin') {
      if (state.sardine || state.cloth || state.polished || state.lit) {
        say(LINES.tinAgain);
        return EVENT_HINT;
      }
      state.sardine = true;
      take('sardine');
      say(LINES.tin);
      return EVENT_STEP;
    }
    if (id === 'lens') {
      if (state.lit) {
        say(LINES.lit);
        return EVENT_HINT;
      }
      if (!state.polished) {
        if (state.cloth) {
          state.polished = true;
          drop('cloth');
          say(LINES.polish);
          return EVENT_STEP;
        }
        if (state.sardine) {
          state.cloth = true;
          state.gullGone = true;
          drop('sardine');
          take('cloth');
          say(LINES.trade);
          return EVENT_STEP;
        }
        say(LINES.lensSoot);
        return EVENT_HINT;
      }
      if (!state.key) {
        say(LINES.locked);
        return EVENT_HINT;
      }
      state.lit = true;
      state.screen = SCREEN_WIN;
      state.paws = state.clock > 60 ? 3 : state.clock > 20 ? 2 : 1;
      say(LINES.lit);
      state.feed.unshift(LINES.win.text);
      return EVENT_STEP | EVENT_WIN;
    }
    return EVENT_NONE;
  }

  function hotspotAt(x, y) {
    for (const h of Object.values(HOTSPOTS)) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
    }
    return null;
  }

  function inventoryAt(x, y) {
    // Inventory strip: two slots at the bottom. Returns the item id or null.
    for (let i = 0; i < 2; i += 1) {
      const sx = 470 + i * 170;
      if (x >= sx && x <= sx + 150 && y >= 640 && y <= 700) return state.inventory[i] ?? null;
    }
    return null;
  }

  function selectItem(id) {
    if (id && state.inventory.includes(id)) state.selected = id;
  }

  function tick(dt) {
    if (state.screen !== SCREEN_PLAY) return EVENT_NONE;
    state.clock -= dt;
    if (state.clock <= 0) {
      state.clock = 0;
      state.screen = SCREEN_LOSE;
      say(LINES.lose);
      return EVENT_LOSE;
    }
    return EVENT_NONE;
  }

  function clockLabel() {
    // 150s maps 3:41 -> 4:00; show minutes:seconds of the night clock.
    const elapsed = CLOCK_START_SECONDS - state.clock;
    const total = 3 * 60 + 41 + Math.floor(elapsed / (CLOCK_START_SECONDS / 19));
    const hh = Math.floor(total / 60);
    const mm = total % 60;
    return `${hh}:${String(mm).padStart(2, '0')}`;
  }

  return {
    state,
    reset,
    start,
    say,
    clickHotspot,
    hotspotAt,
    inventoryAt,
    selectItem,
    tick,
    clockLabel,
    stepsDone,
    itemName,
  };
}
