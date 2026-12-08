/** Left backglass: hero painting, dot-matrix score, mode chips, and the depth gauge. */
import { COLOR, FONT, FONT_BLACK, ZONES } from '../config.js';
import { roundRect } from '../core/vector.js';
import { formatScore } from '../rules/scoring.js';
import { drawDmd, modeChips, toBeatLine } from './dmd-display.js';
import { drawHero } from './hero-art.js';
import { rgba } from './lamps.js';

export function drawBackglass(ctx, game) {
  glass(ctx, 6, 8, 380, 784);
  ctx.save();
  ctx.beginPath();
  ctx.rect(14, 16, 364, 768);
  ctx.clip();

  drawHero(ctx, 14, 16, 364, 272, game.time || 0);
  drawDmd(ctx, 14, 296, 364, 108, game);

  ctx.textAlign = 'center';
  ctx.font = `900 16px ${FONT_BLACK}`;
  ctx.fillStyle = '#ffb547';
  ctx.shadowColor = '#ffb547';
  ctx.shadowBlur = 8;
  ctx.fillText(toBeatLine(game), 196, 424);
  ctx.shadowBlur = 0;

  const chips = modeChips(game);
  for (let i = 0; i < chips.length; i++) drawChip(ctx, 14, 434 + i * 36, 364, 32, chips[i]);

  const infoY = 434 + chips.length * 36 + 8;
  stat(ctx, 22, infoY, 'PLAYER', String(game.player || 1));
  stat(ctx, 140, infoY, 'BALL', `${Math.min(3, game.ball)} / 3`);
  stat(ctx, 258, infoY, 'BONUS', `x${game.bonusMult}`);

  drawDepth(ctx, 22, infoY + 48, 340, 776 - (infoY + 62), game);
  ctx.restore();
}

function drawChip(ctx, x, y, w, h, chip) {
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = chip.hot ? 'rgba(255, 63, 216, 0.18)' : 'rgba(6, 16, 36, 0.72)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = chip.hot ? COLOR.magenta : rgba(COLOR.cyan, 0.7);
  ctx.stroke();
  let size = 15;
  ctx.font = `900 ${size}px ${FONT_BLACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  while (size > 13 && ctx.measureText(chip.text).width > w - 16) {
    size -= 1;
    ctx.font = `900 ${size}px ${FONT_BLACK}`;
  }
  ctx.fillStyle = chip.hot ? '#fff4fb' : COLOR.white;
  ctx.fillText(chip.text, x + w / 2, y + h / 2 + 1);
}

function stat(ctx, x, y, k, v) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = 'rgba(180, 230, 240, 0.8)';
  ctx.fillText(k, x, y);
  ctx.font = `900 22px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.white;
  ctx.fillText(v, x, y + 24);
}

function drawDepth(ctx, x, y, w, h, game) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = COLOR.cyan;
  const cap = 'DEPTH';
  ctx.fillText(cap, x, y);
  const capW = ctx.measureText(cap).width;
  ctx.font = `900 20px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.white;
  ctx.fillText(`${formatScore(Math.round(game.depthM))} m`, x + capW + 8, y);

  const top = y + 18;
  const barX = x + w - 22;
  const barH = Math.max(96, h - 10);
  roundRect(ctx, barX, top, 16, barH, 8);
  ctx.fillStyle = 'rgba(4, 10, 24, 0.85)';
  ctx.fill();
  const zone = game.zoneIndex();
  const t = Math.max(0, Math.min(1, game.depthM / 11000));
  const fillH = Math.max(8, barH * t);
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
  ctx.textBaseline = 'middle';
  const last = ZONES.length - 1;
  for (let i = 0; i < ZONES.length; i++) {
    const zy = top + barH - (i / last) * barH;
    ctx.font = `700 ${i === zone ? 14 : 12}px ${FONT}`;
    ctx.fillStyle = i === zone ? ZONES[i].tint : 'rgba(186, 220, 236, 0.78)';
    ctx.fillText(ZONES[i].name.toUpperCase(), barX - 12, zy);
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
}
