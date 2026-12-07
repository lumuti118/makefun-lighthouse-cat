// The screenshot scenes behind ?shot=start|play|trade|end. Each one sets the
// real world to that moment by playing the real rules — no staged pixels —
// so every screenshot is what a short game really looks like, and the same
// seed always gives the same frame.
import { SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

function playTo(world, actions) {
  world.reset();
  world.start();
  for (const id of actions) world.clickHotspot(id);
}

// Set `world` to the named scene and return the screen to draw over it.
export function stageShot(name, world) {
  if (name === 'play') {
    playTo(world, ['key', 'tin']);
    world.state.clock = 96;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'trade') {
    playTo(world, ['key', 'tin', 'lens']);
    world.state.clock = 74;
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    playTo(world, ['key', 'tin', 'lens', 'lens', 'lens']);
    world.state.clock = 41;
    return { screen: SCREEN_WIN };
  }
  if (name === 'lose') {
    playTo(world, ['key']);
    world.state.clock = 0;
    world.state.screen = SCREEN_LOSE;
    world.say({ speaker: 'OLD TOM', text: 'The tide came in, and the lamp stayed dark. Even ghosts hate this part.' });
    return { screen: SCREEN_LOSE };
  }
  world.reset();
  return { screen: SCREEN_TITLE };
}
