// Code-drawn painters: one backdrop per world plus a painter per element kind.
// Both panels call the exact same code with the same clock, so nothing flickers.
import { PANEL_W, PANEL_H } from './scene-data.js';

const INK = 'rgba(24,16,38,0.55)';
function outline(ctx, w = 2) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.stroke(); }
function circle(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); outline(ctx); }
function box(ctx, x, y, w, h, fill, r = 3) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = fill; ctx.fill(); outline(ctx);
}
function poly(ctx, pts, fill) {
  ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); outline(ctx);
}
function line(ctx, x1, y1, x2, y2, color, w = 2.5) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}

export function paintBackdrop(ctx, theme, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, theme.sky[0]); grad.addColorStop(0.55, theme.sky[1]); grad.addColorStop(1, theme.sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  if (theme.id === 'harbour') {
    circle(ctx, 492, 78, 38, '#fff3b0');
    ctx.fillStyle = theme.ground; ctx.fillRect(0, 348, PANEL_W, PANEL_H - 348);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(18 + (i % 3) * 60, 372 + i * 22); ctx.lineTo(150 + (i % 3) * 60, 372 + i * 22); ctx.stroke(); }
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(0, 486, PANEL_W, 54);
  } else if (theme.id === 'market' || theme.id === 'rooftop') {
    ctx.fillStyle = 'rgba(10,6,24,0.55)';
    for (let i = 0; i < 8; i++) ctx.fillRect(i * 78 - 10, 210 + (i % 3) * 46, 62, 330);
    ctx.fillStyle = theme.ground; ctx.fillRect(0, 452, PANEL_W, PANEL_H - 452);
    ctx.strokeStyle = 'rgba(255,209,102,0.5)'; ctx.lineWidth = 2;
    for (const y of [58, 120, 182]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.quadraticCurveTo(300, y + 34, 600, y); ctx.stroke(); }
  } else if (theme.id === 'library') {
    ctx.fillStyle = theme.deep; ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    for (let shelf = 0; shelf < 3; shelf++) {
      ctx.fillStyle = '#6e452a'; ctx.fillRect(18, 142 + shelf * 128, 564, 12);
      ctx.fillRect(18, 74 + shelf * 128, 10, 80); ctx.fillRect(572, 74 + shelf * 128, 10, 80);
    }
    ctx.fillStyle = theme.ground; ctx.fillRect(0, 478, PANEL_W, 62);
  } else if (theme.id === 'greenhouse') {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(300, 470, 130 + i * 72, Math.PI, 0); ctx.stroke(); }
    ctx.fillStyle = theme.ground; ctx.fillRect(0, 448, PANEL_W, PANEL_H - 448);
    ctx.fillStyle = '#6e452a'; ctx.fillRect(24, 262, 552, 10); ctx.fillRect(24, 392, 552, 10);
  } else if (theme.id === 'station') {
    ctx.fillStyle = 'rgba(10,10,26,0.6)';
    for (let i = 0; i < 7; i++) ctx.fillRect(i * 92 - 14, 120 + (i % 2) * 40, 70, 300);
    ctx.fillStyle = '#3d3d55'; ctx.fillRect(0, 316, PANEL_W, 66);
    ctx.fillStyle = theme.ground; ctx.fillRect(0, 382, PANEL_W, PANEL_H - 382);
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 402); ctx.lineTo(600, 402); ctx.stroke();
  }
  void t;
}

const PAINTERS = {
  lantern(ctx, e, t) {
    const glow = 0.16 + 0.05 * Math.sin(t * 2 + e.x * 0.05);
    ctx.beginPath(); ctx.arc(e.x, e.y, e.s * 1.62, 0, Math.PI * 2);
    ctx.fillStyle = e.dark ? 'rgba(0,0,0,0)' : `rgba(255,190,80,${glow})`; ctx.fill();
    line(ctx, e.x, e.y - e.s * 1.7, e.x, e.y - e.s * 0.85, INK, 2);
    if (e.shapeAlt) poly(ctx, [[e.x, e.y - e.s], [e.x + e.s * 0.8, e.y], [e.x, e.y + e.s], [e.x - e.s * 0.8, e.y]], e.c);
    else { ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s * 0.78, e.s, 0, 0, Math.PI * 2); ctx.fillStyle = e.c; ctx.fill(); outline(ctx); }
    line(ctx, e.x - e.s * 0.55, e.y, e.x + e.s * 0.55, e.y, INK, 1.6);
    box(ctx, e.x, e.y - e.s * 1.02, e.s * 0.7, 5, '#8a5a33', 2);
  },
  lamp(ctx, e) {
    line(ctx, e.x, e.y + e.s * 1.5, e.x, e.y + e.s * 0.3, INK, 3.5);
    poly(ctx, [[e.x - e.s, e.y + e.s * 0.35], [e.x + e.s, e.y + e.s * 0.35], [e.x + e.s * 0.45, e.y - e.s * 0.8], [e.x - e.s * 0.45, e.y - e.s * 0.8]], e.c);
    if (!e.dark) circle(ctx, e.x, e.y + e.s * 0.42, e.s * 0.34, '#fff3b0');
  },
  window(ctx, e) {
    box(ctx, e.x, e.y, e.s * 1.5, e.s * 1.9, e.dark ? '#232a4a' : e.c, 5);
    line(ctx, e.x, e.y - e.s * 0.95, e.x, e.y + e.s * 0.95, INK, 2);
    line(ctx, e.x - e.s * 0.75, e.y, e.x + e.s * 0.75, e.y, INK, 2);
    if (e.shapeAlt) circle(ctx, e.x, e.y, e.s * 0.4, '#f4f1de');
  },
  sign(ctx, e) {
    line(ctx, e.x, e.y + e.s * 1.6, e.x, e.y + e.s * 0.6, '#6e452a', 4);
    if (e.shapeAlt) circle(ctx, e.x, e.y, e.s, e.c); else box(ctx, e.x, e.y, e.s * 1.7, e.s * 1.35, e.c, 6);
    ctx.fillStyle = e.alt; ctx.font = `900 ${Math.round(e.s * 1.05)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.label || '?', e.x, e.y + 1);
  },
  clock(ctx, e) {
    circle(ctx, e.x, e.y, e.s, e.c);
    circle(ctx, e.x, e.y, e.s * 0.82, '#fffaf0');
    const hour = (e.v * 2.3) % (Math.PI * 2), min = (e.v * 4.1 + 1) % (Math.PI * 2);
    line(ctx, e.x, e.y, e.x + Math.sin(hour) * e.s * 0.48, e.y - Math.cos(hour) * e.s * 0.48, '#22223b', 4);
    line(ctx, e.x, e.y, e.x + Math.sin(min) * e.s * 0.7, e.y - Math.cos(min) * e.s * 0.7, '#22223b', 2.6);
    circle(ctx, e.x, e.y, 3.4, '#b23a48');
  },
  flag(ctx, e) {
    line(ctx, e.x - e.s * 0.7, e.y - e.s, e.x - e.s * 0.7, e.y + e.s * 1.2, INK, 2.6);
    if (e.shapeAlt) box(ctx, e.x + e.s * 0.15, e.y - e.s * 0.55, e.s * 1.7, e.s * 0.95, e.c, 2);
    else poly(ctx, [[e.x - e.s * 0.7, e.y - e.s], [e.x + e.s * 1.05, e.y - e.s * 0.45], [e.x - e.s * 0.7, e.y + e.s * 0.1]], e.c);
  },
  bird(ctx, e) {
    ctx.beginPath(); ctx.arc(e.x - e.s * 0.45, e.y, e.s * 0.55, Math.PI * 1.08, Math.PI * 1.92);
    ctx.arc(e.x + e.s * 0.45, e.y, e.s * 0.55, Math.PI * 1.08, Math.PI * 1.92);
    ctx.strokeStyle = e.c; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
    if (e.shapeAlt) circle(ctx, e.x, e.y + e.s * 0.25, e.s * 0.3, e.alt);
  },
  star(ctx, e) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? e.s * 0.45 : e.s, a = -Math.PI / 2 + i * Math.PI / 5;
      pts.push([e.x + Math.cos(a) * r, e.y + Math.sin(a) * r]);
    }
    poly(ctx, pts, e.dark ? 'rgba(120,120,150,0.35)' : e.c);
  },
  boat(ctx, e) {
    line(ctx, e.x, e.y - e.s * 1.5, e.x, e.y + e.s * 0.2, '#6e452a', 4);
    poly(ctx, [[e.x + 3, e.y - e.s * 1.45], [e.x + 3, e.y - e.s * 0.1], [e.x + e.s * 0.85, e.y - e.s * 0.1]], e.shapeAlt ? e.alt : '#fffaf0');
    poly(ctx, [[e.x - 3, e.y - e.s * 1.2], [e.x - 3, e.y - e.s * 0.1], [e.x - e.s * 0.7, e.y - e.s * 0.1]], '#ffe8a3');
    poly(ctx, [[e.x - e.s, e.y + e.s * 0.18], [e.x + e.s, e.y + e.s * 0.18], [e.x + e.s * 0.68, e.y + e.s * 0.62], [e.x - e.s * 0.68, e.y + e.s * 0.62]], e.c);
    box(ctx, e.x, e.y + e.s * 0.3, e.s * 1.5, 6, '#f4f1de', 2);
  },
  crate(ctx, e) {
    box(ctx, e.x, e.y, e.s * 1.7, e.s * 1.5, e.c, 3);
    line(ctx, e.x - e.s * 0.85, e.y - e.s * 0.75, e.x + e.s * 0.85, e.y + e.s * 0.75, INK, 2);
    line(ctx, e.x + e.s * 0.85, e.y - e.s * 0.75, e.x - e.s * 0.85, e.y + e.s * 0.75, INK, 2);
    if (e.shapeAlt) circle(ctx, e.x, e.y, e.s * 0.42, e.alt);
  },
  barrel(ctx, e) {
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s * 0.78, e.s, 0, 0, Math.PI * 2); ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    line(ctx, e.x - e.s * 0.76, e.y - e.s * 0.42, e.x + e.s * 0.76, e.y - e.s * 0.42, INK, 2.4);
    line(ctx, e.x - e.s * 0.78, e.y + e.s * 0.42, e.x + e.s * 0.78, e.y + e.s * 0.42, INK, 2.4);
  },
  book(ctx, e) {
    const w = e.shapeAlt ? e.s * 1.5 : e.s * 0.95, h = e.shapeAlt ? e.s * 1.15 : e.s * 2.05;
    box(ctx, e.x, e.y, w, h, e.c, 2);
    line(ctx, e.x - w / 2 + 4, e.y - h / 2 + 7, e.x + w / 2 - 4, e.y - h / 2 + 7, 'rgba(255,250,240,0.8)', 2.4);
    circle(ctx, e.x, e.y + h * 0.18, Math.min(5, e.s * 0.24), 'rgba(255,250,240,0.85)');
  },
  jar(ctx, e) {
    poly(ctx, [[e.x - e.s * 0.55, e.y - e.s * 0.8], [e.x + e.s * 0.55, e.y - e.s * 0.8], [e.x + e.s * 0.8, e.y + e.s * 0.75], [e.x - e.s * 0.8, e.y + e.s * 0.75]], e.c);
    box(ctx, e.x, e.y - e.s * 0.92, e.s * 1.25, 6, '#6e452a', 2);
    circle(ctx, e.x, e.y + e.s * 0.1, e.s * 0.3, 'rgba(255,250,240,0.75)');
  },
  plant(ctx, e) {
    poly(ctx, [[e.x - e.s * 0.55, e.y + e.s * 0.35], [e.x + e.s * 0.55, e.y + e.s * 0.35], [e.x + e.s * 0.4, e.y + e.s], [e.x - e.s * 0.4, e.y + e.s]], '#b5651d');
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(e.x + i * e.s * 0.3, e.y - e.s * 0.25 - Math.abs(i) * -2, e.s * 0.2, e.s * 0.62, i * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = e.c; ctx.fill(); outline(ctx, 1.6);
    }
    if (e.shapeAlt) { circle(ctx, e.x, e.y - e.s * 0.68, e.s * 0.34, e.alt); circle(ctx, e.x, e.y - e.s * 0.68, e.s * 0.15, '#fffaf0'); }
    else if (e.v % 2 === 0) circle(ctx, e.x, e.y - e.s * 0.62, e.s * 0.22, '#ef476f');
  },
  mushroom(ctx, e) {
    box(ctx, e.x, e.y + e.s * 0.45, e.s * 0.62, e.s * 0.95, '#fff3e0', 5);
    ctx.beginPath(); ctx.arc(e.x, e.y + e.s * 0.15, e.s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = e.shapeAlt ? e.alt : e.c; ctx.fill(); outline(ctx);
    circle(ctx, e.x - e.s * 0.42, e.y - e.s * 0.38, e.s * 0.17, '#fffaf0');
    circle(ctx, e.x + e.s * 0.34, e.y - e.s * 0.55, e.s * 0.13, '#fffaf0');
    if (!e.shapeAlt) circle(ctx, e.x + e.s * 0.05, e.y - e.s * 0.2, e.s * 0.12, '#fffaf0');
  },
  kite(ctx, e) {
    poly(ctx, [[e.x, e.y - e.s], [e.x + e.s * 0.72, e.y], [e.x, e.y + e.s], [e.x - e.s * 0.72, e.y]], e.c);
    line(ctx, e.x, e.y - e.s, e.x, e.y + e.s, INK, 1.8);
    line(ctx, e.x - e.s * 0.72, e.y, e.x + e.s * 0.72, e.y, INK, 1.8);
    line(ctx, e.x, e.y + e.s, e.x - e.s * 0.4, e.y + e.s * 1.9, INK, 1.6);
  },
  balloon(ctx, e) {
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s * 0.8, e.s, 0, 0, Math.PI * 2); ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    ctx.beginPath(); ctx.ellipse(e.x - e.s * 0.28, e.y - e.s * 0.34, e.s * 0.18, e.s * 0.34, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    line(ctx, e.x, e.y + e.s, e.x + 4, e.y + e.s * 1.9, INK, 1.6);
  },
  umbrella(ctx, e) {
    ctx.beginPath(); ctx.arc(e.x, e.y, e.s, Math.PI, 0); ctx.closePath(); ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    for (const f of [-0.5, 0, 0.5]) line(ctx, e.x, e.y - e.s, e.x + f * e.s * 1.7, e.y, INK, 1.6);
    line(ctx, e.x, e.y, e.x, e.y + e.s * 1.25, INK, 3);
  },
  awning(ctx, e) {
    for (let i = 0; i < 6; i++) {
      const x = e.x - e.s + (i * e.s * 2) / 6;
      poly(ctx, [[x, e.y - e.s * 0.42], [x + e.s / 3, e.y - e.s * 0.42], [x + e.s / 3 + 7, e.y + e.s * 0.28], [x + 7, e.y + e.s * 0.28]], i % 2 ? '#fffaf0' : e.c);
    }
    box(ctx, e.x, e.y + e.s * 0.62, e.s * 1.9, e.s * 0.5, 'rgba(24,16,38,0.35)', 3);
  },
  fish(ctx, e) {
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s, e.s * 0.52, 0, 0, Math.PI * 2); ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    poly(ctx, [[e.x + e.s * 0.85, e.y], [e.x + e.s * 1.45, e.y - e.s * 0.55], [e.x + e.s * 1.45, e.y + e.s * 0.55]], e.c);
    circle(ctx, e.x - e.s * 0.55, e.y - e.s * 0.12, 3.2, '#14213d');
    if (e.shapeAlt) line(ctx, e.x - e.s * 0.1, e.y - e.s * 0.5, e.x - e.s * 0.1, e.y + e.s * 0.5, '#fffaf0', 4);
  },
  shell(ctx, e) {
    ctx.beginPath(); ctx.arc(e.x, e.y + e.s * 0.4, e.s, Math.PI, 0); ctx.closePath(); ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) line(ctx, e.x, e.y + e.s * 0.4, e.x + f * e.s * 1.5, e.y - e.s * 0.55, INK, 1.5);
  },
  gear(ctx, e) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      box(ctx, e.x + Math.cos(a) * e.s * 0.92, e.y + Math.sin(a) * e.s * 0.92, e.s * 0.42, e.s * 0.42, e.c, 2);
    }
    circle(ctx, e.x, e.y, e.s * 0.82, e.c); circle(ctx, e.x, e.y, e.s * 0.34, '#fffaf0');
  },
  teapot(ctx, e) {
    ctx.beginPath(); ctx.ellipse(e.x, e.y, e.s, e.s * 0.72, 0, 0, Math.PI * 2); ctx.fillStyle = e.c; ctx.fill(); outline(ctx);
    poly(ctx, [[e.x + e.s * 0.8, e.y - e.s * 0.2], [e.x + e.s * 1.5, e.y - e.s * 0.65], [e.x + e.s * 0.95, e.y + e.s * 0.25]], e.c);
    ctx.beginPath(); ctx.arc(e.x - e.s * 1.05, e.y, e.s * 0.42, Math.PI * 0.6, Math.PI * 1.55);
    ctx.strokeStyle = e.c; ctx.lineWidth = 4; ctx.stroke();
    circle(ctx, e.x, e.y - e.s * 0.78, e.s * 0.2, '#6e452a');
  },
  wheel(ctx, e) {
    circle(ctx, e.x, e.y, e.s, e.c);
    for (let i = 0; i < (e.shapeAlt ? 4 : 6); i++) {
      const a = (i / (e.shapeAlt ? 4 : 6)) * Math.PI * 2 + 0.4;
      line(ctx, e.x, e.y, e.x + Math.cos(a) * e.s * 0.85, e.y + Math.sin(a) * e.s * 0.85, e.alt, 3);
    }
    circle(ctx, e.x, e.y, e.s * 0.26, e.alt);
  },
  globe(ctx, e) {
    circle(ctx, e.x, e.y - e.s * 0.15, e.s * 0.88, e.c);
    ctx.beginPath(); ctx.ellipse(e.x, e.y - e.s * 0.15, e.s * 0.42, e.s * 0.88, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,250,240,0.8)'; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, e.x - e.s * 0.3, e.y - e.s * 0.42, e.s * 0.26, '#7fb069');
    line(ctx, e.x, e.y + e.s * 0.72, e.x, e.y + e.s * 1.05, '#6e452a', 4);
    box(ctx, e.x, e.y + e.s * 1.12, e.s * 1.1, 6, '#6e452a', 2);
  },
  butterfly(ctx, e) {
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(e.x + side * e.s * 0.55, e.y - e.s * 0.3, e.s * 0.55, e.s * 0.38, side * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = e.c; ctx.fill(); outline(ctx, 1.6);
      ctx.beginPath(); ctx.ellipse(e.x + side * e.s * 0.48, e.y + e.s * 0.34, e.s * 0.44, e.s * 0.3, side * -0.5, 0, Math.PI * 2);
      ctx.fillStyle = e.alt; ctx.fill(); outline(ctx, 1.6);
    }
    line(ctx, e.x, e.y - e.s * 0.6, e.x, e.y + e.s * 0.7, '#22223b', 3.4);
  },
};

export function paintElement(ctx, element, t) {
  const painter = PAINTERS[element.kind];
  if (painter) painter(ctx, element, t);
}

export function paintPanel(ctx, theme, elements, mutationsByIndex, t) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, PANEL_W, PANEL_H); ctx.clip();
  paintBackdrop(ctx, theme, t);
  elements.forEach((element, index) => {
    const mutation = mutationsByIndex ? mutationsByIndex.get(index) : null;
    if (!mutation) { paintElement(ctx, element, t); return; }
    if (mutation.type === 'presence') return;
    const changed = { ...element };
    if (mutation.type === 'polarity') { changed.dark = true; changed.c = '#3a3a52'; }
    if (mutation.type === 'shape') changed.shapeAlt = true;
    if (mutation.type === 'size') changed.s = Math.round(element.s * mutation.scale);
    if (mutation.type === 'position') { changed.x += mutation.dx; changed.y += mutation.dy; }
    if (mutation.type === 'colour') changed.c = element.alt;
    if (mutation.type === 'text') { changed.label = mutation.label; changed.v = element.v + 2; }
    paintElement(ctx, changed, t);
    if (mutation.type === 'count') paintElement(ctx, { ...element, x: element.x + mutation.dx, y: element.y + mutation.dy, s: Math.round(element.s * 1.3) }, t);
  });
  ctx.restore();
}
