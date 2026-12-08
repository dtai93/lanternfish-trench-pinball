/** Chrome ball, contact shadow, and a glow trail when it is moving. */
import { COLOR } from '../config.js';

export function drawBall(ctx, ball) {
  const elev = ball.ramp ? 16 : 6;
  const speed = Math.hypot(ball.vx, ball.vy);
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(ball.x + elev * 0.35, ball.y + elev, ball.r * 0.95, ball.r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (speed > 120 && ball.trail.length > 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < ball.trail.length; i++) {
      const p = ball.trail[i];
      const t = i / ball.trail.length;
      ctx.fillStyle = `rgba(63,247,255,${0.05 + t * 0.28})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, ball.r * (0.25 + t * 0.7), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  const r = ball.r;
  const g = ctx.createRadialGradient(ball.x - r * 0.4, ball.y - r * 0.45, r * 0.05, ball.x, ball.y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.16, '#f2f7f8');
  g.addColorStop(0.38, '#c5d2da');
  g.addColorStop(0.68, '#6d828e');
  g.addColorStop(0.88, '#243640');
  g.addColorStop(1, '#070b10');
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(180, 220, 230, 0.22)';
  ctx.beginPath();
  ctx.arc(ball.x + r * 0.15, ball.y + r * 0.2, r * 0.55, 0, Math.PI * 2);
  ctx.fill();
  const spin = ball.spin || 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(ball.x, ball.y, r * 0.55, r * 0.22, spin, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(4, 10, 18, 0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r - 0.6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(ball.x - r * 0.28, ball.y - r * 0.32, r * 0.28, 0.6, 2.2);
  ctx.stroke();
  void COLOR;
}
