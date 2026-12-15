// The game's rules and state, with no drawing and no browser in it: the level, the
// found differences, hearts, timer and score. tap() takes panel-local coordinates
// and returns what happened as bit flags, so the caller can react (and play a
// sound) without the world knowing about screens. Nothing here allocates after
// createWorld returns, except the small flash object a tap replaces.

import { DIFFS_PER_LEVEL, FIND_POINTS, HEARTS, HINT_COST, LEVEL_TIME } from './config.js';
import { LEVELS } from './scene.js';

export const EVENT_FOUND = 1;
export const EVENT_WRONG = 2;
export const EVENT_LEVEL = 4;
export const EVENT_OVER = 8;
export const EVENT_WIN = 16;

export function createWorld() {
  const state = {
    level: 0,
    found: [],
    mistakes: 0,
    hearts: HEARTS,
    score: 0,
    timeLeft: LEVEL_TIME,
    elapsed: 0,
    hint: -1,
    hintUntil: 0,
    flash: null,
    levelClear: false,
    over: false,
    won: false,
    done: false,
  };

  function startLevel(index) {
    state.level = index;
    state.found = new Array(DIFFS_PER_LEVEL).fill(false);
    state.timeLeft = LEVEL_TIME;
    state.elapsed = 0;
    state.hint = -1;
    state.flash = null;
    state.levelClear = false;
  }

  function reset() {
    state.score = 0;
    state.mistakes = 0;
    state.hearts = HEARTS;
    state.over = false;
    state.won = false;
    state.done = false;
    startLevel(0);
  }

  function foundCount() {
    let count = 0;
    for (let i = 0; i < state.found.length; i += 1) if (state.found[i]) count += 1;
    return count;
  }

  function remaining() {
    return DIFFS_PER_LEVEL - foundCount();
  }

  /** A tap at panel-local (x, y): a found difference, or a wrong tap costing a heart. */
  function tap(x, y) {
    if (state.done || state.levelClear) return 0;
    const diffs = LEVELS[state.level].diffs;
    for (let i = 0; i < diffs.length; i += 1) {
      if (state.found[i]) continue;
      const d = diffs[i];
      const dx = x - d.x;
      const dy = y - d.y;
      if (dx * dx + dy * dy <= d.r * d.r) {
        state.found[i] = true;
        state.score += FIND_POINTS;
        state.flash = { x: d.x, y: d.y, kind: 'good', until: state.elapsed + 0.7 };
        if (foundCount() === DIFFS_PER_LEVEL) {
          state.levelClear = true;
          state.score += Math.round(state.timeLeft) * 2;
          return EVENT_FOUND | EVENT_LEVEL;
        }
        return EVENT_FOUND;
      }
    }
    state.mistakes += 1;
    state.hearts -= 1;
    state.flash = { x, y, kind: 'bad', until: state.elapsed + 0.7 };
    if (state.hearts <= 0) {
      state.over = true;
      state.done = true;
      return EVENT_WRONG | EVENT_OVER;
    }
    return EVENT_WRONG;
  }

  /** Reveal one unfound difference for three seconds; costs HINT_COST points. */
  function hint() {
    if (state.done || state.levelClear) return false;
    for (let i = 0; i < state.found.length; i += 1) {
      if (!state.found[i]) {
        state.hint = i;
        state.hintUntil = state.elapsed + 3;
        state.score = Math.max(0, state.score - HINT_COST);
        return true;
      }
    }
    return false;
  }

  function step(dt) {
    if (state.done || state.levelClear) return 0;
    state.elapsed += dt;
    state.timeLeft = Math.max(0, state.timeLeft - dt);
    if (state.hint >= 0 && state.elapsed > state.hintUntil) state.hint = -1;
    if (state.timeLeft <= 0) {
      state.over = true;
      state.done = true;
      return EVENT_OVER;
    }
    return 0;
  }

  /** After a cleared level: move on, or win when the last level is done. */
  function nextLevel() {
    if (state.level + 1 >= LEVELS.length) {
      state.won = true;
      state.done = true;
      return EVENT_WIN;
    }
    startLevel(state.level + 1);
    return 0;
  }

  reset();
  return { state, reset, startLevel, tap, hint, step, nextLevel, foundCount, remaining };
}
