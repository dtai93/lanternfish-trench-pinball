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
    ctx.globalAlpha = Math.max(0, t);
    ctx.font = `900 ${size}px ${FONT_BLACK}`;
    const w = ctx.measureText(p.text).width;
    if (size >= 26) {
      roundRect(ctx, p.x - w / 2 - 16, p.y - size * 0.72, w + 32, size * 1.45, 10);
      ctx.fillStyle = 'rgba(4, 10, 24, 0.72)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(63, 247, 255, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.lineWidth = Math.max(3, size * 0.16);
    ctx.strokeStyle = 'rgba(4,8,20,0.92)';
    ctx.fillStyle = p.color || (p.text.includes('JACKPOT') || p.text.includes('SKILL') ? '#ffb547' : '#f7fdff');
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.restore();
}
