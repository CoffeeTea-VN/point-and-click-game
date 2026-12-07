// render.js — the frame loop and the DOM around the canvas: the painted scene,
// the glowing hotspots, Mara walking, the dialogue bar, the inventory strip,
// the journal panel and the score. The canvas is the game; the DOM is its furniture.
import { HOTSPOTS, ITEM_DEFS, VIEW } from './config.js';
import { currentLine, nextHint } from './world.js';
import { drawMara, paintEnding, paintScene, paintTitle } from './art.js';
import { JOURNAL_INTRO } from './story.js';

export function createRenderer(canvas, dom, game) {
  const ctx = canvas.getContext('2d');
  let last = performance.now();
  let lastScene = game.state.scene;
  let sceneSince = performance.now();

  function drawHotspotGlow(t) {
    const state = game.state;
    if (state.scene === 'title' || state.scene === 'end') return;
    const spots = HOTSPOTS[state.scene] ?? [];
    const pulse = 0.55 + Math.sin(t * 3) * 0.25;
    for (const spot of spots) {
      const isHover = game.hover && game.hover.id === spot.id;
      const cx = spot.x + spot.w / 2;
      const cy = spot.y + spot.h / 2;
      ctx.save();
      ctx.globalAlpha = isHover ? 0.95 : pulse * 0.6;
      ctx.strokeStyle = isHover ? '#ffd166' : '#ffe9a8';
      ctx.lineWidth = isHover ? 4 : 2.5;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -t * 24;
      ctx.strokeRect(spot.x, spot.y, spot.w, spot.h);
      ctx.setLineDash([]);
      // a small sparkle at the hotspot's centre so every usable thing reads at a glance
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(cx, cy, isHover ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a5a10';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (isHover) {
        ctx.save();
        ctx.font = 'bold 18px Georgia, serif';
        const label = `${spot.verb} — ${spot.label}`;
        const w = ctx.measureText(label).width + 22;
        const lx = Math.max(8, Math.min(VIEW.width - w - 8, cx - w / 2));
        const ly = Math.max(8, spot.y - 34);
        ctx.fillStyle = 'rgba(10,12,28,0.88)';
        ctx.fillRect(lx, ly, w, 26);
        ctx.strokeStyle = '#ffd166';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(lx, ly, w, 26);
        ctx.fillStyle = '#ffe9a8';
        ctx.textAlign = 'left';
        ctx.fillText(label, lx + 11, ly + 18);
        ctx.restore();
      }
    }
  }

  function frame(now) {
    const t = now / 1000;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const state = game.state;
    if (state.scene !== lastScene) {
      lastScene = state.scene;
      sceneSince = now;
    }
    if (state.scene !== 'title' && state.scene !== 'end') {
      game.stepWalk(dt);
    }
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    if (state.scene === 'title') {
      paintTitle(ctx, t);
    } else if (state.scene === 'end') {
      paintEnding(ctx, state, t);
    } else {
      paintScene(ctx, state.scene, state, t);
      drawHotspotGlow(t);
      drawMara(ctx, state.mara.x, state.mara.y, state.mara.walking, t);
    }
    if (!game.noFade) {
      const fade = 1 - (now - sceneSince) / 300;
      if (fade > 0) {
        ctx.fillStyle = `rgba(4,6,16,${(fade * 0.85).toFixed(3)})`;
        ctx.fillRect(0, 0, VIEW.width, VIEW.height);
      }
    }
    requestAnimationFrame(frame);
  }

  function syncDom() {
    const state = game.state;
    dom.score.textContent = `Score ${state.score}`;
    const line = currentLine(state);
    if (line) {
      dom.dialogue.classList.remove('hidden');
      dom.dialogueName.textContent = line.who;
      dom.dialogueText.textContent = line.text;
      dom.dialogue.dataset.who = line.who.toLowerCase();
    } else {
      dom.dialogue.classList.add('hidden');
    }
    // inventory strip
    dom.inventory.innerHTML = '';
    if (state.inventory.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'inv-empty';
      empty.textContent = 'Inventory is empty — click things in the scene to pick them up.';
      dom.inventory.appendChild(empty);
    }
    const counts = new Map();
    for (const id of state.inventory) counts.set(id, (counts.get(id) ?? 0) + 1);
    for (const [id, n] of counts) {
      const def = ITEM_DEFS[id];
      const slot = document.createElement('button');
      slot.className = 'inv-slot' + (state.selected === id ? ' selected' : '');
      slot.type = 'button';
      slot.innerHTML = `<span class="inv-glyph">${def.glyph}</span><span class="inv-name">${def.name}</span>`;
      if (n > 1) {
        const badge = document.createElement('span');
        badge.className = 'inv-count';
        badge.textContent = '×' + n;
        slot.appendChild(badge);
      }
      slot.title = state.selected === id
        ? 'Selected — click a hotspot to use it, or click again to put it away'
        : `Click to select ${def.name}`;
      slot.addEventListener('click', () => game.clickInventory(id));
      dom.inventory.appendChild(slot);
    }
    const shards = state.flags.shardsPlaced;
    dom.objective.textContent = state.flags.won
      ? 'The light is lit — the Starling is safe!'
      : `Next: ${nextHint(state)} · Shards ${shards}/3 set`;
    // the dawn bar: how much of the light is restored before sunrise
    const pct = Math.round((state.score / 1000) * 100);
    dom.dawnFill.style.width = `${pct}%`;
    dom.dawnLabel.textContent = state.flags.won
      ? 'Dawn breaks — the light is lit!'
      : `Before dawn — ${pct}% of the light restored`;
  }

  function syncJournal() {
    const state = game.state;
    dom.journalList.innerHTML = '';
    const intro = document.createElement('li');
    intro.textContent = JOURNAL_INTRO;
    dom.journalList.appendChild(intro);
    const prog = document.createElement('li');
    prog.className = 'journal-progress';
    const f = state.flags;
    prog.textContent = `Lens shards set: ${f.shardsPlaced}/3 · Lens: ${f.lensHoisted ? 'raised ✓' : 'low —'} · Lamp: oil ${f.lampOil ? '✓' : '—'} · wick ${f.lampWick ? '✓' : '—'} · flame ${f.lampLit ? '✓' : '—'} · gears ${f.winderFixed ? 'wound ✓' : 'seized —'}`;
    dom.journalList.appendChild(prog);
    for (const entry of state.journal) {
      const li = document.createElement('li');
      li.textContent = entry.text;
      dom.journalList.appendChild(li);
    }
  }

  return { frame, syncDom, syncJournal };
}
