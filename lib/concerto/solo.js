// horn_solo.js: the horn of the kitchen shelf, seen from near: cut out of a cardboard box and painted gold, until he gets round.
// SOLO.horn(x, y, s, o): (x, y) = between his feet, s = scale (1 = ~300 px tall). Options:
//   turn     angle in radians: 0 front, PI/2 edge on (a line), PI his back (raw box, printed)
//   dmg      0..4, how much he has been interrupted (0 new, 1 folded, 2 + corner, 3 + bell over his eyes, 4 litter); may be fractional
//   round    0..1, how far his own breath has got: mouthpiece, coil, face, valves, bell, feet
//   up       0..1 standing, blow 0..1, face { lx, ly, shut, lid }, brow, sad, hL, hR hands (local), sheet 0..1, long, tie, step, open (mouth)
const SOLO = (() => {
  const { blob, solid, flat, soft, line, tube, limb, eye } = AC, K = .6;
  const C = { raw: '#C2925A', rawLt: '#DDB47C', rawDk: '#80552D', edge: '#5E3B1E', paint: '#E9AE33', paintLt: '#F6C85A', paintDk: '#C98B22', tape: '#E8DDB8', red: '#D9432F', redDk: '#8F231C', redLt: '#F4765C', cream: '#FFF3DC' };
  const BR = ['#5A2E12', '#A0601C', '#D8942B', '#F3BF4C', '#FFE08A', '#FFF8DC'];        // brass from its dark edge to its light
  const LIGHT = [-.55, -.83];
  // ---------- folds: beyond a crease the card is squeezed (c < 1) or lies face down over the rest (c < 0) ----------
  const FOLDS = [
    { at: 1, p: [62, 0], n: [.97, -.24], c: .55, sk: .34, sh: -.22 },                    // the jig's draught: the bell side bends back
    { at: 2, p: [-46, 44], n: [-.78, .62], c: -.75, sk: .1, sh: .1 },                    // a corner turned over
    { at: 3, p: [80, 0], n: [.8, -.6], c: -1.0, sk: -.98, sh: 0 },                      // the bell, over his eyes
    { at: 4, p: [0, 14], n: [.1, -1], c: .62, sk: -.3, sh: -.3 },                        // the waist
  ];
  function folds(dmg, un) {
    const out = [];
    for (const f of FOLDS) { let k = clamp(dmg - f.at + 1) * (1 - un); if (f.at === 1) k *= 1 - clamp(dmg - 2); if (k > .01) { const m = Math.hypot(...f.n); out.push({ p: f.p, n: [f.n[0] / m, f.n[1] / m], c: lerp(1, f.c, k), sk: f.sk * k, sh: f.sh * k }); } }
    return out;
  }
  const side = (f, q) => (q[0] - f.p[0]) * f.n[0] + (q[1] - f.p[1]) * f.n[1];
  const bend = (f, q) => { const d = side(f, q); return d <= 0 ? q : [q[0] + f.n[0] * d * (f.c - 1) - f.n[1] * d * f.sk, q[1] + f.n[1] * d * (f.c - 1) + f.n[0] * d * f.sk]; };
  const cut = (P, f, s) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], da = side(f, a) * s, db = side(f, b) * s; if (da >= 0) o.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) o.push([0, 1].map(j => lerp(a[j], b[j], da / (da - db)))); } return o; };
  // every piece of a shape between the creases, bent, with its shade and whether it lies face down
  const pieces = (P, F) => { let L = [{ P, sh: 0, over: false }]; for (const f of F) L = L.flatMap(q => [{ ...q, P: cut(q.P, f, -1) }, { P: cut(q.P, f, 1).map(p => bend(f, p)), sh: q.sh + f.sh, over: f.c < 0 ? !q.over : q.over }].filter(z => z.P.length > 2)); return L; };
  const warp = (P, F) => P.map(q => F.reduce((p, f) => bend(f, p), q));
  const dense = (P, step = 7) => { const o = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) o.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } return o; };
  const tone = (c, sh) => sh < 0 ? mixCol(c, '#3B2036', -sh) : mixCol(c, '#FFE9B8', sh);

  // ---------- his shapes (local: 0, 0 = the middle of the coil) ----------
  const arc = (r, a0, a1, n = 44) => { const o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([Math.cos(a) * r, Math.sin(a) * r]); } return o; };
  const LEAD = through([[-40, -104], [-60, -103], [-75, -88], [-72, -68], [-52, -46]], 6), A0 = -2.42;
  const RING = arc(66, A0, A0 + TAU * 1.04, 62), NECK = through([[4, 66], [44, 62], [80, 42], [104, 8], [113, -32], [118, -54]], 7), NWID = u => u < .87 ? lerp(22, 47, (u / .87) ** 2) : lerp(47, 56, (u - .87) / .13);
  const bell = g => { const bx = 122, by = -62, R = 60 * g; return { bx, by: by - 18 * g, rx: R * 1.04, ry: 27 * g, side: through([[bx - 29, by + 34], [bx - 31, by + 18], [bx - R * .66, by + 4], [bx - R * 1.0, by - 14 * g]], 5).concat([[bx - R * 1.02, by - 20 * g], [bx + R * 1.02, by - 20 * g]], through([[bx + R * 1.0, by - 12 * g], [bx + R * .6, by + 1], [bx + 19, by + 17], [bx + 11, by + 38]], 5)) }; };
  const wid = (path, w) => path.map((_, i) => typeof w === 'function' ? w(i / (path.length - 1)) : w);
  // a band along a path: widths per point, pushed sideways by off * width toward the light
  function band(path, W, wk, off) {
    const n = path.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, lit = nx * LIGHT[0] + ny * LIGHT[1], c = W[i] / 2 * off(i) * lit, w = W[i] / 2 * wk(i); L.push([path[i][0] + nx * (c + w), path[i][1] + ny * (c + w)]); R.push([path[i][0] + nx * (c - w), path[i][1] + ny * (c - w)]); }
    return L.concat(R.reverse());
  }
  // brass: the light opens along the tube as k(i) goes from 0 (flat paint) to 1
  function brass(path, W, k, F, seed) {
    const mean = k(path.length >> 1), G = p => warp(p, F);
    const wv = path.length > 60 ? TAU / 60 : .1, wave = i => .72 + .28 * Math.sin(i * wv * 5 + seed) * Math.sin(i * wv * 2 + seed * 2);
    flat(G(band(path, W, () => 1, () => 0)), mixCol(C.paint, BR[0], clamp(mean * 3)));
    flat(G(band(path, W, i => 1 - .10 * k(i), i => .06 * k(i))), mixCol(C.paint, BR[1], clamp(mean * 2)));
    flat(G(band(path, W, i => 1 - .26 * k(i), i => .16 * k(i))), mixCol(C.paint, BR[2], mean));
    if (k(0) + mean + k(path.length - 1) < .02) return;
    flat(G(band(path, W, i => .13 * k(i), i => -.80)), '#A98CB4');                                     // the blue hall, along the dark side
    flat(G(band(path, W, i => .52 * k(i) * wave(i), i => .34)), BR[3]);
    flat(G(band(path, W, i => .30 * k(i) * wave(i), i => .46)), BR[4]);
    flat(G(band(path, W, i => .11 * k(i) * wave(i), i => .54)), BR[5]);
  }
  // a dome or a disc of brass
  function dome(x, y, rx, ry, k, F, base) {
    const L = [[1, 0, BR[1]], [.93, .05, BR[2]], [.78, .15, BR[3]], [.50, .30, '#FBD06A'], [.26, .42, BR[4]], [.09, .52, BR[5]]];
    flat(warp(ellPts(x, y, rx, ry, 34), F), mixCol(base, L[0][2], k));
    if (k > .01) for (const [m, o, c] of L.slice(1)) flat(warp(ellPts(x + LIGHT[0] * rx * o, y + LIGHT[1] * ry * o, rx * lerp(m > .7 ? 1 : 0, m, m > .7 ? k : ease(k)), ry * lerp(m > .7 ? 1 : 0, m, m > .7 ? k : ease(k)), 30), F).map(p => p), mixCol(base, c, k));
  }

  function hand(x, y, palm, col, ka) {
    if (palm == null) { solid(ellPts(x, y, 10, 10, 16), col, 1.2); if (ka > .5) flat(ellPts(x + 2.5, y + 3.5, 6, 4.5, 12), '#DDD0C8'); return; }
    const w = Math.cos(palm * Math.PI), k = Math.max(.16, Math.abs(w)), over = w < 0;                                    // edge on in the middle, then the other side
    push(); translate(x, y); scale(k * (over ? -1 : 1), 1); for (let i = 0; i < 4; i++) solid(ribbon([[-7 + i * 4.8, -4], [-8.5 + i * 5.6, -13 - [0, 3, 3, 0][i]], [-9 + i * 6, -19 - [0, 4, 4, 0][i]]], 5.4, 4.8), col, .9); solid(ribbon([[8, 2], [14, -3], [18, -9]], 6, 5), col, .9); solid(ellPts(0, 2, 11, 11, 18), col, 1.1); flat(ellPts(0, -3, 8, 6, 14), col);
    if (over) { line([[-6, 0], [0, 3], [7, -1]], .6, '#B9A7A0'); line([[-4, 6], [1, 4], [5, 7]], .5, '#B9A7A0'); } else { for (let i = 0; i < 3; i++) line([[-4 + i * 4, -4], [-4.5 + i * 4.3, 2]], .5, '#CDBDB6', 0); } flat(ellPts(3, 8, 6, 3, 12), '#DDD0C8'); pop();
  }
  // his glove, large: p 0 = the back of it, 1 = turned over. lit 0..1: warm light from the right
  function glove(p, lit = 0) {
    const w = Math.cos(p * Math.PI), k = Math.max(.2, Math.abs(w)), over = w < 0, thick = 34 * (1 - Math.abs(w)), wh = mixCol('#C9CBE6', '#FFF6E2', lit), sd = mixCol('#8E90BE', '#D9B79A', lit), dk = mixCol('#5C5F96', '#A9785E', lit);
    const F = [[-74, -96, -98, -238, 27], [-26, -112, -34, -290, 29], [26, -108, 34, -278, 28], [70, -84, 92, -210, 25]], T = [[82, 30], [128, -8], [168, -70], [176, -98]], m = over ? -1 : 1, X = P => P.map(([a, b]) => [a * k * m + thick * .5 * m * 0, b]);
    const fing = F.map(([a, b, c, d, r]) => { const S = []; for (let i = 0; i <= 10; i++) { const q = Math.PI + i / 10 * Math.PI; S.push([c + Math.cos(q) * r, d + Math.sin(q) * r]); } return X([[a - r - 3, b + 60], ...S, [a + r + 3, b + 60]]); }), th = X(ribbon(T, 74, 50).concat()), tip = X(ellPts(176, -98, 25, 27, 18)), palm = X(blob([[-104, -60], [-60, -108], [0, -120], [60, -104], [100, -50], [98, 40], [66, 104], [0, 118], [-66, 104], [-104, 30]], 5)), cuff = X(rrPts(-76, 86, 152, 66, 20));
    boilSeed('glove'); const all = [cuff, ...fing, th, tip, palm]; for (const P of all) paint(P.map(([a, b]) => [a + thick * m * .4, b + 3]), { wash: dk, ink: PAL.ink, sw: 2.6 }); for (const P of all) paint(P, { wash: wh, ink: PAL.ink, sw: 2.6 }); for (const P of all) flat(P, wh);
    const L = (P, s, c) => line(X(P), s, c); flat(X(blob([[-96, 20], [-60, 60], [0, 78], [60, 62], [94, 20], [88, 60], [58, 98], [0, 110], [-58, 98]], 5)), sd);                                                        // the light comes from above
    for (const [a, b, c, d, r] of F) { flat(X(ribbon([[a + r * .55, b + 20], [lerp(a, c, .5) + r * .6, (b + d) / 2], [c + r * .55, d + 6]], 13, 7)), sd); flat(X(ribbon([[a - r * .5, b + 10], [lerp(a, c, .5) - r * .5, (b + d) / 2], [c - r * .45, d + 2]], 8, 5)), '#FFFFFF'); }
    for (const x of [-50, 0, 48]) L([[x, -96], [x * 1.02, -76]], 2.2, dk); if (!over) for (const x of [-42, 0, 42]) flat(X(ribbon([[x * 1.05, -64], [x, -20], [x * .9, 26]], 7, 5)), dk); else { L([[-84, -20], [-30, 6], [50, -22]], 2, dk); L([[-70, 30], [-10, 26], [46, 4]], 1.8, dk); L([[50, -40], [20, 20], [34, 84]], 2.2, dk); flat(X(ellPts(62, 34, 24, 38, 20, 0, .3)), mixCol(wh, '#FFFFFF', .5)); }
    solid(X(rrPts(-80, 100, 160, 34, 14)), wh, 1.8); if (!over) solid(ellPts(0, 117, 8 * k, 8, 14), mixCol('#7E86B0', SOLO.BR[3], lit), 1.4);
  }
  // from the side, when he has one: three turns of tube one behind another, the bell coming forward, one eye
  function profile(x, y, s, o = {}) {
    push(); translate(x + (o.dx || 0) * s, y + (o.dy || 0) * s); if (o.rot) rotate(o.rot); scale(s * (o.flip ? -1 : 1), s); const cy = -126, one = () => 1, st = o.step || 0, rs = p => boilSeed('prof' + p);
    rs('legs'); for (const l of [-1, 1]) { const ph = st + (l > 0 ? .5 : 0), sx = Math.sin(ph * TAU) * 26, up = Math.max(0, Math.cos(ph * TAU)) * 14, f = [2 + sx, -4 - up]; tube([[2, cy + 62], [6 + sx * .6, cy * .34 - up * .6], f], 11, 9, '#2B2233', 1.2); solid(blob([[f[0] - 11, f[1] + 3], [f[0] - 5, f[1] - 11], [f[0] + 20, f[1] + 3]], 5), '#2B2233', 1.3); line([[f[0], f[1] - 5], [f[0] + 9, f[1] - 3]], 1.6, '#E9E4F4', 0); }
    translate(0, cy); const oval = (cx, rx) => { const P = []; for (let i = 0; i <= 62; i++) { const a = -2.4 + i / 60 * TAU; P.push([cx + Math.cos(a) * rx, Math.sin(a) * 66]); } return P; };
    rs('bell'); const B = through([[-4, 62], [-34, 44], [-50, 6], [-52, -34]], 7); paint(band(B, wid(B, u => lerp(24, 50, u * u)), one, () => 0), { ink: PAL.ink, sw: 1.3 }); brass(B, wid(B, u => lerp(22, 48, u * u)), one, [], 3); solid(ellPts(-54, -46, 60, 22, 32, 0, -.12), BR[4], 1.3); flat(ellPts(-54, -45, 51, 17, 30, 0, -.12), BR[2]); flat(ellPts(-52, -43, 36, 11, 24, 0, -.12), '#54260F');
    rs('coils'); for (const cx of [-19, 0, 19]) { const P = oval(cx, 17); paint(band(P, wid(P, 24), one, () => 0), { ink: PAL.ink, sw: 1.3 }); brass(P, wid(P, 23), one, [], cx); }
    rs('face'); solid(ellPts(27, -2, 17, 46, 26), BR[1], 1.2); flat(ellPts(26, -4, 15, 43, 26), BR[2]); flat(ellPts(24, -10, 11, 33, 22), BR[3]); flat(ellPts(22, -20, 6, 16, 16), BR[4]); const f = o.face || {}; eye(31, -10, 11, { lid: .4, lidCol: '#C98A2A', ...f }); line([[21, -30], [31, -34], [41, -28]], 2); line(o.smile ? [[32, 21], [38, 24], [43, 18]] : [[32, 22], [42, 22]], 1.6);
    rs('pipe'); const L = through([[8, -62], [12, -88], [30, -100], [46, -96]], 6); paint(band(L, wid(L, 14), one, () => 0), { ink: PAL.ink, sw: 1.2 }); brass(L, wid(L, 12), one, [], 1); solid([[44, -106], [58, -110], [58, -84], [44, -89]], BR[4], 1.2);
    rs('tie'); solid(blob([[24, 53], [44, 40], [50, 58], [44, 76], [24, 63]], 4), C.red, 1.4); flat(blob([[28, 59], [47, 62], [43, 73], [28, 63]], 4), C.redDk); for (const [a, b] of [[38, 52], [42, 63]]) flat(ellPts(a, b, 3, 3, 8), C.cream); solid(ellPts(24, 58, 8, 9, 12), C.redDk, 1.2);
    rs('arm'); const hd = o.hand || [18 + 14 * Math.sin((st + .5) * TAU), 82]; limb([0, 22], hd, -.18, 11, BR[2], 0); flat(ellPts(0, 22, 5, 5, 10), BR[2]); hand(hd[0], hd[1], null, '#FFF8EC', 1); pop();
  }

  function horn(x, y, s, o = {}) {
    const rd = clamp(o.round || 0), up = o.up ?? 1, h = lerp(-4, 46, up), dmg = o.dmg || 0, un = ease(clamp(rd * 1.5)), F = folds(dmg, un), key = 'solo' + (o.key || '');
    const kAt = q => ease(clamp((rd * 1.22 - q) / .22)), a = o.turn || 0, cs = Math.cos(a), sn = Math.sin(a), thick = lerp(13, 26, rd) * Math.abs(sn), edge = 1 - kAt(.45), bl = o.blow || 0, g = 1 + bl * .16;
    const rs = p => boilSeed(key + p), Bl = bell(g), cy = -80 - h;
    push(); translate(x + (o.dx || 0) * s, y + (o.dy || 0) * s); if (o.rot) rotate(o.rot); const q = o.sq || 0; scale(s * (o.flip ? -1 : 1) * (1 + q * .6), s * (1 - q));
    // ---- edge on: he is a line ----
    if (Math.abs(cs) < .16 && rd < .5) {
      rs('side'); const w = 7, top = cy - 116, bot = cy + 78, bow = dmg * 7, P = [[bow * .4, top], [bow, lerp(top, bot, .4)], [-bow * .6, lerp(top, bot, .7)], [0, bot]];
      for (const l of [-1, 1]) tube([[l * 2, bot - 8], [l * 3, bot * .4], [l * 3, -3]], 5, 5, C.rawDk, .9);
      solid(ribbon(P, w * 2, w * 2), C.raw, 1.4); const T = through(P, 7); for (let i = 1; i < T.length - 1; i++) line([[T[i][0] - w * .8, T[i][1] - 4], [T[i][0] + w * .8, T[i][1] + 4]], .7, C.edge, 0);
      line(T.map(p => [p[0] - w, p[1]]), 1.6, C.paint); solid(rectPts(-w - 3, cy + 46, 2 * w + 6, 24), C.red, 1.2); for (const l of [-1, 1]) solid(blob([[l * 3 - 7, 0], [l * 3, -9], [l * 3 + 7, 0]], 4), C.raw, 1); pop(); return;
    }
    const back = cs < 0 && rd < .5; scale(Math.abs(cs) < .16 ? .16 * Math.sign(cs || 1) : cs, 1);
    const st = o.step || 0, legK = kAt(.86);
    // ---- legs: strips of card on split pins, later legs ----
    if (up > .1) { rs('legs'); for (const l of [-1, 1]) { const lift = Math.max(0, l * st) * 18, foot = [l * 23 + l * dmg * 2, -4 - lift], knee = [l * (22 + dmg * 5) + (l > 0 ? -dmg * 4 : 0), cy * .34 - lift * .5]; tube([[l * 20, cy + 60], knee, foot], 11, 9, mixCol(C.raw, '#2B2233', legK), 1.2); if (legK > .1) line([[l * 20 - 2, cy + 66], [knee[0] - 2, knee[1]], [foot[0] - 2, foot[1] - 10]], 1.2 * legK, '#8C86A8'); const sh = blob([[foot[0] - 14 + l * 6, foot[1] + 3], [foot[0] + l * 3, foot[1] - 11], [foot[0] + 16 + l * 6, foot[1] + 3]], 5); solid(sh, mixCol(C.rawLt, '#2B2233', legK), 1.3); if (legK > .1) line([[foot[0] - 4 + l * 6, foot[1] - 5], [foot[0] + 4 + l * 6, foot[1] - 6]], 1.6 * legK, '#E9E4F4', 0); } }
    push(); translate(0, cy);
    const m = lerp(7, 1.5, edge < 1 ? 1 - edge : 0) , ringW = 24;
    // the silhouette: every part grown by the margin of card the painter left
    const parts = [band(LEAD, wid(LEAD, 11 + 2 * m), () => 1, () => 0), ellPts(0, 0, 78 + m, 78 + m, 48), band(NECK, wid(NECK, u => NWID(u) + 2 * m), () => 1, () => 0), dense(Bl.side.map(([a, b]) => [Bl.bx + (a - Bl.bx) * (1 + m / 60), b + (b > Bl.by ? 0 : -m)])), ellPts(Bl.bx, Bl.by, Bl.rx + m, Bl.ry + m, 40), dense(rectPts(lerp(-27 - m, -20, kAt(.42)), lerp(-101 - m, -88, kAt(.42)), lerp(54 + 2 * m, 42, kAt(.42)), 40)), dense([[-50, -112], [-33, -118], [-31, -91], [-49, -95]].map(([a, b]) => [-41 + (a + 41) * (1 + m / 20), -104 + (b + 104) * (1 + m / 20)]))];
    if (edge > .02 && !back) { rs('thick'); for (const P of parts) paint(warp(P, F).map(([a, b]) => [a + 6 * edge, b + 6 * edge]), { wash: C.edge, ink: PAL.ink, sw: 1 }); }
    rs('ink'); for (const P of parts) paint(warp(P, F), { wash: C.raw, ink: PAL.ink, sw: 1.15 });
    const all = parts.map(P => pieces(P, F));
    rs('card'); for (const L of all) for (const z of L) if (!z.over) flat(z.P, tone(back ? C.raw : mixCol(C.rawLt, BR[0], kAt(.4)), z.sh));
    if (back) {   // the box he was: arrows, a glass, a strip of tape
      rs('print'); const pr = '#7A4722', W0 = P => warp(P, F); for (let i = 0; i < 11; i++) { const fx = -70 + i * 14, fy = Math.sqrt(Math.max(0, 74 * 74 - fx * fx)); if (fy > 12) line(W0([[fx, -fy + 5], [fx + .6, 0], [fx, fy - 5]]), .3, '#B6864F', 0); }
      for (const ax of [-46, -22]) flat(W0([[ax - 11, -10], [ax, -34], [ax + 11, -10], [ax + 4.2, -10], [ax + 4.2, 20], [ax - 4.2, 20], [ax - 4.2, -10]]), pr); flat(W0(rectPts(-60, 25, 52, 5.5)), pr);
      flat(W0([[14, -36], [52, -36], [49, -16], [40, -3], [36, 0], [36, 20], [47, 25], [47, 30.5], [19, 30.5], [19, 25], [30, 20], [30, 0], [26, -3], [17, -16]]), pr); flat(W0([[36, -36], [41, -36], [35, -25], [41, -21], [31, -8], [34, -19], [28, -23]]), C.raw);   // this way up; and a glass, already cracked
      flat(warp(rectPts(-84, 40, 150, 17), F), C.tape); for (const [bx, by] of [[-20, 62], [20, 62]]) flat(ellPts(bx, by, 4, 4, 10), C.paintDk); pop(); pop(); return;
    }
    // ---- paint, or brass ----
    const sh = (P, c) => { for (const z of pieces(P, F)) if (!z.over) flat(z.P, tone(c, z.sh)); };
    rs('lead'); if (rd <= 0) sh(band(LEAD, wid(LEAD, 11), () => 1, () => 0), C.paint); else brass(LEAD, wid(LEAD, 12), i => kAt(.02 + .10 * i / LEAD.length), F, 1);
    { const k0 = kAt(0), M = (a, b) => dense([[-50 + a, -112 + b], [-33 - a, -118 + b], [-31 - a, -91 - b], [-49 + a, -95 - b]]); sh(M(0, 0), mixCol(C.paintLt, BR[1], k0)); if (k0 > .01) { flat(warp(M(1.5, 2 * k0), F), BR[2]); flat(warp(M(3, 5), F), BR[4]); flat(warp(M(6, 8), F), BR[5]); } }
    rs('valves'); { const kv = kAt(.42); for (let i = 0; i < 3; i++) { const d = i === (o.valve ?? -1) ? 7 : 0, vx = -16 + i * 17; const col = mixCol(C.paintDk, '#D9DEE4', kv); sh(dense(rectPts(vx - 5.5, -92 + d, 11, 30)), mixCol(C.paintDk, '#7E8798', kv)); if (kv > .02) { flat(warp(rectPts(vx - 5.5 + 2 * kv, -92 + d, 6 * kv, 28), F), col); flat(warp(rectPts(vx - 3, -92 + d, 1.8 * kv, 28), F), '#FFFFFF'); } sh(ellPts(vx, -93 + d, 9, 5, 14), mixCol(C.paintLt, '#FFF6E0', kv)); } }
    // the bell
    rs('bell'); const kb = kAt(.74), sideP = dense(Bl.side.map(([a, b]) => [Bl.bx + (a - Bl.bx) * .985, b]));
    sh(sideP, mixCol(C.paint, BR[1], kb)); if (kb > .01) for (const [w0, off, c] of [[.86, .06, BR[2]], [.6, .16, BR[3]], [.34, .24, BR[4]], [.1, .3, BR[5]]]) flat(warp(Bl.side.map(([a, b]) => { const cx = Bl.bx + 6 * (b - Bl.by) / 90 - 8; return [cx + (a - cx) * lerp(w0 > .8 ? 1 : 0, w0, kb) - off * 46 * kb, b]; }), F), mixCol(C.paint, c, kb));
    rs('neck'); const NW = wid(NECK, NWID); if (rd <= 0) sh(band(NECK, NW, () => 1, () => 0), C.paint); else brass(NECK, NW, i => kAt(.50 + .22 * i / NECK.length), F, 3);
    sh(ellPts(Bl.bx, Bl.by, Bl.rx, Bl.ry, 40), mixCol(C.paintLt, '#FFE9A6', kb)); sh(ellPts(Bl.bx, Bl.by + 1, Bl.rx * .86, Bl.ry * .8, 36), mixCol('#8A5526', '#D58F2C', kb));
    if (kb > .01) { for (const [m0, dy, c] of [[.78, .10, '#F0B848'], [.68, .16, '#C47A24'], [.54, .22, '#8E4C1A'], [.40, .28, '#54260F'], [.26, .32, '#23101A']]) flat(warp(ellPts(Bl.bx + 3, Bl.by + Bl.ry * dy, Bl.rx * m0 * kb, Bl.ry * m0 * kb, 32), F), c); const cr = []; for (let i = 0; i <= 14; i++) { const q = lerp(3.5, 4.9, i / 14); cr.push([Bl.bx + Math.cos(q) * Bl.rx * .93, Bl.by + Math.sin(q) * Bl.ry * .9]); } flat(warp(ribbon(cr, 1.2, 5 * kb), F), BR[5]); const c2 = []; for (let i = 0; i <= 12; i++) { const q = lerp(.5, 1.5, i / 12); c2.push([Bl.bx + Math.cos(q) * Bl.rx * .7, Bl.by + Math.sin(q) * Bl.ry * .66]); } flat(warp(ribbon(c2, 1, 4.5 * kb), F), '#FFD27A'); }
    // the coil, and the face in it
    rs('ring'); const RW = wid(RING, ringW), kr = i => kAt(.12 + .36 * i / RING.length);
    if (rd <= 0) { sh(ellPts(0, 0, 77, 77, 44), C.paint); rs('strokes'); for (let i = 0; i < 9; i++) { const yy = -62 + i * 15.5, w = Math.sqrt(Math.max(0, 74 * 74 - yy * yy)); for (const z of pieces(dense(band(through([[-w + 6 + 8 * hash(i), yy + 4], [0, yy - 3 + 6 * hash(i + 4)], [w - 6 - 10 * hash(i + 9), yy + 3]], 5), wid(Array(11).fill(0), 6 + 4 * hash(i + 2)), () => 1, () => 0), 12), F)) if (!z.over) flat(z.P, tone(i % 2 ? C.paintLt : '#E09F2A', z.sh)); } for (const r of [65, 55]) inkLine(warp(arc(r, .2, TAU - .1, 40), F), 1.05, C.paintDk, 'dry', 0); }
    else { flat(warp(ellPts(0, 0, 58, 58, 36), F), mixCol(C.paint, '#3E1E14', kAt(.3))); brass(RING, RW, kr, F, 5); }
    rs('disc'); const kd = kAt(.34); if (rd > 0) paint(warp(ellPts(0, -1, 52, 51, 34), F), { wash: '#6E3A14', ink: PAL.ink, sw: .8 * kd + .1 }); if (rd <= 0) sh(ellPts(0, -1, 50, 49, 34), mixCol('#F2C356', '#DE3B24', .8 * (o.flush || 0))); else dome(0, -1, 50, 49, kd, F, '#F2C356');
    // tape
    if (edge > .04) { rs('tape'); const L = 44 * edge; for (const z of pieces(dense([[-78, 26], [-78 + L * 1.3, 20], [-76 + L * 1.3, 36], [-76, 43]].map(([a, b]) => [a, b])), F)) if (!z.over) paint(z.P, { wash: tone(C.tape, z.sh), ink: '#A8946A', sw: .5 }); }
    // creases and dirt
    rs('crease'); F.forEach((f, i) => { const T = [-f.n[1], f.n[0]], P = []; for (let j = -8; j <= 8; j++) P.push([f.p[0] + T[0] * j * 9 + 1.5 * (j % 2), f.p[1] + T[1] * j * 9]); const inn = P.filter(([a, b]) => Math.hypot(a, b) < 82 || (a > 40 && Math.abs(b - (40 - (a - 60) * .9)) < 38)); if (inn.length > 2 && f.c > 0) { inkLine(warp(inn, F.slice(0, i)), 1.1 * (1 - un), C.edge, 'ink', 0); } });
    if (dmg > 2.5 && un < .9) { rs('dirt'); for (let i = 0; i < 10; i++) { const a0 = hash(i) * TAU, r = 30 + 42 * hash(i + 7), p = [Math.cos(a0) * r, Math.sin(a0) * r]; inkLine(warp([p, [p[0] + 12 * hash(i + 3) - 6, p[1] + 9], [p[0] + 16 * hash(i + 5) - 2, p[1] + 19]], F), .7 * (1 - un), C.edge, 'ink', 0); } }
    // ---- the face ----
    push(); { const w = warp([[0, -10]], F)[0]; translate(w[0], w[1] + 10); if (dmg > 3) scale(1, lerp(1, .74, clamp(dmg - 3) * (1 - un))); } rs('face');
    const f = o.face || {}, lidc = mixCol(C.paintDk, '#C98A2A', kd), bk = o.brow || 0;
    if (kd > .3) for (const e of [-1, 1]) flat(ellPts(e * 19 + 2, -6, 17, 17, 18), mixCol('#F3BF4C', '#CB8A30', kd * .7));                                                       // sockets
    eye(-19, -10, 15, { lid: .42, lidCol: lidc, ...f }); eye(19, -10, 15, { lid: .42, lidCol: lidc, ...f });
    const cm = o.calm || 0; line([[-36, lerp(-33 - bk * 5, -30 - bk * 2, cm)], [-21, lerp(-36 - bk * 10, -37 - bk * 5, cm)], [-7, lerp(-30 - bk * 4, -40 - bk * 6, cm)]], lerp(2, 1.7, cm)); line([[36, lerp(-34 - bk * 8, -30 - bk * 2, cm)], [21, lerp(-36 - bk * 7, -37 - bk * 5, cm)], [7, lerp(-29 - bk * 2, -40 - bk * 6, cm)]], lerp(2, 1.7, cm));
    const mo = o.open ?? bl; if (mo > .05) { solid(ellPts(0, 22, 6 + 4 * mo, 4 + 6 * mo, 14), '#5A1F2A', 1); } else if (o.grin) solid(blob([[-17, 15], [0, 19], [17, 15], [9, 28], [-9, 28]], 4), '#5A1F2A', 1.2); else line(o.sad ? [[-11, 25], [0, 19], [11, 25]] : o.smile ? [[-13, 18], [0, 25], [13, 18]] : [[-10, 21], [0, 22], [10, 21]], 1.6);
    pop();
    // ---- the bow tie: painted card, then silk ----
    rs('tie'); const kt = kAt(.62); push(); { const w = warp([[0, 58]], F)[0]; translate(...w); } rotate((o.tie || 0) + .1 * dmg * (1 - un)); for (const l of [-1, 1]) { const P = blob([[l * 3, -5], [l * 34, -19], [l * 39, 0], [l * 34, 19], [l * 3, 5]], 4); solid(P, C.red, 1.4); if (kt > .02) { flat(blob([[l * 5, 1], [l * 34, 6], [l * 33, 17], [l * 6, 5]], 4).map(([a, b]) => [a, lerp(4, b, kt)]), C.redDk); flat(blob([[l * 14, -9], [l * 31, -15], [l * 33, -9], [l * 14, -5]], 4).map(([a, b]) => [a, lerp(-7, b, kt)]), C.redLt); } for (const [a, b] of [[26, -7], [18, 4], [30, 7]]) flat(ellPts(l * a, b, 3.2, 3.2, 8), C.cream); } solid(ellPts(0, 0, 8, 9, 12), C.redDk, 1.2); if (kt > .1) flat(ellPts(-2, -3, 2.6 * kt, 3 * kt, 8), C.redLt); pop();
    // ---- pieces that lie face down on top of him ----
    rs('over'); const O = all.flatMap(L => L.filter(z => z.over)); if (O.length) { for (const z of O) paint(z.P, { wash: C.raw, ink: PAL.ink, sw: 1.1 }); for (const z of O) flat(z.P, C.raw); for (const z of O) { let ax = 0, ay = 0; for (const p of z.P) { ax += p[0] / z.P.length; ay += p[1] / z.P.length; } if (z.P.length > 24 && hash(z.P.length) > .2) for (let j = -2; j <= 2; j++) line([[ax - 18, ay + j * 8], [ax + 18, ay + j * 8 - 4]], .5, '#A5753F', 0); } }
    // ---- arms, music ----
    const ka = kAt(.8), arm = mixCol(C.raw, BR[2], ka), glove = mixCol(C.rawLt, '#FFF8EC', ka), hx = -112 + (o.sx || 0), hy = -4 + (o.sy || 0), hL = o.hL || [hx + 10, hy + 4], shp = o.sheet ?? 0;
    if (shp > .02) { rs('music'); const H2 = 12 + 88 * shp + 900 * (o.long || 0); solid([[hx - 34, hy], [hx + 34, hy - 4], [hx + 36, hy + H2 - 4], [hx - 32, hy + H2]], C.cream, 1.2); for (let r = 0; r < 30; r++) { const yy = hy + 18 + r * 28; if (yy + 8 > hy + H2) break; for (let l = 0; l < 3; l++) line([[hx - 27, yy + l * 5], [hx + 29, yy - 2 + l * 5]], .35, '#8A7A86', 0); for (let j = 0; j < 4; j++) flat(ellPts(hx - 18 + j * 13, yy + 9 - 3 * ((j + r) % 4), 4, 3.2, 8), PAL.ink); } tube([[hx - 36, hy + H2], [hx, hy + H2 - 2], [hx + 40, hy + H2 - 4]], 11, 11, '#E9D9B8', 1.1); tube([[hx - 38, hy], [hx, hy - 2], [hx + 38, hy - 4]], 9, 9, '#E9D9B8', 1.1); }
    if (!o.noArms && up > .3) { rs('arms'); const SL = warp([[-66, 18]], F)[0], SR = warp([[72, 26]], F)[0], hR = o.hR || [48, 74]; for (const [S0, h1, b] of [[SL, hL, .22], [SR, hR, -.25]]) { limb(S0, h1, b, 10, arm, 0); if (ka > .3) flat(ellPts(S0[0], S0[1], 4.5, 4.5, 10), arm); hand(h1[0], h1[1], o.palm, glove, ka); } if (ka < .6) for (const p of [SL, SR]) { solid(ellPts(p[0], p[1], 5, 5, 10), C.paintDk, 1); } }
    pop(); pop();
  }
  return { horn, profile, hand, glove, C, BR, brass, band, wid, dome };
})();
LOOPS.solo = t => {
  flat0(rectPts(-40, -40, W + 80, H + 80), '#3A2340'); function flat0(P, c) { paint(P, { wash: c, ink: null }); }
  for (const y of [352, 706, 1062]) { boilSeed('b' + y); flat0(rectPts(-40, y - 2, W + 80, 26), '#7A4632'); }
  const s = .98, H1 = SOLO.horn, row = (y, L) => L.forEach((o, i) => H1(130 + i * 1660 / (L.length - 1), y, s, { key: y + '-' + i, t, ...o }));
  row(350, [{ sheet: 1 }, { turn: .8 }, { turn: 1.571 }, { turn: 2.3 }, { turn: 3.1416, flip: true }, { blow: 1, sheet: 1, brow: 1, face: { shut: 1 } }]);
  row(704, [{ dmg: 1, sheet: 1, face: { lx: .8, lid: .2 } }, { dmg: 2, sad: 1, brow: -.3 }, { dmg: 3, sad: 1 }, { dmg: 4, sad: 1 }, { dmg: 4, turn: 1.571 }, { dmg: 4, up: 0, noArms: true, rot: 1.45, dy: -60, face: { shut: 1 } }]);
  row(1060, [0.0001, .2, .4, .62, .82, 1].map(r => ({ dmg: 4 * (r < 1 ? 1 : 0), round: r, blow: .8, face: { shut: 1 }, brow: .8, hL: [-60, 30], hR: [48, 74] })));
}; LOOPS.solo.len = 4;
LOOPS.solobig = t => {
  paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#3A2340', ink: null }); boilSeed('fl'); paint(rectPts(-40, 1000, W + 80, 120), { wash: '#7A4632', ink: null });
  SOLO.horn(300, 1010, 2.75, { key: 'a', t, dmg: 1.4, round: 0, sheet: 0, face: { shut: 1 }, blow: .8, brow: .6 }); SOLO.horn(940, 1010, 2.75, { key: 'b', t, dmg: 1.4, round: .5, face: { shut: 1 }, blow: .8, brow: .6 }); SOLO.horn(1540, 1010, 2.75, { key: 'c', t, round: 1, face: { shut: 1 }, blow: .8, brow: .6 });
}; LOOPS.solobig.len = 4;
