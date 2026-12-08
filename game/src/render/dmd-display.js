/** Dot-matrix score, the way a real backbox DMD paints digits. */
import { rgba } from './lamps.js';
import { formatScore } from '../rules/scoring.js';

const GLYPH = {
  '0': '01110100011001110101110011000101110',
  '1': '00100011000010000100001000010001110',
  '2': '01110100010000100110001000100011111',
  '3': '11111000010111000001000011000101110',
  '4': '00010001100101010001111110000100001',
  '5': '11111100001111000001000011000101110',
  '6': '01110100001111010001100011000101110',
  '7': '11111000010001000100010000100001000',
  '8': '01110100011000101110100011000101110',
  '9': '01110100011000101111000010000101110',
  ',': '00000000000000000000001100010000000',
  ' ': '00000000000000000000000000000000000',
};

/** Draw `text` as dots. Returns the width used. */
export function drawDots(ctx, text, x, y, step, color) {
  let cx = x;
  for (let i = 0; i < text.length; i++) {
    const g = GLYPH[text[i]] || GLYPH[' '];
    const wide = text[i] === ',' ? 3 : 5;
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < wide; col++) {
        if (g[row * 5 + col] !== '1') continue;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(cx + col * step + step * 0.5, y + row * step + step * 0.35, step * 0.34, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    cx += (wide + 1) * step;
  }
  return cx - x;
}

export function drawDmd(ctx, x, y, w, h, game) {
  ctx.save();
  roundBezel(ctx, x, y, w, h);
  ctx.fillStyle = '#140c04';
  ctx.fill();
  ctx.strokeStyle = rgba('#ffb547', 0.7);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 181, 71, 0.05)';
  for (let row = y + 6; row < y + h; row += 4) ctx.fillRect(x + 4, row, w - 8, 1);

  let scoreText = formatScore(game.displayScore);
  let caption = game.mode === 'attract' ? 'HIGH SCORE' : `BALL ${Math.min(3, game.ball)} / 3`;
  if (game.mode === 'attract' && game.highScores.length) {
    const row = game.highScores[Math.floor(game.time / 3) % game.highScores.length];
    scoreText = formatScore(row.score);
    caption = row.name;
  }
  if (game.mode === 'initials' || game.mode === 'over') caption = 'GAME OVER';
  const step = scoreText.length > 9 ? 3.1 : 3.5;
  ctx.save();
  ctx.shadowColor = '#ffb547';
  ctx.shadowBlur = 8;
  const width = measureDots(scoreText, step);
  drawDots(ctx, scoreText, x + (w - width) / 2, y + 16, step, '#ffd27a');
  ctx.restore();
  ctx.font = '700 13px "Trebuchet MS","Segoe UI",Arial,sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffb547';
  const mode = game.multiball ? 'LEVIATHAN MULTIBALL' : game.hadal ? 'HADAL DESCENT' : game.messageT > 0 ? game.message : game.zoneLabel().toUpperCase();
  ctx.fillText(mode, x + w / 2, y + h - 22);
  ctx.fillStyle = 'rgba(255,210,140,0.75)';
  ctx.font = '700 11px "Trebuchet MS","Segoe UI",Arial,sans-serif';
  ctx.fillText(caption, x + w / 2, y + h - 38);
  ctx.restore();
}

function measureDots(text, step) {
  let w = 0;
  for (let i = 0; i < text.length; i++) w += ((text[i] === ',' ? 3 : 5) + 1) * step;
  return w;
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
