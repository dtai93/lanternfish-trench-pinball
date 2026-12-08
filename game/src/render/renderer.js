/** Composites the cabinet, the playfield, devices, and the screen cards. */
import { COLOR, FONT, FONT_BLACK, TABLE_X, VIEW_H, VIEW_W, ZONES } from '../config.js';
import { roundRect } from '../core/vector.js';
import { drawBall } from './ball-renderer.js';
import { drawBackglass } from './backglass-panel.js';
import { shakeOffset } from './camera-shake.js';
import { drawFlipper } from './flipper-renderer.js';
import { drawInserts, glow, rgba } from './lamps.js';
import { drawMissions } from './missions-panel.js';
import { paintPlayfield } from './playfield-art.js';
import { drawRamps } from './ramp-renderer.js';
import { drawPopups } from './score-popups.js';
import { drawBanner, drawOverlays } from './screens.js';
import { formatScore } from '../rules/scoring.js';
import { PLUNGER, POSTS, SAUCER, SEGMENTS, SLING_L, SLING_R } from '../table/table-layout.js';

export function createRenderer(canvas, game, world) {
  const ctx = canvas.getContext('2d');
  const art = document.createElement('canvas');
  art.width = 1040;
  art.height = 1600;
  const actx = art.getContext('2d');
  actx.scale(2, 2);
  paintPlayfield(actx);
  const debug = new URLSearchParams(location.search).get('debug') === '1';
  const cam = { x: null, y: null };

  function resize() {
    const shot = game.scripted;
    const dpr = shot ? 1 : Math.min(2, window.devicePixelRatio || 1);
    const cssW = shot ? VIEW_W : Math.max(1, window.innerWidth);
    const cssH = shot ? VIEW_H : Math.max(1, window.innerHeight);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
  }

  function draw() {
    resize();
    const dpr = game.scripted ? 1 : canvas.width / Math.max(1, window.innerWidth);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cw = game.scripted ? VIEW_W : window.innerWidth;
    const ch = game.scripted ? VIEW_H : window.innerHeight;
    ctx.fillStyle = '#02040c';
    ctx.fillRect(0, 0, cw, ch);
    const scale = Math.min(cw / VIEW_W, ch / VIEW_H);
    const ox = (cw - VIEW_W * scale) / 2;
    const oy = (ch - VIEW_H * scale) / 2;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    paintCabinet(ctx);
    const follow = !!game.follow;
    if (follow) drawHud(ctx, game);
    else {
      drawBackglass(ctx, game);
      drawMissions(ctx, game);
    }
    const [sx, sy] = shakeOffset(game.shake, game.time);
    ctx.save();
    if (follow) applyFollow(ctx, world, game, cam, sx, sy);
    else ctx.translate(TABLE_X + sx, sy);
    ctx.drawImage(art, 0, 0, 520, 800);
    washZone(ctx, game);
    shimmer(ctx, game.time);
    drawPosts(ctx);
    drawPlunger(ctx, world.plunger);
    drawSaucer(ctx, game);
    drawSlingGlow(ctx, world.slings);
    drawBumpers(ctx, world.bumpers, game.time);
    drawInserts(ctx, game.lamps());
    for (let i = 0; i < world.flippers.length; i++) drawFlipper(ctx, world.flippers[i]);
    const balls = world.balls;
    drainGlow(ctx, balls);
    for (let i = 0; i < balls.length; i++) if (!balls[i].ramp) drawBall(ctx, balls[i]);
    drawRamps(ctx, world.ramps, game.lamps(), game.time);
    drawPearls(ctx, world.pearls);
    drawAnglers(ctx, world.anglers);
    drawSpinner(ctx, world.spinner);
    for (let i = 0; i < balls.length; i++) if (balls[i].ramp) drawBall(ctx, balls[i]);
    game.particles.draw(ctx);
    drawPopups(ctx, game.popups);
    drawBanner(ctx, game);
    if (debug) drawDebug(ctx, world);
    ctx.restore();
    if (!follow) frameTable(ctx);
    drawOverlays(ctx, game);
    ctx.restore();
    const status = document.getElementById('status');
    if (status) status.textContent = `Score ${Math.floor(game.score)}  ${game.zoneLabel()}  ball ${game.ball}`;
  }

  return { draw, canvas: art };
}

function paintCabinet(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#07122e');
  g.addColorStop(1, COLOR.abyss0);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 800);
  ctx.strokeStyle = 'rgba(63, 247, 255, 0.15)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 1272, 792);
}

function frameTable(ctx) {
  ctx.save();
  ctx.strokeStyle = '#05070f';
  ctx.lineWidth = 8;
  ctx.strokeRect(TABLE_X - 6, -4, 532, 808);
  ctx.strokeStyle = rgba(COLOR.cyan, 0.45);
  ctx.lineWidth = 2;
  ctx.strokeRect(TABLE_X - 1, 0, 522, 800);
  ctx.restore();
}

function applyFollow(ctx, world, game, cam, sx, sy) {
  const look = cameraLook(world);
  if (game.scripted || cam.x == null) {
    cam.x = look.x;
    cam.y = look.y;
  } else {
    cam.x += (look.x - cam.x) * 0.16;
    cam.y += (look.y - cam.y) * 0.16;
  }
  const z = 1.7;
  const hud = 48;
  const playH = 800 - hud;
  ctx.beginPath();
  ctx.rect(0, hud, 1280, playH);
  ctx.clip();
  const destX = (1280 - 520 * z) / 2;
  let destY = hud + playH * 0.34 - cam.y * z;
  const minY = hud + playH - 800 * z;
  if (destY < minY) destY = minY;
  if (destY > hud) destY = hud;
  ctx.translate(destX + sx, destY + sy);
  ctx.scale(z, z);
}

function cameraLook(world) {
  let x = 0;
  let y = 0;
  let n = 0;
  const balls = world.balls;
  for (let i = 0; i < balls.length; i++) {
    if (!balls[i].alive) continue;
    x += balls[i].x;
    y += balls[i].y;
    n += 1;
  }
  if (!n) return { x: 260, y: 520 };
  return { x: x / n, y: Math.min(640, y / n + 120) };
}

function drawHud(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 10, 24, 0.94)';
  ctx.fillRect(0, 0, 1280, 48);
  ctx.fillStyle = '#ffd27a';
  ctx.font = `900 28px ${FONT_BLACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(formatScore(game.displayScore), 18, 24);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#f7fdff';
  ctx.font = `700 18px ${FONT}`;
  const mode = game.multiball ? 'LEVIATHAN' : game.zoneLabel().toUpperCase();
  ctx.fillText(`BALL ${Math.min(3, game.ball)}/3    ${mode}    BONUS x${game.bonusMult}`, 1260, 24);
  ctx.restore();
}

function washZone(ctx, game) {
  const index = game.zoneIndex();
  const tint = ZONES[index]?.tint || COLOR.cyan;
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = rgba(tint, 0.42);
  ctx.fillRect(0, 0, 520, 800);
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = rgba(tint, 0.16);
  ctx.fillRect(0, 0, 520, 800);
  if (index === 4) {
    ctx.fillStyle = 'rgba(255, 90, 40, 0.9)';
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(48 + i * 58, 140 + ((i * 97) % 520), 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function shimmer(ctx, time) {
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.strokeStyle = COLOR.cyan;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 40; x < 480; x += 8) {
    const y = 180 + Math.sin(x * 0.04 + time) * 8;
    if (x === 40) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

function drawPosts(ctx) {
  for (let i = 0; i < POSTS.length; i++) {
    const p = POSTS[i];
    const g = ctx.createRadialGradient(p.x - 2, p.y - 2, 1, p.x, p.y, p.r);
    g.addColorStop(0, '#f4ffff');
    g.addColorStop(0.5, '#8fb4c4');
    g.addColorStop(1, '#1a2a38');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPlunger(ctx, plunger) {
  const tip = PLUNGER.restY + plunger.pull * 40;
  ctx.save();
  ctx.fillStyle = 'rgba(4, 10, 20, 0.85)';
  ctx.fillRect(470, 600, 7, 96);
  ctx.fillStyle = COLOR.amber;
  const fill = 96 * plunger.pull;
  ctx.fillRect(470, 696 - fill, 7, fill);
  ctx.strokeStyle = '#c5d6e2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  let y = tip + 18;
  ctx.moveTo(PLUNGER.x, y);
  while (y < 782) {
    ctx.lineTo(PLUNGER.x + 7, y + 4);
    ctx.lineTo(PLUNGER.x - 7, y + 8);
    y += 8;
  }
  ctx.stroke();
  roundRect(ctx, PLUNGER.x - 16, tip + 6, 32, 14, 3);
  ctx.fillStyle = plunger.flash > 0 ? COLOR.amber : '#d5e4ee';
  ctx.fill();
  ctx.restore();
}

function drawSaucer(ctx, game) {
  const lit = !!game.lockLit;
  ctx.save();
  ctx.fillStyle = '#070b14';
  ctx.beginPath();
  ctx.arc(SAUCER.x, SAUCER.y, SAUCER.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = lit ? COLOR.amber : '#6e8494';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(180, 140, 80, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(SAUCER.x - 16, SAUCER.y - 6);
  ctx.lineTo(SAUCER.x + 18, SAUCER.y - 2);
  ctx.moveTo(SAUCER.x - 12, SAUCER.y + 6);
  ctx.lineTo(SAUCER.x + 14, SAUCER.y + 8);
  ctx.stroke();
  if (lit) glow(ctx, SAUCER.x, SAUCER.y, 36, COLOR.amber, 0.8);
  ctx.restore();
}

function drawPearls(ctx, pearls) {
  for (let i = 0; i < pearls.length; i++) {
    const p = pearls[i];
    const w = 16;
    const h = 20;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.ang || 0);
    if (!p.up) {
      ctx.fillStyle = 'rgba(4, 8, 16, 0.92)';
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeStyle = 'rgba(255, 181, 71, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-w / 2, -h / 2, w, h);
    } else {
      const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
      g.addColorStop(0, '#ffe6c2');
      g.addColorStop(0.45, '#ffb15a');
      g.addColorStop(1, '#a85a28');
      ctx.fillStyle = g;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.lineWidth = 2;
      ctx.strokeStyle = p.flash > 0.2 ? '#fff' : '#ffd27a';
      ctx.strokeRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = '#3a1808';
      ctx.font = `900 11px ${FONT_BLACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.letter || '', 0, 1);
    }
    ctx.restore();
    if (p.up && p.flash > 0) glow(ctx, p.x, p.y, 26, COLOR.amber, p.flash);
  }
}

function drawAnglers(ctx, anglers) {
  for (let i = 0; i < anglers.length; i++) {
    const a = anglers[i];
    const w = a.w || 16;
    const h = a.h || 26;
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.ang || 0);
    roundRect(ctx, -w / 2, -h / 2, w, h, 3);
    ctx.fillStyle = a.lit || a.flash > 0 ? '#ffb547' : '#16324e';
    ctx.fill();
    ctx.strokeStyle = a.lit ? '#fff' : rgba(COLOR.amber, 0.85);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.strokeStyle = a.lit ? '#fff' : COLOR.danger;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = a.lit ? '#fff' : COLOR.danger;
    ctx.fill();
    ctx.restore();
    if (a.flash > 0) glow(ctx, a.x, a.y, 26, COLOR.amber, a.flash);
  }
}

function drawSpinner(ctx, sp) {
  ctx.save();
  ctx.translate(sp.x, sp.y);
  const ghosts = Math.abs(sp.vel) > 8 ? 2 : 0;
  for (let g = ghosts; g >= 0; g--) {
    ctx.save();
    ctx.globalAlpha = g ? 0.25 : 1;
    ctx.fillStyle = g ? COLOR.cyan : '#f4fffd';
    for (let i = 0; i < 3; i++) {
      ctx.save();
      ctx.rotate(sp.angle + g * 0.45 + (i * Math.PI * 2) / 3);
      ctx.fillRect(7, -2.5, 24, 5);
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4ffff';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLOR.cyan;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawSlingGlow(ctx, state) {
  if (state.l > 0.02) slingTri(ctx, SLING_L, state.l);
  if (state.r > 0.02) slingTri(ctx, SLING_R, state.r);
}

function slingTri(ctx, pts, a) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.min(1, a);
  ctx.fillStyle = COLOR.cyan;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.lineTo(pts[1][0], pts[1][1]);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBumpers(ctx, bumpers, time) {
  for (let i = 0; i < bumpers.length; i++) {
    const b = bumpers[i];
    ctx.save();
    ctx.strokeStyle = rgba(COLOR.magenta, 0.85);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let t = 0; t < 7; t++) {
      const a = (t / 7) * Math.PI * 2 + time * 0.4;
      const x0 = b.x + Math.cos(a) * (b.r * 0.4);
      const y0 = b.y + Math.sin(a) * (b.r * 0.2) + 6;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(
        b.x + Math.cos(a) * (b.r + 8),
        b.y + b.r + 8 + Math.sin(time * 2 + t) * 3,
        b.x + Math.cos(a) * (b.r * 0.3),
        b.y + b.r + 18,
      );
      ctx.stroke();
    }
    const hot = b.flash > 0.05;
    const g = ctx.createRadialGradient(b.x - 8, b.y - 10, 4, b.x, b.y, b.r);
    g.addColorStop(0, hot ? '#b8fff4' : '#d7fff8');
    g.addColorStop(0.42, hot ? '#2ec8ea' : '#3ad0e4');
    g.addColorStop(1, hot ? '#c026b8' : '#7a2288');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = hot ? '#d8fff6' : rgba(COLOR.cyan, 0.9);
    ctx.stroke();
    glow(ctx, b.x, b.y, b.r * (hot ? 1.7 : 1.35), hot ? '#ff3fd8' : COLOR.cyan, hot ? 0.4 : 0.28);
    if (b.pulse > 0.05) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,255,255,${b.pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + (1 - b.pulse) * 24, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drainGlow(ctx, balls) {
  let hot = false;
  for (let i = 0; i < balls.length; i++) {
    if (balls[i].captured === 'drain' || balls[i].y > 752) hot = true;
  }
  if (!hot) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(260, 780, 8, 260, 790, 90);
  g.addColorStop(0, 'rgba(255, 77, 94, 0.85)');
  g.addColorStop(1, 'rgba(255, 77, 94, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(260, 782, 90, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDebug(ctx, world) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,0,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < SEGMENTS.length; i++) {
    const s = SEGMENTS[i];
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
  }
  ctx.fillStyle = '#ff0';
  ctx.font = '10px sans-serif';
  for (let i = 0; i < world.balls.length; i++) {
    const b = world.balls[i];
    ctx.fillText(`${i}:${b.role || ''} ${b.x | 0},${b.y | 0}`, b.x + 8, b.y);
  }
  ctx.restore();
}
