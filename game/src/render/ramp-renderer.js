/** Narrow translucent plastics on the climb, then a thin wire habitrail home. */
import { COLOR } from '../config.js';
import { rgba } from './lamps.js';
import { samplePath } from '../physics/ramp-path.js';

const HALF = 18.5;

export function drawRamps(ctx, ramps, lamps, time) {
  drawOne(ctx, ramps.kelp, lamps.kelp, COLOR.teal, time);
  drawOne(ctx, ramps.loop, lamps.loop, COLOR.magenta, time);
}

function drawOne(ctx, ramp, lit, color, time) {
  const path = ramp.path;
  const split = ramp.wireAt || path.length * 0.5;
  drawPlastic(ctx, path, split, color, lit, time);
  drawWire(ctx, path, split, path.length, color, lit);
  drawTag(ctx, ramp.label, color);
}

function drawPlastic(ctx, path, s1, color, lit, time) {
  ctx.save();
  ctx.translate(6, 7);
  traceRange(ctx, path, HALF, 0, s1);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.fill();
  ctx.restore();

  ctx.save();
  traceRange(ctx, path, HALF, 0, s1);
  ctx.fillStyle = rgba(color, lit ? 0.16 : 0.07);
  ctx.fill();
  ctx.restore();

  const left = edgePoints(path, 0, s1, HALF);
  const right = edgePoints(path, 0, s1, -HALF);
  strokePoly(ctx, left, 4.2, 'rgba(4, 8, 16, 0.88)');
  strokePoly(ctx, right, 4.2, 'rgba(4, 8, 16, 0.88)');
  strokePoly(ctx, left, 2.3, rgba(color, lit ? 1 : 0.72));
  strokePoly(ctx, right, 2.3, rgba(color, lit ? 1 : 0.72));
  strokePoly(ctx, left, 1, 'rgba(255,255,255,0.82)');
  strokePoly(ctx, right, 1, 'rgba(255,255,255,0.7)');

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const step = 36;
  const offset = lit ? (time * 70) % step : step * 0.35;
  for (let s = 20 + offset; s < s1 - 12; s += step) {
    const p = samplePath(path, s);
    const ang = Math.atan2(p.ty, p.tx);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(7, 0);
    ctx.lineTo(-5, 5);
    ctx.lineTo(-1.5, 0);
    ctx.lineTo(-5, -5);
    ctx.closePath();
    ctx.fillStyle = lit ? 'rgba(247, 253, 255, 0.92)' : rgba(color, 0.4);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawWire(ctx, path, s0, s1, color, lit) {
  const pts = centerPoints(path, s0, s1, 8);
  if (pts.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  strokePoly(ctx, pts, 5, 'rgba(4, 8, 16, 0.92)');
  strokePoly(ctx, pts, 2.1, rgba(color, lit ? 0.95 : 0.65));
  strokePoly(ctx, pts, 0.9, 'rgba(255,255,255,0.88)');
  ctx.restore();
}

function drawTag(ctx, label, color) {
  if (!label) return;
  ctx.save();
  ctx.font = '900 14px "Arial Black","Trebuchet MS",Impact,sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(label.text).width;
  const x = label.x;
  const y = label.y;
  ctx.fillStyle = 'rgba(4, 8, 18, 0.88)';
  ctx.fillRect(x - tw / 2 - 6, y - 11, tw + 12, 20);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(4,8,18,0.92)';
  ctx.fillStyle = color;
  ctx.strokeText(label.text, x, y);
  ctx.fillText(label.text, x, y);
  ctx.restore();
}

function centerPoints(path, s0, s1, step) {
  const pts = [];
  const end = Math.max(s0, s1 - 0.05);
  for (let s = s0; s < end; s += step) pts.push(samplePath(path, s));
  pts.push(samplePath(path, end));
  return pts;
}

function edgePoints(path, s0, s1, offset) {
  return centerPoints(path, s0, s1, 8).map((p) => ({
    x: p.x + -p.ty * offset,
    y: p.y + p.tx * offset,
  }));
}

function strokePoly(ctx, pts, width, style) {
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

function traceRange(ctx, path, width, s0, s1) {
  const left = edgePoints(path, s0, s1, width);
  const right = edgePoints(path, s0, s1, -width);
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < left.length; i++) ctx.lineTo(left[i].x, left[i].y);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
  ctx.closePath();
}
