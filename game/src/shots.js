// shots.js — the screenshot scenes behind ?shot=cover|play|puzzle|end.
// Each one sets the real game state directly (a scene, an inventory, a
// dialogue line) so the frame is exactly what a player would see at that
// moment, and the same query always gives the same frame.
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
  if (name === 'play') {
    const state = baseState(game, 'dock', ['rustyKey', 'fish']);
    state.mara.x = 700;
    say(state, [
      { who: 'Bram', text: 'Take my storm lantern, girl. The cellar below the lighthouse is black as a whale’s belly.' },
    ]);
    return;
  }
  if (name === 'puzzle') {
    const state = baseState(game, 'cellar', ['lantern', 'brassKey', 'matches']);
    state.flags.lanternLit = true;
    state.flags.cellarUnlocked = true;
    state.flags.chestOpened = true;
    giveItem(state, 'oilCan');
    giveItem(state, 'wick');
    giveItem(state, 'shard');
    state.mara.x = 420;
    addJournal(state, 'oil', JOURNAL_ENTRIES.oil);
    say(state, [
      { who: 'Mara', text: 'The chest opens! An oil can, a fresh wick — and the third lens shard, wrapped in oilcloth.' },
    ]);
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
    state.moves = 24;
    state.scene = 'end';
    return;
  }
  // cover: the lamp room, the lens whole, the lamp ready to light — the most
  // beautiful frame in the game, with a dialogue line and a full inventory.
  const state = baseState(game, 'lamp', ['oilCan', 'wick', 'matches']);
  state.flags.shardsPlaced = 3;
  state.flags.lampOil = false;
  state.flags.lampWick = false;
  state.mara.x = 480;
  addJournal(state, 'lensDone', JOURNAL_ENTRIES.lensDone);
  say(state, [
    { who: 'Mara', text: 'The lens is whole again — now oil, then a wick, then one brave little flame.' },
  ]);
}
