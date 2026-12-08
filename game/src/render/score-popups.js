/** Floating award text. Big shots stay readable; bumper ticks stay quiet. */
import { FONT_BLACK } from '../config.js';
import { roundRect } from '../core/vector.js';

export function drawPopups(ctx, popups) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < popups.length; i++) {
    const p = popups[i];
    const t = 1 - p.age / p.life;
    if (t <= 0) continue;
    const size = p.size || 20;
    const lines = String(p.text).split('\n');
    ctx.globalAlpha = Math.max(0, t);
    ctx.font = `900 ${size}px ${FONT_BLACK}`;
    let w = 0;
    for (let n = 0; n < lines.length; n++) w = Math.max(w, ctx.measureText(lines[n]).width);
    const gap = size * 1.05;
    const block = gap * (lines.length - 1);
    if (size >= 18) {
      roundRect(ctx, p.x - w / 2 - 12, p.y - block / 2 - size * 0.62, w + 24, block + size * 1.25, 8);
      ctx.fillStyle = 'rgba(4, 10, 24, 0.82)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(63, 247, 255, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.lineWidth = Math.max(3, size * 0.16);
    ctx.strokeStyle = 'rgba(4,8,20,0.92)';
    ctx.fillStyle = p.color || (p.text.includes('JACKPOT') || p.text.includes('SKILL') ? '#ffb547' : '#f7fdff');
    for (let n = 0; n < lines.length; n++) {
      const ly = p.y + (n - (lines.length - 1) / 2) * gap;
      ctx.strokeText(lines[n], p.x, ly);
      ctx.fillText(lines[n], p.x, ly);
    }
  }
  ctx.restore();
}
