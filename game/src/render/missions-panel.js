/** Right cabinet: five dive missions, lit shots, jackpot, and the control card. */
import { COLOR, FONT, FONT_BLACK } from '../config.js';
import { roundRect } from '../core/vector.js';
import { formatScore } from '../rules/scoring.js';
import { rgba } from './lamps.js';

export function drawMissions(ctx, game) {
  glass(ctx, 912, 12, 356, 776);
  ctx.save();
  ctx.beginPath();
  ctx.rect(920, 20, 340, 760);
  ctx.clip();
  ctx.textAlign = 'left';
  ctx.font = `900 20px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.cyan;
  ctx.shadowColor = COLOR.cyan;
  ctx.shadowBlur = 10;
  ctx.fillText('MISSIONS', 932, 46);
  ctx.shadowBlur = 0;
  ctx.textAlign = 'right';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = COLOR.amber;
  ctx.fillText(`${game.completedCount()} / 5`, 1248, 44);

  const rows = game.rows();
  for (let i = 0; i < rows.length; i++) drawRow(ctx, 932, 64 + i * 58, 304, rows[i]);

  ctx.textAlign = 'left';
  ctx.font = `900 14px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.teal;
  ctx.fillText('LIT SHOTS', 932, 368);
  const shots = game.litShots();
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    const y = 390 + i * 22;
    ctx.beginPath();
    ctx.arc(940, y - 4, 5, 0, Math.PI * 2);
    ctx.fillStyle = s.lit ? COLOR.amber : 'rgba(20, 36, 64, 0.9)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = s.lit ? '#fff' : rgba(COLOR.cyan, 0.45);
    ctx.stroke();
    ctx.font = `700 13px ${FONT}`;
    ctx.fillStyle = s.lit ? COLOR.white : 'rgba(180, 210, 220, 0.62)';
    ctx.textAlign = 'left';
    ctx.fillText(s.name, 954, y);
    ctx.textAlign = 'right';
    ctx.fillText(s.value, 1236, y);
  }

  const comboOn = game.comboTime > 0 && game.combo > 1;
  chip(ctx, 932, 530, 146, 52, 'COMBO', comboOn ? `x${game.combo}` : '—', comboOn ? COLOR.magenta : COLOR.cyan);
  chip(ctx, 1090, 530, 146, 52, 'JACKPOT', formatScore(game.jackpot), COLOR.amber);

  const hi = game.highScores[0] || { name: 'NEMO', score: 12480000 };
  ctx.textAlign = 'left';
  ctx.font = `700 12px ${FONT}`;
  ctx.fillStyle = 'rgba(190, 220, 230, 0.75)';
  ctx.fillText('HI-SCORE', 932, 612);
  ctx.font = `900 16px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.amber;
  ctx.fillText(`${formatScore(hi.score)}  —  ${hi.name}`, 932, 634);

  ctx.font = `700 12px ${FONT}`;
  ctx.fillStyle = 'rgba(200, 230, 235, 0.8)';
  const lines = [
    'Z / LEFT SHIFT    left flipper',
    '/  / RIGHT SHIFT   right flipper',
    'SPACE / DOWN      plunge',
    'X  C  UP          nudge',
    'P pause   M mute   click to dive',
  ];
  for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], 932, 668 + i * 18);
  ctx.restore();
}

function drawRow(ctx, x, y, w, row) {
  ctx.font = `700 14px ${FONT}`;
  ctx.fillStyle = row.done ? COLOR.teal : COLOR.white;
  ctx.textAlign = 'left';
  ctx.fillText(row.done ? '✓  ' + row.name : row.name, x, y + 14);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(190,220,230,0.8)';
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText(row.done ? 'DONE' : `${row.have}/${row.goal}`, x + w, y + 14);
  roundRect(ctx, x, y + 22, w, 8, 4);
  ctx.fillStyle = 'rgba(5, 12, 28, 0.85)';
  ctx.fill();
  const frac = row.goal ? Math.max(0, Math.min(1, row.have / row.goal)) : 0;
  if (frac > 0) {
    roundRect(ctx, x, y + 22, Math.max(8, w * frac), 8, 4);
    ctx.fillStyle = row.done ? COLOR.teal : COLOR.cyan;
    ctx.fill();
  }
}

function chip(ctx, x, y, w, h, k, v, color) {
  roundRect(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(6, 14, 32, 0.72)';
  ctx.fill();
  ctx.strokeStyle = rgba(color, 0.8);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.font = `700 11px ${FONT}`;
  ctx.fillStyle = 'rgba(200,230,235,0.75)';
  ctx.fillText(k, x + w / 2, y + 18);
  ctx.font = `900 16px ${FONT_BLACK}`;
  ctx.fillStyle = color;
  ctx.fillText(v, x + w / 2, y + 38);
}

function glass(ctx, x, y, w, h) {
  roundRect(ctx, x, y, w, h, 18);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#12244c');
  g.addColorStop(1, '#070d20');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = rgba(COLOR.magenta, 0.55);
  ctx.stroke();
}
