// ตรวจทุกโมเดล: ทรงปิดสนิท ชิ้นเดียว วางฐานแบน ลงเครื่อง 220 ได้ และชิ้นส่วนไม่ชนกันตลอดการเคลื่อนไหว
import Module from 'manifold-3d'; import { initKernel, buildModel, freeAll, M } from '../src/core/kernel.js'; import { MODELS } from '../src/models/index.js';
const w = await Module(); w.setup(); initKernel(w);
const only = process.argv.slice(2).filter(a => !a.startsWith('-')), quick = process.argv.includes('-q');
let bad = 0, total = 0, nparts = 0;
for (const [mi, d] of MODELS.entries()) {
  if (process.env.SHARD && mi % 4 !== +process.env.SHARD) continue; let shown = 0;
  if (only.length && !only.some(o => d.id === o || d.cat === o)) continue;
  const def = Object.fromEntries(d.params.map(p => [p.k, p.d]));
  const cases = [['def', def, 1, .25]];
  if (!quick) {
    for (const p of d.params) if (p.min !== undefined) { cases.push([p.k + '=' + p.min, { ...def, [p.k]: p.min }, 1, .25], [p.k + '=' + p.max, { ...def, [p.k]: p.max }, 1, .25]); } else if (p.opts) p.opts.slice(1).forEach(o => cases.push([p.k + '=' + o[0], { ...def, [p.k]: o[0] }, 1, .25]));
    cases.push(['s.7', def, .7, .2], ['s1.5', def, 1.5, .4]);
    const nums = d.params.filter(p => p.min !== undefined); if (nums.length > 1) cases.push(['allmin', { ...def, ...Object.fromEntries(nums.map(p => [p.k, p.min])) }, 1, .25], ['allmax', { ...def, ...Object.fromEntries(nums.map(p => [p.k, p.max])) }, 1, .25]);
  }
  for (const [cn, v, scale, clearance] of cases) {
    total++; const err = [], t0 = Date.now();
    try {
      const { parts, root } = buildModel(d, v, { scale, clearance }); if (cn === 'def') nparts += parts.length;
      if (new Set(parts.map(p => p.name)).size !== parts.length) err.push('ชื่อซ้ำ');
      const bbAll = [[1e9, 1e9, 1e9], [-1e9, -1e9, -1e9]];
      for (const p of parts) {
        const s = p.solid; if (s.status() !== 'NoError') err.push(p.name + ' status ' + s.status());
        if (s.isEmpty() || s.volume() < 1) { err.push(p.name + ' empty'); continue; }
        const dc = s.decompose(); if (dc.some(q => q.volume() < -.5)) err.push(p.name + ' มีโพรงปิดตาย'); const comps = dc.filter(q => q.volume() > .01).length; if (comps !== 1 && !p.loose) err.push(p.name + ' ' + comps + ' ชิ้นแยก'); if (p.loose && comps !== p.loose) err.push(p.name + ` loose ${comps}≠${p.loose}`);
        const pr = s.transform(p.pr.a), b = pr.boundingBox(), sz = [0, 1, 2].map(i => (b.max[i] - b.min[i]) * scale);
        if (scale === 1 && (Math.max(sz[0], sz[1]) > 216 || sz[2] > 220)) err.push(p.name + ' ใหญ่ไป ' + sz.map(x => x.toFixed(0)));
        const foot = pr.slice(b.min[2] + .12 / scale).area() * scale * scale; if (foot < 6 * Math.min(1, scale * scale)) err.push(p.name + ' ฐานเล็ก ' + foot.toFixed(1));
      }
      // ชน
      const phases = d.motion ? (cn === 'def' ? 17 : 9) : 1, span = d.motion?.type === 'spin' ? (d.motion.span || 360) : 1, seen = {};
      for (let i = 0; i < phases; i++) {
        const a = d.motion ? (d.motion.type === 'spin' ? span * (i + (i % 3) * .37) / phases : i / (phases - 1)) : 0;
        const L = parts.flatMap((p, pi) => p.inst.map((f, j) => { const s = p.solid.transform(f(a).a); return { n: p.name + (p.inst.length > 1 ? '#' + j : ''), s, b: s.boundingBox(), pi }; }));
        if (L.some(x => !isFinite(x.b.min[0]))) { err.push('NaN pose @' + a.toFixed(2)); break; }
        for (const x of L) for (let q = 0; q < 3; q++) { bbAll[0][q] = Math.min(bbAll[0][q], x.b.min[q]); bbAll[1][q] = Math.max(bbAll[1][q], x.b.max[q]); }
        for (let x = 0; x < L.length; x++) for (let y = x + 1; y < L.length; y++) {
          const A = L[x], B = L[y]; if ([0, 1, 2].some(q => A.b.min[q] > B.b.max[q] - .01 || B.b.min[q] > A.b.max[q] - .01)) continue;
          const vv = A.s.intersect(B.s).volume(); if (vv > .4) { const kk = A.n + '×' + B.n; if (!seen[kk] || seen[kk][0] < vv) seen[kk] = [vv, a]; }
        }
        if (i % 4 === 3) { /* ปล่อยให้หน่วยความจำสะสมได้ต่อเคส */ }
      }
      const ks = Object.entries(seen).sort((p, q) => q[1][0] - p[1][0]); if (ks.length) err.push('ชน ' + ks.slice(0, 7).map(([k, [v, a]]) => `${k} ${v.toFixed(1)}@${a.toFixed(2)}`).join(', ') + (ks.length > 7 ? ` +${ks.length - 7}` : ''));
      if (cn === 'def' && (only.length || err.length)) console.log(d.id, parts.length + 'p', 'size', bbAll[1].map((x, i) => (x - bbAll[0][i]).toFixed(0)).join('x'), Date.now() - t0 + 'ms');
    } catch (e) { err.push('EXC ' + (e.stack || e).toString().split('\n').slice(0, 3).join(' | ')); }
    if (err.length) { bad++; if (shown++ < 2) console.log(`✗ ${d.id} [${cn}]\n    ` + err.join('\n    ')); }
    freeAll();
  }
}
console.log(`${total - bad}/${total} ผ่าน, ${nparts} แบบชิ้นส่วน`);
