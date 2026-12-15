// Scene-as-data: six hand-built worlds. Each builder returns a flat list of
// named elements ({kind,x,y,s,c,alt,v,label,layer}) over a painted backdrop.
// The same list is drawn twice; differences are mutations of single elements.
import { makeSeededRandom } from './seeded-random.js';

export const PANEL_W = 600;
export const PANEL_H = 540;

export const SCENE_THEMES = [
  { id: 'harbour', name: 'Harbour Dawn', sky: ['#ffd9a0', '#ff9e7d', '#7fb2c9'], ground: '#2e6f8e', deep: '#173f57' },
  { id: 'market', name: 'Lantern Night Market', sky: ['#1d1440', '#3a1c5e', '#6b2a5e'], ground: '#2a1836', deep: '#170d24' },
  { id: 'library', name: 'The Grand Library', sky: ['#4a2f22', '#5e3b28', '#3a2418'], ground: '#2e1c12', deep: '#1d110a' },
  { id: 'greenhouse', name: 'Glasshouse Garden', sky: ['#bfe8c8', '#7fc98f', '#3f7d5a'], ground: '#2c5a3c', deep: '#173d28' },
  { id: 'station', name: 'Midnight Train Station', sky: ['#232a4a', '#37406e', '#5a4a7a'], ground: '#2b2b3d', deep: '#171726' },
  { id: 'rooftop', name: 'Rooftop Festival', sky: ['#2a1a5e', '#7a2a6e', '#e86a92'], ground: '#33204a', deep: '#1d1230' },
];

const WARM = ['#ffb84d', '#ff7a59', '#ffd166', '#ef476f', '#f4a261'];
const COOL = ['#4cc9f0', '#4361ee', '#90e0a8', '#2ec4b6', '#a8dadc'];
const RICH = ['#e63946', '#f77f00', '#fcbf49', '#06d6a0', '#118ab2', '#9b5de5', '#f15bb5'];
const BOOKS = ['#b23a48', '#2a6f97', '#e0a458', '#5a7d4f', '#7d4f8e', '#c96f2e', '#38618c', '#a44a6e'];

function elementBag(rng) {
  const list = [];
  return {
    list,
    add(kind, x, y, s, c, alt, v = 0, label = '', layer = 1) {
      list.push({ kind, x: Math.round(x), y: Math.round(y), s: Math.round(s), c, alt, v, label, layer });
    },
    row(kind, y, x0, x1, n, sLo, sHi, colors, alts, layer = 1) {
      for (let i = 0; i < n; i++) {
        const x = x0 + (x1 - x0) * (n === 1 ? 0.5 : i / (n - 1)) + rng.range(-7, 7);
        this.add(kind, x, y + rng.range(-5, 5), rng.range(sLo, sHi), rng.pick(colors), rng.pick(alts), rng.int(0, 3), '', layer);
      }
    },
    scatter(kind, n, x0, x1, y0, y1, sLo, sHi, colors, alts, layer = 1) {
      for (let i = 0; i < n; i++)
        this.add(kind, rng.range(x0, x1), rng.range(y0, y1), rng.range(sLo, sHi), rng.pick(colors), rng.pick(alts), rng.int(0, 3), '', layer);
    },
  };
}

function buildHarbourScene(rng, crowd) {
  const b = elementBag(rng);
  b.scatter('bird', 9 + crowd, 40, 560, 36, 130, 13, 20, ['#33415c'], ['#f4f1de'], 0);
  b.add('boat', 120, 300, 62, '#b23a48', '#ffd166', 0, '', 1);
  b.add('boat', 330, 322, 74, '#2a6f97', '#ff7a59', 1, '', 1);
  b.add('boat', 512, 296, 54, '#e0a458', '#4361ee', 2, '', 1);
  for (const x of [120, 330, 512]) b.add('flag', x + 4, 196 + rng.range(-14, 14), 17, rng.pick(RICH), '#f4f1de', rng.int(0, 2));
  b.row('lantern', 392, 46, 554, 8, 15, 20, WARM, COOL, 2);
  b.scatter('fish', 8 + crowd, 50, 550, 428, 500, 15, 22, COOL, WARM, 1);
  b.row('crate', 512, 52, 548, 7, 20, 26, ['#a9713f', '#8a5a33', '#c08552'], ['#2ec4b6', '#ef476f'], 2);
  b.scatter('barrel', 5, 70, 540, 468, 496, 17, 22, ['#7d4f2e', '#96613a'], ['#ffd166', '#4cc9f0'], 2);
  b.add('sign', 66, 210, 26, '#f4f1de', '#b23a48', 0, '7');
  b.add('sign', 548, 178, 24, '#ffd166', '#173f57', 1, '3');
  b.add('clock', 300, 92, 30, '#f4f1de', '#33415c', 2, '');
  b.scatter('shell', 7, 46, 554, 516, 530, 11, 15, ['#ffd6ba', '#ffb4a2'], ['#4361ee', '#06d6a0'], 2);
  b.scatter('star', 6, 40, 560, 30, 110, 10, 14, ['#fff3b0'], ['#33415c'], 0);
  return b.list;
}

function buildMarketScene(rng, crowd) {
  const b = elementBag(rng);
  b.scatter('star', 16 + crowd * 2, 30, 570, 24, 150, 8, 13, ['#fff3b0', '#ffd166'], ['#3a1c5e'], 0);
  for (let r = 0; r < 3; r++)
    b.row('lantern', 78 + r * 62, 52, 548, 7, 17, 23, [...WARM, '#f15bb5'], COOL, 1);
  for (let i = 0; i < 3; i++) {
    const x = 108 + i * 192;
    b.add('awning', x, 292, 74, RICH[i * 2 % RICH.length], '#f4f1de', i, '', 1);
    b.add('sign', x, 356, 25, '#f4f1de', RICH[(i * 2 + 3) % RICH.length], i, String(2 + i * 3));
    b.row('jar', 432, x - 62, x + 62, 4, 15, 20, RICH, ['#f4f1de', '#ffd166'], 2);
    b.row('crate', 500, x - 58, x + 58, 3, 19, 24, ['#a9713f', '#8a5a33'], ['#06d6a0', '#ef476f'], 2);
  }
  b.scatter('umbrella', 4, 70, 530, 238, 262, 22, 28, RICH, ['#f4f1de'], 1);
  b.row('flag', 398, 52, 548, 9, 13, 17, RICH, ['#f4f1de'], 1);
  b.row('plant', 452, 84, 516, 5, 17, 22, ['#5a9e6f', '#7fb069'], ['#ef476f', '#ffd166'], 2);
  b.scatter('teapot', 5 + crowd, 60, 540, 462, 478, 14, 18, COOL, WARM, 2);
  b.add('clock', 300, 196, 26, '#ffd166', '#3a1c5e', 1, '');
  b.scatter('bird', 5, 60, 540, 160, 205, 12, 16, ['#f4f1de'], ['#ef476f'], 0);
  return b.list;
}

function buildLibraryScene(rng, crowd) {
  const b = elementBag(rng);
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 118 + shelf * 128;
    for (let i = 0; i < 15; i++)
      b.add('book', 44 + i * 37 + rng.range(-3, 3), y + rng.range(-4, 4), rng.range(21, 27), rng.pick(BOOKS), rng.pick(WARM), rng.int(0, 3), '', 1);
    b.add('lamp', 70 + shelf * 230, y - 52, 19, '#ffd166', '#3a2418', shelf, '', 2);
    b.add('globe', 520 - shelf * 190, y - 48, 21, '#2a6f97', '#e0a458', shelf, '', 2);
  }
  b.add('clock', 300, 52, 28, '#f4f1de', '#b23a48', 3, '');
  b.add('sign', 84, 486, 26, '#f4f1de', '#5a7d4f', 0, '9');
  b.add('sign', 516, 486, 26, '#ffd166', '#38618c', 1, '4');
  b.row('jar', 492, 170, 430, 5, 14, 19, RICH, ['#f4f1de'], 2);
  b.scatter('plant', 5 + crowd, 60, 540, 470, 505, 18, 25, ['#5a7d4f', '#7fb069'], ['#ef476f', '#ffd166'], 2);
  b.scatter('star', 6, 50, 550, 30, 70, 9, 12, ['#ffd166'], ['#4a2f22'], 0);
  return b.list;
}

function buildGreenhouseScene(rng, crowd) {
  const b = elementBag(rng);
  b.scatter('butterfly', 8 + crowd, 50, 550, 60, 220, 13, 18, RICH, ['#f4f1de'], 0);
  b.row('plant', 210, 60, 540, 6, 30, 40, ['#3f7d5a', '#5a9e6f', '#2c5a3c'], ['#ef476f', '#ffd166'], 1);
  b.row('plant', 340, 52, 548, 7, 26, 36, ['#5a9e6f', '#7fb069', '#3f7d5a'], ['#f15bb5', '#ffb84d'], 1);
  b.scatter('mushroom', 8 + crowd, 50, 550, 428, 478, 15, 22, ['#e63946', '#f77f00', '#e0a458'], ['#f4f1de', '#4361ee'], 2);
  b.row('jar', 508, 60, 540, 7, 16, 21, ['#b5651d', '#96613a', '#c08552'], COOL, 2);
  b.add('sign', 300, 96, 27, '#f4f1de', '#2c5a3c', 0, '5');
  b.add('clock', 92, 92, 24, '#f4f1de', '#b23a48', 1, '');
  b.add('lantern', 508, 92, 20, '#ffd166', '#173d28', 0);
  b.scatter('bird', 5, 70, 530, 140, 180, 12, 16, ['#33415c'], ['#ffd166'], 0);
  b.scatter('shell', 6, 50, 550, 520, 532, 10, 14, ['#ffd6ba'], ['#118ab2'], 2);
  b.row('lantern', 150, 70, 530, 5, 13, 17, WARM, ['#173d28'], 1);
  b.scatter('jar', 6, 56, 544, 386, 404, 13, 17, RICH, ['#f4f1de'], 2);
  b.scatter('star', 5, 60, 540, 44, 76, 9, 12, ['#fff3b0'], ['#2c5a3c'], 0);
  return b.list;
}

function buildStationScene(rng, crowd) {
  const b = elementBag(rng);
  b.scatter('star', 14 + crowd * 2, 30, 570, 24, 120, 8, 12, ['#fff3b0'], ['#232a4a'], 0);
  b.add('clock', 300, 84, 34, '#f4f1de', '#b23a48', 0, '');
  for (let car = 0; car < 3; car++) {
    const x = 104 + car * 196;
    b.add('awning', x, 196, 82, ['#38618c', '#7d4f8e', '#2a6f97'][car], '#ffd166', car, '', 1);
    b.row('window', 262, x - 64, x + 64, 4, 17, 20, ['#ffd166', '#ffe8a3'], ['#232a4a'], 1);
    b.add('wheel', x - 52, 356, 21, '#2b2b3d', '#f4f1de', car, '', 1);
    b.add('wheel', x + 52, 356, 21, '#2b2b3d', '#ffd166', car + 1, '', 1);
    b.add('sign', x, 150, 22, '#f4f1de', '#b23a48', car, String(car + 1));
  }
  b.row('lamp', 424, 56, 544, 6, 17, 21, ['#ffd166', '#ffb84d'], ['#232a4a'], 2);
  b.row('crate', 500, 60, 540, 7, 19, 25, RICH, ['#f4f1de'], 2);
  b.scatter('bird', 6, 60, 540, 130, 168, 12, 16, ['#f4f1de'], ['#ef476f'], 0);
  b.scatter('flag', 4, 80, 520, 452, 468, 14, 18, RICH, ['#f4f1de'], 2);
  return b.list;
}

function buildRooftopScene(rng, crowd) {
  const b = elementBag(rng);
  b.scatter('star', 18 + crowd * 2, 26, 574, 22, 170, 8, 13, ['#fff3b0', '#ffd6ff'], ['#2a1a5e'], 0);
  b.row('lantern', 96, 52, 548, 8, 16, 22, [...WARM, '#f15bb5'], COOL, 1);
  b.row('flag', 168, 48, 552, 9, 14, 18, RICH, ['#f4f1de'], 1);
  b.scatter('kite', 4, 90, 510, 220, 280, 22, 30, RICH, ['#f4f1de'], 1);
  b.scatter('balloon', 5 + crowd, 70, 530, 300, 370, 18, 25, RICH, ['#f4f1de', '#ffd166'], 1);
  b.row('crate', 478, 56, 544, 7, 20, 26, ['#6b4a8e', '#8a5aa8', '#54387a'], WARM, 2);
  b.row('jar', 420, 80, 520, 6, 14, 19, RICH, ['#f4f1de'], 2);
  b.add('sign', 300, 252, 27, '#f4f1de', '#7a2a6e', 2, '8');
  b.add('clock', 84, 252, 23, '#ffd166', '#2a1a5e', 2, '');
  b.scatter('bird', 5, 70, 530, 196, 224, 12, 16, ['#f4f1de'], ['#ffd166'], 0);
  b.scatter('plant', 4, 70, 530, 512, 524, 16, 21, ['#5a9e6f'], ['#ef476f'], 2);
  return b.list;
}

const BUILDERS = [buildHarbourScene, buildMarketScene, buildLibraryScene, buildGreenhouseScene, buildStationScene, buildRooftopScene];

export function buildSceneElements(themeIndex, seed, crowd = 0) {
  const rng = makeSeededRandom(seed);
  const elements = BUILDERS[themeIndex % BUILDERS.length](rng, crowd);
  return elements.sort((a, b2) => a.layer - b2.layer);
}

// 18-level ladder: six worlds revisited three times, diffs 5 -> 12, crowding up.
export const LEVEL_LADDER = Array.from({ length: 18 }, (_, i) => ({
  level: i + 1,
  theme: i % 6,
  tier: Math.floor(i / 6),
  diffs: Math.min(12, 5 + Math.floor(i * 0.45)),
  crowd: Math.floor(i / 3),
  parSeconds: 150 + i * 12,
  seed: 1000 + i * 7919,
}));
