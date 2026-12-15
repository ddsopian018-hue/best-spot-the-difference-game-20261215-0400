// Autopilot demo: a visible cursor hunts at human pacing (1.6-2.8s per find,
// easing travel, one near-miss wander) so watchers see the game played well.
export class AutopilotDemo {
  constructor() { this.active = false; this.cursor = { x: 320, y: 300 }; this.nextAt = 0; this.target = null; }
  toggle(now) { this.active = !this.active; this.nextAt = now + 0.8; this.target = null; return this.active; }
  update(state, now, dt, onFind) {
    if (!this.active || state.phase !== 'playing') return;
    if (!this.target || this.target.found) {
      const open = state.mutations.filter((m) => !m.found);
      if (!open.length) { this.active = false; return; }
      this.target = open[0];
      this.nextAt = now + 1.6 + (this.target.id % 4) * 0.4;
    }
    const wander = Math.sin(now * 2.1) * 14; // human near-miss drift before settling
    const goalX = this.target.x + wander, goalY = this.target.y + Math.cos(now * 1.7) * 10;
    const ease = Math.min(1, dt * 2.4);
    this.cursor.x += (goalX - this.cursor.x) * ease;
    this.cursor.y += (goalY - this.cursor.y) * ease;
    if (now >= this.nextAt && Math.hypot(goalX - this.cursor.x, goalY - this.cursor.y) < 26) {
      onFind(this.target.x, this.target.y);
      this.target = null;
    }
  }
  drawCursor(ctx, panelX, panelY) {
    if (!this.active) return;
    const x = panelX + this.cursor.x, y = panelY + this.cursor.y;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fillStyle = '#4cc9f0'; ctx.fill();
    ctx.fillStyle = '#4cc9f0'; ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('DEMO', x + 21, y + 4);
    ctx.restore();
  }
}
