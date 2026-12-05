/*
  The camera.

  The scene never changes size; the camera just decides which rectangle of
  it should fill which rectangle of the screen. Entering a room, leaving it,
  and resizing the window are all the same operation.
*/

import type { Box } from './rooms';

export interface View {
  /** Screen-space translation, px. */
  tx: number;
  ty: number;
  /** Scene-units-to-px scale. */
  s: number;
}

/** Fit `target` (scene units) inside `region` (screen px), centred. */
export function fit(target: Box, region: Box): View {
  const w = Math.max(region.w, 40);
  const h = Math.max(region.h, 40);
  const s = Math.min(w / target.w, h / target.h);
  return {
    s,
    tx: region.x + (w - target.w * s) / 2 - target.x * s,
    ty: region.y + (h - target.h * s) / 2 - target.y * s,
  };
}

export type Layout = 'wide' | 'tall';

export interface Metrics {
  layout: Layout;
  /** Width of the title-page column (wide) in px. */
  col: number;
  /** Width of the room placard (wide) in px. */
  panel: number;
  /** Where the house sits on the home screen. */
  houseRegion: Box;
  /** Where a room sits once you are inside it. */
  roomRegion: Box;
}

const clamp = (min: number, value: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Screen geometry for a given viewport. The interface reads `col` and
 * `panel` as CSS variables, so the camera and the stylesheet always agree
 * about where the house is allowed to be.
 */
export function measure(vw: number, vh: number, panelKind: 'ai' | 'data' = 'data'): Metrics {
  const wide = vw >= 920 && vw > vh * 1.08;

  if (wide) {
    const col = clamp(390, vw * 0.345, 560);
    // Rooms are working rooms now, so the sheet beside the drawing is wide.
    const panel = panelKind === 'ai' ? clamp(520, vw * 0.56, 920) : clamp(480, vw * 0.5, 820);
    return {
      layout: 'wide',
      col,
      panel,
      houseRegion: { x: col - 10, y: 14, w: vw - col - 14, h: vh - 28 },
      roomRegion: { x: 44, y: 96, w: vw - panel - 44 - 96, h: vh - 96 - 96 },
    };
  }

  // Kicker + two lines of title + the standfirst, then the room chips below.
  const titleSize = Math.min(vw * 0.125, 64);
  const standfirst = vw < 330 ? 76 : 56;
  const ask = 52; // the line to the Correspondent
  const head = 62 + titleSize * 1.78 + standfirst + ask;
  const nav = 112;
  const sheet = Math.round(vh * 0.72);
  return {
    layout: 'tall',
    col: vw,
    panel: vw,
    houseRegion: { x: 8, y: head, w: vw - 16, h: vh - head - nav },
    roomRegion: { x: 12, y: 66, w: vw - 24, h: vh - sheet - 66 - 12 },
  };
}
