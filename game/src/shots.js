// The screenshot scenes behind ?shot=start|play|end. Each one stages a real state
// of the game — no mock frame, the same world the player plays — so the shot is
// what a short game really looks like, and the same seed always gives the same
// frame. play shows three differences already ringed, four still unfound, and
// the counter reading "4 left"; end shows the win panel with all three shores done.

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'play') {
    for (const i of [0, 2, 5]) state.found[i] = true;
    state.score = 300;
    state.mistakes = 1;
    state.hearts = 2;
    state.timeLeft = 75;
    state.elapsed = 45;
    return { screen: SCREEN_PLAY, best: 1250 };
  }
  if (name === 'end') {
    world.startLevel(2);
    state.found.fill(true);
    state.score = 2450;
    state.won = true;
    state.done = true;
    return { screen: SCREEN_WIN, best: 2450 };
  }
  return { screen: SCREEN_TITLE, best: 1250 };
}
