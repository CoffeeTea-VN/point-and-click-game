// shots.js — the screenshot scenes behind ?shot=cover|play|puzzle|end.
// Each one sets the real game state directly (a scene, an inventory, a
// dialogue line) so the frame is exactly what a player would see at that
// moment, and the same query always gives the same frame.
import { HOTSPOTS } from './config.js';
import { addJournal, enterScene, giveItem, say, startGame } from './world.js';
import { JOURNAL_ENTRIES } from './story.js';

function baseState(game, scene, items) {
  const state = game.state;
  startGame(state);
  state.dialogue = [];
  state.dialogueIndex = 0;
  for (const item of items) giveItem(state, item);
  enterScene(state, scene);
  return state;
}

export function stageShot(name, game) {
  game.noFade = true;
  if (name === 'play') {
    const state = baseState(game, 'dock', ['rustyKey', 'fish']);
    state.mara.x = 700;
    say(state, [
      { who: 'Bram', text: 'Take my storm lantern, girl. The cellar below the lighthouse is black as a whale’s belly.' },
    ]);
    game.hover = HOTSPOTS.dock.find((s) => s.id === 'bram');
    return;
  }
  if (name === 'puzzle') {
    const state = baseState(game, 'workshop', ['lantern', 'matches', 'logbook']);
    // a coherent mid-game state: everything before the gears is done (550 pts)
    state.flags.bramMet = true;
    state.flags.crateOpened = true;
    state.flags.fishTaken = true;
    state.flags.gullGone = true;
    state.flags.doorUnlocked = true;
    state.flags.paintingMoved = true;
    state.flags.shardPaintingTaken = true;
    state.flags.lanternLit = true;
    state.flags.cellarUnlocked = true;
    state.flags.chestOpened = true;
    state.flags.deskOpened = true;
    state.score = 550;
    state.flags.gear1 = 1;
    state.flags.gear2 = 0;
    state.flags.gear3 = 2;
    state.mara.x = 640;
    addJournal(state, 'gears', JOURNAL_ENTRIES.gears);
    say(state, [
      { who: 'Mara', text: 'One gear points to the sky — turn the others till all three teeth point up.' },
    ]);
    game.hover = HOTSPOTS.workshop.find((s) => s.id === 'gear1');
    return;
  }
  if (name === 'end') {
    const state = baseState(game, 'lamp', []);
    state.flags.shardsPlaced = 3;
    state.flags.lampOil = true;
    state.flags.lampWick = true;
    state.flags.lampLit = true;
    state.flags.won = true;
    state.score = 1000;
    state.moves = 32;
    state.elapsedSec = 326;
    state.journalOpens = 2;
    state.scene = 'end';
    return;
  }
  // cover: the lamp room, the lens whole and hauled high, the lamp LIT,
  // beams sweeping out — the most beautiful frame in the game.
  const state = baseState(game, 'lamp', ['lantern', 'logbook']);
  // a coherent end-game state: everything solved, the lamp burning (1000 pts)
  state.flags.bramMet = true;
  state.flags.crateOpened = true;
  state.flags.fishTaken = true;
  state.flags.gullGone = true;
  state.flags.doorUnlocked = true;
  state.flags.paintingMoved = true;
  state.flags.shardPaintingTaken = true;
  state.flags.lanternLit = true;
  state.flags.cellarUnlocked = true;
  state.flags.chestOpened = true;
  state.flags.deskOpened = true;
  state.flags.winderFixed = true;
  state.flags.shardsPlaced = 3;
  state.flags.lampOil = true;
  state.flags.lampWick = true;
  state.flags.lampLit = true;
  state.flags.lensHoisted = true;
  state.flags.hoistPulls = 3;
  state.flags.won = true;
  state.score = 1000;
  state.mara.x = 480;
  addJournal(state, 'lit', JOURNAL_ENTRIES.lit);
  say(state, [
    { who: 'Mara', text: 'It burns! Oh, it burns bright as a second sun!' },
  ]);
}
