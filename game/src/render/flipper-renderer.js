/** Tapered bats with a rubber edge and a hot rim when they move. */
import { COLOR } from '../config.js';
import { rgba } from './lamps.js';

export function drawFlipper(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.angle);
  ctx.beginPath();
  ctx.moveTo(8, -12);
  ctx.lineTo(f.len - 6, -6);
  ctx.quadraticCurveTo(f.len + 10, 0, f.len - 6, 6);
  ctx.lineTo(8, 12);
  ctx.quadraticCurveTo(-6, 0, 8, -12);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -12, 0, 12);
  g.addColorStop(0, '#f4ffff');
  g.addColorStop(0.45, '#b7fff4');
  g.addColorStop(1, '#1a6f78');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#062028';
  ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = rgba(COLOR.cyan, 0.55 + f.flash * 0.45);
  ctx.lineWidth = 2;
  ctx.shadowColor = COLOR.cyan;
  ctx.shadowBlur = 10 + f.flash * 12;
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#dbe7ee';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#243240';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
