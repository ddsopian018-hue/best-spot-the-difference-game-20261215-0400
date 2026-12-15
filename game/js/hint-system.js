// Three hint tiers that cost score, so a hint is a decision: quadrant pulse,
// then a shrinking region circle, then the exact ring. Each press escalates.
import { quadrantName } from './difference-mutations.js';

export const HINT_TIERS = [
  { name: 'Quadrant', cost: 60 },
  { name: 'Region', cost: 140 },
  { name: 'Exact ring', cost: 280 },
];

export class HintSystem {
  constructor() { this.tier = 0; this.target = null; this.until = 0; this.label = ''; }
  reset() { this.tier = 0; this.target = null; this.label = ''; }
  requestHint(mutations, now) {
    const open = mutations.filter((m) => !m.found);
    if (!open.length) return null;
    if (!this.target || this.target.found) { this.target = open[0]; this.tier = 0; }
    this.tier = Math.min(3, this.tier + 1);
    this.until = now + 4.5;
    const tierInfo = HINT_TIERS[this.tier - 1];
    this.label = this.tier === 1
      ? `Hint: hunt the ${quadrantName(this.target)} quarter (-${tierInfo.cost})`
      : `Hint ${this.tier}/3: ${tierInfo.name.toLowerCase()} marked (-${tierInfo.cost})`;
    return { tier: this.tier, cost: tierInfo.cost, target: this.target };
  }
  isActive(now) { return this.target && !this.target.found && now < this.until; }
  drawHint(ctx, panelX, panelY, now) {
    if (!this.isActive(now)) return;
    const m = this.target;
    const pulse = 0.55 + 0.45 * Math.sin(now * 6);
    ctx.save();
    ctx.strokeStyle = `rgba(76,201,240,${0.45 + pulse * 0.5})`;
    ctx.lineWidth = 4; ctx.setLineDash([10, 7]);
    if (this.tier === 1) {
      const qx = m.x < 300 ? panelX : panelX + 300, qy = m.y < 270 ? panelY : panelY + 270;
      ctx.strokeRect(qx + 6, qy + 6, 288, 258);
    } else {
      const radius = this.tier === 2 ? 92 : m.r + 8;
      ctx.beginPath(); ctx.arc(panelX + m.x, panelY + m.y, radius, 0, Math.PI * 2); ctx.stroke();
      if (this.tier === 3) {
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(panelX + m.x, panelY + m.y, m.r * 0.55, 0, Math.PI * 2); ctx.stroke();
      }
    }
    ctx.restore();
  }
}
