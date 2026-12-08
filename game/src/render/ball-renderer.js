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
  const g = ctx.createRadialGradient(ball.x - r * 0.38, ball.y - r * 0.42, r * 0.1, ball.x, ball.y, r);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.22, '#e7fbff');
  g.addColorStop(0.5, '#8fb4c8');
  g.addColorStop(0.78, '#1c3c52');
  g.addColorStop(1, '#071018');
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(63,247,255,0.28)';
  ctx.beginPath();
  ctx.arc(ball.x + r * 0.25, ball.y + r * 0.15, r * 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,63,216,0.18)';
  ctx.beginPath();
  ctx.arc(ball.x - r * 0.2, ball.y + r * 0.35, r * 0.45, 0, Math.PI * 2);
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
