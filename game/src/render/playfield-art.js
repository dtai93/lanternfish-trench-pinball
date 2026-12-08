/** Static playfield: water, creatures, rails, insert housings, and the drain. Painted once. */
import { COLOR, FONT, FONT_BLACK } from '../config.js';
import { rgba } from './lamps.js';
import { ARCH, INSERTS, SEGMENTS, TABLE_H, TABLE_W } from '../table/table-layout.js';

export function paintPlayfield(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, TABLE_H);
  g.addColorStop(0, '#12306a');
  g.addColorStop(0.22, '#0b1d4e');
  g.addColorStop(0.55, '#071433');
  g.addColorStop(1, '#040814');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);

  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = COLOR.cyan;
  ctx.lineWidth = 1;
  for (let i = 1; i <= 7; i++) {
    ctx.beginPath();
    ctx.arc(258, 390, i * 52, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  drawCaustics(ctx);
  drawLeviathan(ctx, 250, 500, 1.05, 0.4);
  drawLanternfish(ctx, 270, 470, 1.9, 0.82, 1);
  drawReef(ctx);
  drawKelp(ctx);
  drawRocks(ctx);
  drawLanePaint(ctx);
  drawDrain(ctx);
  drawRails(ctx);
  drawInsertWood(ctx);
  drawApron(ctx);

  const shade = ctx.createRadialGradient(260, 360, 80, 260, 400, 460);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);
}

export function drawLanternfish(ctx, x, y, s, alpha, face) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * s, s);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#1c6f86';
  ctx.beginPath();
  ctx.ellipse(0, 0, 78, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.quadraticCurveTo(-100, -22, -118, -8);
  ctx.quadraticCurveTo(-96, 0, -118, 10);
  ctx.quadraticCurveTo(-100, 24, -70, 4);
  ctx.fill();
  ctx.fillStyle = '#39c2c8';
  ctx.beginPath();
  ctx.ellipse(24, -2, 36, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(COLOR.amber, 0.9);
  ctx.beginPath();
  ctx.arc(8, 6, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#061018';
  ctx.beginPath();
  ctx.arc(46, -4, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = rgba(COLOR.cyan, 0.9);
  ctx.beginPath();
  ctx.arc(48, -5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = rgba(COLOR.amber, 0.8);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(58, -10);
  ctx.quadraticCurveTo(90, -48, 108, -36);
  ctx.stroke();
  ctx.fillStyle = COLOR.amber;
  ctx.beginPath();
  ctx.arc(110, -36, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff4d2';
  ctx.beginPath();
  ctx.arc(108, -38, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLeviathan(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#4d6eb8';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-180, 40);
  for (let i = 0; i <= 8; i++) {
    const px = -180 + i * 46;
    const py = Math.sin(i * 0.9) * 36;
    ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.fillStyle = '#8fd8ff';
  ctx.globalAlpha = alpha * 2.2;
  ctx.beginPath();
  ctx.arc(150, Math.sin(8 * 0.9) * 36, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawReef(ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 28; i++) {
    const x = 70 + ((i * 97) % 380);
    const y = 150 + ((i * 53) % 520);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,181,71,0.35)' : 'rgba(63,247,255,0.28)';
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 2.4 : 1.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 90, 60, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(210, 400);
  ctx.quadraticCurveTo(250, 430, 310, 408);
  ctx.moveTo(220, 412);
  ctx.lineTo(300, 424);
  ctx.stroke();
  ctx.restore();
}

function drawCaustics(ctx) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.lineWidth = 2;
  for (let band = 0; band < 6; band++) {
    ctx.strokeStyle = band % 2 ? COLOR.cyan : COLOR.teal;
    ctx.beginPath();
    for (let x = 20; x <= 500; x += 8) {
      const y = 70 + band * 28 + Math.sin(x * 0.05 + band) * 10;
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawKelp(ctx) {
  ctx.save();
  for (let i = 0; i < 9; i++) {
    const x = i < 6 ? 36 + (i % 3) * 16 : 430 + (i % 3) * 16;
    const y0 = 200 + (i % 6) * 70;
    ctx.fillStyle = i % 2 ? 'rgba(8, 40, 48, 0.85)' : 'rgba(12, 58, 62, 0.75)';
    ctx.beginPath();
    ctx.moveTo(x, y0 + 80);
    ctx.quadraticCurveTo(x + 30, y0 + 30, x + 8, y0);
    ctx.quadraticCurveTo(x - 16, y0 + 36, x + 6, y0 + 80);
    ctx.fill();
  }
  ctx.restore();
}

function drawRocks(ctx) {
  const piles = [
    [[24, 560], [70, 520], [96, 560], [80, 610], [30, 620]],
    [[24, 660], [78, 640], [70, 710], [26, 720]],
    [[430, 540], [490, 520], [500, 600], [440, 610]],
    [[450, 640], [508, 660], [500, 730], [440, 700]],
  ];
  ctx.save();
  for (let p = 0; p < piles.length; p++) {
    const poly = piles[p];
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
    ctx.fillStyle = '#101a30';
    ctx.fill();
    ctx.strokeStyle = 'rgba(150, 210, 220, 0.4)';
    ctx.stroke();
  }
  ctx.restore();
}

function drawLanePaint(ctx) {
  ctx.save();
  ctx.strokeStyle = rgba(COLOR.cyan, 0.25);
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 7]);
  ctx.beginPath();
  ctx.moveTo(166, 150);
  ctx.lineTo(166, 210);
  ctx.moveTo(238, 146);
  ctx.lineTo(238, 200);
  ctx.moveTo(310, 150);
  ctx.lineTo(310, 210);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

function drawDrain(ctx) {
  const g = ctx.createRadialGradient(260, 790, 10, 260, 800, 120);
  g.addColorStop(0, '#2a0610');
  g.addColorStop(0.5, '#12040c');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(260, 792, 78, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = COLOR.danger;
  ctx.shadowBlur = 16;
  ctx.strokeStyle = COLOR.danger;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(260, 778, 70, 22, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = `900 16px ${FONT_BLACK}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.danger;
  ctx.fillText('DRAIN', 260, 786);
  ctx.restore();
}

function drawRails(ctx) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1a2436';
  ctx.lineWidth = 12;
  traceOutline(ctx);
  ctx.stroke();
  ctx.strokeStyle = '#8ea4b8';
  ctx.lineWidth = 5;
  traceOutline(ctx);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1.4;
  traceOutline(ctx);
  ctx.stroke();
  fillSling(ctx, [116, 588, 90, 656, 178, 654]);
  fillSling(ctx, [404, 588, 430, 656, 342, 654]);
  for (let i = 0; i < SEGMENTS.length; i++) {
    const s = SEGMENTS[i];
    if (s.tag === 'wall' || s.tag === 'gate') continue;
    ctx.strokeStyle = s.tag.startsWith('sling') ? '#d7fff8' : '#9fb4c6';
    ctx.lineWidth = s.tag.startsWith('sling') ? 8 : 4;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
  }
  ctx.restore();
}

function fillSling(ctx, p) {
  ctx.beginPath();
  ctx.moveTo(p[0], p[1]);
  ctx.lineTo(p[2], p[3]);
  ctx.lineTo(p[4], p[5]);
  ctx.closePath();
  const g = ctx.createLinearGradient(p[0], p[1], p[4], p[5]);
  g.addColorStop(0, '#1a4a52');
  g.addColorStop(1, '#0d2a30');
  ctx.fillStyle = g;
  ctx.fill();
}

function traceOutline(ctx) {
  ctx.beginPath();
  ctx.arc(ARCH.cx, ARCH.cy, ARCH.r, ARCH.a0, ARCH.a1);
  ctx.moveTo(30, ARCH.cy);
  ctx.lineTo(30, 770);
  ctx.moveTo(ARCH.endX, ARCH.endY);
  ctx.lineTo(422, 540);
  ctx.moveTo(508, 150);
  ctx.lineTo(508, 780);
  ctx.moveTo(468, 206);
  ctx.lineTo(468, 774);
}

function drawInsertWood(ctx) {
  ctx.save();
  ctx.font = `700 10px ${FONT}`;
  ctx.textAlign = 'center';
  for (let i = 0; i < INSERTS.length; i++) {
    const lamp = INSERTS[i];
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, lamp.r + 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 12, 28, 0.55)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(160, 200, 210, 0.28)';
    ctx.stroke();
  }
  ctx.restore();
}

function drawApron(ctx) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 792, 0, 800);
  g.addColorStop(0, '#142033');
  g.addColorStop(1, '#070b14');
  ctx.fillStyle = g;
  ctx.fillRect(0, 790, TABLE_W, 10);
  ctx.font = `700 8px ${FONT}`;
  ctx.fillStyle = rgba(COLOR.teal, 0.8);
  ctx.textAlign = 'center';
  ctx.fillText('LOCK 3  ·  WAKE THE LEVIATHAN', 260, 798);
  ctx.restore();
}
