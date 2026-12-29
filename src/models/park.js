import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, ring, mv, rot, cylX, cylY, sph, gear, gearCS, ringGear, mesh, pr, range, star, D2, U2, H2, I2, slot, sin, cos, PI, D2R, lerp, blob, knurl, dome, rev, sector, at, rackCS, ell, sqHole, sqSide } from '../core/kernel.js';
import { C, num, cnt, spin, swing } from '../core/palette.js';
import { stand, standAt, UP, drive, hub, stub, link, lid, FL, G0, bore, post, cap, capZ, BOSS, grip, crank, shaft, stripedCone, horseCS, peg } from '../core/kit.js';
const RAIN = [C.red, C.orange, C.yellow, C.green, C.sky, C.purple, C.pink, C.lime];
export default [
  {
    id: 'ferris', name: 'ชิงช้าสวรรค์', desc: 'กระเช้าแกว่งบนหมุดจึงตั้งตรงตลอดทาง หมุนด้วยเฟืองทดจากมือหมุนด้านหลัง', view: [-24, 14],
    params: [cnt('n', 'จำนวนกระเช้า', 5, 10, 8, 'ใบ'), num('R', 'รัศมีวงล้อ', 38, 70, 50)], motion: spin('หมุนมือหมุน', 14, 1080), info: v => `สูงราว ${v.R * 2 + 40} มม.`,
    build({ n, R }, k, P) {
      const c = k.c, t = 5, pin = 2.6, gw = Math.min(19, 2 * R * sin(180 / n) - 7), gh = 20, wt = 5, z1 = t + G0, m = 2, zb = 28, zs = 14, bot = -R - gh - 16, ct = m * (zb + zs) / 2 + .05, gt = 6;
      // วงล้อหน้า + เฟืองใหญ่ติดหลังวงล้อ ; เฟืองเล็กอยู่ใต้แกน
      const zw = z1 + gt;
      const tower = D2(H2(circ(12), rect(72, 2, 0, 0, bot + 9)), H2(circ(4, 0, -ct - 20), rect(40, 2, 0, 0, bot + 20)));
      P('เสา', S(U(slab(U2(tower, circ(9, 0, -ct), rect(9, ct + 20, 0, 0, -ct / 2 - 8)), t, .8), box(66, 12, t).translate([0, bot + 6, 0]), mv(cyl(4.5, G0 + gt + wt + 2 * c, t - .01)), mv(cyl(2.8, G0 + gt + wt + 2 * c + 3.2, t - .01)), cyl(7, G0 - .05, t - .01)), mv(cyl(4.5 + c, 99, -9), 0, -ct)), C.white);
      P('ฐานตั้ง', stand(k, Math.max(96, R * 1.6), 64, 66, t, 0), C.blue, standAt(0, bot, t), { ex: [0, -26, 0] });
      const wheel = U2(D2(circ(R + 3), circ(R - 3)), D2(circ(R * .62), circ(R * .62 - 3.4)), circ(11), range(n).map(i => [rect(R, 4.4, 0, R / 2, 0).rotate(i * 360 / n), circ(5.6, R, 0).rotate(i * 360 / n)]));
      P('วงล้อ', S(U(slab(wheel, wt, .7), mv(ring(n, stub(0, 0, 0, pin, 4 + 2 * c), R), 0, 0, wt - .01)), cyl(4.5 + c, 99, -9), ring(3, cyl(1.6 + k.q, 4, -1), 8.2)), C.hot, a => T(0, 0, zw).rz(-a * zs / zb), { ex: [0, 0, 30] });
      P('เฟืองวงล้อ', U(gear(zb, m, gt, { bl: c, bore: cyl(4.5 + c, 99, -9), holes: 6, hub: 11 }), ring(3, cyl(1.6, 2.8, gt - .01), 8.2)), C.yellow, a => T(0, 0, z1 - .02).rz(-a * zs / zb), { ex: [0, 0, 16] });
      P('เฟืองขับ', S(gear(zs, m, gt - .6, { bl: c }), hub(k, 9, gt)), C.orange, a => T(0, -ct, z1).rz(mesh(-a * zs / zb, zb, zs, -90)), { ex: [0, 0, 16] });
      drive(P, k, { y: -ct, t, ft: gt - .6, a: a => mesh(-a * zs / zb, zb, zs, -90), L: 18, colC: C.sky });
      const g = S(slab(U2(H2(circ(4.8), rect(6, 2, 0, 0, -5)), D2(rect(gw, gh - 2, 3, 0, -gh / 2 - 1), rect(gw - 5, gh * .36, 1.5, 0, -gh * .36)), H2(rect(gw * .6, 1, 0, 0, -3), rect(gw, 1, 0, 0, -6))), 4, .6), bore(k, pin));
      const cols = range(n).map(i => RAIN[i % 8]);
      range(n).forEach(i => P('กระเช้า ' + (i + 1), g, cols[i], a => { const w = i * 360 / n - a * zs / zb; return T(R * cos(w), R * sin(w), zw + wt + c).rz(3 * sin(a * 2 + i * 50)); }, { ex: [0, 0, 56] }));
      P('ฝาปิดหมุด', lid(k, pin), C.white, 0, { inst: range(n).map(i => a => { const w = i * 360 / n - a * zs / zb; return T(R * cos(w), R * sin(w), zw + wt + 4 + 2 * c + .03); }), ex: [0, 0, 76], pr: FL });
      P('ดาวกลางวงล้อ', S(slab(star(8, 12, 8), 4.8, 1.2, 0, 0), cyl(2.8 + k.q, 3.4, -.1)), C.yellow, T(0, 0, zw + wt + 2 * c + .02), { ex: [0, 0, 60], pr: FL });
      return UP(bot);
    },
  },
  {
    id: 'carousel', name: 'ม้าหมุน', desc: 'หมุนปุ่มข้างฐานแล้วเฟืองพาทั้งวงหมุน หลังคาลายสลับสีเหมือนงานวัด', view: [-30, 18],
    params: [cnt('n', 'จำนวนม้า', 4, 8, 6, 'ตัว'), num('R', 'รัศมีจาน', 40, 62, 48), num('hp', 'สูงเสา', 44, 80, 56)], motion: spin('หมุนปุ่ม', 12, 1440), info: v => `สูงราว ${v.hp + 54} มม.`,
    build({ n, R, hp }, k, P) {
      const c = k.c, m = 2, zs = 14, zb = Math.round(R + 11) - zs, ct = m * (zb + zs) / 2 + .05, t = 5, gt = 6, Z = t + BOSS + .1, pt = 4, w = a => -a * zs / zb, ps = 2.4, rp = R - 10;
      P('ฐาน', U(slab(H2(circ(R + 5), circ(15, 0, -ct)), t, 1), post(0, 0, t, gt + pt + .3, k, 7), post(0, -ct, t, gt + pt + 9, k, 4)), C.blue);
      P('เฟืองใต้จาน', U(gear(zb, m, gt, { bl: c, bore: bore(k, 7), holes: 8, hub: 16 }), ring(4, cyl(2, pt - .8, gt - .01), 13)), C.yellow, a => T(0, 0, Z).rz(w(a)), { ex: [0, 0, 10] });
      P('ปุ่มหมุน', S(U(gear(zs, m, gt, { bl: c }), cyl(7.4, pt + 3, gt - .01), knurl(9.4, 6, 9, 1.2, gt + pt + 2.9)), bore(k)), C.orange, a => T(0, -ct, Z).rz(mesh(w(a), zb, zs, -90)), { ex: [0, 0, 34] });
      P('ฝาปิดปุ่ม', lid(k, 4), C.yellow, T(0, -ct, capZ(t, gt + pt + 9, k)), { ex: [0, 0, 52], pr: FL });
      const dz = Z + gt + .1;
      P('จานหมุน', S(slab(circ(R), pt, .8), bore(k, 7), ring(4, cyl(2 + k.q, 9, -1), 13), ring(n, cyl(ps + k.q, 9, -1), rp)), C.white, a => T(0, 0, dz).rz(w(a)), { ex: [0, 0, 24] });
      P('ฝาปิดแกน', S(slab(circ(9), 4.6, 1, 0, 0), cyl(7 * .62 + k.q, 3.4, -.1)), C.purple, T(0, 0, capZ(t, gt + pt + .3, k)), { ex: [0, 0, 36], pr: FL });
      const top = dz + pt + hp, [ca, cb] = stripedCone(k, R + 4, 24, n), ho = ring(n, cyl(ps + k.q, 4, -.1), rp);
      const turn = a => T(0, 0, top).rz(w(a));
      P('หลังคา', S(ca, ho), C.hot, turn, { ex: [0, 0, 78] });
      P('ลายหลังคา', S(cb, ho, cyl(1.6 + k.q, 9, 24 - 5)), C.white, turn, { ex: [0, 0, 104] });
      P('ยอดหลังคา', U(cyl(1.6, 6.02), sph(4.4, 0, 0, 9), cyl(3, 1.2, 5.6)), C.yellow, a => turn(a).t(0, 0, 24 - 4.8), { ex: [0, 0, 122] });
      P('เสาม้า', cyl(ps, hp + pt - .8 + 3.6), C.yellow, 0, { inst: range(n).map(i => a => turn(a).rz(i * 360 / n).t(rp, 0, -hp - pt + .8)), ex: [0, 0, 44] });
      const hs = Math.min(1, 2 * rp * sin(180 / n) / 46), horse = S(slab(horseCS(hs), 7.4, .9), rot(cyl(ps + k.q + .05, 90, -40), 90, 0, 0).translate([0, 0, 3.7]), mv(cyl(.9, 9, -1), 15 * hs, 19 * hs));
      const cols = [C.sky, C.pink, C.lime, C.orange, C.purple, C.yellow, C.teal, C.red];
      range(n).forEach(i => P('ม้า ' + (i + 1), horse, cols[i], a => turn(a).rz(i * 360 / n).t(rp, 0, -hp * (i % 2 ? .62 : .46) - 6).rz(-90).rx(90).t(0, 0, -3.7), { ex: [cos(i * 360 / n) * 44, sin(i * 360 / n) * 44, 44] }));
      return M();
    },
  },
  {
    id: 'viking', name: 'เรือไวกิ้ง', desc: 'หมุนข้อเหวี่ยงแล้วเรือเหวี่ยงซ้ายขวา จังหวะไปกับกลับเร็วไม่เท่ากันเหมือนเครื่องเล่นจริง', view: [-24, 12],
    params: [num('R', 'แรงเหวี่ยง', 8, 15, 12), num('L', 'ยาวแขน', 44, 70, 54)], motion: spin('หมุนมือหมุน', 4), info: v => `เหวี่ยงข้างละ ${(Math.asin(v.R / (v.R + 13)) / D2R).toFixed(0)}°`,
    build({ R, L }, k, P) {
      const c = k.c, t = 5, e = R + 13, th = 4, pin = 3, z1 = t + G0, z2 = z1 + th + .5, at0 = 5, bot = -L - 30, ph = a => Math.atan2(R * cos(a), e + R * sin(a)) / D2R;
      const leg = s => H2(circ(6, 0, 0), rect(12, 2, 0, s * 42, bot + 9));
      P('ขาตั้ง', S(U(slab(U2(leg(1), leg(-1), H2(circ(9), circ(9, 0, e)), H2(circ(R + 8, 0, e)), rect(84, 7, 0, 0, bot + 11.5)), t, .8), box(88, 14, t).translate([0, bot + 7, 0]), mv(cyl(6.4, z2 - t + .01, t - .01)), mv(cyl(4, z2 - t + at0 + 2 * c + .01, t - .01)), mv(cyl(2.5, z2 - t + at0 + 2 * c + 3.2, t - .01))), mv(cyl(4.5 + c, 99, -9), 0, e)), C.sky);
      P('ฐานตั้ง', stand(k, 116, 66, 88, t, 6), C.blue, standAt(0, bot, t, 6), { ex: [0, -26, 0] });
      P('ข้อเหวี่ยง', S(U(slab(circ(R + 5.5), th, .7), stub(R, 0, th - .01, pin, at0 + .5 + 2 * c)), hub(k, 9, th)), C.yellow, a => T(0, e, z1).rz(a), { ex: [0, 0, 18] });
      const yb = -L, ship = blob([[-38, yb + 12], [-46, yb + 22], [-43, yb + 25], [-34, yb + 16], [-24, yb + 6], [0, yb + 2], [24, yb + 6], [34, yb + 16], [40, yb + 27], [49, yb + 27], [48, yb + 21], [44, yb + 19], [40, yb + 4], [24, yb - 12], [0, yb - 17], [-24, yb - 12]], 8);
      const arms = U2(H2(circ(4, 0, 0), circ(3.4, -26, yb + 5)), H2(circ(4, 0, 0), circ(3.4, 26, yb + 5)), H2(circ(3.4, -13, yb / 2 + 2), circ(3.4, 13, yb / 2 + 2)));
      const seats = [-22, -11, 0, 11, 22];
      const body = S(U(slab(U2(arms, circ(9), H2(circ(pin + 4.5, 0, e - R - 1), circ(pin + 4.5, 0, e + R + 1))), at0, .7), slab(ship, 18, 1.2)), slab(slot(0, e - R - .5, 0, e + R + .5, pin + c), 20, 0, -5, 0), cyl(4 + c, 99, -9), seats.map(x => cylY(2 + k.q, 9, x, yb + 5 + Math.abs(x) * .16, 11)), mv(cyl(1.3, 99, 14), 45, yb + 24), range(6).map(i => mv(cyl(2.2, 9, 16.6), -25 + i * 10, yb - 6 + Math.abs(i - 2.5) * .8)));
      P('เรือ', body, C.brown, a => T(0, 0, z2).rz(-ph(a)), { ex: [0, 0, 40] });
      const pc = [C.hot, C.yellow, C.lime, C.sky, C.orange];
      seats.forEach((x, i) => P('ผู้โดยสาร ' + (i + 1), U(peg(4, 14), cyl(2, 4.4, -4.3)), pc[i], a => T(0, 0, z2).rz(-ph(a)).t(x, yb + 5 + Math.abs(x) * .3, 11).rx(-90), { ex: [0, 18, 40], pr: FL, sup: 'หัวกลมลงฐาน เปิดซัพพอร์ตหรือ brim' }));
      P('ฝาปิดแกน', lid(k, 4), C.yellow, T(0, 0, z2 + at0 + 2 * c + .03), { ex: [0, 0, 70], pr: FL });
      P('ฝาปิดหมุด', S(slab(circ(pin + 4), 4.4, 1.2, 0, 0), cyl(pin * .62 + k.q, 3.4, -.1)), C.hot, a => T(R * cos(a), e + R * sin(a), z2 + at0 + 2 * c + .05), { ex: [0, 0, 70], pr: FL });
      drive(P, k, { y: e, t, ft: th, a: a => a, L: 18 });
      return UP(bot);
    },
  },
  {
    id: 'teacups', name: 'ถ้วยชาหมุน', desc: 'หมุนจานกลางแล้วถ้วยทุกใบหมุนรอบตัวเองด้วย เพราะเฟืองใต้ถ้วยวิ่งรอบเฟืองที่ยึดกับฐาน', view: [-28, 34],
    params: [cnt('n', 'จำนวนถ้วย', 3, 5, 4, 'ใบ'), cnt('zs', 'ฟันเฟืองกลาง', 20, 32, 26, 'ฟัน')], motion: spin('หมุนจาน', 7, 720),
    build({ n, zs }, k, P) {
      const c = k.c, m = 2, zp = 13, cr = m * (zs + zp) / 2 + .05, t = 4, gt = 6, Rb = cr + pr(zp, m) + 6, r = Math.min(17, cr * sin(180 / n) - 1.6), pt = 4, d = 10, Zp = t + .4, dz = t + gt + 1;
      P('ฐาน', U(slab(circ(Rb), t, .8), ext(gearCS(zs, m, { bl: c }), gt, t - .01), cyl(11, gt + 1, t - .01), cyl(7, gt + 1 + pt + 2 * c, t - .01), cyl(4.3, gt + 1 + pt + 2 * c + 3.2, t - .01), D2(circ(Rb), circ(Rb - 2.4)).extrude(gt + t)), C.purple);
      P('จานหมุน', S(slab(circ(Rb + 1), pt, .8), cyl(7 + c, 99, -9), ring(n, cyl(d / 2 + c, 99, -9), cr), ring(n, ext(star(5, 4, 1.8), 9, pt - .8), Math.max(cr - 8, 16), 180 / n)), C.white, a => T(0, 0, dz + .02).rz(a), { ex: [0, 0, 26] });
      const f = (a, i) => a + i * 360 / n;
      P('เฟืองใต้ถ้วย', U(gear(zp, m, gt - .4, { bl: c }), cyl(d / 2, dz + pt + .5 - Zp + .02, 0), box(sqSide(d), sqSide(d), 5, 0, dz + pt + .5 - Zp)), C.orange, 0, { inst: range(n).map(i => a => T(cr * cos(f(a, i)), cr * sin(f(a, i)), Zp).rz(mesh(0, zs, zp, f(a, i)))), ex: [0, 0, 14] });
      const cup = S(U(rev([[0, 0], [r * .62, 0], [r * .7, 1.5], [r * .92, 9], [r, 20], [r - 2, 20], [r * .92 - 2.2, 10], [r * .66, 7], [0, 7]]), I(mv(rot(S(cyl(7, 4, -2), cyl(4, 9, -4.5)), 90, 0, 0), r * .93, 0, 11), S(box(99, 99, 99), cyl(r - 1.2, 99)))), hub(k, d, 4).translate([0, 0, -.5]), ring(6, cylX(1.6, 5, r * .97, 0, 13), 0, 30));
      const cc = [C.hot, C.sky, C.yellow, C.lime, C.orange];
      range(n).forEach(i => P('ถ้วย ' + (i + 1), cup, cc[i], a => T(cr * cos(f(a, i)), cr * sin(f(a, i)), dz + pt + .52).rz(mesh(0, zs, zp, f(a, i))), { ex: [0, 0, 56] }));
      P('ปุ่มกลาง', S(U(slab(star(8, 11, 8.6), 5, 1, 0, 0), rev([[0, 4.9], [6, 4.9], [4, 9], [3, 14], [0, 15]]), sph(4.6, 0, 0, 17)), cyl(4.3 + k.q, 3.4, -.1)), C.yellow, a => T(0, 0, dz + pt + 2 * c + .03).rz(a), { ex: [0, 0, 60] });
      return M();
    },
  },
  {
    id: 'drop-tower', name: 'หอดิ่ง', desc: 'เฟืองฟันครึ่งวงยกกระเช้าขึ้นช้า ๆ พอหมดฟันกระเช้าก็ดิ่งลงทันที', view: [-24, 12],
    params: [cnt('kt', 'จำนวนฟันที่เหลือ', 4, 7, 6, 'ฟัน'), num('w', 'กว้างกระเช้า', 40, 64, 50)], motion: spin('หมุนมือหมุน', 6), info: v => `ยกสูงราว ${(v.kt * 2 * PI + 12).toFixed(0)} มม. แล้วปล่อย`,
    build({ kt, w }, k, P) {
      const c = k.c, m = 2, z = 18, p = PI * m, r = pr(z, m), ra = r + .95 * m, t = 5, gt = 6, z1 = t + G0, sp = 360 / z, bk = 5, bl = c * 1.4;
      // ฟันซี่ j อยู่ที่มุม be - j*sp ; ฟันแรกเริ่มดันเมื่อ be = -bs ; ฟันสุดท้ายหลุดเมื่อพ้น bx
      const bs = 27, s0 = 44, last = (kt - 1) * sp, bx = Math.acos((r - .95 * m) / ra) / D2R + 1, dlt = .3 * m / ra / D2R, Yl = r * bs * D2R + (kt - 1) * p;
      const tip = b => { const x = ra * cos(b + dlt); return ra * sin(b + dlt) - p / 2 + p / 4 - bl / 2 - (r - x) * Math.tan(25 * D2R); };
      const yb = be => { if (be < -bs) return 0; const b = be - last; return Yl + (b > 5 ? Math.max(r * b * D2R, tip(b)) : r * b * D2R); }, lift = yb(last + bx);
      const yOf = a => { const be = (((a % 360) + 360) % 360) - s0; if (be <= last + bx) return yb(be); const f = (be - last - bx) / 36; return f >= 1 ? 0 : lift * (1 - f * f); };
      const xR = r + 1.22 * m + bk, top = lift + 34, gx = xR + 5, low = -r * bs * D2R + p / 2 - (kt - 1) * p - p / 2, bot = Math.min(low - 9.5, -31), xc = gx - 7;
      const keep = U2(circ(r - 1.2 * m), range(kt).map(j => sector(r + 9, (-j - .5) * sp, (-j + .5) * sp)));
      P('เฟืองฟันครึ่งวง', S(slab(I2(gearCS(z, m, { bl }), keep), gt, .3), hub(k, 9, gt), ring(5, cyl(2.4, 99, -9), 9.6)), C.orange, a => T(0, 0, z1).rz(a - s0), { ex: [0, 0, 24] });
      const h = gt + G0 + c, ry0 = Math.max(low, bot + 9), ry1 = top - 2;
      const rail = U(mv(box(4, ry1 - ry0, h + 2, .8), xR + c + 2, (ry0 + ry1) / 2, t - .01), mv(H(box(.8, ry1 - ry0, .1).translate([.6, 0, 0]), box(2.6, ry1 - ry0, .6, 0, 1.4)), xR + c, (ry0 + ry1) / 2, t + h - .01));
      P('หอ', S(U(slab(U2(H2(circ(r + 7), rect(20, 4, 2, 0, bot + 10)), rect(26, top + 6 - bot, 4, xc, (top + 22 + bot) / 2), H2(rect(34, 5, 2, xc, top + 8), circ(5, xc, top + 18))), t, .8), box(56, 14, t).translate([10, bot + 7, 0]), rail, mv(slab(star(5, 6, 2.6), 2, .4), xc, top + 12, t - .01)), cyl(4.5 + c, 99, -9)), C.sky);
      P('ฐานตั้ง', stand(k, 92, 66, 56, t, 8), C.blue, standAt(10, bot, t, 8), { ex: [0, -26, 0] });
      const y0 = -r * bs * D2R + p / 2 - (kt - 1) * p, cx = 1.22 * m + bk / 2, yc = 12, bX = cx - 3.8;
      const teeth = ext(rackCS(kt, m, bk, { bl }), gt).rotate([0, 0, 90]).translate([0, y0, 0]);
      P('แท่งเฟืองสะพาน', U(teeth, mv(box(bk, yc + 8 - y0, gt), cx, (yc + 8 + y0) / 2, 0), mv(slab(rect(10, 12, 2), 4.6, .5, 0, 0), bX, yc, gt + .4), mv(box(bk - 1.6, 12, 1), cx - .8 - 0, yc, gt - .3)), C.yellow, a => T(r + .05, yOf(a), z1), { ex: [0, 0, 24], sup: 'บ่ารับกระเช้ายื่นออกมา 4 มม. เปิดซัพพอร์ตเฉพาะจุดนี้' });
      P('กระเช้า', S(U(slab(H2(rect(w, 8, 3, bX, yc - 4), rect(w - 8, 14, 3, bX, yc)), 4, .7), slab(rect(w, 4, 1.6, bX, yc - 6), 16, .8), slab(rect(w, 14, 3, bX, yc + 3), 3, .6)), [-1, 0, 1].map(i => cylY(2 + k.q, 7, bX + i * w * .3, yc - 4, 10.4)), mv(box(10 + 2 * k.q, 12 + 2 * k.q, 2.2, 1.5, -.1), bX, yc)), C.hot, a => T(r + .05, yOf(a), z1 + gt + 3.02), { ex: [0, 0, 44] });
      [C.lime, C.purple, C.orange].forEach((q, i) => P('ผู้เล่น ' + (i + 1), U(peg(4, 14), cyl(2, 3, -2.9)), q, a => T(r + .05 + bX + (i - 1) * w * .3, yOf(a) + yc - 4 + .02, z1 + gt + 3 + 10.4).rx(-90), { ex: [0, 14, 56], pr: FL }));
      drive(P, k, { t, ft: gt, a: a => a - s0, L: 18 });
      return UP(bot);
    },
  },
  {
    id: 'swing-ride', name: 'ชิงช้าบิน', desc: 'ปั่นมงกุฎแล้วชิงช้ากางออกด้วยแรงเหวี่ยงจริง บานพับเป็นสลักปริ้นเอง', view: [-28, 12],
    params: [cnt('n', 'จำนวนชิงช้า', 5, 10, 8, 'ตัว'), num('hp', 'สูงเสา', 60, 110, 80), num('R', 'รัศมีมงกุฎ', 28, 46, 34)], motion: spin('ปั่นมงกุฎ', 8, 1440),
    build({ n, hp, R }, k, P) {
      const c = k.c, La = hp * .58, fl = a => 42 * sin(((a % 1440) + 1440) % 1440 / 8) ** 2, at1 = 4, sr = 1.5;
      P('ฐาน', S(slab(circ(R + 10), 8, 1.6), box(10 + 2 * k.q, 10 + 2 * k.q, 9, 0, 2.5), ring(12, cyl(2, 9, 7), R + 3)), C.purple);
      P('เสา', U(box(10, 10, 6), rev([[0, 5.9], [9, 5.9], [10, 9], [7, 14], [6, hp * .5], [6, hp], [0, hp]]), cyl(4, 18, hp - .01), cyl(2.6, 21, hp - .01)), C.sky, T(0, 0, 2.5), { ex: [0, 0, 18] });
      const zc = 2.5 + hp + .2, hz = 4, hr = R - 1;
      const slots = ring(n, U(box(14, at1 + 2 * c + .3, 40, 0, -20).translate([3.2, 0, 0]), cylY(sr + k.q, 11, 0, 0, hz)), hr);
      const crown = S(U(slab(poly(range(n * 8).map(i => { const q = R + 3.4 - 1.6 * Math.abs(cos(i * 180 / 8 * 1 + 0)); return [q * cos(i * 45 / n), q * sin(i * 45 / n)]; })), 8, .8), cyl(R * .5, 6, 7.9, 9)), cyl(4 + c, 99, -9), slots);
      P('มงกุฎ', crown, C.hot, a => T(0, 0, zc).rz(a), { ex: [0, 0, 40] });
      P('ยอดมงกุฎ', S(U(slab(star(n, 13, 10), 4.6, 1, 0, 0), rev([[0, 4.5], [7, 4.5], [3, 12], [0, 13]]), sph(3.6, 0, 0, 14)), cyl(2.6 + k.q, 3.2, -.1)), C.yellow, a => T(0, 0, 2.5 + hp + 18.05).rz(a), { ex: [0, 0, 62] });
      // แขน: แบนในระนาบรัศมี-แนวตั้ง x=รัศมี y=แนวตั้ง
      const arm = S(slab(U2(H2(circ(3.3), circ(2, 0, -La)), H2(circ(1.6, 0, -La), circ(1.6, -7, -La - 3), circ(1.6, 7, -La - 3)), D2(H2(circ(2.2, -7, -La - 3), circ(2.2, 7, -La - 3), circ(2.2, 7, -La - 9), circ(2.2, -7, -La - 9)), [])), at1, .5), cyl(sr + c, 9, -1));
      const hang = (a, i) => T(0, 0, zc).rz(a + i * 360 / n).t(hr, 0, hz).rx(90).rz(fl(a)).t(0, 0, -at1 / 2);
      const cc = [C.yellow, C.lime, C.orange, C.sky, C.pink, C.white, C.teal, C.red, C.purple, C.blue];
      P('แขนชิงช้า', arm, C.white, 0, { inst: range(n).map(i => a => hang(a, i)), ex: [0, 0, 22] });
      const seat = S(slab(H2(rect(16, 5, 2, 0, 0), rect(12, 7, 2, 0, -1)), 14, 1), box(18.4 + 2 * k.q, 5.2, at1 + 2 * k.q, 0, 7 - at1 / 2 - k.q).translate([0, 6.6 - 3.4 + 0, 0]));
      range(n).forEach(i => P('ที่นั่ง ' + (i + 1), seat, cc[i], a => hang(a, i).t(0, -La - 12.0, at1 / 2 - 7), { ex: [cos(i * 360 / n) * 26, sin(i * 360 / n) * 26, 0] }));
      P('สลัก', cyl(sr, 10.6), C.dark, 0, { inst: range(n).map(i => a => T(0, 0, zc).rz(a + i * 360 / n).t(hr, 5.3, hz).rx(90)), ex: [0, 0, 56] });
      return M();
    },
  },
  {
    id: 'seesaw', name: 'กระดานหก', desc: 'เพื่อนสองคนผลัดกันขึ้นลง ข้อเหวี่ยงซ่อนอยู่ใต้คานคอยโยกให้', view: [-24, 14],
    params: [num('L', 'ยาวคาน', 90, 170, 120), num('R', 'แรงโยก', 6, 10, 8)], motion: spin('หมุนมือหมุน', 4),
    build({ L, R }, k, P) {
      const c = k.c, t = 5, e = R + 13, th = 4, pin = 3, z1 = t + G0, z2 = z1 + th + .5, bt = 6, bot = -e - 28, ph = a => Math.atan2(R * cos(a), e - R * sin(a)) / D2R;
      P('ขาตั้ง', S(U(slab(U2(H2(circ(9), circ(R + 9, 0, -e), rect(44, 2, 0, 0, bot + 9)), []), t, .8), box(44, 14, t).translate([0, bot + 7, 0]), cyl(6.4, z2 - t + .01, t - .01), cyl(4, z2 - t + bt + 2 * c + .01, t - .01), cyl(2.5, z2 - t + bt + 2 * c + 3.2, t - .01)), mv(cyl(4.5 + c, 99, -9), 0, -e)), C.lime);
      P('ฐานตั้ง', stand(k, 92, 60, 44, t, 4), C.green, standAt(0, bot, t, 4), { ex: [0, -26, 0] });
      P('ข้อเหวี่ยง', S(U(slab(circ(R + 5.5), th, .7), stub(R, 0, th - .01, pin, bt + .5 + 2 * c)), hub(k, 9, th)), C.yellow, a => T(0, -e, z1).rz(a), { ex: [0, 0, 18] });
      const sx = L / 2 - 14, beam = U2(rect(L, 8, 4, 0, 3), circ(9), H2(circ(pin + 4.5, 0, -e + R + 1), circ(pin + 4.5, 0, -e - R - 1)), rect(12, e, 0, 0, -e / 2), [-1, 1].map(s => H2(circ(1.8, s * (sx - 13), 4), circ(1.8, s * (sx - 13), 17))));
      const pose = a => T(0, 0, z2).rz(ph(a));
      P('คาน', S(U(slab(beam, bt, .7), [-1, 1].map(s => mv(slab(rect(20, 5, 2), 16, .8), s * sx, 4.5))), slab(slot(0, -e + R + .5, 0, -e - R - .5, pin + c), 20, 0, -5, 0), cyl(4 + c, 99, -9), [-1, 1].map(s => cylY(2 + k.q, 8, s * sx, 7, 9))), C.hot, pose, { ex: [0, 0, 40] });
      const pal = (ear, r = 8) => U(cyl(2, 3, -2.9), rev([[0, 0], [r * .8, 0], [r * .95, 2], [r * .7, 11], [0, 13]]), sph(r * .92, 0, 0, 16), ear);
      const nose = (r) => sph(2, 0, -r * .9, 15);
      P('เพื่อนหมี', U(pal([-1, 1].map(s => rot(cyl(3.2, 3, -1.5), 90, 0, 0).translate([s * 5.6, 0, 22.4]))), nose(8)), C.brown, a => pose(a).t(-sx, 7.02, 9).rx(-90).rz(0), { ex: [0, 20, 40], sup: 'ใช้ซัพพอร์ตใต้คางเล็กน้อย' });
      P('เพื่อนกระต่าย', U(pal([-1, 1].map(s => H(sph(1.9, s * 3, 0, 22), sph(2.3, s * 4.4, 0, 33)))), nose(8)), C.white, a => pose(a).t(sx, 7.02, 9).rx(-90), { ex: [0, 20, 40], sup: 'ใช้ซัพพอร์ตใต้คางเล็กน้อย' });
      P('ฝาปิดแกน', lid(k, 4), C.yellow, T(0, 0, z2 + bt + 2 * c + .03), { ex: [0, 0, 70], pr: FL });
      P('ฝาปิดหมุด', S(slab(circ(pin + 4), 4.4, 1.2, 0, 0), cyl(pin * .62 + k.q, 3.4, -.1)), C.sky, a => T(R * cos(a), -e + R * sin(a), z2 + bt + 2 * c + .05), { ex: [0, 0, 70], pr: FL });
      drive(P, k, { y: -e, t, ft: th, a: a => a, L: 15 });
      return UP(bot);
    },
  },
];
