/** Right cabinet: dive missions and the shot-to-reward table. */
import { COLOR, FONT, FONT_BLACK } from '../config.js';
import { roundRect } from '../core/vector.js';
import { formatScore } from '../rules/scoring.js';
import { rgba } from './lamps.js';

export function drawMissions(ctx, game) {
  glass(ctx, 920, 8, 354, 784);
  ctx.save();
  ctx.beginPath();
  ctx.rect(930, 16, 334, 768);
  ctx.clip();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `900 18px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.cyan;
  ctx.shadowColor = COLOR.cyan;
  ctx.shadowBlur = 8;
  ctx.fillText('MISSIONS', 938, 40);
  ctx.shadowBlur = 0;
  ctx.textAlign = 'right';
  ctx.font = `700 14px ${FONT}`;
  ctx.fillStyle = COLOR.amber;
  ctx.fillText(`${game.completedCount()} / 5`, 1256, 40);

  const rows = game.rows();
  for (let i = 0; i < rows.length; i++) drawRow(ctx, 938, 50 + i * 32, 310, rows[i]);

  const payTop = 50 + rows.length * 32 + 14;
  ctx.textAlign = 'left';
  ctx.font = `900 16px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.amber;
  ctx.shadowColor = COLOR.amber;
  ctx.shadowBlur = 8;
  ctx.fillText('HOW THE TRENCH PAYS', 938, payTop);
  ctx.shadowBlur = 0;
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = '#d7fff4';
  ctx.fillText('SHOT  →  REWARD', 938, payTop + 18);

  const pays = payRows(game);
  for (let i = 0; i < pays.length; i++) drawPay(ctx, 938, payTop + 28 + i * 62, 310, pays[i]);

  const hi = game.highScores[0] || { name: 'NEMO', score: 12480000 };
  ctx.textAlign = 'left';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = 'rgba(210, 236, 242, 0.9)';
  ctx.fillText('HI-SCORE', 938, 748);
  ctx.font = `900 15px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.amber;
  ctx.fillText(`${formatScore(hi.score)}  —  ${hi.name}`, 938, 768);
  ctx.restore();
}

function payRows(game) {
  const wizard = !!(game.hadal || game.depthM >= 11000);
  const divLit = game.bonusMult > 1 || (game.divGot && game.divGot.some(Boolean));
  return [
    { name: 'KELP RAMP', reward: '+DEPTH & COMBO x2-x5', lit: game.mode === 'play' || game.combo > 1 || game.kelpShots > 0 },
    { name: 'LEVIATHAN LOOP', reward: '+DEPTH, JACKPOT IN MULTIBALL', lit: !!(game.multiball || wizard || game.combo > 1) },
    { name: 'PEARL BANK', reward: 'LIGHT LOCK, JACKPOT +250K', lit: !game.multiball && (game.pearlClears < 2 || !!game.lockLit) },
    { name: 'WRECK SAUCER', reward: 'LOCK BALL (3 = LEVIATHAN MULTIBALL)', lit: !!(game.lockLit || game.multiball || game.totalLocks > 0) },
    { name: 'ANGLER TARGETS', reward: 'LIGHT KICKBACK', lit: !!(game.kickback || game.anglerHits > 0) },
    { name: 'D-I-V LANES', reward: 'BONUS x2-x6', lit: !!divLit },
    { name: '11,000 m', reward: 'HADAL DESCENT WIZARD MODE', lit: wizard },
  ];
}

function drawRow(ctx, x, y, w, row) {
  ctx.font = `700 14px ${FONT}`;
  ctx.fillStyle = row.done ? COLOR.teal : COLOR.white;
  ctx.textAlign = 'left';
  ctx.fillText(row.done ? `✓  ${row.name}` : row.name, x, y + 12);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(210, 236, 242, 0.9)';
  ctx.font = `700 13px ${FONT}`;
  ctx.fillText(row.done ? 'DONE' : `${row.have}/${row.goal}`, x + w, y + 12);
  roundRect(ctx, x, y + 18, w, 7, 3);
  ctx.fillStyle = 'rgba(5, 12, 28, 0.85)';
  ctx.fill();
  const frac = row.goal ? Math.max(0, Math.min(1, row.have / row.goal)) : 0;
  if (frac > 0) {
    roundRect(ctx, x, y + 18, Math.max(8, w * frac), 7, 3);
    ctx.fillStyle = row.done ? COLOR.teal : COLOR.cyan;
    ctx.fill();
  }
}

function drawPay(ctx, x, y, w, row) {
  roundRect(ctx, x, y, w, 56, 8);
  ctx.fillStyle = row.lit ? 'rgba(255, 181, 71, 0.14)' : 'rgba(4, 12, 26, 0.72)';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = row.lit ? 'rgba(255, 196, 90, 0.95)' : 'rgba(140, 190, 205, 0.4)';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 16, y + 28, 7, 0, Math.PI * 2);
  ctx.fillStyle = row.lit ? COLOR.amber : '#101a2c';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = row.lit ? '#fff' : rgba(COLOR.cyan, 0.55);
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = `900 15px ${FONT_BLACK}`;
  ctx.fillStyle = '#f7fdff';
  ctx.fillText(row.name, x + 30, y + 22);
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = row.lit ? '#ffd78a' : '#c6f3ea';
  ctx.fillText(row.reward, x + 30, y + 42);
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
