/** Raised translucent lanes, drop shadows, and chevrons that sit still when the shot is frozen. */
import { COLOR } from '../config.js';
import { rgba } from './lamps.js';
import { samplePath } from '../physics/ramp-path.js';

export function drawRamps(ctx, ramps, lamps, time) {
  drawOne(ctx, ramps.kelp, 16, lamps.kelp, COLOR.teal, time, 11, 8);
  drawOne(ctx, ramps.loop, 15, lamps.loop, COLOR.magenta, time, 12, 8);
}

function drawOne(ctx, ramp, width, lit, color, time, shadowX, shadowY) {
  const path = ramp.path;
  ctx.save();
  traceRibbon(ctx, path, width);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.translate(shadowX, shadowY);
  ctx.fill();
  ctx.restore();

  ctx.save();
  traceRibbon(ctx, path, width);
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, rgba(color, lit ? 0.78 : 0.4));
  g.addColorStop(1, rgba(color, lit ? 0.34 : 0.16));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = rgba(color, lit ? 0.95 : 0.45);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  traceRibbon(ctx, path, width * 0.45);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const step = 34;
  const offset = lit ? (time * 70) % step : step * 0.4;
  for (let s = 16 + offset; s < path.length - 10; s += step) {
    const p = samplePath(path, s);
    const ang = Math.atan2(p.ty, p.tx);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-6, 6);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.fillStyle = lit ? '#f7fdff' : rgba(color, 0.35);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  const name = ramp.id === 'kelp' ? 'KELP RAMP' : 'LEVIATHAN';
  const p = samplePath(path, 8);
  ctx.save();
  ctx.font = '900 15px "Arial Black","Trebuchet MS",Impact,sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const lx = p.x + (ramp.id === 'kelp' ? 34 : 30);
  const ly = p.y + (ramp.id === 'kelp' ? 24 : -18);
  const tw = ctx.measureText(name).width;
  ctx.fillStyle = 'rgba(4, 8, 18, 0.82)';
  ctx.fillRect(lx - tw / 2 - 6, ly - 12, tw + 12, 22);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(4,8,18,0.92)';
  ctx.fillStyle = color;
  ctx.strokeText(name, lx, ly);
  ctx.fillText(name, lx, ly);
  ctx.restore();
}

function traceRibbon(ctx, path, width) {
  const left = [];
  const right = [];
  const n = Math.max(8, Math.floor(path.length / 10));
  for (let i = 0; i <= n; i++) {
    const p = samplePath(path, (path.length * i) / n);
    const nx = -p.ty;
    const ny = p.tx;
    left.push([p.x + nx * width, p.y + ny * width]);
    right.push([p.x - nx * width, p.y - ny * width]);
  }
  ctx.beginPath();
  ctx.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
  ctx.closePath();
}
