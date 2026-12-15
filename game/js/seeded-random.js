// Seeded PRNG: same seed always builds the same scene and the same differences,
// so a level (and the daily hunt) is byte-identical on every machine.
export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  const nextFloat = () => {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  return {
    float: nextFloat,
    range: (lo, hi) => lo + nextFloat() * (hi - lo),
    int: (lo, hi) => lo + Math.floor(nextFloat() * (hi - lo + 1)),
    pick: (list) => list[Math.floor(nextFloat() * list.length)],
    chance: (p) => nextFloat() < p,
    fork: (salt) => makeSeededRandom((state ^ Math.imul(salt + 1, 2654435761)) >>> 0),
    shuffle(list) {
      const out = list.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
  };
}

export function hashStringToSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function dailySeedFor(date) {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  return hashStringToSeed(`lantern-ledger-daily-${key}`);
}
