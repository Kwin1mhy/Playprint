import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, sector, ring, rev, mv, rot, cylX, cylY, sph, knurl, gear, gearCS, ringGear, rackCS, mesh, meshRing, pr, bevel, sqHole, sqSide, range, star, D2, U2, H2, I2, slot, sin, cos, PI, D2R, lerp, blob } from '../core/kernel.js';
import { C, num, cnt, opt, swing, spin } from '../core/palette.js';
import { post, cap, capZ, bore, grip, crank, shaft, stand, standAt, UP, BOSS } from '../core/kit.js';

export default [
  {
    id: 'spur-pair', name: 'คู่เฟืองตรง', desc: 'ชุดเรียนรู้อัตราทด เปลี่ยนจำนวนฟันแล้วดูว่ารอบเปลี่ยนไปเท่าไร',
    params: [cnt('z1', 'ฟันเฟืองขับ', 11, 30, 14, 'ฟัน'), cnt('z2', 'ฟันเฟืองตาม', 12, 44, 28, 'ฟัน'), num('m', 'โมดูล', 1.5, 2.5, 2, .25), num('g', 'หนาเฟือง', 5, 14, 8)],
    motion: spin('หมุนมือจับ', 5, 720),
    info: v => `อัตราทด ${(v.z2 / v.z1).toFixed(2)} : 1`,
    build({ z1, z2, m, g }, k, P) {
      const a = m * (z1 + z2) / 2 + .05, t = 4, x1 = -a / 2, x2 = a / 2, r1 = pr(z1, m), r2 = pr(z2, m), Z = t + BOSS + k.c * .6;
      P('ฐาน', U(slab(H2(circ(r1 * .7 + 6, x1, 0), circ(r2 * .7 + 6, x2, 0)), t, .8), post(x1, 0, t, g, k), post(x2, 0, t, g, k)), C.white);
      const hs = z2 > 22 ? { spokes: 5, hub: 9, sw: 5 } : {};
      P('เฟืองขับ', U(gear(z1, m, g, { bl: k.c, bore: bore(k) }), grip((r1 - 1.3 * m + 6) / 2 + 1.5, 0, g, 14, Math.min(3.4, (r1 - 1.25 * m - 6.5) / 2 + .8))), C.hot, th => T(x1, 0, Z).rz(th), { ex: [0, 0, 22] });
      P('เฟืองตาม', gear(z2, m, g, { bl: k.c, bore: bore(k), ...hs }), C.sky, th => T(x2, 0, Z).rz(mesh(th, z1, z2, 0)), { ex: [0, 0, 22] });
      P('ฝาครอบแกน', cap(k), C.yellow, 0, { inst: [T(x1, 0, capZ(t, g, k)), T(x2, 0, capZ(t, g, k))].slice(1), ex: [0, 0, 44], pr: M().rx(180) });
      P('ฝาครอบแกนเล็ก', S(slab(circ(5.2), 4.4, 1.2, 0, 0), cyl(4 * .62 + k.q, 3.4, -.1)), C.yellow, T(x1, 0, capZ(t, g, k)), { ex: [0, 0, 44], pr: M().rx(180) });
    },
  },
  {
    id: 'planetary', name: 'เฟืองดาวเคราะห์', desc: 'เฟืองกลางหมุนเร็ว แขนพาดาวสามดวงหมุนช้าลงแต่แรงขึ้น ใช้จริงในเกียร์รถและสว่านไฟฟ้า',
    params: [cnt('zs', 'ฟันเฟืองกลาง', 12, 24, 15, 'ฟัน'), cnt('zp', 'ฟันเฟืองดาว', 12, 18, 12, 'ฟัน'), num('m', 'โมดูล', 1.5, 2, 1.75, .25), num('g', 'หนาเฟือง', 6, 14, 8)],
    motion: spin('หมุนเฟืองกลาง', 5, 1440),
    info: v => { const zs = v.zs - (v.zs + v.zp) % 3, zr = zs + 2 * v.zp; return `ทดรอบ ${(1 + zr / zs).toFixed(2)} : 1 (กลาง ${zs} ดาว ${v.zp} วงแหวน ${zr})`; },
    build({ zs, zp, m, g }, k, P) {
      zs -= (zs + zp) % 3; const zr = zs + 2 * zp, ro = pr(zr, m) + 1.2 * m + 3.4, t = 3, cr = m * (zs + zp) / 2, ra = 180 * (zp + 1) / zr;
      const lobes = U2(circ(ro), range(3).map(i => circ(6, (ro + 1) * cos(90 + i * 120), (ro + 1) * sin(90 + i * 120))));
      P('ฐานวงแหวน', S(U(slab(lobes, t, 0, 0, .6), rot(S(ext(lobes, g + 1.5, t - .01).rotate([0, 0, -ra]), ringGear(zr, m, g + 4, ro + 20, { bl: k.c }).subtract(cyl(0.01, .01)).trimByPlane([0, 0, 1], -1).translate([0, 0, -500]), ext(gearCS(zr, m, { bl: -k.c, add: 1.1, ded: 1 }), g + 4, t)), 0, 0, ra), cyl(3, t + 2)), ring(3, cyl(2, 20, -1), ro + 1, 90)), C.purple);
      const pc = a => a * zs / (zs + zr), Z = t + .4;
      const sd = 9;
      P('เฟืองกลาง', S(U(gear(zs, m, g, { bl: k.c }), cyl(sd / 2, g + .8 + 4 + 2 * k.c + .01, 0), box(sqSide(sd), sqSide(sd), g + 4.8 + 2 * k.c + 6, 0, 0)), cyl(3 + k.c, 3.4, -1)), C.hot, a => T(0, 0, Z).rz(a), { ex: [0, 0, 26] });
      P('เฟืองดาว', gear(zp, m, g, { bl: k.c, bore: bore(k, 3) }), C.yellow, 0, { inst: range(3).map(i => a => { const f = pc(a) + i * 120; return T(cr * cos(f), cr * sin(f), Z).rz(mesh(a, zs, zp, f)); }), ex: [0, 0, 26] });
      const cz = Z + g + .8;
      P('แขนพาดาว', S(U(slab(U2(range(3).map(i => H2(circ(9), circ(6.4, cr * cos(i * 120), cr * sin(i * 120))))), 4, .8, 0, 0), ring(3, cyl(3, g - 1.2 + .8, -g + 1.2 - .8 + .01), cr), ring(3, cyl(4.6, .61, -.6), cr)), cyl(sd / 2 + k.c, 99, -50)), C.sky, a => T(0, 0, cz).rz(pc(a)), { ex: [0, 0, 56], pr: M().rx(180) });
      P('มือหมุน', crank(k, sd, cr * .9, 13), C.orange, a => T(0, 0, cz + 4 + 2 * k.c + .1).rz(a), { ex: [0, 0, 84] });
    },
  },
  {
    id: 'herringbone', name: 'เฟืองก้างปลา', desc: 'ฟันรูปตัววีหมุนเงียบและไม่เลื่อนหลุดจากกัน ทรงที่เครื่องกลึงทำยากแต่เครื่องปริ้นทำได้สบาย',
    params: [cnt('z1', 'ฟันตัวเล็ก', 11, 20, 12, 'ฟัน'), cnt('z2', 'ฟันตัวใหญ่', 16, 36, 24, 'ฟัน'), num('g', 'หนาเฟือง', 10, 24, 16), num('tw', 'มุมบิดฟัน', 10, 30, 22, 1, '°')],
    motion: spin('หมุนมือจับ', 6, 720),
    info: v => `อัตราทด ${(v.z2 / v.z1).toFixed(2)} : 1`,
    build({ z1, z2, g, tw }, k, P) {
      const m = 2.25, a = m * (z1 + z2) / 2 + .05, t = 4, Z = t + BOSS + k.c * .6, r1 = pr(z1, m), r2 = pr(z2, m);
      const x1 = -a / 2, x2 = a / 2;
      P('ฐาน', U(slab(H2(circ(r1 * .7 + 5, x1, 0), circ(r2 * .7 + 5, x2, 0)), t, .8), post(x1, 0, t, g, k), post(x2, 0, t, g, k)), C.dark);
      P('เฟืองเล็ก', gear(z1, m, g, { bl: k.c, her: tw, bore: bore(k) }), C.orange, th => T(x1, 0, Z).rz(th), { ex: [0, 0, 34] });
      P('เฟืองใหญ่', U(gear(z2, m, g, { bl: k.c, her: -tw * z1 / z2, bore: bore(k) }), grip(r2 - 7, 0, g, 13, 3)), C.teal, th => T(x2, 0, Z).rz(mesh(th, z1, z2, 0)), { ex: [0, 0, 34] });
      P('ฝาครอบแกน', S(slab(circ(5), 4.4, 1.2, 0, 0), cyl(4 * .62 + k.q, 3.4, -.1)), C.white, 0, { inst: [T(x1, 0, capZ(t, g, k)), T(x2, 0, capZ(t, g, k))], ex: [0, 0, 60], pr: M().rx(180) });
    },
  },
  {
    id: 'rack-pinion', name: 'เฟืองสะพาน', desc: 'เปลี่ยนการหมุนเป็นการเลื่อนตรงแบบพวงมาลัยรถ รางหางเหยี่ยวกันแท่งเฟืองหลุด',
    params: [cnt('z', 'ฟันเฟืองกลม', 16, 26, 18, 'ฟัน'), cnt('n', 'ฟันบนราง', 14, 30, 20, 'ฟัน'), num('g', 'หนาเฟือง', 6, 12, 8)],
    motion: swing('หมุนไปกลับ', 5),
    info: v => `หมุน 1 รอบ เลื่อน ${(v.z * 2 * PI).toFixed(0)} มม.`,
    build({ z, n, g }, k, P) {
      const m = 2, r = pr(z, m), p = PI * m, c = k.c, back = 6, B = 1.22 * m + back, L = n * p, t = 4, Z = t + BOSS + c * .6, trav = L * .56;
      const bw = Math.min(L * .75, r * 2 + 30), rk0 = -p * Math.floor(n / 2);
      const yz = pts => rot(ext(poly(pts), 400), 90, 0, 90).translate([-200, 0, 0]);
      const rail = I(yz([[-B - 7, 0], [-B - c, 0], [-B - c, BOSS + g - 3 + .6 * c], [-B + 4 - 1.6 * c, BOSS + g + 1 + 0], [-B - 7, BOSS + g + 1]]), box(bw, 200, 99));
      const pad = box(bw, 7, BOSS, 0, 0).translate([0, -B + 3, 0]);
      P('ฐานราง', U(slab(U2(rect(bw, B + 14, 5, 0, -r - 5 - 1.5), H2(circ(12), rect(bw * .5, 4, 1, 0, -r))), t, .8), mv(U(rail, pad), 0, -r, t - .01), post(0, 0, t, g, k)), C.white);
      const rack = I(ext(rackCS(n, m, back, { bl: c }), g).translate([rk0, 0, 0]), yz([[-B, 0], [20, 0], [20, g], [-B + 3, g], [-B, g - 3]]).scale([2, 1, 1]));
      const x = a => (a - .5) * trav;
      P('แท่งเฟืองสะพาน', rack, C.hot, a => T(x(a), -r - .05, Z), { ex: [0, -30, 12] });
      P('เฟืองกลม', U(gear(z, m, g, { bl: c, bore: bore(k), holes: 0 }), grip(r * .62, 0, g, 14, 3)), C.lime, a => T(0, 0, Z).rz(90 + 180 / z + 180 * 0 - 180 + x(a) / r / D2R), { ex: [0, 0, 30] });
      P('ฝาครอบแกน', S(slab(circ(5.4), 4.4, 1.2, 0, 0), cyl(4 * .62 + k.q, 3.4, -.1)), C.yellow, T(0, 0, capZ(t, g, k)), { ex: [0, 0, 56], pr: M().rx(180) });
    },
  },
  {
    id: 'worm-drive', name: 'เฟืองหนอน', desc: 'หมุนหนอนหนึ่งรอบ เฟืองขยับหนึ่งฟัน ทดรอบได้เยอะและไม่หมุนย้อนกลับเอง',
    params: [cnt('z', 'ฟันเฟือง', 16, 32, 24, 'ฟัน'), num('g', 'หนาเฟือง', 6, 10, 8)],
    motion: spin('หมุนหนอน', 12, 2160),
    info: v => `อัตราทด ${v.z} : 1`,
    build({ z, g }, k, P) {
      const m = 2, c = k.c, R = pr(z, m), rw = 8, p = PI * m, a = R + rw + .1, t = 5, zc = t + 11, lam = m / (2 * rw), tw = g * lam / R / D2R, ro = rw + .95 * m;
      const bl = c, w0 = p / 4 - bl / 2, kk = Math.tan(25 * D2R);
      const wcs = poly(range(120).map(i => { const u = Math.abs((i / 120 + .5) % 1 - .5) * p, r = rw + Math.max(-1.22 * m, Math.min(.95 * m, (w0 - u) / kk)); return [r * cos(i * 3), r * sin(i * 3)]; }));
      const Lw = Math.min(2 * R * .8, 40), y0 = -Lw / 2, bot = Math.min(-R - 12, y0 - 18.5), tabw = a;
      const top = Lw / 2 + 2, brk = (y, h) => mv(H(box(2 * ro + 9, h, zc + ro * .72 - 1, 1), box(2 * ro + 7, h - .6, zc + ro * .72)), a, y);
      const jr = 4.5, topR = ro + c;
      const panel = U(slab(H2(circ(R * .6 + 5), rect(a * 1.4, 6, 2, a * .35, bot + 11), rect(2 * ro + 9, top + 1 - bot, 3, a, (top + 17 + bot) / 2)), t, .8), box(tabw, 12, t).translate([a * .4, bot + 6, 0]), mv(cyl(8, zc - g / 2 - t - .3 + .01, t - .01), 0, 0), mv(U(cyl(4, g + .6 + 2 * c + .02, 0), cyl(2.5, g + 3.8 + 2 * c, 0)), 0, 0, zc - g / 2 - .3 - .01), brk(-Lw / 2 - 6, 8), brk(top + 4.5, 8));
      P('แผงยึด', S(panel, cylY(jr + c, 20, a, -Lw / 2 - 6, zc), cylY(topR, 9, a, top + 4.5, zc)), C.sky, 0, {});
      P('ฐานตั้ง', stand(k, a + R * .5 + 24, 56, tabw, t, 10), C.yellow, standAt(a * .4, bot, t, 10), { ex: [0, -34, 0] });
      const worm = U(ext(wcs, Lw, 0, { twist: Lw / p * 360, div: Math.ceil(Lw / p * 30) }), cyl(jr, 10.4, -10.3), cyl(ro, 11.2 + 1, Lw), box(sqSide(12), sqSide(12), 8, 0, Lw + 12));
      P('หนอน', S(worm, box(99, 99, 9, 0, -10.3 - 9)), C.hot, q => T(a, y0, zc).rx(-90).rz(q), { ex: [0, 60, 0], pr: M().rx(0) });
      P('เฟืองตาม', gear(z, m, g, { bl: c, helix: tw, bore: bore(k), spokes: z > 21 ? 5 : 0, hub: 8, sw: 4 }), C.lime, q => T(0, 0, zc - g / 2).rz(180 / z + y0 / R / D2R + (180 - q) / z - tw / 2), { ex: [0, 0, 26] });
      P('ฝาครอบแกน', S(slab(circ(6), 4.4, 1.2, 0, 0), cyl(2.5 + k.q, 3.4, -.1)), C.yellow, T(0, 0, zc + g / 2 + .3 + 2 * c + .02), { ex: [0, 0, 46], pr: M().rx(180) });
      P('มือหมุน', crank(k, 12, 20, 12), C.orange, q => T(a, y0 + Lw + 12.3, zc).rx(-90).rz(q), { ex: [0, 90, 0] });
      return UP(bot);
    },
  },
  {
    id: 'geneva', name: 'กลไกเจนีวา', desc: 'หมุนต่อเนื่องแต่ล้อขยับทีละจังหวะ กลไกเดียวกับที่เลื่อนฟิล์มในเครื่องฉายหนัง',
    params: [cnt('n', 'จำนวนจังหวะ', 4, 8, 5, 'ร่อง'), num('C0', 'ระยะแกน', 46, 80, 56), num('g', 'หนาล้อ', 5, 10, 6)],
    motion: spin('หมุนมือจับ', 4, 1440),
    info: v => `หมุน ${v.n} รอบ ล้อครบ 1 รอบ`,
    build({ n, C0, g }, k, P) {
      const c = k.c, be = 180 / n, a = C0 * sin(be), b = C0 * cos(be), pr0 = Math.min(3, a * .12 + .6), t = 4, pt = 4;
      const rl = a - pr0 - 2, x1 = -C0 / 2, x2 = C0 / 2, Z = t + BOSS + c * .6, slotL = C0 - a - pr0 - 1.5;
      const wcs = D2(circ(b), range(n).map(i => H2(circ(pr0 + c, slotL + pr0 + 1), circ(pr0 + c, b + 9)).rotate(i * 360 / n)), range(n).map(i => circ(rl + c, C0, 0).rotate(be + i * 360 / n)));
      // ท่าพัก: ร่องโค้งหันหาล้อขับ
      P('ฐาน', U(slab(H2(circ(rl * .8 + 8, x1, 0), circ(b * .7, x2, 0)), t, .8), post(x1, 0, t, pt + g + 1, k), post(x2, 0, t, g + 1, k, 4, BOSS + pt)), C.white);
      const lock = D2(circ(rl), circ(b + 1.2, C0, 0));
      const drv = S(U(slab(H2(circ(rl), circ(pr0 + 3.4, a, 0)), pt, 0, 0, .6), ext(lock, g + 1, pt - .01), mv(cyl(pr0, g + 1, pt - .01), a, 0), grip(-rl * .62, 0, pt + g + .9, 12, Math.min(3.4, rl * .2))), bore(k));
      P('ล้อขับ', drv, C.hot, th => T(x1, 0, Z).rz(th), { ex: [0, 0, 24] });
      const psi = th => { const N = Math.floor((th + 180) / 360), al = th - N * 360, lim = 90 - be; let w; if (Math.abs(al) < lim) w = Math.atan2(a * sin(al), C0 - a * cos(al)) / D2R; else w = Math.sign(al) * be; return 180 - (w + N * 2 * be); };
      P('ล้อเจนีวา', S(slab(wcs, g, .5, 0, .5), bore(k), range(n).map(i => ext(star(5, 3.4, 1.5, 0), 9, g - .8).translate([b * .62, 0, 0]).rotate([0, 0, be + i * 360 / n]))), C.yellow, th => T(x2, 0, Z + pt + .4).rz(psi(th)), { ex: [0, 0, 44] });
      P('ฝาครอบแกน', S(slab(circ(5.6), 4.4, 1.2, 0, 0), cyl(4 * .62 + k.q, 3.4, -.1)), C.sky, 0, { inst: [T(x1, 0, capZ(t, pt + g + 1, k)), T(x2, 0, capZ(t, g + 1, k, BOSS + pt))], ex: [0, 0, 66], pr: M().rx(180) });
    },
  },
  {
    id: 'bevel-pair', name: 'เฟืองดอกจอก', desc: 'เปลี่ยนทิศการหมุน 90 องศาเหมือนในสว่านมือ หมุนด้านข้างให้จานบนหมุนตาม',
    params: [cnt('z1', 'ฟันจานนอน', 18, 26, 24, 'ฟัน'), cnt('z2', 'ฟันล้อขับ', 12, 20, 14, 'ฟัน')],
    motion: spin('หมุนมือหมุน', 5, 720),
    info: v => `อัตราทด ${(v.z1 / v.z2).toFixed(2)} : 1`,
    build({ z1, z2 }, k, P) {
      const m = 2.25, c = k.c, w = 9, G1 = bevel(z1, z2, m, w, { bl: c * 3, ded: 1.5 }), G2 = bevel(z2, z1, m, w, { bl: c * 3, add: .82 }), r1 = pr(z1, m), r2 = pr(z2, m), t = 4;
      // ยอดกรวยร่วมอยู่ที่ (0,0,zA)
      const hubz = Math.max(6, r2 + 4 - t - 1), z0 = t + hubz, zA = z0 + r2, gx = r1; // ฐานเฟือง 2 อยู่ที่ x = r1 หันเข้าหา 0
      const d = 9, wallx = r1 + 5 + c, wt = 9;
      const base = U(slab(H2(circ(r1 * .8), rect(wt + 10, r2 * 2 + 6, 3, wallx + wt / 2, 0)), t, .8), mv(U(cyl(7, hubz + .01 - 4, t - .01), cyl(4, hubz + G1.h + 2 * c, t - .01), cyl(2.5, hubz + G1.h + 2 * c + 3.2, t - .01)), 0, 0), S(rot(slab(H2(circ(d / 2 + 5, 0, zA), rect(r2 * 1.7, 1, 0, 0, t)), wt, .8, 0, .8), 90, 0, 90).translate([wallx, 0, 0])));
      P('ฐาน', S(base, cylX(d / 2 + c, 60, wallx, 0, zA)), C.white);
      P('จานเฟือง', S(U(G1.solid, cyl(r1 - 1.3 * m, 4, -4 + .01)), bore(k)), C.sky, a => T(0, 0, z0 + .25).rz(((a + 180) * z2 - 180) / z1), { ex: [0, 0, 30] });
      const sh = U(G2.solid, cyl(r2 * .8, 5.01, -5), cyl(d / 2, wt + 2 * c + .01 + .4, -5 - wt - 2 * c - .4), box(sqSide(d), sqSide(d), 6 + .01, 0, -5 - wt - 2 * c - 6.4));
      // แกน z ของเฟือง 2 ชี้ไป -x
      P('ล้อขับ', sh, C.orange, a => T(gx + .15, 0, zA).ry(-90).rz(-a), { ex: [30, 0, 16], pr: M().rx(180), sup: 'พิมพ์ตั้งโดยเอาปลายเพลาลง ใส่ brim' });
      P('มือหมุน', crank(k, d, Math.max(18, r2 * .9), 13), C.hot, a => T(gx + 5 + wt + 2 * c + .6 + .15, 0, zA).ry(90).rz(a), { ex: [62, 0, 0] });
      P('ฝาครอบแกน', S(slab(star(8, 8, 6), 4.6, 1.2, 0, 0), cyl(2.5 + k.q, 3.4, -.1)), C.yellow, T(0, 0, z0 + G1.h + 2 * c + .02), { ex: [0, 0, 56], pr: M().rx(180) });
    },
  },
];
