/** Insert lamps: dim glass stays visible, lit glass burns. */
import { COLOR, FONT_BLACK } from '../config.js';
import { INSERTS } from '../table/table-layout.js';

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
  for (let i = 0; i < INSERTS.length; i++) {
    const lamp = INSERTS[i];
    const hot = !!on[lamp.id];
    const col = ink(lamp);
    if (hot) glow(ctx, lamp.x, lamp.y, lamp.r * 3.2, col, 0.8);
    ctx.save();
    ctx.translate(lamp.x, lamp.y);
    if (lamp.kind === 'arrow') ctx.rotate(lamp.rot || 0);
    paintGlass(ctx, lamp, hot, col);
    if (lamp.kind === 'zone' || lamp.kind === 'bonus') {
      ctx.font = `700 9px ${FONT_BLACK}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = hot ? '#071018' : 'rgba(220,245,250,0.8)';
      ctx.fillText(lamp.label, 0, 1);
    }
    ctx.restore();
    const caption = lamp.kind === 'arrow' ? (values[lamp.id] || lamp.label) : '';
    if (!caption || lamp.kind === 'zone' || lamp.kind === 'bonus') continue;
    ctx.save();
    ctx.font = `700 ${caption.length > 8 ? 8 : 10}px ${FONT_BLACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(2,6,16,0.9)';
    ctx.fillStyle = hot ? '#f7fdff' : 'rgba(210, 236, 245, 0.8)';
    const ly = lamp.y + lamp.r + 2;
    ctx.strokeText(caption, lamp.x, ly);
    ctx.fillText(caption, lamp.x, ly);
    ctx.restore();
  }
}

function paintGlass(ctx, lamp, hot, col) {
  ctx.beginPath();
  if (lamp.kind === 'arrow') {
    const r = lamp.r;
    ctx.moveTo(r + 7, 0);
    ctx.lineTo(-r, r * 0.72);
    ctx.lineTo(-r * 0.15, 0);
    ctx.lineTo(-r, -r * 0.72);
    ctx.closePath();
  } else if (lamp.kind === 'zone') {
    round(ctx, -16, -8, 32, 16, 4);
  } else if (lamp.kind === 'bonus') {
    round(ctx, -12, -8, 24, 16, 5);
  } else {
    ctx.arc(0, 0, lamp.r, 0, Math.PI * 2);
  }
  ctx.fillStyle = hot ? rgba(col, 0.95) : rgba(col, 0.28);
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = hot ? '#f7fdff' : rgba(col, 0.7);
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
