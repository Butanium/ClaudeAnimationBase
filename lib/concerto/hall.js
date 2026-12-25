// horn_hall.js: the concert hall, the orchestra (instruments without players), and the front row.
// HALL.* draws in one world: the wide shot is camBegin(960, 540, 1). The soloist stands at HALL.SPOT.
const HALL = (() => {
  const { blob, mir, solid, flat, line, tube, limb, eye, held, hit, since, glide, at, On } = AC, { brass, band, wid, dome, BR } = SOLO, one = () => 1;
  const P = { wood: '#7A3F2A', woodDk: '#4E2524', woodLt: '#A8603A', floor: '#B87343', floorLt: '#D3925A', floorDk: '#8A4E33', gold: '#D9A441', goldLt: '#F6D27C', velvet: '#8E2036', velvetDk: '#5A1330', velvetLt: '#B93A4A', night: '#1C1A38', nightLt: '#2C2B55', wall: '#5B2A33' };
  const V = { dk: '#5A1F14', md: '#A8481F', lt: '#D9782E', hi: '#F9B863', ebony: '#241A26' };
  const SPOT = [960, 838], EDGE = 872;
  const view = () => { if (!CAM) return [0, 0, W, H]; const w = W / CAM.zoom / 2 + 50, h = H / CAM.zoom / 2 + 50; return [CAM.cx - w, CAM.cy - h, CAM.cx + w, CAM.cy + h]; };
  const sees = (a, b, c, d) => { const v = view(); return c > v[0] && a < v[2] && d > v[1] && b < v[3]; };
  const put = (x, y, s, o, f) => { push(); translate(x + (o.dx || 0) * s, y + (o.dy || 0) * s); if (o.rot) rotate(o.rot); const q = o.sq || 0; scale(s * (o.flip ? -1 : 1) * (1 + q * .6), s * (1 - q)); f(p => boilSeed((o.key || '') + p)); pop(); };
  const legs = (o, top, w = 15) => { for (const l of [-1, 1]) { const up = Math.max(0, l * (o.step || 0)) * 12; tube([[l * w, top], [l * (w + 1), top * .5 - up * .5], [l * w, -3 - up]], 7, 6, V.ebony, .8); solid(blob([[l * w - 9 + l * 4, 1 - up], [l * w + l * 2, -8 - up], [l * w + 10 + l * 4, 1 - up]], 4), V.ebony, .8); } };
  // the orchestra's faces: narrow, well rested, looking slightly down at you
  const face = (x, y, r, o, gap = 2.3) => { const f = o.face || {}; for (const l of [-1, 1]) { eye(x + l * r * gap / 2, y, r, { lid: .4, lidCol: o.lidCol || V.lt, ...f }); const b = o.brow || 0; line([[x + l * r * (gap / 2 - .9), y - r * (1.45 + b * .5)], [x + l * r * (gap / 2 + 1), y - r * (1.75 + b * .9)]], 1.4 * r / 9, V.ebony, 0); } const m = o.mouth || 0; if (m > .08) solid(ellPts(x, y + r * 2.3, r * (.5 + .3 * m), r * (.2 + .7 * m), 12), '#4A1520', .7); else line([[x - r * .7, y + r * 2.1], [x, y + r * (2.1 + (o.smile ? .5 : 0))], [x + r * .7, y + r * 2.1]], 1.1 * r / 9); };
  const light = (Q, cx, cy, k, c) => flat(Q.map(([a, b]) => [cx + (a - cx) * k - 6 * (1 - k) * 4, cy + (b - cy) * k - 7 * (1 - k) * 4]), c);

  // ---- the strings: one shape, four sizes. bow: -1..1 along the string, big: the cello and the bass stand on a pin
  function fiddle(x, y, s, o = {}) {
    put(x, y, s, o, rs => {
      const big = o.big, L = big ? 26 : 44, cy = -L - 58, col = o.col || V; if (o.legs !== false) { rs('legs'); if (big) tube([[0, -L], [0, -2]], 5, 3, '#AEB9C2', .8); legs(o, -L - 4, big ? 26 : 14); }
      push(); translate(0, cy); rotate(o.lean || 0);
      rs('neck'); tube([[0, -48], [0, -84], [0, -122]], 13, 10, V.dk, 1.1); tube([[0, 6], [0, -60], [0, -118]], 9, 7, V.ebony, .6); tube([[0, -120], [-2, -134], [7, -143], [12, -134], [5, -130]], 11, 5, col.md, 1); for (const [a, b] of [[-1, -126], [1, -131], [-1, -136]]) flat(ellPts(a * 10, b, 5, 2.6, 8), V.ebony);
      const B = through(mir([[0, -58], [18, -57], [34, -47], [38, -30], [32, -16], [23, -8], [23, 4], [34, 14], [46, 28], [44, 48], [26, 59], [0, 60]]), 4);
      rs('body'); solid(B, col.dk, 1.5); light(B, 0, 0, .92, col.md); light(B, 0, 0, .78, col.lt); flat(blob([[-26, -44], [-14, -49], [-16, -34], [-27, -26]], 5), col.hi); flat(blob([[-33, 24], [-22, 14], [-20, 34], [-31, 44]], 5), col.hi); flat(ribbon([[41, 26], [40, 44], [26, 55]], 2, 4), '#B79AC4');
      for (const l of [-1, 1]) line([[l * 20, -4], [l * 15, 1], [l * 18, 12], [l * 22, 22], [l * 17, 27]], 1.2, V.ebony); solid([[-6, 30], [6, 30], [8, 54], [-8, 54]], V.ebony, .6); solid(rectPts(-10, 16, 20, 5), '#E8C68A', .6); for (const q of [-2.5, 0, 2.5]) line([[q, 32], [q, -58]], .32, '#F4E6CC', 0);
      rs('face'); face(0, -30, 8.5, { ...o, lidCol: col.md });
      if (o.bow != null && o.bow !== false) { rs('bow'); push(); translate(o.bow * 34, 9); rotate(-.16 + (o.bowR || 0)); line([[-72, 0], [72, 0]], .7, '#F7EFDD', 0); tube([[-74, -2], [0, -9], [74, -3]], 4.5, 3.5, V.dk, .8); solid(rectPts(-74, -5, 13, 9), V.ebony, .6); pop(); }
      pop();
    });
  }
  // ---- the straight ones ----
  const STICK = { flute: ['#8B97A8', '#C9D2DC', '#F8FCFF', 9, 150], oboe: ['#14101C', '#2E2638', '#7C7592', 11, 132], clarinet: ['#14101C', '#2B2536', '#8A83A2', 13, 144] };
  function stick(x, y, s, o = {}) {
    const [dk, md, hi, w, L] = STICK[o.kind || 'flute'];
    put(x, y, s, o, rs => { rs('legs'); legs(o, -36, 9); push(); translate(0, -34); rotate(o.lean || 0); rs('tube');
      if (o.kind === 'clarinet') solid(blob([[-w, -10], [w, -10], [w + 9, 6], [-w - 9, 6]], 4), dk, 1.1); if (o.kind === 'oboe') solid(blob([[-w * .7, -12], [w * .7, -12], [w + 2, -2], [w * .6, 6], [-w * .6, 6], [-w - 2, -2]], 4), dk, 1.1);
      solid(rrPts(-w, -L, 2 * w, L, 4), dk, 1.2); flat(rectPts(-w * .8, -L + 3, w * 1.3, L - 6), md); flat(rectPts(-w * .55, -L + 5, w * .3, L - 12), hi); for (const k of [.2, .5, .8]) solid(rectPts(-w - 1, -L * k, 2 * w + 2, 5), '#DDE3EA', .6); for (let i = 0; i < 6; i++) { const dn = o.keyed && (o.n + i) % 3 === 0 ? 2 : 0; solid(ellPts(w * .2 + dn * .4, -L * (.14 + i * .085), w * .52, 4.4, 10), '#E9EEF4', .6); }
      if (o.kind !== 'flute') tube([[0, -L], [o.kind === 'oboe' ? 0 : -2, -L - 16]], o.kind === 'oboe' ? 4 : 9, 3, o.kind === 'oboe' ? '#D9B26A' : dk, .7); else solid(rrPts(-w - 3, -L + 6, 2 * w + 6, 13, 5), md, .9);
      rs('face'); face(0, -L * .78, 7, { ...o, lidCol: md }, 2.1); pop(); });
  }
  // ---- the bassoon. hat 0..1 (1 = on, less = in his hand), cool ----
  function bassoon(x, y, s, o = {}) {
    put(x, y, s, o, rs => { rs('legs'); legs(o, -40, 13); push(); translate(0, -38); rotate(o.lean || 0); const R = ['#4A160F', '#8A2E1C', '#BF5430', '#F0A06A'], tb = (cx, y0, y1, w) => { solid(rrPts(cx - w, y0, 2 * w, y1 - y0, 6), R[0], 1.3); flat(rectPts(cx - w * .8, y0 + 3, w * 1.4, y1 - y0 - 6), R[1]); flat(rectPts(cx - w * .62, y0 + 5, w * .8, y1 - y0 - 10), R[2]); flat(rectPts(cx - w * .45, y0 + 8, w * .25, y1 - y0 - 18), R[3]); };
      rs('tubes'); tb(11, -168, 4, 11); tb(-10, -232, 6, 13); solid(rrPts(-26, -8, 50, 16, 6), '#C9D2DC', 1.1); solid(rrPts(-25, -244, 30, 15, 5), '#FFF3DC', 1.1); for (const k of [-60, -118]) solid(rectPts(-25, k, 48, 6), '#DDE3EA', .7); for (let i = 0; i < 5; i++) solid(ellPts(12, -20 - i * 17 - (o.keyed && (o.n + i) % 2 ? 1.5 : 0), 6, 5, 10), '#E9EEF4', .6);
      rs('bocal'); line([[13, -168], [16, -192], [34, -202], [50, -190], [54, -176]], 3.4, '#AEB9C2'); line([[53, -178], [55, -166]], 2.6, '#D9B26A', 0);
      rs('face'); face(-10, -196, 8, { ...o, lidCol: R[1], face: { lid: .55, ...(o.face || {}) } }, 2.3); if (o.sm !== false) line([[-22, -174], [-14, -171], [-6, -174], [2, -178]], 1.3);
      rs('hat'); const h = o.hat ?? 1, hx = lerp(-58, -11, h), hy = lerp(-96, -240, h), hr = lerp(-.5, -.12, h); if (h < .98) limb([-22, -130], [hx + 12, hy + 4], -.25, 7, R[2], 7, '#FFF3DC'); push(); translate(hx, hy); rotate(hr); solid(ellPts(0, 0, 44, 9, 26), '#2F2A44', 1.3); solid(blob([[-25, -1], [-27, -24], [-13, -35], [0, -29], [14, -35], [27, -24], [25, -1]], 5), '#3B3556', 1.3); flat([[-26, -10], [26, -10], [25, -2], [-25, -2]], P.velvetLt); line([[-20, -16], [-19, -26]], 1.6, '#6E668F', 0); pop();
      pop(); });
  }
  // ---- the brass ----
  function trumpet(x, y, s, o = {}) {
    put(x, y, s, o, rs => { rs('legs'); legs(o, -62, 13); push(); translate(0, -78); rotate(-.18 + (o.lean || 0) - (o.blow || 0) * .12); const b = o.blow || 0, bw = u => 11 + 50 * Math.pow(clamp((u - .66) / .34), 2.4) * (1 + b * .15), Pp = through([[-72, -14], [-20, -14], [30, -14], [84, -14]], 8), Q = through([[36, 14], [-34, 14], [-50, 0], [-34, -13]], 6);
      rs('b'); for (const [A, w] of [[Q, 11], [Pp, bw]]) { const ww = wid(A, w); paint(band(A, ww, one, () => 0), { ink: PAL.ink, sw: 1.3 }); brass(A, ww, one, [], 2); }
      solid(ellPts(85, -14, 9, bw(1) / 2, 20), BR[4], 1.1); flat(ellPts(86, -13, 6, bw(1) / 2 - 5, 18), '#7A3E18'); solid([[-82, -21], [-71, -18], [-71, -10], [-82, -7]], BR[4], 1); for (let i = 0; i < 3; i++) { const d = i === o.valve ? 7 : 0; solid(rrPts(-10 + i * 14, -30, 11, 46, 4), BR[2], 1); flat(rectPts(-8 + i * 14, -27, 3, 40), BR[5]); solid(ellPts(-4.5 + i * 14, -37 + d, 6, 3.5, 10), '#FFF3DC', .8); }
      rs('face'); face(58, -20, 6, { ...o, lidCol: BR[2] }, 2.2); pop(); });
  }
  function trombone(x, y, s, o = {}) {      // slide 0..1
    put(x, y, s, o, rs => { rs('legs'); legs(o, -62, 13); push(); translate(0, -92); rotate(-.1 + (o.lean || 0)); const sl = 40 + 74 * (o.slide || 0), bw = u => 9 + 66 * Math.pow(clamp((u - .6) / .4), 2.4), A = through([[-64, 16], [-84, 0], [-64, -17], [0, -17], [66, -17]], 8), B = through([[-40, 16], [30, 16], [70 + sl, 16], [84 + sl, 28], [70 + sl, 40], [30, 40], [-30, 40]], 5);
      rs('b'); for (const [Z, w] of [[B, 9], [A, bw]]) { const ww = wid(Z, w); paint(band(Z, ww, one, () => 0), { ink: PAL.ink, sw: 1.2 }); brass(Z, ww, one, [], 4); } solid(ellPts(67, -17, 9, 36, 22), BR[4], 1.1); flat(ellPts(68, -16, 6, 30, 20), '#7A3E18'); rs('face'); face(36, -20, 6, { ...o, lidCol: BR[2] }, 2.2); pop(); });
  }
  function tubaB(x, y, s, o = {}) {
    put(x, y, s, o, rs => { rs('legs'); legs(o, -30, 34); const g = 1 + (o.blow || 0) * .12, N = through([[50, -60], [70, -110], [52, -170], [20, -205]], 6); rs('n'); let w = wid(N, u => 34 + 30 * u); paint(band(N, w, one, () => 0), { ink: PAL.ink, sw: 1.3 }); brass(N, w, one, [], 1);
      rs('c'); const O = []; for (let i = 0; i <= 62; i++) { const a = -2.4 + i / 60 * TAU; O.push([Math.cos(a) * 62, -100 + Math.sin(a) * 68]); } w = wid(O, 34); paint(band(O, w, one, () => 0), { ink: PAL.ink, sw: 1.4 }); flat(ellPts(0, -100, 48, 54, 26), '#5A2E12'); brass(O, w, one, [], 5); for (let i = 0; i < 3; i++) { solid(rrPts(-24 + i * 17, -128 + (i === o.valve ? 6 : 0), 12, 56, 4), BR[2], .9); flat(rectPts(-21 + i * 17, -124, 3, 48), BR[5]); }
      rs('bell'); solid(ellPts(4, -226, 88 * g, 40 * g, 34, 0, -.08), BR[4], 1.5); flat(ellPts(4, -224, 76 * g, 32 * g, 32, 0, -.08), BR[2]); flat(ellPts(6, -221, 56 * g, 22 * g, 28, 0, -.08), '#8E4C1A'); flat(ellPts(8, -219, 36 * g, 13 * g, 22, 0, -.08), '#2A1420'); rs('face'); face(0, -150, 9, { ...o, lidCol: BR[2] }); });
  }
  function timpani(x, y, s, o = {}) {       // hit 0..1, side ±1
    put(x, y, s, o, rs => { for (const l of [-1, 1]) { const h = o.side === l ? o.hit || 0 : 0; rs('k' + l); for (const q of [-1, 1]) line([[l * 62 + q * 36, -34], [l * 62 + q * 42, -2]], 3, V.ebony, 0); const c = l * 62, B = blob([[c - 58, -86], [c - 52, -48], [c - 26, -22], [c + 26, -22], [c + 52, -48], [c + 58, -86]], 5); solid(B, '#6E2F1C', 1.5); light(B, c, -56, .88, '#B5602F'); light(B, c, -56, .6, '#E39355'); flat(ellPts(c - 30, -60, 8, 14, 14, 0, .3), '#FFE1B8'); solid(ellPts(c, -86 + h * 3, 60, 14, 30), '#F2E3C8', 1.4); flat(ellPts(c - 8, -88 + h * 3, 38, 7, 22), '#FFF6E2'); const a = -.9 + 1.1 * (o.side === l ? 1 - Math.min(1, (o.age ?? 1) * 6) : 0); tube([[c + 46, -150 + 40 * (a + .9)], [c + 6, -98 - 34 * (.2 - a) * .8]], 4, 4, V.lt, .7); solid(ellPts(c + 4, -98 - 34 * (.2 - a) * .8, 9, 8, 14), '#FFF3DC', .9); } rs('face'); for (const l of [-1, 1]) eye(l * 62, -52, 11, { lid: .4, lidCol: '#B5602F', ...(o.face || {}) }); });
  }
  function baton(x, y, s, o = {}) { put(x, y, s, o, rs => { rs('bt'); rotate(o.a || 0); tube([[0, 0], [0, -52], [0, -108]], 5, 2.5, '#FFF6E6', .8); solid(blob([[-8, 2], [-6, 18], [0, 24], [6, 18], [8, 2], [0, -5]], 4), '#C98B56', 1); for (const l of [-1, 1]) { flat(ellPts(l * 3, 8, 1.7, 2.4, 8), V.ebony); } }); }
  const stand = (x, y, s) => { push(); translate(x, y); scale(s); boilSeed('st' + x); line([[0, 0], [0, -70]], 1.6, V.ebony, 0); line([[-14, 2], [0, -10], [14, 2]], 1.4, V.ebony, 0); solid([[-27, -96], [27, -96], [30, -66], [-30, -66]], '#352C44', 1); flat([[-22, -98], [22, -98], [24, -74], [-24, -74]], '#FFF3DC'); for (let i = 0; i < 3; i++) line([[-17, -92 + i * 6], [17, -92 + i * 6]], .4, '#8A7A86', 0); pop(); };

  // ---------- the room ---------- warm: 0..1.3 how much light, dark: 0..1 the lights are out
  function room(t, o = {}) {
    const wm = o.warm ?? 1, [x0, y0, x1, y1] = view(); let dim = c => mixCol(P.night, c, clamp(.16 + .84 * wm));
    const dim0 = dim; { const bk = o.backdrop ?? .62; dim = c => mixCol(P.night, c, clamp((.16 + .84 * wm) * bk)); } boilSeed('back'); flat(rectPts(x0, y0, x1 - x0, y1 - y0), dim(P.wall));
    for (let i = 0; i < 9; i++) { const x = 330 + i * 140; if (!sees(x, -100, x + 126, 560)) continue; boilSeed('pan' + i); solid(rectPts(x, -60, 126, 640, 1), dim(i % 2 ? P.wood : '#84472E'), 1.1); paint(rrPts(x + 16, 60, 94, 440, 8), { wash: dim('#6A3426'), ink: dim(P.woodDk), sw: .8 }); }
    if (sees(560, -80, 1360, 420)) { boilSeed('org'); for (let i = 0; i < 17; i++) { const k = Math.abs(i - 8) / 8, x = 600 + i * 42.5, top = 40 + 130 * (k < .5 ? k * 1.6 : 1.4 - k * 1.2) - 70, bot = 330 + 40 * k; solid(rrPts(x, top, 36, bot - top, 9), dim('#8A6A33'), 1); flat(rectPts(x + 5, top + 8, 20, bot - top - 14), dim('#CFA04A')); flat(rectPts(x + 9, top + 10, 5, bot - top - 20), dim('#FFE9AE')); flat(blob([[x + 11, bot - 46], [x + 18, bot - 62], [x + 25, bot - 46]], 4), dim('#3A2320')); } solid(rectPts(580, 366, 760, 26, 1), dim(P.gold), 1.3); }
    for (const l of [-1, 1]) for (let i = 0; i < 5; i++) { const x = l < 0 ? -40 + i * 74 : 1960 - i * 74; if (!sees(x - 60, -100, x + 60, 900)) continue; boilSeed('cur' + l + i); const sw = Math.sin(t * .5 + i) * 3 + (o.wind || 0) * 26 * Math.sin(t * 7 + i * .8); solid([[x - 44, -90], [x + 44, -90], [x + 42 + sw, 400], [x + 40 + sw * 1.4, 880], [x - 42 + sw * 1.4, 880], [x - 42 + sw, 400]], dim(i % 2 ? P.velvet : P.velvetDk), 1.2); flat([[x - 16, -90], [x + 6, -90], [x + 2 + sw, 400], [x + sw * 1.4, 880], [x - 20 + sw * 1.4, 880], [x - 18 + sw, 400]], dim(P.velvetLt)); }
    if (sees(-100, -100, 2020, 60)) { boilSeed('val'); for (let i = 0; i < 9; i++) solid(blob([[i * 240 - 130, -80], [i * 240 + 130, -80], [i * 240 + 100, 4], [i * 240, 44], [i * 240 - 100, 4]], 6), dim(i % 2 ? P.velvet : '#A02A3E'), 1.3); }
    if (o.door != null && sees(1560, 480, 1800, 880)) { const d = o.door; boilSeed('door'); solid(rectPts(1600, 520, 140, 326), dim(P.woodDk), 1.3); if (d > 0) { flat(rectPts(1740 - 134 * d, 526, 134 * d, 318), '#FFE7B0'); glow(1740 - 60 * d, 690, 260 * d, '#FF9E5A', .5 * d); } solid([[1600, 520], [1740 - 134 * d, 520 - 8 * d], [1740 - 134 * d, 846 + 12 * d], [1600, 846]], dim('#6A3426'), 1.3); }
    // the risers and the floor
    dim = dim0;
    const riser = (y, x, c) => { if (!sees(x, y - 10, 1920 - x, y + 90)) return; boilSeed('ris' + y); solid(rectPts(x, y, 1920 - 2 * x, 84, 1), dim(P.floorDk), 1.2); solid(rectPts(x - 8, y - 9, 1936 - 2 * x, 15, 1), dim(c), 1); };
    riser(560, 420, P.floorLt); if (o.back) o.back(); riser(632, 330, P.floorLt); if (o.mid) o.mid();
    boilSeed('fl'); solid([[190, 706], [1730, 706], [2060, EDGE], [-140, EDGE]], dim(P.floor), 1.3); for (let i = -7; i <= 7; i++) if (i) line([[960 + i * 100, 710], [960 + i * 140, EDGE]], .7, dim(P.floorDk), 0); if (wm > .3) { flat(ellPts(960, 816, 440, 44, 40), dim('#DDA167')); flat(ellPts(960, 822, 270, 28, 34), dim('#EBBE84')); }
    if (o.front) o.front();
  }
  // the right wing again, in front of whoever leaves through the door
  function wing(t, o = {}) { const wm = o.warm ?? 1, bk = o.backdrop ?? .62, dim = c => mixCol(P.night, c, clamp((.16 + .84 * wm) * bk)); boilSeed('wing'); flat(rectPts(1741, 480, 500, 372), dim(P.velvetDk)); for (let i = 0; i < 4; i++) { solid(rectPts(1741 + i * 74, 440, 78, 414, 1), dim(i % 2 ? P.velvet : P.velvetDk), 1.2); flat(rectPts(1764 + i * 74, 440, 20, 412), dim(P.velvetLt)); } }
  function apron(o = {}) { if (!sees(-200, EDGE - 10, 2120, 1300)) return; const wm = o.warm ?? 1, dim = c => mixCol(P.night, c, clamp(.16 + .84 * wm)); boilSeed('ap'); solid(rectPts(-300, EDGE - 4, 2520, 16, 1), dim(P.gold), 1.3); flat(rectPts(-300, EDGE + 10, 2520, 400), mixCol(P.night, P.velvetDk, .35 * wm)); for (let i = 0; i < 19; i++) line([[20 + i * 106, EDGE + 14], [20 + i * 106, EDGE + 90]], .8, dim('#7A4A2E'), 0); }
  // the backs of the front row, dark against the platform: the shapes of the shelf. up: who's on their feet 0..1
  const ROW = { cousin: 250, latch: 480, timer: 700, tuba: 960, cello: 1220, jar: 1440, tape: 1660 };
  function backs(o = {}) {
    const c = o.col || '#191630', b = n => (o.bounce || 0) * 12 * Math.abs(Math.sin(n * 1.7 + (o.ph || 0) * Math.PI)) + (o.up || 0) * (46 + 16 * hash(n)), Y = 1110, seat = (o.left || {}); boilSeed('backs');
    const S0 = { cousin: x => blob([[x - 60, Y], [x - 66, Y - 50], [x - 34, Y - 88], [x - 46, Y - 130], [x - 6, Y - 160], [x + 20, Y - 210], [x + 34, Y - 214], [x + 14, Y - 158], [x + 36, Y - 124], [x + 24, Y - 88], [x + 60, Y - 50], [x + 60, Y]], 4), latch: x => rrPts(x - 46, Y - 140, 92, 160, 16), timer: x => blob([[x - 74, Y], [x - 74, Y - 86], [x - 82, Y - 98], [x - 24, Y - 108], [x - 20, Y - 132], [x + 20, Y - 132], [x + 24, Y - 108], [x + 82, Y - 98], [x + 74, Y - 86], [x + 74, Y]], 3), tuba: x => ellPts(x, Y - 120, 104, 88, 34), cello: x => blob([[x - 78, Y], [x - 84, Y - 50], [x - 50, Y - 96], [x - 70, Y - 142], [x - 40, Y - 182], [x - 11, Y - 190], [x - 10, Y - 268], [x - 20, Y - 292], [x, Y - 306], [x + 16, Y - 290], [x + 10, Y - 268], [x + 11, Y - 190], [x + 40, Y - 182], [x + 70, Y - 142], [x + 50, Y - 96], [x + 84, Y - 50], [x + 78, Y]], 4), jar: x => rrPts(x - 44, Y - 134, 88, 150, 14), tape: x => rrPts(x - 88, Y - 134, 176, 150, 10) };
    let i = 0; for (const w in ROW) { i++; if (seat[w] >= 1) continue; const Q = S0[w](ROW[w] + (seat[w] || 0) * 300); flat(Q.map(([a, d]) => [a, d - b(i) + (seat[w] || 0) * 60]), c); if (w === 'tuba') { for (const l of [-1, 1]) flat(ellPts(ROW[w] + l * 38, Y - 214 - b(i), 34, 22, 18, 0, l * .5).map(p => p), c); } if (w === 'cousin' && o.phone) glow(ROW[w] + 40, Y - 130 - b(i), 80 * o.phone, '#9FE0FF', .9); }
    flat(rectPts(-60, 1034, 2040, 90), c); for (let k = 0; k < 9; k++) flat(rrPts(90 + k * 222, 1004, 190, 80, 22), mixCol(c, P.velvetDk, .35));
  }
  // ---------- the front row, seen from the platform: everybody dressed up, in red velvet ----------
  const FR = { tape: 250, jar: 440, cello: 660, tuba: 940, timer: 1200, latch: 1410, cousin: 1640 }, FY = 838, FS = 1;
  function house(t, o = {}) {
    const lit = o.lit ?? .5; boilSeed('hs'); flat(rectPts(-200, -200, 2320, 1500), mixCol(P.night, '#3A2A55', lit * .6));
    if (sees(-100, 0, 2020, 330)) { boilSeed('bal'); solid(rectPts(-200, 96, 2320, 66, 1), mixCol(P.night, P.gold, .28 + .3 * lit), 1); for (let i = 0; i < 16; i++) flat(ellPts(60 + i * 124, 129, 34, 15, 16), mixCol(P.night, P.goldLt, .3 + .3 * lit)); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { const x = -40 + i * 162 + (r % 2) * 80, y = 306 + r * 108, em = o.empty != null && hash(i * 7 + r * 31) < o.empty, k = .12 + r * .07; if (!sees(x - 90, y - 90, x + 90, y + 120)) continue; boilSeed('hd' + r + i); const up = (o.up || 0) * 26 * hash(i + r) + (o.bounce || 0) * 9 * Math.abs(Math.sin(t * 9 + i * 2 + r)); flat(rrPts(x - 62, y + 4, 124, 110, 24), mixCol(P.night, P.velvet, k + .16)); if (!em) { flat(blob([[x - 54, y + 80], [x - 44, y + 24 - up], [x, y + 8 - up], [x + 44, y + 24 - up], [x + 54, y + 80]], 5), mixCol(P.night, '#5B5490', k)); flat(ellPts(x, y - 16 - up, 28 + 8 * hash(i + r * 9), 32, 20), mixCol(P.night, '#7C74B0', k)); if (o.eyes && hash(i + r * 5) > .3) for (const l of [-1, 1]) flat(ellPts(x + l * 9, y - 18 - up, 4, 5, 8), mixCol('#7C74B0', '#FFF3DC', .7)); } }
    boilSeed('row'); const sd = c => mixCol(P.night, c, clamp(.22 + lit * 1.7)); for (const [w, x0] of [...Object.entries(FR), ['e1', 20], ['e2', 1880], ['e3', -200]]) { const x = x0, q = w === 'tuba' ? 1.28 : 1; if (!sees(x - 170, 480, x + 170, 960)) continue; boilSeed('seat' + w); solid(rrPts(x - 104 * q, 560, 208 * q, 330, 40), sd(P.velvetDk), 1.6); flat(rrPts(x - 90 * q, 574, 180 * q, 290, 32), sd(P.velvet)); flat(rrPts(x - 78 * q, 582, 56, 200, 26), sd(P.velvetLt)); solid(rrPts(x - 112 * q, 806, 224 * q, 74, 22), sd('#A02A3E'), 1.6); }
    if (o.row) o.row(); boilSeed('rail'); solid(rectPts(-200, 914, 2320, 26, 1), sd(P.gold), 1.5); flat(rectPts(-200, 940, 2320, 400), sd('#3A1526'));
  }
  // what they put on for the evening, drawn over each (x, y) = where it sits, in CAST's units
  const DRESS = {
    cello: o => { translate(0, -34 - ((o.b ?? 44) - 44)); solid(blob([[-3, -124], [-30, -138], [-32, -112], [-3, -118]], 4), '#FFF8E8', 1.2); solid(blob([[3, -124], [30, -138], [32, -112], [3, -118]], 4), '#FFF8E8', 1.2); solid(ellPts(0, -121, 6, 7, 10), '#E9DCC0', 1); },
    jar: () => { solid(blob([[-46, -140], [0, -132], [46, -140], [46, -128], [0, -121], [-46, -128]], 4), '#E27A92', 1.1); solid(blob([[4, -130], [28, -150], [34, -128], [22, -118]], 4), '#E27A92', 1.1); solid(blob([[-4, -130], [-28, -150], [-34, -128], [-22, -118]], 4), '#E27A92', 1.1); },
    timer: () => { push(); translate(-6, -192); rotate(-.12); solid(ellPts(0, 0, 42, 8, 22), '#2B2740', 1.2); solid(rectPts(-26, -48, 52, 48, 1), '#2B2740', 1.3); flat(rectPts(-25, -14, 50, 9), P.velvetLt); line([[-17, -40], [-17, -18]], 2, '#6E668F', 0); pop(); },
    latch: () => { solid(blob([[-33, -36], [-54, -47], [-56, -22], [-33, -31]], 4), P.velvetLt, 1.1); solid(blob([[-27, -36], [-6, -47], [-4, -22], [-27, -31]], 4), P.velvetLt, 1.1); solid(ellPts(-30, -34, 5, 6, 10), P.velvetDk, .9); },
    tape: () => { solid(blob([[60, -186], [72, -206], [88, -196], [84, -178], [68, -174]], 5), '#FFF3DC', 1.1); solid(ellPts(74, -190, 6, 6, 10), '#E8AA38', .8); },
    tuba: () => { for (let i = 0; i < 11; i++) { const a = .35 + i / 10 * 2.45; solid(ellPts(-4 + Math.cos(a) * 92, -226 + Math.sin(a) * 76, 7.5, 7.5, 10), '#FFF8EE', .8); } },
    cousin: () => { push(); translate(0, 0); for (let i = 0; i < 9; i++) solid(ellPts(-52 + i * 13, -112 + 16 * Math.sin(i / 8 * Math.PI), 7, 7, 10), '#FFF8EE', .8); pop(); },
  };
  // the house curtain, k: 0 open .. 1 closed; bulge at x
  function curtain(t, k, o = {}) {
    if (k <= 0) return; boilSeed('hcb'); for (const l of [-1, 1]) { const e = 978 * k - 6; flat(l < 0 ? rectPts(-160, -60, 160 + e, 930) : rectPts(W - e, -60, 160 + e, 930), '#7A1A32'); } for (const l of [-1, 1]) { const n = 11; for (let i = 0; i < n; i++) { const a = lerp(-120, 978 * k + 4, i / n), b = lerp(-120, 978 * k + 4, (i + 1) / n), X = q => l < 0 ? q : W - q, bg = q => (o.bulge || 0) * 60 * Math.exp(-((X(q) - (o.bx ?? 960)) ** 2) / 30000), sw = 5 * Math.sin(t * 2 + i) + (o.sway || 0) * 26 * Math.sin(t * 9 + i * .7); boilSeed('hc' + l + i); solid([[X(a), -60], [X(b), -60], [X(b + sw), 500], [X(b + sw * .6), 874 + bg(b) * .2], [X(a + sw * .6), 874 + bg(a) * .2], [X(a + sw), 500]], i % 2 ? P.velvet : '#7A1A32', 1.1); flat([[X(lerp(a, b, .3)), -60], [X(lerp(a, b, .6)), -60], [X(lerp(a, b, .6) + sw), 500], [X(lerp(a, b, .6) + sw * .6), 850], [X(lerp(a, b, .3) + sw * .6), 850], [X(lerp(a, b, .3) + sw), 500]], P.velvetLt); solid([[X(a + sw * .6), 846 + bg(a) * .2], [X(b + sw * .6), 846 + bg(b) * .2], [X(b + sw * .6), 874 + bg(b) * .2], [X(a + sw * .6), 874 + bg(a) * .2]], P.gold, .9); } }
  }
  return { curtain, wing, P, V, SPOT, EDGE, view, sees, fiddle, stick, bassoon, trumpet, trombone, tuba: tubaB, timpani, baton, stand, room, apron, backs, ROW, house, FR, FY, DRESS, put };
})();
LOOPS.orch = t => {
  paint(rectPts(-40, -40, W + 80, H + 80), { wash: '#6A3426', ink: null }); const y = 520, z = 1040, Q = HALL; for (const q of [y, z]) paint(rectPts(-40, q, W + 80, 14), { wash: '#C98B56', ink: PAL.ink });
  Q.fiddle(140, y, 1.2, { bow: .3 }); Q.fiddle(400, y, 1.9, { big: true, bow: -.2, key: 'c' }); Q.fiddle(700, y, 2.4, { big: true, bow: .1, key: 'b', col: { dk: '#3B1A18', md: '#7A3420', lt: '#A8552C', hi: '#E09A58' } }); Q.stick(950, y, 1.4, { kind: 'flute' }); Q.stick(1080, y, 1.4, { kind: 'oboe' }); Q.stick(1210, y, 1.4, { kind: 'clarinet' }); Q.bassoon(1420, y, 1.35, {}); Q.bassoon(1690, y, 1.35, { hat: 0, key: 'h' });
  Q.trumpet(180, z, 1.4, { blow: 1, valve: 1 }); Q.trombone(500, z, 1.4, { slide: .4 }); Q.tuba(860, z, 1.4, { blow: .5 }); Q.timpani(1240, z, 1.3, { hit: 1, side: 1, age: 0 }); Q.baton(1500, z - 60, 1.5, { a: .3 }); Q.stand(1620, z, 1.3); SOLO.profile(1790, z, 1.1, { step: .15 });
}; LOOPS.orch.len = 4;
LOOPS.hall = t => {
  const Q = HALL; camBegin(960, 540, 1); Q.room(t, { warm: 1, door: .4 }); Q.apron({}); SOLO.horn(...Q.SPOT, .8, { sheet: 1, t }); Q.backs({}); camEnd();
}; LOOPS.hall.len = 4;
