/** Amber score window. Digits are large enough to read when the cabinet is shrunk. */
import { rgba } from './lamps.js';
import { formatScore } from '../rules/scoring.js';
import { FONT_BLACK } from '../config.js';

export function drawDmd(ctx, x, y, w, h, game) {
  ctx.save();
  roundBezel(ctx, x, y, w, h);
  ctx.fillStyle = '#1a1006';
  ctx.fill();
  ctx.strokeStyle = rgba('#ffb547', 0.75);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 181, 71, 0.06)';
  for (let row = y + 8; row < y + h; row += 4) ctx.fillRect(x + 6, row, w - 12, 1);

  let scoreText = formatScore(game.displayScore);
  let caption = game.mode === 'attract' ? 'HIGH SCORE' : `BALL ${Math.min(3, game.ball)} / 3`;
  if (game.mode === 'attract' && game.highScores.length) {
    const row = game.highScores[Math.floor(game.time / 3) % game.highScores.length];
    scoreText = formatScore(row.score);
    caption = row.name;
  }
  if (game.mode === 'initials' || game.mode === 'over') caption = 'GAME OVER';
  else if (game.mode !== 'attract') caption = `${caption}   ${game.zoneLabel().toUpperCase()}`;

  ctx.save();
  ctx.shadowColor = '#ffb547';
  ctx.shadowBlur = 12;
  ctx.fillStyle = '#ffd27a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 54;
  ctx.font = `900 ${size}px ${FONT_BLACK}`;
  while (size > 28 && ctx.measureText(scoreText).width > w - 24) {
    size -= 2;
    ctx.font = `900 ${size}px ${FONT_BLACK}`;
  }
  ctx.fillText(scoreText, x + w / 2, y + h * 0.46);
  ctx.restore();
  ctx.font = `700 13px ${FONT_BLACK}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb547';
  ctx.fillText(caption, x + w / 2, y + h - 16);
  ctx.restore();
}

function roundBezel(ctx, x, y, w, h) {
  const r = 10;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
