// story.js — every word the game says: the opening, the dialogue lines,
// what the journal records, and the ending. Bram the fisherman remembers
// what Mara has done, so his lines change as the story moves.
export const INTRO = [
  { who: 'Mara', text: 'The light has been dark for three nights. If the Starling sails home tonight, she will wreck on the rocks.' },
  { who: 'Mara', text: "Keeper Elias vanished a week ago. His logbook says the great lens broke into three shards. I have to find them — and relight the lamp." },
];

export const BRAM_FIRST = [
  { who: 'Bram', text: 'Mara! The gulls are restless, and that means a storm is coming. The Starling is due before dawn.' },
  { who: 'Bram', text: 'Take my storm lantern, girl. The cellar below the lighthouse is black as a whale’s belly. And mind that gull on the post — it only moves for a fish.' },
  { who: 'Mara', text: 'Thank you, Bram. I’ll bring the light back. I promise.' },
];

export const BRAM_AFTER_KEY = [
  { who: 'Bram', text: 'A rusty key from the crate? That opens the lighthouse door, sure as sunrise. Elias never locked anything else with it.' },
];

export const BRAM_AFTER_SHARD = [
  { who: 'Bram', text: 'Ha! You fed the old thief. It has been sitting on something shiny for days — a piece of the lens, I’ll wager.' },
];

export const BRAM_LATE = [
  { who: 'Bram', text: 'The lens, the oil, the flame — Elias wrote it in his logbook a hundred times. You are nearly there, Mara.' },
];

export const BRAM_AFTER_LANTERN = [
  { who: 'Bram', text: 'That lantern burning bright? Good. The cellar will give up its secrets now — mind the chest, it bites.' },
];

export const BRAM_AFTER_CHEST = [
  { who: 'Bram', text: 'Three shards, you say? Then up you go, girl — but first, the winding gears in Elias’s workshop. A lamp that won’t wind won’t hold a flame.' },
];

export const BRAM_AFTER_GEARS = [
  { who: 'Bram', text: 'The gears are humming again, I can hear them from here. But the lens still hangs low, girl — haul it up on the pulley rope before you strike that match.' },
];

export const BRAM_AFTER_HOIST = [
  { who: 'Bram', text: 'Lens up, gears wound — now it’s oil, wick, and flame, Mara. The Starling is nearly home.' },
];

export const GEARS_NOTE = [
  { who: 'Mara', text: 'Elias’s note, pinned above the bench: “The winding gears seized the night the light went out.”' },
  { who: 'Mara', text: '“Turn each brass gear till its tooth points to the sky — all three — or the lamp will never wind.”' },
];

export const LOOKS = {
  boat: [
    { who: 'Mara', text: 'The Starling, my father’s boat, waiting for a light that isn’t there. I won’t let her sail blind tonight.' },
  ],
  cobweb: [
    { who: 'Mara', text: 'Cobwebs thick as fishing nets. Elias hasn’t been down here in a long while.' },
  ],
  barrels: [
    { who: 'Mara', text: 'Barrels of lamp oil, still sealed. The chest beside them looks far more interesting.' },
  ],
  window: [
    { who: 'Mara', text: 'From up here the whole bay is a black mirror. Somewhere out there, the Starling is coming home.' },
  ],
  painting: [
    { who: 'Mara', text: 'A storm at sea, painted by Elias himself. The frame hangs crooked — as if something were hidden behind it.' },
  ],
  workbench: [
    { who: 'Mara', text: 'Elias’s tools, laid out neat as a sailor’s knots: oil rags, a spare wick, and a brass crank gone green with age.' },
  ],
};

export const JOURNAL_INTRO = 'Find the three lens shards, then relight the great lamp before dawn.';

export const JOURNAL_ENTRIES = {
  lantern: 'Bram gave me his storm lantern. The cellar is pitch dark without it.',
  logbook: "Elias’s logbook: “The lens broke in three. One shard the gull stole, one behind the storm painting, one locked in the cellar chest.”",
  oil: 'The lamp needs oil, a fresh wick, and a flame — in that order, or so Elias wrote.',
  lensDone: 'The lens is whole again. Now: oil, wick, flame.',
  lit: 'The light is burning! The Starling will see the shore.',
  gears: 'Elias’s note: turn each brass gear till its tooth points to the sky — all three — or the lamp will never wind.',
  winder: 'The winding gears hum again. The lamp can hold its light now.',
  hoist: 'The lens hangs low in its frame. The pulley rope will haul it up, a notch at a time.',
};

export const ENDING_LINES = [
  { who: 'Mara', text: 'It burns! Oh, it burns bright as a second sun!' },
  { who: 'Mara', text: 'Out on the black water, the Starling turns toward home. Keeper Elias would be proud — the last light is lit again.' },
];
