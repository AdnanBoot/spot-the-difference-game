// Twin Tides — the three hand-drawn scenes.
// Every level draws its base picture identically, then applies its 7
// differences: variant 0 paints the left picture, variant 1 the right one.
// Panel coordinates are 580 x 560, origin at the panel's top-left corner.
import { createRandom, range } from "./random.js";

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function text(ctx, str, x, y, font, fill, align = "center") {
  ctx.font = font;
  ctx.fillStyle = fill;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function seagull(ctx, x, y, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - 14, y);
  ctx.quadraticCurveTo(x - 6, y - 10, x, y);
  ctx.quadraticCurveTo(x + 6, y - 10, x + 14, y);
  ctx.stroke();
}

function cloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  ellipse(ctx, x, y, 34 * scale, 18 * scale, color);
  ellipse(ctx, x - 24 * scale, y + 6 * scale, 22 * scale, 13 * scale, color);
  ellipse(ctx, x + 26 * scale, y + 6 * scale, 24 * scale, 14 * scale, color);
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function starfish(ctx, x, y, r, color) {
  star(ctx, x, y, r, color);
  circle(ctx, x, y, r * 0.28, "#ff8fa3");
}

function fish(ctx, x, y, color, flip) {
  const dir = flip ? -1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ellipse(ctx, 0, 0, 26, 14, color);
  poly(ctx, [[-24, 0], [-38, -12], [-38, 12]], color);
  circle(ctx, 12, -3, 3, "#10243a");
  ctx.restore();
}

function coralBranch(ctx, x, y, h, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x - 8, y - h * 0.55, x + 2, y - h);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y - h * 0.4);
  ctx.quadraticCurveTo(x - 22, y - h * 0.6, x - 30, y - h * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x, y - h * 0.5);
  ctx.quadraticCurveTo(x + 22, y - h * 0.7, x + 28, y - h * 0.95);
  ctx.stroke();
}

function seaweedBlade(ctx, x, y, h, lean, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean, y - h * 0.5, x + lean * 1.6, y - h);
  ctx.stroke();
}

function bubble(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.25, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.fill();
}

// ---------------------------------------------------------------- level 1
const harborDiffs = [
  {
    x: 435, y: 62, r: 30, label: "third seagull",
    draw(ctx, v) { if (v === 0) seagull(ctx, 435, 62, "#2b3a4a"); },
  },
  {
    x: 90, y: 80, r: 34, label: "sun rays",
    draw(ctx, v) {
      if (v !== 0) return;
      ctx.strokeStyle = "#f4a900";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(90 + Math.cos(a) * 48, 80 + Math.sin(a) * 48);
        ctx.lineTo(90 + Math.cos(a) * 62, 80 + Math.sin(a) * 62);
        ctx.stroke();
      }
    },
  },
  {
    x: 316, y: 292, r: 30, label: "boat flag colour",
    draw(ctx, v) {
      ctx.strokeStyle = "#5b3a1e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(316, 292);
      ctx.lineTo(316, 252);
      ctx.stroke();
      poly(ctx, [[316, 252], [316, 268], [344, 260]], v === 0 ? "#e63946" : "#2a9d8f");
    },
  },
  {
    x: 120, y: 505, r: 30, label: "starfish",
    draw(ctx, v) { if (v === 0) starfish(ctx, 120, 505, 22, "#ff6b35"); },
  },
  {
    x: 512, y: 330, r: 30, label: "third coconut",
    draw(ctx, v) { if (v === 0) circle(ctx, 512, 330, 13, "#6b4226"); },
  },
  {
    x: 205, y: 495, r: 30, label: "bucket colour",
    draw(ctx, v) {
      const c = v === 0 ? "#ffd166" : "#43aa8b";
      poly(ctx, [[190, 478], [220, 478], [215, 512], [195, 512]], c);
      ctx.strokeStyle = "#5b3a1e";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(205, 478, 15, Math.PI, 0);
      ctx.stroke();
    },
  },
  {
    x: 300, y: 62, r: 32, label: "small cloud",
    draw(ctx, v) { if (v === 0) cloud(ctx, 300, 62, 0.62, "#ffffff"); },
  },
];

function drawHarbor(ctx, v) {
  const rng = createRandom(101);
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, "#8ecae6");
  sky.addColorStop(1, "#e0f4ff");
  rect(ctx, 0, 0, 580, 300, sky);
  circle(ctx, 90, 80, 40, "#ffd166");
  cloud(ctx, 180, 110, 1.0, "#ffffff");
  cloud(ctx, 470, 130, 0.9, "#ffffff");
  cloud(ctx, 60, 200, 0.7, "#f4fbff");
  seagull(ctx, 380, 48, "#2b3a4a");
  seagull(ctx, 415, 78, "#2b3a4a");
  const sea = ctx.createLinearGradient(0, 300, 0, 500);
  sea.addColorStop(0, "#219ebc");
  sea.addColorStop(1, "#023e8a");
  rect(ctx, 0, 300, 580, 200, sea);
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const wy = 330 + i * 28;
    ctx.beginPath();
    for (let x = 0; x <= 580; x += 20) {
      const yy = wy + Math.sin((x + i * 40) / 45) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  rect(ctx, 0, 500, 580, 60, "#e9c46a");
  for (let i = 0; i < 14; i++) {
    circle(ctx, range(rng, 10, 570), range(rng, 520, 550), range(rng, 2, 4), "#d9a441");
  }
  // sailboat
  poly(ctx, [[270, 330], [362, 330], [316, 300]], "#8d0801");
  poly(ctx, [[316, 296], [316, 210], [262, 296]], "#ffffff");
  poly(ctx, [[322, 296], [322, 226], [366, 296]], "#f4f1de");
  ctx.strokeStyle = "#5b3a1e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(316, 210);
  ctx.lineTo(316, 300);
  ctx.stroke();
  // palm tree
  ctx.strokeStyle = "#6b4226";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(500, 500);
  ctx.quadraticCurveTo(510, 420, 500, 350);
  ctx.stroke();
  ctx.strokeStyle = "#2d6a4f";
  ctx.lineWidth = 8;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i - 2) * 0.55;
    ctx.beginPath();
    ctx.moveTo(500, 350);
    ctx.quadraticCurveTo(
      500 + Math.cos(a) * 45, 350 + Math.sin(a) * 45,
      500 + Math.cos(a) * 78, 350 + Math.sin(a) * 78 + 18,
    );
    ctx.stroke();
  }
  circle(ctx, 488, 352, 12, "#6b4226");
  circle(ctx, 512, 356, 12, "#6b4226");
  // pebbles
  for (let i = 0; i < 8; i++) {
    ellipse(ctx, range(rng, 40, 540), range(rng, 530, 552), 6, 4, "#b08954");
  }
  for (const d of harborDiffs) d.draw(ctx, v);
}

// ---------------------------------------------------------------- level 2
const coralDiffs = [
  {
    x: 210, y: 150, r: 32, label: "fish colour",
    draw(ctx, v) { fish(ctx, 210, 150, v === 0 ? "#ff7b00" : "#7b2fbe", false); },
  },
  {
    x: 82, y: 268, r: 30, label: "extra bubbles",
    draw(ctx, v) {
      if (v !== 0) return;
      bubble(ctx, 74, 262, 9);
      bubble(ctx, 94, 278, 7);
    },
  },
  {
    x: 420, y: 470, r: 34, label: "treasure chest",
    draw(ctx, v) {
      rect(ctx, 386, 448, 68, 34, "#6b4226");
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 4;
      ctx.strokeRect(416, 448, 10, 34);
      if (v === 0) {
        poly(ctx, [[386, 448], [454, 448], [446, 424], [394, 424]], "#8b5a2b");
        circle(ctx, 404, 436, 6, "#ffd166");
        circle(ctx, 420, 432, 7, "#ffd166");
        circle(ctx, 436, 438, 6, "#ffd166");
        text(ctx, "$", 420, 462, "bold 18px Georgia, serif", "#ffd166");
      } else {
        rect(ctx, 386, 438, 68, 12, "#8b5a2b");
        circle(ctx, 420, 452, 6, "#ffd166");
      }
    },
  },
  {
    x: 344, y: 400, r: 30, label: "tall seaweed blade",
    draw(ctx, v) { if (v === 0) seaweedBlade(ctx, 344, 500, 150, 26, "#40916c"); },
  },
  {
    x: 520, y: 430, r: 34, label: "octopus arms",
    draw(ctx, v) {
      const arms = v === 0 ? 6 : 5;
      ctx.strokeStyle = "#b5179e";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      for (let i = 0; i < arms; i++) {
        const a = Math.PI * (0.15 + (i * 0.7) / Math.max(arms - 1, 1));
        ctx.beginPath();
        ctx.moveTo(520, 430);
        ctx.quadraticCurveTo(
          520 + Math.cos(a) * 26, 430 + Math.sin(a) * 26,
          520 + Math.cos(a) * 44, 430 + Math.sin(a) * 44 + 8,
        );
        ctx.stroke();
      }
      ellipse(ctx, 520, 408, 24, 28, "#c77dff");
      circle(ctx, 512, 402, 3, "#10243a");
      circle(ctx, 528, 402, 3, "#10243a");
    },
  },
  {
    x: 285, y: 510, r: 30, label: "shell colour",
    draw(ctx, v) {
      ctx.beginPath();
      ctx.arc(285, 510, 20, Math.PI, 0);
      ctx.fillStyle = v === 0 ? "#ff8fa3" : "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#e07a9a";
      ctx.lineWidth = 2;
      ctx.stroke();
    },
  },
  {
    x: 100, y: 500, r: 30, label: "red crab",
    draw(ctx, v) {
      if (v !== 0) return;
      ellipse(ctx, 100, 500, 22, 14, "#e63946");
      circle(ctx, 84, 488, 4, "#10243a");
      circle(ctx, 112, 488, 4, "#10243a");
      ctx.strokeStyle = "#e63946";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(80, 506);
      ctx.lineTo(66, 514);
      ctx.moveTo(120, 506);
      ctx.lineTo(134, 514);
      ctx.stroke();
    },
  },
];

function drawCoral(ctx, v) {
  const rng = createRandom(202);
  const water = ctx.createLinearGradient(0, 0, 0, 560);
  water.addColorStop(0, "#48cae4");
  water.addColorStop(0.6, "#0096c7");
  water.addColorStop(1, "#023e8a");
  rect(ctx, 0, 0, 580, 560, water);
  ctx.fillStyle = "rgba(255,255,220,0.14)";
  for (let i = 0; i < 3; i++) {
    const x = 120 + i * 160;
    poly(ctx, [[x, 0], [x + 60, 0], [x + 150, 560], [x + 60, 560]], "rgba(255,255,220,0.14)");
  }
  rect(ctx, 0, 500, 580, 60, "#e9c46a");
  for (let i = 0; i < 12; i++) {
    circle(ctx, range(rng, 10, 570), range(rng, 515, 550), range(rng, 2, 4), "#d9a441");
  }
  coralBranch(ctx, 60, 500, 110, "#ff70a6");
  coralBranch(ctx, 150, 500, 80, "#b5179e");
  coralBranch(ctx, 470, 500, 95, "#ff70a6");
  coralBranch(ctx, 540, 500, 70, "#7b2fbe");
  seaweedBlade(ctx, 300, 500, 120, -20, "#2d6a4f");
  seaweedBlade(ctx, 330, 500, 96, 18, "#40916c");
  seaweedBlade(ctx, 30, 500, 130, 14, "#2d6a4f");
  ellipse(ctx, 240, 520, 26, 14, "#8d99ae");
  ellipse(ctx, 180, 530, 20, 11, "#6c757d");
  ellipse(ctx, 500, 528, 22, 12, "#8d99ae");
  fish(ctx, 320, 110, "#ffd166", true);
  fish(ctx, 430, 200, "#06d6a0", false);
  fish(ctx, 150, 320, "#ffd166", false);
  bubble(ctx, 90, 220, 10);
  bubble(ctx, 110, 190, 7);
  bubble(ctx, 470, 120, 9);
  bubble(ctx, 250, 80, 6);
  for (const d of coralDiffs) d.draw(ctx, v);
}

// ---------------------------------------------------------------- level 3
const lighthouseDiffs = [
  {
    x: 470, y: 80, r: 34, label: "moon phase",
    draw(ctx, v) {
      circle(ctx, 470, 80, 30, "#f4f1de");
      if (v === 1) circle(ctx, 482, 74, 26, "#0b1626");
    },
  },
  {
    x: 190, y: 140, r: 30, label: "extra stars",
    draw(ctx, v) {
      if (v !== 0) return;
      star(ctx, 182, 132, 7, "#ffffff");
      star(ctx, 202, 150, 6, "#ffffff");
    },
  },
  {
    x: 160, y: 230, r: 34, label: "lighthouse beam",
    draw(ctx, v) {
      ctx.fillStyle = "rgba(255, 244, 150, 0.35)";
      if (v === 0) poly(ctx, [[150, 214], [20, 160], [20, 260], [150, 240]], "rgba(255,244,150,0.35)");
      else poly(ctx, [[170, 214], [320, 160], [320, 260], [170, 240]], "rgba(255,244,150,0.35)");
    },
  },
  {
    x: 160, y: 380, r: 32, label: "lighthouse window",
    draw(ctx, v) {
      const lit = v === 0 ? 3 : 2;
      for (let i = 0; i < 3; i++) {
        const wy = 352 + i * 26;
        rect(ctx, 150, wy, 20, 18, i < lit ? "#ffd166" : "#1d3557");
      }
    },
  },
  {
    x: 430, y: 400, r: 30, label: "little boat",
    draw(ctx, v) {
      if (v !== 0) return;
      poly(ctx, [[404, 408], [456, 408], [430, 424]], "#8d0801");
      ctx.strokeStyle = "#f4f1de";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(430, 408);
      ctx.lineTo(430, 380);
      ctx.stroke();
      poly(ctx, [[430, 380], [430, 404], [452, 404]], "#f4f1de");
    },
  },
  {
    x: 380, y: 462, r: 30, label: "orange cat on the dock",
    draw(ctx, v) {
      if (v !== 0) return;
      ellipse(ctx, 380, 462, 20, 12, "#f4842b");
      circle(ctx, 396, 452, 9, "#f4842b");
      poly(ctx, [[390, 446], [392, 436], [397, 445]], "#f4842b");
      poly(ctx, [[400, 445], [403, 436], [405, 446]], "#f4842b");
      ctx.strokeStyle = "#f4842b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(362, 458);
      ctx.quadraticCurveTo(348, 448, 352, 436);
      ctx.stroke();
    },
  },
  {
    x: 76, y: 404, r: 30, label: "buoy lamp colour",
    draw(ctx, v) {
      poly(ctx, [[62, 420], [90, 420], [84, 396], [68, 396]], "#e63946");
      circle(ctx, 76, 388, 9, v === 0 ? "#ff0000" : "#06d6a0");
      circle(ctx, 76, 388, 4, "#ffffff");
    },
  },
];

function drawLighthouse(ctx, v) {
  const rng = createRandom(303);
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, "#0b1626");
  sky.addColorStop(1, "#1d3557");
  rect(ctx, 0, 0, 580, 320, sky);
  for (let i = 0; i < 40; i++) {
    const sx = range(rng, 10, 570);
    const sy = range(rng, 10, 260);
    if (Math.abs(sx - 470) < 50 && Math.abs(sy - 80) < 50) continue;
    star(ctx, sx, sy, range(rng, 2, 5), "#ffffff");
  }
  const sea = ctx.createLinearGradient(0, 320, 0, 500);
  sea.addColorStop(0, "#14213d");
  sea.addColorStop(1, "#0b1626");
  rect(ctx, 0, 320, 580, 180, sea);
  ctx.fillStyle = "rgba(244, 241, 222, 0.25)";
  poly(ctx, [[440, 320], [500, 320], [540, 500], [400, 500]], "rgba(244,241,222,0.25)");
  ctx.strokeStyle = "rgba(255,255,255,0.3)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const wy = 350 + i * 30;
    ctx.beginPath();
    for (let x = 0; x <= 580; x += 24) {
      const yy = wy + Math.sin((x + i * 60) / 50) * 4;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  rect(ctx, 0, 500, 580, 60, "#2b2118");
  // lighthouse tower
  poly(ctx, [[128, 460], [192, 460], [184, 200], [136, 200]], "#e63946");
  rect(ctx, 136, 240, 48, 34, "#f4f1de");
  rect(ctx, 132, 320, 56, 34, "#f4f1de");
  rect(ctx, 130, 400, 60, 34, "#f4f1de");
  rect(ctx, 138, 188, 44, 16, "#1d3557");
  circle(ctx, 160, 182, 12, "#ffd166");
  // wooden dock
  rect(ctx, 300, 452, 240, 14, "#6b4226");
  rect(ctx, 300, 466, 240, 14, "#5b3a1e");
  for (let x = 310; x < 540; x += 36) {
    ctx.strokeStyle = "#3d2b1f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 452);
    ctx.lineTo(x, 480);
    ctx.stroke();
  }
  rect(ctx, 312, 480, 12, 24, "#5b3a1e");
  rect(ctx, 516, 480, 12, 24, "#5b3a1e");
  for (const d of lighthouseDiffs) d.draw(ctx, v);
}

export const LEVELS = [
  { name: "Harbor Morning", tag: "day", seed: 101, diffs: harborDiffs, draw: drawHarbor },
  { name: "Coral Garden", tag: "underwater", seed: 202, diffs: coralDiffs, draw: drawCoral },
  { name: "Lighthouse Night", tag: "night", seed: 303, diffs: lighthouseDiffs, draw: drawLighthouse },
];

export function levelCount() {
  return LEVELS.length;
}
