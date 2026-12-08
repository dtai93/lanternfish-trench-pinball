/** Painted backglass: a lanternfish lights a diving bell, and the leviathan watches. */
import { FONT_BLACK } from '../config.js';

export function drawHero(ctx, x, y, w, h, time) {
  ctx.save();
  ctx.beginPath();
  round(ctx, x, y, w, h, 14);
  ctx.clip();
  ctx.translate(x, y);
  paintSea(ctx, w, h);
  paintRays(ctx, w, h);
  paintCoils(ctx, w, h, time);
  paintBubbles(ctx, w, h, time, 0.4);
  paintHead(ctx, w, h);
  paintBell(ctx, w, h);
  paintFish(ctx, time);
  paintBeam(ctx, time);
  paintEye(ctx, w, h);
  paintBubbles(ctx, w, h, time + 1.7, 0.9);
  paintLogo(ctx, w);
  ctx.restore();
}

function paintSea(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1c78b4');
  g.addColorStop(0.22, '#0d4a78');
  g.addColorStop(0.55, '#071428');
  g.addColorStop(1, '#02040c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  const vignette = ctx.createRadialGradient(w * 0.45, h * 0.62, 30, w * 0.5, h * 0.55, w * 0.75);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(80, 160, 190, 0.25)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(8, 150 + i * 22);
    ctx.quadraticCurveTo(w * 0.5, 138 + i * 22, w - 8, 158 + i * 18);
    ctx.stroke();
  }
}

function paintRays(ctx, w, h) {
  ctx.save();
  const ox = w * 0.58;
  for (let i = 0; i < 8; i++) {
    const spread = (i - 3.5) * 26;
    const grad = ctx.createLinearGradient(ox, 0, ox + spread, h);
    grad.addColorStop(0, 'rgba(210, 240, 255, 0.28)');
    grad.addColorStop(1, 'rgba(210, 240, 255, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(ox, -8);
    ctx.lineTo(ox + spread - 14, h);
    ctx.lineTo(ox + spread + 16, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintCoils(ctx, w, h, time) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#4c2e86';
  ctx.lineWidth = 34;
  ctx.beginPath();
  ctx.moveTo(-10, h * 0.72);
  for (let i = 0; i <= 8; i++) {
    const x = -10 + i * (w / 7.2);
    const y = h * 0.62 + Math.sin(i * 0.85 + time * 0.3) * 26 - i * 6;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(214, 176, 255, 0.8)';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.strokeStyle = '#2a1848';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(w * 0.15, h * 0.42);
  ctx.quadraticCurveTo(w * 0.45, h * 0.2, w * 0.92, h * 0.48);
  ctx.stroke();
  ctx.restore();
}

function paintHead(ctx, w, h) {
  ctx.save();
  const x = w * 0.9;
  const y = h * 0.46;
  const mass = ctx.createRadialGradient(x, y - 10, 8, x, y, 78);
  mass.addColorStop(0, '#3a1848');
  mass.addColorStop(0.55, '#140818');
  mass.addColorStop(1, 'rgba(6, 2, 12, 0)');
  ctx.fillStyle = mass;
  ctx.beginPath();
  ctx.ellipse(x, y, 78, 58, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 70, 150, 0.45)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x - 10, y + 8, 18 + i * 10, 0.3, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.restore();
}

function paintEye(ctx, w, h) {
  const x = w * 0.86;
  const y = h * 0.4;
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 70);
  glow.addColorStop(0, 'rgba(255, 60, 30, 0.55)');
  glow.addColorStop(1, 'rgba(255, 40, 20, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a060c';
  ctx.beginPath();
  ctx.ellipse(x, y, 30, 22, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffb090';
  ctx.stroke();
  const iris = ctx.createRadialGradient(x - 6, y - 6, 2, x, y, 18);
  iris.addColorStop(0, '#ffe1c4');
  iris.addColorStop(0.4, '#ff5a22');
  iris.addColorStop(1, '#4a080c');
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#050204';
  ctx.beginPath();
  ctx.ellipse(x + 1, y, 4.5, 15, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(x - 6, y - 7, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 40, 120, 0.9)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y + 2, 24, Math.PI * 1.2, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();
}

function paintBell(ctx, w, h) {
  const x = w * 0.7;
  const y = h * 0.74;
  ctx.save();
  ctx.strokeStyle = '#d9c49a';
  ctx.lineWidth = 2;
  for (let link = 78; link < y - 34; link += 11) {
    ctx.beginPath();
    ctx.ellipse(x + 8, link, 3.5, 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  const dome = ctx.createLinearGradient(x - 36, y - 78, x + 28, y);
  dome.addColorStop(0, '#fff0c8');
  dome.addColorStop(0.35, '#e0a84a');
  dome.addColorStop(1, '#6a4018');
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.moveTo(x - 42, y - 8);
  ctx.quadraticCurveTo(x - 46, y - 58, x + 4, y - 64);
  ctx.quadraticCurveTo(x + 48, y - 58, x + 40, y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff1cc';
  ctx.lineWidth = 2;
  ctx.stroke();
  const body = ctx.createLinearGradient(x - 40, y, x + 40, y);
  body.addColorStop(0, '#5c3a16');
  body.addColorStop(0.35, '#f0c56e');
  body.addColorStop(0.7, '#c48a3a');
  body.addColorStop(1, '#3a2410');
  ctx.fillStyle = body;
  ctx.fillRect(x - 40, y - 10, 82, 52);
  ctx.fillStyle = '#7a5424';
  ctx.fillRect(x - 46, y + 38, 94, 12);
  ctx.strokeStyle = '#2a180c';
  ctx.strokeRect(x - 46, y + 38, 94, 12);
  for (let i = 0; i < 3; i++) {
    const px = x - 22 + i * 22;
    const py = y + 14;
    ctx.beginPath();
    ctx.arc(px, py, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#101820';
    ctx.fill();
    ctx.strokeStyle = '#f0d7a0';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const win = ctx.createRadialGradient(px - 2, py - 3, 1, px, py, 8);
    win.addColorStop(0, '#fff8dc');
    win.addColorStop(0.55, '#ffb547');
    win.addColorStop(1, '#7a4a12');
    ctx.fillStyle = win;
    ctx.beginPath();
    ctx.arc(px, py, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#3a2812';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(x - 32 + i * 11, y - 16, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintFish(ctx, time) {
  ctx.save();
  const sway = Math.sin(time * 1.3) * 1.5;
  ctx.translate(sway, 0);
  ctx.fillStyle = '#0b6a60';
  ctx.strokeStyle = '#042830';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(78, 188);
  ctx.quadraticCurveTo(28, 150, 16, 186);
  ctx.quadraticCurveTo(36, 196, 16, 214);
  ctx.quadraticCurveTo(40, 228, 78, 200);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const body = ctx.createLinearGradient(40, 140, 210, 230);
  body.addColorStop(0, '#062830');
  body.addColorStop(0.28, '#0e8f86');
  body.addColorStop(0.55, '#7dffe4');
  body.addColorStop(0.78, '#e9fff8');
  body.addColorStop(1, '#083e48');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(70, 196);
  ctx.bezierCurveTo(90, 132, 160, 128, 214, 168);
  ctx.quadraticCurveTo(232, 186, 210, 206);
  ctx.bezierCurveTo(160, 236, 96, 228, 70, 204);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#042830';
  ctx.lineWidth = 3.2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(230, 255, 248, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(92, 162);
  ctx.quadraticCurveTo(150, 140, 200, 162);
  ctx.stroke();
  ctx.fillStyle = 'rgba(3, 24, 32, 0.45)';
  ctx.beginPath();
  ctx.moveTo(86, 168);
  ctx.bezierCurveTo(120, 140, 170, 138, 206, 164);
  ctx.quadraticCurveTo(150, 156, 86, 186);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(4, 32, 36, 0.55)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(96 + i * 16, 190, 8, 0.25, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.fillStyle = '#128078';
  ctx.strokeStyle = '#d8fff4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(120, 156);
  ctx.lineTo(132, 124);
  ctx.lineTo(146, 158);
  ctx.lineTo(160, 128);
  ctx.lineTo(174, 162);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(180, 255, 236, 0.45)';
  ctx.beginPath();
  ctx.moveTo(150, 188);
  ctx.quadraticCurveTo(168, 210, 146, 214);
  ctx.quadraticCurveTo(132, 200, 150, 188);
  ctx.fill();
  ctx.fillStyle = '#041820';
  ctx.beginPath();
  ctx.moveTo(196, 178);
  ctx.lineTo(226, 188);
  ctx.lineTo(198, 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7fffb';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(198 + i * 5, 182);
    ctx.lineTo(201 + i * 5, 191);
    ctx.lineTo(204 + i * 5, 182);
    ctx.fill();
  }
  const iris = ctx.createRadialGradient(172, 166, 2, 178, 172, 18);
  iris.addColorStop(0, '#fff6d0');
  iris.addColorStop(0.45, '#ffb03a');
  iris.addColorStop(1, '#7a3a08');
  ctx.fillStyle = iris;
  ctx.beginPath();
  ctx.arc(176, 170, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#062433';
  ctx.stroke();
  ctx.fillStyle = '#102028';
  ctx.beginPath();
  ctx.ellipse(182, 172, 7, 9, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(4, 40, 48, 0.35)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(108 + i * 18, 198, 5, 3.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#c8fff4';
  ctx.beginPath();
  ctx.arc(176, 166, 3, 0, Math.PI * 2);
  ctx.fill();
  const pulse = 0.75 + Math.sin(time * 3) * 0.25;
  for (let i = 0; i < 6; i++) {
    const px = 108 + i * 14;
    const py = 208;
    const dot = ctx.createRadialGradient(px, py, 0, px, py, 6);
    dot.addColorStop(0, `rgba(255, 230, 170, ${pulse})`);
    dot.addColorStop(1, 'rgba(255, 170, 40, 0)');
    ctx.fillStyle = dot;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(168, 150);
  ctx.quadraticCurveTo(210, 108, 248, 128);
  ctx.stroke();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.ellipse(250, 128, 8, 6, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintBeam(ctx, time) {
  const pulse = 0.7 + Math.sin(time * 3) * 0.3;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const x = 250;
  const y = 128;
  const g = ctx.createRadialGradient(x, y, 2, x, y, 78);
  g.addColorStop(0, `rgba(255, 244, 210, ${0.95 * pulse})`);
  g.addColorStop(0.35, `rgba(255, 186, 70, ${0.45 * pulse})`);
  g.addColorStop(1, 'rgba(255, 170, 40, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintBubbles(ctx, w, h, time, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 14; i++) {
    const bx = 12 + ((i * 53) % (w - 24));
    const by = h - ((i * 41 + time * 16) % (h - 30));
    const r = 2 + (i % 5);
    ctx.strokeStyle = 'rgba(230, 248, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(bx, by, r, 0.4, Math.PI * 1.7);
    ctx.stroke();
  }
  ctx.restore();
}

function paintLogo(ctx, w) {
  ctx.save();
  const scrim = ctx.createLinearGradient(0, 0, 0, 86);
  scrim.addColorStop(0, 'rgba(2, 8, 18, 0.78)');
  scrim.addColorStop(1, 'rgba(2, 8, 18, 0)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, w, 86);
  word(ctx, 'LANTERNFISH', w / 2, 34, 28, '#e7fdff', '#042830', '#3ff7ff');
  word(ctx, 'TRENCH', w / 2, 70, 38, '#ffe6b4', '#4a2806', '#ffb547');
  ctx.restore();
}

function word(ctx, text, x, y, size, fill, stroke, glow) {
  ctx.font = `900 ${size}px ${FONT_BLACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.lineWidth = Math.max(4, size * 0.16);
  ctx.strokeStyle = stroke;
  ctx.shadowColor = glow;
  ctx.shadowBlur = 16;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = glow;
  ctx.strokeText(text, x, y);
}

function round(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
