// Twin Tides — boot and fixed-step game loop.
import { BEST_KEY, STEP } from "./config.js";
import { createWorld, EVENT_FOUND, EVENT_LEVEL, EVENT_OVER, EVENT_WIN, EVENT_WRONG } from "./world.js";
import { createRenderer } from "./render.js";
import { attachInput } from "./input.js";
import { createSound } from "./sound.js";
import { stageShot } from "./shots.js";

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY)) || 0;
  } catch (e) {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(score));
  } catch (e) {
    // storage unavailable (hosted sandbox) — best score is best-effort only.
  }
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get("seed") || "1") || 1;
  const shot = params.get("shot") || "";
  const canvas = document.getElementById("game");
  const status = document.getElementById("status");
  const world = createWorld(seed);
  world.best = loadBest();
  const renderer = createRenderer(canvas);
  const sound = createSound();

  function announce(text) {
    if (status) status.textContent = text;
  }

  function handleEvents(events) {
    if (events & EVENT_FOUND) {
      sound.found();
      announce(world.message);
    }
    if (events & EVENT_WRONG) {
      sound.wrong();
      announce(world.message);
    }
    if (events & EVENT_LEVEL) {
      sound.level();
      announce(world.message);
    }
    if (events & EVENT_WIN) {
      sound.win();
      announce(world.message);
      if (world.score > world.best) {
        world.best = world.score;
        saveBest(world.best);
      }
    }
    if (events & EVENT_OVER) {
      sound.over();
      announce(world.message);
      if (world.score > world.best) {
        world.best = world.score;
        saveBest(world.best);
      }
    }
  }

  if (shot && stageShot(shot, world)) {
    // Screenshot mode: paint twice, then signal readiness.
    renderer.draw(world, world.best);
    renderer.draw(world, world.best);
    window.__shotReady = true;
    return;
  }

  const input = attachInput(canvas, {
    onTap(fx, fy) {
      sound.unlock();
      if (world.screen === "title") {
        world.start();
        announce("Level 1: Harbor Morning. Find 7 differences!");
        return;
      }
      if (world.screen === "clear") {
        world.nextLevel();
        return;
      }
      if (world.screen === "over" || world.screen === "win") {
        world.start();
        return;
      }
      handleEvents(world.tap(fx, fy));
    },
  });

  let last = performance.now();
  let acc = 0;

  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= STEP) {
      acc -= STEP;
      const over = world.step(STEP);
      if (over & EVENT_OVER) handleEvents(over);
    }
    const flags = input.takeFlags();
    if (flags.confirm) {
      sound.unlock();
      if (world.screen === "title" || world.screen === "over" || world.screen === "win") {
        world.start();
        announce("Level 1: Harbor Morning. Find 7 differences!");
      } else if (world.screen === "clear") {
        world.nextLevel();
      } else if (world.screen === "paused") {
        world.screen = "play";
      }
    }
    if (flags.pause) {
      if (world.screen === "play") world.screen = "paused";
      else if (world.screen === "paused") world.screen = "play";
    }
    if (flags.hint) {
      if (world.hint()) {
        sound.hint();
        announce(world.message);
      }
    }
    renderer.draw(world, world.best);
    requestAnimationFrame(frame);
  }

  renderer.draw(world, world.best);
  requestAnimationFrame(frame);
}

boot();
