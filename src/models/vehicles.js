import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, ring, mv, rot, cylX, cylY, sph, gear, gearCS, mesh, pr, range, star, D2, U2, H2, I2, slot, sin, cos, PI, D2R, lerp, blob, knurl, dome, rev, sector, at, ell, sqHole, sqSide, text, bar, rackCS } from '../core/kernel.js';
import { C, num, cnt, spin, swing, txt } from '../core/palette.js';
import { stub, lid, FL, wheel, peg, bore, cap, grip, link } from '../core/kit.js';
const cyc = a => ((a % 360) + 360) % 360, sg = (s, a, b) => { const u = Math.max(0, Math.min(1, (s - a) / (b - a))); return u * u * (3 - 2 * u); };
// ล้อ 2 ข้าง + เพลา: xs ตำแหน่งแกน, z สูงแกน, hw ครึ่งความกว้างตัวถัง
function wheels(P, k, { xs, z, hw, r, w = 9, ax = 2.5, col = C.dark, hubc, tread = 0, name = '', ratio = 1 }) {
  const y = hw + .8, W = S(wheel(r, w, k, .01, { tread }), cyl(ax + k.q, 99, -50));
  P('ล้อ' + name, W, col, 0, { inst: xs.flatMap(x => [a => T(x, -y, z).rx(90).rz(-a * ratio), a => T(x, y, z).rx(-90).rz(a * ratio)]), ex: [0, 0, 0], exi: xs.flatMap(() => [[0, -30, 0], [0, 30, 0]]) });
  P('เพลา' + name, cyl(ax, 2 * (y + w * .8)), C.grey, 0, { inst: xs.map(x => a => T(x, y + w * .8, z).rx(90).rz(-a * ratio)), ex: [0, 0, -18] });
}
const axHole = (k, x, z, ax = 2.5) => cylY(ax + k.c, 300, x, 0, z);
const side = (cs, w, f = 1) => rot(slab(cs, w, f), 90, 0, 0).translate([0, w / 2, 0]); // โครงข้าง (x,z) กว้าง w ตามแกน y
const SIDE = M().rx(-90); // พิมพ์ตะแคง
export default [
  {
    id: 'racer', name: 'รถแข่ง', desc: 'ล้อหมุนลื่นบนเพลาที่ปริ้นเอง ใส่เบอร์รถด้านข้างได้', view: [-34, 18],
    params: [num('L', 'ยาวตัวรถ', 90, 160, 116), num('w', 'กว้างตัวรถ', 26, 46, 32), num('r', 'รัศมีล้อ', 10, 17, 13), txt('t', 'เบอร์รถ', '07', 3)], motion: spin('วิ่ง', 2),
    build({ L, w, r, t }, k, P) {
      const z = r, x1 = -L * .3, x2 = L * .31, g = r * .55, l = L / 2;
      const prof = blob([[-l + 4, g], [-l, g + 12], [-l + 4, g + 19], [-l * .5, g + 22], [-l * .22, g + 26], [0, g + 19], [l * .3, g + 15], [l * .8, g + 10], [l, g + 4], [l - 4, g], [0, g]], 8);
      const arch = x => cylY(r + 2, 40, x, 0, z);
      const by = w / 2; const cuts = [x1, x2].flatMap(x => [mv(arch(x), 0, by + 20 - 5), mv(arch(x), 0, -by - 20 + 5)]);
      const num2 = text(t, 16, 12);
      P('ตัวถัง', S(U(side(prof, w, 2), num2 && at(ext(num2, 1.3), T(-2, -w / 2 + .2, g + 9).rx(90))), cuts, axHole(k, x1, z), axHole(k, x2, z), ell(L * .13, w * .32, 12, -L * .02, 0, g + 26), cyl(3 + k.q, 99, g + 9).translate([-L * .03, 0, 0]), mv(box(6 + 2 * k.q, w * .5 + 2 * k.q, 30, 0, g + 12), -l + 13, 0)), C.hot, 0, { pr: SIDE });
      wheels(P, k, { xs: [x1, x2], z, hw: w / 2 - 5, r, w: 10, tread: 14 });
      P('คนขับ', U(cyl(3, 6, 0), slab(circ(6), 4, .8, 5.9), sph(6.4, 0, 0, 14).trimByPlane([0, 0, -1], -18.8)), C.white, T(-L * .03, 0, g + 11), { ex: [0, 0, 30], pr: FL });
      const wg = S(U(slab(rect(12, w + 10, 3), 3, .8, 14), box(6, w * .5, 14.2)), []);
      P('สปอยเลอร์', wg, C.yellow, T(-l + 13, 0, g + 12.1), { ex: [-10, 0, 26], pr: FL });
    },
  },
  {
    id: 'dump-truck', name: 'รถดัมพ์', desc: 'กระบะยกเทได้บนสลัก หกล้อวิ่งได้จริง ใส่ของแล้วเทเล่นได้เลย', view: [-34, 20], still: 95,
    params: [num('L', 'ยาวกระบะ', 54, 90, 68), num('w', 'กว้าง', 36, 60, 44), num('h', 'ลึกกระบะ', 16, 34, 24)], motion: spin('ยกกระบะ', 5),
    build({ L, w, h }, k, P) {
      const c = k.c, r = 11, z = r, fw = 20, cab = 30, x0 = -L / 2 - 4, ch = 10, fz = z - 4, px = x0 - 2, pz = fz + ch + 4, X2 = L / 2 + 6 + cab;
      const fr = side(U2(rect(L + cab + 8, ch, 2, (x0 + X2) / 2 - 1, fz + ch / 2), H2(circ(4.6, px, pz), rect(12, 2, 0, px + 4, fz + 2))), fw, 1);
      const xs = [x0 + 13, x0 + 13 + 2 * r + 3, X2 - 14];
      P('โครงรถ', S(U(fr), xs.map(x => axHole(k, x, z)), cylY(2.2 + k.q, 99, px, 0, pz), [0, 16].map(x => mv(cyl(2.4 + k.q, 9, fz + ch - 5), X2 - cab + 6 + x, 0))), C.dark, 0, { pr: SIDE });
      wheels(P, k, { xs, z, hw: fw / 2 + 1, r, w: 10, tread: 12 });
      const cp = poly([[0, 0], [cab - 1, 0], [cab, 12], [cab - 5, 14], [cab - 8, 30], [0, 30]]).offset(-1.5, 'Round', 2, 24).offset(1.5, 'Round', 2, 24);
      const cabS = S(side(cp, w - 6, 1.6), side(poly([[5, 16], [cab - 9.6, 16], [cab - 11.6, 26], [5, 26]]).offset(-.8, 'Round').offset(.8, 'Round', 2, 16), w + 20, 0), mv(rot(box(w - 14, 9, 9), 0, 0, 0), cab - 4.6, 0, 16).rotate([0, 0, 0]), [-1, 1].map(s => cylX(3, 4, cab - 0, s * (w / 2 - 8), 7)));
      P('หัวรถ', U(S(cabS, [-1, 1].map(s => mv(cylY(r + 2, 40), cab - 14, s * (fw / 2 + 20.2), z - fz - ch))).add(box(.1, .1, .1, 0, 5).translate([2, 0, 0])).subtract(box(cab - 15, w - 11, 9, 2, 16.5).translate([cab / 2 - 3, 0, 0])), [0, 16].map(x => mv(cyl(2.4, 4.4, -4.39), 6 + x, 0))), C.sky, T(X2 - cab, 0, fz + ch + .1), { ex: [16, 0, 26], pr: M().ry(-90), sup: 'พิมพ์หงายหลังลง' });
      const wl = 2.4, bed = poly([[-7, 0], [L, 0], [L + 5, h], [-13, h]]), bi = poly([[-4, wl], [L - wl, wl], [L - wl + 5, h + 9], [-15, h + 9]]);
      const ears = [-1, 1].map(s => mv(side(H2(circ(4.6, 0, 0), rect(12, 1, 0, 3, 5.6)), 5, .6), 0, s * (fw / 2 + 3.2)));
      const ang = a => 48 * (sg(cyc(a), 20, 120) - sg(cyc(a), 200, 320));
      P('กระบะ', S(U(S(side(bed, w, .8), side(bi, w - 2 * wl, 0)).translate([5, 0, 5.4]), ears), cylY(2.2 + c, 99, 0, 0, 0)), C.yellow, a => T(px, 0, pz).ry(-ang(a)), { ex: [0, 0, 40], sup: 'หูสลักใต้กระบะพิมพ์โดยคว่ำปากกระบะลง', pr: FL });
      P('สลักกระบะ', U(cyl(2.2, fw + 12.4), cyl(4, 1.6)), C.red, T(px, fw / 2 + 8, pz).rx(90), { ex: [0, 36, 0] });
    },
  },
  {
    id: 'loco', name: 'หัวรถจักรไอน้ำ', desc: 'ก้านคู่โยงล้อขับทั้งสองข้างหมุนพร้อมกันเหมือนรถจักรจริง', view: [-32, 16], still: 40,
    params: [num('r', 'รัศมีล้อขับ', 12, 15, 14), num('br', 'รัศมีหม้อน้ำ', 12, 15, 14), num('L', 'ยาวหม้อน้ำ', 52, 80, 58)], motion: spin('วิ่ง', 3),
    build({ r, br, L }, k, P) {
      const c = k.c, fw = 26, fz = r - 3, ch = 9, cab = 30, x0 = -L / 2 - cab, xs = [-L / 2 - 10, -L / 2 - 10 + 2 * r + 5], x3 = Math.max(L / 2 - 8, xs[1] + r + 8.6), cr = r * .55, rs = 7, X1 = x3 + 12, top = fz + ch;
      P('โครงล่าง', S(U(side(rect(X1 - x0, ch, 2, (X1 + x0) / 2, fz + ch / 2), fw, 1), mv(side(poly([[0, 0], [12, -fz + 1], [12, -fz + 4], [3, ch], [0, ch]]), fw - 2, .6), X1 - 1, 0, fz)), [...xs, x3].map((x, i) => axHole(k, x, i < 2 ? r : rs)), [[x0 + 6, 0], [x0 + 14, 0], [-L / 2 + 14, 0], [L / 2 - 10, 0]].map(q => mv(cyl(2.4 + k.q, 9, top - 5), ...q))), C.red, 0, { pr: SIDE });
      // ล้อขับมีหมุดก้านโยง
      const w = 7, y = fw / 2 + .8, wd = S(U(wheel(r, w, k, .01, { spokes: 8, rim: .8 }), mv(U(cyl(4, w - .5), stub(0, 0, w - .6, 2.4, 3 + 2 * c + .6)), cr, 0)), cyl(2.5 + k.q, 99, -9));
      P('ล้อขับ', wd, C.dark, 0, { inst: xs.flatMap(x => [a => T(x, -y, r).rx(90).rz(-a), a => T(x, y, r).rx(-90).rz(a + 90)]), exi: xs.flatMap(() => [[0, -26, 0], [0, 26, 0]]), ex: [0, 0, 0] });
      P('เพลาล้อขับ', cyl(2.5, 2 * (y + w - 1)), C.grey, 0, { inst: xs.map(x => a => T(x, y + w - 1, r).rx(90).rz(-a)), ex: [0, 0, -16] });
      const ws = S(slab(circ(rs), 6, 1, 0, .8), cyl(2.5 + k.q, 99, -9), ring(5, cyl(1, 9, 5), 4.4));
      P('ล้อนำ', ws, C.dark, 0, { inst: [a => T(x3, -y, rs).rx(90).rz(-a * r / rs), a => T(x3, y, rs).rx(-90).rz(a * r / rs)], exi: [[0, -26, 0], [0, 26, 0]], ex: [0, 0, 0] });
      P('เพลาล้อนำ', cyl(2.5, 2 * (y + 5)), C.grey, a => T(x3, y + 5, rs).rx(90).rz(-a), { ex: [0, 0, -16] });
      const D = xs[1] - xs[0], pz = w + .1;
      const rod = link(D, 3, k, 2.4, 4.6);
      P('ก้านโยง', rod, C.yellow, 0, { inst: [a => T(xs[0], -y, r).rx(90).t(cr * cos(a), -cr * sin(a), pz), a => T(xs[0], y, r).rx(-90).t(cr * cos(a + 90), cr * sin(a + 90), pz)], exi: [[0, -44, 0], [0, 44, 0]], ex: [0, 0, 0] });
      const cp = S(slab(circ(4), 4.4, .8, 0, 0), cyl(2.4 * .62 + k.q, 3.4, -.1));
      P('ฝาปิดก้านโยง', cp, C.red, 0, { inst: xs.flatMap(x => [a => T(x, -y, r).rx(90).t(cr * cos(a), -cr * sin(a), pz + 3 + 2 * c + .06), a => T(x, y, r).rx(-90).t(cr * cos(a + 90), cr * sin(a + 90), pz + 3 + 2 * c + .06)]), exi: xs.flatMap(() => [[0, -58, 0], [0, 58, 0]]), ex: [0, 0, 0], pr: FL });
      const bz = top + br + 1.4, bx0 = -L / 2 + .1;
      const boiler = S(U(rot(U(slab(circ(br), L + 1, .4, 0, 0), slab(circ(br + 1.2), 5, 1, L - 1), [.3, .62].map(q => cyl(br + .8, 2.4, L * q)), slab(circ(br * .62), 2, .8, L + 3.6, 0), sph(2.4, 0, 0, L + 6)), 0, 90, 0).translate([bx0, 0, bz]), mv(box(L, br * 1.1, br, 0), 0, 0, top + .1)), [L * .32, -L * .02].map((x, i) => mv(cyl(4 + k.q, 9, bz + br - 5), x, 0)), []);
      P('หม้อน้ำ', U(boiler, [-L / 2 + 14, L / 2 - 10].map(x => mv(cyl(2.4, 4.6, top - 4.4), x, 0))), C.blue, 0, { ex: [14, 0, 26], pr: M().ry(-90), sup: 'พิมพ์ตั้งโดยเอาด้านห้องคนขับลง หมุดใต้หม้อน้ำต้องใช้ซัพพอร์ต' });
      P('ปล่องไฟ', U(cyl(4, 5), rev([[0, 4.9], [5, 4.9], [4.6, 14], [7.4, 19], [7.4, 21], [5, 21], [4, 16], [0, 16]])), C.dark, T(L * .32, 0, bz + br - 4.8), { ex: [14, 0, 50] });
      P('โดม', U(cyl(4, 5), dome(6.4, 7, 4.9)), C.yellow, T(-L * .02, 0, bz + br - 4.8), { ex: [6, 0, 44] });
      const chh = br * 2 + 12, cw = fw;
      P('ห้องคนขับ', U(S(slab(rect(cab, cw, 2), chh, 0, 0, .6), box(cab - 5, cw - 5, chh, 1, 3), side(rect(cab - 14, 12, 2, 0, chh - 11), 99, 0), box(99, cw - 12, chh * .5, 0, 5).translate([-60, 0, 0])), [-9, -1].map(x => mv(cyl(2.4, 4.4, -4.39), x, 0))), C.red, T(x0 + cab / 2, 0, top + .06), { ex: [-16, 0, 20], sup: 'หมุดใต้พื้นต้องใช้ซัพพอร์ตเล็กน้อย' });
      P('หลังคา', S(U(slab(rect(cab + 6, cw + 6, 3), 3, 1), box(cab - 5 - 2 * k.q, cw - 5 - 2 * k.q, 3, 1, -2.99)), []), C.yellow, T(x0 + cab / 2, 0, top + chh + .1), { ex: [-16, 0, 40], pr: FL });
    },
  },
  {
    id: 'biplane', name: 'เครื่องบินปีกสองชั้น', desc: 'ใบพัดหมุนฟรี ปีกถอดประกอบได้ เลือกความกว้างปีกตามใจ', view: [-38, 22], still: 25,
    params: [num('L', 'ยาวลำตัว', 90, 140, 104), num('W', 'กว้างปีก', 90, 180, 130), cnt('n', 'ใบพัด', 2, 4, 3, 'ใบ')], motion: spin('หมุนใบพัด', 1.2),
    build({ L, W, n }, k, P) {
      const c = k.c, bw = 22, l = L / 2, z0 = 16, r = 8, wx = L * .16, wc = 26;
      const prof = blob([[-l, 10], [-l + 2, 15], [-l * .4, 20], [-l * .1, 21], [l * .12, 21], [l * .5, 21], [l * .96, 19], [l, 12], [l * .96, 3], [l * .5, 0], [-l * .2, 2], [-l * .7, 7]].map(([x, y]) => [x, y + z0]), 6);
      const body = side(prof, bw, 3);
      const taper = H(box(1, bw + 9, 60, 0).translate([-l * .05, 0, 0]), box(1, 6, 60).translate([-l - 1, 0, 0]));
      const bd = S(U(I(body, U(taper, box(L, 99, 80).translate([l - .05 * l + l * 0, 0, 0])))), ell(9, 7, 9, -L * .06, 0, z0 + 23), mv(cyl(3 + k.q, 20, z0 + 8), -L * .06, 0), rot(cyl(3 + k.q, 14, -12), 0, 90, 0).translate([l, 0, z0 + 11]), mv(box(wc + 2 * k.q, 99, 3 + 2 * k.q), wx, 0, z0 + 3.5 - k.q), mv(box(3 + 2 * k.q, 99, 1), 0, 0, -9), mv(box(16 + 2 * k.q, 3 + 2 * k.q, 40, 0, z0 + 8), -l + 9, 0), [-1, 1].map(s => mv(cyl(1.8 + k.q, 30, z0 + 14), wx, s * 6)), axHole(k, wx, 0, 0.01).translate([0, 0, -50]), [-1, 1].map(s => mv(cyl(2 + k.q, 9, z0 - 3), wx + 0, s * 6)));
      P('ลำตัว', bd, C.red, 0, { pr: SIDE });
      const wing = slab(rect(wc, W, 9), 3, .7);
      const sx = [-1, 1].flatMap(s => [-1, 1].map(q => [q * 8, s * W * .34]));
      const strut = 30;
      P('ปีกล่าง', S(wing, sx.map(q => mv(cyl(1.8 + k.q, 9, -1), ...q))), C.yellow, T(wx, 0, z0 + 3.5), { ex: [0, 60, 0] });
      P('ปีกบน', S(wing, sx.map(q => mv(cyl(1.8 + k.q, 3, -1), ...q)), [-1, 1].map(s => mv(cyl(1.8 + k.q, 3, -1), 0, s * 6))), C.yellow, T(wx, 0, z0 + 6.5 + strut - .1), { ex: [0, 0, 40] });
      P('เสาปีก', cyl(1.8, strut + 4.4), C.white, 0, { inst: sx.map(q => T(wx + q[0], q[1], z0 + 3.7)), ex: [0, 0, 22] });
      P('เสาค้ำกลาง', cyl(1.8, z0 + 6.5 + strut + 1.8 - z0 - 14.2), C.white, 0, { inst: [-1, 1].map(s => T(wx, s * 6, z0 + 14.2)), ex: [0, 0, 22] });
      P('แพนหาง', U(slab(H2(rect(16, 40, 5)), 3, .7), []).subtract(box(16.2 + 2 * k.q, 3 + 2 * k.q, 9, 0, -1).intersect(box(9, 99, 99, 0, -9))), C.yellow, T(-l + 9, 0, z0 + 18.4), { ex: [-16, 0, 14] });
      P('หางเสือ', slab(U2(blob([[-8, 0], [-10, 16], [-5, 21], [2, 17], [8, 2], [8, 0]].map(q => q)), rect(9 - 2 * k.q, 9, 0, 0, -3)), 3, .6), C.red, T(-l + 9, 1.5, z0 + 22.4).rx(90), { ex: [-16, 0, 40] });
      P('คนขับ', U(cyl(3, 8, -1), slab(circ(5), 4, .8, 6.9), sph(5.6, 0, 0, 14.4).trimByPlane([0, 0, -1], -18.6)), C.white, T(-L * .06, 0, z0 + 9.2), { ex: [0, 0, 26], pr: FL });
      P('แกนใบพัด', U(cyl(3, 11.5 + 1), cyl(6, 1.6, 11.5), cyl(3.2, 5 + 2 * c + .6, 13), cyl(2, 8.6 + 2 * c, 13)), C.dark, T(l - 10.4, 0, z0 + 11).ry(90), { ex: [16, 0, 0] });
      const blade = U2(circ(6.6), range(n).map(i => blob([[0, -2], [10, -3.4], [24, -2.8], [26, 1], [20, 2.8], [8, 2.6], [0, 2]]).rotate(i * 360 / n)));
      P('ใบพัด', S(slab(blade, 5, 1.2), cyl(3.2 + c, 99, -9)), C.sky, a => T(l + 2.95, 0, z0 + 11).ry(90).rz(-a), { ex: [30, 0, 0] });
      P('จมูกใบพัด', S(dome(6, 8), cyl(2 + k.q, 3.3, -.1)), C.yellow, T(l + 2.6 + 5 + 2 * c + .7, 0, z0 + 11).ry(90), { ex: [44, 0, 0] });
      const leg = S(U(slab(U2(H2(circ(4.4, 0, r), rect(20, 4, 1, 0, z0 - 2.3)), []), 16, .8)), mv(cyl(2.2 + c, 99, -9), 0, r));
      P('ขาล้อ', U(leg, [-1, 1].map(s => mv(rot(cyl(2, 3.6, 0), -90, 0, 0), 0, z0 - .4, 8 + s * 6))), C.white, T(wx, 8, 0).rx(90), { ex: [0, 0, -18], sup: 'หมุดสองอันบนขาพิมพ์นอนได้' });
      P('เพลาล้อ', cyl(2.2, 32), C.grey, a => T(wx, 16, r).rx(90).rz(-a), { ex: [0, 30, -18] });
      P('ล้อ', S(slab(circ(r), 6, 1.4), cyl(2.2 + k.q, 99, -9)), C.dark, 0, { inst: [a => T(wx, -8.8, r).rx(90).rz(-a), a => T(wx, 8.8, r).rx(-90).rz(a)], exi: [[0, -26, -18], [0, 26, -18]], ex: [0, 0, 0] });
    },
  },
  {
    id: 'helicopter', name: 'เฮลิคอปเตอร์', desc: 'หมุนปุ่มบนยอดให้ใบพัดใหญ่หมุน ใบพัดหางหมุนฟรีด้วยนิ้ว เปลี่ยนจำนวนใบได้', view: [-34, 18], still: 25,
    params: [num('R', 'รัศมีใบพัด', 44, 64, 60), cnt('n', 'ใบพัดหลัก', 2, 5, 4, 'ใบ'), num('w', 'กว้างลำตัว', 34, 48, 38)], motion: spin('หมุนปุ่ม', 3, 720),
    build({ R, n, w }, k, P) {
      const c = k.c, z0 = 12, prof = blob([[34, z0 + 6], [38, z0 + 14], [32, z0 + 26], [18, z0 + 36], [-6, z0 + 39], [-24, z0 + 36], [-30, z0 + 24], [-24, z0 + 6], [-10, z0], [18, z0]], 8);
      const tail = H2(circ(9, -20, z0 + 27), circ(4.4, -84, z0 + 31)), fin = blob([[-80, z0 + 30], [-88, z0 + 50], [-96, z0 + 52], [-94, z0 + 30], [-88, z0 + 24]]);
      const gx = -4, d = 8, top = z0 + 38.6;
      const body = S(U(side(prof, w, 5), side(U2(tail, fin), 8, 1.4)), mv(cyl(d / 2 + c, 99, z0 + 14), gx, 0), side(poly([[14, z0 + 17], [44, z0 + 12], [44, z0 + 44], [14, z0 + 30]]), 99, 0), mv(cyl(2.2 + k.q, 60, -30), 14, 7), mv(cyl(2.2 + k.q, 60, -30), 14, -7), mv(cyl(2.2 + k.q, 60, -30), -14, 7), mv(cyl(2.2 + k.q, 60, -30), -14, -7).trimByPlane([0, 0, -1], -z0 - 8), cylY(3 + k.q, 20, -88, -8.4, z0 + 34));
      P('ลำตัว', U(body), C.lime, 0, { pr: SIDE, sup: 'พิมพ์ตะแคง ช่องกระจกหน้าต้องใช้ซัพพอร์ต' });
      P('กระจกหน้า', S(I(side(prof.offset(-.6, 'Round', 2, 24), w - .4, 1), side(poly([[14 + k.q, z0 + 17], [44, z0 + 12], [44, z0 + 44], [14 + k.q, z0 + 30 - k.q]]).offset(-k.q, 'Miter'), 99, 0)), []), C.clear, 0, { ex: [36, 0, 6], pr: SIDE });
      P('เพลาใบพัด', U(cyl(d / 2, top + 6 - z0 - 15, 0), cyl(7, 2, top + 1.2 - z0 - 15), box(sqSide(d), sqSide(d), 8, 0, top + 6 - z0 - 15.01)), C.dark, a => T(gx, 0, z0 + 15).rz(a), { ex: [0, 0, 30], pr: M() });
      const hz = top + 5.8;
      const bl = U2(circ(9), range(n).map(i => H2(circ(2.4, 6, 0), rect(4, 8, 2, R - 3, 0)).rotate(i * 360 / n)));
      P('ใบพัดหลัก', S(slab(bl, 3.4, .8), sqHole(d, k.q, 99, -9)), C.hot, a => T(gx, 0, hz + .3).rz(a), { ex: [0, 0, 44] });
      P('ปุ่มหมุนใบพัด', S(knurl(8, 8, 9, 1.4), sqHole(d, k.q, 5.8)), C.yellow, a => T(gx, 0, hz + 3.8).rz(a), { ex: [0, 0, 62], pr: FL });
      P('แกนใบพัดหาง', U(cyl(3, 5.4), cyl(4.6, 1, 5.2), cyl(2.2, 4 + 2 * c + .3, 6.1), cyl(1.6, 6.4 + 2 * c, 6.1)), C.dark, T(-88, 0 + .8, z0 + 34).rx(90), { ex: [0, -16, 0] });
      P('ใบพัดหาง', S(slab(U2(circ(4.6), range(3).map(i => H2(circ(1.6, 3, 0), rect(2, 5, 1, 15, 0)).rotate(i * 120))), 3, .6), cyl(2.2 + c, 99, -9)), C.yellow, a => T(-88, -5.65, z0 + 34).rx(90).rz(a * 2), { ex: [0, -30, 0] });
      P('ฝาใบพัดหาง', S(slab(circ(3.6), 3, .8, 0, 0), cyl(1.6 + k.q, 2.4, -.1)), C.hot, T(-88, .8 - 6.1 - 4 - 2 * c - .34, z0 + 34).rx(90), { ex: [0, -40, 0], pr: FL });
      const sk = U2(slot(-28, 0, 26, 0, 2.6), slot(26, 0, 33, 6, 2.6));
      P('ขาสกี', S(U(slab(sk, 5.2, 1), []), [-14, 14].map(x => mv(cylY(2.2 + k.q, 20, x, 10 + .6, 2.6), 0, 0))), C.dark, 0, { inst: [-1, 1].map(s => T(0, s * 7 + 2.6, 2.6).rx(90)), exi: [[0, -14, -16], [0, 14, -16]], ex: [0, 0, 0] });
      P('เสาขา', cyl(2.2, z0 + 3.4), C.grey, 0, { inst: [-14, 14].flatMap(x => [-7, 7].map(y => T(x, y, 3.4))), ex: [0, 0, -8] });
    },
  },
  {
    id: 'excavator', name: 'รถขุด', desc: 'ห้องเครื่องหมุนรอบตัว แขนพับได้สามท่อนด้วยหมุดปริ้นเอง ตักทรายได้จริง', view: [-26, 18], still: 60,
    params: [num('A', 'ยาวบูม', 50, 90, 66), num('B', 'ยาวแขนตัก', 36, 66, 48), num('bw', 'กว้างบุ้งกี๋', 14, 30, 20)], motion: spin('ตัก', 6),
    build({ A, B, bw }, k, P) {
      const c = k.c, sl = a => 55 * (sg(cyc(a), 190, 250) - sg(cyc(a), 300, 355));
      const S1 = a => sg(cyc(a), 0, 90) - sg(cyc(a), 110, 190), bm = a => lerp(38, 20, S1(a)), st = a => lerp(-95, -72, S1(a)), bk = a => lerp(-55, 25, sg(cyc(a), 60, 130) - sg(cyc(a), 240, 290));
      const track = s => mv(side(D2(slot(-26, 9, 26, 9, 9), [-26, -9, 9, 26].map(x => circ(3.4, x, 9)), []), 13, 1.2), 0, s * 21);
      P('ช่วงล่าง', U(track(1), track(-1), slab(rect(34, 34, 4), 8, 1, 6), mv(cyl(12, 4.4, 0), 0, 0, 13.9), cyl(6, 9 + 2 * c + .2, 18.2), cyl(3.8, 12.4 + 2 * c, 18.2)), C.dark, 0, { sup: 'พิมพ์ตั้งตามปกติ ใช้ซัพพอร์ตใต้คานกลาง' });
      const tz = 18.4, tur = a => T(0, 0, tz).rz(sl(a));
      const arm = 9, ey = arm / 2 + c + .25, bx = 16, bzz = 15;
      const plate = U(slab(D2(H2(rect(40, 44, 6, -8, 0), rect(20, 26, 4, 16, 0)), []), 9, 1), [-1, 1].map(s => mv(side(H2(circ(6, bx, bzz), rect(14, 1, 0, bx, 7)), 5, .8), 0, s * (ey + 2.5))), mv(slab(rect(12, 42, 4), 18, 2), -24, 0));
      P('ฐานหมุน', S(plate, cyl(6 + c, 99, -9), cylY(2.4 + k.q, 60, bx, 0, bzz), [-1, 1].map(s => mv(cyl(2.4 + k.q, 9, 4), -7, -17 + s * 4))), C.orange, tur, { ex: [0, 0, 22] });
      P('ฝาแกนหมุน', S(slab(circ(8), 4.6, 1, 0, 0), cyl(3.8 + k.q, 3.4, -.1)), C.yellow, a => tur(a).t(0, 0, 9 + .02 + 2 * c), { ex: [0, 0, 44], pr: FL });
      const cb = poly([[-9, 0], [9, 0], [9, 12], [4, 26], [-9, 26]]).offset(-1.4, 'Round', 2, 16).offset(1.4, 'Round', 2, 16);
      P('ห้องคนขับ', U(S(side(cb, 15, 1.2), side(poly([[-5, 11], [5.6, 11], [1.6, 22], [-5, 22]]).offset(-1, 'Round').offset(1, 'Round', 2, 16), 40, 0)), [-1, 1].map(s => mv(cyl(2.4, 4.4, -4.39), 0, s * 4))), C.sky, a => tur(a).t(-7, -17, 9.05), { ex: [0, -20, 30], sup: 'หมุดใต้ห้องต้องใช้ซัพพอร์ต' });
      const boom = S(slab(U2(H2(circ(5.6), circ(6, A * .5, 9)), H2(circ(6, A * .5, 9), circ(4.8, A, 0))), arm, 1), cyl(2.4 + c, 99, -9), box(20, 20, 99).translate([0, 0, 0]).intersect(box(.01, .01, .01)), mv(box(26, 40, arm - 2 * 2.6 + .0), A + 4.6, 0, 2.6), mv(cyl(2 + k.q, 99, -9), A, 0), mv(cyl(2, 99, -9), A * .5, 9));
      const P1 = a => tur(a).t(bx, 0, bzz).ry(-bm(a)).rx(90).t(0, 0, -arm / 2);
      P('บูม', boom, C.orange, P1, { ex: [16, 0, 40] });
      const stt = arm - 5.2 - 2 * c, stick = S(slab(U2(H2(circ(5, 0, 0), circ(3.6, B, 0)), H2(circ(4.4, 0, 0), circ(3, -10, 5))), stt, .5), cyl(2 + c, 99, -9), mv(cyl(2 + c, 99, -9), B, 0));
      const P2 = a => P1(a).t(A, 0, 2.6 + c).rz(st(a));
      P('แขนตัก', stick, C.yellow, P2, { ex: [36, 0, 40] });
      const bIn = blob([[1, -2], [-4, -4], [-4, -9], [3, -14.6], [14, -12.4], [24, -9], [17, 1], [9, -1]], 6), bOut = blob([[0, 5], [-6, 1], [-7, -9], [2, -17], [15, -15], [19, -10], [12, -2]], 6);
      const bucket = S(U(slab(bOut, bw, .6), []), ext(bIn, bw - 4, 2), mv(cyl(2 + k.q, 99, -9), 0, 0), mv(box(26, 22, stt + 2 * c + .4), 0, 3.4, bw / 2 - stt / 2 - c - .2).subtract(mv(box(60, 60, 99, 0, -9), 0, -34.4)));
      const P3 = a => P2(a).t(B, 0, stt / 2 - bw / 2).rz(bk(a) - st(a) * 0 + 90);
      P('บุ้งกี๋', bucket, C.dark, P3, { ex: [56, 0, 20], sup: 'พิมพ์ตะแคง ผนังบนเป็นสะพาน' });
      P('สลักบูม', cyl(2.4, 2 * ey + 9.6), C.red, a => tur(a).t(bx, ey + 4.8, bzz).rx(90), { ex: [0, 40, 30] });
      P('สลักแขน', cyl(2, arm + 1), C.red, a => P1(a).t(A, 0, -.5), { ex: [16, -36, 40] });
      P('สลักบุ้งกี๋', cyl(2, bw + 1), C.red, a => P3(a).t(0, 0, -.5), { ex: [56, -36, 20] });
    },
  },
  {
    id: 'paddle-boat', name: 'เรือจักรข้าง', desc: 'พันหนังยางกับเพลาท้ายแล้วปล่อย ใบจักรจะหมุนดันเรือไปข้างหน้า', view: [-34, 20], still: 20,
    params: [num('L', 'ยาวเรือ', 100, 170, 128), num('w', 'กว้างเรือ', 40, 64, 48), cnt('n', 'ใบจักร', 4, 8, 6, 'ใบ')], motion: spin('ปล่อยหนังยาง', 2),
    build({ L, w, n }, k, P) {
      const c = k.c, hh = 20, pr0 = 17, gap = 30, l = L / 2, wl = 2.4;
      const hull = H2(circ(4, -l + 4, w / 2 - 4), circ(4, -l + 4, -w / 2 + 4), circ(w * .42, l - w * .62, 0), circ(3, l - 3, 0));
      const nx = -l + 20, notch = box(40 + 2, w - 26, 99, 3).translate([nx - 3, 0, -9]);
      const inner = D2(hull.offset(-wl, 'Round', 2, 32), rect(48, 99, 0, nx - 4, 0));
      const lh = U2(hull);
      const body = S(U(slab(lh, hh, .8, 0, 2.4)), ext(inner, 99, 3), notch, cylY(2.6 + c, 200, nx, 0, hh - 5), mv(box(5 + 0, 200, 9, 0, hh - 5), nx, 0).intersect(box(.01, .01, .01)));
      P('ลำเรือ', body, C.red);
      const bl = U2(circ(6), range(n).map(i => rect(pr0, 2.6, 0, pr0 / 2, 0).rotate(i * 360 / n)));
      const pw = w - 26 - 3;
      P('ใบจักร', S(U(slab(bl, pw, .5), []), box(3.4 + 2 * k.q, 3.4 + 2 * k.q, 99, 0, -9)), C.yellow, a => T(nx, pw / 2, hh - 5).rx(90).rz(-a), { ex: [-30, 0, 20] });
      P('เพลาจักร', box(3.4, 3.4, w + 14), C.dark, a => T(nx, w / 2 + 7, hh - 5).rx(90).rz(-a), { ex: [-30, 40, 20] });
      const cbL = L * .3, cbx = L * .08;
      const dk = S(slab(D2(hull.offset(-wl - c, 'Round', 2, 32), rect(48 + 2, 99, 0, nx - 4, 0)), 2.4, .5), [-1, 1].flatMap(i => [-1, 1].map(j => mv(cyl(2 + k.q, 9, -1), cbx + i * cbL * .32, j * w * .16))));
      P('ดาดฟ้า', dk, C.tan, T(0, 0, hh - 4.4), { ex: [0, 0, 24] });
      const cabin = S(U(slab(rect(cbL, w * .52, 3), 20, 1), [-1, 1].flatMap(i => [-1, 1].map(j => mv(cyl(2, 2.4, -2.39), i * cbL * .32, j * w * .16)))), side(U2([-1, 0, 1].map(i => circ(3.6, i * cbL * .29, 11))), 99, 0), mv(cyl(5 + k.q, 9, 15), 0, 0));
      P('ห้องโดยสาร', cabin, C.white, T(cbx, 0, hh - 1.9), { ex: [0, 0, 44], sup: 'พิมพ์คว่ำเอาหลังคาลง', pr: FL });
      P('ปล่อง', U(cyl(5, 22), slab(circ(6.4), 5, 1, 20), []), C.sky, T(cbx, 0, hh - 1.9 + 15.1), { ex: [0, 0, 70], pr: FL });
      P('เสาเกี่ยวหนังยาง', U(cyl(2.4, 8), cyl(3.6, 2, 7.9)), C.yellow, T(l - 14, 0, hh - 6 + 4.1), { ex: [0, 0, 40], pr: FL, tag: 'glue' });
    },
  },
];
