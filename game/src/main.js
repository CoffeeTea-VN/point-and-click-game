// main.js — the bootstrap: wire the canvas, the input, the renderer and the
// sound together, open on the title screen, and (only when ?shot= is given)
// stage a screenshot scene. ?selftest=1 plays the whole game by script and
// writes the result into the page, so a headless browser can verify it.
import { HOTSPOTS } from './config.js';
import { freshState, advanceDialogue, combineItems, startGame, stepWalk, walkToHotspot } from './world.js';
import { createRenderer } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { soundSuccess, startSea, toggleMute } from './audio.js';
import { ENDING_LINES } from './story.js';

const canvas = document.getElementById('game');
const dom = {
  score: document.getElementById('score'),
  objective: document.getElementById('objective'),
  dawnFill: document.getElementById('dawn-fill'),
  dawnLabel: document.getElementById('dawn-label'),
  dialogue: document.getElementById('dialogue'),
  dialogueName: document.getElementById('dialogue-name'),
  dialogueText: document.getElementById('dialogue-text'),
  inventory: document.getElementById('inventory'),
  journal: document.getElementById('journal'),
  journalList: document.getElementById('journal-list'),
  journalClose: document.getElementById('journal-close'),
  journalBtn: document.getElementById('journal-btn'),
  muteBtn: document.getElementById('mute-btn'),
  restartBtn: document.getElementById('restart-btn'),
};

const game = {
  state: freshState(),
  hover: null,
  hoverPoint: null,
  renderer: null,

  stepWalk(dt) {
    stepWalk(this.state, dt);
  },
  syncDom() {
    this.renderer.syncDom();
  },
  startFromTitle() {
    startSea();
    startGame(this.state);
    this.syncDom();
  },
  restart() {
    this.state = freshState();
    startGame(this.state);
    this.syncDom();
  },
  toggleJournal() {
    const nowHidden = dom.journal.classList.toggle('hidden');
    if (!nowHidden) {
      this.state.journalOpens = (this.state.journalOpens ?? 0) + 1;
      this.renderer.syncJournal();
    }
  },
  toggleMute() {
    const muted = toggleMute();
    dom.muteBtn.textContent = muted ? '🔇 Sound off' : '🔊 Sound on';
  },
  clickInventory(id) {
    const state = this.state;
    if (state.scene === 'title' || state.scene === 'end') return;
    if (state.selected === id) {
      state.selected = null;
    } else if (state.selected && combineItems(state, state.selected, id)) {
      state.selected = null;
      soundSuccess();
    } else if (state.selected) {
      state.selected = id;
    } else {
      state.selected = id;
    }
    this.syncDom();
  },
};

game.renderer = createRenderer(canvas, dom, game);
bindInput(canvas, game);

dom.journalBtn.addEventListener('click', () => game.toggleJournal());
dom.journalClose.addEventListener('click', () => game.toggleJournal());
dom.muteBtn.addEventListener('click', () => game.toggleMute());
dom.restartBtn.addEventListener('click', () => game.restart());
dom.dialogue.addEventListener('click', () => {
  advanceDialogue(game.state);
  game.syncDom();
});

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  game.state = freshState();
  stageShot(shot, game);
  game.syncDom();
  requestAnimationFrame((now) => game.renderer.frame(now));
} else {
  game.syncDom();
  requestAnimationFrame((now) => game.renderer.frame(now));
}

// ---- self-test: play the whole game by script, report into the page ----
if (params.get('selftest') === '1') {
  const log = [];
  const result = document.createElement('div');
  result.id = 'selftest';
  document.body.appendChild(result);
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function doHotspot(id) {
    const state = game.state;
    const spot = (HOTSPOTS[state.scene] ?? []).find((s) => s.id === id);
    if (!spot) throw new Error(`no hotspot ${id} in scene ${state.scene}`);
    walkToHotspot(state, spot);
    // Drive the walk synchronously so the test never depends on rAF pacing.
    let guard = 0;
    while (state.mara.walking && guard < 2000) {
      stepWalk(state, 1 / 30);
      guard += 1;
    }
    if (state.mara.walking) throw new Error(`Mara never reached ${id}`);
    if (state.dialogue.length > 0) {
      while (state.dialogue.length > 0) advanceDialogue(state);
    }
    game.syncDom();
    log.push(`${state.scene}:${id} ok (score ${state.score})`);
  }

  async function useItem(item, hotspotId) {
    game.state.selected = item;
    await doHotspot(hotspotId);
    log.push(`used ${item} on ${hotspotId}`);
  }

  (async () => {
    try {
      if (!shot && game.state.scene !== 'title') throw new Error(`title screen missing, scene=${game.state.scene}`);
      startSea();
      startGame(game.state);
      game.syncDom();
      await sleep(200);
      await doHotspot('crate');
      await doHotspot('bucket');
      await doHotspot('bram');
      await useItem('fish', 'gull');
      await doHotspot('path');
      await useItem('rustyKey', 'door');
      await doHotspot('desk');
      await doHotspot('painting');
      await doHotspot('painting');
      await doHotspot('workshop');
      await doHotspot('note');
      await doHotspot('gear1');
      await doHotspot('gear1');
      await doHotspot('gear1');
      await doHotspot('gear2');
      await doHotspot('gear3');
      await doHotspot('gear3');
      if (!game.state.flags.winderFixed) throw new Error('winder not fixed after gear puzzle');
      await doHotspot('exit');
      await useItem('brassKey', 'cellarDoor');
      await doHotspot('cellarDoor');
      game.clickInventory('matches');
      game.clickInventory('lantern');
      await sleep(200);
      await doHotspot('chest');
      await doHotspot('stairsUp');
      await doHotspot('stairs');
      await useItem('shard', 'lens');
      await useItem('shard', 'lens');
      await useItem('shard', 'lens');
      await doHotspot('pulley');
      await doHotspot('pulley');
      await doHotspot('pulley');
      if (!game.state.flags.lensHoisted) throw new Error('lens not hoisted after pulley pulls');
      await useItem('oilCan', 'lamp');
      await useItem('wick', 'lamp');
      await useItem('matches', 'lamp');
      await sleep(300);
      const state = game.state;
      const won = state.scene === 'end' && state.flags.won && state.flags.lampLit && state.flags.winderFixed && state.flags.lensHoisted && state.score === 1000;
      log.push(`FINAL scene=${state.scene} score=${state.score} moves=${state.moves} winderFixed=${state.flags.winderFixed} lensHoisted=${state.flags.lensHoisted} won=${won}`);
      result.textContent = won ? `SELFTEST PASS | ${log.join(' ; ')}` : `SELFTEST FAIL | ${log.join(' ; ')}`;
      result.dataset.status = won ? 'pass' : 'fail';
    } catch (err) {
      result.textContent = `SELFTEST ERROR: ${err.message} | ${log.join(' ; ')}`;
      result.dataset.status = 'error';
    }
  })();
}

// The ending lines are spoken by the renderer through the dialogue bar when
// the lamp lights; keep them reachable so the story stays in one place.
export { ENDING_LINES };
