import { M, T, S, U, H, I, box, cyl, slab, ext, rect, circ, poly, ring, mv, rot, cylX, cylY, sph, gear, gearCS, mesh, pr, range, star, D2, U2, H2, I2, slot, sin, cos, lerp, blob, dome, rev, sector, at, ell, text } from '../core/kernel.js';
import { C, num, cnt, spin, swing, txt } from '../core/palette.js';
import { UP, stand, standAt, drive, hub, stub, G0, BOSS, FL, eyes, eyeHole, chain, hpin } from '../core/kit.js';
const at2 = (y, x) => Math.atan2(y, x) * 180 / Math.PI;
// จานข้อเหวี่ยงมีหมุด
const pinDisc = (k, e, th, pin, L) => S(U(slab(circ(e + pin + 2), th, .8), mv(cyl(pin, L), e, 0, th - .01)), hub(k, 9, th));
// เสาแกน: บ่า r1 ถึง z1, แกน r ถึง z2, เดือย rp ถึง z3
const spost = (x, y, t, r1, z1, r, z2, rp, z3) => mv(U(cyl(r1, z1 - t + .01, t - .01), cyl(r, z2 - t, t), cyl(rp, z3 - t, t)), x, y);
// แผ่นกันสลับ: ชิ้นตกแต่งมีเดือย ฝังบนแผ่นหน้า
const plug = (cs, h, k, pts, L = 3, r = 1.7) => U(slab(cs, h, Math.min(.8, h * .35), 0, 0), pts.map(([x, y]) => mv(cyl(r, L + .01, -L), x, y)));
const holes = (k, pts, z, r = 1.7, L = 3.4) => pts.map(([x, y]) => mv(cyl(r + k.q, 20, z - L), x, y));
const mx = p => p.map(([x, y]) => [-x, y]).reverse();
const sym = p => [...p, ...mx(p)];
const wave = (J, sx, A, ph, yaw = 8) => {
  const O = [0, ...J];
  return (a, i) => { let m = T(sx, 0, 0).rz(yaw * sin(a + 50)); for (let j = 1; j <= i; j++) m = m.t(O[j] - O[j - 1], 0, 0).rz(A * sin(a - j * ph)); return m; };
};
export default [
  {
    id: 'flexi-snake', name: 'งูดุ๊กดิ๊ก', desc: 'พิมพ์ครั้งเดียวได้ทั้งตัว ข้อต่อขยับได้ทันทีที่แกะออกจากฐาน ไม่ต้องประกอบ', view: [-30, 48], still: 40,
    params: [cnt('n', 'จำนวนปล้อง', 5, 11, 9, 'ปล้อง'), num('w', 'กว้างตัว', 16, 26, 19), num('h', 'หนาตัว', 9, 16, 12)], motion: spin('เลื้อย', 2.6), info: v => `ยาวราว ${(38 + v.n * 15.5).toFixed(0)} มม.`,
    build({ n, w, h }, k, P) {
      const p = 15.5, J = range(n).map(i => -20 - i * p), L = -J[n - 1] + 22, sx = L / 2 - 8;
      const body = U2(H2(circ(w * .64, 0, 0), circ(w * .5, 9, 0), circ(w * .46, -14, 0)), range(n).map(i => { const x = J[i] - p / 2, q = w / 2 * Math.min(1, .66 + (n - i) * .09); return H2(circ(q, x + p * .2, 0), circ(q, x - p * .2, 0)); }), H2(circ(w * .33, J[n - 1] - 8, 0), circ(2.2, J[n - 1] - 24, 0)));
      const tongue = U2(rect(13, 2.6, 0, w * .5 + 12, 0), slot(w * .5 + 17, 0, w * .5 + 22, 3, 1.3), slot(w * .5 + 17, 0, w * .5 + 22, -3, 1.3));
      const pose = wave(J, sx, 15, 62), ey = [-1, 1].map(s => T(5, s * w * .36, h - 3.2));
      const sp = [[-6, 0], ...range(n - 1).map(i => [J[i] - p * .62, 0])];
      chain(P, k, { outline: body, J, h, col: C.lime, pose, add: [ext(tongue, 3)], cut: [[...ey.map(m => eyeHole(k, 3, m)), mv(cyl(2 + k.q, 9, h - 3.4), -6, 0)], ...range(n - 1).map(i => [mv(cyl(2 + k.q, 9, h - 3.4), sp[i + 1][0] - 0, 0)])], name: i => i ? 'ปล้อง ' + i : 'หัว' });
      eyes(P, k, ey.map(m => a => pose(a, 0).mul(m)), 3, { ex: [0, 0, 18] });
      const O = [0, ...J];
      P('จุดหลัง', U(cyl(2, 3.1), slab(star(4, w * .27, w * .17, 0), 1.6, .5, 3, 0)), C.yellow, 0, { inst: sp.map(([x], i) => a => pose(a, i).t(x - O[i], 0, h - 2.98)), ex: [0, 0, 24], pr: FL });
    },
  },
  {
    id: 'flexi-fish', name: 'ปลาสะบัดหาง', desc: 'ปลาข้อต่อชิ้นเดียวจบ ส่ายหางได้ลื่น เปลี่ยนจำนวนข้อกับทรงครีบได้', view: [-24, 50], still: 20,
    params: [cnt('n', 'จำนวนข้อ', 3, 6, 4, 'ข้อ'), num('w', 'อ้วน', 36, 60, 46), num('tail', 'หางกาง', 30, 60, 44), num('h', 'หนาตัว', 9, 16, 11)], motion: spin('ว่ายน้ำ', 1.8),
    build({ n, w, tail, h }, k, P) {
      const p = 16, J = range(n).map(i => -24 - i * p), e = J[n - 1], L = 34 - e + 40, sx = L / 2 - 34;
      const out = U2(blob([[34, 3], [30, w * .24], [12, w * .47], [-14, w * .48], [e * .72, w * .24], [e - 4, 7], [e - 4, -7], [e * .72, -w * .24], [-14, -w * .48], [12, -w * .47], [30, -w * .24], [34, -3]]), blob([[e - 2, 6], [e - 20, tail * .42], [e - 38, tail * .5], [e - 31, 0], [e - 38, -tail * .5], [e - 20, -tail * .42], [e - 2, -6]]), blob([[4, w * .42], [-12, w * .72], [-34, w * .66], [-30, w * .3]]), blob([[4, -w * .42], [-10, -w * .68], [-24, -w * .62], [-20, -w * .3]]));
      const pose = wave(J, sx, 13, 48, 5), ey = T(20, w * .1, h - 3.2);
      const grooves = range(3).map(i => ext(slot(e - 14, (i - 1) * 6, e - 30, (i - 1) * tail * .3, .9), 9, h - 1));
      const cut = [[eyeHole(k, 4.4, ey), mv(ext(D2(sector(w * .3, 120, 240), circ(w * .3 - 1.8)), 9, h - 1.2), 16, 0), ext(slot(35, -5, 26, -7, 1), 9, h - 1.4)]]; cut[n] = grooves;
      chain(P, k, { outline: out, J, h, col: C.orange, pose, cut, s: .15, name: i => i === 0 ? 'หัว' : i === n ? 'หาง' : 'ลำตัว ' + i });
      eyes(P, k, [a => pose(a, 0).mul(ey)], 4.4, { ex: [0, 0, 18] });
    },
  },
  {
    id: 'turtle', name: 'เต่าหดหัว', desc: 'หมุนกระดองแล้วหัวกับหางผลุบเข้าออก หมุดใต้กระดองลากตัวเลื่อนไปมา', view: [-34, 26], still: 0,
    params: [num('e', 'ระยะยืดหัว', 6, 10, 9), num('dome', 'สูงกระดอง', 12, 26, 18)], motion: spin('หมุนกระดอง', 4), info: v => `หัวยื่นออก ${v.e * 2} มม.`,
    build({ e, dome: dh }, k, P) {
      const c = k.c, Rb = 25 + e, Rr = Rb - 4, hb = 11, cw = 14, zf = 3.4, hs = hb - zf - .4, dp = 3, wx = 2 * e + 2 * dp + 9, gz = hb + 3, ir = Rr - 4, rt = hb + 8;
      const ch = U(box(cw + 2 * c, 200, 99, 0, zf), box(wx + 2 * c, 2 * (e + 7) + 1, 99, 0, zf));
      const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => slab(H2(circ(8, x * Rb * .62, y * Rb * .62), circ(6.4, x * (Rb * .62 + 11), y * (Rb * .62 + 9))), 9, 1.6));
      P('ตัวเต่า', S(U(slab(circ(Rb), hb, 1, 0, .4), legs, S(cyl(Rr, rt - hb + .01, hb - .01), cyl(ir, 99), rev([[Rr - 2, gz - .8], [Rr + 1, gz - .8], [Rr + 1, gz + 3.6], [Rr - 2, gz + 3.6]], 72))), ch), C.lime);
      const hy = Rb + 9 + e, tl = Rb - 2 + e;
      const sl = S(U(slab(U2(rect(cw, hy + 4, 2, 0, -(hy + 4) / 2 + 2), rect(wx, 2 * dp + 8, 2), rect(cw * .6, tl, 1, 0, tl / 2), H2(circ(cw * .3, 0, tl), circ(1.4, 0, tl + 8))), hs, .5, 0, .3), ell(11, 12, 10, 0, -hy - 9, 8).trimByPlane([0, 0, 1], 0)), ext(slot(-e - .3, 0, e + .3, 0, dp + c), 99, -9));
      const ey = [-1, 1].map(s => T(s * 5.4, -hy - 15, 11.6).rz(s * 26).rx(62).t(0, 0, -4)), ps = a => T(0, -e * cos(a), zf + .2);
      P('หัวกับหาง', S(sl, ey.map(m => eyeHole(k, 2.9, m))), C.green || C.teal, ps, { ex: [0, 0, 22] });
      eyes(P, k, ey.map(m => a => ps(a).mul(m)), 2.9, { ex: [0, -14, 34] });
      const Rs = Rb + 3.5, z0 = hb + .5, zi = rt + .5, zz = z => z - z0, ri = Rr + c + .15;
      const prof = [[0, 0], [Rs, 0], [Rs, 3.4], ...range(12).map(i => [Rs * cos((i + 1) * 7.4) * .985, zz(zi) + 2.4 + (dh - 2) * sin((i + 1) * 7.4) - (1 - (i + 1) / 12) * 3]), [0, zz(zi) + dh + .4]];
      const shell = S(U(rev(prof, 90)), cyl(ri, zz(zi), -.01), range(3).map(i => rot(mv(cylX(1.8 + k.q, 40, Rs, 0, gz + 1.4 - z0)), 0, 0, i * 120 + 60)));
      const spots = [[0, 0], ...range(6).map(i => [Rs * .56 * cos(i * 60), Rs * .56 * sin(i * 60)])].map(([x, y]) => { const r = Math.hypot(x, y), th = Math.acos(Math.min(1, r / Rs / .985)); return T(x, y, zz(zi) + 2.4 + (dh - 2) * Math.sin(th) - (1 - th / (Math.PI / 2)) * 3 - 3.4).rz(at2(y, x)).ry(r ? 12 + dh * .9 : 0); });
      const sp = (g = 0) => U(cyl(2.4 + g, 5, -.4 - g), slab(circ(Rs * .2 + (g ? .3 : 0), 0, 0), g ? 20 : 3, g ? 0 : 1, 2.6, 0));
      P('กระดอง', U(S(shell, spots.map(m => sp(k.q + .001).transform(m.a))), mv(cyl(dp, zz(zi) - (zf + .6 - z0) + .5, zf + .6 - z0), 0, -e)), C.teal, a => T(0, 0, z0).rz(a), { ex: [0, 0, 44], pr: FL, sup: 'พิมพ์หงาย ใช้ซัพพอร์ตแบบต้นไม้ใต้โค้งกระดอง' });
      P('ลายกระดอง', sp().trimByPlane([0, 0, 1], -.1), C.yellow, 0, { inst: spots.map(m => a => T(0, 0, z0).rz(a).mul(m)), ex: [0, 0, 62], pr: FL });
      P('หมุดกันหลุด', U(cyl(1.8, Rs - Rr + 1.2), slab(circ(3.2), 2, .6, Rs - Rr + 1.1, 0)), C.orange, 0, { inst: range(3).map(i => a => T(0, 0, gz + 1.4).rz(a + i * 120 + 60).t(Rr - 1.1 + .05, 0, 0).ry(90)), ex: [0, 0, 30], pr: FL });
    },
  },
  {
    id: 'owl', name: 'นกฮูกกระพือปีก', desc: 'หมุนมือหมุนด้านหลัง หมุดเดียวขับปีกสองข้างผ่านร่องเลื่อน', view: [-22, 8], still: 60,
    params: [num('e', 'แรงกระพือ', 6, 10, 8), num('W', 'ยาวปีก', 30, 48, 42)], motion: spin('หมุนมือหมุน', 1.6),
    build({ e, W }, k, P) {
      const c = k.c, t = 4, th = 4, z1 = t + G0, pin = 3, zB = z1 + th + .5, zA = zB + 4.5, zF = zA + 4.6, xw = e + 15, bx = xw + 9, bot = -52;
      const out = blob([[0, 47], [13, 45], [bx - 7, 54], [bx - 3, 38], [bx, 12], [bx - 1, -16], [bx - 10, -36], [0, -42], [-bx + 10, -36], [-bx + 1, -16], [-bx, 12], [-bx + 3, 38], [-bx + 7, 54], [-13, 45]]);
      const pil = [[0, 34], [-14, -30], [14, -30]];
      P('แผงหลัง', S(U(slab(out.offset(-1, 'Round'), t, .8), box(40, 24, t).translate([0, bot + 12, 0]), pil.map(([x, y]) => spost(x, y, t, 4, zF, 4, zF, 1.9, zF + 3)), spost(-xw, 0, t, 5, zB - .2, 3, zF, 1.9, zF + 3), spost(xw, 0, t, 5, zA - .2, 3, zF, 1.9, zF + 3)), cyl(4.5 + c, 99, -9)), C.brown);
      P('ฐานตั้ง', stand(k, 70, 54, 40, t, 0), C.lime, standAt(0, bot, t), { ex: [0, -26, 0] });
      P('จานข้อเหวี่ยง', pinDisc(k, e, th, pin, zF - z1 - th - .5), C.yellow, a => T(0, 0, z1).rz(a), { ex: [0, 0, 16] });
      drive(P, k, { t, ft: th, a: a => a, L: 20 });
      const wing = U2(slot(-5, 0, -xw - e, 0, pin + 3.4), circ(8), range(4).map(i => { const q = -4 - i * 19, l = W * (1 - i * .12) + 8; return H2(circ(6.5), circ(6.6, l * cos(q), l * sin(q))); }));
      const w1 = S(slab(wing, 4, .7), cyl(3 + c, 99, -9), ext(slot(-xw + e + .6, 0, -xw - e - .6, 0, pin + c), 99, -9), range(3).map(i => ext(slot(W * .5 * cos(-14 - i * 19), W * .5 * sin(-14 - i * 19), W * .8 * cos(-14 - i * 19), W * .8 * sin(-14 - i * 19), .7), 9, 3.2)));
      const px = a => e * cos(a), py = a => e * sin(a);
      P('ปีกขวา', w1, C.orange, a => T(xw, 0, zA).rz(at2(-py(a), xw - px(a))), { ex: [26, 0, 46] });
      P('ปีกซ้าย', w1.mirror([1, 0, 0]), C.orange, a => T(-xw, 0, zB).rz(-at2(-py(a), xw + px(a))), { ex: [-26, 0, 32] });
      const ex = bx * .42, ec = [[-ex, 24], [ex, 24]], bk = [0, 11.5], bc = H2(circ(bx * .42, 0, -13.5), circ(bx * .37, 0, -21)), bp = [[-8, -17], [8, -17]], ft = 5;
      P('แผงหน้า', S(slab(out, ft, 1.2), pil.map(([x, y]) => mv(cyl(1.9 + k.q, 4.4, -1), x, y)), [-xw, xw].map(x => mv(cyl(1.9 + k.q, 4.4, -1), x, 0)), holes(k, ec, ft, 2.2, 3.6), holes(k, [bk], ft), holes(k, bp, ft)), C.brown, T(0, 0, zF + .02), { ex: [0, 0, 64] });
      P('วงตา', S(slab(circ(bx * .36), 2.4, .8, 0, 0), cyl(2.2 + k.q, 9, -1)), C.white, 0, { inst: ec.map(([x, y]) => T(x, y, zF + ft + .04)), ex: [0, 0, 80] });
      P('ตาดำ', U(cyl(2.2, 5.6), dome(bx * .18, 2.6, 5.59)), C.black, 0, { inst: ec.map(([x, y]) => T(x, y, zF + ft - 3.1)), ex: [0, 0, 100] });
      P('จะงอยปาก', plug(H2(circ(5, 0, 2), circ(1.4, 0, -8)), 5, k, [[0, 0]]), C.yellow, T(...bk, zF + ft + .04), { ex: [0, 0, 90], pr: FL });
      P('พุง', S(plug(bc, 2.2, k, bp), range(3).flatMap(j => range(3 - j % 2).map(i => mv(ext(D2(sector(4, 200, 340), circ(3)), 9, 1.4), (i - (2 - j % 2) / 2) * 9, -6 - j * 8)))), C.cream, T(0, 0, zF + ft + .04), { ex: [0, 0, 84], pr: FL });
      return UP(bot);
    },
  },
  {
    id: 'shark', name: 'ฉลามงับ', desc: 'โยกหางขึ้นแล้วปากอ้า กดลงแล้วงับ แรงส่งผ่านเฟืองสามตัวในท้อง', view: [-14, 8], still: .85,
    params: [cnt('nt', 'จำนวนฟัน', 4, 8, 6, 'ซี่'), num('op', 'อ้ากว้าง', 14, 28, 24, 1, '°')], motion: swing('โยกหาง', 1.1),
    build({ nt, op }, k, P) {
      const c = k.c, t = 4, z = 14, m = 1.8, r = pr(z, m), g = 7, D = 2 * r + .05, x0 = -14, X = [x0, x0 + D, x0 + 2 * D], Z = t + BOSS + c * .6, zF = t + BOSS + g + 2 * c + .02, bot = -58, R = 4;
      const top = blob([[-64, 7], [-50, 15], [-22, 21], [2, 21], [10, 40], [20, 41], [19, 21], [38, 15], [50, 13], [50, -11], [36, -14], [12, -18], [-6, -17], [-21, -9], [-26, -1], [-44, 0], [-60, 1]]);
      const pil = [[-34, 9], [-52, 7], [12, 26]];
      const ax = X.map(x => spost(x, 0, t, R + 2.2, t + BOSS, R, zF, 2.4, zF + 3));
      P('แผงหลัง', S(U(slab(top, t, .8), box(30, 46, t).translate([14, bot + 23, 0]), ax, pil.map(([x, y]) => spost(x, y, t, 3.4, t + .1, 3.4, zF, 1.9, zF + 3)))), C.sky);
      P('ฐานตั้ง', stand(k, 84, 52, 30, t, 0), C.blue, standAt(14, bot, t), { ex: [0, -26, 0] });
      const open = a => op * a, th2 = a => mesh(open(a), z, z, 0), gr = gear(z, m, g, { bl: c }), bo = cyl(R + c, 99, -9);
      const tw = 20 / nt, teeth = s => U2(range(nt).map(i => poly([[-50.5 + i * tw - x0, 0], [-50.5 + (i + 1) * tw - x0, 0], [-50.5 + (i + .5) * tw - x0, s * 6]])));
      const jaw = U(gr, slab(U2(H2(circ(9, -3, -3), circ(6, -13, -10)), H2(circ(6, -13, -10), circ(4.4, -36, -10.6)), rect(26, 3, 0, -24, -6.6)), g, .5));
      P('ขากรรไกรล่าง', S(U(jaw, ext(teeth(1).translate(tw / 2, -6), 3, 2)), bo), C.white, a => T(x0, 0, Z).rz(open(a)), { ex: [-20, -10, 22] });
      P('เฟืองกลาง', S(gr, bo, ring(5, cyl(1.8, 20, -2), 7.4)), C.yellow, a => T(X[1], 0, Z).rz(th2(a)), { ex: [0, 0, 22] });
      const tail = blob([[8, 4], [30, 5], [44, 28], [54, 32], [48, 4], [54, -20], [46, -20], [30, -4], [8, -4]]), g3 = mesh(0, z, z, 0), g3b = mesh(g3, z, z, 0);
      P('หาง', S(U(ext(gearCS(z, m, { bl: c }).rotate(g3b), g), slab(tail, g, .8)), bo), C.sky, a => T(X[2], 0, Z).rz(open(a)), { ex: [20, 0, 22] });
      P('ฟันบน', S(U(slab(rect(21, 9, 2, -40.5, 7), 5, .4), slab(slot(-52, 7, -34, 9, 5), 5, .4), ext(teeth(-1).translate(x0, 3.5), 3, 1)), pil.slice(0, 2).map(([x, y]) => mv(cyl(3.4 + c, 99, -9), x, y))), C.white, T(0, 0, t + 1), { ex: [-10, 10, 14] });
      const ft = 4.6, ey = [-40, 9.4];
      P('แผงหน้า', S(slab(top, ft, 1.2), X.map(x => mv(cyl(2.4 + k.q, 4.4, -1), x, 0)), pil.map(([x, y]) => mv(cyl(1.9 + k.q, 4.4, -1), x, y)), holes(k, [ey], ft, 2, 3.4), holes(k, [[-4, -6], [3, -7]], ft, 1.7, 3), range(3).map(i => ext(slot(-22 + i * 5, 2 + 4, -20 + i * 5, 14, .9), 9, ft - 1.2))), C.sky, T(0, 0, zF + .02), { ex: [0, 0, 50] });
      P('ตา', U(cyl(2, 3.1), dome(3.8, 2.4, 3.05)), C.black, T(...ey, zF + ft - 2.98), { ex: [0, 0, 66] });
      P('ครีบข้าง', plug(blob([[-6, 6], [8, 6], [16, -10], [20, -17], [6, -11], [-4, -2]]), 3, k, [[0, 2], [7, 1]], 2.6), C.blue, T(-4, -8, zF + ft + .04), { ex: [0, 0, 70], pr: FL });
      return UP(bot);
    },
  },
  {
    id: 'crab', name: 'ปูชูก้าม', desc: 'เฟืองกลางหมุนเฟืองซ้ายขวาพร้อมกัน หมุดบนเฟืองโยกก้ามขึ้นลงสลับข้าง', view: [-20, 10], still: 70,
    params: [num('zg', 'ฟันเฟืองข้าง', 18, 24, 20, 2, 'ฟัน'), num('e', 'ระยะโยก', 8, 11, 8), num('cl', 'ขนาดก้าม', .8, 1.3, 1, .05, 'เท่า')], motion: spin('หมุนมือหมุน', 14, 2160), info: v => `มือหมุน ${(v.zg / 12).toFixed(2)} รอบ ต่อก้ามโยก 1 ครั้ง`,
    // วนครบเมื่อเฟืองข้างหมุนครบรอบ
    build({ zg, e, cl }, k, P) {
      const c = k.c, t = 4, m = 1.8, zp = 12, g = 5, z1 = t + G0, D = pr(zp, m) + pr(zg, m) + .05, pin = 3, py = pr(zg, m) + 9, zL = z1 + g + .5, zF = zL + 4.6, bx = D + pr(zg, m) + 5, bot = -56;
      const out = blob(sym([[0, py + 9], [D - 6, py + 11], [D + 12, py + 4], [bx, 4], [bx - 6, -16], [D, -26], [0, -30]].slice(0, 7).filter(([x]) => x > 0).reverse()).slice(0));
      const legs = [-1, 1].flatMap(s => range(3).map(i => { const a = -18 - i * 21, q = bx * (.8 - i * .05); return U2(H2(circ(5, s * q * cos(a) * .9, q * sin(a) * .5), circ(4, s * (q * cos(a) + 16), q * sin(a) * .5 - 3)), H2(circ(4, s * (q * cos(a) + 16), q * sin(a) * .5 - 3), circ(1.8, s * (q * cos(a) + 21), q * sin(a) * .5 - 17))); }));
      const pil = [[0, py + 1], [0, -23], [-bx + 8, -7], [bx - 8, -7]].slice(0, 2);
      P('แผงหลัง', S(U(slab(U2(out, legs), t, .8), box(40, 40, t).translate([0, bot + 20, 0]), [-1, 1].map(s => [spost(s * D, 0, t, 6.2, z1, 4, z1 + g + .1, 3, z1 + g + .1), spost(s * D, py, t, 5, zL - .2, 3, zF, 1.9, zF + 3)]), pil.map(([x, y]) => spost(x, y, t, 4, zF, 4, zF, 1.9, zF + 3))), cyl(4.5 + c, 99, -9)), C.hot);
      P('ฐานตั้ง', stand(k, 76, 54, 40, t, 0), C.cream, standAt(0, bot, t), { ex: [0, -26, 0] });
      P('เฟืองขับ', S(gear(zp, m, g, { bl: c }), hub(k, 9, g)), C.yellow, a => T(0, 0, z1).rz(a * zg / 12), { ex: [0, 0, 18] });
      drive(P, k, { t, ft: g, a: a => a * zg / 12, L: 20 });
      const gt = s => a => mesh(a, zp, zg, s > 0 ? 0 : 180), cy = zg / 12;
      P('เฟืองข้าง', U(S(gear(zg, m, g, { bl: c }), cyl(4 + c, 99, -9), range(5).map(i => mv(cyl(1.6, 20, -2), 9 * cos(60 + i * 60), 9 * sin(60 + i * 60)))), mv(cyl(pin, zF - z1 - .5), e, 0, 0)), C.sky, 0, { inst: [-1, 1].map(s => a => T(s * D, 0, z1 + .1).rz(gt(s)(a * cy))), ex: [0, 0, 18] });
      const q = cl, claw = U2(slot(0, -5, 0, -py - e, pin + 3.4), circ(8), H2(circ(7), circ(6, 6, 20)), D2(blob([[2, 18], [-9, 30], [-9, 46], [2, 58], [10, 62], [6, 48], [10, 42], [16, 48], [18, 58], [25, 46], [24, 30], [13, 18]].map(([x, y]) => [x * q, 18 + (y - 18) * q])), []));
      const w1 = S(slab(claw, 4, .7), cyl(3 + c, 99, -9), ext(slot(0, -py + e + .6, 0, -py - e - .6, pin + c), 99, -9));
      const ang = s => a => { const f = gt(s)(a * cy); return at2(e * cos(f), py - e * sin(f)); };
      P('ก้ามขวา', w1, C.orange, a => T(D, py, zL).rz(ang(1)(a)), { ex: [16, 10, 34] });
      P('ก้ามซ้าย', w1.mirror([1, 0, 0]), C.orange, a => T(-D, py, zL).rz(ang(-1)(a)), { ex: [-16, 10, 34] });
      const ft = 5, ec = [[-11, py + 17], [11, py + 17]], face = U2(out, ec.map(([x, y]) => H2(circ(8.4, x, y), circ(5, x * .9, py - 2))));
      P('กระดองหน้า', S(slab(face, ft, 1.3), pil.map(([x, y]) => mv(cyl(1.9 + k.q, 4.4, -1), x, y)), [-D, D].map(x => mv(cyl(1.9 + k.q, 4.4, -1), x, py)), holes(k, ec, ft, 2, 3.6), mv(ext(D2(sector(12, 210, 330), circ(10.2)), 9, ft - 1.4), 0, 4), [-1, 1].map(s => mv(cyl(4.4, 9, ft - 1), s * 20, 0))), C.hot, T(0, 0, zF + .02), { ex: [0, 0, 56] });
      P('ตาขาว', S(slab(circ(6.4), 2.2, .7, 0, 0), cyl(2 + k.q, 9, -1)), C.white, 0, { inst: ec.map(([x, y]) => T(x, y, zF + ft + .04)), ex: [0, 0, 70] });
      P('ตาดำ', U(cyl(2, 5.2), dome(3.6, 2, 5.19)), C.black, 0, { inst: ec.map(([x, y]) => T(x, y, zF + ft - 2.9)), ex: [0, 0, 84] });
      P('แก้ม', slab(circ(4.4 - k.q), 1.8, .5, 0, 0), C.pink, 0, { inst: [-1, 1].map(s => T(s * 20, 0, zF + ft - .95)), ex: [0, 0, 70], tag: 'glue' });
      return UP(bot);
    },
  },
  {
    id: 'lucky-cat', name: 'แมวกวักนำโชค', desc: 'หมุนด้านหลังแล้วแขนกวักเรียกลูกค้า ใส่คำอวยพรบนเหรียญได้', view: [-18, 8], still: 80,
    params: [txt('t', 'คำบนเหรียญ', 'เฮง', 6), num('e', 'ระยะกวัก', 5, 9, 7), num('La', 'ยาวแขน', 34, 50, 42)], motion: spin('หมุนมือหมุน', 1.8),
    build({ t: tx, e, La }, k, P) {
      const c = k.c, t = 4, th = 4, z1 = t + G0, pin = 3, zA = z1 + th + .5, zF = zA + 5.6, bot = -54, S0 = [21, 13], D = Math.hypot(...S0), ph = at2(S0[1], S0[0]);
      const head = U2(circ(1).scale([29, 23]).translate(0, 38), [-1, 1].map(s => H2(circ(3, s * 21, 66), circ(3, s * 25, 46), circ(3, s * 8, 57)))), body = blob(sym([[14, 24], [28, 14], [32, -8], [33, -30], [24, -43]].reverse()));
      const out = U2(head, body), pil = [[0, 48], [-22, -4], [-20, -34], [20, -34]];
      P('แผงหลัง', S(U(slab(out.offset(-1, 'Round'), t, .8), box(44, 24, t).translate([0, bot + 12, 0]), pil.map(([x, y]) => spost(x, y, t, 4, zF, 4, zF, 1.9, zF + 3)), spost(...S0, t, 5.4, zA - .2, 3.4, zF, 1.9, zF + 3)), cyl(4.5 + c, 99, -9)), C.white);
      P('ฐานตั้ง', stand(k, 78, 56, 44, t, 0), C.red, standAt(0, bot, t), { ex: [0, -26, 0] });
      P('จานข้อเหวี่ยง', pinDisc(k, e, th, pin, zF - z1 - th - .5), C.yellow, a => T(0, 0, z1).rz(a), { ex: [0, 0, 16] });
      drive(P, k, { t, ft: th, a: a => a, L: 20 });
      // แขน: ทิศ -x ท้องถิ่นชี้หาแกนหมุน แขนชี้ขึ้น
      const da = 74 - ph, u = [cos(da), sin(da)], hand = [u[0] * La, u[1] * La];
      const pw = U2(circ(3.6, 0, -2), [-1, 0, 1].map(i => circ(1.7, i * 4, 4 - Math.abs(i) * 1.4)), H2(circ(1.7, -4, 2.6), circ(1.7, 4, 2.6), circ(1.4, 0, -1)));
      const arm = S(slab(U2(slot(-D + e - 1, 0, -D - e, 0, pin + 3.4), slot(-D, 0, 0, 0, 5), H2(circ(8), circ(7.6, u[0] * La * .8, u[1] * La * .8)), circ(1).scale([10.5, 9.6]).translate(...hand)), 5, .9), cyl(3.4 + c, 99, -9), ext(slot(-D + e + .6, 0, -D - e - .6, 0, pin + c), 99, -9), mv(cyl(1.7 + k.q, 20, 1.6), ...hand), ext(pw.rotate(da - 90).offset(k.q + .05, 'Round').translate(...hand), 9, 3.7));
      const ang = a => at2(S0[1] - e * sin(a), S0[0] - e * cos(a)), ap = a => T(...S0, zA).rz(ang(a));
      P('แขนกวัก', arm, C.white, ap, { ex: [16, 8, 36] });
      P('อุ้งเท้า', plug(pw.rotate(da - 90), 1.6, k, [[0, 0]], 1.9), C.pink, a => ap(a).t(...hand, 3.74), { ex: [16, 8, 52], pr: FL });
      const ft = 5, ec = [[-11, 40], [11, 40]], cn = [-4, -16], cp = [[-6, 0], [6, 0]].map(([x, y]) => [x + cn[0], y + cn[1]]), nz = [0, 34];
      const wh = [-1, 1].flatMap(s => [0, 1].map(i => ext(slot(s * 15, 34 - i * 5, s * 24, 35 - i * 7, .7), 9, ft - 1)));
      P('แผงหน้า', S(slab(out, ft, 1.3), pil.map(([x, y]) => mv(cyl(1.9 + k.q, 4.4, -1), x, y)), mv(cyl(1.9 + k.q, 4.4, -1), ...S0), holes(k, ec, ft, 2, 3.4), holes(k, [nz], ft), holes(k, cp, ft), wh, [-1, 1].map(s => mv(ext(D2(sector(4.6, 190, 350), circ(3.2)), 9, ft - 1.2), s * 3.9, 30)), holes(k, [[-12, 18], [12, 18]], ft)), C.white, T(0, 0, zF + .02), { ex: [0, 0, 56] });
      P('ตา', U(cyl(2, 3.1), dome(4, 2.2, 3.05)), C.black, 0, { inst: ec.map(([x, y]) => T(x, y, zF + ft - 2.98)), ex: [0, 0, 72] });
      P('จมูก', plug(H2(circ(1.6, -2, 1), circ(1.6, 2, 1), circ(1.4, 0, -1.4)), 2.4, k, [[0, 0]], 3, 1.7), C.pink, T(...nz, zF + ft + .04), { ex: [0, 0, 72], pr: FL });
      const co = text(tx, 22, 12);
      P('เหรียญทอง', U(plug(circ(1).scale([15, 18]), 2.6, k, [[-6, 0], [6, 0]]), ext(D2(circ(1).scale([13.4, 16.4]), circ(1).scale([12, 15])), 1, 2.5), co && ext(co, 1, 2.5)), C.gold, T(...cn, zF + ft + .04), { ex: [0, 0, 78], sup: 'หมุดชี้ลง ใช้ซัพพอร์ตหรือ brim' });
      const bell = [0, 14.6];
      P('ปลอกคอ', S(plug(D2(circ(1).scale([27, 24]).translate(0, 38.4), circ(1).scale([27, 24]).translate(0, 43.4), rect(60, 40, 0, 0, 46)), 3, k, [[-12, 18], [12, 18]]), mv(cyl(2 + k.q, 9, -1), ...bell)), C.red, T(0, 0, zF + ft + .04), { ex: [0, 0, 72], pr: FL });
      P('กระดิ่ง', S(U(cyl(2, 3), sph(4.4, 0, 0, 5.6).trimByPlane([0, 0, 1], 2.98)), mv(box(1, 9, 9, 0, 7), 0, 0)), C.gold, T(...bell, zF + ft + .15), { ex: [0, 0, 92], sup: 'พิมพ์เอาเดือยลงพร้อม brim' });
      return UP(bot);
    },
  },
];
