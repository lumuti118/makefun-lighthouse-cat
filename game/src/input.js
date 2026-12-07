// Biscuit, Lighthouse Cat — input: mouse over the canvas plus keyboard.
// Clicks are mapped from page pixels into the 1280x720 scene; keys 1/2/3
// jump to the three hotspots, Enter uses the hovered one, R restarts.
import { HOTSPOTS, VIEW } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;

export function createInput(canvas, world) {
  let hover = null;
  let queued = null;

  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toScene(event);
    hover = world.hotspotAt(p.x, p.y);
    canvas.style.cursor = hover || world.inventoryAt(p.x, p.y) ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = toScene(event);
    const item = world.inventoryAt(p.x, p.y);
    if (item) {
      world.selectItem(item);
      return;
    }
    const hot = world.hotspotAt(p.x, p.y);
    if (hot) queued = hot;
    else if (world.state.screen === 'title') queued = 'start';
    else if (world.state.screen === 'win' || world.state.screen === 'lose') queued = 'restart';
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === '1') queued = 'key';
    else if (event.key === '2') queued = 'tin';
    else if (event.key === '3') queued = 'lens';
    else if (event.key === 'Enter' || event.key === ' ') {
      if (hover) queued = hover;
      else if (world.state.screen === 'title') queued = 'start';
    } else if (event.key === 'r' || event.key === 'R') queued = 'restart';
  });

  function takeQueued() {
    const q = queued;
    queued = null;
    return q;
  }

  function takeHover() {
    return hover;
  }

  return { takeQueued, takeHover };
}

export { HOTSPOTS };
