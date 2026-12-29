// เคอร์เนลขึ้นรูปทรงตัน: ครอบ manifold-3d ด้วยคำสั่งสั้น ๆ ที่ใช้เขียนโมเดลทุกตัว
// หน่วยเป็นมิลลิเมตร แกน z ชี้ขึ้น มุมเป็นองศา
let Mf, CS, reg = [];
export const PI = Math.PI, D2R = PI / 180;
export const sin = d => Math.sin(d * D2R), cos = d => Math.cos(d * D2R);
export const lerp = (a, b, t) => a + (b - a) * t;
export const range = n => Array.from({ length: n }, (_, i) => i);

export function initKernel(wasm) {
  Mf = wasm.Manifold; CS = wasm.CrossSection;
  // Mf.prototype เป็นตัวห่อ ต้องแก้ที่ต้นแบบจริงของวัตถุ ไม่อย่างนั้นหน่วยความจำรั่วทุกครั้งที่ปรับค่า
  const o3 = Mf.cube([1, 1, 1]), o2 = CS.square([1, 1]), p3 = Object.getPrototypeOf(o3), p2 = Object.getPrototypeOf(o2); o3.delete(); o2.delete();
  // manifold-3d ไม่คืนหน่วยความจำของเส้นขอบหลัง extrude/revolve จึงต้องลบเอง
  const tp = p2._ToPolygons; let last; p2._ToPolygons = function () { return last = tp.call(this); };
  for (const n of ['extrude', 'revolve']) { const f = p2[n]; p2[n] = function (...a) { const r = f.apply(this, a); last.delete(); return r; }; }
  const track = (o, names) => names.forEach(n => {
    const f = o[n]; if (!f) return;
    o[n] = function (...a) { const r = f.apply(this, a); Array.isArray(r) ? reg.push(...r) : reg.push(r); return r; };
  });
  track(Mf, ['cube', 'cylinder', 'sphere', 'extrude', 'revolve', 'union', 'difference', 'intersection', 'hull', 'ofMesh']);
  track(p3, ['add', 'subtract', 'intersect', 'decompose', 'warp', 'transform', 'translate', 'rotate', 'scale', 'mirror', 'refine', 'refineToLength', 'simplify', 'trimByPlane', 'hull', 'slice', 'project']);
  track(CS, ['square', 'circle', 'union', 'difference', 'intersection', 'ofPolygons', 'hull']);
  track(p2, ['add', 'subtract', 'intersect', 'transform', 'translate', 'rotate', 'scale', 'mirror', 'offset', 'hull', 'simplify', 'decompose', 'extrude', 'revolve']);
}
export function freeAll() { for (const o of reg) { try { o.delete(); } catch { /* ถูกลบแล้ว */ } } reg = []; }

// ---------- เมทริกซ์แบบต่อโซ่ (คูณทางขวา) ----------
export class M4 {
  constructor(a) { this.a = a || [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
  mul(m) {
    const a = this.a, b = m.a || m, r = new Array(16);
    for (let c = 0; c < 4; c++) for (let i = 0; i < 4; i++) r[c * 4 + i] = a[i] * b[c * 4] + a[4 + i] * b[c * 4 + 1] + a[8 + i] * b[c * 4 + 2] + a[12 + i] * b[c * 4 + 3];
    return new M4(r);
  }
  t(x, y = 0, z = 0) { return this.mul([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]); }
  rx(d) { const c = cos(d), s = sin(d); return this.mul([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); }
  ry(d) { const c = cos(d), s = sin(d); return this.mul([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); }
  rz(d) { const c = cos(d), s = sin(d); return this.mul([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
  s(k) { return this.mul([k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1]); }
  p(x, y, z) { const a = this.a; return [a[0] * x + a[4] * y + a[8] * z + a[12], a[1] * x + a[5] * y + a[9] * z + a[13], a[2] * x + a[6] * y + a[10] * z + a[14]]; }
}
export const M = () => new M4();
export const T = (x, y, z) => M().t(x, y, z);

// ---------- 2 มิติ ----------
const SEG = r => Math.max(16, Math.min(96, Math.round(Math.sqrt(Math.abs(r)) * 14 / 4) * 4));
export const circ = (r, x = 0, y = 0, n) => { const c = CS.circle(r, n || SEG(r)); return x || y ? c.translate(x, y) : c; };
export const rect = (w, h, r = 0, x = 0, y = 0) => {
  let c;
  r = Math.min(r, w / 2 - .01, h / 2 - .01);
  if (r > 0.05) c = CS.hull([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => circ(r, i * (w / 2 - r), j * (h / 2 - r), Math.max(16, SEG(r)))));
  else c = CS.square([w, h], true);
  return x || y ? c.translate(x, y) : c;
};
export const poly = pts => CS.ofPolygons([pts], 'NonZero');
export const polys = p => CS.ofPolygons(p, 'EvenOdd');
export const ngon = (n, r, rot = 0) => poly(range(n).map(i => [r * cos(rot + i * 360 / n), r * sin(rot + i * 360 / n)]));
export const star = (n, r, r2, rot = 90) => poly(range(n * 2).map(i => { const q = i % 2 ? r2 : r, a = rot + i * 180 / n; return [q * cos(a), q * sin(a)]; }));
export const U2 = (...c) => CS.union(c.flat(4).filter(Boolean));
export const D2 = (a, ...c) => CS.difference([a, ...c.flat(4).filter(Boolean)]);
export const I2 = (...c) => CS.intersection(c.flat(4));
export const H2 = (...c) => CS.hull(c.flat(4));
export const slot = (x1, y1, x2, y2, r) => H2(circ(r, x1, y1), circ(r, x2, y2));
export const sector = (r, a0, a1) => poly([[0, 0], ...range(25).map(i => { const a = lerp(a0, a1, i / 24); return [r * cos(a), r * sin(a)]; })]);
// เส้นโค้งผ่านจุด (Catmull-Rom ปิด) สำหรับโครงรูปตัวละคร
export const blob = (pts, n = 8) => poly(pts.flatMap((_, i) => {
  const L = pts.length, [a, b, c, d] = [-1, 0, 1, 2].map(k => pts[(i + k + L) % L]);
  return range(n).map(j => { const t = j / n; return [0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)); });
}));

// ---------- 3 มิติ ----------
export const ext = (cs, h, z = 0, o = {}) => { const m = cs.extrude(h, o.div || 0, o.twist || 0, [o.top ?? 1, o.top ?? 1]); return z ? m.translate([0, 0, z]) : m; };
// รีดพร้อมลบมุมขอบล่าง/บน f มม. (ทำให้งานปริ้นดูเนียนและลอกฐานง่าย)
export const slab = (cs, h, f = .6, z = 0, fb = f) => {
  const L = [];
  const n = 3;
  if (fb > 0) range(n).forEach(i => L.push(ext(cs.offset(-fb * (1 - i / n), 'Round', 2, 24), fb / n + .001, z + fb * i / n)));
  L.push(ext(cs, h - f - fb, z + fb));
  if (f > 0) range(n).forEach(i => L.push(ext(cs.offset(-f * (1 - cosq((i + 1) / n)), 'Round', 2, 24), f / n + .001, z + h - f + f * i / n - .001)));
  return U(L);
};
const cosq = t => Math.sqrt(Math.max(0, 1 - t * t * .98));
export const box = (w, d, h, r = 0, z = 0) => ext(rect(w, d, r), h, z);
export const cyl = (r, h, z = 0, r2 = r, n) => { const m = Mf.cylinder(h, r, r2, n || SEG(Math.max(r, r2))); return z ? m.translate([0, 0, z]) : m; };
export const tube = (R, r, h, z = 0) => ext(D2(circ(R), circ(r)), h, z);
export const sph = (r, x = 0, y = 0, z = 0, n) => Mf.sphere(r, n || Math.min(64, SEG(r) + 8)).translate([x, y, z]);
export const ell = (a, b, c, x = 0, y = 0, z = 0) => Mf.sphere(1, 56).scale([a, b, c]).translate([x, y, z]);
export const rev = (pts, n = 72) => poly(pts).revolve(n);
export const revc = (cs, n = 72) => cs.revolve(n);
export const U = (...m) => { m = m.flat(3).filter(Boolean); return m.length === 1 ? m[0] : Mf.union(m); };
export const S = (a, ...m) => { m = m.flat(3).filter(Boolean); return m.length ? Mf.difference([a, ...m]) : a; };
export const I = (...m) => Mf.intersection(m.flat(3));
export const H = (...m) => Mf.hull(m.flat(3));
export const mv = (m, x = 0, y = 0, z = 0) => (Array.isArray(m) ? U(m) : m).translate([x, y, z]);
export const rot = (m, x = 0, y = 0, z = 0) => m.rotate([x, y, z]);
export const at = (m, mat) => m.transform(mat.a);
export const mir = (m, ax = [1, 0, 0]) => m.mirror(ax);
export const ring = (n, f, r = 0, a0 = 0) => range(n).map(i => at(typeof f === 'function' ? f(i) : f, M().rz(a0 + i * 360 / n).t(r)));
// ทรงกลมตัดฐานแบน
export const dome = (r, h = r, z = 0) => { const n = 14; return rev([[0, 0], ...range(n + 1).map(i => [r * cos(i * 90 / n), h * sin(i * 90 / n)])]).translate([0, 0, z]); };
// ทรงกระบอกแนวนอนตามแกน x หรือ y
export const cylX = (r, L, x = 0, y = 0, z = 0) => rot(cyl(r, L, -L / 2), 0, 90, 0).translate([x, y, z]);
export const cylY = (r, L, x = 0, y = 0, z = 0) => rot(cyl(r, L, -L / 2), 90, 0, 0).translate([x, y, z]);
export const bar = (p, q, r, r2 = r) => H(sph(r, ...p, 24), sph(r2, ...q, 24));

// ---------- เกลียว ----------
const threadCS = (R, depth, starts) => poly(range(96).map(i => {
  const u = (i / 96 * starts) % 1, v = Math.abs(u * 2 - 1); // 0..1 สันถึงร่อง
  return (r => [r * cos(i * 3.75), r * sin(i * 3.75)])(R - depth + depth * Math.min(1, Math.max(0, v * 1.7 - .35)));
}));
// off = ระยะเผื่อ (ใช้ค่าบวกตอนเจาะเกลียวตัวเมีย)
export const screw = (R, pitch, depth, h, { starts = 1, off = 0, z = 0 } = {}) => {
  let c = threadCS(R, depth, starts); if (off) c = c.offset(off, 'Round', 2, 24);
  const tw = h / (pitch * starts) * 360;
  return ext(c, h, z, { div: Math.max(4, Math.ceil(Math.abs(tw) / 9)), twist: tw });
};

// ---------- เฟืองอินโวลูต มุมกด 25 องศา ฟันซี่แรกชี้ไปทาง +x ----------
const PA = 25, inv = t => Math.tan(t) - t;
export function gearCS(z, m, { bl = 0, add = .95, ded = 1.22, grow = 0 } = {}) {
  const r = m * z / 2, rb = r * cos(PA), ra = r + add * m + grow, rf = r - ded * m + grow;
  const half = PI / (2 * z) + inv(PA * D2R) - (bl - 2 * grow) / (2 * r); // ครึ่งมุมฟันที่วงฐาน
  const N = 7, side = [], pts = [];
  const rs = Math.max(rb, rf + .001);
  if (rf < rb) side.push([rf, half + .25 * Math.min(.06, 1 / z)]);
  for (let i = 0; i <= N; i++) { const q = lerp(rs, ra, i / N); side.push([q, half - inv(Math.acos(Math.min(1, rb / q)))]); }
  for (let k = 0; k < z; k++) {
    const c = k * 2 * PI / z;
    side.forEach(([q, h]) => pts.push([q * Math.cos(c - h), q * Math.sin(c - h)]));
    [...side].reverse().forEach(([q, h]) => pts.push([q * Math.cos(c + h), q * Math.sin(c + h)]));
  }
  return poly(pts);
}
export const pr = (z, m) => z * m / 2; // รัศมีวงพิตช์
// เฟืองตัน: helix = มุมบิดรวม(องศา), her = ก้างปลา
export function gear(z, m, h, o = {}) {
  const c = gearCS(z, m, o); let g;
  if (o.her) { const t = o.her; g = U(ext(c, h / 2 + .001, 0, { twist: t, div: 6 }), ext(c.rotate(t), h / 2, h / 2, { twist: -t, div: 6 })); }
  else if (o.helix) g = ext(c, h, 0, { twist: o.helix, div: 10 });
  else g = ext(c, h);
  const cuts = [];
  if (o.spokes) { // เจาะลายซี่ล้อ
    const ri = o.hub, ro = pr(z, m) - m * 2.6;
    if (ro - ri > 3) cuts.push(ext(D2(D2(circ(ro), circ(ri)), range(o.spokes).map(i => rect(ro, o.sw || 3.2, 0, ro / 2, 0).rotate(i * 360 / o.spokes))), h + 2, -1));
  } else if (o.holes) { const ri = o.hub || 5, ro = pr(z, m) - m * 2.4, q = Math.min((ro - ri) / 2 * .8, (ro + ri) / 2 * sin(180 / o.holes) * .8); if (q > 1.2) cuts.push(ring(o.holes, cyl(q, h + 2, -1), (ro + ri) / 2, 180 / o.holes)); }
  if (o.bore) cuts.push(o.bore);
  return S(g, cuts);
}
// เฟืองวงใน: ร่องฟันแรกชี้ +x
export const ringGear = (z, m, h, R, { bl = 0, her = 0 } = {}) => {
  const c = gearCS(z, m, { bl: -bl, add: 1.1, ded: 1.0 });
  const cut = her ? U(ext(c, h / 2 + .001, 0, { twist: her, div: 6 }), ext(c.rotate(her), h / 2, h / 2, { twist: -her, div: 6 })) : ext(c, h + .2, -.1);
  return S(cyl(R, h), cut);
};
// มุมของเฟืองตัวที่สองซึ่งขบกับตัวแรกในทิศ phi
export const mesh = (th1, z1, z2, phi) => phi + 180 + 180 / z2 - (th1 - phi) * z1 / z2;
export const meshRing = (th1, z1, z2, phi) => phi + (th1 - phi) * z1 / z2;
// เฟืองสะพาน n ฟัน ยาวตาม x ฟันชี้ +y เส้นพิตช์ที่ y=0 กลางฟันแรกที่ x=0
export const rackCS = (n, m, back, { bl = 0 } = {}) => {
  const p = PI * m, a = .95 * m, d = 1.22 * m, k = Math.tan(PA * D2R), w = p / 4 - bl / 2;
  const pts = [[-p / 2, -d - back], [n * p - p / 2, -d - back]];
  for (let i = n - 1; i >= 0; i--) { const c = i * p; pts.push([c + w + k * d, -d], [c + w - k * a, a], [c - w + k * a, a], [c - w - k * d, -d]); }
  return poly(pts);
};
// ฟันเฟืองดอกจอกโดยประมาณ (Tredgold) สอบเข้าหายอดกรวย
export const bevel = (z1, z2, m, w, o = {}) => {
  const r = m * z1 / 2, dl = Math.atan2(z1, z2), R = r / Math.sin(dl), k = (R - w) / R, h = w * Math.cos(dl);
  return { solid: ext(gearCS(z1, m, o), h, 0, { top: k }), h, apex: r / Math.tan(dl) };
};

// ---------- ชิ้นส่วนมาตรฐาน ----------
export const sqSide = d => d * .72; // ด้านของปลายเพลาสี่เหลี่ยมที่ลอดผ่านรูกลมได้
export const sqHole = (d, press, h, z = -1) => box(sqSide(d) + 2 * press, sqSide(d) + 2 * press, h, 0, z);
// หน้ายิ้ม ตา: หมุดปลายโดม ปริ้นตั้ง
export const eye = (r, peg, L) => U(cyl(peg, L + .01), dome(r, r * .7, L));
export const hexCS = (af) => ngon(6, af / 2 / cos(30), 30);
// พื้นผิวมือจับ
export const knurl = (r, h, n = 18, d = .7, z = 0) => slab(poly(range(n * 6).map(i => { const q = r - d * (.5 + .5 * cos(i * 60)); return [q * cos(i * 60 / n), q * sin(i * 60 / n)]; })), h, .8, z);

// ---------- ตัวอักษร: แคนวาส -> เส้นขอบ (รองรับไทย/อีโมจิขาวดำ) ----------
let rasterText = null;
export const setTextRaster = f => { rasterText = f; };
// คืน CrossSection จัดกลาง กว้างไม่เกิน w สูงไม่เกิน h
export function text(str, w, h) {
  str = (str || '').trim(); if (!str) return null;
  if (!rasterText) return rect(Math.min(w, str.length * h * .6), h * .5);
  const r = rasterText(str); if (!r) return null;
  const { data, W, H: Hh } = r, g = (x, y) => (x < 0 || y < 0 || x >= W || y >= Hh) ? 0 : data[y * W + x] / 255;
  // marching squares
  const next = new Map(), key = (x, y) => x.toFixed(3) + ',' + y.toFixed(3), P = {};
  const add = (a, b) => { const k = key(...a); P[k] = a; P[key(...b)] = b; next.has(k) ? next.get(k).push(key(...b)) : next.set(k, [key(...b)]); };
  for (let y = -1; y < Hh; y++) for (let x = -1; x < W; x++) {
    const a = g(x, y), b = g(x + 1, y), c = g(x + 1, y + 1), d = g(x, y + 1), i = (a > .5) | (b > .5) << 1 | (c > .5) << 2 | (d > .5) << 3;
    if (!i || i === 15) continue;
    const f = (p, q) => Math.min(.98, Math.max(.02, (.5 - p) / (q - p)));
    const t = [x + f(a, b), y], R = [x + 1, y + f(b, c)], B = [x + f(d, c), y + 1], L = [x, y + f(a, d)];
    ({ 1: () => add(L, t), 2: () => add(t, R), 3: () => add(L, R), 4: () => add(R, B), 5: () => { add(L, t); add(R, B); }, 6: () => add(t, B), 7: () => add(L, B), 8: () => add(B, L), 9: () => add(B, t), 10: () => { add(t, R); add(B, L); }, 11: () => add(B, R), 12: () => add(R, L), 13: () => add(R, t), 14: () => add(t, L) })[i]();
  }
  const loops = [];
  while (next.size) { const s = next.keys().next().value; let k = s; const L = []; for (; ;) { const n = next.get(k); if (!n) break; L.push(P[k]); const q = n.pop(); if (!n.length) next.delete(k); k = q; if (k === s) break; } if (L.length > 5) loops.push(L.map(([x, y]) => [x, -y])); }
  if (!loops.length) return null;
  let cs = polys(loops).simplify(.35); const bb = cs.bounds(), bw = bb.max[0] - bb.min[0], bh = bb.max[1] - bb.min[1], k = Math.min(w / bw, h / bh);
  return cs.translate(-(bb.min[0] + bw / 2), -(bb.min[1] + bh / 2)).scale(k);
}

// ---------- ผู้สร้างโมเดล ----------
/* build(p, k) คืนรายการชิ้นส่วน เขียนด้วยขนาดปกติ (สเกล 1)
   k.c = ระยะเผื่อหมุน/เลื่อน ต่อข้าง, k.q = ระยะเผื่อสวมแน่น ต่อข้าง ทั้งคู่หารสเกลไว้แล้ว
   P(ชื่อ, ทรงตัน, สี, ท่า, {ex: ระยะระเบิด, pr: เมทริกซ์ท่าปริ้น, inst: [ท่า...], g: เฉพาะโชว์}) */
export function buildModel(def, vals, { scale = 1, clearance = .25 } = {}) {
  const parts = [];
  const k = { c: clearance / scale, q: clearance * .32 / scale, scale };
  const P = (name, solid, color, pose, o = {}) => {
    const inst = o.inst || [pose || M()];
    parts.push({ name, solid, color, inst: inst.map(f => typeof f === 'function' ? f : () => f), ex: o.ex, pr: o.pr || M(), loose: o.loose, sup: o.sup, tag: o.tag, pip: o.pip, exs: o.exs, exi: o.exi, exr: o.exr });
  };
  const root = def.build(vals, k, P) || M();
  return { parts, root, k };
}
export const meshOf = (solid, scale = 1, pre) => {
  let m = pre ? solid.transform(pre.a) : solid; if (scale !== 1) m = m.scale(scale);
  const g = m.getMesh(); const r = { v: g.vertProperties.slice(), n: g.numProp, t: g.triVerts.slice() };
  if (r.n !== 3) { const v = new Float32Array(r.v.length / r.n * 3); for (let i = 0; i < v.length / 3; i++) for (let j = 0; j < 3; j++) v[i * 3 + j] = r.v[i * r.n + j]; r.v = v; r.n = 3; }
  return r;
};
