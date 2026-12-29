// จัดชิ้นงานลงฐานพิมพ์ และเขียนไฟล์ STL / 3MF / ZIP
import { M4, meshOf } from './kernel.js';
const enc = new TextEncoder();
const CRC = (() => { const t = new Uint32Array(256); for (let i = 0; i < 256; i++) { let c = i; for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[i] = c; } return t; })();
const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
const deflate = async b => { try { const s = new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw')); return new Uint8Array(await new Response(s).arrayBuffer()); } catch { return null; } };
export async function zip(files) { // [{name, data: string|Uint8Array}]
  const out = [], cd = []; let off = 0; const d = new Date(), dt = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dd = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const f of files) {
    const raw = typeof f.data === 'string' ? enc.encode(f.data) : f.data, nm = enc.encode(f.name), z = raw.length > 200 ? await deflate(raw) : null, use = z && z.length < raw.length, body = use ? z : raw, c = crc(raw);
    const h = (sig, extra) => { const b = new DataView(new ArrayBuffer(extra ? 46 : 30)); let p = 0; const u2 = v => { b.setUint16(p, v, true); p += 2; }, u4 = v => { b.setUint32(p, v, true); p += 4; }; u4(sig); if (extra) u2(20); u2(20); u2(0x800); u2(use ? 8 : 0); u2(dt); u2(dd); u4(c); u4(body.length); u4(raw.length); u2(nm.length); u2(0); if (extra) { u2(0); u2(0); u2(0); u4(0); u4(off); } return new Uint8Array(b.buffer); };
    cd.push(h(0x02014b50, 1), nm); const lh = h(0x04034b50); out.push(lh, nm, body); off += lh.length + nm.length + body.length;
  }
  const cs = cd.reduce((s, b) => s + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  const all = [...out, ...cd, new Uint8Array(e.buffer)], r = new Uint8Array(off + cs + 22); let p = 0; for (const b of all) { r.set(b, p); p += b.length; } return r;
}
export function stl({ v, t }) {
  const n = t.length / 3, b = new DataView(new ArrayBuffer(84 + n * 50)); b.setUint32(80, n, true); let p = 84;
  for (let i = 0; i < n; i++) {
    const q = [0, 1, 2].map(j => t[i * 3 + j] * 3), [A, B, C] = q.map(o => [v[o], v[o + 1], v[o + 2]]), u = B.map((x, j) => x - A[j]), w = C.map((x, j) => x - A[j]);
    let N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...N) || 1; N = N.map(x => x / l);
    for (const x of [...N, ...A, ...B, ...C]) { b.setFloat32(p, x, true); p += 4; } p += 2;
  }
  return new Uint8Array(b.buffer);
}
export const mergeMesh = ms => { let nv = 0, nt = 0; for (const m of ms) { nv += m.v.length; nt += m.t.length; } const v = new Float32Array(nv), t = new Uint32Array(nt); let a = 0, b = 0; for (const m of ms) { v.set(m.v, a); for (let i = 0; i < m.t.length; i++) t[b + i] = m.t[i] + a / 3; a += m.v.length; b += m.t.length; } return { v, t }; };
const bbox = v => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < v.length; i += 3) for (let j = 0; j < 3; j++) { const x = v[i + j]; if (x < lo[j]) lo[j] = x; if (x > hi[j]) hi[j] = x; } return { lo, hi }; };
const shift = (m, d) => { for (let i = 0; i < m.v.length; i++) m.v[i] += d[i % 3]; return m; };
// พื้นที่ผิวคว่ำที่ลอยเหนือฐาน (ตร.มม.) ใช้เตือนเรื่องซัพพอร์ต
const overhang = ({ v, t }) => { let s = 0; for (let i = 0; i < t.length; i += 3) { const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3; if (Math.min(v[a + 2], v[b + 2], v[c + 2]) < .35) continue; const ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx, l = Math.hypot(x, y, z); if (z < -.8 * l) s += l / 2; } return s; };
// ชิ้นงานในท่าปริ้น: หนึ่งรายการต่อหนึ่งวัตถุบนฐาน (กลุ่ม pip รวมเป็นรายการเดียว)
export function printItems(model) {
  const { parts, k } = model, s = k.scale, out = [], pip = parts.map((p, i) => i).filter(i => parts[i].pip);
  const fin = (subs, o) => { const all = subs.map(q => bbox(q.mesh.v)), lo = [0, 1, 2].map(j => Math.min(...all.map(b => b.lo[j]))), hi = [0, 1, 2].map(j => Math.max(...all.map(b => b.hi[j]))); subs.forEach(q => shift(q.mesh, lo.map(x => -x))); const it = { ...o, subs, w: hi[0] - lo[0], d: hi[1] - lo[1], h: hi[2] - lo[2] }; it.over = Math.max(...subs.map(q => overhang(q.mesh))); it.tri = subs.reduce((a, q) => a + q.mesh.t.length / 3, 0); it.vol = o.ix.reduce((a, i) => a + parts[i].solid.volume(), 0) * s ** 3; out.push(it); };
  if (pip.length) fin(pip.map(i => ({ pi: i, mesh: meshOf(parts[i].solid, s, parts[i].inst[0](0)) })), { name: 'ตัวข้อต่อ (พิมพ์ทั้งชุด)', qty: 1, ix: pip, pip: 1, sup: null });
  parts.forEach((p, i) => { if (!p.pip) fin([{ pi: i, mesh: meshOf(p.solid, s, p.pr) }], { name: p.name, qty: p.inst.length, ix: [i], sup: p.sup, tag: p.tag }); });
  return out;
}
// วางสี่เหลี่ยมลงฐานแบบชิดมุม; คืนรายการแผ่น [{items:[{it, x, y, rot}], w, d}]
export function pack(items, bed, gap = 4, groupKey) {
  const lim = bed - 6, groups = new Map(); for (const it of items) { const g = groupKey ? groupKey(it) : ''; if (!groups.has(g)) groups.set(g, []); for (let i = 0; i < it.qty; i++) groups.get(g).push(it); }
  const plates = [], big = [];
  for (const [g, list] of groups) {
    const mine = []; list.sort((a, b) => Math.max(b.w, b.d) - Math.max(a.w, a.d) || b.w * b.d - a.w * a.d);
    for (const it of list) {
      let best = null; const opt = [[it.w, it.d, 0], [it.d, it.w, 1]].filter(([w, d]) => w <= lim && d <= lim); if (!opt.length || it.h > bed + 30) { if (!big.includes(it)) big.push(it); }
      const fit = p => { let b = null; const xs = [0, ...p.items.map(q => q.x + q.w + gap)], ys = [0, ...p.items.map(q => q.y + q.d + gap)]; for (const [w, d, r] of opt) for (const y of ys) { if (y + d > lim) continue; for (const x of xs) { if (x + w > lim) continue; const sc = Math.max(x + w, y + d) * 1000 + x + y; if (b && sc >= b.sc) continue; if (p.items.every(q => x + w + gap <= q.x + .001 || q.x + q.w + gap <= x + .001 || y + d + gap <= q.y + .001 || q.y + q.d + gap <= y + .001)) b = { x, y, w, d, rot: r, it, sc }; } } return b; };
      for (const p of mine) if ((best = fit(p))) { p.items.push(best); break; }
      if (!best) { const p = { items: [], g }; best = fit(p) || { x: 0, y: 0, w: it.w, d: it.d, rot: 0, it }; p.items.push(best); mine.push(p); }
    }
    plates.push(...mine);
  }
  for (const p of plates) { const W = Math.max(...p.items.map(q => q.x + q.w)), D = Math.max(...p.items.map(q => q.y + q.d)); p.items.forEach(q => { q.x += (bed - W) / 2; q.y += (bed - D) / 2; }); }
  plates.big = big; return plates;
}
export const placeM = q => q.rot ? new M4().t(q.x + q.w, q.y, 0).rz(90) : new M4().t(q.x, q.y, 0);
const f = x => +x.toFixed(4), esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export async function threeMF(plate, colorOf, title, nm = x => x, lang = 'th') {
  const cols = [], ci = c => { let i = cols.findIndex(q => q.hex === c.hex); if (i < 0) i = cols.push(c) - 1; return i; }, objs = [], items = [], seen = new Map(); let id = 2;
  const meshXml = m => { const a = ['<mesh><vertices>']; for (let i = 0; i < m.v.length; i += 3) a.push(`<vertex x="${f(m.v[i])}" y="${f(m.v[i + 1])}" z="${f(m.v[i + 2])}"/>`); a.push('</vertices><triangles>'); for (let i = 0; i < m.t.length; i += 3) a.push(`<triangle v1="${m.t[i]}" v2="${m.t[i + 1]}" v3="${m.t[i + 2]}"/>`); a.push('</triangles></mesh>'); return a.join(''); };
  for (const q of plate.items) {
    let oid = seen.get(q.it);
    if (!oid) {
      const ids = q.it.subs.map(s => { const c = colorOf(s.pi), me = id++; objs.push(`<object id="${me}" type="model" name="${esc(c.part)}" pid="1" pindex="${ci(c)}">${meshXml(s.mesh)}</object>`); return me; });
      if (ids.length > 1) { oid = id++; objs.push(`<object id="${oid}" type="model" name="${esc(nm(q.it.name))}"><components>${ids.map(i => `<component objectid="${i}"/>`).join('')}</components></object>`); } else oid = ids[0]; seen.set(q.it, oid);
    }
    const a = placeM(q).a; items.push(`<item objectid="${oid}" transform="${[0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14].map(i => f(a[i])).join(' ')}"/>`);
  }
  const model = `<?xml version="1.0" encoding="UTF-8"?>\n<model unit="millimeter" xml:lang="${lang}" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><metadata name="Title">${esc(title)}</metadata><resources><basematerials id="1">${cols.map(c => `<base name="${esc(c.name)}" displaycolor="${c.hex.toUpperCase()}FF"/>`).join('')}</basematerials>${objs.join('')}</resources><build>${items.join('')}</build></model>`;
  return zip([{ name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>' }, { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>' }, { name: '3D/3dmodel.model', data: model }]);
}
