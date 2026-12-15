// Twin Tides — keyboard + pointer input, one-shot flags taken once.
import { FIELD } from "./config.js";

export function attachInput(canvas, handlers) {
  const flags = { confirm: false, pause: false, hint: false };

  function onKeyDown(event) {
    if (event.code === "Space" || event.code === "Enter") {
      flags.confirm = true;
      event.preventDefault();
    } else if (event.code === "KeyP" || event.code === "Escape") {
      flags.pause = true;
      event.preventDefault();
    } else if (event.code === "KeyH") {
      flags.hint = true;
    }
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const fx = ((event.clientX - rect.left) * FIELD.width) / rect.width;
    const fy = ((event.clientY - rect.top) * FIELD.height) / rect.height;
    handlers.onTap(fx, fy);
  }

  window.addEventListener("keydown", onKeyDown);
  canvas.addEventListener("pointerdown", onPointerDown);

  return {
    takeFlags() {
      const taken = { confirm: flags.confirm, pause: flags.pause, hint: flags.hint };
      flags.confirm = false;
      flags.pause = false;
      flags.hint = false;
      return taken;
    },
  };
}
