/*
  The room registry: the single source of truth for what the house contains.

  The illustration, the camera, the contents list and the placard all read
  from here. When a room gains real functionality later, its feature entries
  are where that functionality gets attached.

  All coordinates are in scene units (see SCENE below).
*/

import type { Pt } from './ink';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** The drawing board the whole plate is drawn on. */
export const SCENE = { w: 1240, h: 1190 } as const;

/** What the camera shows on the home screen. */
export const HOME_FRAME: Box = { x: -8, y: 40, w: 1256, h: 1152 };

export type RoomId = 'study' | 'workshop' | 'archive' | 'observatory' | 'correspondence';

export interface Feature {
  id: string;
  /** Figure letter used on the drawing and in the placard. */
  letter: string;
  /** The object in the room. */
  object: string;
  /** What that object will become in the application. */
  role: string;
  note: string;
  /** Where the callout sits, in scene coordinates. */
  at: Pt;
}

export interface Room {
  id: RoomId;
  /** Figure number, also the order in the contents list. */
  n: number;
  name: string;
  /** Name as used mid-sentence ("Enter the Study"). */
  short: string;
  where: string;
  /** One line for the contents list. */
  contents: string;
  motto: string;
  blurb: string;
  /** Top-left of the room's interior; room art is drawn relative to this. */
  origin: Pt;
  /** What the camera frames when you are inside. */
  frame: Box;
  /** Clickable outline of the room. */
  hit: string;
  /** Numbered callout: the disc, and where its tick mark lands on the house. */
  disc: { at: Pt; to: Pt };
  features: Feature[];
}

export const ROOMS: Room[] = [
  {
    id: 'correspondence',
    n: 1,
    name: 'The Correspondence Room',
    short: 'the Correspondence Room',
    where: 'The annex on stilts, across the bridge',
    contents: 'the AI strategist: ideas, ratings, who’s ahead',
    motto: 'Where the house writes back.',
    blurb:
      'Home of the Correspondent, an AI strategist that has read every room of the house, plus the patterns in hundreds of anonymous STEM profiles. Ask it for ideas, an honest rating, or who is winning.',
    origin: [66, 498],
    frame: { x: 24, y: 340, w: 392, h: 380 },
    hit: 'M66 690V498L210 416L354 498V690Z',
    disc: { at: [24, 600], to: [55, 600] },
    features: [],
  },
  {
    id: 'workshop',
    n: 2,
    name: 'The Workshop',
    short: 'the Workshop',
    where: 'Ground floor, under the saw-tooth roof',
    contents: 'extracurriculars & how they’re developing',
    motto: 'Where things are built, slowly, then all at once.',
    blurb: 'Research, volunteering, internships, clubs and independent projects, each on its own workbench with milestones you can tick off.',
    origin: [804, 650],
    frame: { x: 776, y: 474, w: 436, h: 452 },
    hit: 'M804 900V588L928 652V588L1052 652V588L1174 652V900Z',
    disc: { at: [1214, 760], to: [1185, 760] },
    features: [],
  },
  {
    id: 'observatory',
    n: 3,
    name: 'The Observatory',
    short: 'the Observatory',
    where: 'Top of the tower, under the copper dome',
    contents: 'competitions: upcoming, entered & results',
    motto: 'Where the next deadline is always in view.',
    blurb: 'Every competition you are chasing, sorted by date, plus a chart table of real competitions and programs to set a course for.',
    origin: [410, 300],
    frame: { x: 352, y: 44, w: 496, h: 452 },
    hit: 'M410 478V300A190 190 0 0 1 790 300V478Z',
    disc: { at: [366, 206], to: [419, 206] },
    features: [],
  },
  {
    id: 'archive',
    n: 4,
    name: 'The Archive',
    short: 'the Archive',
    where: 'The cellar',
    contents: 'accomplishments: the trophy cellar',
    motto: 'Where finished things go to be admired.',
    blurb: 'Placements, awards, publications, finished research and milestones, filed by year. This archive grows, and it is the only thing that scores points.',
    origin: [340, 914],
    frame: { x: 306, y: 884, w: 628, h: 250 },
    hit: 'M340 914H900V1104H340Z',
    disc: { at: [946, 1008], to: [915, 1008] },
    features: [],
  },
  {
    id: 'study',
    n: 5,
    name: 'The Study',
    short: 'the Study',
    where: 'First floor of the tower',
    contents: 'the chalkboard: rankings & head-to-head',
    motto: 'Where scores are settled.',
    blurb: 'The head-to-head chalkboard. Points come only from real accomplishments, and every number shows its working.',
    origin: [410, 490],
    frame: { x: 372, y: 462, w: 470, h: 256 },
    hit: 'M410 490H790V688H410Z',
    disc: { at: [870, 498], to: [834, 498] },
    features: [],
  },
];

export const ROOM_BY_ID = Object.fromEntries(ROOMS.map((room) => [room.id, room])) as Record<RoomId, Room>;

export function isRoomId(value: string): value is RoomId {
  return Object.hasOwn(ROOM_BY_ID, value);
}

/** The room after (or before) this one, walking the house in figure order. */
export function neighbour(id: RoomId, step: 1 | -1): Room {
  const i = ROOMS.findIndex((room) => room.id === id);
  return ROOMS[(i + step + ROOMS.length) % ROOMS.length];
}
