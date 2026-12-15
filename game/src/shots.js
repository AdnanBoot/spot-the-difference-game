// Twin Tides — staged screenshot scenes for ?shot=start|play|end.
import { HEARTS } from "./config.js";

export function stageShot(name, world) {
  if (name === "start") {
    world.reset();
    world.startLevel(0);
    world.screen = "title";
    return true;
  }
  if (name === "play") {
    world.reset();
    world.startLevel(0);
    world.screen = "play";
    world.found = new Set([0, 2, 5]);
    world.score = 300;
    world.mistakes = 1;
    world.hearts = HEARTS - 1;
    world.timeLeft = 75;
    world.message = "Found: boat flag colour! +100";
    return true;
  }
  if (name === "end") {
    world.reset();
    world.startLevel(2);
    world.screen = "win";
    world.found = new Set([0, 1, 2, 3, 4, 5, 6]);
    world.score = 2450;
    world.timeLeft = 0;
    world.message = "You found them all! Time bonus +0";
    return true;
  }
  return false;
}
