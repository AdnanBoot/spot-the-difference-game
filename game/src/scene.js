// The pictures: three original seaside scenes, drawn fresh on canvas every frame
// from shapes alone — no image files, no network. Each level draws its base scene
// identically on both panels, then applies its seven differences: a `draw` that
// takes the panel variant (0 = left, 1 = right) and paints that side's version.
// Panel-local coordinates: x 0..580, y 0..560.

import { createRandom } from './random.js';

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function poly(ctx, points) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

function cloud(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  circle(ctx, x, y, 18 * s);
  circle(ctx, x + 20 * s, y - 8 * s, 15 * s);
  circle(ctx, x + 40 * s, y, 17 * s);
  rr(ctx, x - 18 * s, y, 78 * s, 16 * s, 8 * s);
}

function bird(ctx, x, y, s) {
  ctx.strokeStyle = '#2c3e50';
  ctx.lineWidth = 2.5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 10 * s, y);
  ctx.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 10 * s, y);
  ctx.stroke();
}

function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function starfish(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? 16 * s : 7 * s;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  circle(ctx, x, y, 3 * s);
}

/* ------------------------------------------------------------------ */
/* Level 1 — Harbor Morning                                            */
/* ------------------------------------------------------------------ */

function drawHarbor(ctx, v) {
  // Sky, sun disc (both sides) and sea.
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#aee3ff');
  sky.addColorStop(1, '#e8f7ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 580, 300);
  ctx.fillStyle = '#ffd94d';
  circle(ctx, 90, 80, 34);
  ctx.fillStyle = '#2f9be8';
  ctx.fillRect(0, 300, 580, 170);
  ctx.fillStyle = '#f7e3b0';
  ctx.fillRect(0, 470, 580, 90);
  // Waves.
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 3;
  for (const wy of [330, 370, 410, 445]) {
    ctx.beginPath();
    for (let x = 20; x <= 560; x += 20) {
      const y = wy + Math.sin(x / 46 + wy) * 5;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Two clouds both sides share, plus two birds.
  cloud(ctx, 380, 70, 1, '#ffffff');
  cloud(ctx, 470, 130, 0.7, '#ffffff');
  bird(ctx, 400, 60, 1);
  bird(ctx, 470, 95, 0.9);
  // Boat: hull and sail, both sides; the flag is a difference.
  ctx.fillStyle = '#8a5a2b';
  poly(ctx, [[250, 380], [370, 380], [350, 410], [270, 410]]);
  ctx.fillStyle = '#fff7e6';
  poly(ctx, [[310, 380], [310, 300], [360, 380]]);
  ctx.fillStyle = '#e2725b';
  poly(ctx, [[306, 380], [306, 300], [262, 380]]);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(307, 292, 5, 92);
  // Palm: trunk and leaves, both sides; the coconuts are a difference.
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(505, 470);
  ctx.quadraticCurveTo(495, 380, 510, 320);
  ctx.stroke();
  ctx.fillStyle = '#2fae5f';
  for (const [lx, ly, rx, ry] of [[-58, -8, -14, 26], [-40, -26, 6, 4], [6, -26, 44, 2], [14, -6, 62, 18], [-52, 14, -8, 6], [8, 16, 54, 34]]) {
    ctx.beginPath();
    ctx.ellipse(510 + (lx + rx) / 2, 318 + (ly + ry) / 2, Math.abs(rx - lx) / 2 + 8, 9, (ry - ly) / 90, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sand details both sides share.
  ctx.fillStyle = '#e8c87a';
  for (const [sx, sy] of [[60, 520], [180, 540], [330, 530], [430, 545], [520, 520]]) {
    ellipse(ctx, sx, sy, 9, 4);
  }
}

const HARBOR_DIFFS = [
  {
    x: 435, y: 62, r: 30, label: 'a third seagull',
    draw(ctx, v) { if (v === 0) bird(ctx, 435, 62, 1); },
  },
  {
    x: 90, y: 80, r: 40, label: 'sun rays',
    draw(ctx, v) {
      if (v !== 0) return;
      ctx.strokeStyle = '#f5b301';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(90 + Math.cos(a) * 42, 80 + Math.sin(a) * 42);
        ctx.lineTo(90 + Math.cos(a) * 54, 80 + Math.sin(a) * 54);
        ctx.stroke();
      }
    },
  },
  {
    x: 316, y: 292, r: 28, label: 'the boat flag colour',
    draw(ctx, v) {
      ctx.fillStyle = v === 0 ? '#e63946' : '#2a9d8f';
      poly(ctx, [[312, 292], [340, 300], [312, 308]]);
    },
  },
  {
    x: 120, y: 505, r: 30, label: 'a starfish on the sand',
    draw(ctx, v) { if (v === 0) starfish(ctx, 120, 505, 1, '#ff8fa3'); },
  },
  {
    x: 512, y: 330, r: 30, label: 'a third coconut',
    draw(ctx, v) {
      ctx.fillStyle = '#6b4423';
      circle(ctx, 500, 330, 8);
      circle(ctx, 520, 332, 8);
      if (v === 0) circle(ctx, 510, 344, 8);
    },
  },
  {
    x: 205, y: 495, r: 30, label: 'the bucket colour',
    draw(ctx, v) {
      ctx.fillStyle = v === 0 ? '#ffd166' : '#4ade80';
      rr(ctx, 190, 478, 30, 32, 4);
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.fillRect(190, 478, 30, 6);
      ctx.strokeStyle = '#5b4636';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(205, 478, 14, Math.PI, 0);
      ctx.stroke();
    },
  },
  {
    x: 300, y: 62, r: 30, label: 'a small cloud',
    draw(ctx, v) { if (v === 0) cloud(ctx, 268, 62, 0.55, '#ffffff'); },
  },
];

/* ------------------------------------------------------------------ */
/* Level 2 — Coral Garden                                              */
/* ------------------------------------------------------------------ */

function drawCoral(ctx, v) {
  const water = ctx.createLinearGradient(0, 0, 0, 560);
  water.addColorStop(0, '#1d7f9e');
  water.addColorStop(1, '#0b4f6c');
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, 580, 560);
  // Light rays from the surface.
  ctx.fillStyle = 'rgba(255,255,220,0.10)';
  for (const [rx, rw] of [[90, 46], [250, 30], [420, 54]]) {
    poly(ctx, [[rx, 0], [rx + rw, 0], [rx + rw + 60, 560], [rx + 60, 560]]);
  }
  ctx.fillStyle = '#e8d29a';
  ctx.fillRect(0, 480, 580, 80);
  // Corals both sides share.
  ctx.fillStyle = '#ff7f9e';
  for (const [cx, cy, ch] of [[70, 480, 90], [95, 480, 60]]) {
    rr(ctx, cx - 8, cy - ch, 16, ch, 8);
  }
  ctx.fillStyle = '#c084fc';
  for (const [cx, cy, ch] of [[480, 480, 80], [505, 480, 55]]) {
    rr(ctx, cx - 8, cy - ch, 16, ch, 8);
  }
  ctx.fillStyle = '#fb923c';
  circle(ctx, 180, 470, 26);
  circle(ctx, 205, 478, 18);
  // Seaweed: two blades both sides; the tall third blade is a difference.
  ctx.fillStyle = '#2fae5f';
  for (const [sx, sway] of [[330, 0], [352, 8]]) {
    ctx.beginPath();
    ctx.moveTo(sx, 480);
    ctx.quadraticCurveTo(sx + sway, 430, sx + 14, 400);
    ctx.quadraticCurveTo(sx + 26, 430, sx + 12, 480);
    ctx.closePath();
    ctx.fill();
  }
  // Rocks.
  ctx.fillStyle = '#7c6a58';
  ellipse(ctx, 420, 492, 42, 16);
  ellipse(ctx, 150, 500, 30, 12);
  // Three bubbles both sides share, above the pink coral.
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 2;
  for (const [bx, by, br] of [[70, 360, 7], [88, 330, 9], [60, 300, 6]]) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.stroke();
  }
}

const CORAL_DIFFS = [
  {
    x: 210, y: 150, r: 34, label: 'the fish colour',
    draw(ctx, v) {
      ctx.fillStyle = v === 0 ? '#fb923c' : '#a78bfa';
      ellipse(ctx, 210, 150, 34, 18);
      poly(ctx, [[242, 150], [262, 136], [262, 164]]);
      ctx.fillStyle = '#1f2937';
      circle(ctx, 192, 146, 3);
    },
  },
  {
    x: 82, y: 268, r: 30, label: 'two extra bubbles',
    draw(ctx, v) {
      if (v !== 0) return;
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2;
      for (const [bx, by, br] of [[82, 268, 8], [100, 240, 6]]) {
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
  },
  {
    x: 420, y: 470, r: 34, label: 'the treasure chest',
    draw(ctx, v) {
      ctx.fillStyle = '#6b4423';
      rr(ctx, 388, 452, 64, 36, 6);
      ctx.fillStyle = '#d4a017';
      ctx.fillRect(416, 452, 8, 36);
      if (v === 0) {
        ctx.fillStyle = '#ffd94d';
        circle(ctx, 420, 440, 12);
        circle(ctx, 404, 446, 8);
        circle(ctx, 436, 446, 8);
        ctx.fillStyle = '#8a5a2b';
        ctx.save();
        ctx.translate(420, 452);
        ctx.rotate(-0.5);
        rr(ctx, -32, -14, 64, 14, 6);
        ctx.restore();
      } else {
        ctx.fillStyle = '#8a5a2b';
        rr(ctx, 388, 440, 64, 14, 6);
      }
    },
  },
  {
    x: 344, y: 400, r: 34, label: 'the tall seaweed blade',
    draw(ctx, v) {
      if (v !== 0) return;
      ctx.fillStyle = '#2fae5f';
      ctx.beginPath();
      ctx.moveTo(344, 480);
      ctx.quadraticCurveTo(330, 420, 352, 372);
      ctx.quadraticCurveTo(366, 420, 356, 480);
      ctx.closePath();
      ctx.fill();
    },
  },
  {
    x: 520, y: 430, r: 34, label: 'a sixth octopus arm',
    draw(ctx, v) {
      ctx.fillStyle = '#c084fc';
      circle(ctx, 520, 400, 26);
      ctx.fillStyle = '#1f2937';
      circle(ctx, 510, 396, 3);
      circle(ctx, 530, 396, 3);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      const arms = v === 0 ? 6 : 5;
      for (let i = 0; i < arms; i += 1) {
        const a = Math.PI * (0.15 + (i * 0.7) / 5);
        ctx.beginPath();
        ctx.moveTo(520 + Math.cos(a) * 18, 412 + Math.sin(a) * 10);
        ctx.quadraticCurveTo(520 + Math.cos(a) * 34, 440, 520 + Math.cos(a) * 30, 462);
        ctx.stroke();
      }
    },
  },
  {
    x: 285, y: 510, r: 28, label: 'the shell colour',
    draw(ctx, v) {
      ctx.fillStyle = v === 0 ? '#ff8fa3' : '#f8fafc';
      ctx.beginPath();
      ctx.arc(285, 512, 18, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      for (const off of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.moveTo(285 + off, 512);
        ctx.lineTo(285 + off * 0.4, 496);
        ctx.stroke();
      }
    },
  },
  {
    x: 100, y: 500, r: 30, label: 'a crab on the sand',
    draw(ctx, v) {
      if (v !== 0) return;
      ctx.fillStyle = '#ef4444';
      ellipse(ctx, 100, 500, 20, 13);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(100 + side * 16, 498);
        ctx.lineTo(100 + side * 30, 488);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(100 + side * 16, 504);
        ctx.lineTo(100 + side * 30, 512);
        ctx.stroke();
      }
      ctx.fillStyle = '#1f2937';
      circle(ctx, 92, 494, 2.5);
      circle(ctx, 108, 494, 2.5);
    },
  },
];

/* ------------------------------------------------------------------ */
/* Level 3 — Lighthouse Night                                          */
/* ------------------------------------------------------------------ */

function drawNight(ctx, v) {
  const sky = ctx.createLinearGradient(0, 0, 0, 340);
  sky.addColorStop(0, '#0b1026');
  sky.addColorStop(1, '#1e2a4a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 580, 340);
  // Moon disc both sides; the crescent bite is a difference.
  ctx.fillStyle = '#fef9c3';
  circle(ctx, 470, 80, 32);
  // Six stars both sides share.
  for (const [sx, sy] of [[60, 60], [140, 40], [230, 90], [320, 50], [400, 130], [520, 170]]) {
    star(ctx, sx, sy, 7, '#fef9c3');
  }
  // Sea and moonlight path.
  ctx.fillStyle = '#12263f';
  ctx.fillRect(0, 340, 580, 140);
  ctx.fillStyle = 'rgba(254,249,195,0.25)';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(440 + i * 4, 350 + i * 24, 60 - i * 8, 6);
  }
  ctx.fillStyle = '#e8d29a';
  ctx.fillRect(0, 480, 580, 80);
  // Lighthouse tower.
  ctx.fillStyle = '#f8fafc';
  poly(ctx, [[120, 480], [140, 240], [180, 240], [200, 480]]);
  ctx.fillStyle = '#e63946';
  ctx.fillRect(128, 420, 64, 22);
  ctx.fillRect(136, 330, 48, 22);
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(138, 218, 44, 24);
  ctx.fillStyle = '#f8fafc';
  poly(ctx, [[132, 218], [188, 218], [160, 192]]);
  // Dock planks.
  ctx.fillStyle = '#7a4a21';
  ctx.fillRect(300, 470, 220, 14);
  ctx.fillRect(320, 484, 12, 40);
  ctx.fillRect(480, 484, 12, 40);
  // Buoy: body both sides; the lamp colour is a difference.
  ctx.fillStyle = '#e2725b';
  poly(ctx, [[60, 420], [92, 420], [84, 448], [68, 448]]);
  // Waves.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  for (const wy of [380, 420, 455]) {
    ctx.beginPath();
    for (let x = 20; x <= 560; x += 20) {
      const y = wy + Math.sin(x / 40 + wy) * 4;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

const NIGHT_DIFFS = [
  {
    x: 470, y: 80, r: 38, label: 'the moon phase',
    draw(ctx, v) {
      if (v !== 0) return;
      ctx.fillStyle = '#0b1026';
      circle(ctx, 486, 70, 28);
    },
  },
  {
    x: 190, y: 140, r: 34, label: 'two extra stars',
    draw(ctx, v) {
      if (v !== 0) return;
      star(ctx, 180, 140, 7, '#fef9c3');
      star(ctx, 210, 160, 6, '#fef9c3');
    },
  },
  {
    x: 160, y: 230, r: 40, label: 'the lighthouse beam',
    draw(ctx, v) {
      ctx.fillStyle = 'rgba(254,240,138,0.35)';
      if (v === 0) poly(ctx, [[138, 228], [30, 190], [30, 262]]);
      else poly(ctx, [[182, 228], [300, 190], [300, 262]]);
    },
  },
  {
    x: 160, y: 380, r: 30, label: 'a lit lighthouse window',
    draw(ctx, v) {
      ctx.fillStyle = v === 0 ? '#ffd94d' : '#1f2937';
      rr(ctx, 150, 368, 20, 26, 3);
      ctx.fillStyle = v === 0 ? '#ffd94d' : '#1f2937';
      rr(ctx, 150, 292, 20, 26, 3);
      ctx.fillStyle = '#1f2937';
      rr(ctx, 150, 446, 20, 26, 3);
    },
  },
  {
    x: 430, y: 400, r: 34, label: 'a little boat',
    draw(ctx, v) {
      if (v !== 0) return;
      ctx.fillStyle = '#8a5a2b';
      poly(ctx, [[400, 400], [460, 400], [448, 420], [412, 420]]);
      ctx.fillStyle = '#e8f7ff';
      poly(ctx, [[430, 400], [430, 360], [452, 400]]);
    },
  },
  {
    x: 380, y: 462, r: 28, label: 'a cat on the dock',
    draw(ctx, v) {
      if (v !== 0) return;
      ctx.fillStyle = '#f59e0b';
      ellipse(ctx, 380, 462, 20, 10);
      circle(ctx, 398, 452, 9);
      poly(ctx, [[392, 446], [394, 436], [398, 445]]);
      poly(ctx, [[402, 445], [406, 436], [407, 446]]);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(362, 462);
      ctx.quadraticCurveTo(348, 458, 352, 444);
      ctx.stroke();
    },
  },
  {
    x: 76, y: 404, r: 28, label: 'the buoy lamp colour',
    draw(ctx, v) {
      ctx.fillStyle = v === 0 ? '#ef4444' : '#22c55e';
      circle(ctx, 76, 404, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      circle(ctx, 76, 404, 3);
    },
  },
];

/* ------------------------------------------------------------------ */

function makeLevel(name, tag, seed, base, diffs) {
  return {
    name,
    tag,
    diffs,
    draw(ctx, variant) {
      const rng = createRandom(seed);
      base(ctx, variant, rng);
      for (const d of diffs) d.draw(ctx, variant);
    },
  };
}

export const LEVELS = [
  makeLevel('Harbor Morning', 'Level 1 · find 7 differences', 1001, drawHarbor, HARBOR_DIFFS),
  makeLevel('Coral Garden', 'Level 2 · find 7 differences', 2002, drawCoral, CORAL_DIFFS),
  makeLevel('Lighthouse Night', 'Level 3 · find 7 differences', 3003, drawNight, NIGHT_DIFFS),
];
