export function hash(text) {
  let state = 2166136261;
  for (const char of String(text)) state = Math.imul(state ^ char.codePointAt(0), 16777619);
  return state >>> 0;
}

export function random(seed) {
  let state = hash(seed) || 1;
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
  return {
    next,
    between: (lo, hi) => lo + (hi - lo) * next(),
    integer: (lo, hi) => Math.floor(lo + (hi - lo + 1) * next()),
    pick: values => values[Math.floor(next() * values.length)]
  };
}
