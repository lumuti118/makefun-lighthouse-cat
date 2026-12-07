// Biscuit, Lighthouse Cat — boot and the one loop. Input is read every frame,
// the clock advances in real seconds, and the renderer paints what is there.
// The game moves between four screens: title, play, win, lose. The world
// owns the screen — the loop only watches it change, so a win or a loss
// reached any way (a click, the clock, a test hook) is always honoured.
//
// ?seed=N fixes the night (stars, gull). ?shot=start|play|trade|end|lose
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
// window.__biscuit exposes the world for play-testing: state, clickHotspot,
// hotspotAt, and the canvas.
import { CLOCK_START_SECONDS, VIEW } from './config.js';
import { createRandom } from './random.js';
import { EVENT_HINT, EVENT_LOSE, EVENT_STEP, EVENT_WIN, SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, createWorld } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261207;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

window.__biscuit = { world, canvas, state: world.state };

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, world.clockLabel(), 1.7);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let last = performance.now();
  let shownScreen = world.state.screen;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.start();
    announce('Playing. The lamp must be lit before 4:00.');
  }

  function restart() {
    world.reset();
    announce('Biscuit, Lighthouse Cat. Click to start.');
  }

  // The world owns the screen; notice when it changes and react once.
  function noticeScreenChange() {
    const now = world.state.screen;
    if (now === shownScreen) return;
    if (now === SCREEN_WIN) {
      audio.win();
      announce('The lamp is lit. You win.');
    } else if (now === SCREEN_LOSE) {
      audio.lose();
      announce('The tide came in. Game over.');
    }
    shownScreen = now;
  }

  function handleQueued() {
    const q = input.takeQueued();
    if (!q) return;
    const screen = world.state.screen;
    if (q === 'start' && screen === SCREEN_TITLE) {
      audio.click();
      startGame();
      return;
    }
    if (q === 'restart' && (screen === SCREEN_WIN || screen === SCREEN_LOSE)) {
      audio.click();
      restart();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const events = world.clickHotspot(q);
    if (events & EVENT_STEP) audio.step();
    else if (events & EVENT_HINT) audio.hint();
    else if (events) audio.click();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    handleQueued();
    const screen = world.state.screen;
    renderer.setHover(screen === SCREEN_PLAY ? input.takeHover() : null);
    if (screen === SCREEN_PLAY) world.tick(dt);
    noticeScreenChange();
    renderer.draw(world.state, screen, world.clockLabel(), now / 1000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && world.state.screen === SCREEN_PLAY) {
      // The tide waits for no cat, not even a hidden tab: the clock keeps
      // running, which is the whole tension — so say so, and keep going.
      announce('The clock is still running.');
    }
  });

  announce('Biscuit, Lighthouse Cat. Click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
