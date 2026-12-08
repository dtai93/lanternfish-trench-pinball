/** Amber dot-matrix score. Digits are tall enough to read when the cabinet is shrunk. */
import { rgba } from './lamps.js';
import { formatScore } from '../rules/scoring.js';

const MATRIX = {
  0: ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  1: ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  3: ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  4: ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  5: ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  6: ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  8: ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  9: ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ',': ['00', '00', '00', '00', '01', '01', '10'],
};

const SHORT = {
  jellies: 'JELLIES',
  pearls: 'PEARL DIVER',
  kelp: 'KELP RUNNER',
  loops: 'LOOPS',
  wreck: 'WRECK',
};

export function drawDmd(ctx, x, y, w, h, game) {
  ctx.save();
  roundBezel(ctx, x, y, w, h);
  ctx.fillStyle = '#140c04';
  ctx.fill();
  ctx.strokeStyle = rgba('#ffb547', 0.9);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 160, 50, 0.05)';
  for (let row = y + 6; row < y + h - 4; row += 4) ctx.fillRect(x + 8, row, w - 16, 1);
  drawMatrix(ctx, x, y, w, h, scoreText(game));
  ctx.restore();
}

export function toBeatLine(game) {
  const hi = leadingScore(game);
  const score = game.mode === 'attract' ? hi : Math.floor(game.displayScore || game.score || 0);
  if (game.mode !== 'attract' && score > hi) return `NEW RECORD  ${formatScore(score)}`;
  return `TO BEAT  ${formatScore(hi)}`;
}

export function modeChips(game) {
  if (game.mode === 'attract') {
    return [
      { text: 'ENTER TO DIVE', hot: true },
      { text: `${game.zoneLabel().toUpperCase()} ZONE`, hot: false },
    ];
  }
  if (game.mode === 'initials' || game.mode === 'over' || game.mode === 'bonus') {
    const second = game.depthM >= 11000 ? 'HADAL DESCENT — WIZARD' : `${formatScore(Math.round(game.depthM))} m`;
    return [{ text: 'GAME OVER', hot: true }, { text: second, hot: game.depthM >= 11000 }];
  }
  const chips = [];
  const save = Math.max(0, Math.ceil(game.ballSave || 0));
  if (game.multiball) {
    chips.push({
      text: save > 0 ? `LEVIATHAN MULTIBALL — BALL SAVE ${save}s` : 'LEVIATHAN MULTIBALL',
      hot: true,
    });
  } else if (game.hadal || game.depthM >= 11000) {
    chips.push({ text: 'HADAL DESCENT — WIZARD MODE', hot: true });
  } else if (game.mode === 'plunge') {
    chips.push({ text: 'PLUNGE TO DIVE', hot: true });
  } else {
    const zone = `${game.zoneLabel().toUpperCase()} ZONE`;
    chips.push({ text: save > 0 ? `${zone} — BALL SAVE ${save}s` : zone, hot: save > 0 });
  }
  const rows = game.rows();
  let active = null;
  for (let i = 0; i < rows.length; i++) if (!rows[i].done) { active = rows[i]; break; }
  if (active) chips.push({ text: `${SHORT[active.id] || active.name.toUpperCase()} ${active.have}/${active.goal}`, hot: false });
  else if (game.combo > 1) chips.push({ text: `COMBO x${game.combo}`, hot: true });
  return chips.slice(0, 2);
}

function scoreText(game) {
  if (game.mode === 'attract' && game.highScores && game.highScores.length) {
    const row = game.highScores[Math.floor(game.time / 3) % game.highScores.length];
    return formatScore(row.score);
  }
  return formatScore(game.displayScore);
}

function leadingScore(game) {
  if (game.highScores && game.highScores[0]) return game.highScores[0].score;
  return 12480000;
}

function drawMatrix(ctx, x, y, w, h, text) {
  const target = 86;
  let rowPitch = target / 7;
  let colPitch = rowPitch * 0.58;
  let width = matrixWidth(text, colPitch);
  const maxW = w - 20;
  if (width > maxW) {
    colPitch *= maxW / width;
    if (colPitch < rowPitch * 0.46) rowPitch = colPitch / 0.46;
    width = matrixWidth(text, colPitch);
  }
  const blockH = rowPitch * 7;
  let cursor = x + (w - width) / 2;
  const top = y + (h - blockH) / 2;
  ctx.save();
  ctx.shadowColor = '#ff8a1e';
  ctx.shadowBlur = 14;
  for (let pass = 0; pass < 2; pass++) {
    let pen = cursor;
    if (pass === 1) {
      ctx.shadowBlur = 0;
    }
    for (let i = 0; i < text.length; i++) {
      const glyph = MATRIX[text[i]] || MATRIX[0];
      const dw = colPitch * 0.78;
      const dh = rowPitch * 0.76;
      for (let r = 0; r < glyph.length; r++) {
        for (let c = 0; c < glyph[r].length; c++) {
          if (glyph[r][c] !== '1') continue;
          const dx = pen + c * colPitch;
          const dy = top + r * rowPitch;
          ctx.fillStyle = pass === 0 ? '#ffb043' : '#ffe6b0';
          roundDot(ctx, dx, dy, dw, dh);
          ctx.fill();
        }
      }
      pen += glyph[0].length * colPitch + colPitch * 0.85;
    }
  }
  ctx.restore();
}

function matrixWidth(text, colPitch) {
  let width = 0;
  for (let i = 0; i < text.length; i++) {
    const glyph = MATRIX[text[i]] || MATRIX[0];
    width += glyph[0].length * colPitch;
    if (i < text.length - 1) width += colPitch * 0.85;
  }
  return width;
}

function roundDot(ctx, x, y, w, h) {
  const r = Math.min(2.5, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function roundBezel(ctx, x, y, w, h) {
  const r = 12;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

