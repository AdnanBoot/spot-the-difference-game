// Twin Tides — tuning, layout and palette in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** The two picture panels: 580x560 each, 40 px from the edges, 40 px between them. */
export const PANEL = { width: 580, height: 560, top: 80, leftX: 40, rightX: 660 };

export const DIFFS_PER_LEVEL = 7;
export const LEVEL_TIME = 120;
export const HEARTS = 3;
export const HINT_COST = 50;
export const FIND_POINTS = 100;

export const PALETTE = {
  backdrop: '#0e1420',
  hud: '#1a2233',
  panel: '#232c40',
  frame: '#3a4763',
  text: '#eef1f5',
  muted: '#9aa5b8',
  accent: '#ffd166',
  good: '#4ade80',
  bad: '#f87171',
  ring: '#22c55e',
  chip: '#2c3752',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'twin-tides.best';
