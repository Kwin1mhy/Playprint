// ชิ้นส่วนที่ใช้ซ้ำในหลายโมเดล
import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, star, knurl, sqHole, sqSide, H2, U2, D2, sph, dome, range, rot, mv, cylY, cylX, hexCS, ell, blob, sin, cos, lerp, sector, ring, I2 } from './kernel.js';
import { C } from './palette.js';
export const BOSS = 1.2;
// เสาแกนหมุนยืนบนฐานหนา t: บ่ารองเฟือง + แกน r สูงเท่าความหนาเฟือง h + ปลายรับฝาครอบ
export const post = (x, y, t, h, k, r = 4, boss = BOSS) => mv(U(cyl(r + 2.2, boss + .01, t - .01), cyl(r, boss + h + 2 * k.c + .01, t - .01), cyl(r * .62, boss + h + 2 * k.c + 3.2, t - .01)), x, y);
export const capZ = (t, h, k, boss = BOSS) => t + boss + h + 2 * k.c + .02;
export const cap = (k, r = 4, sides = 6) => S(slab(sides ? star(sides, r + 3.4, r + 2.2) : circ(r + 3), 4.6, 1.2, 0, 0), cyl(r * .62 + k.q, 3.4, -.1));
export const bore = (k, r = 4) => cyl(r + k.c, 400, -200);
// มือจับบนหน้าเฟือง
export const grip = (x, y, z, h = 13, r = 3.4) => mv(U(cyl(r, h), mv(sph(r * 1.35, 0, 0, 0), 0, 0, h), cyl(r + 1.4, 2, -.01, r)), x, y, z);
// แขนหมุน: ดุมสี่เหลี่ยมสวมปลายเพลา ยาว L มือจับยาว gh
export const crank = (k, d, L, gh = 14, t = 5) => S(U(slab(H2(circ(d * .5 + 3), circ(4.6, L)), t, 1, 0, .5), grip(L, 0, t - .2, gh)), sqHole(d, k.q, t + 4, -1));
// เพลากลม d ปลายสี่เหลี่ยมยาว e
export const shaft = (d, L, e, e2 = 0) => U(cyl(d / 2, L - e - e2, e2), box(sqSide(d), sqSide(d), e + .01, 0, L - e - .01), e2 && box(sqSide(d), sqSide(d), e2 + .01, 0, 0));
// ขาตั้งของแผงแนวตั้ง: แผงมีลิ้น (tab) กว้าง tw ปลายล่างสุดที่ y=bot หนา t เสียบลงร่องลึก 6.5
export const stand = (k, w, depth, tw, t, off = 0, h = 9) => S(slab(rect(w, depth, 7), h, 1.4, 0, .6), box(tw + 2 * k.q, t + 2 * k.q, 40, 0, 2.5).translate([0, off, 0]));
// off บวก = แผงอยู่ด้านหลัง ฐานยื่นมาข้างหน้า
export const standAt = (x, bot, t, off = 0) => T(x, bot - 2.52, t / 2).rx(-90).t(0, -off, 0);
export const UP = bot => M().t(0, 0, 2.52 - bot).rx(90); // ท่าราก: แผง (x,y,z) -> ตั้งขึ้น
// ตาตุ๊กตา: ขาวมีหมุด + จุดดำเสียบกลาง
export const eyes = (P, k, list, r, { ex = [0, -14, 0], name = 'ตา', L = 4, col = C.black } = {}) => P(name, U(cyl(Math.max(1.46, r * .5), L + .02), dome(r, r * .62, L)), col, 0, { inst: list, ex });
// รูเสียบตา + บ่าแบน (mat เดียวกับท่าตาตอนประกอบ)
export const eyeHole = (k, r, mat, L = 4) => U(cyl(Math.max(1.46, r * .5) + k.q, L + 9, -.5), cyl(r + .25, 12, L - .02)).transform(mat.a);
// ท่าตา: จุด p หันไปทาง -y โดยเอียง yaw/pitch ; z ท้องถิ่น = ออกจากผิว ระยะฝัง L
export const eyeAt = (p, yaw = 0, pitch = 0, L = 4) => T(...p).rz(yaw).rx(90 - pitch).t(0, 0, -L);
// ข้อต่อปริ้นในที่ (ไม่หลุดแนวตั้ง) ปมทรงกรวยคู่ รัศมี r สูง h
export const knob = (r, h, g = 0) => U(cyl(r * .72 + g, h / 2 + .01, 0, r + g), cyl(r + g, h / 2, h / 2, r * .72 + g));
export const wheel = (r, w, k, br, { rim = .68, spokes = 5, tread = 0 } = {}) => {
  const o = tread ? poly(range(tread * 4).map(i => { const q = (i % 4 < 2) ? r : r - 1.2; return [q * cos(i * 90 / tread), q * sin(i * 90 / tread)]; })) : circ(r);
  return S(slab(o, w, 1, 0, .8), ext(D2(circ(r * rim), circ(r * .3), range(spokes).map(i => rect(r, r * .2, 0, r / 2, 0).rotate(i * 360 / spokes))), w, w * .45), cyl(br, 400, -200));
};
// หมุดข้อต่อ: แกน r สูง h (ความหนาก้าน + ระยะเผื่อ) ต่อด้วยปลายรับฝา
export const stub = (x, y, z, r, h) => mv(U(cyl(r, h + .01), cyl(r * .62, h + 3.2)), x, y, z);
export const link = (L, t, k, r = 3, w = r + 3.2) => S(slab(slot2(L, w), t, .7, 0, .5), cyl(r + k.c, 99, -50), mv(cyl(r + k.c, 99, -50), L));
const slot2 = (L, w) => H2(circ(w), circ(w, L, 0));
// ชุดเพลาทะลุแผง: แผงอยู่ z 0..t ตัวหมุนด้านหน้าเริ่มที่ t+G หนา ft มือหมุนอยู่ด้านหลัง
export const G0 = .6;
export function drive(P, k, { x = 0, y = 0, t, ft, a, d = 9, L = 18, colS = C.dark, colC = C.hot, ex = 1, name = '', gh = 13 }) {
  const e2 = 6;
  P('เพลา' + name, shaft(d, e2 + t + 2 * G0 - .1 + ft, ft, e2), colS, th => T(x, y, -G0 - e2 + .05).rz(a(th)), { ex: [0, 0, -30 * ex] });
  P('มือหมุน' + name, crank(k, d, L, gh), colC, th => T(x, y, -G0 - .05).ry(180).rz(-a(th)), { ex: [0, 0, -56 * ex] });
}
export const hub = (k, d, h) => sqHole(d, k.q, h + 4, -2);
export const lid = (k, r) => S(slab(circ(r + 2), 4.4, 1.2, 0, 0), cyl(r * .62 + k.q, 3.4, -.1)); // ฝากลมเล็กกดปิดหมุด
export const FL = M().rx(180);

// หลังคากรวยสองสี: คืน [ชิ้นหลัก, ลายสลับ] ฐานอยู่ z=0 ประกบกันได้พอดี
export function stripedCone(k, R, h, n, { rim = 4, rc = R * .28, tip = 3 } = {}) {
  const cone = U(slab(poly(range(n * 2 * 6).map(i => { const q = R - 1.4 + 1.4 * Math.abs(cos(i * 15 + 0)); return [q * cos(i * 30 / n), q * sin(i * 30 / n)]; })), rim, .5, 0, .5), cyl(R - 1.6, h - rim, rim - .01, tip));
  const wed = g => U2(range(n).map(i => sector(R * 2, i * 360 / n, (i + .5) * 360 / n))).offset(g, 'Miter', 3), h1 = h * .42;
  const odd = U(ext(D2(wed(-k.q), circ(rc)), h + 9, -1), cyl(rc + .02, h, h1 + k.q)), evenCut = U(ext(D2(wed(0), circ(rc - k.q)), h + 9, -1), cyl(rc + k.q, h, h1));
  return [S(cone, evenCut), I(cone, odd)];
}
// ม้า: โครงข้างแบน หันไปทาง +x กว้างราว 30 สูงราว 26 (หน่วย s)
export const horseCS = s => U2(blob([[-13, 2], [-15, 7], [-11, 11], [-2, 9.5], [5, 11], [10, 19], [13, 22], [13.6, 25], [15.4, 21.6], [21, 16.6], [19.6, 13.6], [14.6, 14.6], [12.6, 8], [10, 3], [2, 1.4], [-6, 1.6]], 6), H2(circ(1.9, 9, 4), circ(1.5, 15, -2)), H2(circ(1.5, 15, -2), circ(1.4, 12, -7)), H2(circ(2, 6.4, 3), circ(1.5, 6, -8)), H2(circ(2.4, -11, 5), circ(1.6, -16, -1)), H2(circ(1.6, -16, -1), circ(1.4, -14, -7)), H2(circ(2.2, -8, 4), circ(1.5, -7.6, -8)), H2(circ(1.6, -14, 9), circ(1.3, -20, 7)), H2(circ(1.3, -20, 7), circ(1, -21.4, 0))).scale(s);
// หัวคนตัวเล็กแบบหมุด
export const peg = (r, h) => U(slab(circ(r), h * .55, .6), cyl(r, h * .12, h * .55 - .01, r * .55), sph(r * .92, 0, 0, h * .55 + r * .78)).trimByPlane([0, 0, -1], -(h * .55 + r * 1.48));

// หมุดหัวแบน: หัว R หนา 2 แล้วแกน r ยาว L (แกนชี้ +z หัวอยู่ใต้ z=0)
export const hpin = (r, L, R = r + 2.4) => U(slab(circ(R), 2.4, .6, -2.4, 0).rotate([180, 0, 0]).translate([0, 0, -2.4]), cyl(r, L + .01, -.01));
// ตัวต่อปล้องปริ้นในที่: outline = เส้นขอบ 2 มิติทั้งตัว (หัวอยู่ฝั่ง +x) J = ตำแหน่งข้อต่อ x เรียงจากหัวไปหาง
export function chain(P, k, { outline, J, h, col, add = [], cut = [], pose, name = i => 'ปล้อง ' + (i + 1), gap = .42, f = 1.6, s = .24 }) {
  const g = Math.max(gap, k.c * 1.4), rk = 4.3, Rs = rk + g + 2.6, W = 99, O = [0, ...J];
  O.forEach((o, i) => {
    const p = i < J.length ? o - O[i + 1] : 0;
    let cs = outline.translate(-o, 0);
    if (i) cs = I2(cs, poly([[-W * 4, -W], [-s * W - .3, -W], [-.3, 0], [-s * W - .3, W], [-W * 4, W]]));
    if (p) cs = U2(I2(cs, poly([[W * 4, W], [-p + s * W + .3, W], [-p + .3, 0], [-p + s * W + .3, -W], [W * 4, -W]])), circ(Rs, -p, 0));
    if (i) cs = D2(cs, circ(Rs + g + .3));
    let m = slab(cs, h, f, 0, .4);
    if (add[i]) m = U(m, add[i].translate([-o, 0, 0]));
    if (i) m = U(m, knob(rk, h), box(Rs + g + 3, 4.4, h).translate([-(Rs + g + 3) / 2, 0, 0]));
    if (p) m = S(m, knob(rk, h + .02, g).translate([-p, 0, -.01]), box(40, 60, 99, 0, -9).translate([-p - 2.6 - 20, 0, 0]));
    if (cut[i]) m = S(m, cut[i].map(q => q.translate([-o, 0, 0])));
    if (i) { const q = m.decompose(); if (q.length > 1) m = q.reduce((a, b) => b.volume() > a.volume() ? b : a); }
    P(name(i), m, col, a => pose(a, i), { pip: 1, ex: [0, 0, 0], exi: [[-i * 9, 0, 0]] });
  });
}
