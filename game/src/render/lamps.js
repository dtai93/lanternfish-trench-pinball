/** Insert lamps: dim glass stays visible, lit glass burns. */
import { COLOR, FONT_BLACK } from '../config.js';
import { INSERTS, SAUCER } from '../table/table-layout.js';

export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

export function glow(ctx, x, y, r, hex, alpha) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(hex, alpha));
  g.addColorStop(1, rgba(hex, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Which inserts burn this frame. Chase runs in attract so the light show moves. */
export function litMap(lamps) {
  const chaseOn = (n) => lamps.chase >= 0 && ((lamps.chase + n) % 8) < 3;
  const zone = lamps.zone || 0;
  const missions = lamps.missions || [];
  const bonus = lamps.bonus || 1;
  const hot = lamps.hot || {};
  const on = {
    skill: !!lamps.skill || chaseOn(0),
    d: !!(lamps.div && lamps.div[0]) || chaseOn(1),
    i: !!(lamps.div && lamps.div[1]) || chaseOn(2),
    v: !!(lamps.div && lamps.div[2]) || chaseOn(3),
    kelp: !!lamps.kelp || chaseOn(4),
    loop: !!lamps.loop || chaseOn(5),
    pearl: !!lamps.pearl || chaseOn(6),
    lock: !!lamps.lock || chaseOn(6),
    wreck: !!lamps.lock || chaseOn(2),
    angler: !!lamps.kick || chaseOn(3),
    extra: !!lamps.extra || chaseOn(7),
    kick: !!lamps.kick,
    again: !!lamps.again || chaseOn(1),
    jack: !!lamps.jack || chaseOn(4),
    super: !!lamps.super,
  };
  for (let i = 0; i < 5; i++) {
    on['z' + i] = i <= zone || chaseOn(i);
    on['m' + i] = !!missions[i] || chaseOn(i + 1);
  }
  for (let n = 2; n <= 6; n++) on['b' + n] = bonus >= n || chaseOn(n);
  on['in-l'] = hot['in-l'] > 0.05 || chaseOn(1);
  on['in-r'] = hot['in-r'] > 0.05 || chaseOn(2);
  on['out-l'] = hot['out-l'] > 0.05;
  on['out-r'] = hot['out-r'] > 0.05;
  return on;
}

function ink(lamp) {
  const id = lamp.id;
  if (id === 'again' || id === 'kick' || id === 'out-l' || id === 'out-r') return COLOR.danger;
  if (lamp.kind === 'bonus' || id === 'jack' || id === 'super' || id === 'skill' || id === 'pearl') return COLOR.amber;
  if (id === 'loop' || id === 'extra' || lamp.kind === 'mission') return COLOR.magenta;
  if (id === 'kelp') return COLOR.teal;
  return COLOR.cyan;
}

export function drawInserts(ctx, lamps) {
  const on = litMap(lamps);
  const values = lamps.values || {};
  drawMissionRing(ctx, on);
  drawZoneTitle(ctx);
  for (let i = 0; i < INSERTS.length; i++) {
    const lamp = INSERTS[i];
    const hot = !!on[lamp.id];
    const col = ink(lamp);
    if (hot) glow(ctx, lamp.x, lamp.y, lamp.r * 3.2, col, 0.75);
    ctx.save();
    ctx.translate(lamp.x, lamp.y);
    if (lamp.kind === 'arrow') ctx.rotate(lamp.rot || 0);
    paintGlass(ctx, lamp, hot, col);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = hot ? '#071018' : '#e9f8fb';
    if (lamp.id === 'extra') {
      ctx.font = `900 13px ${FONT_BLACK}`;
      ctx.fillText('EXTRA', 0, -8);
      ctx.fillText('BALL', 0, 8);
    } else {
      const inside = insideLabel(lamp);
      if (inside) {
        const plate = lamp.id === 'again';
        ctx.font = `900 ${plate ? 13 : 14}px ${FONT_BLACK}`;
        ctx.fillText(inside, 0, 1);
      }
    }
    ctx.restore();
    const caption = outsideCaption(lamp, values);
    if (!caption) continue;
    ctx.save();
    ctx.font = `900 13px ${FONT_BLACK}`;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(2,6,16,0.92)';
    ctx.fillStyle = hot ? '#f7fdff' : '#d5eef4';
    const place = lamp.cap || (lamp.id === 'kick' ? 'right' : 'below');
    if (place === 'right') {
      ctx.textAlign = 'left';
      ctx.strokeText(caption, lamp.x + lamp.r + 4, lamp.y);
      ctx.fillText(caption, lamp.x + lamp.r + 4, lamp.y);
    } else if (place === 'above') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const ly = lamp.y - lamp.r - 3;
      ctx.strokeText(caption, lamp.x, ly);
      ctx.fillText(caption, lamp.x, ly);
    } else {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const ly = lamp.y + lamp.r + 3;
      ctx.strokeText(caption, lamp.x, ly);
      ctx.fillText(caption, lamp.x, ly);
    }
    ctx.restore();
  }
}

function insideLabel(lamp) {
  if (lamp.id === 'extra' || lamp.id === 'again') return lamp.label;
  if (lamp.kind === 'zone' || lamp.kind === 'bonus') return lamp.label;
  if (lamp.kind === 'round' && lamp.label && lamp.label.length === 1) return lamp.label;
  return '';
}

function outsideCaption(lamp, values) {
  if (lamp.kind === 'arrow') return values[lamp.id] || lamp.label;
  if (lamp.id === 'kick') return 'KICK';
  if (lamp.id === 'jack') return 'JACKPOT';
  if (lamp.id === 'super') return 'SUPER';
  if (lamp.kind === 'lane' && lamp.label) return lamp.label;
  return '';
}

function drawZoneTitle(ctx) {
  ctx.save();
  ctx.font = `900 13px ${FONT_BLACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(2,6,16,0.9)';
  ctx.fillStyle = '#ffe1a8';
  ctx.strokeText('ZONE', 252, 156);
  ctx.fillText('ZONE', 252, 156);
  ctx.restore();
}

function drawMissionRing(ctx, on) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(SAUCER.x, SAUCER.y, 42, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255, 63, 216, 0.9)';
  ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(SAUCER.x, SAUCER.y, 38, 0, Math.PI * 2);
  ctx.stroke();
  const lx = SAUCER.x;
  const ly = SAUCER.y - 78;
  ctx.font = `900 13px ${FONT_BLACK}`;
  const tw = ctx.measureText('MISSION').width;
  ctx.fillStyle = 'rgba(4, 8, 18, 0.88)';
  ctx.fillRect(lx - tw / 2 - 5, ly - 13, tw + 10, 18);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = on && on.m0 ? '#ffd2f4' : '#f4e8ff';
  ctx.fillText('MISSION', lx, ly);
  ctx.restore();
}

function paintGlass(ctx, lamp, hot, col) {
  ctx.beginPath();
  if (lamp.id === 'extra') round(ctx, -34, -18, 68, 36, 8);
  else if (lamp.id === 'again') round(ctx, -64, -11, 128, 22, 8);
  else if (lamp.kind === 'arrow') {
    const r = lamp.r;
    ctx.moveTo(r + 8, 0);
    ctx.lineTo(-r, r * 0.78);
    ctx.lineTo(-r * 0.15, 0);
    ctx.lineTo(-r, -r * 0.78);
    ctx.closePath();
  } else if (lamp.kind === 'zone') {
    round(ctx, -18, -9, 36, 18, 4);
  } else if (lamp.kind === 'bonus') {
    round(ctx, -15, -9, 30, 18, 5);
  } else {
    ctx.arc(0, 0, lamp.r, 0, Math.PI * 2);
  }
  ctx.fillStyle = hot ? rgba(col, 0.95) : rgba(col, 0.34);
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.strokeStyle = hot ? '#f7fdff' : rgba(col, 0.8);
  ctx.stroke();
}

function round(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
