// Differences as an explicit mutation list: every diff names one element and
// one fair change (polarity, presence, shape, size, position, count, colour
// with a luminance jump, or a sign/clock reading). Hit-testing reads this list.
import { makeSeededRandom } from './seeded-random.js';

const POLARITY_KINDS = new Set(['lantern', 'lamp', 'window', 'star']);
const SHAPE_KINDS = new Set(['lantern', 'sign', 'flag', 'book', 'crate', 'fish', 'wheel', 'mushroom', 'boat', 'plant', 'bird', 'window']);
const COUNT_KINDS = new Set(['bird', 'star', 'jar', 'book', 'shell', 'butterfly']);
const TEXT_KINDS = new Set(['sign', 'clock']);
const TYPE_CYCLE = ['polarity', 'presence', 'colour', 'shape', 'size', 'position', 'count', 'text', 'shape', 'presence', 'colour', 'size'];

function typesFor(element) {
  const types = ['presence', 'colour', 'size', 'position'];
  if (POLARITY_KINDS.has(element.kind)) types.push('polarity');
  if (SHAPE_KINDS.has(element.kind)) types.push('shape');
  if (COUNT_KINDS.has(element.kind) && element.s <= 20) types.push('count');
  if (TEXT_KINDS.has(element.kind)) types.push('text');
  return types;
}

function isCovered(elements, index) {
  const e = elements[index];
  for (let i = index + 1; i < elements.length; i++) {
    const o = elements[i];
    if (Math.hypot(o.x - e.x, o.y - e.y) < Math.min(e.s, o.s) * 0.72) return true;
  }
  return false;
}

export function chooseDifferences(elements, count, seed) {
  const rng = makeSeededRandom(seed * 31 + 7);
  const candidates = elements
    .map((element, index) => ({ element, index }))
    .filter(({ element, index }) => element.s >= 13 && element.x > 34 && element.x < 566 && element.y > 34 && element.y < 512 && !isCovered(elements, index));
  const shuffled = rng.shuffle(candidates);
  const chosen = [];
  // Greedy spread: prefer candidates far from already-chosen diffs (quadrants
  // and depth layers all get hunted), while cycling the mutation type mix.
  while (chosen.length < count && shuffled.length) {
    let bestAt = 0, bestScore = -Infinity;
    const wanted = TYPE_CYCLE[chosen.length % TYPE_CYCLE.length];
    shuffled.forEach((cand, at) => {
      const nearest = chosen.length
        ? Math.min(...chosen.map((c) => Math.hypot(c.element.x - cand.element.x, c.element.y - cand.element.y)))
        : 300;
      const typeBonus = typesFor(cand.element).includes(wanted) ? 130 : 0;
      const score = nearest + typeBonus + rng.range(0, 60);
      if (score > bestScore) { bestScore = score; bestAt = at; }
    });
    const [pick] = shuffled.splice(bestAt, 1);
    if (chosen.some((c) => Math.hypot(c.element.x - pick.element.x, c.element.y - pick.element.y) < 74) && shuffled.length > count) continue;
    chosen.push(pick);
  }
  return chosen.map(({ element, index }, i) => {
    const allowed = typesFor(element);
    let type = TYPE_CYCLE[i % TYPE_CYCLE.length];
    if (!allowed.includes(type)) type = allowed[i % allowed.length];
    const mutation = {
      id: i, index, kind: element.kind, type,
      x: element.x, y: element.y, r: Math.max(30, element.s * 1.55),
      found: false, difficulty: i + 1,
      dx: 0, dy: 0, scale: 1, label: element.label,
    };
    if (type === 'size') mutation.scale = element.s > 24 ? 0.6 : 1.5;
    if (type === 'position') { mutation.dx = element.x < 300 ? 46 : -46; mutation.dy = element.y < 270 ? 30 : -30; }
    if (type === 'count') { mutation.dx = element.x < 300 ? 44 : -44; mutation.dy = 26; }
    if (type === 'text') mutation.label = String((Number(element.label || '2') + 3) % 10);
    return mutation;
  });
}

export function mutationsByIndex(mutations) {
  return new Map(mutations.map((m) => [m.index, m]));
}

// A click lands on a diff if it is near the element on either panel; count and
// position diffs accept both the original and the moved/extra spot.
export function diffAtPoint(mutations, x, y) {
  let best = null, bestDist = Infinity;
  for (const m of mutations) {
    if (m.found) continue;
    const spots = [[m.x, m.y]];
    if (m.type === 'count' || m.type === 'position') spots.push([m.x + m.dx, m.y + m.dy]);
    for (const [sx, sy] of spots) {
      const d = Math.hypot(x - sx, y - sy);
      if (d <= m.r && d < bestDist) { best = m; bestDist = d; }
    }
  }
  return best;
}

const TYPE_WORDS = {
  polarity: 'gone dark', presence: 'vanished', shape: 'changed shape', size: 'changed size',
  position: 'moved', count: 'one too many', colour: 'changed colour', text: 'reads differently',
};
export function describeMutation(mutation) {
  return `the ${mutation.kind} ${TYPE_WORDS[mutation.type] || 'changed'}`;
}

export function quadrantName(mutation) {
  const ns = mutation.y < 270 ? 'top' : 'bottom';
  const ew = mutation.x < 300 ? 'left' : 'right';
  return `${ns}-${ew}`;
}
