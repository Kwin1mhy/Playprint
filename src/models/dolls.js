import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, ring, mv, rot, cylX, cylY, sph, gear, gearCS, mesh, pr, range, star, D2, U2, H2, I2, slot, sin, cos, PI, D2R, lerp, blob, knurl, dome, rev, sector, at, ell, sqHole, sqSide, text, bar, bevel } from '../core/kernel.js';
import { C, num, cnt, spin, swing, txt, opt } from '../core/palette.js';
import { stub, lid, FL, peg, bore, cap, grip, eyes, eyeAt, eyeHole, hpin, crank, stripedCone } from '../core/kit.js';
const X = M().ry(90), RAIN = [C.hot, C.orange, C.yellow, C.lime, C.sky, C.purple];
const HP = { ex: [0, 0, 0], pr: M() };
export default [
  {
    id: 'robot', name: 'หุ่นยนต์ข้อต่อ', desc: 'หัว แขน ขาหมุนได้ทุกข้อ จัดท่าได้ตามใจ เปลี่ยนสีแยกชิ้นได้ทั้งตัว', view: [-24, 12], still: 60,
    params: [num('w', 'กว้างลำตัว', 38, 56, 42), num('h', 'สูงลำตัว', 28, 50, 36), num('La', 'ยาวแขน', 26, 46, 34), num('Ll', 'ยาวขา', 24, 44, 32)], motion: spin('เดินสวนสนาม', 2),
    build({ w, h, La, Ll }, k, P) {
      const c = k.c, d = 22, hz = Ll + 2, sh = hz + h - 8, w2 = w / 2, at0 = 9, pin = 3, gx = .4, sw = a => 32 * sin(a);
      const hx = w2 - at0 - 1.9, body = S(U(slab(rect(w, d, 4), h, 1.4), mv(box(w * .66, 1.2, h * .4, 0), 0, -d / 2 - .4, h * .46)), [-1, 1].flatMap(s => [mv(cylX(pin + k.q, 12), s * w2, 0, h - 8), mv(cylY(1.1, 9), s * hx * .5, -d / 2, 9)]), [-1, 1].map(s => mv(cylX(pin + k.q, 13), s * hx, 0, 7)), [-1, 1].map(s => mv(box(30, 60, 25), s * (hx + 15), 0, -10)), cyl(4.4 + c, 12, h - 11), mv(rot(ext(star(5, 5, 2.4), 9, -4), 90, 0, 0), 0, -d / 2 - 4.6, h * .66));
      P('ลำตัว', body, C.sky, T(0, 0, hz - 7), { pr: FL });
      const by = hz - 7;
      const hw = w * .86, hh = 24, ey = [-1, 1].map(s => T(s * hw * .22, -10, 13).rx(90).t(0, 0, -4));
      P('หัว', S(U(slab(rect(hw, 20, 4), hh, 2), mv(cyl(2, 8, hh - .1), 0, 0), sph(3.4, 0, 0, hh + 9), [-1, 1].map(s => cylX(5, 5, s * (hw / 2 + 2), 0, 12))), cyl(4.4 + k.q, 7, -1), ey.map(m => eyeHole(k, 4, m)), mv(box(hw * .5, 3, 1.6), 0, -10, 5), range(4).map(i => mv(box(1.2, 3.4, 3), (i - 1.5) * hw * .11, -10, 4.4))), C.yellow, a => T(0, 0, by + h + .3).rz(22 * sin(a / 1)), { ex: [0, 0, 26] });
      eyes(P, k, ey.map(m => a => T(0, 0, by + h + .3).rz(22 * sin(a)).mul(m)), 4, { ex: [0, -16, 26] });
      P('แกนคอ', cyl(4.4, 16.4), C.dark, a => T(0, 0, by + h - 10.8).rz(22 * sin(a)), { ex: [0, 0, 12] });
      const arm = S(U(slab(U2(slot(0, 0, 0, -La + 6, 5.4), circ(7), D2(circ(7.4, 0, -La), circ(3.8, 0, -La - 1), rect(5, 12, 0, 0, -La - 7))), at0, 1.2)), cyl(pin + c, 99, -9), cyl(pin + 2.8, 9, at0 - 2.7));
      const leg = S(U(slab(U2(slot(0, 0, 0, -Ll + 8, 6), rect(12, Ll - 6, 2, 0, -Ll / 2 + 2), rect(20, 8, 2, 4, -Ll + 4)), at0 + 1, 1.2)), cyl(pin + c, 99, -9), cyl(pin + 2.8, 9, at0 + 1 - 2.7));
      // ระนาบแขน: x ท้องถิ่น -> -y(หน้า) , y -> z , z -> ออกข้าง
      const side = (s, x, z) => s > 0 ? T(x, 0, z).rz(90).rx(90) : T(-x, 0, z).rz(-90).rx(90);
      const fx = (s) => s > 0 ? -1 : 1;
      void fx;
      P('แขน', arm, C.hot, 0, { inst: [-1, 1].map(s => a => side(s, w2 + gx, by + h - 8).rz(sw(a))), exi: [[-24, 0, 0], [24, 0, 0]], ex: [0, 0, 0] });
      const mirL = leg.mirror([1, 0, 0]);
      P('ขาซ้าย', leg, C.purple, a => side(-1, hx + gx, hz).rz(sw(a) * .6), { ex: [-18, 0, -14] });
      P('ขาขวา', mirL, C.purple, a => side(1, hx + gx, hz).rz(sw(a) * .6), { ex: [18, 0, -14] });
      P('หมุดแขน', hpin(pin, at0 + 3.2, pin + 2.4), C.white, 0, { inst: [-1, 1].map(s => side(s, w2 + gx, by + h - 8).t(0, 0, at0 - 2.65).rx(180)), exi: [[-44, 0, 0], [44, 0, 0]], ex: [0, 0, 0] });
      P('หมุดขา', hpin(pin, at0 + 4.2, pin + 2.4), C.white, 0, { inst: [-1, 1].map(s => side(s, hx + gx, hz).t(0, 0, at0 - 1.65).rx(180)), exi: [[-40, 0, -14], [40, 0, -14]], ex: [0, 0, 0] });
    },
  },
  {
    id: 'teddy', name: 'หมีเท็ดดี้', desc: 'หมีนั่งแบบคลาสสิก หัว แขน ขาหมุนได้รอบ จัดท่ากอดหรือโบกมือได้', view: [-22, 14], still: 30,
    params: [num('s', 'ขนาดพุง', 18, 30, 23), num('hs', 'ขนาดหัว', 16, 28, 21)], motion: spin('โบกมือ', 3),
    build({ s, hs }, k, P) {
      const c = k.c, pin = 3, bh = s * 1.15, z0 = bh * .84, fx = s * .74; // หน้าตัดข้างลำตัว
      const by = I(ell(s, s * .92, bh), box(2 * fx, 99, 200, 0, -z0)), front = y => box(200, 100, 200, 0, -100).translate([0, -y - 50, 0]), zt = bh * .8;
      const zA = s * .42, zL = -s * .42;
      P('ลำตัว', S(I(by, box(200, 200, zt + z0, 0, -z0)), [-1, 1].flatMap(q => [mv(cylX(pin + k.q, 16), q * fx, 0, zA), mv(cylX(pin + k.q, 16), q * fx, 0, zL)]), cyl(4 + c, 11, zt - 10), mv(rot(ext(circ(1).scale([s * .5 + .15, s * .6 + .15]), 99), 90, 0, 0), 0, -s * .62 + .1, -s * .06)), C.brown, T(0, 0, z0));
      P('พุง', I(ell(s * 1.03, s * .955, bh * 1.03), mv(rot(ext(circ(1).scale([s * .5, s * .6]), 99), 90, 0, 0), 0, -s * .62, -s * .06)), C.tan, T(0, 0, z0), { ex: [0, -24, 0], pr: M().rx(-90), tag: 'glue' });
      const hz = z0 + zt + .3, hc = hs * .86, sg = hs * .02;
      const ey = [-1, 1].map(q => eyeAt([q * hs * .36, -hs * .86, hc + hs * .22], q * 20, 10, 4));
      const wob = a => 14 * sin(a), hp = a => T(0, 0, hz).rz(wob(a));
      const snout = ell(hs * .42, hs * .36, hs * .33, 0, -hs * .88, hc - hs * .16);
      P('หัว', S(U(ell(hs, hs * .94, hs * .9, 0, 0, hc), [-1, 1].map(q => S(rot(cyl(hs * .36, hs * .34, -hs * .17), 90, 0, 0).translate([q * hs * .72, 0, hc + hs * .72]), rot(cyl(hs * .2, 9, 0), 90, 0, 0).translate([q * hs * .74, -hs * .06, hc + hs * .74])))).trimByPlane([0, 0, 1], 0), cyl(4 + k.q, 8, -1), I(ell(hs * .42 + .15, hs * .6, hs * .33 + .15, 0, -hs * .88, hc - hs * .16), front(hs * .76 - .1)), ey.map(m => eyeHole(k, hs * .13, m))), C.brown, hp, { ex: [0, 0, 26] });
      const noseM = eyeAt([0, -hs * 1.2, hc - hs * .06], 0, 0, 4);
      P('จมูกปาก', S(I(snout, front(hs * .76)), eyeHole(k, hs * .13, noseM), mv(box(.9, 5, hs * .14), 0, -hs * 1.22, hc - hs * .36)), C.tan, a => hp(a).t(0, 0, 0), { ex: [0, -26, 26], pr: M().rx(-90), tag: 'glue', sup: 'พิมพ์เอาจมูกขึ้น' });
      eyes(P, k, [...ey, noseM].map(m => a => hp(a).mul(m)), hs * .13, { ex: [0, -40, 26], name: 'ตาและจมูก' });
      P('แกนคอ', cyl(4, 16.2), C.dark, a => hp(a).t(0, 0, -10), { ex: [0, 0, 12] });
      const aw = s * .3, La = s * 1.05, Lb = s * .95, lw = s * .36, sideM = (q, z) => q > 0 ? T(fx + .3, 0, z0 + z).rz(90).rx(90) : T(-fx - .3, 0, z0 + z).rz(-90).rx(90);
      const limb = (r, L, foot) => { const m = I(U(H(ell(r, r, r, 0, 0, r * .8), ell(r * .9, r * .9, r * .9, 0, -L, r * .8)), foot && ell(r * 1.0, r * 1.5, r * .95, 0, 0, 0).rotate([0, 0, 0]).translate([r * .0 + 0, -L, r * .8])), box(200, 200, 60)); return S(m, cyl(pin + c, 99, -9), cyl(pin + 2.8, 40, r * 1.8 - 3.4)); };
      const arm = limb(aw, La), leg = limb(lw, Lb, 1);
      P('แขน', arm, C.brown, 0, { inst: [a => sideM(-1, zA).rz(104 + 8 * sin(a)), a => sideM(1, zA).rz(-108 - 14 * sin(a * 3))], exi: [[-24, 0, 6], [24, 0, 6]], ex: [0, 0, 0] });
      P('ขา', leg, C.brown, 0, { inst: [sideM(-1, zL).rz(80), sideM(1, zL).rz(-80)], exi: [[-26, 0, -6], [26, 0, -6]], ex: [0, 0, 0] });
      const pl = r => r * 1.8 - 3.4 + 2.4;
      [[aw, zA, 'หมุดแขน'], [lw, zL, 'หมุดขา']].forEach(([r, z, nm]) => P(nm, hpin(pin, pl(r) - 2.4 + 6), C.tan, 0, { inst: [-1, 1].map(q => sideM(q, z).t(0, 0, pl(r) - 2.35).rx(180)), exi: [[-46, 0, 0], [46, 0, 0]], ex: [0, 0, 0] }));
      void sg;
    },
  },
  {
    id: 'roly-poly', name: 'ตุ๊กตาล้มลุก', desc: 'ใส่เหรียญถ่วงไว้ก้นโค้ง ผลักยังไงก็กลับมาตั้งตรงเอง', view: [-22, 10], still: .2,
    params: [num('R', 'รัศมีก้น', 22, 40, 30), num('coin', 'ช่องเหรียญ', 20, 28, 26.5, .5), txt('t', 'ชื่อบนพุง', 'HI!', 6)], motion: swing('ผลัก', .9),
    build({ R, coin, t }, k, P) {
      const c = k.c, cr = Math.min(coin / 2 + .3, R * .72), pose = a => { const f = 17 * cos(a * 180); return T(R * f * D2R, 0, R).ry(f).t(0, 0, -R); }, thr = R * .8, zc = R, wl = 2.4;
      const bowl = S(I(sph(R, 0, 0, R, 90), box(200, 200, R, 0, 0)), I(sph(R - wl, 0, 0, R, 72), box(200, 200, 200, 0, 9.6)), cyl(R - wl, 5, R - 4), mv(cyl(cr, 60), 0, 0, Math.max(2.4, R - Math.sqrt(R * R - cr * cr) + 1.4)));
      P('ก้นถ่วง', bowl.trimByPlane([0, 0, 1], .35), C.red, pose, { sup: 'ก้นโค้ง เปิดซัพพอร์ตแบบต้นไม้และ brim' });
      const hr = R * .62, zh = zc + R * .92, tx = text(t, R * .9, R * .34);
      const outer = rev([[0, -3.6], [R - wl - k.q, -3.6], [R - wl - k.q, 0], [R, 0], ...range(13).map(i => [lerp(R, hr * .72, (1 - cos(i * 7.5)) * 1.0) - 0, R * .92 * sin(i * 7.5)]), [0, R * .92]], 90).translate([0, 0, zc]);
      const inner = rev([[0, -4], [R - wl * 2, -4], [R - wl * 2, 0], ...range(10).map(i => [lerp(R - wl * 2, 3, i / 9), R * .7 * (i / 9)]), [0, R * .7]], 48).translate([0, 0, zc]);
      P('ลำตัว', S(U(outer, tx && I(at(ext(tx, 9), T(0, -R + 6, zc + R * .3).rx(90)), S(sph(R * 1.4, 0, 0, zc), []), H(outer.scale([1.035, 1.035, 1])))), inner, cyl(5 + k.q, 9, zh - 7)), C.yellow, a => pose(a).t(0, 0, .02), { ex: [0, 0, 24] });
      const ey = [-1, 1].map(q => eyeAt([q * hr * .36, -hr * .87, zh + hr * .84], q * 21, 4, 4));
      P('หัว', S(U(sph(hr, 0, 0, zh + hr * .84, 72).trimByPlane([0, 0, 1], zh + .05), cyl(5, 6.4, zh - 6.3)), ey.map(m => eyeHole(k, hr * .14, m)), rot(tubeArc(hr * .42), 90, 0, 0).translate([0, -hr * .5, zh + hr * .8])), C.cream, a => pose(a).t(0, 0, .04), { ex: [0, 0, 46], sup: 'เดือยคอชี้ลง ใช้ซัพพอร์ตหรือ brim' });
      eyes(P, k, ey.map(m => a => pose(a).t(0, 0, .04).mul(m)), hr * .14, { ex: [0, -20, 46] });
      const hz0 = zh + hr * 1.2;
      P('หมวก', S(U(rev([[0, 0], [hr * 1.06, 0], [hr * 1.06, 3], [hr * .86, 4], [hr * .2, hr * 1.1], [0, hr * 1.14]]), sph(hr * .22, 0, 0, hr * 1.2)), sph(hr + .12, 0, 0, -hr * .36)), C.sky, a => pose(a).t(0, 0, hz0 + .06), { ex: [0, 0, 74], tag: 'glue' });
      void thr; void c;
      function tubeArc(r) { return ext(D2(sector(r, 215, 325), circ(r - 1.6)), 60, 0); }
    },
  },
  {
    id: 'nodder', name: 'ตุ๊กตาพยักหน้า', desc: 'หัวแขวนบนสลักมีลูกตุ้มถ่วงในตัว แตะเบา ๆ แล้วพยักหน้าได้นาน', view: [-26, 10], still: .3,
    params: [num('R', 'ขนาดหัว', 16, 23, 21), num('H0', 'สูงลำตัว', 40, 70, 50)], motion: swing('แตะหัว', 1),
    build({ R, H0 }, k, P) {
      const c = k.c, rb = R * .95, zp = H0 - 5, nod = a => 11 * cos(a * 180), hd = a => T(0, 0, zp).rx(nod(a)), rw = 5.4;
      const shell = S(rev([[0, 0], [rb, 0], [rb + 1, 2], [rb * .98, H0 * .4], [rb * .62, H0 * .86], [rb * .5, H0], [0, H0]], 80), rev([[0, -1], [rb - 3, -1], [rb - 3, H0 * .4], [rb * .62 - 3, H0 * .86], [rb * .5 - 3, H0 + 1], [0, H0 + 1]], 60), cylX(1.7 + k.q, 99, 0, 0, zp), mv(box(5, 99, 99), 0, 50 + rb * .3, 6).intersect(box(.01, .01, .01)));
      const feet = [-1, 1].map(q => I(ell(rb * .42, rb * .5, 7, q * rb * .46, -rb * .72, 0), box(200, 200, 50))), btn = [.34, .54].map(u => { const z = H0 * u, rr = lerp(rb * .98, rb * .62, Math.max(0, (u - .4) / .46)); return T(0, -rr + 2.2, z).rx(90 - 14).t(0, 0, -1); });
      P('ลำตัว', S(U(shell, S(U(feet), cyl(rb - 2, 40, -1))), btn.map(m => cyl(2 + k.q, 9, -4).transform(m.a))), C.hot);
      P('กระดุม', U(cyl(2, 3.2, -1.6), dome(3, 1.8, 1.5)), C.yellow, 0, { inst: btn.map(m => m.t(0, 0, 2.5)), ex: [0, -16, 0] });
      const nw = rb * .5 - 3 - 2.4, hc = R * .78 + 7;
      const ey = [-1, 1].map(q => eyeAt([q * R * .38, -R * .84, hc + R * .1], q * 23, 4, 4)), noseM = eyeAt([0, -R * .955, hc - R * .16], 0, -6, 4);
      const wLen = H0 * .56;
      const head = S(U(ell(R, R * .97, R * .9, 0, 0, hc).trimByPlane([0, 0, 1], 7), cylX(R * .3, 6, R * .97, 0, hc), cylX(R * .3, 6, -R * .97, 0, hc), box(Math.min(7, nw * 1.2), 5, 7 + R * .4 + 4, 0, -4), box(Math.min(6, nw), 4, wLen, 0, -wLen), mv(slab(rect(rw * 2, rw * 2, 3), 12, 2), 0, 0, -wLen - 8)), cylX(1.7 + c, 60), ey.map(m => eyeHole(k, R * .15, m)), eyeHole(k, R * .13, noseM), rot(ext(D2(sector(R * .5, 220, 320), circ(R * .5 - 1.4)), 50), 90, 0, 0).translate([0, -R * .6, hc]));
      P('หัวและลูกตุ้ม', head, C.cream, hd, { ex: [0, 0, 60], pr: FL, sup: 'พิมพ์คว่ำพร้อมซัพพอร์ตใต้หัว' });
      eyes(P, k, ey.map(m => a => hd(a).mul(m)), R * .15, { ex: [0, -18, 60] });
      eyes(P, k, [a => hd(a).mul(noseM)], R * .13, { ex: [0, -26, 60], name: 'จมูก', col: C.red });
      P('ผม', S(ell(R * 1.05, R * 1.02, R * .95, 0, 0, hc), ell(R + .5, R * .97 + .5, R * .9 + .5, 0, 0, hc), box(200, 200, 200, 0, hc + R * .36 - 200), mv(cylY(R * .9, 99, 0, -R * 1.1, hc - R * .1), 0, 0)), C.dark, hd, { ex: [0, 0, 86], pr: FL, tag: 'glue', sup: 'เปลือกบาง ใช้ซัพพอร์ตด้านใน' });
      P('สลักคอ', cyl(1.7, rb * 1.02 + 2), C.dark, T(-(rb * 1.02 + 2) / 2, 0, zp).ry(90), { ex: [-40, 0, 20] });
    },
  },
  {
    id: 'nutcracker', name: 'ทหารนัทแคร็กเกอร์', desc: 'ยกคันหลังแล้วปากอ้า กดลงแล้วงับ แบบตุ๊กตาไม้เยอรมัน', view: [-34, 10], still: .7,
    params: [num('w', 'กว้างตัว', 28, 46, 34), num('h', 'สูงลำตัว', 40, 70, 52), num('hh', 'สูงหมวก', 14, 34, 22)], motion: swing('งับ', 1.4),
    build({ w, h, hh }, k, P) {
      const c = k.c, d = 28, bz = 34, jw = 12, sl = jw + 2 * c + .6, zp = bz + h * .62, mz = bz + h - 1, hd = 26;
      P('ฐานและขา', U(slab(rect(w + 16, d + 14, 5), 7, 1.4), [-1, 1].map(s => mv(slab(circ(w * .2), bz - 6.9, .2, 6.9, 0), s * w * .24, 0)), [-1, 1].map(s => mv(cyl(3, 6, bz - .01), s * w * .24, 0)), [-1, 1].map(s => mv(slab(H2(circ(w * .2, 0, 0), circ(w * .17, 0, -6)), 7, 2, 6.9), s * w * .24, 0))), C.dark);
      const body = S(U(slab(rect(w, d, 6), h, 1.2), [-1, 1].map(s => mv(slab(H2(circ(7, 0, 0), circ(6, 0, -1)), h * .7, 2, h * .24), s * (w / 2 + 4), 0))), [-1, 1].map(s => mv(cyl(3 + k.q, 7, -.9), s * w * .24, 0)), mv(box(sl, 100, h + 2), 0, 50 - d / 2 + 4.5, h * .3), mv(box(sl, 30, h), 0, -d / 2, h - 14), cylX(2.2 + k.q, 60, 0, 2, h * .62), [-1, 1].map(s => mv(cyl(2.6 + k.q, 7, h - 6), s * (w / 2 - 5), 2)), range(3).map(i => mv(cylY(1.8 + k.q, 3, 0, -d / 2 + 1.4, 7 + i * (h * .5 / 3)), 0, 0)));
      P('ลำตัว', body, C.red, T(0, 0, bz + .05), { ex: [0, 0, 20] });
      P('กระดุม', U(cyl(1.8, 2.6), dome(3, 1.8, 2.5)), C.gold, 0, { inst: range(3).map(i => T(0, -d / 2 + 2.46, bz + 7 + i * (h * .5 / 3)).rx(90)), ex: [0, -20, 20] });
      // คันโยก: ปากล่างอยู่หน้า หางยาวโผล่หลัง พิกัด (y กลับทิศ, z) รอบสลัก
      const op = a => 13 * a, lvZ = h - 11 - h * .62; // ระดับปากเทียบสลัก
      const lev = S(slab(U2(H2(circ(6), rect(8, 6, 1.5, 0, lvZ + 7)), H2(rect(13, 9, 1.5, 7.4, lvZ + 6), rect(8, 9, 1.5, 0, lvZ + 6)), H2(circ(5), circ(4.4, -d / 2 - 4, -4)), H2(circ(4.4, -d / 2 - 4, -4), circ(3.4, -d / 2 - 11, -h * .55))), jw, .8), cyl(2.2 + c, 99, -9));
      P('คันโยกปาก', lev, C.white, a => T(0, 2, zp + .05).rz(-90).rx(90).t(0, 0, -jw / 2).rz(-op(a)), { ex: [0, 40, 20] });
      P('สลักคันโยก', cyl(2.2, w - 1), C.dark, T(-w / 2 + .5, 2, zp + .05).ry(90), { ex: [-40, 0, 20] });
      const hw = w * .82, ey = [-1, 1].map(s => T(s * hw * .22, -d / 2 + 2, 15).rx(90).t(0, 0, -4)), tz = mz + 1.1;
      P('หัว', S(U(slab(rect(hw, d - 4, 5), hd, 1), [-1, 1].map(s => mv(cyl(2.6, 5.4, -5.39), s * (w / 2 - 5), 2)), mv(ell(3, 4, 3.4), 0, -d / 2 + 1, 9)), ey.map(m => eyeHole(k, 2.8, m)), cyl(4 + k.q, 9, hd - 6)), C.cream, T(0, 0, tz), { ex: [0, 0, 50], pr: FL, sup: 'พิมพ์คว่ำให้หมุดชี้ขึ้น' });
      eyes(P, k, ey.map(m => T(0, 0, tz).mul(m)), 2.8, { ex: [0, -18, 50] });
      P('หนวด', S(slab(U2([-1, 1].map(s => blob([[0, 2], [s * 5, 2.6], [s * 11, 5], [s * 12, 3], [s * 7, -2], [0, -1.4]].slice(0)))).add(rect(4, 3, 0, 0, .4)), 2.4, .6), []), C.white, T(0, -d / 2 + 1.95, tz + 3.4).rx(90), { ex: [0, -24, 50], tag: 'glue' });
      P('หมวก', S(U(slab(rect(hw + 5, d + 1, 6), 4, 1), slab(rect(hw - 1, d - 5, 5), hh, 1.6, 3.9, 0), cyl(4, 5.6, -5.59), mv(rot(slab(star(5, 5, 2.4), 2, .4), 90, 0, 0), 0, -d / 2 + 2.7, 4 + hh * .5)), []), C.dark, T(0, 0, tz + hd + .05), { ex: [0, 0, 76], pr: FL });
    },
  },
  {
    id: 'ballerina', name: 'นักบัลเลต์หมุน', desc: 'หมุนมือหมุนข้างกล่อง เฟืองดอกจอกพานักเต้นหมุนบนเวที', view: [-32, 14], still: 40,
    params: [num('sk', 'กว้างกระโปรง', 14, 26, 20), num('H0', 'สูงนักเต้น', 56, 90, 70)], motion: spin('หมุนมือหมุน', 4, 720),
    build({ sk, H0 }, k, P) {
      const c = k.c, m = 2, z1 = 18, z2 = 14, w = 8, A = bevel(z1, z2, m, w, { bl: c * 2.4 }), B = bevel(z2, z1, m, w, { bl: c * 2.4 }), r1 = pr(z1, m), r2 = pr(z2, m), Rb = r1 + 12, wl = 5, d = 9, d1 = 9;
      // เฟืองนอนคว่ำใต้เวที ยอดกรวยชี้ลง ; เฟืองตั้งบนเพลาแนวนอน
      const zs = 3 + r2 + 5, za = zs, zg = zs + r2, Hb = zg + 3 + .4; // zg = ระนาบพิตช์ใหญ่ของเฟืองนอน
      const oct = r => poly(range(8).map(i => [r / cos(22.5) * cos(22.5 + i * 45), r / cos(22.5) * sin(22.5 + i * 45)]));
      P('กล่องดนตรี', S(slab(oct(Rb), Hb, 0, 0, 1), ext(oct(Rb - wl), 99, 3), cylX(d / 2 + c, 40, Rb, 0, za), range(8).map(i => mv(cyl(1.8 + k.q, 7, Hb - 6), (Rb - 2.6) / cos(22.5) * cos(22.5 + i * 45) * .965, (Rb - 2.6) / cos(22.5) * sin(22.5 + i * 45) * .965)).filter((_, i) => i % 2 === 0)), C.purple);
      const TT = 5;
      P('เวที', S(U(slab(oct(Rb + 2), TT, 1, 0, .4), range(8).filter(i => i % 2 === 0).map(i => mv(cyl(1.8, 5, -4.99), (Rb - 2.6) / cos(22.5) * cos(22.5 + i * 45) * .965, (Rb - 2.6) / cos(22.5) * sin(22.5 + i * 45) * .965))), cyl(d1 / 2 + c, 99, -9), ring(8, ext(star(5, 3, 1.3), 9, TT - .7), Rb - 5)), C.white, T(0, 0, Hb + .02), { ex: [0, 0, 26], pr: FL, sup: 'หมุดชี้ขึ้นตอนพิมพ์' });
      const ga = a => (((-a + 180) * z2) - 180) / z1;
      P('เฟืองเวที', U(A.solid, cyl(r1 * .7, 3 - .3, -2.7 + .01), cyl(d1 / 2, 3 + TT + 2 * c + .6, -3 - TT - 2 * c - .5), box(sqSide(d1), sqSide(d1), 6, 0, -9 - TT - 2 * c - .4)), C.yellow, a => T(0, 0, zg - .15).rx(180).rz(ga(a)), { ex: [0, 0, 12], pr: FL });
      P('เฟืองมือหมุน', U(B.solid, cyl(r2 * .7, Rb - wl - r1 + .01 - .6, -(Rb - wl - r1) + .6), cyl(d / 2, Rb - r1 + 3, -(Rb - r1) - 3), box(sqSide(d), sqSide(d), 6.2, 0, -(Rb - r1) - 9.1)), C.orange, a => T(r1 - .15 + .3, 0, za).ry(-90).rz(a), { ex: [36, 0, 0], pr: FL });
      P('มือหมุน', crank(k, d, 20, 13), C.hot, a => T(Rb + 3.3, 0, za).ry(90).rz(-a), { ex: [62, 0, 0] });
      const zd = Hb + TT + .5 + (k.scale < 1 ? .4 : 0), pose = a => T(0, 0, zd).rz(-ga(a)), hr = 6.2, zw = H0 * .5;
      const legs = U(H(cyl(2.4, 1, 3), cyl(3.6, 1, zw - 3)), H(cyl(9, 2), cyl(4.4, 1, 13)));
      P('นักเต้น', S(U(legs, H(cyl(3.6, 1, zw - 3), cyl(4.6, 1, zw)), H(mv(cyl(4.4, 1), 0, 0, zw), mv(ell(6, 4.2, 3), 0, 0, zw + H0 * .2)), cyl(2.2, H0 * .3 - hr, zw + H0 * .2), sph(hr, 0, 0, H0 - hr), [-1, 1].map(s => [bar([s * 5, 0, zw + H0 * .2], [s * 13, -5, zw + H0 * .3], 1.8, 1.6), bar([s * 13, -5, zw + H0 * .3], [s * 4, -6, H0 + 5], 1.6, 1.5)])), sqHole(d1, k.q, 8.4)), C.cream, pose, { ex: [0, 0, 50], sup: 'ใช้ซัพพอร์ตแบบต้นไม้ใต้แขน' });
      const wave = r => poly(range(144).map(i => { const q = r * (1 + .09 * cos(i * 2.5 * 9)); return [q * cos(i * 2.5), q * sin(i * 2.5)]; }));
      const bore1 = 4.6 + c;
      P('กระโปรง', S(slab(wave(sk), 3, .8), cyl(bore1 + .2, 99, -9)), C.pink, a => pose(a).t(0, 0, zw - 3.2 + .0), { ex: [0, 0, 84], tag: 'glue' });
      P('ผมมวย', S(U(sph(hr + 1.2, 0, 0, H0 - hr), sph(3, 0, 1, H0 + 2.4)), sph(hr + .1, 0, 0, H0 - hr), box(99, 99, 99, 0, H0 - hr - 97.4), mv(box(99, 99, 99), 0, -51.5, H0 - hr)), C.brown, a => pose(a), { ex: [0, 12, 74], pr: M().rx(90), tag: 'glue' });
    },
  },
  {
    id: 'nesting', name: 'ตุ๊กตาแม่ลูกดก', desc: 'เปิดตัวใหญ่เจอตัวเล็กซ้อนกันไปเรื่อย ๆ เลือกได้ว่าจะซ้อนกี่ตัว', view: [-20, 8], still: 1,
    params: [cnt('n', 'จำนวนตัว', 3, 6, 4, 'ตัว'), num('H0', 'สูงตัวใหญ่', 70, 130, 96), num('wl', 'หนาผนัง', 1.6, 2.6, 2, .2)], motion: swing('เปิดทีละตัว', 6),
    build({ n, H0, wl }, k, P) {
      const c = k.c, prof = (H, g) => { const p = blobProf.map(([x, y]) => [Math.max(0, x * H - g), y * H]); return p; };
      let H = H0; const Hs = [H]; const step = q => { // ตัวถัดไปต้องลอดในตัวก่อน
        const lip = wl + c + .2; let lo = 5, hi = q; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; const ok = blobProf.every(([x, y]) => { const z = y * m + wl + .6; return x * m + 1 <= rAt(q, z) - wl - (z < q * .5 && z > q * .38 ? lip : 0) - .3; }) && m + 2 * wl + 1.4 <= q; ok ? lo = m : hi = m; } return lo; };
      while (Hs.length < n) { H = step(H); if (H < 16) break; Hs.push(H); }
      let zoff = 0; const m = Hs.length;
      Hs.forEach((h, i) => {
        const zj = h * .42, sol = i === m - 1, lh = Math.min(5, h * .1), W = wl;
        const full = rev([[0, 0], ...prof(h, 0), [0, h]], 80), inn = sol ? null : rev([[0, W], [rAt(h, W) - W, W], ...prof(h, W).filter(([, y]) => y > W && y < h - W).map(q => q), [0, h - W]].filter((q, j, A) => j === 0 || q[1] >= A[j - 1][1]), 64);
        const col = RAIN[i % 6], z = zoff; zoff += W + .5;
        const seg = (s, a, b) => { const q = Math.max(0, Math.min(1, (s - a) / (b - a))); return q * q * (3 - 2 * q); }, X0 = [0]; Hs.slice(1).forEach((q, j) => X0.push(X0[j] + .28 * (Hs[j] + q) + 5));
        const body = a => { let x = -X0[m - 1] / 2, zz = z; for (let j = 0; j < i; j++) { const s = a * (m - 1) - j; x += (X0[j + 1] - X0[j]) * seg(s, .55, .7); zz += Hs[j] * .6 * seg(s, .35, .55) - (Hs[j] * .6 + W + .5) * seg(s, .7, .82); } return T(x, 0, zz); };
        const face = h * .17, zf = h * .74, fr = rAt(h, zf);
        const ey = [-1, 1].map(s => { const f = s * 19, rr = rAt(h, zf + h * .02); return cyl(h * .017, 4, -2).transform(T(0, 0, zf + h * .02).rz(f).t(0, -rr, 0).rx(90).a); });
        const smile = I(rot(ext(D2(sector(h * .07, 215, 325), circ(h * .07 - Math.max(.8, h * .012))), fr + 5), 90, 0, 0).translate([0, 0, zf - h * .0]), S(full.scale([1.01, 1.01, 1]), full.scale([.94, .94, 1])));
        void face;
        if (sol) { P('ตัวจิ๋ว', S(full, ey, smile), col, body, { ex: [0, 0, 0], exi: [[0, 0, 0]] }); return; }
        const shell = S(full, inn), cut = (r, H1, z0) => cyl(r, H1, z0);
        const rj = rAt(h, zj), lipO = rj - W - c, lipI = lipO - Math.max(1.2, W * .8);
        const low = U(I(shell, box(300, 300, zj)), S(cyl(lipO, lh + 4, zj - 4), cyl(lipI, 99, zj - 5), cut(0.01, .01, 0)).intersect(U(cyl(300, 60, zj - 1), I(full, cyl(300, 60, zj - 6)))), S(I(full, cyl(300, 4, zj - 4)), cyl(lipI, 99, zj - 9)));
        P('ตัวที่ ' + (i + 1) + ' ล่าง', low, col, body, { ex: [0, 0, 0] });
        P('ตัวที่ ' + (i + 1) + ' บน', S(I(shell, box(300, 300, 300, 0, zj)), cyl(lipO + c, lh + .5, zj - .1), ey, smile), i % 2 ? C.white : C.cream, a => { const s = a * (m - 1) - i; return body(a).t(0, h * .75 * (seg(s, .2, .35) - seg(s, .8, .9)), .03 + h * (seg(s, 0, .2) - seg(s, .9, 1))); }, { ex: [0, 0, H0 * .3 * (m - i)] });
      });
    },
  },
];
// ครึ่งโครงร่างแม่ลูกดก (รัศมี, สูง) ต่อความสูง 1
const blobProf = range(41).map(i => { const y = i / 40; const b = .27 * Math.sqrt(Math.max(0, 1 - ((y - .3) / .52) ** 2)), h = .19 * Math.sqrt(Math.max(0, 1 - ((y - .8) / .2) ** 2)); let r = Math.max(b, h); if (y > .6 && y < .8) r = Math.max(r, .175); if (y < .04) r = Math.max(.19 + y, 0); return [i === 40 ? .02 : r, y]; });
const rAt = (H, z) => { const y = Math.max(0, Math.min(1, z / H)) * 40, i = Math.min(39, Math.floor(y)); return H * lerp(blobProf[i][0], blobProf[i + 1][0], y - i); };
