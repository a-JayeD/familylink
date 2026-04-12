export function normalize(s?: string | null) {
  return (s || "").trim().toLowerCase();
}

export function similarity(a?: string | null, b?: string | null) {
  const x = normalize(a);
  const y = normalize(b);
  if (!x || !y) return 0;
  if (x === y) return 1;

  const min = Math.min(x.length, y.length);
  let prefix = 0;
  for (let i = 0; i < min; i += 1) {
    if (x[i] === y[i]) prefix += 1;
    else break;
  }
  return prefix / Math.max(x.length, y.length);
}
