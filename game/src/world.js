// world.js — the state of the story and every rule that moves it: what Mara
// carries, what each hotspot does, what each item does to each hotspot, and
// how the lamp finally lights. The renderer only shows this state; input only
// asks it to act.
import { GROUND, HOTSPOTS, SCORE, SCENE_ENTRY, WALK_SPEED } from './config.js';
import { BRAM_AFTER_CHEST, BRAM_AFTER_GEARS, BRAM_AFTER_HOIST, BRAM_AFTER_KEY, BRAM_AFTER_LANTERN, BRAM_AFTER_SHARD, BRAM_FIRST, BRAM_LATE, GEARS_NOTE, INTRO, JOURNAL_ENTRIES, LOOKS } from './story.js';
import { soundError, soundGull, soundPickup, soundWin } from './audio.js';

export function freshState() {
  return {
    scene: 'title',
    mara: { x: SCENE_ENTRY.dock, y: GROUND.dock, targetX: null, walking: false },
    inventory: [],
    selected: null,
    flags: {
      crateOpened: false,
      fishTaken: false,
      gullGone: false,
      bramMet: false,
      doorUnlocked: false,
      deskOpened: false,
      paintingMoved: false,
      shardPaintingTaken: false,
      cellarUnlocked: false,
      lanternLit: false,
      chestOpened: false,
      workshopSeen: false,
      gear1: 1,
      gear2: 3,
      gear3: 2,
      winderFixed: false,
      hoistPulls: 0,
      lensHoisted: false,
      shardsPlaced: 0,
      lampOil: false,
      lampWick: false,
      lampLit: false,
      won: false,
    },
    dialogue: [],
    dialogueIndex: 0,
    journal: [],
    score: 0,
    moves: 0,
    journalOpens: 0,
    elapsedSec: 0,
    startedAt: Date.now(),
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  // Lens shards stack: Mara can carry all three at once.
  if (id !== 'shard' && hasItem(state, id)) return;
  state.inventory.push(id);
  soundPickup();
}

export function takeItem(state, id) {
  // Remove a single copy (shards are spent one at a time).
  const index = state.inventory.indexOf(id);
  if (index !== -1) state.inventory.splice(index, 1);
  if (state.selected === id && !hasItem(state, id)) state.selected = null;
}

export function addScore(state, key) {
  state.score += SCORE[key] ?? 0;
}

export function say(state, lines) {
  state.dialogue = lines;
  state.dialogueIndex = 0;
}

export function currentLine(state) {
  return state.dialogue[state.dialogueIndex] ?? null;
}

export function advanceDialogue(state) {
  if (state.dialogueIndex < state.dialogue.length - 1) {
    state.dialogueIndex += 1;
    return true;
  }
  state.dialogue = [];
  state.dialogueIndex = 0;
  return false;
}

export function addJournal(state, key, text) {
  if (!state.journal.some((entry) => entry.key === key)) {
    state.journal.push({ key, text });
  }
}

export function enterScene(state, scene) {
  state.scene = scene;
  state.mara.x = SCENE_ENTRY[scene];
  state.mara.y = GROUND[scene];
  state.mara.targetX = null;
  state.mara.walking = false;
  state.selected = null;
}

export function hotspotAt(state, x, y) {
  const list = HOTSPOTS[state.scene] ?? [];
  for (const spot of list) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

// Walk Mara to a hotspot, then do what it does. Walking is part of the feel:
// the action answers only once she arrives.
export function walkToHotspot(state, spot) {
  state.mara.targetX = spot.x + spot.w / 2;
  state.mara.walking = true;
  state.pendingAction = spot.id;
}

export function walkToPoint(state, x) {
  state.mara.targetX = Math.max(40, Math.min(1240, x));
  state.mara.walking = true;
  state.pendingAction = null;
}

export function stepWalk(state, dt) {
  if (!state.mara.walking || state.mara.targetX === null) return;
  const dx = state.mara.targetX - state.mara.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    state.mara.x = state.mara.targetX;
    state.mara.walking = false;
    state.mara.targetX = null;
    const action = state.pendingAction;
    state.pendingAction = null;
    if (action) activateHotspot(state, action);
  } else {
    state.mara.x += Math.sign(dx) * step;
  }
}

// Using an inventory item on a hotspot. Returns true when something happened.
export function useItemOn(state, item, spotId) {
  const f = state.flags;
  if (spotId === 'door' && item === 'rustyKey' && !f.doorUnlocked) {
    f.doorUnlocked = true;
    takeItem(state, 'rustyKey');
    addScore(state, 'rustyKey');
    say(state, [{ who: 'Mara', text: 'The rusty key turns with a groan. The lighthouse door is open!' }]);
    return true;
  }
  if (spotId === 'gull' && item === 'fish' && !f.gullGone) {
    f.gullGone = true;
    takeItem(state, 'fish');
    giveItem(state, 'shard');
    addScore(state, 'feedGull');
    soundGull();
    say(state, [
      { who: 'Mara', text: 'Here, you old thief. One fresh fish, as agreed.' },
      { who: 'Mara', text: 'It dropped something shiny! A shard of the great lens — the first of three.' },
    ]);
    return true;
  }
  if (spotId === 'cellarDoor' && item === 'brassKey' && !f.cellarUnlocked) {
    f.cellarUnlocked = true;
    takeItem(state, 'brassKey');
    say(state, [{ who: 'Mara', text: 'The brass key fits. The cellar stairs go down into the dark…' }]);
    return true;
  }
  if (spotId === 'lens' && item === 'shard' && f.shardsPlaced < 3) {
    takeItem(state, 'shard');
    f.shardsPlaced += 1;
    addScore(state, 'shardPlaced');
    if (f.shardsPlaced === 3) {
      addJournal(state, 'lensDone', JOURNAL_ENTRIES.lensDone);
      say(state, [{ who: 'Mara', text: 'The last shard clicks home. The lens is whole again — a perfect circle of glass.' }]);
    } else {
      say(state, [{ who: 'Mara', text: `Shard ${f.shardsPlaced} of 3 set into the frame. ${3 - f.shardsPlaced} to go.` }]);
    }
    return true;
  }
  if (spotId === 'lamp' && item === 'oilCan' && !f.lampOil) {
    f.lampOil = true;
    takeItem(state, 'oilCan');
    say(state, [{ who: 'Mara', text: 'Oil glugs into the lamp’s reservoir. Now it needs a wick.' }]);
    return true;
  }
  if (spotId === 'lamp' && item === 'wick' && f.lampOil && !f.lampWick) {
    f.lampWick = true;
    takeItem(state, 'wick');
    say(state, [{ who: 'Mara', text: 'The fresh wick drinks up the oil. One flame, and the light will burn.' }]);
    return true;
  }
  if (spotId === 'lamp' && item === 'matches' && f.lampOil && f.lampWick && !f.winderFixed) {
    say(state, [{ who: 'Mara', text: 'Oil and wick are ready — but the winding gears are seized. The lamp won’t hold a flame until they turn. The workshop, off the ground floor, holds the gears.' }]);
    return true;
  }
  if (spotId === 'lamp' && item === 'matches' && f.lampOil && f.lampWick && f.winderFixed && !f.lensHoisted) {
    say(state, [{ who: 'Mara', text: 'Oil, wick, gears wound — but the lens still hangs low. I must haul it up on the pulley rope first.' }]);
    return true;
  }
  if (spotId === 'lamp' && item === 'matches' && f.lampOil && f.lampWick && f.winderFixed && f.lensHoisted && !f.lampLit) {
    f.lampLit = true;
    f.won = true;
    takeItem(state, 'matches');
    addScore(state, 'lampLit');
    addJournal(state, 'lit', JOURNAL_ENTRIES.lit);
    return true;
  }
  return false;
}

// Combining two inventory items with each other.
export function combineItems(state, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'lantern+matches' && hasItem(state, 'lantern') && !state.flags.lanternLit) {
    state.flags.lanternLit = true;
    addScore(state, 'lanternLit');
    say(state, [{ who: 'Mara', text: 'The lantern catches with a warm, steady glow. Now I can see the cellar.' }]);
    return true;
  }
  return false;
}

export function activateHotspot(state, spotId) {
  const f = state.flags;
  state.moves += 1;
  const scene = state.scene;
  if (state.selected) {
    if (useItemOn(state, state.selected, spotId)) {
      state.selected = null;
      if (f.won) winGame(state);
      return;
    }
    say(state, [{ who: 'Mara', text: 'That doesn’t work here.' }]);
    soundError();
    state.selected = null;
    return;
  }

  if (scene === 'dock') {
    if (spotId === 'crate' && !f.crateOpened) {
      f.crateOpened = true;
      giveItem(state, 'rustyKey');
      say(state, [
        { who: 'Mara', text: 'Inside the crate: a rusty key, still warm from the sun. It must open the lighthouse door.' },
      ]);
      return;
    }
    if (spotId === 'crate') {
      say(state, [{ who: 'Mara', text: 'Only straw and old rope left in the crate.' }]);
      return;
    }
    if (spotId === 'bucket' && !f.fishTaken) {
      f.fishTaken = true;
      giveItem(state, 'fish');
      say(state, [{ who: 'Mara', text: 'A fresh fish, still flopping. The gull on the post has been eyeing it all morning.' }]);
      return;
    }
    if (spotId === 'bucket') {
      say(state, [{ who: 'Mara', text: 'The bucket is empty now, smelling of salt and seaweed.' }]);
      return;
    }
    if (spotId === 'gull' && !f.gullGone) {
      say(state, [{ who: 'Mara', text: 'The gull glares at me, guarding something shiny under its claw. It wants a fish, I’d bet my boots on it.' }]);
      return;
    }
    if (spotId === 'gull') {
      say(state, [{ who: 'Mara', text: 'The gull is gone, off to brag to the other gulls.' }]);
      return;
    }
    if (spotId === 'bram') {
      if (!f.bramMet) {
        f.bramMet = true;
        giveItem(state, 'lantern');
        addScore(state, 'talkBram');
        addJournal(state, 'lantern', JOURNAL_ENTRIES.lantern);
        say(state, BRAM_FIRST);
      } else if (f.chestOpened && !f.winderFixed) {
        say(state, BRAM_AFTER_CHEST);
      } else if (f.chestOpened && !f.lensHoisted) {
        say(state, BRAM_AFTER_GEARS);
      } else if (f.chestOpened) {
        say(state, BRAM_AFTER_HOIST);
      } else if (f.lanternLit) {
        say(state, BRAM_AFTER_LANTERN);
      } else if (f.gullGone && !f.doorUnlocked) {
        say(state, BRAM_AFTER_SHARD);
      } else if (f.doorUnlocked) {
        say(state, BRAM_AFTER_KEY);
      } else {
        say(state, BRAM_LATE);
      }
      return;
    }
    if (spotId === 'boat') {
      say(state, LOOKS.boat);
      return;
    }
    if (spotId === 'path') {
      enterScene(state, 'base');
      return;
    }
  }

  if (scene === 'base') {
    if (spotId === 'door') {
      if (!f.doorUnlocked) {
        say(state, [{ who: 'Mara', text: 'Locked fast. The key must be somewhere on the dock — Elias always left one in the crate.' }]);
      } else {
        say(state, [{ who: 'Mara', text: 'The door stands open. The lamp room waits above, and the cellar below.' }]);
      }
      return;
    }
    if (spotId === 'desk' && !f.deskOpened) {
      f.deskOpened = true;
      giveItem(state, 'matches');
      giveItem(state, 'brassKey');
      giveItem(state, 'logbook');
      addScore(state, 'matchesFound');
      addJournal(state, 'logbook', JOURNAL_ENTRIES.logbook);
      say(state, [
        { who: 'Mara', text: 'In the drawer: a box of matches, a brass key, and Elias’s logbook!' },
        { who: 'Mara', text: '“The lens broke in three. One shard the gull stole, one behind the storm painting, one locked in the cellar chest.”' },
      ]);
      return;
    }
    if (spotId === 'desk') {
      say(state, [{ who: 'Mara', text: 'The desk drawer is empty now, except for a dried-up inkwell.' }]);
      return;
    }
    if (spotId === 'painting' && !f.paintingMoved) {
      f.paintingMoved = true;
      say(state, [{ who: 'Mara', text: 'The painting swings aside on a hidden hinge — and there, tucked in the wall, glints a lens shard!' }]);
      return;
    }
    if (spotId === 'painting' && !f.shardPaintingTaken) {
      f.shardPaintingTaken = true;
      giveItem(state, 'shard');
      addScore(state, 'shardPainting');
      say(state, [{ who: 'Mara', text: 'The second shard! Two of three. The last one must be in the cellar chest.' }]);
      return;
    }
    if (spotId === 'painting') {
      say(state, LOOKS.painting);
      return;
    }
    if (spotId === 'cellarDoor') {
      if (!f.cellarUnlocked) {
        say(state, [{ who: 'Mara', text: 'Locked. The brass key from the desk should fit — Elias kept the cellar key close.' }]);
      } else {
        enterScene(state, 'cellar');
      }
      return;
    }
    if (spotId === 'workshop') {
      if (!f.workshopSeen) {
        f.workshopSeen = true;
        say(state, [
          { who: 'Mara', text: 'Elias’s workshop — oil, brass, and the smell of old rope. The great winding gears hang silent on the wall.' },
        ]);
      }
      enterScene(state, 'workshop');
      return;
    }
    if (spotId === 'stairs') {
      enterScene(state, 'lamp');
      return;
    }
    if (spotId === 'exit') {
      enterScene(state, 'dock');
      return;
    }
  }

  if (scene === 'cellar') {
    if (spotId === 'chest') {
      if (!f.lanternLit) {
        say(state, [{ who: 'Mara', text: 'I can barely see my own hands. I need light — matches and the lantern, together.' }]);
        return;
      }
      if (!f.chestOpened) {
        f.chestOpened = true;
        giveItem(state, 'oilCan');
        giveItem(state, 'wick');
        giveItem(state, 'shard');
        addScore(state, 'chestOpened');
        addJournal(state, 'oil', JOURNAL_ENTRIES.oil);
        say(state, [
          { who: 'Mara', text: 'The chest opens! An oil can, a fresh wick — and the third lens shard, wrapped in oilcloth.' },
          { who: 'Mara', text: 'Three shards. Now up to the lamp room: lens, oil, wick, flame.' },
        ]);
        return;
      }
      say(state, [{ who: 'Mara', text: 'The chest is empty. Its treasure is already in my pack.' }]);
      return;
    }
    if (spotId === 'barrels') {
      say(state, LOOKS.barrels);
      return;
    }
    if (spotId === 'cobweb') {
      say(state, LOOKS.cobweb);
      return;
    }
    if (spotId === 'stairsUp') {
      enterScene(state, 'base');
      return;
    }
  }

  if (scene === 'workshop') {
    if (spotId === 'gear1' || spotId === 'gear2' || spotId === 'gear3') {
      if (f.winderFixed) {
        say(state, [{ who: 'Mara', text: 'The clockwork hums, steady and true. The lamp will hold its light.' }]);
        return;
      }
      f[spotId] = (f[spotId] + 1) % 4;
      if (f.gear1 === 0 && f.gear2 === 0 && f.gear3 === 0) {
        f.winderFixed = true;
        addScore(state, 'gearsFixed');
        addJournal(state, 'winder', JOURNAL_ENTRIES.winder);
        say(state, [
          { who: 'Mara', text: 'Click — click — CLICK. All three teeth point to the sky, and the winding gears shudder back to life!' },
          { who: 'Mara', text: 'The lamp can hold its light now. Up to the lamp room: lens, oil, wick, flame.' },
        ]);
      } else {
        say(state, [{ who: 'Mara', text: 'The gear turns with a brass click. Not yet — its tooth must point to the sky.' }]);
      }
      return;
    }
    if (spotId === 'workbench') {
      say(state, LOOKS.workbench);
      return;
    }
    if (spotId === 'note') {
      addJournal(state, 'gears', JOURNAL_ENTRIES.gears);
      say(state, GEARS_NOTE);
      return;
    }
    if (spotId === 'exit') {
      enterScene(state, 'base');
      return;
    }
  }

  if (scene === 'lamp') {
    if (spotId === 'lens') {
      if (f.shardsPlaced === 3) {
        say(state, [{ who: 'Mara', text: f.lensHoisted ? 'The lens is whole and hauled high, waiting for the lamp beneath it to burn.' : 'The lens is whole — but it hangs low. The pulley rope will haul it up.' }]);
      } else {
        say(state, [{ who: 'Mara', text: `The lens frame gapes open — ${3 - f.shardsPlaced} shard${3 - f.shardsPlaced === 1 ? '' : 's'} still missing. Select a shard in my pack, then click the frame.` }]);
      }
      return;
    }
    if (spotId === 'pulley') {
      if (f.shardsPlaced < 3) {
        say(state, [{ who: 'Mara', text: 'The pulley rope, rigged to haul the great lens up. But the lens isn’t whole yet — no point hauling a broken frame.' }]);
        return;
      }
      if (f.lensHoisted) {
        say(state, [{ who: 'Mara', text: 'The lens sits high in its frame, locked and true. It only needs the flame now.' }]);
        return;
      }
      f.hoistPulls += 1;
      if (f.hoistPulls >= 3) {
        f.lensHoisted = true;
        addScore(state, 'lensHoisted');
        addJournal(state, 'hoist', JOURNAL_ENTRIES.hoist);
        say(state, [
          { who: 'Mara', text: 'Heave — and CLICK! The lens locks high in its frame, ready to catch the flame.' },
          { who: 'Mara', text: 'Now: oil, wick, flame. The Starling is counting on me.' },
        ]);
      } else {
        say(state, [{ who: 'Mara', text: `Heave! The lens rises a notch — ${3 - f.hoistPulls} more pull${3 - f.hoistPulls === 1 ? '' : 's'} and it will lock.` }]);
      }
      return;
    }
    if (spotId === 'lamp') {
      if (!f.lampOil) {
        say(state, [{ who: 'Mara', text: 'The lamp’s reservoir is dry. It needs oil first, then a wick, then a flame.' }]);
      } else if (!f.lampWick) {
        say(state, [{ who: 'Mara', text: 'Oil is in. The lamp needs a fresh wick before it can burn.' }]);
      } else if (!f.lampLit) {
        say(state, [{ who: 'Mara', text: f.winderFixed ? (f.lensHoisted ? 'Oil and wick, ready. Strike a match — and the light comes home.' : 'Oil and wick, ready — but the lens still hangs low. Haul it up on the pulley first.') : 'Oil and wick, ready — but the winding gears are seized. I must fix them in the workshop first.' }]);
      }
      return;
    }
    if (spotId === 'window') {
      say(state, LOOKS.window);
      return;
    }
    if (spotId === 'stairsDown') {
      enterScene(state, 'base');
      return;
    }
  }
}

export function winGame(state) {
  state.scene = 'end';
  state.dialogue = [];
  state.dialogueIndex = 0;
  state.selected = null;
  state.elapsedSec = Math.round((Date.now() - state.startedAt) / 1000);
  soundWin();
}

// The next thing Mara should do, so the top bar can always point the player
// at the story instead of leaving them stuck.
export function nextHint(state) {
  const f = state.flags;
  if (!f.bramMet) return 'Talk to Old Bram on the dock';
  if (!f.doorUnlocked) return 'Find the key to the lighthouse door';
  if (!f.deskOpened) return 'Search the keeper’s desk';
  if (!f.paintingMoved || !f.shardPaintingTaken) return 'Something hides behind the storm painting';
  if (!f.lanternLit) return 'Light Bram’s lantern — matches + lantern, together';
  if (!f.chestOpened) return 'Open the cellar chest';
  if (!f.winderFixed) return 'Fix the winding gears in the workshop';
  if (f.shardsPlaced < 3) return `Set the lens shards into the frame (${f.shardsPlaced}/3)`;
  if (!f.lensHoisted) return 'Haul the lens up with the pulley rope';
  if (!f.lampOil) return 'Oil the great lamp';
  if (!f.lampWick) return 'Fit a fresh wick';
  if (!f.lampLit) return 'Strike a match — light the lamp!';
  return 'The light is lit — the Starling is safe!';
}

export function startGame(state) {
  state.scene = 'dock';
  state.mara.x = SCENE_ENTRY.dock;
  state.mara.y = GROUND.dock;
  say(state, INTRO);
}
