// Entry point: input (mouse + keyboard), the render loop, screenshot states
// (?shot=cover|harbour|hint|complete) and a pixel-diff audit (?audit=1) that
// proves exactly the listed differences differ between the two panels.
import { GameState } from './game-state.js';
import { paintPanel } from './scene-painters.js';
import { PANEL_W, PANEL_H, LEVEL_LADDER, SCENE_THEMES, buildSceneElements } from './scene-data.js';
import { chooseDifferences, mutationsByIndex } from './difference-mutations.js';
import { drawFrame, drawFoundRings, drawCompleteOverlay, drawPausedOverlay, drawPanelLabels, VIEW_W, VIEW_H, PANEL_Y, PANEL_A_X, PANEL_B_X } from './hud.js';
import { AudioSynth } from './audio-synth.js';
import { AutopilotDemo } from './autopilot-demo.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const state = new GameState();
const audio = new AudioSynth();
const demo = new AutopilotDemo();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let paused = false;
let misclickMarks = [];
let lastFrame = performance.now() / 1000;

function applyShotPreset(name) {
  const presets = {
    cover: { level: 7, found: 4, score: 2840, streak: 4, secondsLeft: 118 },
    harbour: { level: 12, found: 3, score: 1975, streak: 3, secondsLeft: 164 },
    hint: { level: 14, found: 5, score: 3320, streak: 2, secondsLeft: 92 },
    complete: { level: 17, found: 99, score: 5210, streak: 6, secondsLeft: 141 },
  };
  const preset = presets[name];
  if (!preset) return;
  state.loadLevel(preset.level);
  state.bestScore = Math.max(state.bestScore, 6410);
  state.score = preset.score;
  state.streak = preset.streak;
  state.elapsed = state.spec.parSeconds - preset.secondsLeft;
  state.timeLeft = preset.secondsLeft;
  state.mutations.slice(0, preset.found).forEach((m) => { m.found = true; });
  state.foundCount = state.mutations.filter((m) => m.found).length;
  state.message = state.remaining
    ? `Found ${state.foundCount} of ${state.mutations.length} — ${state.remaining} still hiding`
    : 'Every difference found!';
  if (name === 'hint') {
    const now = performance.now() / 1000;
    state.useHint(now); state.useHint(now);
    state.hints.until = now + 9999;
    state.message = 'Hint tier 2: region circled — tier 3 rings it exactly';
  }
  if (name === 'complete') { state.misclicks = 0; state.hintsUsed = 0; state.finishLevel(); }
}

function panelClick(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const ox = (rect.width - VIEW_W * scale) / 2, oy = (rect.height - VIEW_H * scale) / 2;
  const vx = (clientX - rect.left - ox) / scale, vy = (clientY - rect.top - oy) / scale;
  for (const panelX of [PANEL_A_X, PANEL_B_X]) {
    const x = vx - panelX, y = vy - PANEL_Y;
    if (x >= 0 && x < PANEL_W && y >= 0 && y < PANEL_H) return { x, y, panelX };
  }
  return null;
}

function handleFindClick(x, y, panelX) {
  const now = performance.now() / 1000;
  const result = state.clickPanel(x, y, now);
  if (result === 'found') {
    audio.playFindChime(state.streak);
    if (state.phase === 'complete') audio.playWinFanfare();
  } else if (result === 'miss') {
    audio.playMisclickThud();
    misclickMarks.push({ x: panelX + x, y: PANEL_Y + y, at: now });
  }
  status.textContent = state.message;
}

canvas.addEventListener('pointerdown', (event) => {
  audio.ensureContext();
  if (paused) return;
  if (state.phase === 'complete') { state.loadLevel(state.levelIndex + 1); return; }
  const hit = panelClick(event.clientX, event.clientY);
  if (hit) handleFindClick(hit.x, hit.y, hit.panelX);
});

window.addEventListener('keydown', (event) => {
  const now = performance.now() / 1000;
  const key = event.key.toLowerCase();
  if (key === 'escape') paused = !paused;
  else if (key === 'h') { if (state.useHint(now)) audio.playHintShimmer(); }
  else if (key === 'd') { demo.toggle(now); state.message = demo.active ? 'Demo hunting — watch the cursor' : 'Demo off — your hunt'; }
  else if (key === 'r') state.loadLevel(state.levelIndex);
  else if (key === 'y') { state.loadLevel(state.levelIndex, true); state.message = 'Daily hunt: same puzzle for everyone today'; }
  else if (key === 'm') state.message = audio.toggleMute() ? 'Sound off' : 'Sound on';
  else if (key === 'arrowright') state.loadLevel(state.levelIndex + 1);
  else if (key === 'arrowleft') state.loadLevel(state.levelIndex - 1);
  else if (/^[1-9]$/.test(key)) state.loadLevel(Number(key) - 1);
  status.textContent = state.message;
});

function render(now) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
  }
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#120b26'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate((canvas.width - VIEW_W * scale) / 2, (canvas.height - VIEW_H * scale) / 2);
  ctx.scale(scale, scale);
  const shake = now < state.shakeUntil ? Math.sin(now * 70) * 4 : 0;
  ctx.translate(shake, 0);
  drawFrame(ctx, state, now);
  const t = shot ? 2.0 : now;
  for (const [panelX, mutated] of [[PANEL_A_X, false], [PANEL_B_X, true]]) {
    ctx.save();
    ctx.translate(panelX, PANEL_Y);
    ctx.beginPath(); ctx.roundRect(0, 0, PANEL_W, PANEL_H, 10); ctx.clip();
    paintPanel(ctx, state.theme, state.elements, mutated ? state.byIndex : null, t);
    ctx.restore();
  }
  drawPanelLabels(ctx);
  state.hints.drawHint(ctx, PANEL_A_X, PANEL_Y, now);
  state.hints.drawHint(ctx, PANEL_B_X, PANEL_Y, now);
  drawFoundRings(ctx, state, now);
  misclickMarks = misclickMarks.filter((mark) => now - mark.at < 0.8);
  for (const mark of misclickMarks) {
    ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mark.x - 12, mark.y - 12); ctx.lineTo(mark.x + 12, mark.y + 12);
    ctx.moveTo(mark.x + 12, mark.y - 12); ctx.lineTo(mark.x - 12, mark.y + 12);
    ctx.stroke();
  }
  demo.drawCursor(ctx, PANEL_A_X, PANEL_Y);
  if (state.phase === 'complete') drawCompleteOverlay(ctx, state);
  if (paused) drawPausedOverlay(ctx);
}

function frame() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.05, now - lastFrame);
  lastFrame = now;
  if (!paused && !shot) {
    state.tick(dt, now);
    demo.update(state, now, dt, (x, y) => handleFindClick(x, y, PANEL_A_X));
  }
  render(now);
  requestAnimationFrame(frame);
}

// Pixel-diff audit: render both panels bare, cluster changed pixels onto the
// mutation list. Every diff must own changed pixels; no phantom may exist.
function runPixelDiffAudit() {
  const report = [];
  for (const spec of LEVEL_LADDER) {
    const elements = buildSceneElements(spec.theme, spec.seed, spec.crowd);
    const mutations = chooseDifferences(elements, spec.diffs, spec.seed);
    const renders = [null, mutationsByIndex(mutations)].map((byIndex) => {
      const off = document.createElement('canvas');
      off.width = PANEL_W; off.height = PANEL_H;
      paintPanel(off.getContext('2d'), SCENE_THEMES[spec.theme], elements, byIndex, 2.0);
      return off.getContext('2d').getImageData(0, 0, PANEL_W, PANEL_H).data;
    });
    const owned = mutations.map(() => 0);
    let phantom = 0, changed = 0;
    const phantomAt = [];
    for (let y = 0; y < PANEL_H; y++) for (let x = 0; x < PANEL_W; x++) {
      const i = (y * PANEL_W + x) * 4;
      const delta = Math.abs(renders[0][i] - renders[1][i]) + Math.abs(renders[0][i + 1] - renders[1][i + 1]) + Math.abs(renders[0][i + 2] - renders[1][i + 2]);
      if (delta < 36) continue;
      changed++;
      let best = -1, bestDist = Infinity, ownedByAny = false;
      mutations.forEach((m, mi) => {
        const spots = [[m.x, m.y], [m.x + m.dx, m.y + m.dy]];
        for (const [sx, sy] of spots) {
          const d = Math.hypot(x - sx, y - sy);
          if (d < bestDist) { bestDist = d; best = mi; }
          if (d <= Math.max(80, m.r + 46)) ownedByAny = true;
        }
      });
      if (ownedByAny) owned[best]++;
      else { phantom++; if (phantomAt.length < 6) phantomAt.push(`${x},${y}`); }
    }
    report.push({
      level: spec.level, scene: SCENE_THEMES[spec.theme].name, elements: elements.length,
      diffs: mutations.length, diffsRendered: owned.filter((n) => n >= 40).length,
      minOwnedPixels: Math.min(...owned), changedPixels: changed, phantomPixels: phantom,
      types: mutations.map((m) => m.type).join(','),
      weak: mutations.filter((m, mi) => owned[mi] < 40).map((m, mi) => `${m.kind}:${m.type}:${owned[mutations.indexOf(m)]}`),
      phantomAt,
    });
  }
  const summary = {
    levels: report.length,
    totalDiffs: report.reduce((s, r) => s + r.diffs, 0),
    totalRendered: report.reduce((s, r) => s + r.diffsRendered, 0),
    totalPhantom: report.reduce((s, r) => s + r.phantomPixels, 0),
    minElements: Math.min(...report.map((r) => r.elements)),
    maxElements: Math.max(...report.map((r) => r.elements)),
    report,
  };
  document.title = `AUDIT ${JSON.stringify(summary)}`;
  status.textContent = document.title;
  return summary;
}

if (shot) applyShotPreset(shot);
if (params.get('audit')) window.__pixelDiffAudit = runPixelDiffAudit();
window.__lanternLedger = { state, demo };
requestAnimationFrame(frame);
