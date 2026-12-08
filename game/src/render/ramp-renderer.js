/** Wide plastic mouth and a short lit deck, then a wire habitrail home. */
import { COLOR, FONT_BLACK } from '../config.js';
import { roundRect } from '../core/vector.js';
import { rgba } from './lamps.js';
import { samplePath } from '../physics/ramp-path.js';

const MOUTH = 23;
const DECK = 20;

export function drawRamps(ctx, ramps, lamps, time) {
  const values = (lamps && lamps.values) || {};
  drawOne(ctx, ramps.kelp, !!lamps.kelp, COLOR.teal, time, 'KELP RAMP', values.kelp || '', {
    x: 78, y: 464, stack: true,
  });
  drawOne(ctx, ramps.loop, !!lamps.loop, COLOR.magenta, time, 'LEVIATHAN LOOP', values.loop || '', {
    x: 404, y: 558, stack: false,
  });
}

function drawOne(ctx, ramp, lit, color, time, name, value, sign) {
  const path = ramp.path;
  const climb = ramp.wireAt || path.length * 0.45;
  const plasticEnd = Math.max(96, climb / 3);
  drawDeck(ctx, path, plasticEnd, color, lit);
  drawChevrons(ctx, path, plasticEnd, color, lit, time);
  drawWire(ctx, path, Math.max(0, plasticEnd - 10), path.length, color, lit);
  drawSign(ctx, name, value, color, lit, sign);
}

function halfAt(s) {
  if (s <= 40) return MOUTH - (s / 40) * (MOUTH - DECK);
  return DECK;
}

function samples(path, s0, s1) {
  const pts = [];
  const end = Math.max(s0, s1 - 0.05);
  for (let s = s0; s < end; s += 8) pts.push(Object.assign({ s }, samplePath(path, s)));
  pts.push(Object.assign({ s: end }, samplePath(path, end)));
  return pts;
}

function side(p, sign, half) {
  return { x: p.x - p.ty * half * sign, y: p.y + p.tx * half * sign };
}

function ribbon(path, s1) {
  const mid = samples(path, 0, s1);
  const left = [];
  const right = [];
  for (let i = 0; i < mid.length; i++) {
    const half = halfAt(mid[i].s);
    left.push(side(mid[i], 1, half));
    right.push(side(mid[i], -1, half));
  }
  return { mid, left, right };
}

function traceRibbon(ctx, left, right) {
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < left.length; i++) ctx.lineTo(left[i].x, left[i].y);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
  ctx.closePath();
}

function drawDeck(ctx, path, s1, color, lit) {
  const band = ribbon(path, s1);
  ctx.save();
  ctx.translate(7, 9);
  traceRibbon(ctx, band.left, band.right);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.fill();
  ctx.restore();

  traceRibbon(ctx, band.left, band.right);
  ctx.fillStyle = rgba('#e9fbff', lit ? 0.42 : 0.28);
  ctx.fill();
  traceRibbon(ctx, band.left, band.right);
  ctx.fillStyle = rgba(color, lit ? 0.62 : 0.46);
  ctx.fill();

  const coreL = [];
  const coreR = [];
  for (let i = 0; i < band.mid.length; i++) {
    const half = Math.max(4, halfAt(band.mid[i].s) * 0.28);
    coreL.push(side(band.mid[i], 1, half));
    coreR.push(side(band.mid[i], -1, half));
  }
  traceRibbon(ctx, coreL, coreR);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fill();

  strokeChain(ctx, band.left, 6.5, 'rgba(4, 8, 16, 0.92)');
  strokeChain(ctx, band.right, 6.5, 'rgba(4, 8, 16, 0.92)');
  strokeChain(ctx, band.left, 3.4, rgba(color, lit ? 1 : 0.8));
  strokeChain(ctx, band.right, 3.4, rgba(color, lit ? 1 : 0.8));
  strokeChain(ctx, band.left, 1.4, 'rgba(255,255,255,0.92)');
  strokeChain(ctx, band.right, 1.4, 'rgba(255,255,255,0.75)');

  const mouth = band.mid[0];
  const ang = Math.atan2(mouth.ty, mouth.tx);
  ctx.save();
  ctx.translate(mouth.x, mouth.y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, -MOUTH);
  ctx.lineTo(-8, -MOUTH - 1);
  ctx.lineTo(-8, MOUTH + 1);
  ctx.lineTo(0, MOUTH);
  ctx.closePath();
  ctx.fillStyle = rgba(color, lit ? 0.9 : 0.7);
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#f7fdff';
  ctx.stroke();
  ctx.restore();
}

function drawChevrons(ctx, path, s1, color, lit, time) {
  const big = samplePath(path, 22);
  chevron(ctx, big, 15, lit ? '#f7fdff' : rgba(color, 0.95), color);
  const step = 34;
  const offset = lit ? (time * 48) % step : 8;
  for (let s = 52 + offset; s < s1 - 16; s += step) {
    chevron(ctx, samplePath(path, s), 8, lit ? 'rgba(247,253,255,0.95)' : rgba(color, 0.75), color);
  }
}

function chevron(ctx, p, scale, fill, color) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(Math.atan2(p.ty, p.tx));
  ctx.beginPath();
  ctx.moveTo(scale, 0);
  ctx.lineTo(-scale * 0.72, scale * 0.58);
  ctx.lineTo(-scale * 0.18, 0);
  ctx.lineTo(-scale * 0.72, -scale * 0.58);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = rgba(color, 0.95);
  ctx.stroke();
  ctx.restore();
}

function drawWire(ctx, path, s0, s1, color, lit) {
  const pts = [];
  const end = Math.max(s0, s1 - 0.05);
  for (let s = s0; s < end; s += 8) pts.push(samplePath(path, s));
  pts.push(samplePath(path, end));
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  strokeChain(ctx, pts, 5.2, 'rgba(4, 8, 16, 0.92)');
  strokeChain(ctx, pts, 2.3, rgba(color, lit ? 0.98 : 0.7));
  strokeChain(ctx, pts, 0.9, 'rgba(255,255,255,0.9)');
  ctx.restore();
}

function drawSign(ctx, name, value, color, lit, sign) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lines = sign.stack ? name.split(' ') : [name];
  if (value) lines.push(value);
  ctx.font = `900 13px ${FONT_BLACK}`;
  let widest = 0;
  for (let i = 0; i < lines.length; i++) {
    const size = lines[i] === value ? 15 : (sign.stack ? 13 : 12);
    ctx.font = `900 ${size}px ${FONT_BLACK}`;
    widest = Math.max(widest, ctx.measureText(lines[i]).width);
  }
  const gap = 15;
  const h = lines.length * gap + 10;
  const w = widest + 16;
  const x = sign.x - w / 2;
  const y = sign.y - h / 2;
  roundRect(ctx, x, y, w, h, 6);
  ctx.fillStyle = 'rgba(4, 10, 22, 0.9)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = lit ? color : rgba(color, 0.85);
  ctx.stroke();
  for (let i = 0; i < lines.length; i++) {
    const isValue = lines[i] === value;
    ctx.font = `900 ${isValue ? 15 : (sign.stack ? 13 : 12)}px ${FONT_BLACK}`;
    ctx.fillStyle = isValue ? COLOR.amber : '#f7fdff';
    ctx.fillText(lines[i], sign.x, y + 8 + gap * i + 6);
  }
  ctx.restore();
}

function strokeChain(ctx, pts, width, style) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.lineWidth = width;
  ctx.strokeStyle = style;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}
