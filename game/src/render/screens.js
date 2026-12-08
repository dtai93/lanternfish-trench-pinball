/** Title, pause, bonus, and game-over cards. They leave the table readable around them. */
import { COLOR, FONT, FONT_BLACK } from '../config.js';
import { roundRect } from '../core/vector.js';
import { formatScore } from '../rules/scoring.js';
import { rgba } from './lamps.js';

export function drawBanner(ctx, game) {
  if (!game.banner || (game.bannerT <= 0 && !game.multiball && !game.hadal)) return;
  const parts = String(game.banner).split(' — ');
  const y = 86;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `900 20px ${FONT_BLACK}`;
  const wide = Math.max(ctx.measureText(parts[0]).width, parts[1] ? ctx.measureText(parts[1]).width : 0);
  roundRect(ctx, 260 - wide / 2 - 18, y - 28, wide + 36, parts[1] ? 62 : 40, 10);
  ctx.fillStyle = 'rgba(6, 8, 22, 0.78)';
  ctx.fill();
  ctx.strokeStyle = game.hadal ? COLOR.magenta : COLOR.amber;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = COLOR.white;
  ctx.shadowColor = COLOR.magenta;
  ctx.shadowBlur = 12;
  ctx.fillText(parts[0], 260, y);
  if (parts[1]) {
    ctx.shadowColor = COLOR.amber;
    ctx.fillStyle = COLOR.amber;
    ctx.font = `900 18px ${FONT_BLACK}`;
    ctx.fillText(parts[1], 260, y + 24);
  }
  ctx.restore();
}

export function drawOverlays(ctx, game) {
  if (game.mode === 'attract') drawTitle(ctx, game);
  if (game.paused) drawPause(ctx);
  if (game.mode === 'bonus' && game.bonus) drawBonus(ctx, game, game.bonus, false);
  if (game.mode === 'initials' || game.mode === 'over') drawGameOver(ctx, game);
  if (game.tiltWarn > 0 && !game.tilted) danger(ctx, 'DANGER');
  if (game.tilted) danger(ctx, 'TILT');
  if (game.flash > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(63, 247, 255, ${Math.min(0.28, game.flash * 0.35)})`;
    ctx.fillRect(0, 0, 1280, 800);
    ctx.restore();
  }
}

function drawTitle(ctx, game) {
  const x = 500;
  const y = 318;
  const w = 400;
  const h = 360;
  plate(ctx, x, y, w, h, 0.8);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.cyan;
  ctx.shadowColor = COLOR.cyan;
  ctx.shadowBlur = 16;
  ctx.font = `900 28px ${FONT_BLACK}`;
  ctx.fillText('LANTERNFISH', x + w / 2, y + 42);
  ctx.fillStyle = COLOR.amber;
  ctx.shadowColor = COLOR.amber;
  ctx.font = `900 52px ${FONT_BLACK}`;
  ctx.fillText('TRENCH', x + w / 2, y + 96);
  ctx.shadowBlur = 0;
  ctx.font = `700 15px ${FONT}`;
  ctx.fillStyle = COLOR.white;
  ctx.fillText('CLICK OR PRESS ENTER TO DIVE', x + w / 2, y + 128);
  ctx.font = `900 14px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.teal;
  ctx.fillText('HIGH SCORES', x + w / 2, y + 162);
  ctx.font = `700 16px ${FONT}`;
  const list = game.highScores.slice(0, 5);
  for (let i = 0; i < list.length; i++) {
    const row = list[i];
    ctx.fillStyle = i === 0 ? COLOR.amber : 'rgba(230,245,250,0.9)';
    ctx.fillText(`${i + 1}   ${row.name}    ${formatScore(row.score)}`, x + w / 2, y + 190 + i * 22);
  }
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = 'rgba(190, 230, 240, 0.85)';
  ctx.fillText('Z /  left flipper     /  right flipper', x + w / 2, y + 312);
  ctx.fillText('Hold SPACE to plunge     P pause', x + w / 2, y + 332);
  ctx.restore();
}

function drawPause(ctx) {
  plate(ctx, 470, 250, 340, 220, 0.86);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.amber;
  ctx.font = `900 42px ${FONT_BLACK}`;
  ctx.fillText('PAUSED', 640, 310);
  ctx.font = `700 16px ${FONT}`;
  ctx.fillStyle = COLOR.white;
  const lines = ['Flippers cradle the ball — hold to catch', 'Ramps and loops dive deeper', 'Lock 3 balls, then Leviathan Multiball', 'P to resume'];
  for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], 640, 348 + i * 24);
  ctx.restore();
}

function drawGameOver(ctx, game) {
  plate(ctx, 468, 28, 424, 548, 0.84);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.danger;
  ctx.shadowColor = COLOR.danger;
  ctx.shadowBlur = 16;
  ctx.font = `900 54px ${FONT_BLACK}`;
  ctx.fillText('GAME OVER', 680, 92);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLOR.amber;
  ctx.font = `900 32px ${FONT_BLACK}`;
  ctx.fillText(formatScore(game.score), 680, 136);
  const bonus = game.endBonus;
  if (bonus) drawBonusLines(ctx, 680, 176, bonus);
  if (game.mode === 'initials') {
    ctx.font = `900 18px ${FONT_BLACK}`;
    ctx.fillStyle = COLOR.teal;
    ctx.fillText('NEW HIGH SCORE', 680, 400);
    const blink = game.scripted || Math.sin(game.time * 6) > 0;
    for (let i = 0; i < 3; i++) {
      const cx = 680 + (i - 1) * 64;
      roundRect(ctx, cx - 24, 420, 48, 56, 8);
      ctx.fillStyle = 'rgba(4, 12, 28, 0.9)';
      ctx.fill();
      ctx.strokeStyle = i === game.letterAt ? COLOR.cyan : 'rgba(160,200,210,0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `900 32px ${FONT_BLACK}`;
      ctx.fillStyle = COLOR.white;
      ctx.fillText(game.letters[i] || 'A', cx, 458);
      if (i === game.letterAt && blink) {
        ctx.fillStyle = COLOR.cyan;
        ctx.fillRect(cx - 10, 468, 20, 4);
      }
    }
    ctx.font = `700 13px ${FONT}`;
    ctx.fillStyle = 'rgba(200,230,235,0.8)';
    ctx.fillText('FLIPPERS CHANGE LETTER    ENTER CONFIRMS', 680, 508);
  }
  ctx.restore();
}

function drawBonus(ctx, game, bonus, final) {
  plate(ctx, 468, 180, 424, 360, 0.86);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.amber;
  ctx.font = `900 36px ${FONT_BLACK}`;
  ctx.fillText(final ? 'GAME OVER' : 'END OF BALL BONUS', 680, 230);
  drawBonusLines(ctx, 680, 270, { ...bonus, shown: bonus.shown });
  ctx.restore();
}

function drawBonusLines(ctx, cx, y, bonus) {
  const rows = [
    ['DEPTH BONUS', bonus.depth],
    ['MISSIONS', bonus.missions],
    ['TARGETS', bonus.targets],
    [`x${bonus.mult} MULTIPLIER`, bonus.total],
  ];
  for (let i = 0; i < rows.length; i++) {
    ctx.font = `700 18px ${FONT}`;
    ctx.fillStyle = i === 3 ? COLOR.amber : COLOR.white;
    ctx.textAlign = 'left';
    ctx.fillText(rows[i][0], cx - 180, y + i * 36);
    ctx.textAlign = 'right';
    ctx.font = `900 18px ${FONT_BLACK}`;
    const n = i === 3 ? bonus.total : rows[i][1];
    ctx.fillText(formatScore(n), cx + 180, y + i * 36);
  }
}

function danger(ctx, word) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = `900 64px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.danger;
  ctx.shadowColor = COLOR.danger;
  ctx.shadowBlur = 24;
  ctx.fillText(word, 640, 430);
  ctx.restore();
}

function plate(ctx, x, y, w, h, a) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 16);
  ctx.fillStyle = `rgba(5, 12, 28, ${a})`;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = rgba(COLOR.cyan, 0.85);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}
