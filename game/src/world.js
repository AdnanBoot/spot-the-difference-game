// Twin Tides — game state and rules. No DOM here, so the logic is testable.
import {
  DIFFS_PER_LEVEL,
  HEARTS,
  HINT_COST,
  FIND_POINTS,
  LEVEL_TIME,
  PANEL,
  TIME_BONUS_PER_SECOND,
} from "./config.js";
import { LEVELS } from "./scene.js";

export const EVENT_FOUND = 1;
export const EVENT_WRONG = 2;
export const EVENT_LEVEL = 4;
export const EVENT_OVER = 8;
export const EVENT_WIN = 16;

export function panelAt(fx, fy) {
  if (fy < PANEL.top || fy > PANEL.top + PANEL.height) return null;
  if (fx >= PANEL.leftX && fx <= PANEL.leftX + PANEL.width) {
    return { panel: 0, x: fx - PANEL.leftX, y: fy - PANEL.top };
  }
  if (fx >= PANEL.rightX && fx <= PANEL.rightX + PANEL.width) {
    return { panel: 1, x: fx - PANEL.rightX, y: fy - PANEL.top };
  }
  return null;
}

export function createWorld(seed = 1) {
  const world = {
    seed,
    screen: "title",
    levelIndex: 0,
    level: LEVELS[0],
    found: new Set(),
    score: 0,
    hearts: HEARTS,
    timeLeft: LEVEL_TIME,
    elapsed: 0,
    mistakes: 0,
    hintIndex: -1,
    hintUntil: 0,
    wrongMark: null,
    best: 0,
    message: "",

    reset() {
      this.screen = "title";
      this.levelIndex = 0;
      this.level = LEVELS[0];
      this.found = new Set();
      this.score = 0;
      this.hearts = HEARTS;
      this.timeLeft = LEVEL_TIME;
      this.elapsed = 0;
      this.mistakes = 0;
      this.hintIndex = -1;
      this.hintUntil = 0;
      this.wrongMark = null;
      this.message = "";
    },

    start() {
      this.reset();
      this.startLevel(0);
      this.screen = "play";
    },

    startLevel(i) {
      this.levelIndex = i;
      this.level = LEVELS[i];
      this.found = new Set();
      this.hearts = HEARTS;
      this.timeLeft = LEVEL_TIME;
      this.hintIndex = -1;
      this.hintUntil = 0;
      this.wrongMark = null;
      this.message = "";
    },

    foundCount() {
      return this.found.size;
    },

    remaining() {
      return DIFFS_PER_LEVEL - this.found.size;
    },

    tap(fx, fy) {
      if (this.screen !== "play") return 0;
      const hit = panelAt(fx, fy);
      if (!hit) return 0;
      for (let i = 0; i < this.level.diffs.length; i++) {
        if (this.found.has(i)) continue;
        const d = this.level.diffs[i];
        const dx = hit.x - d.x;
        const dy = hit.y - d.y;
        if (dx * dx + dy * dy <= (d.r + 10) * (d.r + 10)) {
          this.found.add(i);
          this.score += FIND_POINTS;
          this.message = `Found: ${d.label}! +${FIND_POINTS}`;
          if (this.found.size >= DIFFS_PER_LEVEL) {
            const bonus = Math.round(this.timeLeft) * TIME_BONUS_PER_SECOND;
            this.score += bonus;
            if (this.levelIndex >= LEVELS.length - 1) {
              this.screen = "win";
              this.message = `You found them all! Time bonus +${bonus}`;
              return EVENT_FOUND | EVENT_WIN;
            }
            this.screen = "clear";
            this.message = `Level clear! Time bonus +${bonus}`;
            return EVENT_FOUND | EVENT_LEVEL;
          }
          return EVENT_FOUND;
        }
      }
      this.hearts -= 1;
      this.mistakes += 1;
      this.wrongMark = { x: fx, y: fy, until: this.elapsed + 0.8 };
      this.message = "Not a difference — one heart lost!";
      if (this.hearts <= 0) {
        this.screen = "over";
        return EVENT_WRONG | EVENT_OVER;
      }
      return EVENT_WRONG;
    },

    hint() {
      if (this.screen !== "play") return false;
      const remaining = this.level.diffs
        .map((d, i) => i)
        .filter((i) => !this.found.has(i));
      if (remaining.length === 0) return false;
      this.hintIndex = remaining[0];
      this.hintUntil = this.elapsed + 3;
      this.score = Math.max(0, this.score - HINT_COST);
      this.message = `Hint: look near the ring! -${HINT_COST} points`;
      return true;
    },

    nextLevel() {
      if (this.screen !== "clear") return;
      this.startLevel(this.levelIndex + 1);
      this.screen = "play";
    },

    step(dt) {
      this.elapsed += dt;
      if (this.screen !== "play") return 0;
      this.timeLeft -= dt;
      if (this.hintIndex >= 0 && this.elapsed > this.hintUntil) {
        this.hintIndex = -1;
      }
      if (this.wrongMark && this.elapsed > this.wrongMark.until) {
        this.wrongMark = null;
      }
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.screen = "over";
        this.message = "Time ran out!";
        return EVENT_OVER;
      }
      return 0;
    },
  };
  return world;
}
