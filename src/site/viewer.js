import { THREE, makeGroup, poseGroup, makeRenderer, makeScene, fitLights, boundsOf, toGeometry, material, setColor } from '../core/scene.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { placeM } from '../core/export.js';
const D2R = Math.PI / 180, V3 = THREE.Vector3;
export class Viewer {
  constructor(onPick) {
    this.canvas = document.createElement('canvas'); this.r = makeRenderer(this.canvas); this.r.toneMappingExposure = .9; this.scene = makeScene(this.r);
    this.cam = new THREE.PerspectiveCamera(28, 1, 1, 9000); this.cam.up.set(0, 0, 1);
    this.ctl = new OrbitControls(this.cam, this.canvas); Object.assign(this.ctl, { enableDamping: true, dampingFactor: .12, maxPolarAngle: Math.PI * .93, zoomSpeed: .8 });
    this.ctl.addEventListener('change', () => { this.dirty = true; }); this.ctl.addEventListener('start', () => { this.touched = true; this.fly = null; });
    this.a = 0; this.ex = 0; this.exT = 0; this.mode = 'live'; this.hidden = new Set(); this.sel = null; this.dirty = true;
    let down; this.canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
    this.canvas.addEventListener('pointerup', e => { if (down && onPick && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6 && performance.now() - down[2] < 500) onPick(this.pick(e)); });
    this.canvas.addEventListener('webglcontextrestored', () => { this.dirty = true; });
  }
  mount(el) { el.appendChild(this.canvas); this.el = el; this.ro?.disconnect(); this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el); this.resize(); }
  resize() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; const pr = Math.min(devicePixelRatio || 1, 2); if (this.w === w && this.h === h) return; this.w = w; this.h = h; this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.g && !this.touched) this.frame(true); this.dirty = true; }
  clear(g) { if (!g) return; this.scene.remove(g); g.traverse(m => { if (m.isMesh || m.isLineSegments) { m.geometry.dispose(); m.material.dispose(); } }); }
  setModel(model, colors, def, keep) {
    this.clear(this.g); this.clear(this.bed); this.bed = null; this.model = model; this.def = def; this.g = makeGroup(model, colors); this.scene.add(this.g); if (!keep) { this.ex = this.exT; this.touched = false; this.hidden.clear(); this.sel = null; }
    this.g.visible = this.mode === 'live'; poseGroup(this.g, this.a, this.ex); this.look(); this.bounds(); if (!keep || !this.touched) this.frame(!keep); this.dirty = true;
  }
  bounds() { // กรอบรวมตลอดการเคลื่อนไหว เพื่อไม่ให้กล้องกระตุก
    const m = this.def.motion, n = m ? (m.type === 'spin' ? 6 : 3) : 1, b = new THREE.Box3(), e0 = this.exT; for (let i = 0; i < n; i++) { poseGroup(this.g, m ? (m.type === 'spin' ? m.span * i / n : i / (n - 1)) : 0, e0); b.union(boundsOf(this.g)); } poseGroup(this.g, this.a, this.ex); this.box = b; if (this.mode === 'live') fitLights(this.scene, b); }
  restSize() { poseGroup(this.g, 0, 0); const s = boundsOf(this.g).getSize(new V3()); poseGroup(this.g, this.a, this.ex); return s; }
  frame(now, view) {
    const b = this.mode === 'bed' && this.bed ? this.bedBox : this.box; if (!b) return; const c = b.getCenter(new V3()), [az, el] = view || (this.mode === 'bed' ? [-24, 44] : this.def.view || [-28, 26]);
    const dir = new V3(Math.sin(az * D2R) * Math.cos(el * D2R), -Math.cos(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R)), cam = this.cam.clone(), pts = []; for (let i = 0; i < 8; i++) pts.push(new V3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
    let lo = 10, hi = 6000; const pad = this.pad || [.9, .82]; for (let i = 0; i < 24; i++) { const D = (lo + hi) / 2; cam.position.copy(c).addScaledVector(dir, D); cam.lookAt(c); cam.updateMatrixWorld(); pts.every(p => { const q = p.clone().project(cam); return Math.abs(q.x) < pad[0] && Math.abs(q.y) < pad[1] && q.z < 1; }) ? hi = D : lo = D; }
    const to = { p: c.clone().addScaledVector(dir, hi), t: c }; if (now) { this.cam.position.copy(to.p); this.ctl.target.copy(to.t); this.ctl.update(); this.fly = null; } else this.fly = { p0: this.cam.position.clone(), t0: this.ctl.target.clone(), ...to, k: 0 }; this.dirty = true;
  }
  look() { const it = this.g?.userData.items || []; for (const m of it) { const { name } = m.userData; m.visible = !this.hidden.has(name); const s = this.sel === name; m.material.emissive.set(s ? '#ffffff' : '#000000'); m.material.emissiveIntensity = s ? .16 : 0; } if (this.bed) this.bed.traverse(m => { if (m.userData.name) { m.visible = !this.hidden.has(m.userData.name); const s = this.sel === m.userData.name; m.material.emissive.set(s ? '#ffffff' : '#000000'); m.material.emissiveIntensity = s ? .16 : 0; } }); this.dirty = true; }
  recolor(colors) { for (const g of [this.g, this.bed]) g?.traverse(m => { const n = m.userData.name; if (n) { setColor(m.material, colors[n]); m.castShadow = !m.material.transparent; } }); this.dirty = true; }
  pick(e) { const r = this.canvas.getBoundingClientRect(), p = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), rc = new THREE.Raycaster(); rc.setFromCamera(p, this.cam); const L = this.mode === 'bed' ? this.bed?.children.filter(m => m.userData.name) || [] : this.g?.userData.items || []; const h = rc.intersectObjects(L.filter(m => m.visible), false)[0]; return h ? h.object.userData.name : null; }
  setMode(m) { this.mode = m; if (this.g) this.g.visible = m === 'live'; if (this.bed) this.bed.visible = m === 'bed'; if (m === 'live' && this.box) fitLights(this.scene, this.box); this.touched = false; this.dirty = true; }
  showBed(plate, size, model, colors) {
    this.clear(this.bed); const g = new THREE.Group(), geos = new Map();
    const base = new THREE.Mesh(new THREE.BoxGeometry(size, size, 3), new THREE.MeshStandardMaterial({ color: '#3b4256', roughness: .8 })); base.position.set(size / 2, size / 2, -1.6); base.receiveShadow = true; g.add(base);
    const L = []; for (let i = 0; i <= size; i += 20) L.push(i, 0, 0, i, size, 0, 0, i, 0, size, i, 0); const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#66708c' })));
    for (const q of plate.items) for (const s of q.it.subs) { const n = model.parts[s.pi].name; if (!geos.has(s)) geos.set(s, [toGeometry(s.mesh), material(colors[n])]); const [ge, ma] = geos.get(s), m = new THREE.Mesh(ge, ma); m.matrixAutoUpdate = false; m.matrix.fromArray(placeM(q).a); m.castShadow = m.receiveShadow = true; m.userData = { name: n }; g.add(m); }
    this.bed = g; this.scene.add(g); g.updateMatrixWorld(true); this.bedBox = new THREE.Box3(new V3(0, 0, 0), new V3(size, size, Math.min(60, Math.max(...plate.items.map(q => q.it.h))))); this.mode = 'bed'; this.g.visible = false; const b = this.bedBox.clone(); fitLights(this.scene, b); this.scene.userData.floor.position.z = -3.2; this.look(); this.frame(true);
  }
  pose(a) { this.a = a; if (this.g && this.mode === 'live') poseGroup(this.g, a, this.ex); this.dirty = true; }
  tick(dt) {
    if (Math.abs(this.ex - this.exT) > .001) { this.ex += (this.exT - this.ex) * Math.min(1, dt * 9); if (Math.abs(this.ex - this.exT) <= .001) this.ex = this.exT; this.pose(this.a); }
    if (this.fly) { const f = this.fly; f.k = Math.min(1, f.k + dt * 2.2); const e = 1 - (1 - f.k) ** 3; this.cam.position.lerpVectors(f.p0, f.p, e); this.ctl.target.lerpVectors(f.t0, f.t, e); if (f.k === 1) this.fly = null; this.dirty = true; }
    this.ctl.update(); if (this.dirty && this.w) { this.dirty = false; this.r.render(this.scene, this.cam); }
  }
}
