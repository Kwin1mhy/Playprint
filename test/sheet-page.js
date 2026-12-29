import Module from 'manifold-3d'; import { initKernel, buildModel, freeAll, setTextRaster } from '../src/core/kernel.js'; import { MODELS } from '../src/models/index.js';
import { THREE, makeGroup, poseGroup, makeRenderer, makeScene, fitLights, boundsOf } from '../src/core/scene.js';
let R, S, cam;
window.ready = (async () => { const w = await Module({ locateFile: () => '/manifold.wasm' }); w.setup(); initKernel(w); setTextRaster(str => { const v = document.createElement('canvas'); v.width = 900; v.height = 150; const x = v.getContext('2d'); x.font = '600 72px sans-serif'; x.fillText(str, 12, 100); const d = x.getImageData(0, 0, 900, 150).data; return { data: Uint8Array.from({ length: 135000 }, (_, i) => d[i * 4 + 3]), W: 900, H: 150 }; }); const c = document.createElement('canvas'); R = makeRenderer(c, { keep: 1 }); R.setSize(480, 400, false); S = makeScene(R); cam = new THREE.PerspectiveCamera(26, 480 / 400, 1, 5000); cam.up.set(0, 0, 1); return 1; })();
window.IDS = MODELS.map(m => [m.id, m.cat]);
window.shot = (id, a, ex = 0, view, type = 'image/jpeg', q = .85, vals = {}) => {
  const d = MODELS.find(m => m.id === id), v = { ...Object.fromEntries(d.params.map(p => [p.k, p.d])), ...vals };
  const g = makeGroup(buildModel(d, v)); a ??= d.still ?? (d.motion?.type === 'spin' ? 20 : d.motion ? .35 : 0);
  poseGroup(g, a, ex); R.setClearColor('#dfeaff', window.CLEAR ? 0 : 1); S.add(g); const b = boundsOf(g); fitLights(S, b);
  const [az, el] = view || d.view || [-28, 26], c = b.getCenter(new THREE.Vector3()), D2R = Math.PI / 180, dir = new THREE.Vector3(Math.sin(az * D2R) * Math.cos(el * D2R), -Math.cos(az * D2R) * Math.cos(el * D2R), Math.sin(el * D2R));
  // ซูมให้พอดีกรอบ
  const pts = []; for (const m of g.userData.items) { const bb = m.geometry.boundingBox; for (let i = 0; i < 8; i++) pts.push(new THREE.Vector3(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(m.matrixWorld)); }
  let lo = 10, hi = 4000; for (let i = 0; i < 22; i++) { const D = (lo + hi) / 2; cam.position.copy(c).addScaledVector(dir, D); cam.lookAt(c); cam.updateMatrixWorld(); const ok = pts.every(p => { const q = p.clone().project(cam); return Math.abs(q.x) < .92 && Math.abs(q.y) < .92 && q.z < 1; }); ok ? hi = D : lo = D; }
  cam.position.copy(c).addScaledVector(dir, hi); cam.lookAt(c); R.render(S, cam); const u = R.domElement.toDataURL(type, q); S.remove(g); g.userData.items.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); freeAll(); return u;
};
window.strip = async cat => {
  const W = 420, H = 361, L = MODELS.filter(m => m.cat === cat), cv = Object.assign(document.createElement('canvas'), { width: W * L.length, height: H }), x = cv.getContext('2d');
  R.setSize(W, H, false); R.toneMappingExposure = .9; cam.aspect = W / H; cam.updateProjectionMatrix(); window.CLEAR = 1;
  for (const [i, m] of L.entries()) { const im = new Image(); im.src = shot(m.id, null, 0, null, 'image/png'); await im.decode(); x.drawImage(im, i * W, 0, W, H); }
  return cv.toDataURL('image/webp', .86);
};
