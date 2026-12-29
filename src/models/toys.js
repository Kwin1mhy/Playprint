import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, ring, mv, rot, cylX, cylY, sph, gear, gearCS, mesh, pr, range, star, D2, U2, H2, I2, slot, sin, cos, PI, D2R, lerp, blob, knurl, dome, rev, sector, at, rackCS, ell, sqHole, sqSide, text, hexCS, bar } from '../core/kernel.js';
import { C, num, cnt, spin, swing, txt } from '../core/palette.js';
import { stand, standAt, UP, stub, lid, FL, post, cap, grip, bore, crank, horseCS, peg } from '../core/kit.js';
const RAIN = [C.red, C.orange, C.yellow, C.lime, C.sky, C.purple, C.pink, C.teal, C.blue];
const cyc = a => ((a % 360) + 360) % 360, sg = (s, a, b) => { const u = Math.max(0, Math.min(1, (s - a) / (b - a))); return u * u * (3 - 2 * u); };
export default [
  {
    id: 'spin-top', name: 'ลูกข่างสายดึง', desc: 'เสียบลูกข่างใต้ตัวยิง ดึงแท่งเฟืองแรง ๆ ลูกข่างจะหลุดออกไปหมุนเอง', view: [-28, 16], still: 60,
    params: [num('R', 'รัศมีลูกข่าง', 18, 34, 24), cnt('nt', 'ฟันบนแท่งดึง', 12, 24, 18, 'ฟัน'), cnt('p', 'กลีบลูกข่าง', 3, 9, 6, 'กลีบ')], motion: spin('ดึงแล้วปล่อย', 5),
    build({ R, nt, p }, k, P) {
      const c = k.c, m = 2, z = 12, r = pr(z, m), g = 6, pp = PI * m, fl = 3, Wx = 46, Wy = 46, hz = 52, back = 4, yR = r + .08;
      const cav = U2(circ(r + .95 * m + c + .2), rect(Wx + 20, 1.22 * m + .95 * m + back + 2 * c, 0, 0, yR + (1.22 * m + back - .95 * m) / 2));
      const pg = [[-18, -17], [18, -17], [-18, 20.6], [18, 20.6]];
      const out = U2(rect(Wx, Wy, 6, 0, 1), H2(circ(9, 0, -18), circ(9, 0, -62)));
      P('ตัวเรือนล่าง', S(U(slab(out, fl + g + .8, 0, 0, .8)), ext(cav, 99, fl), cyl(7 + c, 99, -9), pg.map(q => mv(cyl(1.8 + k.q, 9, fl + 1.5), ...q)), mv(cyl(4, 99, -9), 0, -62)), C.blue, T(0, 0, hz), { ex: [0, 0, 26] });
      P('ฝาเรือน', S(U(slab(out, 3, .8, 0, 0), pg.map(q => mv(cyl(1.8, 5.2, -5.19), ...q))), cyl(4 + c, 99, -9), mv(cyl(4, 99, -9), 0, -62)), C.sky, T(0, 0, hz + fl + g + .82), { ex: [0, 0, 64], pr: FL, sup: 'หมุดชี้ขึ้นตอนพิมพ์' });
      const s0 = -(nt - 1) * pp / 2, trav = Math.max(20, (nt - 5) * pp), X = a => { const s = cyc(a); return -trav / 2 + trav * (s < 120 ? (s / 120) ** 2 : 1 - sg(s, 300, 355)); };
      // แท่งฟันชี้ -y ที่ y = yR
      P('แท่งดึง', U(ext(rackCS(nt, m, back, { bl: c }), g - .4).translate([s0, 0, 0]).mirror([0, 1, 0]), slab(U2(rect(16, 1.22 * m + back, 0, s0 + nt * pp - pp / 2 + 7, (1.22 * m + back) / 2 + .0), D2(circ(12, s0 + nt * pp + 20, 4), circ(7.4, s0 + nt * pp + 20, 4))), g - .4, .4)), C.yellow, a => T(X(a), yR, hz + fl + .3), { ex: [40, 0, 26] });
      const th = a => 90 + 180 / z - X(a) / r / D2R;
      const hx = 8, sock = ext(hexCS(hx + 2.6 * c), 11.4, -4.5);
      P('เฟืองยิง', S(U(gear(z, m, g - .4, { bl: c }), cyl(7, fl + 4 + .3, -fl - 4 - .29), cyl(4, 3.6 + c, g - .41)), mv(sock, 0, 0, -fl)), C.orange, a => T(0, 0, hz + fl + .3).rz(th(a) + (nt % 2 ? 0 : 180 / z)), { ex: [0, 0, 44], pr: FL });
      const petal = poly(range(180).map(i => { const q = R * (1 - .07 + .07 * cos(i * 2 * p)); return [q * cos(i * 2), q * sin(i * 2)]; }));
      const top = U(rev([[0, 0], [1.6, .4], [3, 3], [5, 7], [R * .8, 12], [R * .8, 13], [0, 13]]), slab(petal, 6, 1.4, 11.8, 1.4), rev([[0, 17.7], [9, 17.7], [5.2, 24], [0, 24]]), ext(hexCS(hx), 9.4, 23.9));
      const cut = ring(p, mv(cyl(R * .14, 9, 16.4), R * .68, 0), 0, 180 / p);
      const tz = hz - 4 - 23.9 - .3, zz = a => { const s = cyc(a); return s < 122 ? tz : s < 140 ? lerp(tz, .1, ((s - 122) / 18) ** 2) : s < 300 ? .1 : s < 330 ? lerp(.1, tz - 14, sg(s, 300, 330)) : lerp(tz - 14, tz, sg(s, 330, 358)); };
      P('ลูกข่าง', S(top, cut), C.hot, a => { const s = cyc(a), spn = s < 120 ? th(a) + (nt % 2 ? 0 : 180 / z) : th(120) + (nt % 2 ? 0 : 180 / z) - Math.max(0, s - 134) * 14; return T(0, 0, zz(a)).rz(s < 122 || s >= 300 ? (s >= 300 ? th(a) + (nt % 2 ? 0 : 180 / z) : spn) : spn); }, { ex: [0, 0, 0], pr: FL, sup: 'พิมพ์เอาก้านหกเหลี่ยมลง เปิดซัพพอร์ตใต้กลีบ' });
    },
  },
  {
    id: 'wave', name: 'เครื่องสร้างคลื่น', desc: 'ลูกเบี้ยวเรียงเฟสกันดันแท่งขึ้นลงไล่เป็นคลื่น หมุนช้า ๆ เพลินมาก', view: [-26, 16],
    params: [cnt('n', 'จำนวนแท่ง', 5, 11, 9, 'แท่ง'), num('e', 'ความสูงคลื่นครึ่งหนึ่ง', 4, 9, 6), cnt('w', 'จำนวนลูกคลื่น', 1, 2, 1, 'ลูก')], motion: spin('หมุนมือหมุน', 4),
    build({ n, e, w }, k, P) {
      const c = k.c, sp = 13.5, rc = Math.max(8 + e * .5, e + 5.4), wl = 5, W = n * sp + 6, D = 34, ro = rc + e, z0 = 6 + ro + 2, st = 5, zt = z0 + ro + 6, tt = 5, sh = 9, hx = 7.4;
      const X = i => (i - (n - 1) / 2) * sp, fr = D2(rect(W + 2 * wl, zt + tt, 4, 0, (zt + tt) / 2), rect(W, zt - 6, 2, 0, 6 + (zt - 6) / 2));
      const body = S(rot(slab(fr, D, 1, 0, 1), 90, 0, 0).translate([0, D / 2, 0]), cylX(sh / 2 + c, W + 40, 0, 0, z0), range(n).map(i => mv(box(st + 2 * c, st + 2 * c, 99, .6), X(i), 0, zt - 9)));
      P('โครง', body, C.blue, 0, { pr: M().rx(-90) });
      const L = W + 2 * wl + 1.2, sx = -L / 2;
      P('เพลา', U(ext(hexCS(hx), L + 14), S(cyl(8, 3, 0), []), []), C.dark, a => T(sx - 3, 0, z0).ry(90).rz(a), { ex: [0, -44, 0] });
      range(n).forEach(i => { const f = i * 360 * w / n; P('ลูกเบี้ยว ' + (i + 1), S(slab(circ(rc, e, 0), 8, .8), ext(hexCS(hx + 2 * k.q).rotate(-f), 99, -9)), RAIN[i % 9], a => T(X(i) - 4, 0, z0).ry(90).rz(a + f), { ex: [0, -30, 0] }); });
      // จุดศูนย์กลางลูกเบี้ยว: local x -> -z เมื่อ ry(90)
      const hh = (a, i) => -e * cos(a + i * 360 * w / n);
      const rl = zt + tt - (z0 + rc) + e + 7;
      P('แท่งยก', U(slab(circ(sp / 2 - 1.2), 3, .5), box(st, st, rl, .5), box(st * .7, st * .7, rl + 5, 0)), C.white, 0, { inst: range(n).map(i => a => T(X(i), 0, z0 + rc + hh(a, i) + .1)), ex: [0, 0, 26] });
      const ball = S(sph(sp / 2 - .4).trimByPlane([0, 0, 1], -sp / 2 + 1.4), box(st * .7 + 2 * k.q, st * .7 + 2 * k.q, 6.7, 0, -sp / 2));
      range(n).forEach(i => P('ลูกบอล ' + (i + 1), ball, RAIN[i % 9], a => T(X(i), 0, z0 + rc + hh(a, i) + .1 + rl + sp / 2 - 1.36), { ex: [0, 0, 52] }));
      P('มือหมุน', S(U(slab(H2(circ(8), circ(5, 20)), 5, 1), grip(20, 0, 4.8, 13)), ext(hexCS(hx + 2 * k.q), 99, -9)), C.hot, a => T(sx + L + .3, 0, z0).ry(90).rz(a), { ex: [36, 0, 0] });
      return M();
    },
  },
  {
    id: 'rocking-horse', name: 'ม้าโยก', desc: 'ดันเบา ๆ แล้วโยกเองบนขาโค้ง อานถอดเปลี่ยนสีได้', view: [-24, 14], still: .3,
    params: [num('s', 'ขนาดตัวม้า', 1.4, 2.4, 1.8, .1, 'เท่า'), num('tw', 'หนาตัวม้า', 10, 22, 15)], motion: swing('โยก', 1.4),
    build({ s, tw }, k, P) {
      const c = k.c, Rr = 52 * s, bz = -8.6 * s, y0 = tw / 2 + 5.5, rk = D2(I2(circ(Rr), rect(46 * s, 40 * s, 0, 0, -Rr)), circ(Rr - 5 * s)), hx = [-11 * s, 9 * s], zb = 9 * s; // จุดอ้างอิง: ก้นขาโค้งที่ z=0
      const pose = a => { const f = 13 * cos(a * 180); return T(Rr * f * D2R, 0, Rr).ry(f).t(0, 0, -Rr); };
      const hz = zb - bz; // ระดับศูนย์กลางตัวม้า
      const barZ = zb;
      const horse = S(slab(U2(horseCS(s), slot(-15 * s, bz, 14 * s, bz, 3.4 * s)), tw, 1.6), hx.map(x => mv(cyl(2.4 + c * .4, 99, -9), x, bz)), mv(cyl(1.3 * s, 99, -9), 14 * s, 18.6 * s));
      P('ตัวม้า', horse, C.tan, a => pose(a).t(0, tw / 2, hz).rx(90));
      const rk2 = U2(mv2(rk, 0, Rr), hx.map(x => H2(circ(4.6, x, barZ), rect(9, 1, 0, x, 4 * s))));
      const rock = S(slab(rk2, 5, .9), hx.map(x => mv(cyl(2.4 + k.q, 99, -9), x, barZ)));
      P('ขาโยก', rock, C.hot, 0, { inst: [a => pose(a).t(0, -y0 + 5 - 4.6, 0).rx(90), a => pose(a).t(0, y0 + 4.6, 0).rx(90)], exs: null, ex: [0, 0, 0], exi: [[0, -26, 0], [0, 26, 0]] });
      P('คานขวาง', cyl(2.4, 2 * y0 + 9), C.yellow, 0, { inst: hx.map(x => a => pose(a).t(x, y0 + 4.5, barZ).rx(90)), ex: [0, 0, -20] });
      const sad = S(slab(U2(D2(rect(tw + 7, 10 * s, 3, 0, 0), rect(tw + 2 * c, 10 * s, 0, 0, -3.5)), H2(circ(2.2, -tw / 2 + 2, 5 * s - .4), circ(2.2, tw / 2 - 2, 5 * s - .4))), 9 * s, 1), []);
      P('อาน', sad, C.sky, a => pose(a).t(-6.4 * s, 0, hz + 9.9 * s - (5 * s - 3.5) + .1 * s + 1 + .25 * (s - 1.4)).rz(90).rx(90).t(0, 0, -1 * s), { ex: [0, 0, 26] });
      const mane = S(slab(blob([[4, 11], [9, 20], [12.6, 23.4], [10.4, 24.4], [5.6, 20.4], [1.6, 12]].map(q => q.map(v => v * s))), 3, .8), []);
      P('แผงคอ', mane, C.hot, 0, { inst: [a => pose(a).t(0, -tw / 2 - .02, hz).rx(90), a => pose(a).t(0, tw / 2 + 3.02, hz).rx(90)], ex: [0, 0, 0], exi: [[0, -16, 10], [0, 16, 10]] });
      P('ตา', U(cyl(1.3 * s - k.q, tw + 1.2), []), C.black, a => pose(a).t(14 * s, tw / 2 + .6, hz + 18.6 * s).rx(90), { ex: [0, -40, 0] });
      function mv2(q, x, y) { return q.translate(x, y); }
    },
  },
  {
    id: 'yoyo', name: 'โยโย่', desc: 'ฝาหน้าลายเลือกได้ แกนกลางสวมแน่น ผูกเชือกแล้วเล่นได้เลย', view: [-40, 14], still: .35,
    params: [num('R', 'รัศมี', 20, 36, 27), num('g', 'ร่องเชือก', 2, 5, 3, .5), cnt('p', 'แฉกลายดาว', 4, 9, 5, 'แฉก')], motion: swing('ปล่อย', 1.6),
    build({ R, g, p }, k, P) {
      const w = 13, ax = 4, pose = a => T(0, 0, R + 90 * (1 - a)).ry(a * 1440).rx(90);
      const half = S(rev([[0, 0], [R - 3, 0], [R - .6, 1], [R, 3], [R, 5], [R - 2, 9], [R - 6, 12.4], [R - 9, w], [0, w]]), cyl(R - 9 - .4, 9, w - 2.2), cyl(ax + k.q, 7, -1), ring(12, cyl(1.2, 2, -1.3), R - 6));
      const sgn = [1, -1];
      P('ฝาโยโย่', half, C.hot, 0, { inst: sgn.map(s => a => pose(a).rx(s > 0 ? 0 : 180).t(0, 0, g / 2)), ex: [0, 0, 0], exi: [[0, -16, 0], [0, 16, 0]] });
      P('แกนกลาง', cyl(ax, g + 11.4, -g / 2 - 5.7), C.dark, pose);
      const rr = R - 9.4 - k.q;
      P('จานลาย', S(slab(circ(rr), 2.2, .4, 0, 0), ext(star(p, rr * .8, rr * .4), 9, -1)), C.yellow, 0, { inst: sgn.map(s => a => pose(a).rx(s > 0 ? 0 : 180).t(0, 0, g / 2 + w - 2.18)), exi: [[0, -30, 0], [0, 30, 0]], ex: [0, 0, 0] });
      P('ดาว', slab(star(p, rr * .8 - k.q * 2, rr * .4 - k.q), 3, .5, 0, 0), C.sky, 0, { inst: sgn.map(s => a => pose(a).rx(s > 0 ? 0 : 180).t(0, 0, g / 2 + w - 2.18)), exi: [[0, -42, 0], [0, 42, 0]], ex: [0, 0, 0] });
    },
  },
  {
    id: 'windmill', name: 'กังหันลม', desc: 'ใบบิดเกลียวรับลมได้จริง เป่าเบา ๆ ก็หมุน ปักกระถางหรือถือเล่นได้', view: [-24, 10], still: 12,
    params: [cnt('n', 'จำนวนใบ', 3, 8, 6, 'ใบ'), num('R', 'รัศมีใบพัด', 32, 70, 48), num('H0', 'ยาวก้าน', 70, 180, 120), num('tw', 'มุมบิดใบ', 20, 50, 36, 1, '°')], motion: spin('เป่า', 3),
    build({ n, R, H0, tw }, k, P) {
      const c = k.c, h = 12, ra = 3.4;
      P('ก้าน', S(U(slab(U2(slot(0, -H0, 0, 0, 5), circ(8.5)), 8, 1.4), []), sqHole(9, k.q, 99, -9), mv(cyl(2, 99, -9), 0, -H0)), C.white, T(0, 0, 0));
      P('แกนหมุน', U(box(sqSide(9), sqSide(9), 8.4), cyl(5.4, 2, 8.2), cyl(ra, h + 2 + 2 * c + .6, 10.1), cyl(ra * .62, 3.2 + h + 2 * c + .6 + 2, 10.1)), C.dark, T(0, 0, -.15), { ex: [0, 0, 20] });
      const cs = U2(circ(8), range(n).map(i => blob([[0, -1.3], [R * .4, -2.4], [R * .85, -5], [R, -2], [R * .97, 1.6], [R * .6, 1.4], [0, 1.3]]).rotate(i * 360 / n)));
      P('ใบพัด', S(U(ext(cs, h, 0, { twist: tw, div: 16 }), cyl(8, h)), bore(k, ra)), C.hot, a => T(0, 0, 10.2).rz(-a), { ex: [0, 0, 40] });
      P('ดอกกลาง', S(U(slab(poly(range(120).map(i => { const q = 9.4 + 1.8 * cos(i * 3 * 8); return [q * cos(i * 3), q * sin(i * 3)]; })), 4.8, 1.4, 0, 0)), cyl(ra * .62 + k.q, 3.4, -.1)), C.yellow, T(0, 0, 12.6 + h + 2 * c), { ex: [0, 0, 60], pr: FL });
      return M().t(0, 0, H0 + 5).rx(90);
    },
  },
  {
    id: 'hoops', name: 'เกมชู้ตบาส', desc: 'กดหางคันโยกด้วยนิ้วเดียวเพื่อดีดลูกบาสลงห่วง ปรับความสูงห่วงได้', view: [-52, 18], still: 88,
    params: [num('hp', 'สูงห่วง', 50, 100, 74), num('b', 'ขนาดลูกบาส', 12, 18, 15), txt('t', 'ข้อความบนแป้น', 'HOOPS')], motion: spin('ชู้ต', 4),
    build({ hp, b, t }, k, P) {
      const c = k.c, br = b / 2, px = -52, pz = 21, bw = 56, L = 150, xb = 54, hr = br + 4.4, hz = 6 + hp;
      const ear = [-1, 1].map(s => mv(S(rot(slab(H2(circ(5, 0, pz), rect(14, 1, 0, 0, 5)), 4, .6), 90, 0, 0), []), px, s * 7.6 + 2 + (s > 0 ? 0 : 0), 0));
      P('สนาม', S(U(slab(rect(L, bw, 8), 6, 1.4), ear), cylY(2 + k.q, 60, px, 0, pz), mv(box(6 + 2 * k.q, 24 + 2 * k.q, 9, 0, 2), xb + 6, 0), ext(D2(circ(14), circ(12.6)), 9, 5.2).translate([14, 0, 0]), ext(rect(1.4, bw - 8), 9, 5.2).translate([14, 0, 0])), C.orange);
      const tx = text(t, 34, 9), wb = 52, hb = 38;
      P('แป้น', S(U(slab(U2(rect(24, hp + 4, 2, 0, (hp + 4) / 2 + 2), rect(wb, hb, 4, 0, hz + hb / 2 - 9)), 6, .9), tx && mv(ext(tx, .9, 5.9), 0, hz + hb - 17), mv(ext(D2(rect(20, 14, 1), rect(17, 11, .6)), .9, 5.9), 0, hz + 11)), box(9 + 2 * k.q, 5 + 2 * k.q, 99, 0, -9).translate([0, hz, 0])), C.white, T(xb + 9, 0, 0).rz(-90).rx(90).t(0, 0, 0), { ex: [24, 0, 14] });
      P('ห่วง', U(slab(D2(circ(hr + 2.6), circ(hr)), 4.4, .8), box(9 + 6 + 2, 9, 4.4, 0).translate([hr + 9 + .2, 0, 0]).intersect(box(99, 9, 4.4, 0))), C.red, T(xb + 3 - 2.4 - hr, 0, hz - 2.2), { ex: [-26, 0, 20] });
      const La = 40, cz = 4;
      const lever = S(U(slab(U2(slot(-La, 0, 10, 0, 4.4), circ(br + 3.4, -La, 0)), cz, .8), mv(cylY(4.2, 9, 0, 0, 1.8), 0, 0), mv(tube(br + 3.4, br * .8, 3, cz - .01), -La, 0)), cylY(2 + c, 40, 0, 0, 1.8), mv(sph(br + .4, 0, 0, cz + br * .72), -La, 0)).trimByPlane([0, 0, 1], 0);
      const ang = a => { const s = cyc(a); return s < 30 ? -12 : s < 44 ? lerp(-12, 46, ((s - 30) / 14) ** 2) : lerp(46, -12, sg(s, 60, 110)); };
      // คันโยกหันกลับ: ถ้วยอยู่ด้านซ้ายของจุดหมุน ปลายหางอยู่ขวา
      const lp = a => T(px, 0, pz).ry(ang(a)).t(0, 0, -1.8);
      P('คันดีด', lever, C.sky, lp, { ex: [0, 0, 26] });
      P('สลัก', U(cyl(2, 22), cyl(4, 2)), C.dark, T(px, 13.8, pz).rx(90), { ex: [0, 26, 0] });
      const p0 = lp(44).p(-La, 0, cz + br * .72 + .5), hx = xb + 3 - 2.4 - hr, pk = Math.max(p0[2], hz) + 46;
      P('ลูกบาส', S(sph(br, 0, 0, 0).trimByPlane([0, 0, 1], -br * .92), S(cylY(br + 2, .8), cylY(br - .5, 9)), S(cyl(br + 2, .8, -.4), cyl(br - .5, 9, -4))), C.orange, a => { const s = cyc(a); if (s <= 44 || s > 330) { const q = lp(s > 330 ? 0 : a).p(-La, 0, cz + br * .72 + .5); return T(...q).ry(ang(a)); } if (s > 270) return T(hx - 0, 0, 6 + br); const u = Math.min(1, (s - 44) / 150); if (u < 1) { const z1 = hz + 1; const A = 4 * (pk - (p0[2] + z1) / 2); return T(lerp(p0[0], hx, u), 0, lerp(p0[2], z1, u) + A * u * (1 - u) * .9).ry(u * 400); } const v = Math.min(1, (s - 194) / 40); return T(hx, 0, lerp(hz + 1, 6 + br, v * v)); }, { ex: [0, 0, 60] });
    },
  },
  {
    id: 'marble-run', name: 'รางลูกแก้วซิกแซก', desc: 'หย่อนลูกบอลด้านบนแล้วดูไหลลงทีละชั้น แผ่นหน้าใสกันลูกหลุด', view: [-22, 12], still: 90,
    params: [cnt('n', 'จำนวนชั้น', 3, 6, 5, 'ชั้น'), num('b', 'ขนาดลูกบอล', 10, 15, 12), num('W', 'กว้าง', 80, 130, 100)], motion: spin('ปล่อยลูกบอล', 7),
    build({ n, b, W }, k, P) {
      const t = 4, br = b / 2, dp = b + 1.4, gap = b + 14, hh = (n + .4) * gap + 14, sl = 7, ft = 2.6, inW = W - 10, tr = inW - b * 1.6 - 2, y = i => hh - 20 - i * gap, bot = -14, drop = tr * Math.tan(sl * D2R);
      const rampOK = i => H2(circ(ft / 2, (i % 2 ? 1 : -1) * (inW / 2 + 1), y(i) - ft / 2), circ(ft / 2, (i % 2 ? 1 : -1) * (inW / 2 - tr), y(i) - ft / 2 - drop));
      const pegs = [[-W / 2 + 4, 6], [W / 2 - 4, 6], [-W / 2 + 4, hh - 6], [W / 2 - 4, hh - 6]];
      const walls = U2(D2(rect(W, hh, 6, 0, hh / 2), rect(inW, hh - 5 + 20, 3, 0, 5 + (hh - 5 + 20) / 2)), pegs.map(q => circ(4, ...q)));
      P('แผงราง', S(U(slab(rect(W, hh, 6, 0, hh / 2), t, 0, 0, .8), ext(walls, dp, t - .01), ext(U2(range(n).map(rampOK)), dp, t - .01), box(W * .7, 24, t).translate([0, bot + 12, 0])), pegs.map(q => mv(cyl(1.8 + k.q, 7, t + dp - 6), ...q)), range(n).map(i => mv(ext(star(5, 6, 2.8), 9, t - .8), (i % 2 ? -1 : 1) * W * .24, y(i) + gap * .26))), C.blue);
      P('ฐานตั้ง', stand(k, W, 64, W * .7, t, 0), C.hot, standAt(0, bot, t, 0), { ex: [0, -26, 0] });
      P('แผ่นหน้าใส', S(U(slab(rect(W, hh - 14, 6, 0, (hh - 14) / 2), 2.4, .5, 0, 0), pegs.slice(0, 2).map(q => mv(cyl(1.8, 5.6, -5.59), ...q))), pegs.slice(2).map(q => mv(cyl(4, 9, -4), ...q))), C.clear, T(0, 0, t + dp + .02), { ex: [0, 0, 40], pr: FL });
      // เส้นทางลูกบอล
      const pts = []; range(n).forEach(i => { const s = i % 2 ? -1 : 1, x0 = -s * (inW / 2 - br - 1.2), h = x => y(i) - (x * s + inW / 2) * Math.tan(sl * D2R) * (inW ? (tr / (tr + 1)) : 1) + br / cos(sl) + .35; pts.push([x0, h(x0), 2.2], [-s * (inW / 2) + s * tr, h(-s * inW / 2 + s * tr), .5]); const xe = s * (inW / 2 - br - 1.2); pts.push([xe, h(-s * inW / 2 + s * tr) - 1.6 * 0, .6]); });
      const last = pts[pts.length - 1]; pts.push([last[0], 5 + br + 1, .2], [-last[0], 5 + br + 1, 1]);
      const tot = pts.reduce((q, p) => q + p[2], 0);
      P('ลูกบอล', sph(br).trimByPlane([0, 0, 1], -br * .92), C.yellow, a => { let q = cyc(a) / 352 * tot; for (let i = 0; i < pts.length - 1; i++) { if (q <= pts[i][2]) { const u = q / pts[i][2], fall = i % 3 === 2 || i === pts.length - 2 && 0; return T(lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], fall ? u * u : u), t + br + .7); } q -= pts[i][2]; } const e = pts[pts.length - 1]; return T(e[0], e[1], t + br + .7); }, { ex: [0, 0, 24] });
      return UP(bot);
    },
  },
];
