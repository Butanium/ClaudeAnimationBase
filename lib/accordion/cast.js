// acc_cast.js: the band. CAST.<who>(x, y, s, o): (x, y) = where it stands on the shelf, s = scale (1 = a cello ~380 px tall).
// Common options: rot (about the feet), sq (squash), dy, flip, face: { lx, ly, shut, lid, happy }, on (0 = a thing on a shelf: no
// eyes, no limbs; 1 = somebody), t (for blinking).
const CAST = (() => {
  const { blob, mir, solid, flat, soft, line, tube, limb, eye, blink } = AC;
  const C = {
    wood: '#D27B42', woodDk: '#944426', woodLt: '#F2AE72', red: '#D9432F', redDk: '#98261F', cream: '#FFF3DC', key: '#2B2233',
    brass: '#EDB53F', brassDk: '#B87A22', brassLt: '#FFDC83', tuba: '#5B6FA3', tubaDk: '#35406B', tubaLt: '#8FA3D0', hole: '#1D1A33',
    steel: '#AEB9C2', steelDk: '#71808C', steelLt: '#DDE5E8', copper: '#CF7A4C', copperDk: '#94492F', tape: '#E2604E', tapeDk: '#A93A33',
    teal: '#3E9A96', tealDk: '#256461', pea: '#8DB255', peaDk: '#5F8237', cork: '#D3A26B', glass: '#CFE6E0', water: '#7FC4E8', bee: '#FFC933',
  };
  const place = (who, x, y, s, o, body) => {
    push(); translate(x + (o.dx || 0) * s, y + (o.dy || 0) * s); if (o.rot) rotate(o.rot);
    const q = o.sq || 0; scale(s * (o.flip ? -1 : 1) * (1 + q * .6), s * (1 - q));
    const key = who + (o.key || ''); body(p => boilSeed(key + p)); pop();
  };
  const F = (o, seed) => { const f = o.face || {}, on = o.on ?? 1; return { ...f, shut: Math.max(f.shut || 0, 1 - on, f.stare ? 0 : blink(o.t ?? T, seed)) }; };

  // ---- the cello that is an accordion (and, with crook, its cousin) ----
  // b: bellows height (30..130, rest 44), fan: the belly's opening angle, crook: 0 = straight, 1 = the cousin
  function cello(x, y, s, o = {}) {
    const b = o.b ?? 44, fan = o.fan || 0, k = o.crook || 0, on = o.on ?? 1;
    const col = k ? '#C79A45' : C.wood, dk = k ? '#8A6426' : C.woodDk, lt = k ? '#E9C877' : C.woodLt, bel = k ? C.teal : C.red, belDk = k ? C.tealDk : C.redDk;
    place(k ? 'cousin' : 'cello', x, y, s, o, rs => {
      const top = -118 - b, c = Math.cos(fan), n = Math.sin(fan), U = ([px, py]) => [px * c - py * n, top + px * n + py * c];   // the upper half rides on the bellows
      rs('pin'); solid([[-5, -26], [5, -26], [3, -4], [-3, -4]], C.steel, 1.1); solid(ellPts(0, -4, 8, 5, 12), PAL.ink, 1);
      if (on > .3) {   // little feet either side of the pin
        rs('feet'); const w = o.step || 0;
        for (const q of [-1, 1]) { const f = [q * 34, -Math.max(0, q * w) * 16]; tube([[q * 30, -30], [q * 35, -16 + f[1] * .6], f], 11, 9, dk, 1.1); solid(blob([[f[0] - 12 + q * 7, f[1] - 2], [f[0] + q * 7, f[1] - 13], [f[0] + 15 + q * 7, f[1] - 2], [f[0] + q * 7, f[1] + 1]], 4), PAL.ink, 1); }
      }
      // arms behind the belly are drawn after it, in front (hands press the bellows)
      rs('neck'); push(); { const [nx, ny] = U([0, -88]); translate(nx, ny); rotate(fan + k * .42 + (o.neck || 0)); }
      const L = k ? 96 : 122, crook = k * 16;
      solid([[-15, 4], [-12, -L * .5], [-11 + crook, -L], [11 + crook, -L], [12, -L * .5], [15, 4]], dk, 1.4);
      flat([[-10, 2], [-8 + crook * .9, -L + 6], [8 + crook * .9, -L + 6], [10, 2]], C.cream);                     // piano keys where the strings should be
      const nk = k ? 7 : 9;
      for (let i = 1; i < nk; i++) { const yy = lerp(2, -L + 6, i / nk), xx = crook * .9 * i / nk; line([[-10 + xx, yy], [9 + xx, yy]], .6, PAL.ink, 0); if (i % 7 !== 3 && !(k && i === 4)) solid([[-9 + xx, yy - 3], [1 + xx, yy - 3], [1 + xx, yy + 3], [-9 + xx, yy + 3]], C.key, .3); }
      for (const [px, py, q] of [[-10, -L - 10, -1], [10, -L - 18, 1], [-10, -L - 26, -1]]) solid(ellPts(px + crook + q * 12, py, 9, 5, 10, 0, q * .3), PAL.ink, .8);
      // the scroll: one ribbon that curls up
      tube([[crook, -L + 4], [crook - 1, -L - 26], [crook + 6, -L - 46], [crook - 8, -L - 60], [crook - 24, -L - 50], [crook - 20, -L - 35], [crook - 9, -L - 38]], 23, 9, col, 1.5);
      pop();
      // bellows
      const wL = [], wR = [], m = 10, [tl, tr] = [U([-60, 0]), U([60, 0])];
      for (let j = 0; j <= m; j++) { const q = j / m, out = j % 2 ? 17 : -3, bow = Math.sin(q * Math.PI) * (52 - b) * .16; wL.push([lerp(-62, tl[0], q) - out - bow, lerp(-116, tl[1], q)]); wR.push([lerp(62, tr[0], q) + out + bow, lerp(-116, tr[1], q)]); }
      rs('bellows'); solid(wL.concat([...wR].reverse()), bel, 1.6);
      for (let j = 0; j < m; j++) if (j % 2) flat([wL[j], wL[j + 1], wR[j + 1], wR[j]], belDk);
      for (let j = 1; j < m; j++) line([wL[j], wR[j]], j % 2 ? .9 : .5, j % 2 ? PAL.ink : C.cream, 0);
      // lower half: hips
      rs('low'); const low = through(mir([[62, -122], [70, -108], [92, -86], [95, -62], [78, -34], [44, -20], [0, -16]]), 4);
      solid(low, col, 1.8); soft([[-86, -58], [-40, -40], [40, -40], [86, -58], [80, -38], [50, -23], [0, -19], [-50, -23], [-80, -38]], dk, 120); soft(ellPts(-46, -92, 26, 12, 14, 0, -.5), lt, 150);
      solid([[-64, -124], [64, -124], [64, -112], [-64, -112]], k ? '#7A5A22' : '#5E2519', 1.1);
      for (const q of [-1, 1]) { line([[q * 44, -96], [q * 34, -90], [q * 38, -72], [q * 46, -56], [q * 37, -48]], 1.7); }          // f-holes
      solid(blob([[-9, -74], [9, -74], [13, -36], [0, -28], [-13, -36]], 4), PAL.ink, .8);
      for (const q of [-5, 0, 5]) line([[q, -110], [q, -72]], .5, C.cream, 0);
      // upper half: head and shoulders
      rs('up'); const up = through(mir([[60, 0], [68, -10], [80, -32], [78, -60], [58, -84], [30, -94], [0, -97]]), 4).map(U);
      solid(up, col, 1.8); soft([[-72, -28], [0, -10], [72, -28], [66, -8], [58, -2], [-58, -2], [-66, -8]].map(U), dk, 110); soft(ellPts(...U([-40, -76]), 22, 9, 14, 0, fan - .4), lt, 160);
      solid([[-62, 5], [62, 5], [62, -6], [-62, -6]].map(U), k ? '#7A5A22' : '#5E2519', 1.1);
      // face
      push(); translate(0, top); rotate(fan); rs('face'); const f = F(o, k ? 4 : 1), up2 = o.brow || 0;
      if (k) { eye(-27, -52, 19, { ...f, pr: .34 }); eye(24, -58, 13, { ...f, lx: (f.lx || 0) + .5, ly: (f.ly || 0) - .3, pr: .5 }); }
      else { eye(-24, -51, 17, { lidCol: dk, ...f }); eye(24, -51, 17, { lidCol: dk, ...f }); }
      if (on > .3) {
        if (k) { line([[-44, -82], [-26, -86 - up2 * 8], [-10, -78]], 1.6); line([[12, -80 - up2 * 10], [26, -84], [40, -76]], 1.4); }
        else { for (const q of [-1, 1]) line([[q * 43, -72 - up2 * 5], [q * 27, -79 - up2 * 7], [q * 10, -75 - up2 * 7]], 2.2); }
      }
      if (k) { const mo = o.mouth ?? .3; if (on > .3) { solid(blob([[-14, -28], [16, -31], [12, -20 + mo * 8], [-6, -17 + mo * 8]], 4), '#5A1F2A', 1.1); flat(ellPts(8, -17 + mo * 9, 8, 7, 12), PAL.rose); } else line([[-12, -26], [12, -28]], 1.2); }
      else {   // the moustache, of which it is proud
        const mo = o.mouth || 0; if (mo > .05) solid(ellPts(0, -15, 9 + 4 * mo, 3 + 8 * mo, 14), '#5A1F2A', 1);
        const w = o.twirl || 0, M = q => blob([[0, -34], [q * 20, -34], [q * 38, -24], [q * 50, -36 - w * 8], [q * 47, -46 - w * 10], [q * 58, -36 - w * 8], [q * 46, -17], [q * 22, -18], [0, -24]], 4);
        solid(M(-1), PAL.ink, .8); solid(M(1), PAL.ink, .8);
      }
      pop();
      // arms: elbows out, hands on its own belly
      if (on > .3) { rs('arms'); for (const q of [-1, 1]) { const h = o['h' + (q < 0 ? 'L' : 'R')], S = U([q * 74, -34]), mid = [q * (74 + (52 - b) * .12), -118 - b * .45 + q * fan * 40]; limb(S, h || mid, q * -.5 * (h ? .5 : 1), 13, col, 13); } }
    });
  }

  // ---- the horn ---- sheet: 0..1 the music unrolled, blow: 0..1 (the bell swells), tie: bow tie crookedness (rad)
  function horn(x, y, s, o = {}) {
    const on = o.on ?? 1, bl = o.blow || 0, h = lerp(0, 46, o.up ?? on);   // it sits flat on its coil until it stands up
    place('horn', x, y, s, o, rs => {
      const cy = -80 - h;
      if (h > 4) { rs('legs'); for (const q of [-1, 1]) { tube([[q * 20, cy + 62], [q * 21, cy * .3 + 0], [q * 21, -4]], 9, 8, PAL.ink, .8); solid(blob([[q * 21 - 13 + q * 6, -1], [q * 21 + q * 4, -14], [q * 21 + 15 + q * 6, -1]], 5), C.cream, 1.1); } }
      push(); translate(0, cy);
      // the bell, behind the coil: out to the right and up
      rs('bell'); const g = 1 + bl * .22, bx = 122, by = -62, R = 60 * g;
      const path = through([[10, 64], [66, 56], [104, 20], [bx - 6, by + 22]], 6), W = path.map((p, i) => lerp(20, 34, i / (path.length - 1)));
      tube(path, 22, 44, C.brass, 1.5);
      solid(blob([[bx - 24, by + 34], [bx - 30, by + 14], [bx - R * .96, by - 8], [bx - R * .9, by - 26 * g], [bx + R * .8, by - 30 * g], [bx + R * 1.02, by - 6], [bx + 30, by + 18], [bx + 14, by + 34]], 4), C.brass, 1.5);
      solid(ellPts(bx, by - 18 * g, R * 1.04, 27 * g, 26, 0, -.06), C.brassLt, 1.6); solid(ellPts(bx, by - 17 * g, R * .8, 19 * g, 22, 0, -.06), C.hole, 1); flat(ellPts(bx + 8, by - 14 * g, R * .55, 9 * g, 18, 0, -.06), '#6E3F22');
      // mouthpiece: curls up like a quiff
      rs('pipe'); tube([[-48, -44], [-72, -66], [-70, -92], [-48, -100]], 11, 9, C.brassDk, 1.2); solid([[-50, -109], [-34, -114], [-32, -92], [-49, -93]], C.brassLt, 1.2);
      rs('valves'); for (let i = 0; i < 3; i++) { const d = i === (o.valve ?? -1) ? 7 : 0, vx = -16 + i * 17; solid(rectPts(vx - 5, -90 + d, 10, 24), C.steelLt, 1); solid(ellPts(vx, -91 + d, 9, 5, 12), C.cream, 1); }
      rs('coil'); solid(ellPts(0, 0, 78, 76, 32), C.brass, 1.8); soft(blob([[-70, 20], [-40, 60], [0, 72], [44, 58], [70, 20], [50, 34], [0, 52], [-48, 38]], 4), C.brassDk, 150);
      paint(ellPts(0, 0, 63, 61, 28), { ink: PAL.ink, sw: 1 }); line([[-66, -30], [-46, -57], [-14, -69]], 2, C.brassLt);
      solid(ellPts(0, -2, 51, 49, 26), '#F6CC66', 1.3);
      // face: heavy lids, one raised brow
      rs('face'); const f = F(o, 2);
      eye(-19, -10, 15, { lid: .42, lidCol: C.brassDk, ...f }); eye(19, -10, 15, { lid: .42, lidCol: C.brassDk, ...f });
      if (on > .3) { const br = o.brow || 0; line([[-36, -33 - br * 5], [-20, -36 - br * 10], [-7, -30 - br * 4]], 2); line([[36, -36 - br * 10], [20, -36 - br * 6], [7, -29 + br * 2]], 2); }
      if (bl > .05) solid(ellPts(0, 22, 7 + 3 * bl, 6 + 4 * bl, 12), '#5A1F2A', 1); else line(o.sad ? [[-11, 25], [0, 19], [11, 25]] : [[-10, 21], [0, 22], [10, 21]], 1.5);
      // the bow tie
      rs('tie'); push(); translate(0, 58); rotate(o.tie || 0); solid(blob([[-3, -5], [-34, -19], [-39, 0], [-34, 19], [-3, 5]], 4), C.red, 1.4); solid(blob([[3, -5], [34, -19], [39, 0], [34, 19], [3, 5]], 4), C.red, 1.4);
      for (const [a, b] of [[-26, -7], [-18, 4], [-30, 7], [26, -7], [18, 4], [30, 7]]) flat(ellPts(a, b, 3.2, 3.2, 8), C.cream); solid(ellPts(0, 0, 8, 9, 12), C.redDk, 1.2); pop();
      // the music
      const sh = o.sheet ?? on; if (on > .3) {
        rs('music'); const hx = -104 + (o.sx || 0), hy = -6 + (o.sy || 0), H2 = 14 + 92 * sh + 1000 * (o.long || 0), hL = o.hL || [hx + 8, hy + 6];
        if (sh > .02 && !o.noSheet) { solid([[hx - 34, hy], [hx + 34, hy - 4], [hx + 36, hy + H2 - 4], [hx - 32, hy + H2]], C.cream, 1.2); for (let r = 0; r < 34; r++) { const yy = hy + 20 + r * 30; if (yy + 8 > hy + H2) break; for (let l = 0; l < 3; l++) line([[hx - 27, yy + l * 5], [hx + 29, yy - 2 + l * 5]], .35, '#8A7A86', 0); for (let q = 0; q < 4; q++) flat(ellPts(hx - 18 + q * 13, yy + 9 - 3 * ((q + r) % 4), 4, 3.2, 8), PAL.ink); } tube([[hx - 36, hy + H2], [hx, hy + H2 - 2], [hx + 40, hy + H2 - 4]], 11, 11, '#E9D9B8', 1.1); tube([[hx - 38, hy], [hx, hy - 2], [hx + 38, hy - 4]], 9, 9, '#E9D9B8', 1.1); }
        rs('arms'); limb([-66, 14], hL, .25, 10, C.brass, 10); limb([58, 40], o.hR || [40, 60], -.4, 10, C.brass, 10);
      }
      pop();
    });
  }

  // ---- the bee, alone ---- r: body size; goggles always. beam 0..1 = the headlights
  function bee(x, y, r, o = {}) {
    push(); translate(x, y); rotate(o.rot || 0); const key = 'bee' + (o.key || ''), q = r / 34; scale(q);
    boilSeed(key + 'wing'); if (!o.noWings) { const w = o.flap ?? Math.sin((o.t ?? T) * 70); for (const s of [-1, 1]) paint(blob([[s * 12, -20], [s * 34, -54 - w * 10], [s * 62, -46 - w * 16], [s * 52, -20 - w * 4]], 5), { wash: '#E9F3F4', ink: PAL.ink, sw: 1 }); }
    boilSeed(key + 'body'); solid(ellPts(0, 0, 34, 32, 26), C.bee, 1.6);
    for (const [y0, y1] of [[14, 20], [25.5, 31.5]]) { const w = v => 33.5 * Math.sqrt(Math.max(0, 1 - (v / 32) ** 2)); flat([[-w(y0), y0], [w(y0), y0], [w(y1), y1], [-w(y1), y1]], PAL.ink); }
    for (const s of [-1, 1]) { line([[s * 8, -29], [s * 14, -44], [s * 24, -48]], 1.4); flat(ellPts(s * 25, -48, 4.5, 4.5, 10), PAL.ink); }
    boilSeed(key + 'face'); const f = F(o, 3), on = o.on ?? 1;
    line([[-32, -9], [0, -12], [32, -9]], 3, '#7A4A2C', .3);
    for (const s of [-1, 1]) { solid(ellPts(s * 14.5, -8, 14, 14, 20), C.copper, 1.1); if (o.beam) flat(ellPts(s * 14.5, -8, 11, 11, 18), mixCol('#FFF8E8', '#FFF3A8', o.beam)); else eye(s * 14.5, -8, 11, { white: '#E9F7F2', ...f, shut: 0, pr: (f.shut > .75) ? .001 : .45 }); if (!o.beam && f.shut > .75) line([[s * 14.5 - 7, -7], [s * 14.5, -4], [s * 14.5 + 7, -7]], 1.2); }
    if (on > .3) { const m = o.mouth ?? .2; if (m > .1) solid(blob([[-7, 7], [7, 7], [0, 9 + 9 * m]], 4), '#5A1F2A', .9); }
    pop();
  }
  // ---- the bee in the tuba ---- blow 0..1, beam 0..1 headlights, peek: how far the bee sticks out (0 inside .. 1), valve
  function tuba(x, y, s, o = {}) {
    const bl = o.blow || 0, g = 1 + bl * .1;
    place('tuba', x, y, s, o, rs => {
      const bx = -4, by = -226, R = 112 * g, Ry = 92 * g;
      rs('feet'); for (const q of [-1, 1]) solid(blob([[q * 50 - 20, -1], [q * 50 - 12, -16], [q * 50 + 12, -16], [q * 50 + 20, -1]], 4), C.tubaDk, 1.3);
      rs('neck'); solid(blob([[58, -52], [94, -110], [84, -186], [30, -168], [40, -110], [22, -70]], 5), C.tuba, 1.6);
      rs('coil'); solid(blob([[-84, -40], [-96, -96], [-70, -150], [0, -164], [70, -150], [92, -92], [80, -36], [40, -10], [-44, -10]], 5), C.tuba, 1.8);
      soft(blob([[-84, -46], [-40, -30], [40, -30], [82, -50], [70, -24], [36, -12], [-40, -12], [-72, -24]], 4), C.tubaDk, 150);
      solid(blob([[-46, -46], [-54, -92], [-36, -124], [0, -130], [36, -124], [52, -90], [44, -44], [0, -34]], 5), '#6F8F8B', 1.4);        // seen through the coil
line([[-62, -44], [-70, -94], [-50, -136]], 1.2); line([[60, -40], [68, -92], [48, -136]], 1.2);
      rs('valves'); for (let i = 0; i < 3; i++) { const vx = 2 + i * 20, d = i === (o.valve ?? -1) ? 12 : 0; solid(rectPts(vx - 8, -84, 16, 58), C.brass, 1.2); solid(rectPts(vx - 3, -100 + d, 6, 18), C.steelLt, .8); solid(ellPts(vx, -102 + d, 10, 5, 12), C.cream, 1); }
      line([[-78, -112], [-58, -146], [-24, -157]], 2.4, C.tubaLt);
      rs('bell'); solid(ellPts(bx, by, R, Ry, 40), C.brass, 1.9); solid(ellPts(bx, by, R * .9, Ry * .89, 36), C.tubaLt, 1.1); solid(ellPts(bx + 1, by + 4, R * .78, Ry * .77, 32), C.tubaDk, 1); flat(ellPts(bx + 2, by + 7, R * .65, Ry * .64, 28), C.hole);
      line([[bx - R * .8, by - Ry * .28], [bx - R * .55, by - Ry * .66], [bx - R * .15, by - Ry * .82]], 2, '#C9D6EE');
      const pk = o.peek ?? .6; if (o.bee !== false) {
        const Bx = bx + 2 + (o.beeX || 0), By = by + 12 - pk * 6 - bl * 10 + (o.beeY || 0);
        bee(Bx, By, 50 * (.8 + pk * .3), { ...o, rot: o.beeRot || 0, key: 'T' + (o.key || '') });
        if ((o.on ?? 1) > .3 && pk > 0) for (const q of [-1, 1]) solid(ellPts(bx + q * 44, by + Ry * .7, 10, 8, 12), C.bee, 1.2);                              // hands on the rim
      }
    });
  }

  // ---- the latch and its pipe ---- arm: hammer angle (0 = touching the pipe, 1 = right back); pipeV: the pipe's shiver (px); turn: screw-eye angle
  function latch(x, y, s, o = {}) {
    const on = o.on ?? 1; 
    place('latch', x, y, s, o, rs => {
      rs('pipe'); push(); translate(96 + (o.pipeV || 0), 0); tube([[0, -8], [0, -120], [0, -176], [14, -194], [40, -196]], 26, 26, C.copper, 1.6); line([[-7, -20], [-7, -100], [-7, -170]], 1.6, '#F2B78C'); solid(rectPts(-20, -14, 40, 14), C.copperDk, 1.3); solid(rectPts(-18, -150, 36, 13), C.copperDk, 1.2); solid(rectPts(34, -214, 13, 36), C.copperDk, 1.2); pop();
      if (on > .3) { rs('feet'); for (const q of [-1, 1]) solid(blob([[-30 + q * 24 - 13, 0], [-30 + q * 24, -14], [-30 + q * 24 + 13, 0]], 5), PAL.ink, 1); }
      rs('plate'); solid(rrPts(-80, -166, 100, 158, 20), C.steel, 1.8); soft(rectPts(-76, -50, 92, 38), C.steelDk, 110); line([[-68, -40], [-69, -90], [-66, -148]], 1.7, '#F2F6F6');
      const f = F(o, 5), a = o.turn ?? (f.lx || 0) * .7;
      rs('eyes'); for (const q of [-1, 1]) { const ex = -30 + q * 24, ey = -122; solid(ellPts(ex, ey, 19, 19, 20), C.steelLt, 1.5); const r = 14, A = a * 1 + (f.shut > .75 ? 0 : (o.ly ?? f.ly ?? 0) * .9 * q) + (f.shut > .75 ? 0 : Math.PI / 2 * (o.awake ?? on)); const mx = (f.lx || 0) * 3, my = (f.ly || 0) * 3; tube([[ex + mx - Math.cos(A) * r, ey + my - Math.sin(A) * r], [ex + mx + Math.cos(A) * r, ey + my + Math.sin(A) * r]], 6.5, 6.5, PAL.ink, .4); }
      rs('key'); const m = o.mouth ?? .2; solid(ellPts(-30, -78, 11 + m * 3, 11 + m * 4, 18), PAL.ink, .5); flat([[-35, -72], [-25, -72], [-19 - m * 0, -42], [-41, -42]], PAL.ink);
      rs('arm'); const A = -(o.arm ?? 0) * 1.25, px = 14, py = -78, ax = px + Math.cos(A) * 52, ay = py + Math.sin(A) * 52; tube([[px, py], [(px + ax) / 2, (py + ay) / 2], [ax, ay]], 13, 10, C.steelDk, 1.3);
      push(); translate(ax, ay); rotate(A); solid(rrPts(-9, -26, 25, 52, 6), C.red, 1.5); solid(rectPts(13, -20, 7, 40), C.steelLt, 1); pop();
      solid(ellPts(px, py, 11, 11, 16), C.brass, 1.3);
    });
  }

  // ---- the jar of peas ---- jump: 0..1 how high the peas are thrown, lid: px the cork lifts
  function jar(x, y, s, o = {}) {
    place('jar', x, y, s, o, rs => {
      const J = o.jump || 0; rs('glass'); solid(rrPts(-50, -138, 100, 136, 20), C.glass, 1.7);
      rs('peas'); for (let i = 0; i < 17; i++) { const r = Math.floor(i / 6), cx = -37 + (i % 6) * 15 + (r % 2 ? 7 : 0), cy = -14 - r * 13, up = J * (14 + 64 * hash(i + 3 + (o.n || 0) * 7)) * (r + 1) / 3; if (cx < 44) solid(ellPts(cx + J * 10 * (hash(i + (o.n || 0)) - .5), Math.max(-124, cy - up), 9, 9, 12), i % 3 ? C.pea : '#A5C96A', 1); }
      rs('face'); const f = F(o, 6); eye(-18, -92, 13, f); eye(18, -92, 13, f); const m = o.mouth ?? .1; if ((o.on ?? 1) > .3) { if (m > .15) solid(ellPts(0, -70, 7, 3 + m * 8, 12), '#5A1F2A', 1); else line([[-7, -71], [0, -68], [7, -71]], 1.4); }
      rs('shine'); line([[-41, -30], [-42, -80], [-38, -118]], 1.8, '#F7FFFC');
      rs('lid'); push(); translate(0, -138 - (o.lid || 0)); rotate(o.lidR || 0); solid([[-42, 2], [42, 2], [48, -26], [-48, -26]], C.cork, 1.6); for (const [a, b] of [[-26, -9], [4, -15], [27, -7], [-6, -5]]) flat(ellPts(a, b, 3, 2, 8), '#9A6B3E'); pop();
    });
  }

  // ---- the cassette, dripping ---- reel: angle, drops: [[k 0..1 fallen, size]], level 0..1 of the cup, sweat 0..1 (slides down), plop 0..1
  function cassette(x, y, s, o = {}) {
    const on = o.on ?? 1, H = o.H ?? lerp(56, 92, o.up ?? on);
    place('tape', x, y, s, o, rs => {
      const by = -H, lv = o.level ?? .3;
      if (H > 60 && !o.noLegs) { rs('legs'); for (const q of [-1, 1]) { tube([[q * 66, by - 10], [q * (76 + (o.knee || 0)), by * .5], [q * 72, -3]], 9, 8, PAL.ink, .8); solid(blob([[q * 74 - 13, 0], [q * 74, -13], [q * 74 + 13, 0]], 5), C.tapeDk, 1.1); } }
      if (!o.noCup) { rs('cup'); solid(ribbon([[36, -44], [60, -42], [58, -18], [32, -14]], 8, 8), C.cream, 1.1); solid(blob([[-42, -52], [42, -52], [36, -14], [18, -2], [-18, -2], [-36, -14]], 4), C.cream, 1.5); flat([[-39, -36], [39, -36], [37, -27], [-37, -27]], C.teal); solid(ellPts(0, -52, 42, 9, 22), '#E8DCC0', 1.2); if (lv > .05) flat(ellPts(0, -52 + (1 - lv) * 4, 38 * (.75 + .25 * lv), 7 * (.6 + .4 * lv), 20), C.water); }
      rs('drops'); for (const [k, z] of o.drops || []) if (k < 1) { const dy = by - 6 + (H - 48) * k * k * 1.0 + 6 * k, r = 8.5 * z; solid(blob([[0, dy - r * 1.9], [r * .85, dy], [0, dy + r], [-r * .85, dy]], 4), C.water, 1); }
      if (o.plop > .02) for (const q of [-1, 1]) { const u = 1 - o.plop; flat(ellPts(q * (12 + 34 * u), -60 - 70 * u * (1 - u) * 2, 6 * o.plop + 1, 6.5 * o.plop + 1, 8), '#4E9FD0'); }
      push(); translate(0, by); rotate(o.tilt || 0);
      rs('body'); solid(rrPts(-104, -134, 208, 132, 12), C.tape, 1.9); soft(rectPts(-100, -40, 200, 34), C.tapeDk, 120);
      solid(rrPts(-88, -122, 176, 82, 8), C.cream, 1.3); flat(rectPts(-86, -56, 172, 8), C.teal); flat(rectPts(-86, -48, 172, 7), C.brass); line([[-70, -112], [0, -113], [70, -112]], .5, '#A99A9A', 0);
      solid(rrPts(-72, -102, 144, 50, 24), '#3A2C3E', 1.3);
      const f = F(o, 7); rs('reels'); for (const q of [-1, 1]) { const ex = q * 42, ey = -77, a = (o.reel || 0) + q; solid(ellPts(ex, ey, 24, 24, 22), '#FFF8E8', 1.3); for (let i = 0; i < 6; i++) { const A = a + i * TAU / 6; tube([[ex + Math.cos(A) * 23, ey + Math.sin(A) * 23], [ex + Math.cos(A) * 17, ey + Math.sin(A) * 17]], 7, 6, '#3A2C3E', .2); } if (on > .3) { flat(ellPts(ex + (f.lx || 0) * 8, ey + (f.ly || 0) * 8, 8.5, 9.5, 14), PAL.ink); flat(ellPts(ex + (f.lx || 0) * 8 - 3, ey + (f.ly || 0) * 8 - 4, 2.6, 3, 8), '#FFF8E8'); } }
      rs('mouth'); solid([[-58, -2], [58, -2], [48, -31], [-48, -31]], C.tapeDk, 1.4); const m = o.mouth ?? .15; solid(ellPts(0, -14, 13 + m * 4, 3 + m * 9, 16), '#3A1520', 1.1);
      pop();
      if (o.sweat >= 1) { rs('sweat'); flat(ellPts(88, -2, 17, 4, 14), C.water); } else if (o.sweat > 0) { rs('sweat'); const yy = -122 + 112 * o.sweat, r = 14 * (o.sweatK ?? 1); solid(blob([[84, yy - r * 2.1], [84 + r * .9, yy], [84, yy + r], [84 - r * .9, yy]], 4), C.water, 1.3); }
    });
  }

  // ---- the timer (a slide projector with a dial for a face) ---- left: 1..0 of the time to go, tock: ±1, ring 0..1
  function timer(x, y, s, o = {}) {
    const r = o.ring || 0, t = o.t ?? T;
    place('timer', x + r * 5 * s * Math.sin(t * 95), y, s, { ...o, rot: (o.rot || 0) + .035 * (o.tock || 0) + r * .05 * Math.sin(t * 77) }, rs => {
      rs('feet'); for (const q of [-1, 1]) solid(rectPts(q * 62 - 10, -14, 20, 13), PAL.ink, 1);
      rs('lens'); solid([[70, -88], [118, -96], [118, -32], [70, -40]], C.steelDk, 1.5); solid(ellPts(119, -64, 13, 33, 20), C.steelLt, 1.4); solid(ellPts(121, -64, 7, 22, 16), '#7FB6C4', 1);
      rs('tray'); for (let i = 0; i < 9; i++) { const a = (i + (o.slide || 0)) / 9 * Math.PI, sx = -Math.cos(a) * 72 - 6; solid(rectPts(sx - 6, -148 - Math.sin(a) * 8, 12, 26), i % 2 ? C.cream : '#F2C9B2', .9); }
      solid(ellPts(-6, -122, 92, 15, 26), '#4C4458', 1.5);
      rs('bell'); solid(rectPts(-11, -170, 10, 26), C.steelDk, 1); push(); translate(-6, -166); rotate(r * .3 * Math.sin(t * 88)); solid(blob([[-30, 4], [-26, -18], [0, -30], [26, -18], [30, 4]], 5), C.brass, 1.5); solid(ellPts(0, -32, 6, 6, 10), C.brassDk, 1); pop();
      rs('body'); solid(rrPts(-86, -112, 166, 100, 14), '#D86A4C', 1.9); soft(rectPts(-82, -46, 158, 30), '#8E3526', 120); for (let i = 0; i < 3; i++) line([[54, -36 + i * 8], [72, -36 + i * 8]], 1.1);
      rs('dial'); const cx = -18, cy = -68, R = 56; solid(ellPts(cx, cy, R, R, 34), '#FFF8E8', 1.9); paint(ellPts(cx, cy, R * .86, R * .86, 30), { ink: '#B9A890', sw: .5 });
      const left = o.left ?? 1, wedge = [[cx, cy]]; if (left > .01) { for (let i = 0; i <= 20; i++) { const A = -Math.PI / 2 + left * TAU * .92 * i / 20; wedge.push([cx + Math.cos(A) * R * .84, cy + Math.sin(A) * R * .84]); } flat(wedge, '#F3B49B'); }
      for (let i = 0; i < 12; i++) { const A = i * TAU / 12, a = i % 3 ? .82 : .74; line([[cx + Math.cos(A) * R * a, cy + Math.sin(A) * R * a], [cx + Math.cos(A) * R * .92, cy + Math.sin(A) * R * .92]], i % 3 ? .8 : 1.5, PAL.ink, 0); }
      rs('face'); const f = F(o, 8); for (const q of [-1, 1]) { const ex = cx + q * 19, ey = cy - 8; if (f.shut > .75) line([[ex - 7, ey], [ex, ey + 2], [ex + 7, ey]], 1.6); else { flat(ellPts(ex + (f.lx || 0) * 4, ey + (f.ly || 0) * 4, 5.5 + r * 3, 7.5 + r * 4, 12), PAL.ink); line([[ex - 9, ey - 9 - r * 8], [ex + 9, ey - 9 - r * 8]], 1.5, PAL.ink, 0); } }
      if (r > .1) solid(ellPts(cx, cy + 28, 15, 13, 16), '#5A1F2A', 1.2); else line([[cx - 11, cy + 25], [cx, cy + 23], [cx + 11, cy + 25]], 1.6);
      rs('hand'); const A = -Math.PI / 2 + left * TAU * .92 + .06 * (o.tock || 0); tube([[cx, cy], [cx + Math.cos(A) * R * .4, cy + Math.sin(A) * R * .4], [cx + Math.cos(A) * R * .82, cy + Math.sin(A) * R * .82]], 10, 3, C.red, 1); solid(ellPts(cx, cy, 8, 8, 12), C.redDk, 1.1);
    });
  }
  // the ball that goes past once
  function ball(x, y, r, rot = 0, sq = 0) {
    push(); translate(x, y); scale(1 + sq * .6, 1 - sq); rotate(rot); boilSeed('ball'); solid(ellPts(0, 0, r, r, 28), '#2E7FA8', 1.6);
    flat(blob([[-r * .94, -r * .24], [0, -r * .4], [r * .94, -r * .24], [r * .94, r * .24], [0, r * .12], [-r * .94, r * .24]], 4), C.cream); flat(starPts(0, -r * .1, r * .3, .45, 5, -1.5), C.brass); paint(ellPts(0, 0, r, r, 28), { ink: PAL.ink, sw: 1.6 }); pop();
  }
  return { C, cello, horn, bee, tuba, latch, jar, cassette, timer, ball };
})();
