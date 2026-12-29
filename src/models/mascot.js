// จิ้งจอกกับแมว นั่ง หันหัว โบกมือ แกว่งหาง
import { M, T, S, U, H, I, box, cyl, slab, ext, rect, circ, mv, rot, cylX, cylY, sph, gearCS, range, D2, U2, H2, I2, slot, sin, cos, sector, ell, dome, blob, poly, knurl } from '../core/kernel.js';
import { C, num, spin } from '../core/palette.js';
import { eyes, eyeAt, eyeHole, hpin, FL } from '../core/kit.js';
const sym = p => [...p, ...p.slice(1, -1).map(([x, y]) => [-x, y]).reverse()];
const BACK = M().rx(-90); // ชิ้นหลังแบน หันหน้าโค้งขึ้น
function build(kind, { hs, s, tl }, k, P) {
  const fox = kind === 'fox', c = k.c, pin = 3, bh = s * 1.15, z0 = bh * .84, fx = s * .74, yb = s * .6, zt = bh * .8, zA = s * .34, q = v => v.map(([x, y]) => [x * hs, y * hs]);
  const main = fox ? C.orange : C.yellow, limbC = fox ? C.brown : C.white, light = fox ? C.white : C.white;
  const front = y => box(300, 100, 300, 0, -150).translate([0, -y - 50, 0]), xz = (cs, x = 0, z = 0) => mv(rot(ext(cs, 99), 90, 0, 0), x, 0, z); // แท่งตามแกน -y
  // ลำตัว
  const tum = g => xz(circ(1).scale([s * .5 + g, s * .6 + g]), 0, -s * .02), ztail = -s * .3, th = s * .46;
  const feet = [-1, 1].map(j => ell(s * .3, s * .42, s * .34, j * s * .42, -s * .66, -z0 + s * .1));
  P('ลำตัว', S(I(U(ell(s, s * .92, bh), feet), box(2 * fx, 300, zt + z0, 0, -z0), box(300, 200, 300, 0, -150).translate([0, yb - 100, 0])), [-1, 1].map(j => mv(cylX(pin + k.q, 16), j * fx, 0, zA)), cyl(4 + c, 11, zt - 10), I(tum(.15), front(s * .6 - .1)), mv(cylY(pin + k.q, 16), 0, yb, ztail)), main, T(0, 0, z0));
  P('พุง', I(ell(s * 1.03, s * .955, bh * 1.03), tum(0), front(s * .6)), light, T(0, 0, z0), { ex: [0, -30, 0], pr: BACK, tag: 'glue' });
  // ปลอกคอ
  const zc = z0 + zt + .1, ch = 6, rc = s * .74, py = -rc - .12;
  P(fox ? 'ผ้าพันคอ' : 'ปลอกคอ', S(knurl(rc, ch, fox ? 14 : 28, fox ? 1.1 : .5), cyl(4 + c, 99, -9), mv(cylY(1.7 + k.q, 9), 0, -rc + 1, ch / 2)), fox ? C.teal : C.hot, T(0, 0, zc), { ex: [0, 0, 14] });
  const pd = T(0, py, zc + ch / 2 - .0).rx(90);
  if (fox) P('จี้เฟือง', S(U(ext(gearCS(9, .82), 2.4), cyl(1.7, 3.6, -3.59)), cyl(1.1, 9, 1)), C.yellow, pd, { ex: [0, -24, 14], pr: FL });
  else P('กระดิ่ง', S(U(cyl(1.7, 3.7, -3.6), sph(4.2, 0, 0, 2.9).trimByPlane([0, 0, 1], 0)), mv(box(1, 12, 9, 0, 4.6), 0, 0)), C.sky, pd, { ex: [0, -24, 14], sup: 'พิมพ์เอาเดือยลงพร้อม brim' });
  // หัว
  const zh = zc + ch + .3, hc = hs * .74, hp = a => T(0, 0, zh).rz(12 * sin(a)), head = (g = 0) => ell(hs * 1.06 + g, hs * .9 + g, hs * .84 + g, 0, 0, hc), P3 = (x, y, z) => [x * hs, y * hs, hc + z * hs];
  const ear = j => fox ? H(ell(hs * .34, hs * .17, hs * .2, ...P3(j * .6, .06, .5)), sph(hs * .075, ...P3(j * .84, .06, 1.42))) : H(ell(hs * .36, hs * .17, hs * .2, ...P3(j * .58, .06, .48)), sph(hs * .09, ...P3(j * .78, .06, 1.12)));
  const et = fox ? [[.52, .84], [.82, .74], [.83, 1.2]] : [[.48, .8], [.8, .7], [.77, .98]], inner = (j, g) => xz(poly(et.map(([x, z]) => [x * hs, z * hs])).offset(-.02 * hs, 'Miter').offset(.03 * hs + g, 'Round', 2, 24).scale([j, 1]), 0, hc);
  const mask2 = fox ? blob(q(sym([[0, .0], [.2, .07], [.5, .13], [.78, -.02], [.72, -.32], [.42, -.58], [0, -.66]])), 8) : blob(q(sym([[0, .02], [.16, .0], [.33, -.14], [.3, -.34], [.14, -.43], [0, -.42]])), 8);
  const cut = fox ? hs * .45 : hs * .66, mz = g => xz(g ? mask2.offset(g, 'Round', 2, 24) : mask2, 0, hc), sn = fox ? ell(hs * .24, hs * .34, hs * .17, ...P3(0, -.82, -.17)) : ell(hs * .27, hs * .13, hs * .17, ...P3(0, -.84, -.2));
  const ey = [-1, 1].map(j => eyeAt(P3(j * .42, -.752, .27), j * 25, 17, 4)), ck = [-1, 1].map(j => eyeAt(P3(j * .7, -.655, -.09), j * 42, -6, 4)), nM = fox ? eyeAt(P3(0, -1.115, -.09), 0, 22, 4) : eyeAt(P3(0, -.955, -.12), 0, 18, 4), er = hs * .115, cr = hs * .1, nr = Math.max(1.9, hs * (fox ? .095 : .08));
  const holes = [ey.map(m => eyeHole(k, er, m)), ck.map(m => eyeHole(k, cr, m))];
  const stripes = fox ? [] : [-1, 0, 1].map(i => mv(rot(ext(slot(0, 0, 0, hs * (i ? .16 : .24), hs * .045), 99), 90, 0, 0), i * hs * .19, 0, hc + hs * .5));
  const hd = U(head(), ear(-1), ear(1)).trimByPlane([0, 0, 1], 0);
  P('หัว', S(hd, cyl(4 + k.q, 9, -1), I(mz(.15), front(cut - .1)), [-1, 1].map(j => I(inner(j, .13), front(hs * .02 - .1), box(300, 300, 300, hc + hs * .6))), holes, stripes.length && S(U(stripes), head(-1.2)), eyeHole(k, nr, nM)), main, hp, { ex: [0, 0, 34], sup: 'ฐานคอแบนวางลง เปิดซัพพอร์ตแบบต้นไม้ใต้แก้ม' });
  let mk = U(I(head(.5), mz(0), front(cut)), S(I(sn, front(cut)), []));
  if (fox) mk = S(mk, xz(D2(sector(hs * .16, 225, 315), circ(hs * .16 - 1)), 0, hc - hs * .2));
  else mk = S(mk, [-1, 1].map(j => S(xz(D2(sector(hs * .1, 190, 350), circ(hs * .1 - 1)), j * hs * .085, hc - hs * .22), cylY(99, hs * .88 * 2))));
  P(fox ? 'หน้าขาว' : 'ปาก', S(mk, holes, eyeHole(k, nr, nM)), light, hp, { ex: [0, -26, 34], pr: BACK, tag: 'glue' });
  [-1, 1].forEach(j => P(j < 0 ? 'ในหูซ้าย' : 'ในหูขวา', I(ear(j).translate([0, -.5, 0]), inner(j, 0), front(hs * .02)), C.pink, hp, { ex: [0, -18, 40], pr: BACK, tag: 'glue' }));
  eyes(P, k, ey.map(m => a => hp(a).mul(m)), er, { ex: [0, -40, 34] });
  eyes(P, k, [a => hp(a).mul(nM)], nr, { ex: [0, -46, 34], name: 'จมูก', col: fox ? C.black : C.hot });
  P('แก้ม', U(cyl(1.46, 4.02), cyl(Math.max(1.46, cr * .5), 4), dome(cr, cr * .34, 4)), C.pink, 0, { inst: ck.map(m => a => hp(a).mul(m)), ex: [0, -40, 34], sup: 'ชิ้นเล็ก ใส่ brim' });
  P('แกนคอ', cyl(4, 9.6 + ch + 7.4), C.dark, a => T(0, 0, zc - 9.6).rz(12 * sin(a)), { ex: [0, 0, 22] });
  // แขน
  const aw = s * .27, La = s * .82, seat = r => r * 1.8 - 3.4, sideM = j => j > 0 ? T(fx + .3, 0, z0 + zA).rz(90).rx(90) : T(-fx - .3, 0, z0 + zA).rz(-90).rx(90);
  P('แขน', S(I(H(ell(aw, aw, aw, 0, 0, aw * .8), ell(aw * .94, aw * .94, aw * .94, 0, -La, aw * .8)), box(200, 200, 60)), cyl(pin + c, 99, -9), cyl(pin + 2.8, 40, seat(aw))), limbC, 0, { inst: [a => sideM(-1).rz(26 + 6 * sin(a)), a => sideM(1).rz(-102 - 15 * sin(a * 2))], exi: [[-24, 0, 0], [24, 0, 0]], ex: [0, 0, 0] });
  P('หมุดแขน', hpin(pin, seat(aw) + 6), limbC, 0, { inst: [-1, 1].map(j => sideM(j).t(0, 0, seat(aw) + .05).rx(180)), exi: [[-46, 0, 0], [46, 0, 0]], ex: [0, 0, 0] });
  // หาง
  const t0 = tl / 100, pts = (fox ? [[0, 0, 6.6], [1.15, .12, 8.6], [1.95, .5, 11.4], [2.36, 1.3, 9], [2.3, 2.1, 2.2]] : [[0, 0, 6.6], [1.1, -.12, 4.6], [1.9, .22, 4.8], [2.2, .95, 4.8], [2.2, 1.55, 4.8], [2.5, 2.05, 4.6]]).map(([x, y, r]) => [x * s * t0, y * s * t0, r * (r > 7 ? s / 19 : 1)]);
  const at = u => { const i = Math.min(pts.length - 2, Math.floor(u)), t = u - i, g = d => pts[Math.max(0, Math.min(pts.length - 1, i + d))], [a, b, e, f] = [-1, 0, 1, 2].map(g); return [0, 1, 2].map(j => .5 * (2 * b[j] + (e[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * e[j] - f[j]) * t * t + (3 * b[j] - a[j] - 3 * e[j] + f[j]) * t ** 3)); }; // เส้นโค้งผ่านจุด
  const N = 28, sm = range(N + 1).map(i => at(i * (pts.length - 1) / N)), tail = U2(range(N).map(i => H2(...[sm[i], sm[i + 1]].map(([x, y, r]) => circ(Math.max(2, r), x, y))))).simplify(.05), yc = (fox ? 1.32 : 1.32) * s * t0, xm = (fox ? 2.36 : 2.2) * s * t0;
  const key = g => U2(H2(rect(3.4 + g * 2, 1.2, 0, xm, yc + .2), rect(5.6 + g * 2, .4, 0, xm, yc - 4 - g))), up = rect(400, 400, 0, 0, yc + 200);
  const tm = a => T(0, yb + .3, z0 + ztail).rx(90).ry(180).rz(9 * sin(a * 2));
  P('หาง', S(slab(D2(tail, up, key(k.q + .02)), th, 1.8), cyl(pin + c, 99, -9), cyl(pin + 2.8, 99, th - 2.8)), main, tm, { ex: [0, 26, 0] });
  P('ปลายหาง', slab(U2(I2(tail, up), key(0)), th, 1.2), fox ? light : limbC, tm, { ex: [-16, 26, 12] });
  P('หมุดหาง', hpin(pin, th - 2.8 + 6), main, a => tm(a).t(0, 0, th - 2.75).rx(180), { ex: [0, 54, 0] });
}
const params = [num('hs', 'ขนาดหัว', 21, 27, 24), num('s', 'ขนาดตัว', 18, 24, 19), num('tl', 'ความยาวหาง', 95, 120, 100, 5, '%')], motion = spin('ทักทาย', 3.2);
export default [
  { id: 'fox', name: 'จิ้งจอกโบกมือ', desc: 'จิ้งจอกห้อยจี้เฟือง หันหัว โบกมือ และแกว่งหางฟูได้', view: [-20, 10], still: 40, params, motion, build: (v, k, P) => build('fox', v, k, P) },
  { id: 'cat', name: 'แมวโบกมือ', desc: 'แมวใส่กระดิ่ง หันหัว โบกมือ และแกว่งหางได้', view: [-20, 10], still: 40, params, motion, build: (v, k, P) => build('cat', v, k, P) },
];
