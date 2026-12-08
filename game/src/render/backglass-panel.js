/** Left backglass: logo, lanternfish, DMD, ball status, and the depth gauge. */
import { COLOR, FONT, FONT_BLACK, ZONES } from '../config.js';
import { roundRect } from '../core/vector.js';
import { formatScore } from '../rules/scoring.js';
import { drawDmd } from './dmd-display.js';
import { glow, rgba } from './lamps.js';
import { drawLanternfish, drawLeviathan } from './playfield-art.js';

export function drawBackglass(ctx, game) {
  glass(ctx, 12, 12, 356, 776);
  ctx.save();
  ctx.beginPath();
  ctx.rect(20, 20, 340, 760);
  ctx.clip();

  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.cyan;
  ctx.font = `900 28px ${FONT_BLACK}`;
  ctx.shadowColor = COLOR.cyan;
  ctx.shadowBlur = 16;
  ctx.fillText('LANTERNFISH', 190, 52);
  ctx.font = `900 34px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.amber;
  ctx.shadowColor = COLOR.amber;
  ctx.fillText('TRENCH', 190, 88);
  ctx.shadowBlur = 0;

  ctx.save();
  ctx.translate(190, 156);
  drawLeviathan(ctx, 0, 10, 0.55, 0.45);
  drawLanternfish(ctx, 6, 8, 1.02, 1, 1);
  glow(ctx, 90, -40, 42, COLOR.amber, 0.7);
  ctx.restore();

  const badge = game.multiball || game.hadal;
  if (badge) {
    const line = game.multiball ? 'LEVIATHAN MULTIBALL' : 'HADAL DESCENT';
    plaque(ctx, 28, 248, 324, 52, line, `JACKPOT  ${formatScore(game.jackpot)}`);
  }

  const dmdY = badge ? 308 : 236;
  drawDmd(ctx, 28, dmdY, 324, 128, game);

  const infoY = dmdY + 140;
  stat(ctx, 36, infoY, 'PLAYER', String(game.player || 1));
  stat(ctx, 150, infoY, 'BALL', `${Math.min(3, game.ball)} / 3`);
  stat(ctx, 258, infoY, 'BONUS', `x${game.bonusMult}`);

  drawDepth(ctx, 36, infoY + 42, 304, 776 - (infoY + 58), game);
  ctx.restore();
}

function stat(ctx, x, y, k, v) {
  ctx.textAlign = 'left';
  ctx.font = `700 11px ${FONT}`;
  ctx.fillStyle = 'rgba(180, 230, 240, 0.7)';
  ctx.fillText(k, x, y);
  ctx.font = `900 26px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.white;
  ctx.fillText(v, x, y + 28);
}

function plaque(ctx, x, y, w, h, a, b) {
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(255, 63, 216, 0.16)';
  ctx.fill();
  ctx.strokeStyle = COLOR.magenta;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `900 16px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.white;
  ctx.fillText(a, x + w / 2, y + (b ? 24 : 36));
  if (b) {
    ctx.font = `900 18px ${FONT_BLACK}`;
    ctx.fillStyle = COLOR.amber;
    ctx.fillText(b, x + w / 2, y + 46);
  }
}

function drawDepth(ctx, x, y, w, h, game) {
  ctx.textAlign = 'left';
  ctx.font = `700 12px ${FONT}`;
  ctx.fillStyle = COLOR.cyan;
  ctx.fillText('DEPTH', x, y);
  ctx.textAlign = 'right';
  ctx.font = `900 22px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.white;
  ctx.fillText(`${formatScore(Math.round(game.depthM))} m`, x + w, y);

  const top = y + 14;
  const barX = x + w - 28;
  const barH = Math.max(80, h - 8);
  roundRect(ctx, barX, top, 16, barH, 8);
  ctx.fillStyle = 'rgba(4, 10, 24, 0.85)';
  ctx.fill();
  const zone = game.zoneIndex();
  const t = Math.max(0, Math.min(1, game.depthM / 11000));
  const fillH = Math.max(6, barH * t);
  const g = ctx.createLinearGradient(0, top + barH, 0, top);
  g.addColorStop(0, COLOR.amber);
  g.addColorStop(0.45, COLOR.teal);
  g.addColorStop(1, COLOR.magenta);
  roundRect(ctx, barX + 3, top + barH - fillH, 10, fillH, 5);
  ctx.fillStyle = g;
  ctx.fill();
  const bellY = top + barH - fillH;
  ctx.beginPath();
  ctx.arc(barX + 8, bellY, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#f7fdff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = ZONES[zone].tint;
  ctx.stroke();

  ctx.textAlign = 'right';
  for (let i = 0; i < ZONES.length; i++) {
    const zy = top + barH - (ZONES[i].depth / 11000) * barH;
    ctx.font = `700 ${i === zone ? 14 : 12}px ${FONT}`;
    ctx.fillStyle = i === zone ? ZONES[i].tint : 'rgba(170, 210, 230, 0.55)';
    ctx.fillText(ZONES[i].name.toUpperCase(), barX - 10, zy + 4);
    ctx.fillStyle = i <= zone ? ZONES[i].tint : 'rgba(120,160,180,0.4)';
    ctx.fillRect(barX - 4, zy, 4, 2);
  }
}

function glass(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 18);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#12244c');
  g.addColorStop(0.4, '#0a1736');
  g.addColorStop(1, '#070d20');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = rgba(COLOR.cyan, 0.65);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 2);
  ctx.lineTo(x + w - 18, y + 2);
  ctx.stroke();
}
