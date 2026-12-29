import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, ring, mv, rot, cylX, cylY, sph, gear, gearCS, mesh, pr, range, star, D2, U2, H2, I2, slot, sin, cos, PI, D2R, lerp, blob, knurl, dome, rev, sector, at, rackCS, ell, sqHole, sqSide, screw, text } from '../core/kernel.js';
import { C, num, cnt, spin, swing, txt } from '../core/palette.js';
import { stand, standAt, UP, drive, hub, stub, link, lid, FL, G0, bore, post, cap, capZ, BOSS, grip, crank, shaft, stripedCone, peg } from '../core/kit.js';

/* หัวคีบ: นิ้ว n ใบหมุนรอบสลักบนดุม แกนกลางมีหลอดด้ายดันหางนิ้ว
   พิกัดท้องถิ่น z ขึ้น ดุมอยู่ z 0..13 จุดหมุนที่ (rh, zp) ; w บวก = กาง (แกนกลางเลื่อนลง) */
const RH = 14, ZP = 4.5, TL = 8.2, TR = 1.9, FT = 5, SR = 1.6, HZ = 13;
export function clawHead(k, { n = 3, L = 34, rod = 4, tubeR = 8 } = {}) {
  const c = k.c;
  const hubS = S(U(slab(circ(RH + 5), HZ, .8), mv(cyl(tubeR + 3, 8), 0, 0, HZ - .01)), cyl(rod + c, 99, -40), cyl(6.3 + c + .5, 10.4 + 40, -40), mv(cyl(tubeR + k.q, 20), 0, 0, HZ + .5),
    ring(n, U(box(30, FT + 2 * c, 49.4, 0, -40).translate([RH + 2, 0, 0]), cylY(SR + k.q, 15, RH, 0, ZP))));
  const finger = S(slab(U2(H2(circ(4.2), circ(TR, -3.6, 0)), slot(-3, 0, -TL, 0, TR), H2(circ(4.2), circ(3.4, 9, -L * .38)), H2(circ(3.4, 9, -L * .38), circ(2.8, 5.4, -L * .75)), H2(circ(2.8, 5.4, -L * .75), circ(1.5, -RH + 5, -L))), FT, .6), cyl(SR + c, 99, -9));
  const spool = rev([[0, 0], [6.3, 0], [6.3, 2], [3.6, 2], [3.6, 7.4], [6.3, 7.4], [6.3, 9.4], [rod, 9.4], [0, 9.4]]); // จุดกึ่งกลางร่องที่ z=4.7
  return { hub: hubS, finger, spool, zRod: w => ZP - TL * sin(w) - 4.7, fpose: (i, w) => M().rz(i * 360 / n).t(RH, 0, ZP).rx(90).rz(w).t(0, 0, -FT / 2), ppose: i => M().rz(i * 360 / n).t(RH, 7, ZP).rx(90) };
}
const HEAD = (P, k, h, n, pose, w, col, ex) => {
  P('นิ้วคีบ', h.finger, col[0], 0, { inst: range(n).map(i => a => pose(a).mul(h.fpose(i, w(a)))), exr: 1, ex: ex.f });
  P('สลักนิ้ว', cyl(SR, 14), C.dark, 0, { inst: range(n).map(i => a => pose(a).mul(h.ppose(i))), ex: ex.p });
  P('ดุมหัวคีบ', h.hub, col[1], pose, { ex: ex.h, sup: 'พิมพ์คว่ำหรือหงายได้ รูสลักแนวนอนเล็กไม่ต้องใช้ซัพพอร์ต' });
};
const RAIN = [C.hot, C.yellow, C.sky, C.lime, C.orange, C.purple];

export default [
  {
    id: 'claw-machine', name: 'ตู้คีบตุ๊กตา', desc: 'จับด้ามบนหลังคาแล้วเลื่อน หย่อน และกดปุ่มให้กรงเล็บกาง ปล่อยปุ่มแล้วดึงขึ้นเพื่อคีบ เล่นได้จริง', view: [-26, 14], still: 118,
    params: [num('w', 'กว้างตู้', 110, 140, 116), num('hp', 'สูงเสา', 90, 130, 104), cnt('n', 'จำนวนนิ้ว', 3, 4, 3, 'นิ้ว'), txt('t', 'ชื่อตู้', 'CLAW')], motion: spin('เล่นหนึ่งรอบ', 9),
    info: v => `สูงรวมด้ามราว ${v.hp + 118} มม.`,
    build({ w, hp, n, t }, k, P) {
      const c = k.c, d = 92, bh = 34, fl = 3, L = 32, tubeR = 8, rod = 4, h = clawHead(k, { n, L, rod, tubeR }), px = w / 2 - 7, py = d / 2 - 7, ch = 54, ph = 9;
      const zr = bh + hp - ph; // ใต้หลังคา
      const base = S(U(slab(rect(w, d, 9), bh, 1, 0, 1)), box(w - 28, d - 9, bh, 4, 9 + fl).translate([0, 0, 0]), [-1, 1].map(i => [-1, 1].map(j => mv(cyl(4 + k.q, 20, bh - ph), i * px, j * py))), box(w - 9, d - 28, bh, 4, 9 + fl), mv(box(26, 40, 17, 2), -w / 2 + 14 + 9, -d / 2 + 10, fl), box(1, 1, 1, 0, -50));
      const wall = mv(box(2, ch, bh - 14, 0), -w / 2 + 14 + 26, -d / 2 + 4.5 + ch / 2, 11), wall2 = mv(box(26 + 9, 2, bh - 14, 0), -w / 2 + 4.5 + 17.5, -d / 2 + 4.5 + ch, 11);
      const chute = mv(box(31, ch - 5, 20, 0), -w / 2 + 5 + 17.5 - 2, -d / 2 + 5 + ch / 2 - 2.5, 3);
      const sign = text(t, w * .4, 12);
      P('ฐานตู้', U(S(U(base, wall, wall2), chute), sign && at(ext(sign, 1.2), M().t(w * .16, -d / 2 + .1, 19).rx(90)), mv(rot(knurl(7, 5, 10, 1.2), 90, 0, 0), w / 2 - 14, -d / 2 + .1, 19).subtract(box(999, 999, 999).translate([0, 0, 200]))), C.hot, 0, { sup: 'ช่องรับของด้านหน้าเป็นสะพานกว้าง 26 มม.' });
      P('เสา', cyl(4, hp), C.white, 0, { inst: [-1, 1].flatMap(i => [-1, 1].map(j => T(i * px, j * py, bh - ph))), ex: [0, 0, 40] });
      const sl = w / 2 - 22, nk = tubeR + 3;
      const zt = zr + 12;
      P('หลังคา', S(U(slab(rect(w, d, 9), 12, 2, 0, .6)), [-1, 1].map(i => [-1, 1].map(j => mv(cyl(4 + k.q, ph + .1, -.1), i * px, j * py))), ext(slot(-sl, 0, sl, 0, nk + c), 40, -9), ext(slot(-sl, 0, sl, 0, nk + 4 + c), 5.2, -.1)), C.sky, T(0, 0, zr), { ex: [0, 0, 80] });
      const X1 = Math.min(w / 2 - 41.5, 16);
      const seg = (s, a, b) => { const u = Math.max(0, Math.min(1, (s - a) / (b - a))); return u * u * (3 - 2 * u); };
      const zFloor = 9 + fl, down = zFloor + L - ZP + 3.4, up = zr - HZ - 8 - 5.4, home = -sl + 1;
      const S0 = a => ((a % 360) + 360) % 360;
      const X = a => { const s = S0(a); return lerp(home, X1, seg(s, 0, 60) - seg(s, 215, 275)); };
      const Zc = a => { const s = S0(a); return lerp(up, down, seg(s, 65, 115) - seg(s, 145, 205)); };
      const Wc = a => { const s = S0(a); return lerp(9, 33, seg(s, 60, 80) - seg(s, 118, 140) + seg(s, 285, 305) - seg(s, 335, 358)); };
      const pose = a => T(X(a), 0, Zc(a)).rz(n === 4 ? 45 : 0);
      P('ปลอกเลื่อน', S(U(cyl(nk + 4, 4.6), cyl(nk, 12 + .8, 0)), cyl(tubeR + c, 99, -9)), C.yellow, a => T(X(a), 0, zr + .2), { ex: [0, 0, 66] });
      P('ฝาปลอกเลื่อน', S(slab(circ(nk + 6), 6, 1.4, 0, 0), cyl(tubeR + c, 99, -9), cyl(nk + k.q, .9 + 1.8, -.1)), C.yellow, a => T(X(a), 0, zt + .4), { ex: [0, 0, 100] });
      HEAD(P, k, h, n, pose, Wc, [C.white, C.orange], { f: [0, 0, 0], p: [0, 0, 14], h: [0, 0, 26] });
      const TLn = zt - down + 24;
      P('ท่อด้าม', S(U(cyl(tubeR, TLn), slab(circ(tubeR + 7), 4, 1.2, TLn - 4), cyl(tubeR, 8.2, TLn - 12, tubeR + 6.8)), cyl(rod + c, 999, -9)), C.purple, a => pose(a).t(0, 0, HZ + .52), { ex: [0, 0, 128], pr: FL });
      const RL = TLn + HZ + 12;
      P('แกนกด', U(h.spool, cyl(rod, RL - 5, 4), box(sqSide(8), sqSide(8), 5.1, 0, RL - 1.1)), C.dark, a => pose(a).t(0, 0, h.zRod(Wc(a))), { ex: [0, 0, -6], sup: 'แท่งสูง ใช้ brim 5 มม.' });
      P('ปุ่มกด', S(slab(circ(8), 6, 1.6, 0, 0), sqHole(8, k.q, 6.4)), C.red, a => pose(a).t(0, 0, h.zRod(Wc(a)) + RL - .9), { ex: [0, 0, 150], pr: FL });
      // ของรางวัล
      const ball = (r) => sph(r).trimByPlane([0, 0, 1], -r * .86);
      const prize = U(ball(8), mv(ball(5.6), 0, 0, 0).translate([0, 0, 9.6]), [-1, 1].map(s => sph(2.4, s * 4, 0, 14.4)), sph(1.8, 0, -5.2, 9));
      const PR = n === 4 ? [[X1, 0, 0], [X1, 33, 40], [X1, -32, 200], [X1 + 27, 0, 90]] : [[X1, 0, 0], [X1 - 27, 31, 40], [X1 + 23, 21, -30], [X1 + 22, -20, 20], [X1 - 2, 31, 160]];
      PR.filter(q => Math.abs(q[0]) < w / 2 - 14).forEach((q, i) => P('ตุ๊กตารางวัล ' + (i + 1), prize, RAIN[(i + 1) % 6], a => { const s = S0(a); if (i || s < 130) return T(q[0], q[1], zFloor + 6.9).rz(q[2]); if (s < 296) return T(X(a), 0, Zc(a) - down + zFloor + 6.9).rz(q[2]); const u = Math.min(1, (s - 296) / 22); return T(home - 0, 0, lerp(up - down + zFloor + 6.9, zFloor + 6.9, u * u)); }, { ex: [0, -40, 0] }));
    },
  },
  {
    id: 'hand-claw', name: 'มือคีบแบบกด', desc: 'กดปุ่มท้ายด้ามแล้วนิ้วกางออก ปล่อยแล้วหุบ ใช้หยิบของเล็ก ๆ ได้', view: [-30, 14], still: .5,
    params: [cnt('n', 'จำนวนนิ้ว', 3, 5, 4, 'นิ้ว'), num('L', 'ยาวนิ้ว', 28, 48, 36), num('H0', 'ยาวด้าม', 50, 130, 80)], motion: swing('กดปุ่ม', 2),
    build({ n, L, H0 }, k, P) {
      const c = k.c, h = clawHead(k, { n, L }), w = a => lerp(2, 34, a), pose = () => T(0, 0, L);
      HEAD(P, k, h, n, pose, w, [C.yellow, C.hot], { f: [0, 0, 0], p: [0, 0, 16], h: [0, 0, 30] });
      const ear = ring(2, S(slab(H2(circ(13, 14, 0), circ(6, 0, 0)), 7, 1.6), mv(cyl(9, 99, -9), 15, 0)), 0);
      P('ด้ามจับ', S(U(slab(circ(8), H0, .3), mv(U(ear), 0, 0, H0 - 22), cyl(8, 6, H0 - 27.9, 11), knurl(11, 26, 14, 1, H0 - 62 > 9 ? H0 - 62 : 9)), cyl(4 + c, 999, -9)), C.sky, T(0, 0, L + HZ + .52), { ex: [0, 0, 60], sup: 'เปิดซัพพอร์ตใต้ห่วงนิ้ว' });
      const RL = H0 + HZ + 13;
      P('แกนกด', U(h.spool, cyl(4, RL - 5, 4), box(sqSide(8), sqSide(8), 5.1, 0, RL - 1.1)), C.dark, a => T(0, 0, L + h.zRod(w(a))), { ex: [0, 0, -14], sup: 'แท่งสูง ใช้ brim 5 มม.' });
      P('ปุ่มนิ้วโป้ง', S(slab(circ(11), 7, 2, 0, 0), sqHole(8, k.q, 6.4)), C.red, a => T(0, 0, L + h.zRod(w(a)) + RL - .9), { ex: [0, 0, 90], pr: FL });
    },
  },
  {
    id: 'gear-gripper', name: 'มือหุ่นยนต์เฟือง', desc: 'เฟืองสองตัวขบกันทำให้นิ้วหนีบเข้าหากันแบบขนาน โครงเดียวกับมือจับของแขนกล', view: [-20, 40],
    params: [cnt('z', 'ฟันเฟือง', 14, 22, 18, 'ฟัน'), num('A', 'ยาวแขน', 34, 60, 44)], motion: swing('หนีบ', 3), info: v => `อ้าได้ราว ${(2 * v.A * (sin(62) - sin(22))).toFixed(0)} มม.`,
    build({ z, A }, k, P) {
      const m = 2, c = k.c, r = pr(z, m) + .025, t = 4, g = 6, Z = t + BOSS + c * .6, ph = a => lerp(28, 68, a), dv = [-6, r + 10], pin = 3, ft = 5;
      const idx = s => [s * (r + dv[0]), dv[1]], bh = -r - 30;
      P('ฝ่ามือ', U(slab(D2(U2(H2(circ(9, -r, 0), circ(9, r, 0), circ(8, ...idx(-1)), circ(8, ...idx(1))), H2(circ(9, -r * .5, 0), circ(9, r * .5, 0), circ(11, 0, bh)), H2(circ(11, 0, bh), circ(12, 0, bh - 40))), circ(5, 0, bh - 38)), t, .8), [-1, 1].map(s => [post(s * r, 0, t, g, k), post(...idx(s), t, g, k, 3)])), C.purple);
      // แขนซ้ายหมุนมุม 90+ph แขนขวา 90-ph (วัดจากแกน x) ; ฟันเฟืองจัดเฟสแยกจากแขน
      const p0 = ph(0), th1 = a => 90 + ph(a), off1 = -(90 + p0); void off1;
      const arm = (s, gearRot) => { const dir = s < 0 ? 90 + p0 : 90 - p0; return S(U(ext(gearCS(z, m, { bl: c }).rotate(gearRot), g), slab(slot(0, 0, A * cos(dir), A * sin(dir), 6), g, .4, 0, .4), mv(stub(0, 0, 0, pin, ft + 2 * c), A * cos(dir), A * sin(dir), g - .01)), bore(k)); };
      const R1 = arm(-1, 0), R2 = arm(1, 180 + 180 / z);
      const lever = U(R1, S(slab(slot(0, 0, -r - 22, -8, 5), g, .6), bore(k)), S(grip(-r - 22, -8, g, 12, 3.4), cyl(.01, .01, -99)));
      P('แขนขับ', lever, C.orange, a => T(-r, 0, Z).rz(ph(a) - p0), { ex: [0, 0, 22] });
      P('แขนตาม', R2, C.yellow, a => T(r, 0, Z).rz(-(ph(a) - p0)), { ex: [0, 0, 22] });
      P('ก้านประคอง', S(U(slab(slot(0, 0, 0, A, 5.4), g, .4, 0, .4), mv(stub(0, 0, 0, pin, ft + 2 * c), 0, A, g - .01)), cyl(3 + c, 99, -9)), C.white, 0, { inst: [-1, 1].map(s => a => T(...idx(s), Z).rz(-s * ph(a))), ex: [0, 0, 22] });
      const tipIn = A * sin(28) + r - 1.6;
      const fg = s => S(slab(U2(H2(circ(6.4), circ(6.4, s * dv[0], dv[1])), H2(circ(6.4, s * dv[0], dv[1]), rect(8, 8, 2, -s * (tipIn - 4), dv[1] + 16)), D2(rect(8, 34, 2, -s * (tipIn - 4), dv[1] + 30), range(6).map(i => rect(2, 2, 0, -s * (tipIn), dv[1] + 18 + i * 5).rotate(0)))), ft, .5), cyl(pin + c, 99, -9), mv(cyl(pin + c, 99, -9), s * dv[0], dv[1]));
      [-1, 1].forEach(s => P(s < 0 ? 'นิ้วซ้าย' : 'นิ้วขวา', fg(s), C.hot, a => T(s * r + s * A * sin(ph(a)), A * cos(ph(a)), Z + g + .02), { ex: [0, 0, 44] }));
      P('ฝาปิดแกนใหญ่', S(slab(circ(5.4), 4.4, 1, 0, 0), cyl(4 * .62 + k.q, 3.4, -.1)), C.sky, 0, { inst: [-1, 1].map(s => T(s * r, 0, capZ(t, g, k))), ex: [0, 0, 62], pr: FL });
      P('ฝาปิดแกนเล็ก', S(slab(circ(4.6), 4.4, 1, 0, 0), cyl(3 * .62 + k.q, 3.4, -.1)), C.sky, 0, { inst: [...[-1, 1].map(s => T(...idx(s), capZ(t, g, k))), ...[-1, 1].flatMap(s => [0, 1].map(j => a => T(s * r + s * A * sin(ph(a)) + j * s * dv[0], A * cos(ph(a)) + j * dv[1], Z + g + ft + 2 * c + .03)))], ex: [0, 0, 62], pr: FL });
      void th1;
    },
  },
  {
    id: 'gumball', name: 'ตู้หมุนไข่ลูกอม', desc: 'หมุนวงล้อรอบเอว ลูกบอลจะหล่นลงช่องทีละลูกแล้วกลิ้งออกด้านหน้า', view: [-24, 12], still: 60,
    params: [num('b', 'ขนาดลูกบอล', 10, 16, 13), num('R', 'รัศมีตู้', 30, 46, 36), cnt('n', 'ช่องในวงล้อ', 3, 6, 4, 'ช่อง')], motion: spin('หมุนวงล้อ', 6),
    build({ b, R, n }, k, P) {
      const c = k.c, br = b / 2, hr = br + .9, rp = R - hr - 4, bh = b + 20, rt = b + 1.2, po = 6, zr = bh + .4, zh = zr + rt + .4;
      const exit = H(mv(cyl(hr + .4, 1, bh), 0, -rp), mv(cyl(hr + .4, 1, bh - 6), 0, -rp)), tun = H(mv(cyl(hr + .4, 1, bh - 6), 0, -rp), mv(box(2 * hr + 1, 2, b + 3, 0, 5), 0, -R - 12), mv(cyl(hr + .4, 1, 9), 0, -rp + 2));
      P('ฐานตู้', S(U(rev([[0, 0], [R + 7, 0], [R + 8, 1], [R + 8, 5], [R + 2, 11], [R, 16], [R, bh], [0, bh]]), mv(slab(H2(circ(hr + 4, 0, -R - 6), rect(2 * hr + 8, 4, 0, 0, -R + 4)), 8, 1), 0, 0), cyl(po, rt + .8 + .01, bh - .01), box(sqSide(12), sqSide(12), 6, 0, zh - .01)), exit, tun, mv(cyl(hr + 1.6, 20, 5), 0, -R - 6)), C.red, 0, { sup: 'อุโมงค์ลูกบอลลาด 45° พิมพ์ได้เลย' });
      P('วงล้อหมุน', S(knurl(R + 3, rt, 24, 1.4), cyl(po + c, 99, -9), ring(n, cyl(hr, 99, -9), rp, 0)), C.yellow, a => T(0, 0, zr).rz(a + 90), { ex: [0, 0, 26] });
      const fl = 3, gr = R - 3;
      P('พื้นถังบอล', S(U(slab(circ(R), fl, 0, 0, .5), tube(R, gr + k.q, 5, fl - .01), rev([[0, fl - .01], [16, fl - .01], [4, fl + 5], [0, fl + 5]])), sqHole(12, k.q, 7.6, -1), mv(cyl(hr, 99, -9), 0, rp)), C.white, T(0, 0, zh + .02), { ex: [0, 0, 48] });
      const gh = R * 1.7, z0 = zh + fl + .04;
      P('โหลใส', S(rev([[0, 0], [gr, 0], [gr, 9], ...range(13).map(i => [gr * (.42 + .58 * cos(i * 90 / 12 * .98)) + 0, 9 + (gh - 14) * (.35 + .65 * sin(i * 90 / 12))]), [gr * .42, gh], [0, gh]]), rev([[0, -1], [gr - 1.8, -1], [gr - 1.8, 9], ...range(13).map(i => [gr * (.42 + .58 * cos(i * 90 / 12 * .98)) - 1.9, 8 + (gh - 14) * (.35 + .65 * sin(i * 90 / 12)) - .6]), [gr * .42 - 1.9, gh + 2], [0, gh + 2]])), C.clear, T(0, 0, z0), { ex: [0, 0, 74], sup: 'ใช้เส้นพลาสติกใส ผนัง 2 ชั้น' });
      P('ฝาปิดโหล', U(cyl(gr * .42 - 1.9 - c, 4), slab(circ(gr * .42 + 4), 5, 1.4, 4, 0), sph(5, 0, 0, 11.6)).trimByPlane([0, 0, -1], -15), C.red, T(0, 0, z0 + gh - 4 + .02), { ex: [0, 0, 104], pr: FL, sup: 'พิมพ์คว่ำพร้อมซัพพอร์ตรอบปุ่ม' });
      const ball = sph(br).trimByPlane([0, 0, 1], -br * .93);
      const zb = zr + br * .93 + .1, cyc = a => ((a % 360) + 360) % 360;
      P('ลูกอม', ball, C.sky, a => { const s = cyc(a), g = 90 + s; if (s < 180) return T(rp * cos(g), rp * sin(g), zb); const u = Math.min(1, (s - 180) / 5), v = Math.max(0, Math.min(1, (s - 186) / 50)); return T(0, -rp - v * (R + 6 - rp), lerp(lerp(zb, 10 + br, u * u), 5.2 + br, v)); }, { ex: [0, -40, 0] });
      const rr = gr - br - 2.6, balls = range(6).map(i => [rr * .86 * cos(i * 60 + 30), rr * .86 * sin(i * 60 + 30), i]);
      [C.hot, C.lime, C.orange].forEach((q, j) => P('ลูกอมสี ' + (j + 1), ball, q, 0, { inst: balls.filter(x => x[2] % 3 === j).map(x => T(x[0], x[1], z0 + br * .93 + 6.2)), ex: [0, 0, 60] }));
    },
  },
  {
    id: 'capsule', name: 'แคปซูลกาชา', desc: 'ไข่กาชาปองฝาเกลียว ข้างในมีพวงกุญแจดาวให้ลุ้น', view: [-28, 20], still: .75,
    params: [num('r', 'รัศมีไข่', 18, 40, 26), cnt('p', 'แฉกของดาว', 4, 8, 5, 'แฉก')], motion: swing('เปิดไข่', 3),
    build({ r, p }, k, P) {
      const c = k.c, wl = 2.2, ft = r * .5, nr = r - wl - .4, th = 6, pitch = 3, dep = 1.2;
      const lo = S(U(sph(r, 0, 0, 0, 72).trimByPlane([0, 0, -1], 0).trimByPlane([0, 0, 1], -Math.sqrt(r * r - ft * ft)), screw(nr, pitch, dep, th, { starts: 2, z: -.01 })), sph(r - wl - 2.2, 0, 0, 0, 64), cyl(nr - dep - 1.4, 99, 0), cyl(nr - dep - .2, 2, th - 1.2, nr + 1).subtract(cyl(nr - dep - .3, 9, th - 2)));
      const zb = Math.sqrt(r * r - ft * ft);
      P('ครึ่งล่าง', S(lo, cyl(.01, .01, 99)), C.hot, T(0, 0, zb));
      const up = S(sph(r, 0, 0, 0, 72).trimByPlane([0, 0, 1], 0), I(sph(r - wl, 0, 0, 0, 64), cyl(99, 99, th + 1)), screw(nr, pitch, dep, th + 1.4, { starts: 2, off: c, z: -.2 }), cyl(nr - dep + c, th + 2, -.5));
      P('ครึ่งบน', up, C.clear, a => T(0, 0, zb + .05 + Math.min(a, .5) * 2 * pitch * 2 * 1.2 + Math.max(0, a - .5) * r * 2).rz(360 * 1.2 * 2 * Math.min(a, .5)), { ex: [0, 0, r * 1.2] });
      const sr = (r - wl) * .62;
      P('พวงกุญแจดาว', S(slab(U2(star(p, sr, sr * .5), circ(3.6, 0, sr + .6)), 5, 1), mv(cyl(1.7, 99, -9), 0, sr + 1), [-1, 1].map(s => mv(cyl(sr * .09, 9, 3.8), s * sr * .2, sr * .1)), ext(D2(circ(sr * .24, 0, -sr * .02), circ(sr * .24, 0, sr * .08)), 9, 4)), C.yellow, a => T(0, 2.5, zb - 1 + Math.max(0, a - .5) * r * .9).rx(90), { ex: [0, 0, r * .5] });
    },
  },
  {
    id: 'tower-crane', name: 'เครนก่อสร้าง', desc: 'หมุนปุ่มบนแขนเครน เฟืองจะไต่รอบเฟืองที่ติดเสา พาทั้งแขนหมุน รถเลื่อนและตะขอปรับได้', view: [-30, 14],
    params: [num('hp', 'สูงเสา', 80, 150, 110), num('jl', 'ยาวแขน', 80, 130, 100)], motion: spin('หมุนปุ่ม', 12, 1440),
    build({ hp, jl }, k, P) {
      const c = k.c, m = 2, zb = 28, zs = 12, ct = m * (zb + zs) / 2 + .05, gt = 6, w = 18;
      P('ฐาน', S(slab(rect(74, 74, 8), 9, 1.4), box(w + 2 * k.q, w + 2 * k.q, 20, 0, 2.5), [-1, 1].flatMap(i => [-1, 1].map(j => mv(cyl(2.4, 99, -9), i * 29, j * 29)))), C.dark);
      const lat = D2(rect(w, hp + 6.5, 0, 0, (hp + 6.5) / 2), range(Math.floor((hp - 8) / 14)).flatMap(i => [poly([[-w / 2 + 3, 12 + i * 14], [w / 2 - 5, 12 + i * 14], [-w / 2 + 3, 23 + i * 14]]), poly([[w / 2 - 3, 13 + i * 14], [w / 2 - 3, 24 + i * 14], [-w / 2 + 5, 24 + i * 14]])]));
      const mast = I(rot(ext(lat, w, -w / 2), 90, 0, 0), rot(ext(lat, w, -w / 2), 90, 0, 90));
      const ztop = 2.5 + hp + 6.5;
      P('เสาเครน', S(U(mast, box(w, w, 6, 0, hp + .5)), box(sqSide(14) + 2 * k.q, sqSide(14) + 2 * k.q, 9, 0, hp + 6.5 - 5.4)), C.yellow, T(0, 0, 2.5), { ex: [0, 0, 14], sup: 'ช่องสามเหลี่ยมไม่ต้องใช้ซัพพอร์ต' });
      const pt = 5;
      P('เฟืองหัวเสา', U(ext(gearCS(zb, m, { bl: c }), gt), cyl(8, gt + 1 + pt + 2 * c), cyl(5, gt + 1 + pt + 2 * c + 3.2), []), C.orange, T(0, 0, ztop + .02), { ex: [0, 0, 40], });
      P('เดือยหัวเสา', box(sqSide(14), sqSide(14), 5), C.dark, T(0, 0, ztop - 5.2), { ex: [0, 0, 30] });
      const th = a => a * zs / (zs + zb), zj = ztop + gt + 1.04, jw = 20;
      const rails = U2(rect(jl + 74, jw, 4, jl / 2 - 29, 0), circ(15), circ(10.5, -ct, 0));
      const jib = S(U(slab(D2(rails, rect(jl - 40, jw - 12, 1, jl / 2 + 14, 0)), pt, .7), [-1, 1].map(s => mv(S(rot(ext(D2(poly([[-28, 0], [jl + 4, 0], [16, 17], [-6, 17]]), poly([[-18, 3], [4, 3], [-3, 14]]), poly([[10, 3], [40, 3], [16, 13.6]]), poly([[46, 3], [jl - 14, 3], [46, 9]])), 3), 90, 0, 0), []), 0, s * (jw / 2 - 1.5) + 1.5, pt - .01))), cyl(8 + c, 99, -9), mv(cyl(5 + c, 99, -9), -ct, 0), mv(box(6 + 2 * k.q, 8 + 2 * k.q, 99, 0, -9), -ct - 18, 0), mv(cyl(16, 99, pt), 0, 0).intersect(box(99, jw - 6, 99)), mv(cyl(11, 99, pt), -ct, 0));
      P('แขนเครน', jib, C.yellow, a => T(0, 0, zj).rz(th(a)), { ex: [0, 0, 60] });
      P('ฝาปิดแกน', S(slab(circ(6.9), 4.6, .8, 0, 0), cyl(5 + k.q, 3.4, -.1)), C.red, T(0, 0, ztop + gt + 1 + pt + 2 * c + .06), { ex: [0, 0, 84], pr: FL });
      P('เฟืองไต่', U(gear(zs, m, gt - .4, { bl: c }), cyl(5, pt + 1.4 + 2 * c, gt - .41), box(sqSide(10), sqSide(10), 6.1, 0, gt + pt + .9 + 2 * c)), C.red, a => T(0, 0, ztop + .3).rz(th(a)).t(-ct, 0, 0).rz(-th(a) + mesh(0, zb, zs, 180 + th(a))), { ex: [0, 0, 44] });
      P('ปุ่มหมุน', S(knurl(9.5, 10, 10, 1.2), sqHole(10, k.q, 7.8)), C.red, a => T(0, 0, zj + pt + 2 * c + .3).rz(th(a)).t(-ct, 0, 0).rz(-th(a) + mesh(0, zb, zs, 180 + th(a))), { ex: [0, 0, 84], pr: FL });
      const tx = a => jl / 2 + 14 + (jl / 2 - 29) * sin(a / 2), lx = 14;
      P('รถเลื่อน', U(slab(rect(lx, jw - 6.6, 1), 3, .5), box(lx - 2, jw - 12 - 2 * c, 9, 0, 2.9), []).subtract(cyl(3.2 + c, 99, -9)), C.sky, a => T(0, 0, zj + pt + 3.2).rz(th(a)).t(tx(a), 0, 0).rx(180), { ex: [0, 0, 76] });
      const hl = hp * .5, hy = a => 0 + (hl - 24) * (.5 - .5 * cos(a / 2));
      P('ก้านตะขอ', U(slab(circ(6), 3, .8), cyl(3.2, hl), S(rot(ext(U2(rect(6, 8, 0, 0, 3), D2(circ(9, 2, 11), circ(4.6, 2, 11), rect(9, 12, 0, -7, 14))), 5, -2.5), 90, 0, 0).translate([0, 0, hl - 1]), [])), C.red, a => T(0, 0, zj + pt + 6.4 + hy(a)).rz(th(a)).t(tx(a), 0, 0).rx(180), { ex: [0, 0, 92] });
      P('ถ่วงน้ำหนัก', U(slab(rect(13, jw + 2, 2), 16, 1.4), mv(box(6, 8, 4.7), 0, 0, -4.69)), C.dark, a => T(0, 0, zj + pt + .02).rz(th(a)).t(-ct - 18, 0, 0), { ex: [-10, 0, 92], pr: FL });
    },
  },
  {
    id: 'coin-pusher', name: 'ตู้ดันเหรียญ', desc: 'หมุนปุ่มด้านหลัง แผ่นดันจะเลื่อนเข้าออก ค่อย ๆ ผลักเหรียญให้ตกลงถาด', view: [-26, 30],
    params: [num('w', 'กว้างตู้', 70, 130, 90), num('R', 'ระยะดันครึ่งหนึ่ง', 8, 14, 11), num('cr', 'รัศมีเหรียญ', 7, 12, 9)], motion: spin('หมุนปุ่ม', 4),
    build({ w, R, cr }, k, P) {
      const c = k.c, wl = 5, pt = 5, t = 14, dk = Math.max(2 * R + 26, 2 * cr + 26), df = 58, D = dk + df, H0 = 50, cy = D / 2 - R - 14, dth = 5;
      const y0 = -D / 2, tray = 20;
      const base = S(U(slab(rect(w + 2 * wl, D, 5), t, .6), [-1, 1].map(s => mv(rot(slab(poly([[y0 + tray, 0], [D / 2 - 4, 0], [D / 2 - 4, H0 * .55], [cy - R - 10, H0], [cy - R - 34, H0], [y0 + tray, t + 12]]), wl, .8), 90, 0, 90), s * (w / 2 + wl / 2) - wl / 2, 0, 0))), mv(box(w - 4, tray - 4, 20, 3), 0, y0 + 4 + (tray - 4) / 2, 4), mv(cyl(R + 9 + c, 99, t - dth - 1), 0, cy), mv(cyl(4 + c, 99, -9), 0, cy));
      const post0 = mv(U(cyl(4, dth - .6, t - dth - 1 - .01)), 0, cy);
      P('ตัวตู้', U(S(base, []), mv(cyl(4 + c + 1, t - dth - 1, 0), 0, cy), post0), C.purple);
      P('จานข้อเหวี่ยง', S(U(slab(circ(R + 8), dth, .6), mv(cyl(4, pt + 3 * c + 2), R, 0, dth - .01), mv(cyl(2.6, pt + 3 * c + 9), R, 0, dth - .01)), cyl(4 + c, 4.8, -.1)), C.yellow, a => T(0, cy, t - dth - .8).rz(a), { ex: [0, 0, 24] });
      const py = a => cy + R * sin(a), pl = cy + R - (y0 + tray) - 24;
      const plate = S(slab(U2(rect(w - 2 * c, pl, 3, 0, -pl / 2 + 8 + 0)), pt, .6), ext(slot(-R, 0, R, 0, 4 + c), 99, -9));
      P('แผ่นดัน', U(plate, mv(slab(rect(w - 2 * c, 6, 2), 14, 1), 0, 8 - pl + 2 * cr + 6, pt - 1)), C.hot, a => T(0, py(a), t + .15 + c), { ex: [0, 0, 46] });
      P('ปุ่มหมุน', S(knurl(8, 9, 10, 1.2), cyl(2.6 + k.q, 7.6, -.1)), C.sky, a => T(R * cos(a), cy + R * sin(a), t + pt + 4 * c + 1.5), { ex: [0, 0, 70], pr: FL });
      const coin = S(slab(circ(cr), 3, .5), ext(D2(circ(cr - 1.4), circ(cr - 2.2)), 9, 2.5), ext(star(5, cr * .55, cr * .24), 9, 2.5));
      const front = a => py(a) + 8 - pl, cc = [C.gold, C.orange, C.lime], nx = Math.floor((w - 4) / (2 * cr + 1.5));
      const minF = cy + R * -1 + 8 - pl;
      [0, 1].forEach(j => P('เหรียญแถว ' + (j + 1), coin, cc[j], 0, { inst: range(nx - j).map(i => a => T((i - (nx - 1 - j) / 2) * (2 * cr + 1.5), minF - cr - .3 - j * (cr * 1.75 + 1.2), t + .02)), ex: [0, -20, 20] }));
      P('เหรียญบนแผ่น', coin, cc[2], 0, { inst: range(Math.max(1, nx - 2)).map(i => a => T((i - (Math.max(1, nx - 2) - 1) / 2) * (2 * cr + 3), front(a) + cr + 1, t + .15 + c + pt + .02)), ex: [0, 0, 60] });
    },
  },
];
