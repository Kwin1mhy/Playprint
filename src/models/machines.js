import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, ring, mv, rot, cylX, cylY, sph, gear, mesh, pr, range, star, D2, U2, H2, I2, slot, sin, cos, PI, D2R, lerp, blob, knurl, gearCS, dome } from '../core/kernel.js';
import { C, num, cnt, spin, swing } from '../core/palette.js';
import { stand, standAt, UP, drive, hub, stub, link, lid, FL, G0, bore, post, cap, capZ, BOSS, grip } from '../core/kit.js';
const t = 5;
export default [
  {
    id: 'piston', name: 'เครื่องยนต์ลูกสูบ', desc: 'เพลาข้อเหวี่ยงดันลูกสูบขึ้นลงแบบเดียวกับเครื่องยนต์รถ มองเห็นทุกจังหวะ',
    params: [num('R', 'รัศมีข้อเหวี่ยง', 9, 20, 14), num('pw', 'กว้างลูกสูบ', 20, 44, 30)], motion: spin('หมุนมือหมุน', 3),
    info: v => `ช่วงชัก ${v.R * 2} มม.`,
    build({ R, pw }, k, P) {
      const c = k.c, L = R * 2 + 18, ph = 20, th = 4, z1 = t + G0, z2 = z1 + th + .5, rt = 4, top = R + L + ph + 6, bot = -R - 16, py = a => R * sin(a + 90) + Math.sqrt(L * L - (R * cos(a + 90)) ** 2), gy0 = L - R - 10;
      const rail = [-1, 1].map(s => mv(slab(rect(6, top - gy0, 1.5), z2 - .4 - t, .6, 0, 0), s * (pw / 2 + 3 + c), (top + gy0) / 2, t - .01));
      const fins = [-1, 1].map(s => range(5).map(i => mv(box(9, 2.6, 6, .6), s * (pw / 2 + 9), gy0 + 10 + i * (top - gy0 - 14) / 4, t - 3)));
      P('แผงเครื่อง', S(U(slab(H2(circ(R + 11), rect(pw + 13, 4, 2, 0, top - 2)), t, .8), box(40, 14, t, 0).translate([0, bot + 7, 0]), rail, fins, mv(slab(rect(pw + 14, 6, 2), 7, .8, 0, 0), 0, top - 1, t - .01)), cyl(4.5 + c, 99, -9)), C.sky);
      P('ฐานตั้ง', stand(k, 70, 58, 40, t, 0), C.dark, standAt(0, bot, t), { ex: [0, -26, 0] });
      const pin = 3.2;
      P('ข้อเหวี่ยง', S(U(slab(U2(H2(circ(8), circ(6, R)), D2(I2(circ(R + 6), rect(R + 6, 99, 0, -(R + 6) / 2 - 3)), [])), th, .6), stub(R, 0, th - .01, pin, rt + .5 + 2 * c)), hub(k, 9, th)), C.yellow, a => T(0, 0, z1).rz(a + 90), { ex: [0, 0, 20] });
      P('ลูกสูบ', U(slab(D2(rect(pw, ph, 2), range(3).map(i => [-1, 1].map(s => rect(3, 1.6, 0, s * pw / 2, ph / 2 - 3 - i * 3.4)))), z2 - t - .7, .5), mv(stub(0, 0, 0, pin, rt + .5 + 2 * c), 0, 0, z2 - t - .71)), C.hot, a => T(0, py(a), t + .2), { ex: [0, 0, 20] });
      P('ก้านสูบ', link(L, rt, k, pin), C.white, a => T(R * cos(a + 90), R * sin(a + 90), z2).rz(Math.atan2(py(a) - R * sin(a + 90), -R * cos(a + 90)) / D2R), { ex: [0, 0, 42] });
      P('ฝาปิดหมุด', lid(k, pin), C.orange, 0, { inst: [a => T(R * cos(a + 90), R * sin(a + 90), z2 + rt + 2 * c + .05), a => T(0, py(a), z2 + rt + 2 * c + .05)], ex: [0, 0, 58], pr: FL });
      drive(P, k, { t, ft: th, a: a => a + 90, L: R + 3 });
      return UP(bot);
    },
  },
  {
    id: 'scotch-yoke', name: 'สกอตช์โยก', desc: 'หมุดบนจานหมุนลากร่องให้แท่งเลื่อนซ้ายขวาเป็นคลื่นไซน์พอดี',
    params: [num('R', 'รัศมีข้อเหวี่ยง', 10, 22, 16)], motion: spin('หมุนมือหมุน', 4), info: v => `ระยะเลื่อน ${v.R * 2} มม.`,
    build({ R }, k, P) {
      const c = k.c, pin = 3.5, th = 4, z1 = t + G0, z2 = z1 + th + .6, yt = 5, bot = -R - 20, bw = 9, yl = R * 2 + 2 * pin + 12, bl = R + 34, gx = R + pin + 6 + R + 7, zt = z2 + yt;
      const guide = s => [-1, 1].map(j => mv(U(box(10, 6, z2 - t - .3 + yt + .8, 1), mv(box(10, 7, 3, 1), 0, -j * .5, 0).translate([0, 0, 0])), s * gx, j * (bw / 2 + 3 + c), t - .01));
      P('แผงหลัง', S(U(slab(H2(circ(R + 13), rect(gx * 2 + 14, 24, 6)), t, .8), box(44, 14, t).translate([0, bot + 7, 0]), H(box(44, 1, t).translate([0, bot + 9, 0]), box(60, 1, t).translate([0, -9, 0])), [-1, 1].map(s => [guide(s), mv(box(10, bw + 1, z2 - t - .3, 0), s * gx, 0, t - .01)])), cyl(4.5 + c, 99, -9)), C.purple);
      P('ฐานตั้ง', stand(k, 84, 56, 44, t, 0), C.dark, standAt(0, bot, t), { ex: [0, -26, 0] });
      P('ตัวล็อกราง', S(slab(rect(9, bw + 12 + 2 * c, 2), 3, .8, 0, 0), []), C.white, 0, { inst: [-1, 1].map(s => T(s * gx, 0, zt + .55 - .02 + .0)), ex: [0, 0, 62], pr: FL });
      P('จานหมุน', S(U(slab(circ(R + 8), th, .8), stub(R, 0, th - .01, pin, yt + .6 + 2 * c)), hub(k, 9, th)), C.yellow, a => T(0, 0, z1).rz(a), { ex: [0, 0, 20] });
      P('แท่งโยก', slab(U2(D2(rect(2 * pin + 13, yl, 4), slot(0, -R, 0, R, pin + c)), [-1, 1].map(s => H2(rect(1, bw, 0, s * (pin + 5), 0), circ(bw / 2, s * (pin + 6 + bl), 0)))), yt, .6), C.hot, a => T(R * cos(a), 0, z2), { ex: [0, 0, 40] });
      P('ฝาปิดหมุด', S(slab(circ(pin + 5), 4.4, 1.2, 0, 0), cyl(pin * .62 + k.q, 3.4, -.1)), C.orange, a => T(R * cos(a), R * sin(a), z2 + yt + 2 * c + .05), { ex: [0, 0, 80], pr: FL });
      drive(P, k, { t, ft: th, a: a => a, L: R + 2 });
      return UP(bot);
    },
  },
  {
    id: 'cam-hammer', name: 'ค้อนลูกเบี้ยว', desc: 'ลูกเบี้ยวรูปหอยทากยกค้อนขึ้นช้า ๆ แล้วปล่อยตกทันที เหมือนเครื่องตอกโบราณ',
    params: [num('lift', 'ระยะยก', 8, 20, 14), cnt('lob', 'จำนวนสันยก', 1, 3, 2, 'สัน')], motion: spin('หมุนมือหมุน', 5), info: v => `หมุน 1 รอบ ตอก ${v.lob} ครั้ง`,
    build({ lift, lob }, k, P) {
      const c = k.c, r0 = 13, th = 6, z1 = t + G0, sw = 9, bot = -r0 - lift - 16, sp = 360 / lob;
      const prof = range(180).map(i => { const u = (i * 2 % sp) / sp, q = r0 + lift * (u < .9 ? u / .9 : 1 - (u - .9) / .1); return [q * cos(i * 2), q * sin(i * 2)]; });
      const sup = a => Math.max(...prof.map(([x, y]) => x * sin(a) + y * cos(a)));
      const rodL = lift + 34, gY = r0 + lift + 12, st = 6, top = gY + 16;
      const gd = (y) => S(mv(box(sw + 12, 8, th + 6, 1), 0, y, t - .01), mv(box(sw + 2 * c, 20, st + 2 * c), 0, y, z1 - c));
      P('แผงหลัง', S(U(slab(H2(circ(r0 + 12), rect(34, 4, 2, 0, top)), t, .8), box(40, 14, t).translate([0, bot + 7, 0]), H(box(40, 1, t).translate([0, bot + 9, 0]), box(46, 1, t)), gd(gY + 2), gd(top - 2)), cyl(4.5 + c, 99, -9)), C.teal);
      P('ฐานตั้ง', stand(k, 72, 56, 40, t, 0), C.dark, standAt(0, bot, t), { ex: [0, -26, 0] });
      P('ลูกเบี้ยว', S(slab(poly(prof), th, .6), hub(k, 9, th), ring(3, cyl(2, 20, -2), 8.6, 60)), C.yellow, a => T(0, 0, z1).rz(a), { ex: [0, 0, 26] });
      P('ก้านกระทุ้ง', slab(U2(rect(sw, rodL, 1, 0, rodL / 2), rect(26, 5, 1.5, 0, 2.5), rect(sw * .6, 8, 0, 0, rodL + 3.2)), st, .5), C.white, a => T(0, sup(a) + .1, z1), { ex: [0, 0, 46] });
      P('หัวค้อน', S(slab(H2(rect(30, 12, 3), rect(24, 16, 3, 0, 1)), 14, 1.6), box(sw * .6 + 2 * k.q, 10.2, st + 2 * k.q).translate([0, -8 + 3.2, 7 - st / 2 - k.q])), C.hot, a => T(0, sup(a) + .1 + rodL + 7.1, z1 + st / 2 - 7), { ex: [0, 30, 46] });
      drive(P, k, { t, ft: th, a: a => a, L: 20 });
      return UP(bot);
    },
  },
  {
    id: 'pumpjack', name: 'ปั๊มน้ำมันหัวม้า', desc: 'กลไกสี่ก้านเปลี่ยนการหมุนเป็นการโยก หัวม้าพยักขึ้นลงเหมือนบ่อน้ำมันจริง',
    params: [num('R', 'รัศมีข้อเหวี่ยง', 8, 16, 12), num('H0', 'สูงเสา', 50, 90, 66)], motion: spin('หมุนมือหมุน', 5),
    build({ R, H0 }, k, P) {
      const c = k.c, pin = 3, th = 4, z1 = t + G0, z2 = z1 + th + .5, rt = 4, bx = 40, cx = 36, cy = R + 5, bot = -14, L = H0 - cy;
      // จุดหมุนคาน (0,H0) ปลายหลัง (bx,·) ข้อเหวี่ยงที่ (cx,cy)
      const sol = a => { const px = cx + R * cos(a), py = cy + R * sin(a), dx = px, dy = py - H0, d = Math.hypot(dx, dy), g = Math.acos((bx * bx + d * d - L * L) / (2 * bx * d)) / D2R; return { px, py, w: Math.atan2(dy, dx) / D2R + g }; };
      const z3 = z2; const tower = poly([[-22, bot + 8], [22, bot + 8], [6, H0], [-6, H0]]);
      const holes = [[0, H0 * .22, 9], [0, H0 * .48, 6.4], [0, H0 * .68, 4]].map(([x, y, r]) => circ(r, x, y));
      P('หอคอย', S(U(slab(U2(D2(U2(tower, circ(8, 0, H0)), holes), H2(circ(R + 6, cx, cy), rect(30, 4, 1, 10, bot + 10), rect(10, 4, 1, 50, bot + 10))), t, .8), box(64, 14, t).translate([12, bot + 7, 0]), mv(cyl(6, z3 - t + .01), 0, H0, t - .01), mv(stub(0, 0, 0, pin + 1, rt + 2 * c), 0, H0, z3 - .01)), mv(cyl(4.5 + c, 99, -9), cx, cy)), C.orange);
      P('ฐานตั้ง', stand(k, 100, 54, 64, t, 0), C.dark, standAt(12, bot, t), { ex: [0, -26, 0] });
      const head = blob([[-46, 14], [-54, 6], [-57, -8], [-53, -21], [-46, -22], [-42, -8], [-34, 0], [-34, 9]]);
      P('คานหัวม้า', S(U(slab(U2(H2(circ(7.5), circ(5.5, bx, 0)), H2(circ(6), circ(5, -40, 2)), head), rt, .6), mv(stub(0, 0, 0, pin, rt + .3 + 2 * c), bx, 0, rt - .01)), cyl(pin + 1 + c, 99, -9), mv(cyl(1.6, 99, -9), -49, 4)), C.yellow, a => T(0, H0, z3).rz(sol(a).w), { ex: [0, 0, 26] });
      const zr = z3 + rt + .3; // ก้านต่ออยู่หน้าคาน
      P('ข้อเหวี่ยง', S(U(slab(U2(H2(circ(8), circ(6, R)), H2(circ(8), circ(9, -R * .8))), th, .6), mv(U(cyl(5, zr - z1 - th + .01), stub(0, 0, zr - z1 - th, pin, rt + 2 * c)), R, 0, th - .01)), hub(k, 9, th)), C.hot, a => T(cx, cy, z1).rz(a), { ex: [0, 0, 20] });
      P('ก้านต่อ', link(L, rt, k, pin), C.white, a => { const s = sol(a), ex = bx * cos(s.w), ey = H0 + bx * sin(s.w); return T(s.px, s.py, zr).rz(Math.atan2(ey - s.py, ex - s.px) / D2R); }, { ex: [0, 0, 46] });
      P('ฝาปิดหมุด', lid(k, pin), C.sky, 0, { inst: [a => { const s = sol(a); return T(s.px, s.py, zr + rt + 2 * c + .05); }, a => { const s = sol(a); return T(bx * cos(s.w), H0 + bx * sin(s.w), zr + rt + 2 * c + .05); }], ex: [0, 0, 64], pr: FL });
      P('ฝาปิดแกนคาน', lid(k, pin + 1), C.sky, T(0, H0, z3 + rt + 2 * c + .05), { ex: [0, 0, 64], pr: FL });
      drive(P, k, { x: cx, y: cy, t, ft: th, a: a => a, L: 13, colC: C.sky });
      return UP(bot);
    },
  },
  {
    id: 'ratchet-winch', name: 'รอกเฟืองล็อก', desc: 'หมุนม้วนเชือกได้ทางเดียว ลิ้นล็อกดังแกร๊ก ๆ กันเชือกคลายกลับ',
    params: [cnt('z', 'ฟันล็อก', 10, 24, 14, 'ฟัน'), num('R', 'รัศมีล้อ', 18, 29, 24), num('dw', 'กว้างดรัม', 12, 30, 18)], motion: spin('หมุนมือหมุน', 6),
    build({ z, R, dw }, k, P) {
      const c = k.c, th = 6, z1 = t + G0, dep = Math.min(4.5, R * .17), bot = -R - 14, sp = 360 / z;
      const rat = poly(range(z).flatMap(i => [[(R - dep) * cos(i * sp), (R - dep) * sin(i * sp)], ...range(4).map(j => { const u = (j + 1) / 4, q = R - dep + dep * u; return [q * cos((i + u * .96) * sp), q * sin((i + u * .96) * sp)]; })]));
      // ลิ้น: หมุนรอบ pv ปลายแตะผิวฟันที่มุมประมาณ 90
      const pv = [R * .82, R + 8], TL = R * .82 + 1.5, tip0 = [-TL, -8.6];
      const rAt = (x, y, a) => { const u = ((Math.atan2(y, x) / D2R - a) % sp + sp * 2) % sp / sp; return Math.hypot(x, y) - (R - dep + dep * Math.min(1, u / .96)); };
      const lp = range(9).map(i => [tip0[0] + i * .7, tip0[1] + (i * .7) * .12]);
      const pw = a => { let lo = -12, hi = 25; for (let i = 0; i < 26; i++) { const b = (lo + hi) / 2, ok = lp.every(([x, y]) => rAt(pv[0] + x * cos(b) - y * sin(b), pv[1] + x * sin(b) + y * cos(b), -a) > 1); ok ? lo = b : hi = b; } return -0 + lo; };
      // มุมบวกของลิ้น = กดปลายลง
      P('แผงยึด', S(U(slab(H2(circ(R + 5), circ(9, ...pv), rect(R * 1.6 + 10, 4, 2, 0, bot + 10)), t, .8), box(R * 1.6, 14, t).translate([0, bot + 7, 0]), mv(cyl(5.4, G0 + .01, t - .01), ...pv), mv(stub(0, 0, 0, 3.2, G0 + th - 1 + 2 * c), pv[0], pv[1], t - .01)), cyl(4.5 + c, 99, -9)), C.blue);
      P('ฐานตั้ง', stand(k, R * 2 + 36, 60, R * 1.6, t, 4), C.dark, standAt(0, bot, t, 4), { ex: [0, -26, 0] });
      P('ล้อฟันล็อกและดรัม', S(U(slab(rat, th, .4), cyl(R * .5, dw + .02, th - .01), mv(slab(circ(R * .78), 3, .8), 0, 0, th + dw)), hub(k, 9, 14), ring(5, cyl(R * .1, 30, th + dw - 1), R * .6)), C.yellow, a => T(0, 0, z1).rz(-a), { ex: [0, 0, 30], pr: M() });
      P('ลิ้นล็อก', S(slab(U2(circ(6.4), poly([[0, 5], [0, -5], [tip0[0] + 6, tip0[1] + .2], tip0, [tip0[0] + 1.2, tip0[1] + 4.6]]), H2(circ(4, 4, 0), circ(3, 15, 5))), th - 1, .5), bore(k, 3.2)), C.hot, a => T(pv[0], pv[1], z1).rz(pw(a)), { ex: [0, 0, 44] });
      P('ฝาปิดหมุด', lid(k, 3.2), C.white, T(pv[0], pv[1], z1 + th - 1 + 2 * c + .05), { ex: [0, 0, 60], pr: FL });
            drive(P, k, { t, ft: 11, a: a => -a, L: 22 });
      return UP(bot);
    },
  },
  {
    id: 'gear-pump', name: 'ปั๊มเฟือง', desc: 'เฟืองคู่ในเรือนปิดกวาดของเหลวจากช่องหนึ่งไปอีกช่อง แบบเดียวกับปั๊มน้ำมันเครื่อง',
    params: [cnt('z', 'จำนวนฟัน', 11, 18, 12, 'ฟัน'), num('g', 'หนาเฟือง', 8, 18, 12)], motion: spin('หมุนมือหมุน', 4),
    build({ z, g }, k, P) {
      const m = 2.5, c = k.c, a0 = m * z + .05, ra = pr(z, m) + .95 * m + c + .1, y = a0 / 2, tb = 4, Z = tb + .3, wo = ra + 5, hh = g + .7;
      const cav = U2(circ(ra, 0, y), circ(ra, 0, -y), rect(ra * 2 + 40, 8, 0)), scr = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [i * (wo - 1), j * (y + ra * .62)]);
      const out = U2(H2(circ(wo, 0, y), circ(wo, 0, -y)), rect(ra * 2 + 24, 18, 3), scr.map(([x, q]) => circ(5, x, q)));
      P('เรือนปั๊ม', S(U(S(slab(out, tb + hh, 0, 0, .8), ext(cav, 99, tb)), mv(cyl(4, hh - 1, tb - .01), 0, y), mv(cyl(4, hh - 1, tb - .01), 0, -y)), scr.map(([x, q]) => mv(cyl(2.2 + k.q, 7, tb + hh - 6.4), x, q))), C.blue);
      P('เฟืองขับ', S(U(gear(z, m, g, { bl: c }), cyl(5.2, 9, g - .01), box(7.4, 7.4, 6, 0, g + 8.9)), bore(k).intersect(cyl(9, g - .6 + .6, -.1))), C.hot, a => T(0, -y, Z).rz(a), { ex: [0, 0, 30] });
      P('เฟืองตาม', gear(z, m, g, { bl: c, bore: bore(k) }), C.yellow, a => T(0, y, Z).rz(mesh(a, z, z, 90)), { ex: [0, 0, 30] });
      P('ฝาใส', S(U(slab(D2(U2(H2(circ(wo, 0, y), circ(wo, 0, -y)), scr.map(([x, q]) => circ(5, x, q))), []), 4, .8, 0, 0), scr.map(([x, q]) => mv(cyl(2.2, 6, -5.9), x, q)), mv(cyl(7.6, 7, 0), 0, -y)), mv(cyl(5.2 + c, 99, -9), 0, -y)), C.clear, T(0, 0, tb + hh + .02), { ex: [0, 0, 60], pr: FL, sup: 'หมุดชี้ขึ้นตอนพิมพ์' });
      P('มือหมุน', S(U(slab(H2(circ(9), circ(5, 24)), 5.5, 1), grip(24, 0, 5.3, 13)), box(7.4 + 2 * k.q, 7.4 + 2 * k.q, 99, 0, -9)), C.orange, a => T(0, -y, Z + g + 9.1).rz(a), { ex: [0, 0, 92] });
    },
  },
  {
    id: 'radial-engine', name: 'เครื่องยนต์ดาว', desc: 'ลูกสูบเรียงรอบวงใช้ข้อเหวี่ยงร่วมกัน เป็นเครื่องยนต์ของเครื่องบินใบพัดรุ่นคลาสสิก',
    params: [cnt('n', 'จำนวนสูบ', 3, 5, 5, 'สูบ'), num('R', 'รัศมีข้อเหวี่ยง', 7, 12, 9)], motion: spin('หมุนมือหมุน', 3),
    build({ n, R }, k, P) {
      const c = k.c, th = 4, z1 = t + G0, z2 = z1 + th + .4, rt = 2.6, gap = .3, pin = 3, L = Math.max(n === 5 ? 34 : 31, 2 * R + 15), pw = 17, ph = 13, rin = L - R - 7, rout = L + R + ph / 2 + 5, bot = -rout - 6;
      const pos = (a, i) => { const b = 90 + i * 360 / n, px = R * cos(a), py = R * sin(a), u = px * cos(b) + py * sin(b), v = -px * sin(b) + py * cos(b), s = u + Math.sqrt(L * L - v * v); return { b, s, px, py, x: s * cos(b), y: s * sin(b) }; };
      const zt = z2 - .4;
      const cyls = range(n).map(i => { const b = 90 + i * 360 / n; return rot(U([-1, 1].map(s => mv(slab(rect(rout - rin, 4, 1), zt - t + .2, .5, 0, 0), (rin + rout) / 2, s * (pw / 2 + 2 + c), t - .01)), mv(slab(rect(4, pw + 12, 1.5), zt - t + 3, .6, 0, 0), rout, 0, t - .01), range(3).map(j => mv(box(2, pw + 12, 5, 0), rin + 9 + j * (rout - rin - 10) / 3, 0, t - 5))), 0, 0, b); });
      P('เสื้อเครื่อง', S(U(slab(U2(circ(rin + 4), rect(24, rout, 2, 0, -rout / 2 + 2), range(n).map(i => rect(rout - 4 + 6, pw + 12, 3, (rout + 2) / 2, 0).rotate(90 + i * 360 / n))), t, .7), cyls, box(34, 24, t).translate([0, bot + 12, 0])), cyl(4.5 + c, 99, -9)), C.red);
      P('ฐานตั้ง', stand(k, 76, 58, 34, t, 0), C.dark, standAt(0, bot, t), { ex: [0, -26, 0] });
      P('ข้อเหวี่ยง', S(U(slab(U2(H2(circ(8), circ(5.4, R)), I2(circ(R + 5), rect(40, 99, 0, -23, 0))), th, .6), stub(R, 0, th - .01, pin, .4 + n * (rt + gap) + c)), hub(k, 9, th)), C.yellow, a => T(0, 0, z1).rz(a), { ex: [0, 0, 18] });
      const cols = [C.sky, C.lime, C.orange, C.purple, C.pink];
      range(n).forEach(i => {
        const zr = z2 + i * (rt + gap);
        P('ลูกสูบ ' + (i + 1), U(slab(rect(ph, pw, 1.5), zt - t - .3, .4), mv(cyl(5, zr - zt + .1, 0), 0, 0, zt - t - .31), stub(0, 0, zr - t - .25, pin, rt + 2 * c)), cols[i], a => { const s = pos(a, i); return T(s.x, s.y, t + .2).rz(s.b); }, { ex: [0, 0, 26] });
        P('ก้านสูบ ' + (i + 1), S(slab(H2(circ(5), circ(5, L)), rt, .3, 0, .3), cyl(pin + c, 99, -9), mv(cyl(pin + c, 99, -9), L)), C.white, a => { const s = pos(a, i); return T(s.px, s.py, zr).rz(Math.atan2(s.y - s.py, s.x - s.px) / D2R); }, { ex: [0, 0, 36 + i * 9] });
      });
      P('ฝาปิดหมุด', lid(k, pin), C.dark, 0, { inst: [a => T(R * cos(a), R * sin(a), z2 + n * (rt + gap) + c + .06), ...range(n).map(i => a => { const s = pos(a, i); return T(s.x, s.y, z2 + i * (rt + gap) + rt + 2 * c + .08); })], ex: [0, 0, 92], pr: FL });
      drive(P, k, { t, ft: th, a: a => a, L: 20, colC: C.yellow });
      return UP(bot);
    },
  },
];
