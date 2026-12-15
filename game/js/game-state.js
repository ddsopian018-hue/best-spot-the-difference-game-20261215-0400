// Game state: level loading, score/streak economy, timer pressure, stars.
import { SCENE_THEMES, LEVEL_LADDER, buildSceneElements } from './scene-data.js';
import { chooseDifferences, mutationsByIndex, diffAtPoint, describeMutation } from './difference-mutations.js';
import { dailySeedFor } from './seeded-random.js';
import { HintSystem } from './hint-system.js';

export class GameState {
  constructor() {
    this.levelIndex = 0;
    this.score = 0;
    this.bestScore = Number(localStorage.getItem('lantern-ledger-best') || 0);
    this.unlocked = Number(localStorage.getItem('lantern-ledger-unlocked') || 1);
    this.hints = new HintSystem();
    this.mode = 'ladder';
    this.loadLevel(0);
  }
  loadLevel(index, daily = false) {
    this.levelIndex = ((index % LEVEL_LADDER.length) + LEVEL_LADDER.length) % LEVEL_LADDER.length;
    const spec = LEVEL_LADDER[this.levelIndex];
    this.spec = spec;
    this.theme = SCENE_THEMES[spec.theme];
    this.seed = daily ? dailySeedFor(new Date()) : spec.seed;
    this.mode = daily ? 'daily' : 'ladder';
    this.elements = buildSceneElements(spec.theme, this.seed, spec.crowd);
    this.mutations = chooseDifferences(this.elements, spec.diffs, this.seed);
    this.byIndex = mutationsByIndex(this.mutations);
    this.foundCount = 0;
    this.streak = 0;
    this.misclicks = 0;
    this.hintsUsed = 0;
    this.elapsed = 0;
    this.timeLeft = spec.parSeconds;
    this.phase = 'playing';
    this.message = `Find ${spec.diffs} differences`;
    this.hints.reset();
    this.lastFindAt = -10;
    this.shakeUntil = 0;
    this.ringPops = [];
  }
  get remaining() { return this.mutations.length - this.foundCount; }
  tick(dt, now) {
    if (this.phase !== 'playing') return;
    this.elapsed += dt;
    this.timeLeft = Math.max(0, this.spec.parSeconds - this.elapsed);
    if (now - this.lastFindAt > 14) this.streak = Math.min(this.streak, 1);
  }
  clickPanel(x, y, now) {
    if (this.phase !== 'playing') return 'idle';
    const hit = diffAtPoint(this.mutations, x, y);
    if (hit) {
      hit.found = true;
      this.foundCount++;
      this.streak++;
      this.lastFindAt = now;
      const gained = 120 + this.streak * 25 + Math.round(this.timeLeft / 6);
      this.score += gained;
      this.ringPops.push({ mutation: hit, at: now });
      this.message = this.remaining ? `Found — ${describeMutation(hit)}! +${gained}, ${this.remaining} to go` : 'Every difference found!';
      if (!this.remaining) this.finishLevel();
      return 'found';
    }
    this.misclicks++;
    this.streak = 0;
    this.elapsed += 5;
    this.score = Math.max(0, this.score - 40);
    this.shakeUntil = now + 0.32;
    this.message = 'Not a difference — 5 seconds lost';
    return 'miss';
  }
  useHint(now) {
    const hint = this.hints.requestHint(this.mutations, now);
    if (!hint) return null;
    this.hintsUsed++;
    this.score = Math.max(0, this.score - hint.cost);
    this.message = this.hints.label;
    return hint;
  }
  finishLevel() {
    this.phase = 'complete';
    const timeBonus = Math.round(this.timeLeft) * 4;
    this.score += timeBonus;
    this.stars = this.misclicks === 0 && this.hintsUsed === 0 ? 3 : this.misclicks <= 3 && this.hintsUsed <= 2 ? 2 : 1;
    this.message = `Level clear! Time bonus +${timeBonus}`;
    this.unlocked = Math.max(this.unlocked, Math.min(18, this.levelIndex + 2));
    localStorage.setItem('lantern-ledger-unlocked', String(this.unlocked));
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      localStorage.setItem('lantern-ledger-best', String(this.bestScore));
    }
  }
}
