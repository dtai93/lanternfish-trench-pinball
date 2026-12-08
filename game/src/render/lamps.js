/** Insert lamps: dim housings stay visible, lit ones burn with an additive core. */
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

const LIT = {
  skill: 'skill', d: 'div0', i: 'div1', v: 'div2', kelp: 'kelp', loop: 'loop',
  pearl: 'pearl', lock: 'lock', extra: 'extra', kick: 'kick', again: 'again',
  jack: 'jack', super: 'super',
};

/** Which inserts burn this frame. Chase runs in attract so the light show moves. */
export function litMap(lamps) {
  const chaseOn = (n) => lamps.chase >= 0 && lamps.chase % 8 === n;
  return {
    skill: lamps.skill || chaseOn(0),
    d: lamps.div[0] || chaseOn(1),
    i: lamps.div[1] || chaseOn(2),
    v: lamps.div[2] || chaseOn(3),
    kelp: lamps.kelp || chaseOn(4),
    loop: lamps.loop || chaseOn(5),
    pearl: lamps.lock || chaseOn(6),
    lock: lamps.lock || chaseOn(6),
    extra: lamps.extra || chaseOn(7),
    kick: lamps.kick,
    again: lamps.again || chaseOn(1),
    jack: lamps.jack || chaseOn(4),
    super: lamps.super,
  };
}

export function drawInserts(ctx, lamps) {
  const on = litMap(lamps);
  for (let i = 0; i < INSERTS.length; i++) {
    const lamp = INSERTS[i];
    const hot = !!on[lamp.id];
    const col = lamp.id === 'again' || lamp.id === 'kick' ? COLOR.danger
      : lamp.id === 'jack' || lamp.id === 'super' || lamp.id === 'skill' ? COLOR.amber
        : lamp.id === 'extra' ? COLOR.magenta : COLOR.cyan;
    if (hot) glow(ctx, lamp.x, lamp.y, lamp.r * 3.1, col, 0.85);
    ctx.save();
    ctx.translate(lamp.x, lamp.y);
    if (lamp.arrow != null) ctx.rotate(lamp.arrow);
    ctx.beginPath();
    if (lamp.arrow != null) {
      ctx.moveTo(lamp.r + 6, 0);
      ctx.lineTo(-lamp.r, lamp.r * 0.75);
      ctx.lineTo(-lamp.r * 0.2, 0);
      ctx.lineTo(-lamp.r, -lamp.r * 0.75);
      ctx.closePath();
    } else {
      ctx.arc(0, 0, lamp.r, 0, Math.PI * 2);
    }
    ctx.fillStyle = hot ? rgba(col, 0.95) : 'rgba(10, 24, 48, 0.82)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = hot ? '#f7fdff' : rgba(col, 0.45);
    ctx.stroke();
    if (hot) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.arc(-lamp.r * 0.25, -lamp.r * 0.3, lamp.r * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.font = `700 ${lamp.label.length > 8 ? 9 : 12}px ${FONT_BLACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(2,6,16,0.9)';
    ctx.fillStyle = hot ? '#f7fdff' : 'rgba(190, 230, 240, 0.72)';
    const ly = lamp.y + lamp.r + 3;
    const stacked = lamp.id === 'again';
    const text = stacked ? 'SHOOT' : lamp.label;
    const ly2 = stacked ? lamp.y - lamp.r - 22 : ly;
    ctx.strokeText(text, lamp.x, ly2);
    ctx.fillText(text, lamp.x, ly2);
    if (stacked) {
      ctx.strokeText('AGAIN', lamp.x, ly2 + 12);
      ctx.fillText('AGAIN', lamp.x, ly2 + 12);
    }
    ctx.restore();
  }
}

export { LIT };
