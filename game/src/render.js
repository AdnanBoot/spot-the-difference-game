// Drawing only: the world's state and the current screen in, pixels out. The
// 1280x720 playfield is scaled to fit the window and centred, the margin filled
// with the backdrop colour. Two panels side by side, each one painted by the
// level's scene with its own variant, so the differences sit in the same place
// on both pictures. Flat shapes and canvas text; text that holds a number is
// rebuilt only when the number changes, so a frame allocates nothing.

import { FIELD, FONT, HEARTS, LEVEL_TIME, PALETTE, PANEL } from './config.js';
import { LEVELS } from './scene.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

const HUD_H = 72;
const BOTTOM_H = 56;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('Score ');
  const foundLabel = cachedLabel('');
  const bestLabel = cachedLabel('Best ');
  const finalLabel = cachedLabel('Score ');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function heart(x, y, s, fill) {
    context.fillStyle = fill;
    context.beginPath();
    context.moveTo(x, y + s * 0.9);
    context.bezierCurveTo(x - s, y + s * 0.1, x - s * 0.5, y - s * 0.8, x, y - s * 0.15);
    context.bezierCurveTo(x + s * 0.5, y - s * 0.8, x + s, y + s * 0.1, x, y + s * 0.9);
    context.fill();
  }

  function drawHud(state, screen) {
    context.fillStyle = PALETTE.hud;
    context.fillRect(0, 0, FIELD.width, HUD_H);
    context.textBaseline = 'top';
    text('Twin Tides', 24, 14, 30, PALETTE.accent, 'left');
    text('Spot the Difference', 24, 46, 15, PALETTE.muted, 'left');
    const level = LEVELS[state.level];
    text(level.name, 330, 18, 24, PALETTE.text, 'left');
    text(level.tag, 330, 48, 14, PALETTE.muted, 'left');
    // Timer bar.
    const barX = 560;
    const barW = 220;
    context.fillStyle = PALETTE.panel;
    context.fillRect(barX, 22, barW, 14);
    const frac = state.timeLeft / LEVEL_TIME;
    context.fillStyle = frac > 0.35 ? PALETTE.good : PALETTE.bad;
    context.fillRect(barX, 22, Math.max(0, barW * frac), 14);
    const secs = Math.ceil(state.timeLeft);
    text(`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, barX + barW / 2, 40, 15, PALETTE.text, 'center');
    // Hearts.
    for (let i = 0; i < HEARTS; i += 1) {
      heart(830 + i * 30, 30, 11, i < state.hearts ? '#f87171' : '#3a4763');
    }
    text(scoreLabel(state.score), 960, 18, 24, PALETTE.text, 'left');
    const left = LEVELS[state.level].diffs.length - state.found.filter(Boolean).length;
    const found = state.found.filter(Boolean).length;
    text(`Found ${found}/${state.found.length} · ${left} left`, 960, 48, 15, left === 0 ? PALETTE.good : PALETTE.accent, 'left');
  }

  function drawMarker(x, y, index, elapsed) {
    context.strokeStyle = PALETTE.ring;
    context.lineWidth = 4;
    context.beginPath();
    context.arc(x, y, 26, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = PALETTE.ring;
    context.beginPath();
    context.arc(x, y, 11, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#ffffff';
    context.font = `bold 13px ${FONT}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(String(index + 1), x, y + 0.5);
    context.textBaseline = 'alphabetic';
  }

  function drawPanel(state, variant, screen, best) {
    const px = variant === 0 ? PANEL.leftX : PANEL.rightX;
    const level = LEVELS[state.level];
    context.save();
    context.beginPath();
    context.rect(px, PANEL.top, PANEL.width, PANEL.height);
    context.clip();
    context.translate(px, PANEL.top);
    level.draw(context, variant);
    // Markers on every difference already found, on both pictures.
    for (let i = 0; i < state.found.length; i += 1) {
      if (state.found[i]) drawMarker(level.diffs[i].x, level.diffs[i].y, i, state.elapsed);
    }
    // Hint: a pulsing amber ring around one unfound difference.
    if (state.hint >= 0 && screen === SCREEN_PLAY) {
      const d = level.diffs[state.hint];
      const pulse = 30 + Math.sin(state.elapsed * 6) * 4;
      context.strokeStyle = PALETTE.accent;
      context.lineWidth = 3;
      context.setLineDash([8, 6]);
      context.beginPath();
      context.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
    }
    // Wrong-tap flash: a red X where the tap landed, on both pictures.
    if (state.flash && state.elapsed < state.flash.until) {
      const f = state.flash;
      if (f.kind === 'bad') {
        context.strokeStyle = PALETTE.bad;
        context.lineWidth = 5;
        context.lineCap = 'round';
        context.beginPath();
        context.moveTo(f.x - 14, f.y - 14);
        context.lineTo(f.x + 14, f.y + 14);
        context.moveTo(f.x + 14, f.y - 14);
        context.lineTo(f.x - 14, f.y + 14);
        context.stroke();
      }
    }
    context.restore();
    // Frame and picture chip.
    context.strokeStyle = PALETTE.frame;
    context.lineWidth = 3;
    context.strokeRect(px, PANEL.top, PANEL.width, PANEL.height);
    context.fillStyle = PALETTE.chip;
    context.fillRect(px + 10, PANEL.top + 10, 108, 28);
    context.textBaseline = 'top';
    text(variant === 0 ? 'Picture A' : 'Picture B', px + 64, PANEL.top + 15, 16, PALETTE.text, 'center');
  }

  function drawBottom(state) {
    context.fillStyle = PALETTE.hud;
    context.fillRect(0, FIELD.height - BOTTOM_H, FIELD.width, BOTTOM_H);
    context.textBaseline = 'top';
    text('Click a difference on either picture · H = hint (−50) · P = pause · Space = start', 24, FIELD.height - 38, 16, PALETTE.muted, 'left');
    for (let i = 0; i < LEVELS.length; i += 1) {
      context.fillStyle = i < state.level ? PALETTE.good : i === state.level ? PALETTE.accent : PALETTE.panel;
      context.beginPath();
      context.arc(FIELD.width - 120 + i * 28, FIELD.height - 28, 8, 0, Math.PI * 2);
      context.fill();
    }
    text(`Level ${state.level + 1}/3`, FIELD.width - 200, FIELD.height - 38, 16, PALETTE.muted, 'right');
  }

  function drawOverlay(title, lines, prompt, accent) {
    const width = 640;
    const height = 150 + lines.length * 36;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(10,14,24,0.72)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, width, height);
    context.strokeStyle = PALETTE.frame;
    context.lineWidth = 2;
    context.strokeRect(x, y, width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 72, 44, accent || PALETTE.text, 'center');
    for (let i = 0; i < lines.length; i += 1) {
      text(lines[i], FIELD.width / 2, y + 122 + i * 36, 21, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 36, 22, PALETTE.accent, 'center');
  }

  /** Paint one frame: HUD, both pictures, bottom bar, then a panel for the screen. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawHud(state, screen);
    drawPanel(state, 0, screen, best);
    drawPanel(state, 1, screen, best);
    drawBottom(state);
    if (screen === SCREEN_TITLE) {
      drawOverlay('Twin Tides', ['Two pictures, seven differences. Find them all', 'before the timer runs out — three wrong taps', 'cost you the level. Best score: ' + best], 'Press Space or click to play');
    } else if (screen === SCREEN_PAUSED) {
      drawOverlay('Paused', ['The tide will wait for you.'], 'Press P to resume');
    } else if (screen === SCREEN_OVER) {
      drawOverlay('Out of time — or hearts', [finalLabel(state.score), bestLabel(best)], 'Press Space to try again');
    } else if (screen === SCREEN_WIN) {
      drawOverlay('You found them all!', [finalLabel(state.score), bestLabel(best), 'Three shores, twenty-one differences.'], 'Press Space to play again');
    } else if (state.levelClear && screen === SCREEN_PLAY) {
      const bonus = Math.round(state.timeLeft) * 2;
      const last = state.level + 1 >= LEVELS.length;
      drawOverlay(last ? 'Last shore cleared!' : 'Level clear!', [`Time bonus +${bonus}`, `Score ${state.score}`], last ? 'Press Space for the final tally' : 'Press Space for the next shore');
    }
  }

  /** CSS-pixel tap → field coordinates, using the canvas's own box. */
  function toField(clientX, clientY, cssW, cssH) {
    const scaleX = FIELD.width / cssW;
    const scaleY = FIELD.height / cssH;
    return { x: clientX * scaleX, y: clientY * scaleY };
  }

  /** Field coordinates → which picture (if any) and panel-local coordinates. */
  function panelAt(fx, fy) {
    if (fy < PANEL.top || fy > PANEL.top + PANEL.height) return null;
    if (fx >= PANEL.leftX && fx <= PANEL.leftX + PANEL.width) {
      return { panel: 0, x: fx - PANEL.leftX, y: fy - PANEL.top };
    }
    if (fx >= PANEL.rightX && fx <= PANEL.rightX + PANEL.width) {
      return { panel: 1, x: fx - PANEL.rightX, y: fy - PANEL.top };
    }
    return null;
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, toField, panelAt };
}
