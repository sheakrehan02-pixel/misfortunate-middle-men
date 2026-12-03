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
    id: 'study',
    n: 1,
    name: 'The Study',
    short: 'the Study',
    where: 'First floor of the tower',
    contents: 'goals, deadlines & the scoreboard',
    motto: 'Where plans are laid and scores are settled.',
    blurb:
      'Goals, tasks, competitions and deadlines live here, at a partners’ desk built for two people who cannot quite agree whose turn it is. The chalkboard keeps the head-to-head honest.',
    origin: [410, 490],
    frame: { x: 372, y: 462, w: 470, h: 256 },
    hit: 'M410 490H790V688H410Z',
    disc: { at: [870, 498], to: [834, 498] },
    features: [
      {
        id: 'scoreboard',
        letter: 'a',
        object: 'The chalkboard',
        role: 'Head-to-head scoreboard',
        note: 'Vihaan versus Rehan, tallied in chalk. At the time of drawing, a diplomatic tie.',
        at: [644, 520],
      },
      {
        id: 'tasks',
        letter: 'b',
        object: 'The endless list',
        role: 'Tasks & priorities',
        note: 'Everything that needs doing, in the order it actually needs doing. It has already reached the floor.',
        at: [578, 652],
      },
      {
        id: 'deadlines',
        letter: 'c',
        object: 'The wall calendar',
        role: 'Deadlines',
        note: 'Competition dates and submission cut-offs, circled in red well before they arrive.',
        at: [780, 520],
      },
      {
        id: 'competitions',
        letter: 'd',
        object: 'The dossier shelf',
        role: 'Competitions',
        note: 'One box file per competition: the rules, the preparation plan, and who is doing what.',
        at: [494, 664],
      },
      {
        id: 'goals',
        letter: 'e',
        object: 'The pinned cards',
        role: 'Individual & shared goals',
        note: 'Goals for each of you and for both of you, pinned where neither can pretend not to have seen them.',
        at: [780, 606],
      },
    ],
  },
  {
    id: 'workshop',
    n: 2,
    name: 'The Workshop',
    short: 'the Workshop',
    where: 'Ground floor, under the saw-tooth roof',
    contents: 'research, inventions & joint work',
    motto: 'Where things are taken apart to find out why they didn’t work.',
    blurb:
      'Research, projects, inventions and brainstorming: the shared bench for whatever the two of you are building together. The roof leaks, but only onto the drawings.',
    origin: [804, 650],
    frame: { x: 776, y: 474, w: 436, h: 452 },
    hit: 'M804 900V588L928 652V588L1052 652V588L1174 652V900Z',
    disc: { at: [1214, 760], to: [1185, 760] },
    features: [
      {
        id: 'projects',
        letter: 'a',
        object: 'The machine of uncertain purpose',
        role: 'Projects & inventions',
        note: 'Every active project on the bench, with its parts, its owners and its next step.',
        at: [958, 772],
      },
      {
        id: 'research',
        letter: 'b',
        object: 'The blueprint wall',
        role: 'Research',
        note: 'Notes, sources and findings, pinned up where both of you can read them.',
        at: [1036, 706],
      },
      {
        id: 'brainstorm',
        letter: 'c',
        object: 'The drafting table',
        role: 'Brainstorming',
        note: 'A tilted surface for half-formed ideas. Nothing drawn here has to work yet.',
        at: [1092, 800],
      },
      {
        id: 'shared',
        letter: 'd',
        object: 'The pegboard',
        role: 'Shared responsibilities',
        note: 'Who is holding which tool. One outline is always, mysteriously, empty.',
        at: [832, 702],
      },
    ],
  },
  {
    id: 'archive',
    n: 3,
    name: 'The Archive',
    short: 'the Archive',
    where: 'The cellar',
    contents: 'awards, evidence & finished things',
    motto: 'Where finished things go to be admired, eventually.',
    blurb:
      'Accomplishments, awards, submissions and the evidence behind them, filed beneath the house in something approaching order. Bring a torch.',
    origin: [340, 914],
    frame: { x: 306, y: 884, w: 628, h: 250 },
    hit: 'M340 914H900V1104H340Z',
    disc: { at: [946, 1008], to: [915, 1008] },
    features: [
      {
        id: 'log',
        letter: 'a',
        object: 'The card catalogue',
        role: 'Accomplishment log',
        note: 'One card per accomplishment: what it was, when, and which of you gets to mention it.',
        at: [596, 1018],
      },
      {
        id: 'evidence',
        letter: 'b',
        object: 'The box shelves',
        role: 'Submissions & evidence',
        note: 'Entries, essays, certificates and photographs, boxed by year so they can be found again.',
        at: [732, 990],
      },
      {
        id: 'awards',
        letter: 'c',
        object: 'The trophy cabinet',
        role: 'Awards',
        note: 'Cups, medals and rosettes behind glass. One has fallen over; nobody will say who did it.',
        at: [818, 994],
      },
      {
        id: 'completed',
        letter: 'd',
        object: 'The plan chest',
        role: 'Completed projects',
        note: 'Finished work laid flat in wide drawers, out of the Workshop and safely into history.',
        at: [832, 1076],
      },
    ],
  },
  {
    id: 'observatory',
    n: 4,
    name: 'The Observatory',
    short: 'the Observatory',
    where: 'Top of the tower, under the copper dome',
    contents: 'ambitions & far-off opportunities',
    motto: 'Where the far-off things are kept in view.',
    blurb:
      'Future ambitions, opportunities and long-term goals: everything too distant for the Study’s calendar but too important to lose sight of.',
    origin: [410, 300],
    frame: { x: 352, y: 44, w: 496, h: 452 },
    hit: 'M410 478V300A190 190 0 0 1 790 300V478Z',
    disc: { at: [366, 206], to: [419, 206] },
    features: [
      {
        id: 'longterm',
        letter: 'a',
        object: 'The telescope',
        role: 'Long-term goals',
        note: 'Trained on whatever is furthest away and most worth reaching. It follows you around the room.',
        at: [566, 232],
      },
      {
        id: 'ambitions',
        letter: 'b',
        object: 'The constellation wall',
        role: 'Future ambitions',
        note: 'Loose ambitions pinned up and joined with thread until they begin to resemble a plan.',
        at: [498, 330],
      },
      {
        id: 'opportunities',
        letter: 'c',
        object: 'The chart table',
        role: 'Opportunities',
        note: 'A map of competitions, programmes and openings worth setting a course for.',
        at: [644, 440],
      },
      {
        id: 'cycles',
        letter: 'd',
        object: 'The orrery',
        role: 'Competition seasons',
        note: 'Annual competitions come round again. The orrery knows roughly when.',
        at: [726, 398],
      },
    ],
  },
  {
    id: 'correspondence',
    n: 5,
    name: 'The Correspondence Room',
    short: 'the Correspondence Room',
    where: 'The annex on stilts, across the bridge',
    contents: 'a companion who keeps the letters',
    motto: 'Where the house writes back.',
    blurb:
      'Home of the Correspondent: an AI companion that reads the dispatches from every room, remembers your shared history and helps with the planning. It types on its own, which unsettles the pigeons.',
    origin: [66, 498],
    frame: { x: 24, y: 340, w: 392, h: 380 },
    hit: 'M66 690V498L210 416L354 498V690Z',
    disc: { at: [24, 600], to: [55, 600] },
    features: [
      {
        id: 'companion',
        letter: 'a',
        object: 'The Correspondent',
        role: 'AI companion',
        note: 'A self-typing machine with a horn. Ask it about your plans; it has read the files.',
        at: [192, 572],
      },
      {
        id: 'memory',
        letter: 'b',
        object: 'The pigeonholes',
        role: 'What it knows of each room',
        note: 'A slot for every room in the house, so the Correspondent knows what is happening in each.',
        at: [170, 526],
      },
      {
        id: 'dispatches',
        letter: 'c',
        object: 'The pneumatic tube',
        role: 'Dispatches from the house',
        note: 'Brass tubing runs to every room. News of progress arrives by capsule, with a thump.',
        at: [318, 646],
      },
      {
        id: 'reviews',
        letter: 'd',
        object: 'The ledger',
        role: 'Weekly reviews & planning',
        note: 'A standing weekly review: what happened, what slipped, and what happens next.',
        at: [88, 610],
      },
    ],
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
