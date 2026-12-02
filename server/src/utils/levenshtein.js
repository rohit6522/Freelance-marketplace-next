export function levenshtein(a = "", b = "") {
  const s1 = String(a).toLowerCase();
  const s2 = String(b).toLowerCase();
  const m = s1.length;
  const n = s2.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const curr = [i];
    for (let j = 1; j <= n; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[n];
}

export function findDidYouMean(query, candidates = []) {
  const q = String(query || "").trim().toLowerCase();
  if (q.length < 3 || candidates.length === 0) return null;

  const maxDist = q.length <= 4 ? 1 : q.length <= 8 ? 2 : 3;
  let best = null;
  let bestDist = Infinity;

  for (const raw of candidates) {
    const cand = String(raw || "").trim();
    if (!cand) continue;
    const lower = cand.toLowerCase();
    if (lower === q) return null; // Exact match already
    if (lower.includes(q)) continue;

    const d = levenshtein(q, lower);
    if (d <= maxDist && d < bestDist) {
      bestDist = d;
      best = cand;
    }
  }
  return best;
}
