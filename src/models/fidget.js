import { M, T, S, U, H, I, box, cyl, tube, slab, ext, rect, circ, poly, ring, mv, rot, cylX, cylY, sph, gear, gearCS, mesh, pr, range, star, D2, U2, H2, I2, slot, sin, cos, PI, D2R, lerp, blob, knurl, dome, rev, revc, sector, at, ell, sqHole, sqSide, text, polys, ngon } from '../core/kernel.js';
import { C, num, cnt, spin, swing, txt, opt } from '../core/palette.js';
import { stub, lid, FL, post, cap, capZ, BOSS, grip, bore, link, peg } from '../core/kit.js';
const RAIN = [C.red, C.orange, C.yellow, C.lime, C.teal, C.sky, C.blue, C.purple, C.pink];
export default [
  {
    id: 'spinner', name: 'สปินเนอร์เฟือง', desc: 'เฟืองรอบนอกสามตัวหมุนสวนกับตัวกลางขณะสปินเนอร์หมุน แกนเป็นชิ้นปริ้นล้วน', view: [-20, 42],
    params: [cnt('n', 'จำนวนแฉก', 3, 4, 3, 'แฉก'), cnt('z', 'ฟันเฟืองนอก', 12, 18, 14, 'ฟัน')], motion: spin('ปั่น', 4, 1080),
    build({ n, z }, k, P) {
      const c = k.c, m = 1.5, zc = 18, g = 6, cr = m * (z + zc) / 2 + .05, t = 3, Z = t + .4;
      const arms = U2(circ(11), range(n).map(i => H2(circ(8), circ(8, cr, 0)).rotate(i * 360 / n))), pd = 9.6, sq = sqSide(pd);
      P('โครงล่าง', S(U(slab(arms, t, .8), cyl(8, .4, t - .01), ring(n, cyl(5, .4, t - .01), cr), ring(n, U(cyl(3, g + .8, t - .01), cyl(1.8, g + .8 + 2.6, t - .01)), cr)), cyl(pd / 2 + c, 99, -9)), C.dark, a => M().rz(a));
      const cg = a => T(0, 0, Z + .02).rz(0);
      P('เฟืองกลาง', S(gear(zc, m, g, { bl: c }), sqHole(pd, k.q, 99, -9)), C.yellow, cg, { ex: [0, 0, 18] });
      const cols = [C.hot, C.sky, C.lime, C.orange];
      range(n).forEach(i => P('เฟืองนอก ' + (i + 1), S(gear(z, m, g, { bl: c }), cyl(3 + c, 99, -9), ring(5, cyl(m * z * .075, 99, -9), m * z * .31)), cols[i], a => { const f = a + i * 360 / n; return T(cr * cos(f), cr * sin(f), Z + .02).rz(mesh(0, zc, z, f)); }, { ex: [0, 0, 18] }));
      P('โครงบน', S(U(slab(U2(circ(10), range(n).map(i => H2(circ(7), circ(7, cr, 0)).rotate(i * 360 / n))), t, .8, 0, 0)), ring(n, cyl(1.8 + k.q, 9, -1), cr), cyl(pd / 2 + c, 99, -9)), C.dark, a => T(0, 0, t + g + .82).rz(a), { ex: [0, 0, 38] });
      P('แป้นนิ้ว', U(slab(circ(10), 4, 1.2, 0, 1.2), cyl(pd / 2, t + .6, 3.99), box(sq, sq, g / 2 - .1, 0, t + 4.58)), C.white, 0, { inst: [T(0, 0, -4.3), T(0, 0, 2 * t + g + 5.14).rx(180)], ex: [0, 0, 0], exs: [-26, 56] });
    },
  },
  {
    id: 'gyro', name: 'ไจโรวงแหวน', desc: 'ปริ้นครั้งเดียวออกมาขยับได้เลย วงแหวนทรงกลมซ้อนกันล็อกกันเองแต่หมุนอิสระทุกทิศ', view: [-24, 34], still: 40,
    params: [cnt('n', 'จำนวนวง', 3, 6, 4, 'วง'), num('w', 'หนาแต่ละวง', 4, 8, 5), num('h', 'สูง', 10, 20, 14)], motion: spin('พลิกวง', 8, 360),
    build({ n, w, h }, k, P) {
      const gap = Math.max(.35, k.c * 1.5), r0 = h / 2 + 4;
      let ri = r0;
      const sl = (s) => I(s, box(999, 999, h, 0, -h / 2));
      P('แกนใน', S(sl(sph(ri, 0, 0, 0, 72)), cyl(3, 99, -50)), RAIN[2], a => T(0, 0, 0).rx(a * 3).rz(a), { ex: [0, 0, 0], pip: 1 });
      range(n).forEach(i => { const a0 = ri + gap, b = a0 + w; ri = b; P('วงแหวน ' + (i + 1), sl(S(i === n - 1 ? U(cyl(b, h, -h / 2, b, 96), mv(S(cyl(5, 5, -2.5), cyl(2.2, 9, -5)), b + 3, 0)) : sph(b, 0, 0, 0, 96), sph(a0, 0, 0, 0, 96))), RAIN[(i * 2 + 3) % 9], a => { const q = (n - 1 - i); return q ? M().rz(i * 37).rx(a * q).rz(-i * 37) : M(); }, { ex: [0, 0, (i + 1) * (h + 8)], pip: 1 }); });
      return T(0, 0, ri + 2);
    },
  },
  {
    id: 'soma', name: 'ลูกบาศก์โซมา', desc: 'ตัวต่อเจ็ดชิ้นประกอบเป็นลูกบาศก์ได้ 240 แบบ กดแยกชิ้นเพื่อดูเฉลยหนึ่งแบบ', view: [-32, 28], still: 0,
    params: [num('u', 'ขนาดช่อง', 12, 28, 18), num('f', 'ลบมุม', 0, 2, 1, .5)], motion: swing('ประกอบ', 6),
    build({ u, f }, k, P) {
      const g = k.c * .8;
      // เฉลย: ค้นหาแบบย้อนรอยครั้งเดียว
      const shapes = [[[0, 0, 0], [1, 0, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [2, 0, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [2, 0, 0], [1, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 1, 0], [2, 1, 0]], [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 0, 1]], [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]]];
      const sol = solveSoma(shapes);
      const names = ['ตัววี', 'ตัวแอล', 'ตัวที', 'ตัวแซด', 'ตัวบิดซ้าย', 'ตัวบิดขวา', 'สามแกน'];
      const cell = (cs) => { const b = (x, y, z, w, d, h) => box(w, d, h, 0).translate([x, y, z]); const q = u - 2 * g; return U(cs.map(([x, y, z]) => mv(slab(rect(q, q, f * 1.2), q, f, 0, f), x * u, y * u, z * u + g)), cs.flatMap((p, i) => cs.slice(i + 1).filter(r => Math.abs(p[0] - r[0]) + Math.abs(p[1] - r[1]) + Math.abs(p[2] - r[2]) === 1).map(r => { const m = [0, 1, 2].map(j => (p[j] + r[j]) / 2 * u), s = [0, 1, 2].map(j => p[j] !== r[j] ? u * .5 : q - 2 * f * 1.02); return b(m[0], m[1], m[2] + g + q / 2 - s[2] / 2, ...s); }))); };
      sol.forEach((cs, i) => {
        const mz = Math.min(...cs.map(q => q[2])), cx = cs.reduce((s, q) => s + q[0], 0) / cs.length - 1, cy = cs.reduce((s, q) => s + q[1], 0) / cs.length - 1, cz = avgZ(cs);
        const order = sol.order.indexOf(i), local = cs.map(q => [q[0] - 1, q[1] - 1, q[2]]);
        P(names[i], cell(local), RAIN[[0, 1, 2, 3, 5, 7, 8][i]], a => { const e = Math.max(0, Math.min(1, a * 7 - order)); const f = (p, q) => Math.max(0, Math.min(1, (e - p) / (q - p))), up = f(0, .3), o = f(.3, .7), dn = f(.7, 1), q = order * 51.43; return T((cos(q) * 4.6 - cx) * u * o, (sin(q) * 4.6 - cy) * u * o, u * (3.2 * up * (1 - dn) - mz * dn)); }, { ex: [cx * u * 1.6, cy * u * 1.6, cz * u * 1.5], pr: T(0, 0, 0) });
      });
    },
  },
  {
    id: 'hanoi', name: 'หอคอยฮานอย', desc: 'ย้ายจานทีละใบโดยห้ามวางใบใหญ่ทับใบเล็ก กดเล่นเพื่อดูวิธีแก้ที่สั้นที่สุด', view: [-22, 22], still: 1.02,
    params: [cnt('n', 'จำนวนจาน', 3, 7, 5, 'ใบ'), num('h', 'หนาจาน', 6, 12, 8)], motion: spin('ดูวิธีแก้', 24, 360), info: v => `แก้ได้ใน ${2 ** v.n - 1} ครั้ง`,
    build({ n, h }, k, P) {
      const c = k.c, rm = 9, dr = 3.4, R = rm + n * dr, px = R * 2 + 5, H0 = n * h + 14, t = 6;
      const fit = Math.min(1, 212 / (px * 2 + R * 2 + 12)); void fit;
      const L = px * 2 + R * 2 + 8, folded = L > 214;
      const pegx = folded ? [[-px / 2, -px * .433], [px / 2, -px * .433], [0, px * .433]] : [[-px, 0], [0, 0], [px, 0]];
      P('ฐาน', S(folded ? slab(H2(pegx.map(q => circ(R + 4, ...q))), t, 1.2) : slab(rect(L, R * 2 + 8, 12), t, 1.2), pegx.map(q => mv(cyl(4.5 + k.q, 9, 2), ...q))), C.dark);
      P('เสา', U(cyl(4.5, H0 + 4 - 4), sph(4.5, 0, 0, H0)).trimByPlane([0, 0, -1], -H0 - 3.4), C.white, 0, { inst: pegx.map(q => T(q[0], q[1], 2)), ex: [0, 0, 26] });
      const mvs = []; const go = (m, a, b, d) => { if (!m) return; go(m - 1, a, d, b); mvs.push([m - 1, a, b]); go(m - 1, d, b, a); }; go(n, 0, 2, 1);
      const states = [range(n).map(() => 0)]; mvs.forEach(([d, , b]) => { const s = [...states[states.length - 1]]; s[d] = b; states.push(s); });
      const lvl = (s, d) => range(n).filter(j => j > d && s[j] === s[d]).length;
      const pose = (d, a) => {
        let q = (((a % 360) + 360) % 360) / 340 * mvs.length; if (q >= mvs.length) q = mvs.length - .0001; const i = Math.floor(q), f = q - i, s = states[i], z = lv => t + .1 + lv * (h + .05);
        if (mvs[i][0] !== d) return [...pegx[s[d]], z(lvl(s, d))];
        const A = pegx[mvs[i][1]], B = pegx[mvs[i][2]], za = z(lvl(s, d)), zb = z(lvl(states[i + 1], d)), zt = H0 + 9;
        if (f < .3) return [...A, lerp(za, zt, f / .3)]; if (f < .7) { const u = (f - .3) / .4; return [lerp(A[0], B[0], u), lerp(A[1], B[1], u), zt + 6 * sin(u * 180)]; } return [...B, lerp(zt, zb, (f - .7) / .3)];
      };
      range(n).forEach(d => P('จาน ' + (d + 1), S(slab(circ(rm + (d + 1) * dr), h, Math.min(2.4, h * .3)), cyl(4.5 + c + .3, 99, -9)), RAIN[d], a => T(...pose(d, a)), { ex: [0, 0, 22 + (n - d) * 12] }));
    },
  },
  {
    id: 'iris', name: 'ม่านตากล้อง', desc: 'บิดวงแหวนแล้วใบมีดเปิดปิดพร้อมกันเหมือนรูรับแสงของเลนส์', view: [-20, 48], still: .35,
    params: [cnt('n', 'จำนวนใบ', 5, 7, 6, 'ใบ'), num('R', 'รัศมี', 34, 60, 42)], motion: swing('บิดวงแหวน', 3), info: v => `เปิดกว้างสุด ${(v.R * .84).toFixed(0)} มม.`,
    build({ n, R }, k, P) {
      // ใบมีดทุกใบอยู่ระนาบเดียวกัน เลื่อนตามแนวสัมผัสโดยขอบแนบกันตลอด
      const c = k.c, al = 360 / n, ro = R * .42, s = ro / cos(al / 2), r0 = ro + 5.5, bt = 3, pin = 2, kl = 7, t = 4.4, Zb = t + .1, Zr = Zb + bt + .25, rt = 3, top = Zr + rt + .3, sl = a => s * (1 - a) + .15;
      const end = Math.hypot(r0, s);
      // พิกัดใบ: x = แนวรัศมี y = แนวเลื่อน
      const blade = I2(sector(R * 2, -al / 2, al / 2).offset(-c * .5, 'Miter', 4), circ(R - .6), circ(R - .6, 0, -s - .15));
      const base = S(U(slab(circ(R + 5), t, .7), tube(R + 5, R, top - t, t - .01), ring(6, U(cyl(1.6, 2, top - .02)), R + 2.5)), cyl(ro + .5, 99, -9), ring(n, ext(slot(r0, -kl / 2 + 0, r0, s + kl / 2 + .3, pin + c), 9, t - 2.2), 0));
      P('ฐาน', base, C.dark);
      const bl = U(slab(blade, bt, .3, 0, .3), mv(cyl(pin, rt + .4, bt - .01), r0)), keyH = slot(0, -kl / 2 + pin, 0, kl / 2 - pin, pin - .1);
      range(n).forEach(i => P('ใบมีด ' + (i + 1), S(bl, mv(cyl(pin - .4 + k.q, 9, -1).intersect(box(9, 9, 2.6, 0, -1)), r0, 0)), RAIN[i % 9], a => T(0, 0, Zb).rz(i * al).t(0, sl(1 - a), 0), { ex: [0, 0, 22] }));
      P('ลิ่มนำทาง', U(ext(keyH, 1.9), cyl(pin - .4, 3.3)), C.white, 0, { inst: range(n).map(i => a => T(0, 0, Zb - 1.95).rz(i * al).t(r0, sl(1 - a), 0)), ex: [0, 0, 12] });
      const rr = a => Math.atan2(sl(1 - a), r0) / D2R;
      P('วงแหวนบิด', S(U(slab(circ(R - c), rt, .4), grip((ro + R - 5) / 2 * cos(al / 2) , (ro + R - 5) / 2 * sin(al / 2), rt, 9, 3)), cyl(ro + .5, 99, -9), ring(n, ext(slot(r0 - .4, 0, end + .5, 0, pin + c), 9, -1))), C.hot, a => T(0, 0, Zr).rz(rr(a)), { ex: [0, 0, 40] });
      P('วงแหวนล็อก', S(slab(circ(R + 5), 3, .8, 0, 0), cyl(R - 3, 99, -9), ring(6, cyl(1.6 + k.q, 2.3, -.1), R + 2.5)), C.yellow, T(0, 0, top + .02), { ex: [0, 0, 58], pr: FL });
    },
  },
  {
    id: 'lazy-tongs', name: 'มือยืดหด', desc: 'บีบด้ามแล้วแขนกากบาทยืดออกไปหนีบของไกล ๆ ข้อต่อทุกจุดเป็นหมุดปริ้นเอง', view: [-20, 44], still: .5,
    params: [cnt('n', 'จำนวนข้อ', 2, 5, 3, 'ข้อ'), num('L', 'ยาวแท่ง', 50, 90, 66)], motion: swing('บีบด้าม', 3), info: v => `ยืดได้ราว ${(v.n * v.L * sin(66) + 50).toFixed(0)} มม.`,
    build({ n, L }, k, P) {
      const c = k.c, t = 4, pin = 3, w = 6, h = L / 2, ang = a => lerp(28, 66, a); // มุมแท่งจากแนวขวาง
      // แท่งไขว้: ชั้นล่างเอียง + ชั้นบนเอียง - จุดไขว้ที่ y = (i+.5)*L*sin
      const holes = [0, h, L];
      const base = (hand, tip) => { let sh = slot(0, 0, L, 0, w); if (hand) sh = U2(sh, slot(-34, 0, 0, 0, w), D2(circ(12, -42, 0), circ(7.6, -42, 0))); if (tip) sh = U2(sh, slot(L, 0, L + 14, tip * 9, w - 1), slot(L + 14, tip * 9, L + 26, tip * 26, 4.4)); return sh; };
      const Ltop = holes.map(x => mv(cyl(pin + c, 99, -9), x)), sgn = [1, -1];
      const bars = (s, i) => { const hand = i === 0, tip = i === n - 1 ? s : 0; return S(slab(base(hand, tip), t, .6), Ltop); };
      const X = a => L * cos(ang(a)) / 2, Y = a => L * sin(ang(a));
      sgn.forEach((s, j) => range(n).forEach(i => P((j ? 'แท่งบน ' : 'แท่งล่าง ') + (i + 1), bars(s, i), j ? C.sky : (i % 2 ? C.yellow : C.hot), a => T(-s * X(a), i * Y(a), j * (t + .3)).rz(s > 0 ? ang(a) : 180 - ang(a)), { ex: [0, 0, j ? 22 : 0] })));
      // หมุดหัวแบนจากด้านล่าง ฝาปิดด้านบน
      const pts = [...range(n).map(i => a => [0, (i + .5) * Y(a)]), ...range(n - 1).flatMap(i => [-1, 1].map(s => a => [s * X(a), (i + 1) * Y(a)]))];
      const Lp = 2 * t + .3 + .3 + .2;
      P('หมุดข้อต่อ', U(slab(circ(5), 2, .4, 0, .5), mv(stub(0, 0, 0, pin, Lp), 0, 0, 1.99)), C.white, 0, { inst: pts.map(f => a => T(...f(a), -2.2)), ex: [0, 0, -22] });
      P('ฝาปิดหมุด', lid(k, pin), C.white, 0, { inst: pts.map(f => a => T(...f(a), Lp - .2 + .02)), ex: [0, 0, 44], pr: FL });
      return T(0, 0, 2.2);
    },
  },
  {
    id: 'maze', name: 'เขาวงกตลูกแก้ว', desc: 'เอียงถาดพาลูกบอลไปที่ดาว สุ่มเขาวงกตใหม่ได้ไม่ซ้ำ มีทางออกเสมอ', view: [-20, 46], still: 60,
    params: [cnt('n', 'จำนวนช่องต่อด้าน', 5, 10, 7, 'ช่อง'), num('u', 'ขนาดช่อง', 11, 18, 14), cnt('seed', 'เขาวงกตแบบที่', 1, 99, 8)], motion: spin('กลิ้งลูกบอล', 12, 360),
    build({ n, u, seed }, k, P) {
      let s = seed * 7919 + 17; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
      const open = new Set(), seen = new Set(['0,0']), st = [[0, 0]], K = (a, b) => [a, b].sort().join('|');
      while (st.length) { const [x, y] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => [x + i, y + j]).filter(([i, j]) => i >= 0 && j >= 0 && i < n && j < n && !seen.has(i + ',' + j)); if (!nb.length) { st.pop(); continue; } const q = nb[Math.floor(rnd() * nb.length)]; open.add(K(x + ',' + y, q + '')); seen.add(q + ''); st.push(q); }
      const prev = { '0,0': null }, Q = [[0, 0]]; while (Q.length) { const [x, y] = Q.shift(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = [x + i, y + j]; if (!(q + '' in prev) && open.has(K(x + ',' + y, q + ''))) { prev[q] = [x, y]; Q.push(q); } } }
      const path = []; for (let q = [n - 1, n - 1]; q; q = prev[q]) path.unshift(q);
      const w = 2, W = n * u + w, h = u * .62, t = 2.4, br = (u - w) / 2 - .9 - k.c, P0 = (x, y) => [(x - (n - 1) / 2) * u, (y - (n - 1) / 2) * u], walls = [];
      range(n).forEach(x => range(n).forEach(y => { const [a, b] = P0(x, y); if (x < n - 1 && !open.has(K(x + ',' + y, (x + 1) + ',' + y))) walls.push(rect(w, u + w, 0, a + u / 2, b)); if (y < n - 1 && !open.has(K(x + ',' + y, x + ',' + (y + 1)))) walls.push(rect(u + w, w, 0, a, b + u / 2)); }));
      const e = P0(n - 1, n - 1), o = P0(0, 0), W2 = W + 7;
      P('ถาด', S(U(slab(rect(W2, W2, 6), t + h + 1.6, .8), []), ext(rect(W + 1.2, W + 1.2, 1), 99, t)), C.purple);
      P('ผนังเขาวงกต', U(S(ext(rect(W + 1.2 - 2 * k.q, W + 1.2 - 2 * k.q, 1), 1.2), ext(star(5, u * .36, u * .16), 9, -1).translate([...e, 0]), mv(cyl(br * .5, 9, .6), ...o)), ext(U2(walls, D2(rect(W + 1.2 - 2 * k.q, W + 1.2 - 2 * k.q, 1), rect(W - 2 * w, W - 2 * w))), h, 1.19)), C.yellow, T(0, 0, t + .01), { ex: [0, 0, 24] });
      P('ลูกบอล', sph(br).trimByPlane([0, 0, 1], -br * .92), C.hot, a => { const f = Math.max(0, Math.min(1, ((((a % 360) + 360) % 360) - 8) / 330)) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), g = f - i, A = P0(...path[i]), B = P0(...path[i + 1]); return T(lerp(A[0], B[0], g), lerp(A[1], B[1], g), t + 1.2 + br * .92 + .05); }, { ex: [0, 0, 50] });
    },
  },
];
const avgZ = cs => cs.reduce((s, q) => s + q[2], 0) / cs.length;
let somaMemo;
function solveSoma(shapes) {
  if (somaMemo) return somaMemo;
  const R = [([x, y, z]) => [x, z, -y], ([x, y, z]) => [-y, x, z]];
  const all = sh => { const seen = new Map(), q = [sh]; while (q.length) { const s = q.pop(), mn = [0, 1, 2].map(i => Math.min(...s.map(p => p[i]))), nz = s.map(p => p.map((v, i) => v - mn[i])), key = nz.map(String).sort().join(';'); if (seen.has(key)) continue; seen.set(key, nz); R.forEach(f => q.push(nz.map(f))); } return [...seen.values()]; };
  const masks = shapes.map(sh => all(sh).flatMap(o => { const r = []; for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) { const p = o.map(q => [q[0] + x, q[1] + y, q[2] + z]); if (p.every(q => q.every(v => v < 3))) r.push([p.reduce((m, q) => m | 1 << (q[0] + 3 * q[1] + 9 * q[2]), 0), p]); } return r; }));
  const pick = Array(7), ord = [6, 4, 5, 3, 2, 1, 0];
  const go = (i, m) => { if (i === 7) { const left = new Set(range(7)), out = [], own = new Map(pick.flatMap((cs, a) => cs.map(q => [q + '', a]))); for (let g = 1; g;) { g = 0; for (const a of left) if (pick[a].every(([x, y, z]) => range(2 - z).every(d => { const o = own.get([x, y, z + d + 1] + ''); return o === a || !left.has(o); }))) { left.delete(a); out.push(a); g = 1; break; } } if (left.size) return false; pick.order = out; return true; } for (const [b, p] of masks[ord[i]]) if (!(m & b)) { pick[ord[i]] = p; if (go(i + 1, m | b)) return true; } return false; };
  go(0, 0); return somaMemo = pick;
}
