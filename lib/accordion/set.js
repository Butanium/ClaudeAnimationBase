// acc_set.js: the kitchen, in one world: the wide shot is camBegin(960, 540, 1). Everything outside the camera's view is skipped.
const SET = (() => {
  const { blob, mir, solid, flat, soft, line, tube } = AC, C = CAST.C;
  const SHELF = 560, COUNTER = 700, FLOOR = 968, OV = { x: 1190, w: 340 }, DOOR = { x0: 1570, x1: 1840, y: 330 };
  const X = { timer: 166, horn: 318, latch: 458, tuba: 608, cello: 746, cousin: 866, jar: 944, tape: 1040 }, S = .54;
  const P = { wall: '#F4D78E', wallDk: '#E3BC6B', tile: '#A9CFC6', grout: '#C9E2DA', wood: '#C98B56', woodDk: '#96603A', cup: '#F1C766', cupDk: '#D6A244', cream: '#FFF1D6', enamel: '#3C7C80', enamelDk: '#28565F', enamelLt: '#6FA9A6', floor: '#C9775A', floorLt: '#E9C9A0', sky: '#BFE0E4', skyLo: '#FCD9A0' };
  const view = () => { if (!CAM) return [0, 0, W, H]; const w = W / CAM.zoom / 2 + 60, h = H / CAM.zoom / 2 + 60; return [CAM.cx - w, CAM.cy - h, CAM.cx + w, CAM.cy + h]; };
  const sees = (x0, y0, x1, y1) => { const v = view(); return x1 > v[0] && x0 < v[2] && y1 > v[1] && y0 < v[3]; };
  const box = (x, y, w, h, col, sw = 1.4, ink = PAL.ink) => solid(rectPts(x, y, w, h, 1), col, sw, ink);

  function wall(t, o) {
    const [x0, y0, x1, y1] = view();
    boilSeed('wall'); flat(rectPts(x0, y0, x1 - x0, y1 - y0), P.wall);
    if (sees(1130, 0, 2200, 980)) { boilSeed('wall2'); for (let i = 0; i < 9; i++) { const x = 1160 + i * 92; flat(rectPts(x, -200, 34, 1160), '#F7DF9F'); } }
    if (sees(-400, -200, 1130, 700)) {
      flat(rectPts(-420, -200, 1550, 905), P.tile);
      boilSeed('grout'); for (let y = -90; y < 700; y += 92) if (y > y0 && y < y1) inkLine([[Math.max(-420, x0), y], [Math.min(1130, x1), y]], 1.1, P.grout, 'ink', 0);
      for (let x = -390; x < 1130; x += 92) if (x > x0 && x < x1) inkLine([[x, Math.max(-200, y0)], [x, Math.min(700, y1)]], 1.1, P.grout, 'ink', 0);
      for (const [i, j, c] of [[2, 1, 0], [5, 0, 1], [7, 5, 0], [10, 2, 1], [13, 4, 0], [4, 4, 1], [15, 1, 0], [9, 6, 1]]) { const tx = -390 + i * 92 + 46, ty = -90 + j * 92 + 46; if (sees(tx - 40, ty - 40, tx + 40, ty + 40)) { flat(starPts(tx, ty, 22, .42, 4, 0), c ? '#F0C98A' : '#8FBDB6'); } }
      boilSeed('edge'); inkLine([[1131, -200], [1131, 200], [1131, 690]], 1, PAL.ink, 'ink', 0);
    }
    // the sun on the wall, sinking a little through the film
    if (!o.noSun) { const q = clamp(t / 100), sx = 330 + 120 * q, sy = 130 + 60 * q; if (sees(sx - 100, sy, sx + 700, sy + 420)) { boilSeed('sun'); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const px = sx + a * 236 - b * 74, py = sy + b * 176 + a * 26; paint([[px, py], [px + 214, py + 24], [px + 146, py + 186], [px - 68, py + 162]], { wash: mixCol('#D2E3BF', '#EBD9A8', q), ink: null }); } } }
  }
  function windowSet(t, o) {
    if (!sees(1150, 60, 1520, 500)) return;
    const x = 1192, y = 108, w = 290, h = 330, q = clamp(t / 100); boilSeed('win');
    box(x - 16, y - 16, w + 32, h + 32, P.cream, 1.7); flat(rectPts(x, y, w, h), mixCol(P.sky, '#F7CFA0', .25 + .5 * q)); flat(rectPts(x, y + h * .52, w, h * .48), mixCol('#F6E3B4', '#F6B27C', q));
    flat(ellPts(x + 205, y + 120 + 100 * q, 27, 27, 24), '#FFF0B8');
    flat([[x, y + h * .72], [x + 70, y + h * .62], [x + 150, y + h * .7], [x + 230, y + h * .58], [x + w, y + h * .66], [x + w, y + h], [x, y + h]], '#8DB57E'); flat([[x, y + h * .84], [x + 110, y + h * .78], [x + w, y + h * .86], [x + w, y + h], [x, y + h]], '#6E9F66');
    box(x + w / 2 - 6, y, 12, h, P.cream, 1); box(x, y + h * .48, w, 11, P.cream, 1); paint(rectPts(x, y, w, h), { ink: PAL.ink, sw: .9 });
    // two gingham curtains; dance: 0..1
    const d = o.dance || 0; for (const s of [-1, 1]) { boilSeed('cur' + s); const cx = s < 0 ? x - 26 : x + w + 26, sw = Math.sin(t * 1.3 + s) * 5 + d * 34 * Math.sin(AC.ph(t) * Math.PI / 2 + s * .6), e = -s, L = [], R = []; for (let i = 0; i <= 6; i++) { const k = i / 6, yy = y - 28 + k * 300; L.push([cx + e * k * k * sw * .3, yy]); R.push([cx + e * (92 - 34 * Math.sin(k * 2.6) + k * k * sw + 5 * Math.sin(k * 9 + t * 2)), yy]); } solid(L.concat([...R].reverse()), C.red, 1.5); for (let j = 1; j < 4; j++) line(L.map((p, i) => [lerp(p[0], R[i][0], j / 4), p[1] + 4]).slice(0, 7), 2.2, '#F0907C', .3); for (let j = 1; j < 6; j++) line([L[j], R[j]], 1.8, '#F0907C', 0); }
    boilSeed('rod'); tube([[x - 46, y - 32], [x + w / 2, y - 34], [x + w + 46, y - 32]], 11, 11, P.woodDk, 1.2);
    boilSeed('sill'); box(x - 34, y + h + 10, w + 68, 18, P.cream, 1.5); solid([[x + 34, y + h - 32], [x + 84, y + h - 32], [x + 77, y + h + 10], [x + 41, y + h + 10]], '#C9674A', 1.3); const k = d * 5 * Math.sin(AC.ph(t) * Math.PI / 2); solid(blob([[x + 45, y + h - 32], [x + 40 + k, y + h - 74], [x + 59 + k * 1.6, y + h - 94], [x + 78 + k, y + h - 72], [x + 73, y + h - 32]], 4), '#6E9F58', 1.3); solid(blob([[x + 74, y + h - 52], [x + 96 + k, y + h - 58], [x + 98 + k, y + h - 78], [x + 88 + k, y + h - 78], [x + 84, y + h - 64]], 4), '#6E9F58', 1); flat(ellPts(x + 59 + k * 1.6, y + h - 95, 6, 6, 10), PAL.rose);
  }
  // spoons and lids on a rail over the shelf. swing: amplitude 0..1
  const HANG = [[205, 'ladle'], [320, 'lid'], [436, 'spoon'], [540, 'whisk'], [660, 'pan'], [790, 'spoon'], [886, 'lid'], [1000, 'fork']];
  function rail(t, o) {
    if (!sees(100, 90, 1120, 340)) return; const y = 140, d = o.dance || 0;
    boilSeed('rail'); tube([[130, y], [600, y + 2], [1080, y]], 9, 9, C.brassDk, 1.2); for (const x of [150, 1060]) solid(ellPts(x, y, 10, 10, 14), C.brass, 1.1);
    HANG.forEach(([x, kind], i) => {
      boilSeed('hang' + i); push(); translate(x, y + 4); rotate(.02 * Math.sin(t * 1.1 + i) + d * .3 * Math.sin(AC.ph(t) * Math.PI / 2 + (i % 3) * .9)); scale(1, 1);
      line([[0, -8], [6, 0], [0, 7]], 1.4, PAL.ink); const H = C.steelLt;
      if (kind === 'spoon') { tube([[0, 8], [0, 50], [0, 82]], 8, 9, P.wood, 1.2); solid(ellPts(0, 104, 17, 25, 18), P.wood, 1.4); soft(ellPts(1, 107, 10, 16, 14), P.woodDk, 110); }
      if (kind === 'ladle') { tube([[0, 8], [0, 60], [0, 100]], 7, 8, H, 1.2); solid(blob([[-24, 98], [24, 98], [20, 120], [0, 129], [-20, 120]], 4), H, 1.4); }
      if (kind === 'fork') { tube([[0, 8], [0, 50], [0, 86]], 7, 9, H, 1.2); solid([[-15, 84], [15, 84], [15, 124], [9, 124], [8, 100], [3, 100], [3, 124], [-3, 124], [-3, 100], [-8, 100], [-9, 124], [-15, 124]], H, 1.2); }
      if (kind === 'whisk') { tube([[0, 8], [0, 34], [0, 54]], 10, 12, C.red, 1.2); for (const w of [6, 17, 27]) paint(ellPts(0, 96, w, 42, 22), { ink: '#5F6E78', sw: .9 }); }
      if (kind === 'lid') { solid(ellPts(0, 54, 44, 44, 30), C.steel, 1.6); paint(ellPts(0, 54, 34, 34, 26), { ink: C.steelDk, sw: .7 }); solid(ellPts(0, 54, 11, 11, 14), PAL.ink, 1); line([[-30, 40], [-20, 26], [-6, 18]], 1.8, '#F2F6F6'); }
      if (kind === 'pan') { tube([[0, 6], [0, 34], [0, 60]], 11, 14, PAL.ink, 1); solid(ellPts(0, 104, 47, 47, 30), C.copper, 1.7); solid(ellPts(0, 104, 36, 36, 26), '#E39B6B', 1); line([[-24, 90], [-16, 78], [-2, 72]], 1.8, '#F9D2AE'); }
      pop();
    });
  }
  function shelf() {
    if (!sees(70, 520, 1130, 660)) return;
    for (const x of [190, 1010]) { boilSeed('br' + x); solid([[x - 9, SHELF + 18], [x + 9, SHELF + 18], [x + 7, SHELF + 72], [x - 7, SHELF + 72]], P.woodDk, 1.2); }
    boilSeed('shelf'); box(86, SHELF, 1028, 23, P.wood, 1.7); line([[110, SHELF + 8], [500, SHELF + 9], [900, SHELF + 7], [1096, SHELF + 9]], .8, '#E3B07E');
  }
  // ---- the cake: rise 0..1.2, wob = jelly wobble (rad-ish), cut: the slice is gone ----  (x, y) = middle of the tin's foot
  function cake(x, y, s, o = {}) {
    const r = o.rise ?? 1, w = o.wob || 0, sq = o.sq || 0; push(); translate(x, y); scale(s * (1 + sq * .6), s * (1 - sq)); boilSeed('cake' + (o.key || ''));
    const n = 5, hh = i => 6 + 27 * ease(clamp(r * 1.15 * n / 4 - i * .22)), W0 = [74, 70, 63, 54, 42]; let yy = o.tin === false ? 0 : -34, top = yy;
    const col = mixCol('#F7E3AE', '#E8A24A', clamp(r * 1.6)), dk = mixCol('#E9CB86', '#B86F2C', clamp(r * 1.5));
    for (let i = 0; i < n; i++) {
      const h = hh(i); if (h < 7.5 && i > 0) break; const lx = w * (i + 1) * 5, wd = W0[i] * (1 + .06 * Math.min(1, r));
      const L = blob([[lx - wd * .86, top], [lx - wd - 4, top - h * .5], [lx - wd * .82, top - h], [lx, top - h - 5], [lx + wd * .82, top - h], [lx + wd + 4, top - h * .5], [lx + wd * .86, top], [lx, top + 3]], 4);
      solid(L, i % 2 ? mixCol(col, '#FFF3DC', .25) : col, 1.5); soft(blob([[lx - wd * .8, top - 1], [lx - wd * .9, top - h * .35], [lx, top - h * .2], [lx + wd * .9, top - h * .35], [lx + wd * .8, top - 1]], 4), dk, 130); if (h > 14) line([[lx - wd * .7, top - h * .72], [lx - wd * .4, top - h * .86], [lx - wd * .05, top - h * .88]], 1.8, '#FFE3A6');
      top -= h * .93;
    }
    const lx = w * 24; // icing and the cherry that was on it from the start
    if (o.icing) { const k = o.icing, wd = 46; solid(blob([[lx - wd, top + 6], [lx - wd * .6, top - 9], [lx, top - 13], [lx + wd * .6, top - 9], [lx + wd, top + 6], [lx + wd * .8, top + 24 * k], [lx + wd * .52, top + 10], [lx + wd * .25, top + 32 * k], [lx - wd * .05, top + 11], [lx - wd * .35, top + 27 * k], [lx - wd * .62, top + 10], [lx - wd * .85, top + 18 * k]], 4), '#FFF6E6', 1.4); top -= 10; }
    solid(ellPts(lx, top - 11, 13, 12, 18), '#CF2F3A', 1.4); flat(ellPts(lx - 4, top - 15, 4, 3, 8), '#FFD9CF'); line([[lx, top - 21], [lx + 6, top - 35], [lx + 17, top - 42]], 1.4, '#5F7A3A');
    if (o.cut) { const q = o.cut, x0 = 14, x1 = 14 + 46 * q; for (let i = 0, ty = yy; i < n; i++) { const h = hh(i); if (h < 7.5) break; const wd = Math.min(x1, W0[i] * 1.04); if (wd > x0) { solid([[x0, ty + 1], [wd, ty + 1], [wd - 2, ty - h * .95], [x0, ty - h * .95]], '#FBE7A9', .8); flat([[x0, ty - h * .42], [wd, ty - h * .42], [wd, ty - h * .58], [x0, ty - h * .58]], '#D9566A'); } ty -= h * .93; } }
    if (o.tin !== false) { solid([[-80, -38], [80, -38], [68, 0], [-68, 0]], C.steel, 1.6); solid(rectPts(-86, -44, 172, 11), C.steelLt, 1.3); line([[-60, -30], [-54, -8]], 1.5, '#F4F8F8'); }
    pop(); return top;
  }
  function slice(x, y, s, o = {}) {       // a slice on a small plate
    push(); translate(x, y); scale(s); boilSeed('slice'); solid(ellPts(0, -6, 74, 10, 26), '#FFF8E8', 1.4); solid(blob([[-30, -4], [30, -4], [20, 0], [-20, 0]], 3), '#E9DCC0', 1);
    if (!o.empty) { push(); rotate(o.rot || 0); const H = 30; for (let i = 0; i < 4; i++) { const w = 46 - i * 5, y0 = -8 - i * H * .72; solid([[-w, y0], [w, y0], [w + 3, y0 - H * .36], [w - 2, y0 - H * .72], [-w + 6, y0 - H * .72], [-w - 1, y0 - H * .36]], '#FBE7A9', 1); flat([[-w, y0 - H * .3], [w + 2, y0 - H * .3], [w + 1, y0 - H * .46], [-w, y0 - H * .46]], '#D9566A'); } solid(blob([[-30, -92], [30, -92], [27, -103], [-26, -104]], 4), '#FFF6E6', 1.1); pop(); }
    pop();
  }
  // ---- the oven ---- open 0..1, rise, warm 0..1, squish: the cake pressing on the glass; cakeIn: false = empty
  function oven(t, o) {
    if (!sees(1000, 640, 1390, 1000)) return;
    const { x, w } = OV, L = x - w / 2, y0 = COUNTER - 8, op = clamp(o.open || 0), wm = o.warm ?? .4; boilSeed('oven');
    box(L, y0, w, FLOOR - y0 - 6, P.enamel, 1.9); box(L - 6, y0 - 12, w + 12, 14, '#4A4458', 1.5); for (const q of [-1, 1]) solid(rectPts(x + q * 80 - 46, y0 - 20, 92, 9), PAL.ink, 1);
    for (let i = 0; i < 4; i++) { const kx = L + 48 + i * 62; solid(ellPts(kx, y0 + 26, 14, 14, 16), P.cream, 1.3); const a = i === 1 ? .9 : -1.57; line([[kx, y0 + 26], [kx + Math.cos(a) * 12, y0 + 26 + Math.sin(a) * 12]], 2, PAL.ink, 0); }
    solid(ellPts(L + w - 40, y0 + 26, 8, 8, 12), mixCol('#7A3A32', '#FF6A3C', wm), 1); if (wm > .2) glow(L + w - 40, y0 + 26, 34, '#FF7A3C', wm);
    const wx = x - 132, wy = y0 + 62, ww = 264, wh = 158;
    // the inside
    boilSeed('inside'); solid(rrPts(wx, wy, ww, wh, 14), mixCol('#4B2A2C', '#C65A2A', wm * .8), 1.6); flat(rrPts(wx + 22, wy + 14, ww - 44, wh - 30, 10), mixCol('#5E3430', '#F0913C', wm * .9)); glow(x, wy + wh * .6, 170 + 14 * Math.sin(t * 5), '#FF9A3C', .25 + .6 * wm);
    line([[wx + 10, wy + wh - 24], [x, wy + wh - 24], [wx + ww - 10, wy + wh - 24]], 2.2, '#3A2328', 0);
    if (o.cakeIn !== false) cake(x + (o.cakeX || 0), wy + wh - 25, (o.cakeS || .78), { rise: o.rise || 0, wob: o.wob || 0, sq: o.csq || 0, icing: o.icing || 0, key: 'in' });
    for (let i = 0; i < 3; i++) { const fx = x - 70 + i * 70, fl = 9 + 5 * Math.sin(t * 9 + i * 2); flat(blob([[fx - 11, wy + wh - 7], [fx, wy + wh - 9 - fl * wm * 1.4], [fx + 11, wy + wh - 7]], 4), '#FFD36A'); }
    if (op < .5) {   // the door, shut: a frame around the glass
      const k = op * 2, yy = wy - 20 + k * 90; boilSeed('odoor'); const O = [[L + 14, yy], [L + w - 14, yy], [L + w - 14, FLOOR - 22], [L + 14, FLOOR - 22]], I = [[wx + 12, wy + 6 + k * 90], [wx + 12, wy + wh - 4], [wx + ww - 12, wy + wh - 4], [wx + ww - 12, wy + 6 + k * 90]];
      if (k < .5) { paint([...O, O[0], I[0], ...I.slice(1), I[0]], { wash: P.enamelLt, ink: null }); paint(O, { ink: PAL.ink, sw: 1 }); paint(I, { ink: PAL.ink, sw: .9 }); line([[wx + 34, wy + 60], [wx + 74, wy + 16]], 2.6, '#FFE9C4', 0); line([[wx + 34, wy + 88], [wx + 100, wy + 16]], 1.6, '#FFE9C4', 0); } else solid(O, P.enamelLt, 1.5);
      tube([[L + 44, yy + 10], [x, yy + 9], [L + w - 44, yy + 10]], 11, 11, P.cream, 1.2);
    } else { const k = (op - .5) * 2, y1 = FLOOR - 26, d = 62 * k; boilSeed('odoor'); solid([[L + 14, y1], [L + w - 14, y1], [L + w + 10, y1 + d], [L - 10, y1 + d]], P.enamelLt, 1.6); solid([[L + 50, y1 + 9], [L + w - 50, y1 + 9], [L + w - 36, y1 + d - 14], [L + 36, y1 + d - 14]], '#6B4438', 1); }
  }
  function counter(t, o) {
    if (sees(-400, 680, 1050, 1000)) {
      boilSeed('cup'); box(-420, COUNTER + 14, 1440, FLOOR - COUNTER - 14, P.cup, 1.6);
      for (const [x, w] of [[-230, 230], [20, 230], [270, 230], [520, 230], [770, 236]]) { boilSeed('cd' + x); solid(rrPts(x, COUNTER + 38, w, 200, 10), '#F7D98C', 1.4); paint(rrPts(x + 20, COUNTER + 58, w - 40, 160, 8), { ink: P.cupDk, sw: .8 }); solid(ellPts(x + w - 26, COUNTER + 128, 9, 9, 12), C.brassDk, 1.2); }
    }
    oven(t, o.oven || {});
    if (sees(-400, 660, 1050, 740)) { boilSeed('top'); box(-440, COUNTER - 6, 1462, 26, P.wood, 1.8); line([[-300, COUNTER + 4], [300, COUNTER + 5], [990, COUNTER + 3]], .8, '#E3B07E'); }
    if (sees(-400, 940, 2200, 1200)) { boilSeed('floor'); flat(rectPts(-500, FLOOR, 3000, 260), P.floor); const vx = 960; for (let r = 0; r < 4; r++) { const ya = FLOOR + [0, 26, 62, 112][r], yb = FLOOR + [26, 62, 112, 190][r], f = y => .72 + (y - FLOOR) / 150; for (let i = -12; i < 13; i++) if ((i + r) % 2) { const a = i * 128, b = a + 128; const x0 = vx + a * f(ya); if (sees(Math.min(x0, vx + a * f(yb)), ya, Math.max(vx + b * f(yb), vx + b * f(ya)), yb)) flat([[vx + a * f(ya), ya], [vx + b * f(ya), ya], [vx + b * f(yb), yb], [vx + a * f(yb), yb]], P.floorLt); } } line([[-500, FLOOR], [500, FLOOR], [1500, FLOOR], [2400, FLOOR]], 1.5, PAL.ink, 0); }
  }
  // the way out: open 0..1. doorway() behind whoever walks through it, jamb() in front
  function doorway(t, o) {
    if (!sees(1520, 280, 2300, 1000)) return; const { x0, x1, y } = DOOR, op = clamp(o.door || 0); boilSeed('door');
    box(1400, FLOOR - 26, 700, 26, P.cream, 1.1); box(x0 - 22, y - 22, x1 - x0 + 44, FLOOR - y + 22, P.cream, 1.7);
    solid(rectPts(x0, y, x1 - x0, FLOOR - y), '#5F7C8E', 1.3); flat([[x0, FLOOR - 60], [x1, FLOOR - 60], [x1, FLOOR], [x0, FLOOR]], '#4A6273'); flat([[x0 + 40, FLOOR - 60], [x0 + 150, FLOOR - 60], [x0 + 210, FLOOR], [x0 + 20, FLOOR]], '#8FA9A8');
    if (op < 1) { const xr = lerp(x1, x0 + 34, op) ; const sk = 40 * Math.sin(op * Math.PI / 2); boilSeed('leaf'); solid([[x0, y], [xr, y - sk * .4], [xr, FLOOR + sk * .5], [x0, FLOOR]], '#7FA98F', 1.7); if (op < .6) { const m = (xr - x0); for (const [a, b] of [[.08, .44], [.56, .9]]) paint(rectPts(x0 + m * .16, lerp(y, FLOOR, a), m * .68, (FLOOR - y) * (b - a)), { ink: '#5A826A', sw: 1 }); { const hx = x0 + m * .88, hy = lerp(y, FLOOR, .54), a = 1.0 * (o.handle || 0); solid(rrPts(hx - 10, hy - 30, 20, 74, 9), C.brassDk, 1.1); tube([[hx, hy], [hx - 24 * Math.cos(a), hy + 24 * Math.sin(a)], [hx - 50 * Math.cos(a), hy + 50 * Math.sin(a) - 3]], 13, 10, C.brass, 1.2); solid(ellPts(hx, hy, 9, 9, 14), C.brassLt, 1.1); flat(ellPts(hx, hy + 30, 3, 6, 10), PAL.ink); } } }
    else { boilSeed('leaf'); solid([[x0, y], [x0 + 34, y - 16], [x0 + 34, FLOOR + 20], [x0, FLOOR]], '#7FA98F', 1.6); solid(ellPts(x0 + 30, 668, 6, 11, 10), C.brass, 1); }
  }
  function jamb(o) {
    const { x1, y } = DOOR; if (!sees(x1, 0, 2400, 1000)) return; boilSeed('jamb');
    flat(rectPts(x1 + 20, -200, 700, FLOOR + 200), P.wall); for (let i = 0; i < 6; i++) flat(rectPts(x1 + 56 + i * 92, -200, 34, FLOOR + 200), '#F7DF9F'); box(x1 + 22, FLOOR - 26, 600, 26, P.cream, 1.1); box(x1, y - 22, 22, FLOOR - y + 22, P.cream, 1.5);
  }
  const STOOL = 802;
  function stool(x) { if (!sees(x - 150, 820, x + 150, 1080)) return; boilSeed('stool'); for (const q of [-1, 1]) solid([[x + q * 96 - 10, STOOL + 18], [x + q * 96 + 10, STOOL + 18], [x + q * 122 + 10, 1036], [x + q * 122 - 10, 1036]], P.woodDk, 1.5); box(x - 108, 948, 216, 13, P.woodDk, 1.2); box(x - 126, STOOL, 252, 24, '#D9694A', 1.7); }
  return { SHELF, COUNTER, FLOOR, OV, DOOR, X, S, P, view, sees, box, wall, windowSet, rail, shelf, counter, oven, cake, slice, doorway, jamb, stool, STOOL };
})();
