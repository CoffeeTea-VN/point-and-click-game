// config.js — constants and the layout of every scene: where Mara walks,
// where the hotspots sit, and what each scene is called. No logic lives here,
// only the numbers the painter and the world read.
export const VIEW = { width: 1280, height: 720 };

export const WALK_SPEED = 340; // pixels per second
export const GROUND = {
  dock: 596,
  base: 600,
  cellar: 606,
  lamp: 604,
  workshop: 600,
};

export const SCENE_NAMES = {
  dock: 'The Old Dock',
  base: 'Lighthouse Ground Floor',
  cellar: 'The Cellar',
  lamp: 'The Lamp Room',
  workshop: "The Keeper's Workshop",
};

// A hotspot is a rectangle in canvas space plus the verb the cursor shows.
// `id` is what the world logic switches on; `label` is what the player reads.
export const HOTSPOTS = {
  dock: [
    { id: 'crate', x: 120, y: 470, w: 150, h: 120, verb: 'Search', label: 'Old crate' },
    { id: 'bucket', x: 320, y: 520, w: 100, h: 80, verb: 'Look', label: 'Bait bucket' },
    { id: 'gull', x: 880, y: 150, w: 130, h: 100, verb: 'Talk', label: 'Hungry gull' },
    { id: 'bram', x: 1010, y: 360, w: 130, h: 240, verb: 'Talk', label: 'Old Bram' },
    { id: 'boat', x: 520, y: 470, w: 270, h: 130, verb: 'Look', label: 'The Starling' },
    { id: 'path', x: 1160, y: 330, w: 110, h: 260, verb: 'Go', label: 'Path to the lighthouse' },
  ],
  base: [
    { id: 'door', x: 560, y: 230, w: 160, h: 330, verb: 'Open', label: 'Front door' },
    { id: 'desk', x: 150, y: 430, w: 230, h: 150, verb: 'Search', label: "Keeper's desk" },
    { id: 'painting', x: 880, y: 170, w: 190, h: 150, verb: 'Look', label: 'Storm painting' },
    { id: 'cellarDoor', x: 1100, y: 420, w: 130, h: 170, verb: 'Open', label: 'Cellar door' },
    { id: 'stairs', x: 770, y: 200, w: 130, h: 340, verb: 'Go', label: 'Stairs to the lamp room' },
    { id: 'workshop', x: 1080, y: 170, w: 120, h: 200, verb: 'Go', label: 'Workshop door' },
    { id: 'exit', x: 40, y: 470, w: 110, h: 130, verb: 'Go', label: 'Back to the dock' },
  ],
  cellar: [
    { id: 'chest', x: 500, y: 430, w: 260, h: 160, verb: 'Open', label: 'Iron-bound chest' },
    { id: 'barrels', x: 150, y: 450, w: 180, h: 140, verb: 'Look', label: 'Oil barrels' },
    { id: 'cobweb', x: 880, y: 150, w: 180, h: 130, verb: 'Look', label: 'Cobwebbed corner' },
    { id: 'stairsUp', x: 40, y: 450, w: 120, h: 150, verb: 'Go', label: 'Stairs up' },
  ],
  lamp: [
    { id: 'lens', x: 520, y: 110, w: 400, h: 300, verb: 'Use', label: 'Lens frame' },
    { id: 'lamp', x: 620, y: 430, w: 200, h: 130, verb: 'Use', label: 'The great lamp' },
    { id: 'pulley', x: 1000, y: 110, w: 80, h: 360, verb: 'Pull', label: 'Pulley rope' },
    { id: 'window', x: 90, y: 150, w: 210, h: 190, verb: 'Look', label: 'Sea window' },
    { id: 'stairsDown', x: 1140, y: 470, w: 110, h: 140, verb: 'Go', label: 'Stairs down' },
  ],
  workshop: [
    { id: 'gear1', x: 430, y: 180, w: 130, h: 130, verb: 'Turn', label: 'Brass gear' },
    { id: 'gear2', x: 600, y: 150, w: 150, h: 150, verb: 'Turn', label: 'Brass gear' },
    { id: 'gear3', x: 790, y: 180, w: 130, h: 130, verb: 'Turn', label: 'Brass gear' },
    { id: 'workbench', x: 150, y: 430, w: 260, h: 150, verb: 'Look', label: 'Workbench' },
    { id: 'note', x: 1080, y: 150, w: 130, h: 130, verb: 'Read', label: "Elias's note" },
    { id: 'exit', x: 40, y: 470, w: 110, h: 130, verb: 'Go', label: 'Back to ground floor' },
  ],
};

// Where Mara stands when a scene opens, and where she walks to use each hotspot.
export const SCENE_ENTRY = { dock: 640, base: 300, cellar: 300, lamp: 640, workshop: 640 };

export const ITEM_DEFS = {
  rustyKey: { name: 'Rusty Key', color: '#b08d57', glyph: '🗝' },
  fish: { name: 'Fresh Fish', color: '#7fb3d5', glyph: '🐟' },
  shard: { name: 'Lens Shard', color: '#ffe9a8', glyph: '💎' },
  lantern: { name: 'Storm Lantern', color: '#f5c542', glyph: '🏮' },
  matches: { name: 'Matches', color: '#e07a5f', glyph: '🔥' },
  brassKey: { name: 'Brass Key', color: '#d4af37', glyph: '🔑' },
  logbook: { name: "Keeper's Logbook", color: '#8b6f47', glyph: '📖' },
  oilCan: { name: 'Oil Can', color: '#5d6d7e', glyph: '🛢' },
  wick: { name: 'Lamp Wick', color: '#f0e6d2', glyph: '🧵' },
};

// Score table: every solved step of the story is worth points; 1000 in all.
export const SCORE = {
  talkBram: 50,
  rustyKey: 50,
  feedGull: 100,
  lanternLit: 50,
  matchesFound: 50,
  shardPainting: 100,
  chestOpened: 150,
  shardPlaced: 50,
  gearsFixed: 100,
  lensHoisted: 100,
  lampLit: 100,
};
