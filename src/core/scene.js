// ส่วนแสดงผล three.js: แสง วัสดุ และการแปลงทรงตันเป็นเรขาคณิต
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { meshOf } from './kernel.js';
export { THREE };

// ปกติแบบมีสันคม: เฉลี่ยเฉพาะหน้าที่ทำมุมกันไม่เกิน 32 องศา
export function toGeometry({ v, t }) {
  const nt = t.length / 3, fn = new Float32Array(nt * 3), pos = new Float32Array(nt * 9), nor = new Float32Array(nt * 9);
  const head = new Int32Array(v.length / 3).fill(-1), next = new Int32Array(nt * 3);
  for (let i = 0; i < nt; i++) {
    const a = t[i * 3] * 3, b = t[i * 3 + 1] * 3, c = t[i * 3 + 2] * 3;
    const ux = v[b] - v[a], uy = v[b + 1] - v[a + 1], uz = v[b + 2] - v[a + 2], wx = v[c] - v[a], wy = v[c + 1] - v[a + 1], wz = v[c + 2] - v[a + 2];
    fn[i * 3] = uy * wz - uz * wy; fn[i * 3 + 1] = uz * wx - ux * wz; fn[i * 3 + 2] = ux * wy - uy * wx; // ถ่วงด้วยพื้นที่
    for (let j = 0; j < 3; j++) { const q = i * 3 + j; next[q] = head[t[q]]; head[t[q]] = q; }
  }
  const len = i => Math.hypot(fn[i * 3], fn[i * 3 + 1], fn[i * 3 + 2]) || 1e-9, L = Float32Array.from({ length: nt }, (_, i) => len(i)), K = Math.cos(32 * Math.PI / 180);
  for (let i = 0; i < nt; i++) for (let j = 0; j < 3; j++) {
    const q = i * 3 + j, vi = t[q]; let x = 0, y = 0, z = 0;
    for (let e = head[vi]; e >= 0; e = next[e]) { const f = (e / 3) | 0; if ((fn[f * 3] * fn[i * 3] + fn[f * 3 + 1] * fn[i * 3 + 1] + fn[f * 3 + 2] * fn[i * 3 + 2]) >= K * L[f] * L[i]) { x += fn[f * 3]; y += fn[f * 3 + 1]; z += fn[f * 3 + 2]; } }
    const l = Math.hypot(x, y, z) || 1; nor.set([x / l, y / l, z / l], q * 3); pos.set([v[vi * 3], v[vi * 3 + 1], v[vi * 3 + 2]], q * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
export const material = hex => { const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: .5, metalness: 0, clearcoat: .22, clearcoatRoughness: .45 }); setColor(m, hex); return m; };
// สีใส: โปร่งแสงให้เห็นข้างใน
export const setColor = (m, hex) => { m.color.set(hex); const cl = hex.toLowerCase() === '#c9ecff'; if (m.transparent !== cl) { m.transparent = cl; m.needsUpdate = true; } m.opacity = cl ? .32 : 1; m.depthWrite = !cl; };

// แปลงผล buildModel เป็นกลุ่มวัตถุ (หน่วย มม. แกน z ขึ้น)
export function makeGroup(model, colors = {}) {
  const g = new THREE.Group(), items = [];
  model.parts.forEach((p, pi) => {
    const geo = toGeometry(meshOf(p.solid)), mat = material(colors[p.name] || p.color);
    p.inst.forEach((f, j) => { const m = new THREE.Mesh(geo, mat); m.castShadow = !mat.transparent; m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData = { pi, j, f, name: p.name }; g.add(m); items.push(m); });
  });
  g.userData = { items, model }; return g;
}
export function poseGroup(g, a, explode = 0) {
  const { items, model } = g.userData, r = model.root, s = model.k.scale, m = new THREE.Matrix4(), e = new THREE.Matrix4(), sc = new THREE.Matrix4().makeScale(s, s, s).multiply(new THREE.Matrix4().fromArray(r.a));
  for (const it of items) {
    const p = model.parts[it.userData.pi], ex = p.ex || [0, 0, 0], n = p.inst.length;
    // ชิ้นซ้ำที่ไม่ได้กำหนดทิศ: กระจายออกจากศูนย์กลาง
    m.fromArray(it.userData.f(a).a); let d = p.exi ? p.exi[it.userData.j] : p.exs ? [0, 0, p.exs[it.userData.j]] : ex;
    if (p.exr || (n > 1 && !p.ex)) { const q = m.elements, l = Math.hypot(q[12], q[13]) || 1; d = [q[12] / l * 26, q[13] / l * 26, 0]; }
    e.makeTranslation(d[0] * explode, d[1] * explode, d[2] * explode);
    it.matrix.copy(sc).multiply(e).multiply(m); it.matrixWorldNeedsUpdate = true;
  }
}
export function makeRenderer(canvas, o = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!o.keep });
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.LinearToneMapping; r.toneMappingExposure = 1.0; return r;
}
export function makeScene(renderer) {
  const s = new THREE.Scene(); const pm = new THREE.PMREMGenerator(renderer); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture; s.environmentIntensity = .55;
  const key = new THREE.DirectionalLight('#fffaf2', 2.25); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .4; key.shadow.radius = 5;
  const fill = new THREE.DirectionalLight('#cfe6ff', .55); s.add(key, key.target, fill, new THREE.HemisphereLight('#ffffff', '#ffe6cc', .95));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ opacity: .2 })); floor.receiveShadow = true; s.add(floor);
  s.userData = { key, fill, floor }; return s;
}
export function fitLights(scene, box) {
  const { key, fill, floor } = scene.userData, c = box.getCenter(new THREE.Vector3()), R = box.getSize(new THREE.Vector3()).length() / 2 + 1;
  key.position.set(c.x - R * 1.1, c.y - R * 1.5, c.z + R * 2.2); key.target.position.copy(c); const q = key.shadow.camera; q.left = q.bottom = -R * 1.5; q.right = q.top = R * 1.5; q.near = R * .2; q.far = R * 6; q.updateProjectionMatrix();
  fill.position.set(c.x + R * 2, c.y - R, c.z + R); floor.position.set(c.x, c.y, box.min.z - .05); floor.scale.setScalar(R * 20);
}
export function boundsOf(g) { g.updateMatrixWorld(true); const b = new THREE.Box3(); for (const m of g.userData.items) b.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); return b; }
