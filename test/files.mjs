// ตรวจไฟล์ส่งออกของทุกโมเดล: ผิวปิด อยู่ในฐาน ไม่ทับกัน จำนวนครบ
import Module from 'manifold-3d'; import { initKernel, buildModel, freeAll } from '../src/core/kernel.js'; import { MODELS } from '../src/models/index.js'; import { printItems, pack, threeMF, stl, mergeMesh } from '../src/core/export.js'; import zlib from 'zlib';
const w = await Module(); w.setup(); initKernel(w); let bad = 0, n = 0; const sh = +(process.env.SHARD || 0), N = +(process.env.N || 1);
const closed = (t, key) => { const e = new Map(); for (let i = 0; i < t.length; i += 3) for (let j = 0; j < 3; j++) { const a = key(t[i + j]), b = key(t[i + (j + 1) % 3]); if (a === b) continue; const k = a < b ? a + '_' + b : b + '_' + a; e.set(k, (e.get(k) || 0) + (a < b ? 1 : -1)); } return [...e.values()].filter(x => x).length; };
for (const [mi, m] of MODELS.entries()) {
  if (mi % N !== sh) continue; const mod = buildModel(m, Object.fromEntries(m.params.map(p => [p.k, p.d]))), it = printItems(mod), pl = pack(it, 220), er = []; n++;
  if (pl.big.length) er.push('ใหญ่เกิน ' + pl.big.map(i => i.name)); const cnt = pl.reduce((a, p) => a + p.items.length, 0), want = it.reduce((a, i) => a + i.qty, 0); if (cnt !== want) er.push('จำนวน ' + cnt + '/' + want);
  for (const p of pl) {
    p.items.forEach((a, i) => { if (a.x < 0 || a.y < 0 || a.x + a.w > 220 || a.y + a.d > 220) er.push('หลุดฐาน ' + a.it.name); p.items.slice(i + 1).forEach(b => { if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.d && b.y < a.y + a.d) er.push('ทับ ' + a.it.name + b.it.name); }); });
    const z = Buffer.from(await threeMF(p, i => ({ part: mod.parts[i].name, hex: mod.parts[i].color, name: 'x' }), m.name)); let o = z.lastIndexOf(Buffer.from('3D/3dmodel.model')); const cd = o - 46, off = z.readUInt32LE(cd + 42), cs = z.readUInt32LE(cd + 20), st = off + 30 + z.readUInt16LE(off + 26); const xml = zlib.inflateRawSync(z.subarray(st, st + cs)).toString();
    if (zlib.crc32 && zlib.crc32(xml) !== z.readUInt32LE(cd + 16)) er.push('crc'); if (/NaN|Infinity/.test(xml)) er.push('NaN');
    for (const ob of xml.matchAll(/<object id="(\d+)"[^>]*name="([^"]*)"[^>]*><mesh>(.*?)<\/mesh>/g)) { const t = [...ob[3].matchAll(/v1="(\d+)" v2="(\d+)" v3="(\d+)"/g)].flatMap(q => [+q[1], +q[2], +q[3]]), c = closed(t, x => x); if (c) er.push('3MF รั่ว ' + ob[2] + ' ' + c); }
    if ([...xml.matchAll(/<item /g)].length !== p.items.length) er.push('item');
  }
  for (const i of it) { const b = stl(mergeMesh(i.subs.map(s => s.mesh))), d = new DataView(b.buffer), t = [], id = new Map(); for (let q = 0; q < d.getUint32(80, true); q++) for (let j = 0; j < 3; j++) { const p = 84 + q * 50 + 12 + j * 12, k = [0, 4, 8].map(s => d.getFloat32(p + s, true)).join(); if (!id.has(k)) id.set(k, id.size); t.push(id.get(k)); } const c = closed(t, x => x); if (c) er.push('STL รั่ว ' + i.name + ' ' + c); }
  const ov = it.filter(i => !i.sup && !i.pip && i.over > 260).map(i => `${i.name} ${i.over | 0}`); console.log(er.length ? '✗' : '✓', m.id, pl.length + ' แผ่น', ov.length ? 'auto-sup: ' + ov.join(', ') : '', er.slice(0, 4).join(' | ')); if (er.length) bad++; freeAll();
}
console.log(n - bad + '/' + n);
