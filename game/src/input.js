// input.js — mouse and keyboard: clicking a hotspot walks Mara there and
// then acts; clicking an inventory item selects it; Tab and the arrow keys
// cycle the hotspots so the whole game plays from the keyboard too.
import { HOTSPOTS, VIEW } from './config.js';
import { advanceDialogue, hotspotAt, walkToHotspot, walkToPoint } from './world.js';
import { soundClick } from './audio.js';

export function bindInput(canvas, game) {
  let hover = null;
  let hoverIndex = -1;
  let lastScene = game.state.scene;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    hover = hotspotAt(game.state, p.x, p.y);
    game.hover = hover;
    canvas.style.cursor = hover ? 'pointer' : 'default';
    game.hoverPoint = p;
  });

  canvas.addEventListener('mouseleave', () => {
    game.hover = null;
    hover = null;
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    if (game.state.scene === 'title') {
      game.startFromTitle();
      return;
    }
    if (game.state.scene === 'end') return;
    // A dialogue line is showing: a click on the scene advances it first.
    if (game.state.dialogue.length > 0) {
      advanceDialogue(game.state);
      game.syncDom();
      return;
    }
    const spot = hotspotAt(game.state, p.x, p.y);
    if (spot) {
      soundClick();
      walkToHotspot(game.state, spot);
    } else {
      walkToPoint(game.state, p.x);
    }
    game.syncDom();
  });

  document.addEventListener('keydown', (event) => {
    const state = game.state;
    if (state.scene !== lastScene) {
      lastScene = state.scene;
      hoverIndex = -1;
    }
    if (event.key === 'j' || event.key === 'J') {
      game.toggleJournal();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      game.toggleMute();
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      if (state.scene === 'end') game.restart();
      return;
    }
    if (state.scene === 'title' && (event.key === 'Enter' || event.key === ' ')) {
      game.startFromTitle();
      return;
    }
    if (state.scene === 'end') return;
    if (event.key === 'Escape') {
      state.selected = null;
      game.syncDom();
      return;
    }
    if (event.key === 'Tab' || event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const spots = HOTSPOTS[state.scene] ?? [];
      if (spots.length === 0) return;
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      hoverIndex = (hoverIndex + dir + spots.length) % spots.length;
      game.hover = spots[hoverIndex];
      game.syncDom();
      return;
    }
    if (event.key === 'Enter' && game.hover) {
      walkToHotspot(state, game.hover);
      game.syncDom();
    }
  });

  return {
    get hover() {
      return hover;
    },
  };
}
