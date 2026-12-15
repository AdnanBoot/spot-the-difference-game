// Twin Tides — canvas renderer: HUD, both picture panels, overlays.
import { FIELD, FONT, HUD_HEIGHT, PALETTE, PANEL, BOTTOM_HEIGHT } from "./config.js";
import { panelAt } from "./world.js";

function mmss(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const rest = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPanelFrame(ctx, x) {
  ctx.fillStyle = PALETTE.panelFrame;
  ctx.fillRect(x - 4, PANEL.top - 4, PANEL.width + 8, PANEL.height + 8);
}

function drawPanelLabel(ctx, x, label) {
  ctx.fillStyle = "rgba(13, 33, 55, 0.85)";
  roundRect(ctx, x + 10, PANEL.top + 10, 118, 34, 8);
  ctx.fill();
  ctx.font = FONT.panelLabel;
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + 69, PANEL.top + 28);
}

function drawFoundMarkers(ctx, world, panelX) {
  const level = world.level;
  let n = 0;
  for (const i of world.found) {
    n += 1;
    const d = level.diffs[i];
    const cx = panelX + d.x;
    const cy = PANEL.top + d.y;
    ctx.beginPath();
    ctx.arc(cx, cy, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.green;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + d.r * 0.7, cy - d.r * 0.7, 14, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.green;
    ctx.fill();
    ctx.font = "bold 16px Georgia, serif";
    ctx.fillStyle = "#06281d";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(n), cx + d.r * 0.7, cy - d.r * 0.7);
  }
}

function drawHintRing(ctx, world, panelX) {
  if (world.hintIndex < 0) return;
  const d = world.level.diffs[world.hintIndex];
  const pulse = 1 + 0.12 * Math.sin(world.elapsed * 8);
  const cx = panelX + d.x;
  const cy = PANEL.top + d.y;
  ctx.beginPath();
  ctx.arc(cx, cy, d.r * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 8]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawWrongMark(ctx, world) {
  const mark = world.wrongMark;
  if (!mark) return;
  ctx.strokeStyle = PALETTE.red;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(mark.x - 14, mark.y - 14);
  ctx.lineTo(mark.x + 14, mark.y + 14);
  ctx.moveTo(mark.x + 14, mark.y - 14);
  ctx.lineTo(mark.x - 14, mark.y + 14);
  ctx.stroke();
}

function drawHud(ctx, world, best) {
  ctx.fillStyle = PALETTE.hud;
  ctx.fillRect(0, 0, FIELD.width, HUD_HEIGHT);
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillStyle = PALETTE.accent;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Twin Tides", 24, 36);
  ctx.font = FONT.hudSmall;
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText(`Level ${world.levelIndex + 1}: ${world.level.name}`, 250, 36);
  // timer bar + clock
  const barX = 560;
  const barW = 220;
  const frac = Math.max(0, world.timeLeft / 120);
  ctx.fillStyle = "#1d3557";
  roundRect(ctx, barX, 22, barW, 16, 8);
  ctx.fill();
  ctx.fillStyle = frac > 0.25 ? PALETTE.teal : PALETTE.red;
  if (frac > 0) {
    roundRect(ctx, barX, 22, barW * frac, 16, 8);
    ctx.fill();
  }
  ctx.font = FONT.hud;
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText(mmss(world.timeLeft), barX + barW + 14, 36);
  // hearts
  let hearts = "";
  for (let i = 0; i < 3; i++) hearts += i < world.hearts ? "♥ " : "♡ ";
  ctx.fillStyle = PALETTE.coral;
  ctx.fillText(hearts, 890, 36);
  // score + counter
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = "right";
  ctx.fillText(`Score ${world.score}`, 1140, 24);
  ctx.font = FONT.hudSmall;
  ctx.fillStyle = PALETTE.accent;
  ctx.fillText(
    `Found ${world.foundCount()}/${world.level.diffs.length} · ${world.remaining()} left`,
    1140,
    52,
  );
  ctx.textAlign = "left";
  if (best > 0) {
    ctx.font = FONT.small;
    ctx.fillStyle = "#9db8cc";
    ctx.fillText(`Best ${best}`, 1180, 36);
  }
}

function drawBottomBar(ctx, world) {
  const y = FIELD.height - BOTTOM_HEIGHT;
  ctx.fillStyle = PALETTE.bottomBar;
  ctx.fillRect(0, y, FIELD.width, BOTTOM_HEIGHT);
  ctx.font = FONT.hudSmall;
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const hint = "Click a difference · H = hint (-50) · P = pause · Space = start / next";
  ctx.fillText(hint, FIELD.width / 2, y + 18);
  if (world.message) {
    ctx.fillStyle = PALETTE.accent;
    ctx.fillText(world.message, FIELD.width / 2, y + 40);
  }
}

function drawOverlay(ctx, title, lines, accent) {
  ctx.fillStyle = "rgba(6, 18, 32, 0.72)";
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.font = FONT.title;
  ctx.fillStyle = accent || PALETTE.accent;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, FIELD.width / 2, 250);
  ctx.font = FONT.body;
  ctx.fillStyle = PALETTE.hudText;
  lines.forEach((line, i) => {
    ctx.fillText(line, FIELD.width / 2, 330 + i * 34);
  });
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");

  function drawPanels(world) {
    drawPanelFrame(ctx, PANEL.leftX);
    drawPanelFrame(ctx, PANEL.rightX);
    for (const [panelX, variant, label] of [
      [PANEL.leftX, 0, "Picture A"],
      [PANEL.rightX, 1, "Picture B"],
    ]) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(panelX, PANEL.top, PANEL.width, PANEL.height);
      ctx.clip();
      ctx.translate(panelX, PANEL.top);
      world.level.draw(ctx, variant);
      ctx.restore();
      drawFoundMarkers(ctx, world, panelX);
      drawHintRing(ctx, world, panelX);
      drawPanelLabel(ctx, panelX, label);
    }
    drawWrongMark(ctx, world);
  }

  function draw(world, best) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = "#0b1626";
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    drawHud(ctx, world, best);
    drawPanels(world);
    drawBottomBar(ctx, world);
    if (world.screen === "title") {
      drawOverlay(ctx, "Twin Tides", [
        "Spot the 7 differences between Picture A and Picture B.",
        "Three tide-soaked scenes. 120 seconds a level. 3 hearts a level.",
        "Click a difference to ring it · H for a hint · P to pause",
        "Press Space or click to start",
        best > 0 ? `Best score: ${best}` : "No best score yet — set one!",
      ]);
    } else if (world.screen === "paused") {
      drawOverlay(ctx, "Paused", ["Take a breath. The tide waits.", "Press P or Space to keep playing"]);
    } else if (world.screen === "clear") {
      drawOverlay(ctx, "Level Clear!", [
        `All 7 differences found in ${world.level.name}.`,
        `Score: ${world.score}`,
        "Press Space for the next level",
      ], PALETTE.green);
    } else if (world.screen === "over") {
      drawOverlay(ctx, "Game Over", [
        world.message,
        `Level ${world.levelIndex + 1} · Score: ${world.score}`,
        best > 0 ? `Best score: ${best}` : "",
        "Press Space to try again",
      ], PALETTE.coral);
    } else if (world.screen === "win") {
      drawOverlay(ctx, "You Found Them All!", [
        "Every difference across all three tides — well spotted!",
        `Final score: ${world.score}`,
        best > 0 ? `Best score: ${best}` : "",
        "Press Space to play again",
      ], PALETTE.green);
    }
  }

  function toField(clientX, clientY, cssW, cssH) {
    return {
      x: (clientX * FIELD.width) / cssW,
      y: (clientY * FIELD.height) / cssH,
    };
  }

  return { draw, toField, panelAt };
}
