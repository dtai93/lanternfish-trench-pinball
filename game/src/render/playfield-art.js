/** Static playfield: water, the lanternfish, rails, lane plastics, and the apron. Painted once. */
import { COLOR, FONT, FONT_BLACK } from '../config.js';
import { rgba } from './lamps.js';
import { ARCH, INSERTS, SAUCER, SEGMENTS, SLING_L, SLING_R, TABLE_H, TABLE_W } from '../table/table-layout.js';

export function paintPlayfield(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, TABLE_H);
  g.addColorStop(0, '#1a4e8a');
  g.addColorStop(0.28, '#12366e');
  g.addColorStop(0.62, '#0e2458');
  g.addColorStop(1, '#0a1838');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);

  pool(ctx, 198, 224, 90, COLOR.magenta);
  pool(ctx, 302, 214, 90, COLOR.cyan);
  pool(ctx, 250, 292, 80, COLOR.magenta);
  pool(ctx, SAUCER.x, SAUCER.y, 110, COLOR.amber);
  pool(ctx, 120, 220, 80, COLOR.teal);
  pool(ctx, 390, 200, 80, COLOR.magenta);

  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = COLOR.cyan;
  ctx.lineWidth = 1.5;
  for (let i = 1; i <= 6; i++) {
    ctx.beginPath();
    ctx.arc(SAUCER.x, SAUCER.y, i * 36, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  drawCaustics(ctx);
  drawLeviathan(ctx, 250, 250, 0.95, 0.28);
  drawLanternfish(ctx, 268, 458, 2.35, 0.96, 1);
  drawReef(ctx);
  drawKelp(ctx);
  drawCoral(ctx);
  drawLanePlastics(ctx);
  drawRails(ctx);
  drawInsertWood(ctx);
  drawApron(ctx);
  drawDrain(ctx);
}

/** Stylised lanternfish: scales, eye, teeth, and a lure. `face` is 1 or -1. */
export function drawLanternfish(ctx, x, y, s, alpha, face) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * s, s);
  ctx.globalAlpha = alpha;
  const body = ctx.createLinearGradient(-80, -30, 50, 28);
  body.addColorStop(0, '#0c5c68');
  body.addColorStop(0.4, '#1ed0c4');
  body.addColorStop(1, '#083048');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-78, 4);
  ctx.quadraticCurveTo(-36, -38, 22, -28);
  ctx.quadraticCurveTo(74, -20, 80, -2);
  ctx.quadraticCurveTo(72, 24, 16, 26);
  ctx.quadraticCurveTo(-40, 36, -78, 8);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = '#f4fffb';
  ctx.stroke();
  ctx.fillStyle = '#0c6e7c';
  ctx.beginPath();
  ctx.moveTo(-18, -24);
  ctx.lineTo(-6, -46);
  ctx.lineTo(6, -22);
  ctx.lineTo(18, -42);
  ctx.lineTo(30, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(190, 255, 236, 0.5)';
  ctx.beginPath();
  ctx.ellipse(8, 10, 34, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(6, 32, 48, 0.7)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(-22 + i * 16, 2, 8, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  ctx.fillStyle = '#127e8c';
  ctx.strokeStyle = '#d8fff4';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.quadraticCurveTo(-112, -30, -128, -6);
  ctx.quadraticCurveTo(-102, 2, -128, 16);
  ctx.quadraticCurveTo(-110, 32, -70, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#041820';
  ctx.beginPath();
  ctx.moveTo(48, 4);
  ctx.lineTo(76, 10);
  ctx.lineTo(50, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f4fff8';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(52 + i * 6, 7);
    ctx.lineTo(55 + i * 6, 13);
    ctx.lineTo(58 + i * 6, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#f7fdff';
  ctx.beginPath();
  ctx.arc(42, -8, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#062433';
  ctx.stroke();
  ctx.fillStyle = '#071018';
  ctx.beginPath();
  ctx.arc(46, -6, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9dfff2';
  ctx.beginPath();
  ctx.arc(41, -11, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(16, -26);
  ctx.quadraticCurveTo(50, -64, 82, -46);
  ctx.stroke();
  const lure = ctx.createRadialGradient(82, -46, 1, 82, -46, 14);
  lure.addColorStop(0, '#fff8e0');
  lure.addColorStop(0.45, '#ffb547');
  lure.addColorStop(1, 'rgba(255,181,71,0)');
  ctx.fillStyle = lure;
  ctx.beginPath();
  ctx.arc(82, -46, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(82, -46, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Dim coil used behind the bumpers and in the backglass. */
export function drawLeviathan(ctx, x, y, s, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#6d4ea8';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-190, 30);
  for (let i = 0; i <= 8; i++) ctx.lineTo(-190 + i * 48, Math.sin(i * 0.95) * 34);
  ctx.stroke();
  ctx.globalAlpha = Math.min(1, alpha * 2);
  ctx.fillStyle = '#c9a6ff';
  ctx.beginPath();
  ctx.arc(194, Math.sin(8 * 0.95) * 34, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function pool(ctx, x, y, r, hex) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, rgba(hex, 0.34));
  g.addColorStop(1, rgba(hex, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawReef(ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 22; i++) {
    const x = 80 + ((i * 97) % 340);
    const y = 160 + ((i * 53) % 420);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,181,71,0.55)' : 'rgba(63,247,255,0.4)';
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 2.6 : 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCaustics(ctx) {
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 2;
  for (let band = 0; band < 5; band++) {
    ctx.strokeStyle = band % 2 ? COLOR.cyan : COLOR.teal;
    ctx.beginPath();
    for (let x = 24; x <= 496; x += 10) {
      const y = 64 + band * 36 + Math.sin(x * 0.05 + band) * 8;
      if (x === 24) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawKelp(ctx) {
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const x = i < 4 ? 40 + (i % 4) * 14 : 448 + (i % 4) * 12;
    const y0 = 180 + (i % 4) * 80;
    ctx.fillStyle = i % 2 ? 'rgba(16, 120, 90, 0.85)' : 'rgba(28, 160, 110, 0.7)';
    ctx.beginPath();
    ctx.moveTo(x, y0 + 70);
    ctx.quadraticCurveTo(x + 26, y0 + 24, x + 6, y0);
    ctx.quadraticCurveTo(x - 14, y0 + 30, x + 4, y0 + 70);
    ctx.fill();
  }
  ctx.restore();
}

function drawCoral(ctx) {
  const fans = [[108, 560, '#e25b7a'], [126, 600, '#ff8a4a'], [400, 548, '#d45cff'], [418, 598, '#ff6a7a']];
  ctx.save();
  for (let i = 0; i < fans.length; i++) {
    const x = fans[i][0];
    const y = fans[i][1];
    ctx.fillStyle = fans[i][2];
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 16, y - 26, x - 6, y - 42);
    ctx.quadraticCurveTo(x + 2, y - 16, x + 12, y - 44);
    ctx.quadraticCurveTo(x + 8, y - 14, x + 20, y - 28);
    ctx.quadraticCurveTo(x + 6, y - 8, x, y);
    ctx.fill();
  }
  ctx.restore();
}

function drawLanePlastics(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 28, 0.55)';
  ctx.fillRect(473, 180, 30, 620);
  ctx.strokeStyle = 'rgba(190, 220, 235, 0.35)';
  ctx.strokeRect(474, 182, 28, 616);
  ctx.fillStyle = 'rgba(255, 60, 80, 0.32)';
  ctx.strokeStyle = 'rgba(255, 140, 150, 0.85)';
  ctx.lineWidth = 2;
  quad(ctx, 32, 630, 70, 608, 82, 786, 34, 798);
  quad(ctx, 430, 608, 466, 626, 466, 798, 418, 786);
  ctx.fillStyle = 'rgba(40, 210, 190, 0.28)';
  ctx.strokeStyle = 'rgba(160, 255, 230, 0.8)';
  quad(ctx, 148, 604, 172, 592, 188, 676, 156, 688);
  quad(ctx, 334, 592, 358, 604, 366, 688, 338, 676);
  ctx.restore();
}

function quad(ctx, x1, y1, x2, y2, x3, y3, x4, y4) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawDrain(ctx) {
  const g = ctx.createRadialGradient(260, 786, 8, 260, 796, 90);
  g.addColorStop(0, '#4a1020');
  g.addColorStop(0.55, '#1a0610');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(260, 786, 86, 28, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.shadowColor = COLOR.danger;
  ctx.shadowBlur = 14;
  ctx.strokeStyle = COLOR.danger;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(260, 778, 64, 16, 0, Math.PI, 0);
  ctx.stroke();
  ctx.font = `900 13px ${FONT_BLACK}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.danger;
  ctx.fillText('DRAIN', 260, 792);
  ctx.restore();
}

function drawRails(ctx) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#121820';
  ctx.lineWidth = 10;
  traceOutline(ctx);
  ctx.stroke();
  ctx.strokeStyle = '#b7c9d6';
  ctx.lineWidth = 4;
  traceOutline(ctx);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 1.3;
  traceOutline(ctx);
  ctx.stroke();
  fillSling(ctx, SLING_L, '#19e3b1');
  fillSling(ctx, SLING_R, '#ff3fd8');
  for (let i = 0; i < SEGMENTS.length; i++) {
    const s = SEGMENTS[i];
    if (s.tag === 'wall' || s.tag === 'gate' || s.tag.startsWith('sling')) continue;
    wire(ctx, s.x1, s.y1, s.x2, s.y2);
  }
  ctx.restore();
}

function wire(ctx, x1, y1, x2, y2) {
  ctx.strokeStyle = '#1a2436';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.strokeStyle = '#d5e4ee';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function fillSling(ctx, pts, cap) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.lineTo(pts[1][0], pts[1][1]);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.closePath();
  const g = ctx.createLinearGradient(pts[0][0], pts[0][1], pts[1][0], pts[1][1]);
  g.addColorStop(0, cap);
  g.addColorStop(1, '#102838');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#f7ffff';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.stroke();
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.arc(pts[0][0], pts[0][1], 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fff';
  ctx.stroke();
  ctx.fillStyle = '#ffb547';
  ctx.beginPath();
  ctx.arc(pts[0][0] + 2, pts[0][1] - 2, 3, 0, Math.PI * 2);
  ctx.fill();
}

function traceOutline(ctx) {
  ctx.beginPath();
  ctx.arc(ARCH.cx, ARCH.cy, ARCH.r, ARCH.a0, ARCH.a1);
  ctx.lineTo(468, 146);
  ctx.lineTo(468, 824);
  ctx.moveTo(508, 132);
  ctx.lineTo(508, 824);
  ctx.moveTo(30, ARCH.cy);
  ctx.lineTo(30, 800);
}

function drawInsertWood(ctx) {
  ctx.save();
  for (let i = 0; i < INSERTS.length; i++) {
    const lamp = INSERTS[i];
    if (lamp.kind !== 'round' && lamp.kind !== 'lane') continue;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, lamp.r + 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(6, 12, 28, 0.45)';
    ctx.fill();
  }
  ctx.restore();
}

function drawApron(ctx) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 760, 0, 800);
  g.addColorStop(0, '#24384e');
  g.addColorStop(1, '#101820');
  ctx.fillStyle = g;
  ctx.fillRect(0, 768, 168, 32);
  ctx.fillRect(352, 768, 168, 32);
  ctx.fillStyle = '#f7fdff';
  ctx.font = `900 12px ${FONT_BLACK}`;
  ctx.textAlign = 'center';
  ctx.fillText('LANTERNFISH TRENCH', 260, 758);
  ctx.font = `700 8px ${FONT}`;
  ctx.fillStyle = 'rgba(230, 248, 252, 0.95)';
  ctx.textAlign = 'left';
  wrapRule(ctx, 'LOCK 3 BALLS AT THE WRECK = LEVIATHAN MULTIBALL', 8, 774, 156);
  ctx.textAlign = 'right';
  wrapRule(ctx, 'DIVE TO 11,000 m = HADAL DESCENT', 512, 774, 156);
  ctx.restore();
}

function wrapRule(ctx, text, x, y, width) {
  const words = text.split(' ');
  let line = '';
  let row = 0;
  for (let i = 0; i < words.length; i++) {
    const next = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(next).width > width && line) {
      ctx.fillText(line, x, y + row * 9);
      line = words[i];
      row += 1;
    } else line = next;
  }
  ctx.fillText(line, x, y + row * 9);
}
