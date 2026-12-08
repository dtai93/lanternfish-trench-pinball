/** Chrome ball with a cyan glow ring, a hard highlight, and a short trail. */
import { COLOR } from '../config.js';

export function drawBall(ctx, ball) {
  const elev = ball.ramp ? 14 : 5;
  const speed = Math.hypot(ball.vx, ball.vy);
  const r = ball.r;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(ball.x + elev * 0.35, ball.y + elev, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const ring = ctx.createRadialGradient(ball.x, ball.y, r * 0.85, ball.x, ball.y, r * 2.2);
  ring.addColorStop(0, 'rgba(63, 247, 255, 0)');
  ring.addColorStop(0.5, 'rgba(63, 247, 255, 0.5)');
  ring.addColorStop(1, 'rgba(63, 247, 255, 0)');
  ctx.fillStyle = ring;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if ((speed > 40 || ball.ramp) && ball.trail.length > 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const start = Math.max(0, ball.trail.length - 7);
    for (let i = start; i < ball.trail.length; i++) {
      const p = ball.trail[i];
      const t = (i - start + 1) / (ball.trail.length - start);
      ctx.fillStyle = `rgba(63,247,255,${0.08 + t * 0.4})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * (0.22 + t * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const g = ctx.createRadialGradient(ball.x - r * 0.38, ball.y - r * 0.42, r * 0.08, ball.x, ball.y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.18, '#f4f8fa');
  g.addColorStop(0.4, '#d5e0e6');
  g.addColorStop(0.68, '#8ea0ac');
  g.addColorStop(0.88, '#2c3e4a');
  g.addColorStop(1, '#070b10');
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(ball.x - r * 0.32, ball.y - r * 0.36, r * 0.32, r * 0.18, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(4, 10, 18, 0.95)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r - 0.4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  void COLOR;
}
