// HUD and frame: big remaining counter, timer pressure bar, score/streak,
// progress pips, the 18-level ladder with all six worlds, and overlays.
import { SCENE_THEMES, LEVEL_LADDER } from './scene-data.js';

export const VIEW_W = 1280, VIEW_H = 800;
export const PANEL_Y = 118, PANEL_A_X = 24, PANEL_B_X = 656;
const FONT = 'system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

function pill(ctx, x, y, w, h, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
}
function text(ctx, str, x, y, size, color, align = 'left', weight = 700) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(str, x, y);
}

export function drawFrame(ctx, state, now) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#241743'); bg.addColorStop(1, '#120b26');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'LANTERN & LEDGER', 26, 34, 30, '#ffd166', 'left', 900);
  text(ctx, 'spot the difference', 28, 64, 16, '#cbb8ff', 'left', 600);
  text(ctx, `Level ${state.spec.level} · ${state.theme.name}${state.mode === 'daily' ? ' · DAILY' : ''}`, 640, 30, 21, '#ffffff', 'center', 800);
  // The counter the whole game is about: huge, centred, impossible to miss.
  pill(ctx, 540, 44, 200, 46, state.remaining <= 2 ? '#ef476f' : '#ffd166');
  text(ctx, `${state.remaining} LEFT`, 640, 68, 30, '#241743', 'center', 900);
  text(ctx, `Score ${state.score}`, 1254, 30, 22, '#ffffff', 'right', 800);
  text(ctx, `Streak x${Math.max(1, state.streak)}   Best ${state.bestScore}`, 1254, 60, 16, '#9be7ff', 'right', 700);
  // Timer pressure bar: drains and reddens as par approaches.
  const frac = state.spec.parSeconds ? state.timeLeft / state.spec.parSeconds : 0;
  pill(ctx, 24, 96, 1232, 12, 'rgba(255,255,255,0.16)');
  pill(ctx, 24, 96, Math.max(12, 1232 * frac), 12, frac < 0.25 ? '#ef476f' : frac < 0.5 ? '#ffb84d' : '#06d6a0');
  const mins = Math.floor(state.timeLeft / 60), secs = String(Math.floor(state.timeLeft % 60)).padStart(2, '0');
  text(ctx, `${mins}:${secs}`, 1254, 84, 15, frac < 0.25 ? '#ff8fab' : '#cbb8ff', 'right', 800);
  // Progress pips for this level.
  state.mutations.forEach((m, i) => {
    ctx.beginPath(); ctx.arc(292 + i * 21, 84, 8, 0, Math.PI * 2);
    ctx.fillStyle = m.found ? '#06d6a0' : 'rgba(255,255,255,0.22)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  });
  drawPanelFrames(ctx, state);
  drawBottomStrip(ctx, state, now);
}

function drawPanelFrames(ctx, state) {
  for (const [x, label] of [[PANEL_A_X, 'ORIGINAL'], [PANEL_B_X, 'CHANGED COPY']]) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.beginPath(); ctx.roundRect(x - 5, PANEL_Y - 5, 610, 550, 14);
    ctx.fillStyle = '#fffaf0'; ctx.fill();
    ctx.restore();
    void label;
  }
  void state;
}

export function drawPanelLabels(ctx) {
  for (const [x, label] of [[PANEL_A_X, 'ORIGINAL'], [PANEL_B_X, 'CHANGED COPY']]) {
    pill(ctx, x + 12, PANEL_Y + 10, 148, 26, 'rgba(20,11,38,0.72)');
    text(ctx, label, x + 86, PANEL_Y + 24, 14, '#ffd166', 'center', 900);
  }
}

function drawBottomStrip(ctx, state, now) {
  text(ctx, state.message, 26, 682, 19, '#ffffff', 'left', 800);
  text(ctx, 'Click either picture · H hint · D demo · R restart · ←/→ level · Y daily · M mute', 1254, 682, 15, '#cbb8ff', 'right', 600);
  // Level ladder: 18 stops, six worlds named, current stop lit.
  LEVEL_LADDER.forEach((spec, i) => {
    const x = 44 + i * 52, y = 728;
    const current = i === state.levelIndex && state.mode === 'ladder';
    ctx.beginPath(); ctx.arc(x, y, current ? 19 : 15, 0, Math.PI * 2);
    ctx.fillStyle = current ? '#ffd166' : i < state.unlocked ? '#4a3577' : 'rgba(255,255,255,0.12)';
    ctx.fill();
    ctx.strokeStyle = current ? '#ffffff' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, String(spec.level), x, y + 1, current ? 17 : 14, current ? '#241743' : '#e8defc', 'center', 900);
    text(ctx, `${spec.diffs}◆`, x, y + 34, 12, '#9be7ff', 'center', 700);
  });
  text(ctx, `6 worlds × 3 visits: ${SCENE_THEMES.map((t) => t.name.replace('The ', '').replace('Lantern ', '')).join(' · ')}`, 640, 706, 12.5, '#8f7cc9', 'center', 700);
  void now;
}

export function drawFoundRings(ctx, state, now) {
  for (const m of state.mutations) {
    if (!m.found) continue;
    for (const panelX of [PANEL_A_X, PANEL_B_X]) {
      const x = panelX + m.x, y = PANEL_Y + m.y;
      ctx.beginPath(); ctx.arc(x, y, m.r * 0.82, 0, Math.PI * 2);
      ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, m.r * 0.82, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(x + m.r * 0.58, y - m.r * 0.58, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#06d6a0'; ctx.fill();
      text(ctx, '✓', x + m.r * 0.58, y - m.r * 0.58 + 1, 14, '#ffffff', 'center', 900);
    }
  }
  // Satisfying pop ring expanding from each fresh find.
  state.ringPops = state.ringPops.filter((pop) => now - pop.at < 0.55);
  for (const pop of state.ringPops) {
    const k = (now - pop.at) / 0.55;
    for (const panelX of [PANEL_A_X, PANEL_B_X]) {
      ctx.beginPath(); ctx.arc(panelX + pop.mutation.x, PANEL_Y + pop.mutation.y, pop.mutation.r * (0.8 + k * 0.9), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,209,102,${1 - k})`; ctx.lineWidth = 5 * (1 - k) + 1; ctx.stroke();
    }
  }
}

export function drawCompleteOverlay(ctx, state) {
  if (state.phase !== 'complete') return;
  ctx.fillStyle = 'rgba(14,8,32,0.62)'; ctx.fillRect(0, PANEL_Y, VIEW_W, 540);
  pill(ctx, 390, 268, 500, 238, 'rgba(36,23,67,0.96)');
  ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(390, 268, 500, 238, 24); ctx.stroke();
  text(ctx, 'LEVEL CLEAR!', 640, 316, 42, '#ffd166', 'center', 900);
  text(ctx, '★★★'.slice(0, state.stars) + '☆☆☆'.slice(0, 3 - state.stars), 640, 368, 46, '#ffd166', 'center', 900);
  text(ctx, `${state.theme.name} · ${state.mutations.length} differences · ${state.misclicks} misclicks · ${state.hintsUsed} hints`, 640, 414, 18, '#ffffff', 'center', 700);
  text(ctx, `Score ${state.score} — press → or click for the next hunt`, 640, 452, 18, '#9be7ff', 'center', 700);
}

export function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(14,8,32,0.66)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'PAUSED', 640, 380, 54, '#ffd166', 'center', 900);
  text(ctx, 'Esc to keep hunting', 640, 432, 20, '#ffffff', 'center', 700);
}
