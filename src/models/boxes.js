import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, sector, ring, rev, mv, rot, cylX, cylY, sph, screw, knurl, text, gear, gearCS, rackCS, mesh, pr, sqHole, sqSide, range, star, blob, D2, U2, sin, cos, PI, lerp, dome, slot, ell, at } from '../core/kernel.js';
import { C, num, cnt, opt, txt, swing, spin } from '../core/palette.js';

const label = (s, w, h, t, z) => { const c = text(s, w, h); return c ? ext(c, t, z) : null; };

export default [
  {
    id: 'slide-box', name: 'กล่องฝาเลื่อน', desc: 'ฝาวิ่งในรางหางเหยี่ยว เลื่อนเปิดปิดได้โดยไม่ต้องใช้บานพับ ใส่ชื่อบนฝาได้',
    params: [num('w', 'กว้าง', 40, 140, 70), num('d', 'ยาว', 50, 180, 100), num('h', 'สูง', 20, 100, 36), cnt('n', 'จำนวนช่องแบ่ง', 1, 5, 3, 'ช่อง'), txt('t', 'ข้อความบนฝา', 'TREASURE')],
    motion: swing('เลื่อนฝา'),
    build({ w, d, h, n, t }, { c }, P) {
      const wl = 2.4, lt = 3.2, a = w / 2 - 2.2, prof = (g, up = 0) => poly([[-a - g, 0], [a + g, 0], [a + g - 1.9 - up, lt + up], [-a - g + 1.9 + up, lt + up]]);
      const groove = rot(ext(prof(c), d), 90, 0, 0).translate([0, d / 2 - wl, h - lt]);
      const body = S(slab(rect(w, d, 5), h, .5), box(w - wl * 2 - 2.6, d - wl * 2, h, 3, 2), groove, rot(ext(prof(c), 20), 90, 0, 0).translate([0, -d / 2 + 10, h - lt + .001]));
      const div = range(n - 1).map(i => box(w - wl * 2, 1.6, h - lt - 3, 0, 1.5).translate([0, -d / 2 + wl + (d - 2 * wl) * (i + 1) / n, 0]));
      P('ตัวกล่อง', U(body, div), C.sky);
      const L = d - wl - c;
      const lid = S(rot(ext(prof(0), L), 90, 0, 0), range(4).map(i => cylX(1.1, w * .4, 0, -L + 7 + i * 3.4, lt + .35)));
      P('ฝาเลื่อน', U(lid, label(t, w - 18, (d - 40) * .8, 1, lt - .1) && at(label(t, d - 40, w - 20, 1.1, lt - .1), M().t(0, -L / 2 + 6).rz(90))), C.yellow, a => T(0, d / 2 - wl - c - a * d * .72, h - lt + .02), { ex: [0, 0, 34] });
    },
  },
  {
    id: 'hinge-box', name: 'หีบสมบัติบานพับ', desc: 'ฝาโค้งแบบหีบ หมุนรอบสลักที่ปริ้นเอง ปริ้นได้โดยไม่ต้องมีซัพพอร์ต',
    params: [num('w', 'กว้าง', 50, 150, 90), num('d', 'ลึก', 40, 120, 60), num('h', 'สูงตัวหีบ', 20, 80, 36)],
    motion: swing('เปิดหีบ'),
    build({ w, d, h }, { c, q }, P) {
      const wl = 3, r = 4.2, ay = d / 2 + r + c, pin = 1.9, n = 5, kw = (w - 16) / n, lh = d * .42;
      const kn = (z0, sgn) => range(n).filter(i => i % 2 === (sgn > 0 ? 0 : 1)).map(i => { const x = (i - (n - 1) / 2) * kw, L = kw - 2 * c; return U(cylX(r, L, x, ay, h), H(cylX(r * .98, L, x, ay, h + (sgn > 0 ? -.3 : .3)), mv(box(L, .8, 1), x, d / 2 - 1, sgn > 0 ? h - r * 2.6 : h + r * 2.6 - 1))); });
      const hole = cylX(pin + c, w + 20, 0, ay, h);
      const body = S(U(slab(rect(w, d, 2), h, 0, 0, .6), kn(0, 1)), box(w - 2 * wl, d - 2 * wl, h, 1, wl), hole);
      P('ตัวหีบ', body, C.brown);
      const arch = (g, x) => rot(ext(poly([[-d / 2 + g, 0], [d / 2 - g, 0], ...range(21).map(i => [(d / 2 - g) * cos(i * 9), (lh - g) * sin(i * 9) + (g ? -.001 : 6) * 1])]), x), 90, 0, 90).translate([-x / 2, 0, h + c]);
      const lid = S(U(arch(0, w), kn(0, -1)), at(rot(ext(poly([[-d / 2 + wl, -1], [d / 2 - wl, -1], ...range(21).map(i => [(d / 2 - wl) * cos(i * 9), (lh) * sin(i * 9) + 3])]), w - 2 * wl), 90, 0, 90), T(-w / 2 + wl, 0, h + c)), hole, cylY(1.6 + q, 14, 0, -d / 2, h + 8.5));
      const op = a => T(0, ay, h).rx(-105 * a).t(0, -ay, -h);
      P('ฝาหีบ', lid, C.brown, op, { ex: [0, 0, 45], pr: M().rx(0) });
      P('สลักบานพับ', U(cyl(pin, w - 14), cyl(r, 2.4)), C.gold, () => T(-(w - 16) / 2 - 2.4 - c, ay, h).ry(90), { ex: [-50, 0, 0] });
      const lk = S(slab(blob([[-8, -9], [8, -9], [9, 4], [0, 8], [-9, 4]]), 3, .8), cyl(1.7, 9, -1), box(1.8, 6, 9, 0, -1).translate([0, -4, 0]));
      P('แม่กุญแจ', U(lk, mv(cyl(1.6, 3.6, -3.5), 0, 5.5)), C.gold, a => op(a).t(0, -d / 2 - .02, h + 3).rx(90), { ex: [0, -30, 20], pr: M().rx(180) });
    },
  },
  {
    id: 'jar', name: 'โหลฝาเกลียว', desc: 'เกลียวสองปากหมุนแค่รอบเดียวก็ปิดสนิท ฝามีร่องจับถนัดมือ',
    params: [num('r', 'รัศมี', 18, 60, 30), num('h', 'สูง', 30, 140, 60), cnt('f', 'เหลี่ยมตัวโหล', 5, 12, 8, 'เหลี่ยม')],
    motion: swing('หมุนฝา'),
    build({ r, h, f }, { c }, P) {
      const nr = r - 3, th = 10, pitch = 3.6, dep = 1.5;
      const pts = poly(range(f).map(i => [r / cos(180 / f) * .985 * cos(i * 360 / f), r / cos(180 / f) * .985 * sin(i * 360 / f)])).offset(-2, 'Round', 2, 32).offset(2, 'Round', 2, 32);
      const outer = I(slab(pts, h, 1.6, 0, 1), box(999, 999, 999));
      P('ตัวโหล', S(U(outer, screw(nr, pitch, dep, th, { starts: 2, z: h - .01 })), cyl(nr - dep - 2, h + th, 2.4), cyl(nr - 1, 1.6, h + th - 1.5, nr + 2).subtract(cyl(nr - dep - .2, 9, h + th - 5, nr - dep - .3))), C.teal);
      const lid = S(knurl(r + 1.5, th + 4, 20, 1.4), cyl(nr - dep + c + .2, th + .6, -.1), screw(nr, pitch, dep, th + .6, { starts: 2, off: c }), cyl(nr + 1 + c, 1.2, -.1, nr - dep + c));
      P('ฝาเกลียว', lid, C.orange, a => T(0, 0, h + .05 + a * pitch * 2 * 1.6).rz(360 * 1.6 * a), { ex: [0, 0, 26], pr: M().rx(180) });
    },
  },
  {
    id: 'drawers', name: 'ตู้ลิ้นชักจิ๋ว', desc: 'เลือกจำนวนชั้นได้ ลิ้นชักถอดออกมาได้ทุกใบ เหมาะกับใส่น็อตหรือเครื่องประดับ',
    params: [num('w', 'กว้าง', 50, 150, 80), num('d', 'ลึก', 50, 140, 70), num('hh', 'สูงต่อชั้น', 18, 40, 26), cnt('n', 'จำนวนลิ้นชัก', 1, 5, 3, 'ชั้น')],
    motion: swing('เปิดลิ้นชัก', 5),
    build({ w, d, hh, n }, { c }, P) {
      const wl = 2.6, Hh = n * (hh + wl) + wl;
      const fr = rot(slab(rect(w + 2 * wl, Hh, 5), d + wl, .8, 0, .8), 90, 0, 0).translate([0, d / 2 + wl, Hh / 2]);
      P('โครงตู้', S(U(fr), range(n).map(i => box(w, d + 1, hh, 0, wl + i * (hh + wl)).translate([0, -.5, 0]))), C.white, 0, { pr: M().rx(-90) });
      const cols = [C.hot, C.yellow, C.sky, C.lime, C.purple];
      range(n).forEach(i => {
        const W = w - 2 * c, D = d - c, Hd = hh - 2 * c, y = -.0;
        const dr = U(S(box(W, D, Hd, .8), box(W - 4, D - 4.4, Hd, 1, 1.8)), mv(S(H(cylX(4, 16, 0, -5, Hd * .5), cylX(4, 16, 0, 0, Hd * .5 - 5), cylX(4, 16, 0, 0, Hd * .5)), box(99, 60, 99, 0, -20).translate([0, 32, 0])), 0, -D / 2, 0));
        P('ลิ้นชัก ' + (i + 1), dr, cols[i], a => { const e = Math.max(0, Math.min(1, a * (1 + .35 * (n - 1)) - .35 * i)); return T(0, y - c / 2 - e * d * .62, wl + c + i * (hh + wl)); }, { ex: [0, -d * 1.1 - 12, 0] });
      });
    },
  },
  {
    id: 'gear-box', name: 'กล่องเฟืองเปิดสองทาง', desc: 'บิดลูกบิดด้านบน เฟืองตัวเดียวดันเฟืองสะพานสองเส้นให้ถาดซ้ายขวาวิ่งออกพร้อมกัน',
    params: [num('w', 'ยาว', 90, 170, 120), num('d', 'กว้าง', 44, 90, 56), num('h', 'ลึกถาด', 14, 50, 22)],
    motion: swing('บิดลูกบิด', 4),
    build({ w, d, h }, { c, q }, P) {
      const wl = 2.6, z = 14, m = 1.5, r = pr(z, m), gt = 5, p = PI * m, iw = d - 2 * wl, L = w / 2 - 1, trav = w / 2 - 14;
      const Hin = h + c + gt + 1, H0 = wl;
      const shell = S(slab(rect(w, d, 4), H0 + Hin, 0, 0, .6), box(w + 9, iw, Hin + 9, 0, H0));
      const scr = [-1, 1].flatMap(i => [-1, 1].map(j => [i * (w / 2 - 9), j * (d / 2 - wl / 2)]));
      const pegs = scr.map(([x, y]) => cyl(1.1, 3, 0).translate([x, y, H0 + Hin - .01]));
      P('ตัวกล่อง', U(shell, scr.map(([x, y]) => mv(H(box(5, wl, .1), box(5, wl, .1, 0, 1)), x, y, H0 + Hin - 1.1)), pegs), C.purple);
      const phase0 = 0, trayW = iw - 2 * c;
      // ถาด: ผนังปลายหนา มีหมุดรับเฟืองสะพาน
      const pegY = r + 1.22 * m + 2.2;
      const tray = S(box(L, trayW, h, 1), box(L - 9.6, trayW - 4, h, 1, 1.8).translate([2.2, 0, 0]));
      const tr = U(tray, mv(cyl(1.4, gt - 1, h - .01), -L / 2 + 3.6, -pegY), mv(tube(5, 0.01, 3.2, 0).intersect(box(99, 99, 99)), -L / 2, 0, h * .5).scale([1, 1, 1]).intersect(box(L, 99, 99)));
      // ถาดซ้าย (เฟืองสะพานอยู่ที่ y=-) ถาดขวาคือหมุน 180
      const nT = Math.floor((w - 12) / p), len = nT * p, back = 4.4;
      const x0 = -p * Math.floor(nT / 2); // ฟันตัวที่มี x=0 อยู่กลาง
      const rk = U(ext(rackCS(nT, m, back, { bl: c }), gt)).translate([x0, 0, 0]);
      const px = -L / 2 + 3.6 - L / 2 - 1; // ตำแหน่งหมุดเทียบศูนย์กล่องตอนปิด
      const arm = U(rk, mv(cyl(4.2, gt), px, -pegY + r));
      const limit = box(-2 * px + 8.2, 40, gt + 2, 0, -1);
      const rack = S(I(U(arm, H(mv(cyl(4.2, gt), px, -pegY + r), mv(box(3, back, gt), x0 + 1, -1.22 * m - back / 2))), limit), mv(cyl(1.4 + q, 20, -1), px, -pegY + r));
      const tz = H0 + c * .5, rz = tz + h + c * .4;
      const tv = a => a * trav;
      const right = a => T(-tv(a), 0, 0);
      P('ถาด', tr, C.yellow, 0, { inst: [a => right(a).t(-L / 2 - 1, 0, tz), a => M().rz(180).mul(right(a)).t(-L / 2 - 1, 0, tz)], ex: [0, 0, 0] });
      P('เฟืองสะพาน', rack, C.hot, 0, { inst: [a => right(a).t(0, -r, rz), a => M().rz(180).mul(right(a)).t(0, -r, rz)], ex: [0, 0, 26] });
      // เฟืองขับ: ฟันเฟืองสะพานอยู่ที่ x=0 ชี้ +y ที่ y=-r => เฟืองมีร่องที่ -90
      const th = a => -90 + 180 / z + -tv(a) / r / (PI / 180) * 1;
      const pin = U(gear(z, m, gt, { bl: c }), cyl(5, 1 + 3 + c, gt - .01), box(sqSide(9.6), sqSide(9.6), 9, 0, gt + 3 + c));
      P('เฟืองขับ', pin, C.orange, a => T(0, 0, rz).rz(th(a)), { ex: [0, 0, 44] });
      const top = H0 + Hin;
      P('ฝาบน', S(slab(rect(w, d, 4), 3, .8, 0, 0), cyl(5 + c, 9, -1), scr.map(([x, y]) => mv(cyl(1.1 + q, 9, -1), x, y))), C.sky, T(0, 0, top + .01), { ex: [0, 0, 62] });
      P('ลูกบิด', S(knurl(13, 10, 12, 1.6), sqHole(9.6, q, 9)), C.hot, a => T(0, 0, top + 3 + c + .3).rz(th(a)), { ex: [0, 0, 90], pr: M().rx(180) });
    },
  },
  {
    id: 'pill-wheel', name: 'ตลับหมุนแบ่งช่อง', desc: 'หมุนฝาให้ช่องเปิดตรงกับช่องที่ต้องการ ใส่ยา ลูกปัด หรือขนมได้ทีละช่อง',
    params: [num('r', 'รัศมี', 28, 70, 42), num('h', 'สูง', 10, 40, 18), cnt('n', 'จำนวนช่อง', 4, 10, 7, 'ช่อง')],
    motion: spin('หมุนฝา', 6),
    build({ r, h, n }, { c, q }, P) {
      const hub = 7, sec = (rr, w, g) => D2(sector(rr, -w / 2, w / 2), circ(hub + g));
      const cell = sec(r - 2.4, 360 / n, 2).offset(-1, 'Miter', 2).offset(-1.5, 'Round', 2, 24).offset(1.5, 'Round', 2, 24);
      P('ฐานแบ่งช่อง', U(S(slab(circ(r), h, 0, 0, .8), ring(n, ext(cell, h, 1.8))), cyl(hub - 2.4, 3.2 + c, h - .01), cyl(3.2, 6.4 + c, h - .01)), C.hot);
      const lid = S(U(slab(circ(r + 2.2), 3, .8, 0, 0), tube(r + 2.2, r + c, 6, -5.99)), ext(cell.offset(-.6, 'Miter'), 9, -2), cyl(hub - 2.4 + c, 9, -2), );
      const grip = ring(12, cyl(1.3, 8.2, -5.8), r + 2.2);
      P('ฝาหมุน', U(lid, grip.map(g => S(g, cyl(r + c, 99, -50).intersect(cyl(999, 6, -6))))), C.white, a => T(0, 0, h + c * .5).rz(a), { ex: [0, 0, 24], pr: M().rx(180) });
      P('หมุดกลาง', S(slab(star(n, 11, 8.6), 4.2, 1, 0, 0), cyl(3.2 + q, 3.6, -.1)), C.yellow, T(0, 0, h + 3.2 + c), { ex: [0, 0, 46], pr: M().rx(180) });
    },
  },
  {
    id: 'gift-box', name: 'กล่องของขวัญโบว์', desc: 'ฝาครอบพร้อมโบว์ถอดเปลี่ยนสีได้ พิมพ์ชื่อคนรับไว้ด้านหน้ากล่อง',
    params: [num('w', 'กว้าง', 40, 130, 70), num('h', 'สูง', 30, 120, 55), txt('t', 'ชื่อผู้รับ', 'FOR YOU')],
    motion: swing('เปิดฝา'),
    build({ w, h, t }, { c, q }, P) {
      const wl = 2.2;
      const body = S(slab(rect(w, w, 3), h, 0, 0, .8), box(w - 2 * wl, w - 2 * wl, h, 2, wl));
      const tx = text(t, w * .86, h * .3);
      P('ตัวกล่อง', U(body, tx && at(ext(tx, 1.1), M().t(0, -w / 2 + .1, h * .36).rx(90))), C.hot);
      const lw = w + 2 * (wl + c), lh = 14;
      const lid = a => T(0, 0, h - lh + 2.4 + .02 + a * (h * .8 + 10)).ry(a * a * 10);
      P('ฝา', S(slab(rect(lw, lw, 4), lh, .8, 0, 0), box(w + 2 * c, w + 2 * c, lh - 2.4, 3, -.01), cyl(3 + q, 99, -1)), C.white, lid, { ex: [0, 0, 34], pr: M().rx(180) });
      const lp = (s) => S(slab(blob([[0, -3], [w * .2, -w * .13], [w * .36, -w * .1], [w * .38, w * .1], [w * .2, w * .13], [0, 3]]), 9, 1.4), ext(blob([[w * .1, -1], [w * .2, -w * .075], [w * .31, -w * .06], [w * .32, w * .06], [w * .2, w * .075], [w * .1, 1]]), 20, -1)).rotate([0, 0, s]);
      const tail = s => slab(poly([[0, -3], [w * .36, -w * .1], [w * .3, 0], [w * .36, w * .08], [0, 3]]), 2.6, .6).rotate([0, 0, s]);
      P('โบว์', S(U(lp(0), lp(180), lp(90), lp(270), tail(45), tail(135), tail(225), tail(315), slab(circ(w * .1), 11, 2)), cyl(3 + q, 6, -.1)), C.yellow, a => lid(a).t(0, 0, lh + .02), { ex: [0, 0, 64] });
      P('หมุดโบว์', U(cyl(6, 1.8), cyl(3, 1.8 + 2.4 + 5)), C.yellow, a => lid(a).t(0, 0, lh - 2.4 - 1.8 - .02), { ex: [0, 0, 14] });
    },
  },
];
