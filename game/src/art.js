// art.js — every picture in the game is painted here, in code, on one canvas:
// night skies, the sea, the lighthouse, the dock, the rooms inside. Nothing is
// loaded from a file; the painter draws with gradients, shapes and light.
import { VIEW } from './config.js';

function lerp(a, b, t) { return a + (b - a) * t; }

function lerpColor(c1, c2, t) {
  const p = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const [r1, g1, b1] = p(c1);
  const [r2, g2, b2] = p(c2);
  return `rgb(${Math.round(lerp(r1, r2, t))},${Math.round(lerp(g1, g2, t))},${Math.round(lerp(b1, b2, t))})`;
}

// How close dawn is: 0 at night, 1 when the lamp burns. Every solved step
// pushes the sky a little brighter, so the world visibly warms as Mara works.
export function dawnProgress(state) {
  const f = state.flags;
  let p = 0;
  p += f.shardsPlaced * 0.08;
  if (f.lanternLit) p += 0.08;
  if (f.chestOpened) p += 0.12;
  if (f.winderFixed) p += 0.16;
  if (f.lensHoisted) p += 0.16;
  if (f.lampLit) p += 0.24;
  return Math.min(1, p);
}

function dawnSky(ctx, progress) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, lerpColor('#0b1026', '#2c3e6b', progress));
  g.addColorStop(0.55, lerpColor('#1b2a4a', '#8a5a6e', progress));
  g.addColorStop(1, lerpColor('#2f4a5e', '#e8a33d', progress));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

// The sun itself, low and golden, fading in once the story is past halfway.
function dawnSun(ctx, x, y, progress) {
  if (progress <= 0.5) return;
  const a = (progress - 0.5) * 2;
  const g = ctx.createRadialGradient(x, y, 4, x, y, 120);
  g.addColorStop(0, `rgba(255,214,120,${(0.9 * a).toFixed(3)})`);
  g.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 120, y - 120, 240, 240);
  ctx.fillStyle = `rgba(255,233,168,${(0.95 * a).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.fill();
}

// Fireflies outside, dust motes inside: tiny golden lights drifting on the air.
function fireflies(ctx, seed, count, t, x0, y0, x1, y1) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < count; i += 1) {
    const bx = x0 + rnd() * (x1 - x0);
    const by = y0 + rnd() * (y1 - y0);
    const ph = rnd() * Math.PI * 2;
    const x = bx + Math.sin(t * 0.4 + ph) * 12;
    const y = by + Math.cos(t * 0.3 + ph * 1.7) * 8;
    const a = 0.25 + 0.45 * Math.abs(Math.sin(t * 1.4 + ph));
    ctx.fillStyle = `rgba(255,220,130,${(a * 0.35).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,240,180,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(640, 360, 300, 640, 360, 780);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function sky(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
}

function stars(ctx, seed, count, t = 0) {
  let s = seed;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  ctx.fillStyle = '#fff8dc';
  for (let i = 0; i < count; i += 1) {
    const x = rnd() * VIEW.width;
    const y = rnd() * 300;
    const r = rnd() * 1.6 + 0.5;
    const base = 0.35 + rnd() * 0.6;
    const ph = rnd() * Math.PI * 2;
    ctx.globalAlpha = base * (0.6 + 0.4 * Math.sin(t * 2 + ph));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3);
  g.addColorStop(0, 'rgba(255,244,200,0.55)');
  g.addColorStop(1, 'rgba(255,244,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  ctx.fillStyle = '#ffedb8';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,190,120,0.5)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, y, base, crest, t = 0) {
  const g = ctx.createLinearGradient(0, y, 0, VIEW.height);
  g.addColorStop(0, crest);
  g.addColorStop(1, base);
  ctx.fillStyle = g;
  ctx.fillRect(0, y, VIEW.width, VIEW.height - y);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const yy = y + 22 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 40) {
      const wave = Math.sin((x + row * 130 + t * 36) / 90) * 5;
      if (x === 0) ctx.moveTo(x, yy + wave);
      else ctx.lineTo(x, yy + wave);
    }
    ctx.stroke();
  }
}

function lighthouseTower(ctx, x, baseY, h, lit, beamT) {
  const w = 110;
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath();
  ctx.moveTo(x - w / 2, baseY);
  ctx.lineTo(x - w / 2 + 14, baseY - h);
  ctx.lineTo(x + w / 2 - 14, baseY - h);
  ctx.lineTo(x + w / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0392b';
  for (let i = 0; i < 3; i += 1) {
    const yy = baseY - h * (0.18 + i * 0.28);
    ctx.fillRect(x - w / 2 + 8 + i * 2, yy, w - 16 - i * 4, h * 0.13);
  }
  // gallery + lamp room
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(x - 62, baseY - h - 26, 124, 12);
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a4a5a';
  ctx.fillRect(x - 46, baseY - h - 78, 92, 52);
  ctx.strokeStyle = '#1c2833';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 46, baseY - h - 78, 92, 52);
  ctx.beginPath();
  ctx.moveTo(x - 52, baseY - h - 78);
  ctx.lineTo(x, baseY - h - 108);
  ctx.lineTo(x + 52, baseY - h - 78);
  ctx.closePath();
  ctx.fillStyle = '#c0392b';
  ctx.fill();
  if (lit) {
    const g = ctx.createRadialGradient(x, baseY - h - 52, 10, x, baseY - h - 52, 260);
    g.addColorStop(0, 'rgba(255,233,168,0.85)');
    g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 260, baseY - h - 312, 520, 520);
    // the beam sweeps: it rocks gently from side to side, like a real beacon
    const tilt = beamT === undefined ? 0 : Math.sin(beamT * 0.6) * 60;
    ctx.fillStyle = 'rgba(255,233,168,0.22)';
    ctx.beginPath();
    ctx.moveTo(x, baseY - h - 52);
    ctx.lineTo(x - 420, baseY - h - 110 + tilt);
    ctx.lineTo(x - 420, baseY - h + 6 + tilt);
    ctx.closePath();
    ctx.moveTo(x, baseY - h - 52);
    ctx.lineTo(x + 420, baseY - h - 110 - tilt);
    ctx.lineTo(x + 420, baseY - h + 6 - tilt);
    ctx.closePath();
    ctx.fill();
  }
}

function plankFloor(ctx, y) {
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(0, y, VIEW.width, VIEW.height - y);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, VIEW.height);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(0, y + 26);
  ctx.lineTo(VIEW.width, y + 26);
  ctx.stroke();
}

function woodWall(ctx, tone) {
  ctx.fillStyle = tone;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW.width; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, VIEW.height);
    ctx.stroke();
  }
}

function rug(ctx, x, y, w, h) {
  ctx.fillStyle = '#7d2e2e';
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8c96a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(x, y, w / 2 - 12, h / 2 - 10, 0, 0, Math.PI * 2);
  ctx.stroke();
}

// Mara, the player character: a young sailor in a teal cloak, drawn by silhouette.
export function drawMara(ctx, x, groundY, walking, t) {
  const bob = walking ? Math.sin(t * 14) * 3 : Math.sin(t * 2) * 1.5;
  const y = groundY + bob;
  ctx.save();
  ctx.translate(x, y);
  // soft shadow on the ground
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, -bob + 3, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // cloak
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(-26, -60, -24, 0);
  ctx.lineTo(24, 0);
  ctx.quadraticCurveTo(26, -60, 0, -96);
  ctx.fill();
  ctx.fillStyle = '#155e5a';
  ctx.beginPath();
  ctx.moveTo(-24, -30);
  ctx.lineTo(24, -30);
  ctx.lineTo(20, 0);
  ctx.lineTo(-20, 0);
  ctx.closePath();
  ctx.fill();
  // head + hair
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -108, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath();
  ctx.arc(0, -112, 13.5, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-13, -112, 6, 26);
  ctx.fillRect(7, -112, 6, 26);
  // satchel + belt
  ctx.fillStyle = '#8b6f47';
  ctx.fillRect(-14, -58, 28, 6);
  ctx.fillRect(10, -52, 16, 20);
  // boots
  ctx.fillStyle = '#3b2a1a';
  ctx.fillRect(-14, -4, 12, 6);
  ctx.fillRect(2, -4, 12, 6);
  ctx.restore();
}

function drawGull(ctx, x, y, t, gone) {
  if (gone) return;
  const flap = Math.sin(t * 6) * 10;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f5f5f0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(24, -8, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.moveTo(32, -10);
  ctx.lineTo(42, -6);
  ctx.lineTo(32, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c2833';
  ctx.beginPath();
  ctx.arc(26, -10, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8e8e0';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.quadraticCurveTo(-26, -22 - flap, -40, -8 - flap);
  ctx.stroke();
  ctx.restore();
}

function drawBram(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  // soft shadow on the ground
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 30, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.moveTo(0, -150);
  ctx.quadraticCurveTo(-34, -90, -30, 0);
  ctx.lineTo(30, 0);
  ctx.quadraticCurveTo(34, -90, 0, -150);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -164, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.arc(0, -152, 12, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#7d6608';
  ctx.beginPath();
  ctx.moveTo(-18, -172);
  ctx.lineTo(18, -172);
  ctx.lineTo(14, -182);
  ctx.lineTo(-14, -182);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-20, -174, 40, 5);
  // fishing rod
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(28, -60);
  ctx.lineTo(70, -170);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(70, -170);
  ctx.quadraticCurveTo(60, -60, 44, 6);
  ctx.stroke();
  ctx.restore();
}

export function paintTitle(ctx, t) {
  sky(ctx, '#0b1026', '#1b2a4a', '#3a2f4d');
  stars(ctx, 12345, 130, t);
  moon(ctx, 1050, 110, 42);
  sea(ctx, 470, '#0d2137', '#274b63', t);
  fireflies(ctx, 21, 10, t, 700, 480, 1240, 550);
  lighthouseTower(ctx, 320, 560, 330, false);
  // jetty in the foreground, with Mara and old Bram waiting on it
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(820, 560, 380, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let x = 820; x < 1200; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
  drawMara(ctx, 890, 560, false, t);
  drawBram(ctx, 1020, 560, t);
  // title text painted on the scene
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(300, 110, 680, 170);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.strokeRect(300, 110, 680, 170);
  ctx.lineWidth = 1;
  ctx.strokeRect(308, 118, 664, 154);
  ctx.fillStyle = '#7a5a10';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.fillText('THE LAST LIGHT', 643, 183);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText('THE LAST LIGHT', 640, 180);
  ctx.fillStyle = '#f3ead8';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('A point-and-click mystery of the lighthouse keeper', 640, 226);
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 3);
  ctx.font = '20px Georgia, serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('Click anywhere to begin  ·  J for journal  ·  I for inventory', 640, 258);
  ctx.restore();
}

export function paintEnding(ctx, state, t) {
  const score = state.score;
  const moves = state.moves;
  sky(ctx, '#0b1026', '#274b63', '#7a5a3a');
  stars(ctx, 999, 90, t);
  dawnSun(ctx, 1050, 300, 1);
  lighthouseTower(ctx, 640, 620, 380, true, t);
  sea(ctx, 560, '#12303f', '#2a5a6b', t);
  fireflies(ctx, 7, 10, t, 80, 480, 1200, 580);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(0, 600, VIEW.width, 120);
  drawMara(ctx, 400, 620, false, t);
  drawBram(ctx, 880, 620, t);
  ctx.fillStyle = 'rgba(5,8,20,0.45)';
  ctx.fillRect(240, 62, 800, 240);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', 640, 110);
  ctx.fillStyle = '#f3ead8';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('The Starling turns toward home. The last light burns again.', 640, 150);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`Score: ${score} / 1000   ·   ${moves} moves`, 640, 200);
  const mins = Math.floor((state.elapsedSec ?? 0) / 60);
  const secs = (state.elapsedSec ?? 0) % 60;
  ctx.fillStyle = '#f3ead8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Time ${mins}:${String(secs).padStart(2, '0')}  ·  journal opened ${state.journalOpens ?? 0}×`, 640, 232);
  ctx.fillStyle = '#f3ead8';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Thank you for playing — press R to play again.', 640, 272);
}

export function paintScene(ctx, scene, state, t) {
  if (scene === 'dock') paintDock(ctx, state, t);
  else if (scene === 'base') paintBase(ctx, state, t);
  else if (scene === 'cellar') paintCellar(ctx, state, t);
  else if (scene === 'lamp') paintLamp(ctx, state, t);
  else if (scene === 'workshop') paintWorkshop(ctx, state, t);
  vignette(ctx);
}

function paintDock(ctx, state, t) {
  const p = dawnProgress(state);
  dawnSky(ctx, p);
  stars(ctx, 777, 110, t);
  moon(ctx, 170, 100, 38);
  dawnSun(ctx, 950, 395, p);
  sea(ctx, 430, '#0d2137', '#274b63', t);
  lighthouseTower(ctx, 1180, 470, 300, state.flags.lampLit, t);
  fireflies(ctx, 31, 12, t, 60, 380, 1240, 540);
  // boat
  ctx.fillStyle = '#4a2f1d';
  ctx.beginPath();
  ctx.moveTo(520, 520);
  ctx.lineTo(790, 520);
  ctx.lineTo(750, 570);
  ctx.lineTo(560, 570);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(648, 400, 8, 122);
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath();
  ctx.moveTo(656, 405);
  ctx.lineTo(656, 500);
  ctx.lineTo(730, 500);
  ctx.closePath();
  ctx.fill();
  // dock planks
  plankFloor(ctx, 560);
  // crate
  if (!state.flags.crateOpened) {
    ctx.fillStyle = '#8b6f47';
    ctx.fillRect(120, 470, 150, 120);
    ctx.strokeStyle = '#5d4037';
    ctx.lineWidth = 4;
    ctx.strokeRect(120, 470, 150, 120);
    ctx.beginPath();
    ctx.moveTo(120, 470);
    ctx.lineTo(270, 590);
    ctx.moveTo(270, 470);
    ctx.lineTo(120, 590);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(120, 520, 150, 70);
    ctx.fillRect(120, 470, 150, 14);
    ctx.save();
    ctx.translate(195, 480);
    ctx.rotate(-0.4);
    ctx.fillRect(-35, -6, 70, 12);
    ctx.restore();
  }
  // bucket
  ctx.fillStyle = '#7f8c8d';
  ctx.fillRect(330, 530, 80, 60);
  ctx.fillStyle = '#5d6d7e';
  ctx.fillRect(325, 525, 90, 10);
  if (!state.flags.fishTaken) {
    ctx.fillStyle = '#7fb3d5';
    ctx.beginPath();
    ctx.ellipse(370, 530, 22, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  drawGull(ctx, 945, 185, t, state.flags.gullGone);
  // Bram's lantern light, flickering like a real flame
  const flicker = 0.11 + 0.04 * Math.sin(t * 7) + 0.02 * Math.sin(t * 13);
  const bg = ctx.createRadialGradient(1075, 520, 10, 1075, 520, 170);
  bg.addColorStop(0, `rgba(255,200,90,${flicker.toFixed(3)})`);
  bg.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = bg;
  ctx.fillRect(905, 350, 340, 340);
  drawBram(ctx, 1075, 600, t);
  // path sign
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(1205, 420, 10, 130);
  ctx.fillStyle = '#8b6f47';
  ctx.fillRect(1160, 390, 100, 36);
  ctx.fillStyle = '#f3ead8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LIGHTHOUSE', 1210, 413);
}

function paintBase(ctx, state, t) {
  woodWall(ctx, '#4a3220');
  // window with night sea
  ctx.fillStyle = '#0d2137';
  ctx.fillRect(90, 130, 210, 190);
  ctx.fillStyle = '#274b63';
  ctx.fillRect(95, 135, 200, 90);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(250, 175, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c1a0e';
  ctx.lineWidth = 8;
  ctx.strokeRect(90, 130, 210, 190);
  ctx.beginPath();
  ctx.moveTo(195, 130);
  ctx.lineTo(195, 320);
  ctx.moveTo(90, 225);
  ctx.lineTo(300, 225);
  ctx.stroke();
  // dust motes drifting in the window light
  fireflies(ctx, 77, 8, t, 110, 150, 300, 320);
  // front door
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(560, 230, 160, 370);
  ctx.strokeStyle = '#2c1a0e';
  ctx.lineWidth = 6;
  ctx.strokeRect(560, 230, 160, 370);
  ctx.beginPath();
  ctx.arc(700, 420, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#d4af37';
  ctx.fill();
  if (!state.flags.doorUnlocked) {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(686, 400, 26, 34);
    ctx.beginPath();
    ctx.arc(699, 396, 12, 0, Math.PI * 2);
    ctx.fill();
  }
  // desk
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(150, 480, 230, 120);
  ctx.fillRect(160, 430, 210, 50);
  ctx.fillStyle = '#8b6f47';
  ctx.fillRect(160, 430, 210, 10);
  if (state.flags.deskOpened) {
    ctx.fillStyle = '#f0e6d2';
    ctx.fillRect(180, 400, 60, 30);
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(290, 415, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // painting
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(880, 170, 190, 150);
  ctx.fillStyle = '#1b2a4a';
  ctx.fillRect(890, 180, 170, 130);
  ctx.fillStyle = '#274b63';
  ctx.fillRect(890, 240, 170, 70);
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath();
  ctx.moveTo(975, 210);
  ctx.lineTo(1010, 260);
  ctx.lineTo(940, 260);
  ctx.closePath();
  ctx.fill();
  if (state.flags.paintingMoved && !state.flags.shardPaintingTaken) {
    ctx.fillStyle = '#ffe9a8';
    ctx.save();
    ctx.translate(975, 245);
    ctx.rotate(0.5);
    ctx.fillRect(-16, -16, 32, 32);
    ctx.restore();
  }
  // cellar door
  ctx.fillStyle = '#3b2a1a';
  ctx.fillRect(1100, 420, 130, 180);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.strokeRect(1100, 420, 130, 180);
  if (!state.flags.cellarUnlocked) {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(1152, 490, 22, 30);
  }
  // stairs
  ctx.fillStyle = '#2c1a0e';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(770, 220 + i * 70, 130 - i * 8, 26);
  }
  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('▲ LAMP ROOM', 835, 205);
  // workshop door (upper right wall)
  ctx.fillStyle = '#3b2a1a';
  ctx.fillRect(1080, 170, 120, 200);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.strokeRect(1080, 170, 120, 200);
  ctx.beginPath();
  ctx.arc(1140, 270, 34, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(1140 + Math.cos(a) * 34, 270 + Math.sin(a) * 34);
    ctx.lineTo(1140 + Math.cos(a) * 44, 270 + Math.sin(a) * 44);
    ctx.stroke();
  }
  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WORKSHOP', 1140, 160);
  rug(ctx, 640, 660, 420, 60);
}

function paintCellar(ctx, state, t) {
  woodWall(ctx, '#241a12');
  // stone arch
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 220);
  ctx.quadraticCurveTo(640, 420, 1280, 220);
  ctx.lineTo(1280, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(60, 0);
  ctx.lineTo(60, 210);
  ctx.quadraticCurveTo(640, 390, 1220, 210);
  ctx.lineTo(1220, 0);
  ctx.closePath();
  ctx.fill();
  plankFloor(ctx, 560);
  const lit = state.flags.lanternLit;
  // barrels
  ctx.fillStyle = '#5d4037';
  for (const bx of [150, 250]) {
    ctx.beginPath();
    ctx.ellipse(bx + 40, 520, 40, 70, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  for (const bx of [150, 250]) {
    ctx.beginPath();
    ctx.ellipse(bx + 40, 495, 40, 12, 0, 0, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(bx + 40, 545, 40, 12, 0, 0, Math.PI);
    ctx.stroke();
  }
  // chest
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(500, 480, 260, 110);
  ctx.strokeStyle = '#2c1a0e';
  ctx.lineWidth = 5;
  ctx.strokeRect(500, 480, 260, 110);
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(500, 480, 260, 14);
  ctx.fillRect(615, 480, 30, 110);
  if (state.flags.chestOpened) {
    ctx.save();
    ctx.translate(500, 482);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#8b6f47';
    ctx.fillRect(0, -36, 240, 36);
    ctx.strokeStyle = '#2c1a0e';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, -36, 240, 36);
    ctx.restore();
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath();
    ctx.arc(500, 482, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(630, 500, 12 + Math.sin(t * 4) * 3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(618, 520, 24, 30);
  }
  // cobweb
  ctx.strokeStyle = 'rgba(220,220,220,0.5)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(880, 150);
    ctx.lineTo(880 + i * 40, 280);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(880, 150);
    ctx.lineTo(1060, 150 + i * 30);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(880, 150, 40, 0, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(880, 150, 70, 0, Math.PI / 2);
  ctx.stroke();
  // lantern glow + darkness
  if (lit) {
    const g = ctx.createRadialGradient(state.mara.x, 520, 40, state.mara.x, 520, 420);
    g.addColorStop(0, 'rgba(255,220,130,0.28)');
    g.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  } else {
    ctx.fillStyle = 'rgba(2,2,8,0.82)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    const g = ctx.createRadialGradient(state.mara.x, 520, 20, state.mara.x, 520, 150);
    g.addColorStop(0, 'rgba(255,220,130,0.20)');
    g.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#f3ead8';
    ctx.font = 'italic 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('It is pitch dark down here. I need a lit lantern.', 640, 300);
  }
}

function paintLamp(ctx, state, t) {
  const p = dawnProgress(state);
  dawnSky(ctx, p);
  stars(ctx, 4242, 80, t);
  // round room walls
  ctx.fillStyle = '#3a2f4d';
  ctx.fillRect(0, 0, VIEW.width, 200);
  ctx.fillStyle = '#4a3a5e';
  ctx.beginPath();
  ctx.ellipse(640, 200, 700, 60, 0, 0, Math.PI);
  ctx.fill();
  // sea window
  ctx.fillStyle = '#0d2137';
  ctx.beginPath();
  ctx.arc(195, 245, 95, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#274b63';
  ctx.fillRect(105, 245, 180, 60);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(240, 210, 16, 0, Math.PI * 2);
  ctx.fill();
  dawnSun(ctx, 240, 210, p);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(195, 245, 95, 0, Math.PI * 2);
  ctx.stroke();
  plankFloor(ctx, 560);
  // lens frame — it rides up the frame as Mara hauls the pulley rope
  const placed = state.flags.shardsPlaced;
  const lensY = 260 - state.flags.hoistPulls * 22;
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(720, lensY, 140, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8b6f47';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(720 + Math.cos(a) * 140, lensY + Math.sin(a) * 140);
    ctx.lineTo(720 + Math.cos(a) * 170, lensY + Math.sin(a) * 170);
    ctx.stroke();
  }
  for (let i = 0; i < placed; i += 1) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
    ctx.fillStyle = 'rgba(255,233,168,0.9)';
    ctx.beginPath();
    ctx.moveTo(720, lensY);
    ctx.arc(720, lensY, 132, a - 0.9, a + 0.9);
    ctx.closePath();
    ctx.fill();
  }
  if (placed < 3) {
    ctx.fillStyle = '#f3ead8';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${3 - placed} shard${3 - placed === 1 ? '' : 's'} missing`, 720, lensY + 5);
  }
  // the great lamp
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(640, 430, 160, 30);
  ctx.fillStyle = state.flags.lampLit ? '#ffe9a8' : '#5d6d7e';
  ctx.beginPath();
  ctx.ellipse(720, 460, 80, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(700, 500, 40, 60);
  if (state.flags.lampLit) {
    const g = ctx.createRadialGradient(720, 440, 10, 720, 440, 380);
    g.addColorStop(0, 'rgba(255,233,168,0.9)');
    g.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = g;
    ctx.fillRect(340, 60, 760, 760);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.moveTo(720, 400);
    ctx.quadraticCurveTo(690, 440, 720, 470);
    ctx.quadraticCurveTo(750, 440, 720, 400);
    ctx.fill();
  }
  if (state.flags.lampLit) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,233,168,0.13)';
    ctx.beginPath();
    ctx.moveTo(720, lensY);
    ctx.lineTo(80, 120);
    ctx.lineTo(80, 420);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(720, lensY);
    ctx.lineTo(1200, 120);
    ctx.lineTo(1200, 420);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    fireflies(ctx, 55, 10, t, 500, 120, 940, 420);
  }
  // pulley rope that hauls the lens up, with its brass wheel
  ctx.strokeStyle = '#8b6f47';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1040, 140);
  ctx.lineTo(860, lensY - 130);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1040, 150);
  ctx.lineTo(1040, 470);
  ctx.stroke();
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(1040, 140, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.arc(1040, 140, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(1028, 440, 24, 34);
  // stairs down
  ctx.fillStyle = '#2c1a0e';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(1140, 480 + i * 26, 110 - i * 6, 20);
  }
  rug(ctx, 720, 660, 380, 54);
}

function drawGear(ctx, cx, cy, r, rot, solved) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = solved ? '#d4af37' : '#8b6f47';
  for (let i = 0; i < 12; i += 1) {
    ctx.rotate(Math.PI / 6);
    ctx.fillRect(-6, -r - 12, 12, 14);
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d4037';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
  // the marker tooth points to the sky when the gear is at 0
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(-7, -r - 16, 14, 20);
  ctx.restore();
}

function paintWorkshop(ctx, state, t) {
  woodWall(ctx, '#3a2a1a');
  // dawn window
  const dawn = ctx.createLinearGradient(90, 130, 90, 320);
  dawn.addColorStop(0, '#e8a33d');
  dawn.addColorStop(1, '#7a4a5a');
  ctx.fillStyle = dawn;
  ctx.fillRect(90, 130, 210, 190);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(250, 290, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c1a0e';
  ctx.lineWidth = 8;
  ctx.strokeRect(90, 130, 210, 190);
  // dust motes drifting in the dawn light
  fireflies(ctx, 91, 8, t, 100, 140, 290, 310);
  plankFloor(ctx, 560);
  // gear backplate
  ctx.fillStyle = '#2c2416';
  ctx.fillRect(400, 120, 560, 260);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(400, 120, 560, 260);
  const solved = state.flags.winderFixed;
  if (solved) {
    const pulse = 0.2 + 0.08 * Math.sin(t * 2);
    const g = ctx.createRadialGradient(680, 250, 20, 680, 250, 320);
    g.addColorStop(0, `rgba(255,209,102,${pulse.toFixed(3)})`);
    g.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = g;
    ctx.fillRect(360, 80, 640, 340);
  }
  drawGear(ctx, 495, 245, 62, state.flags.gear1 * Math.PI / 2, solved);
  drawGear(ctx, 675, 225, 75, state.flags.gear2 * Math.PI / 2, solved);
  drawGear(ctx, 855, 245, 62, state.flags.gear3 * Math.PI / 2, solved);
  ctx.fillStyle = '#f3ead8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('I', 495, 350);
  ctx.fillText('II', 675, 350);
  ctx.fillText('III', 855, 350);
  // workbench with tools
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(150, 480, 260, 110);
  ctx.fillStyle = '#8b6f47';
  ctx.fillRect(150, 480, 260, 10);
  ctx.fillStyle = '#5d4037';
  ctx.fillRect(180, 450, 60, 12);
  ctx.fillRect(230, 448, 10, 30);
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(330, 460, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0e6d2';
  ctx.fillRect(360, 452, 30, 20);
  // Elias's note, pinned on the wall
  ctx.fillStyle = '#f3ead8';
  ctx.fillRect(1080, 150, 130, 130);
  ctx.strokeStyle = '#8b6f47';
  ctx.lineWidth = 2;
  ctx.strokeRect(1080, 150, 130, 130);
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.arc(1145, 152, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5d4037';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(1095, 185 + i * 20);
    ctx.lineTo(1195, 185 + i * 20);
    ctx.stroke();
  }
  // stairs back down
  ctx.fillStyle = '#2c1a0e';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(40, 480 + i * 26, 110 - i * 6, 20);
  }
  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('▼ GROUND FLOOR', 95, 465);
}
