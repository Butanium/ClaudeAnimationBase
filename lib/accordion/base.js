// acc_base.js: the players' notes as functions of time, and drawing helpers shared by the cast and the set.
const AC = (() => {
  // ---- the score ----
  // On[who]: distinct onsets [t, highest midi, dur, lowest midi], ascending.
  const On = {};
  for (const who in TL.n) {
    const L = [...TL.n[who]].sort((a, b) => a[0] - b[0]), out = [];
    for (const [t, m, d] of L) { const p = out[out.length - 1]; if (p && t - p[0] < .02) { p[1] = Math.max(p[1], m); p[2] = Math.max(p[2], d); p[3] = Math.min(p[3], m); } else out.push([t, m, d, m]); }
    On[who] = out;
  }
  // index of the last onset at or before t (-1: none yet)
  const at = (who, t) => { const L = On[who]; let a = 0, b = L.length; while (a < b) { const m = (a + b) >> 1; if (L[m][0] <= t) a = m + 1; else b = m; } return a - 1; };
  const since = (who, t) => { const i = at(who, t); return i < 0 ? 99 : t - On[who][i][0]; };
  const until = (who, t) => { const i = at(who, t) + 1; return i >= On[who].length ? 99 : On[who][i][0] - t; };
  const hit = (who, t, k = 8) => Math.exp(-since(who, t) * k);               // 1 on each note, then decays
  // a note that runs into the next one never lets go in between, else everything drawn from it twitches for one frame
  const held = (who, t, rel = .08) => { const i = at(who, t); if (i < 0) return 0; const L = On[who], a = t - L[i][0], d = L[i][2], b = i > 0 ? t - L[i - 1][0] - L[i - 1][2] : 9, tail = b < 0 ? 1 : Math.max(0, 1 - b / rel); return a < d ? (i > 0 && b - a < .07 ? 1 : Math.max(tail, Math.min(1, .4 + 7 * a))) : Math.max(tail, 1 - (a - d) / rel, 0); };
  // glides from the previous note's value to this one's: f(onset, index) -> number
  const glide = (who, t, f, tau = .09, rest = 0) => {
    const i = at(who, t); if (i < 0) return rest;
    const v = f(On[who][i], i), p = i > 0 && On[who][i][0] - On[who][i - 1][0] < 1 ? f(On[who][i - 1], i - 1) : rest, a = t - On[who][i][0];
    const x = lerp(p, v, easeOut(a / tau)), quiet = a - On[who][i][2] - .12;
    return quiet > 0 ? lerp(x, rest, ease(quiet / .35)) : x;
  };
  // the pulse of the song in eighths, counted from the first bar of the tune (it keeps time through the accelerando)
  let T0 = null; const ph = t => { T0 ??= at('tick', TL.sec.tune + .02); const L = On.tick, i = at('tick', t); if (i < 0) return -T0 - 1; const a = L[i][0], b = i + 1 < L.length ? L[i + 1][0] : a + .23; return i - T0 + Math.min(1, (t - a) / (b - a)); };
  const sw = (t, n = 2, off = 0) => Math.sin((ph(t) + off) / n * Math.PI);     // swings once each way every 2n eighths
  // ---- shapes ----
  // closed smooth outline through a few points
  const blob = (P, n = 5) => { const o = [], N = P.length; for (let i = 0; i < N; i++) { const a = P[(i - 1 + N) % N], b = P[i], c = P[(i + 1) % N], d = P[(i + 2) % N]; for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u; o.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3))); } } return o; };
  const mir = P => P.concat([...P].reverse().map(([x, y]) => [-x, y]));       // right half (top to bottom or back) -> whole
  const J = .7, K = .6, k = v => Math.max(.28, v * K);                          // K: one knob for every outline's weight
  const jt = P => P.map(([x, y]) => [x + jit(J), y + jit(J)]);
  const solid = (P, col, sw = 1.5, ink = PAL.ink) => paint(jt(P), { wash: col, ink, sw: k(sw) });
  const flat = (P, col) => paint(P, { wash: col, ink: null });
  const soft = (P, col, op = 110) => paint(P, { fill: col, fillOp: op, bleed: .05, tex: .6, border: .4, ink: null });
  const line = (P, sw = 1, col = PAL.ink, c = .5) => inkLine(P, k(sw) * 1.25, col, 'ink', c);
  const tube = (P, w0, w1, col, sw = 1.3) => paint(ribbon(P, w0, w1), { wash: col, ink: PAL.ink, sw: k(sw) });
  // a bent limb: shoulder a, hand b, bend = how far the elbow sticks out (signed), as a tube with a round hand
  const limb = (a, b, bend, w, col, hand = 0, handCol = PAL.cream) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], m = [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend];
    tube([a, m, b], w, w * .85, col, 1.2);
    if (hand) solid(ellPts(b[0], b[1], hand, hand, 14), handCol, 1.2);
  };
  // a round cartoon eye. o: lx, ly (-1..1), shut 0..1 (1 = a closed line), lid (0..1 heavy upper lid), lidCol, pr (pupil size), happy
  const eye = (x, y, r, o = {}) => {
    const shut = clamp(o.shut || 0);
    if (shut > .75) { line(o.happy ? [[x - r * .85, y + r * .3], [x, y - r * .45], [x + r * .85, y + r * .3]] : [[x - r * .85, y], [x, y + r * .35], [x + r * .85, y]], 1.5); return; }
    const ry = r * 1.12 * (1 - shut * .85), pr = r * (o.pr ?? .46);
    solid(ellPts(x, y, r, ry, 20), o.white || '#FFF8E8', 1.3);
    const px = x + clamp(o.lx || 0, -1, 1) * (r - pr) * .86, py = y + clamp(o.ly || 0, -1, 1) * (ry - pr) * .8, pry = Math.min(pr * 1.15, ry * .8);
    flat(ellPts(px, py, pr, pry, 14), PAL.ink);
    if (shut < .4) flat(ellPts(px - pr * .32, py - pry * .4, pr * .3, pr * .34, 8), '#FFF8E8');
    if (o.lid) { const P = [], a = Math.asin(clamp(1 - 2 * o.lid, -1, 1)); for (let i = 0; i <= 12; i++) { const q = lerp(-Math.PI - -a, -a, i / 12); P.push([x + Math.cos(q) * r * 1.06, y + Math.sin(q) * ry * 1.06]); } if (o.lid < .97) solid(P, o.lidCol || PAL.ochre, 1.2); }
  };
  const blink = (t, seed) => { const p = (t * .8 + seed * 1.37) % 3.1; return p < .1 ? 1 : 0; };
  return { On, at, since, until, hit, held, glide, ph, sw, blob, mir, solid, flat, soft, line, tube, limb, eye, blink };
})();
