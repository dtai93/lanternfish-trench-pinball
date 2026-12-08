/** Title, pause, bonus, and game-over cards. They leave the table readable around them. */
import { COLOR, FONT, FONT_BLACK } from '../config.js';
import { roundRect } from '../core/vector.js';
import { formatScore } from '../rules/scoring.js';
import { rgba } from './lamps.js';

export function drawBanner(ctx, game) {
  if (game.callout && game.callout.age < game.callout.life) return;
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

/** Big award over the upper playfield. A still frame holds the pop at full size. */
export function drawJackpot(ctx, game) {
  const call = game.callout;
  if (!call || call.age >= call.life) return;
  const left = 1 - call.age / call.life;
  const pop = Math.min(1, call.age / 0.12);
  const word = call.word || 'JACKPOT!';
  const value = formatScore(call.value || 0);
  ctx.save();
  ctx.translate(260, 58);
  ctx.scale(0.84 + 0.16 * pop, 0.84 + 0.16 * pop);
  ctx.globalAlpha = Math.max(0, Math.min(1, left * 1.35));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let size = 60;
  ctx.font = `900 ${size}px ${FONT_BLACK}`;
  while (size > 40 && ctx.measureText(word).width > 470) {
    size -= 4;
    ctx.font = `900 ${size}px ${FONT_BLACK}`;
  }
  const wordW = ctx.measureText(word).width;
  ctx.font = `900 32px ${FONT_BLACK}`;
  const valueW = ctx.measureText(value).width;
  const plateW = Math.max(wordW, valueW) + 48;
  const plateH = size + 46;
  roundRect(ctx, -plateW / 2, -plateH / 2, plateW, plateH, 14);
  ctx.fillStyle = 'rgba(8, 6, 4, 0.82)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLOR.amber;
  ctx.stroke();
  ctx.font = `900 ${size}px ${FONT_BLACK}`;
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#3a1c04';
  ctx.shadowColor = '#ffb547';
  ctx.shadowBlur = 22;
  ctx.strokeText(word, 0, -8);
  ctx.fillStyle = '#ffe08a';
  ctx.fillText(word, 0, -8);
  ctx.shadowBlur = 10;
  ctx.font = `900 32px ${FONT_BLACK}`;
  ctx.lineWidth = 5;
  ctx.strokeText(value, 0, size * 0.42);
  ctx.fillStyle = '#fff6df';
  ctx.fillText(value, 0, size * 0.42);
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
  const x = 470;
  const y = 468;
  const w = 360;
  const h = 268;
  plate(ctx, x, y, w, h, 0.82);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.cyan;
  ctx.shadowColor = COLOR.cyan;
  ctx.shadowBlur = 16;
  ctx.font = `900 22px ${FONT_BLACK}`;
  ctx.fillText('LANTERNFISH', x + w / 2, y + 32);
  ctx.fillStyle = COLOR.amber;
  ctx.shadowColor = COLOR.amber;
  ctx.font = `900 42px ${FONT_BLACK}`;
  ctx.fillText('TRENCH', x + w / 2, y + 72);
  ctx.shadowBlur = 0;
  ctx.font = `700 14px ${FONT}`;
  ctx.fillStyle = COLOR.white;
  ctx.fillText('CLICK OR PRESS ENTER TO DIVE', x + w / 2, y + 96);
  ctx.font = `900 13px ${FONT_BLACK}`;
  ctx.fillStyle = COLOR.teal;
  ctx.fillText('HIGH SCORES', x + w / 2, y + 122);
  ctx.font = `700 15px ${FONT}`;
  const list = game.highScores.slice(0, 4);
  for (let i = 0; i < list.length; i++) {
    const row = list[i];
    ctx.fillStyle = i === 0 ? COLOR.amber : 'rgba(230,245,250,0.92)';
    ctx.fillText(`${i + 1}   ${row.name}    ${formatScore(row.score)}`, x + w / 2, y + 146 + i * 18);
  }
  ctx.font = `700 13px ${FONT}`;
  ctx.fillStyle = 'rgba(210, 240, 245, 0.92)';
  ctx.fillText('Z / LEFT  left flipper     / / RIGHT  right', x + w / 2, y + 228);
  ctx.fillText('SPACE plunge    P pause    V camera', x + w / 2, y + 248);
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
  const x = 470;
  const y = 28;
  const w = 360;
  const cx = x + w / 2;
  plate(ctx, x, y, w, 392, 0.86);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = COLOR.danger;
  ctx.shadowColor = COLOR.danger;
  ctx.shadowBlur = 12;
  ctx.font = `900 40px ${FONT_BLACK}`;
  ctx.fillText('GAME OVER', cx, y + 46);
  ctx.shadowBlur = 0;
  ctx.fillStyle = COLOR.amber;
  ctx.font = `900 28px ${FONT_BLACK}`;
  ctx.fillText(formatScore(game.score), cx, y + 86);
  const bonus = game.endBonus;
  if (bonus) drawBonusLines(ctx, cx, y + 116, bonus, 22);
  if (game.mode === 'initials') {
    ctx.font = `900 14px ${FONT_BLACK}`;
    ctx.fillStyle = COLOR.teal;
    ctx.fillText('NEW HIGH SCORE', cx, y + 268);
    const blink = game.scripted || Math.sin(game.time * 6) > 0;
    for (let i = 0; i < 3; i++) {
      const lx = cx + (i - 1) * 56;
      roundRect(ctx, lx - 20, y + 280, 40, 46, 6);
      ctx.fillStyle = 'rgba(4, 12, 28, 0.9)';
      ctx.fill();
      ctx.strokeStyle = i === game.letterAt ? COLOR.cyan : 'rgba(160,200,210,0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = `900 26px ${FONT_BLACK}`;
      ctx.fillStyle = COLOR.white;
      ctx.fillText(game.letters[i] || 'A', lx, y + 312);
      if (i === game.letterAt && blink) {
        ctx.fillStyle = COLOR.cyan;
        ctx.fillRect(lx - 8, y + 318, 16, 3);
      }
    }
    ctx.font = `700 12px ${FONT}`;
    ctx.fillStyle = 'rgba(200,230,235,0.85)';
    ctx.fillText('FLIPPERS CHANGE LETTER    ENTER CONFIRMS', cx, y + 368);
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

function drawBonusLines(ctx, cx, y, bonus, step = 36) {
  const rows = [
    ['DEPTH BONUS', bonus.depth],
    ['MISSIONS', bonus.missions],
    ['TARGETS', bonus.targets],
    [`x${bonus.mult} MULTIPLIER`, bonus.total],
  ];
  const half = step > 28 ? 180 : 150;
  for (let i = 0; i < rows.length; i++) {
    ctx.font = `700 ${step > 28 ? 18 : 14}px ${FONT}`;
    ctx.fillStyle = i === 3 ? COLOR.amber : COLOR.white;
    ctx.textAlign = 'left';
    ctx.fillText(rows[i][0], cx - half, y + i * step);
    ctx.textAlign = 'right';
    ctx.font = `900 ${step > 28 ? 18 : 14}px ${FONT_BLACK}`;
    const n = i === 3 ? bonus.total : rows[i][1];
    ctx.fillText(formatScore(n), cx + half, y + i * step);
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
