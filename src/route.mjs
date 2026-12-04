// Shortest walk between two starts on a traced map layout, worked out at build time.
// The traced path is filled even-odd onto a 1-unit grid; ground units walk on filled cells.
// Dijkstra on 8 neighbours finds the path, then it is pulled tight with line-of-sight checks,
// so its length is close to the true any-angle shortest walk.
const W = 262, H = 266;

const rasterize = (rings) => {
  const g = new Uint8Array(W * H);
  const edges = rings.flatMap((r) => r.map((p, i) => [p, r[(i + 1) % r.length]]));
  for (let y = 0; y < H; y++) {
    const cy = y + 0.5, xs = [];
    for (const [[x1, y1], [x2, y2]] of edges) if ((y1 > cy) !== (y2 > cy)) xs.push(x1 + ((cy - y1) * (x2 - x1)) / (y2 - y1));
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.max(0, Math.ceil(xs[k] - 0.5)); x < W && x + 0.5 <= xs[k + 1]; x++) g[y * W + x] = 1;
  }
  return g;
};

// Keep only cells with walkable cells on all four sides, so the route does not squeeze through trace slivers.
const erode = (g) => { const e = new Uint8Array(W * H); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; e[i] = g[i] && g[i - 1] && g[i + 1] && g[i - W] && g[i + W]; } return e; };

const nearestOpen = (g, x, y) => {
  let best = -1, bd = Infinity;
  for (let i = 0; i < g.length; i++) if (g[i]) { const d = ((i % W) + 0.5 - x) ** 2 + (Math.floor(i / W) + 0.5 - y) ** 2; if (d < bd) { bd = d; best = i; } }
  return best;
};

const dijkstra = (g, s, t) => {
  const dist = new Float64Array(W * H).fill(Infinity), prev = new Int32Array(W * H).fill(-1);
  const heap = [[0, s]];
  const push = (n) => { heap.push(n); let i = heap.length - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  dist[s] = 0;
  while (heap.length) {
    const [d, i] = pop();
    if (d > dist[i]) continue;
    if (i === t) break;
    const x = i % W, y = (i - x) / W;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const j = ny * W + nx;
      if (!g[j] || (dx && dy && (!g[y * W + nx] || !g[ny * W + x]))) continue;
      const nd = d + (dx && dy ? Math.SQRT2 : 1);
      if (nd < dist[j]) { dist[j] = nd; prev[j] = i; push([nd, j]); }
    }
  }
  if (dist[t] === Infinity) return null;
  const cells = [];
  for (let i = t; i !== -1; i = prev[i]) cells.push(i);
  return cells.reverse().map((i) => [(i % W) + 0.5, Math.floor(i / W) + 0.5]);
};

const sees = (g, [x1, y1], [x2, y2]) => {
  const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 4);
  for (let k = 0; k <= n; k++) { const x = Math.floor(x1 + ((x2 - x1) * k) / n), y = Math.floor(y1 + ((y2 - y1) * k) / n); if (!g[y * W + x]) return false; }
  return true;
};

const pull = (g, pts) => {
  const out = [pts[0]];
  let i = 0;
  while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !sees(g, pts[i], pts[j])) j--; out.push(pts[j]); i = j; }
  return out;
};

// Returns { points, length } in map units, or null when the two starts are not joined by traced ground.
export const groundRoute = (rings, a, b) => {
  const base = rasterize(rings);
  for (const g of [erode(base), base]) {
    const s = nearestOpen(g, a[0], a[1]), t = nearestOpen(g, b[0], b[1]);
    if (s < 0 || t < 0) continue;
    const cells = dijkstra(g, s, t);
    if (!cells) continue;
    const pts = [a, ...pull(g, cells), b];
    const length = pts.reduce((acc, p, k) => (k ? acc + Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0), 0);
    return { points: pts.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]), length };
  }
  return null;
};
