import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { equipment } from './equipment.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/* ---------- materials ---------- */
const M = (color, rough = 0.5, metal = 0, x = {}) => new T.MeshPhysicalMaterial({ color, roughness: rough, metalness: metal, ...x });
const PL = M('#e8eaec', 0.42, 0, { clearcoat: 0.25, clearcoatRoughness: 0.5 }); const PL2 = M('#d3d7db', 0.48); const DK = M('#23272d', 0.5); const BK = M('#0c0e11', 0.7);
const CU = M('#cf9468', 0.34, 1); const AG = M('#cfd4d9', 0.28, 1); const ST = M('#9aa3ab', 0.38, 0.9); const ZN = M('#b9c0c6', 0.45, 0.75);
const GREY = M('#dfe2df', 0.55, 0.05); const RED = M('#c8281f', 0.38, 0, { clearcoat: 0.5 }); const GRN = M('#1f8f46', 0.4); const YEL = M('#f2c21a', 0.4); const ORG = M('#e2641c', 0.4, 0, { clearcoat: 0.4 }); const BLU = M('#2767b5', 0.4, 0, { clearcoat: 0.4 });
const EPOXY = M('#8c3b2a', 0.38, 0, { clearcoat: 0.5, clearcoatRoughness: 0.35 }); const PORC = M('#6e3a22', 0.18, 0, { clearcoat: 1, clearcoatRoughness: 0.12 });
const GLASS = M('#9fc4d8', 0.08, 0, { transparent: true, opacity: 0.32 });

const add = (p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; if (m.transparent) o.castShadow = false; p.add(o); return o; };
const rb = (w, h, d, r = 0.1) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const cy = (r, h, r2 = r, s = 48) => new T.CylinderGeometry(r, r2, h, s);
const H = Math.PI / 2;
/** Tube along a list of points. */
const tube = (p, pts, r, m) => add(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => new T.Vector3(...q)), false, 'catmullrom', 0.25), 80, r, 20), m);
/** Side outline in (depth, height), pulled out to a width along x. */
const prof = (pts, w, b = 0.07) => { const s = new T.Shape(pts.map(([z, y]) => new T.Vector2(-z, y))); const g = new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 4 }); g.translate(0, 0, -(w - 2 * b) / 2); g.rotateY(H); return g; };
const face = (p, w, h, draw, x, y, z, o = {}) => { const k = o.k ?? 220; const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d'); g.scale(k, k); draw(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; const m = new T.MeshPhysicalMaterial({ map: t, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }); const e = add(p, new T.PlaneGeometry(w, h), m, x, y, z, o.rx ?? 0, o.ry ?? 0, 0); e.castShadow = false; return e; };
const tx = (g, s, x, y, size, c = '#20242a', b = 600, al = 'center') => { g.fillStyle = c; g.font = `${b} ${size}px Arial`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const screw = (p, x, y, z, r = 0.34, m = AG) => { add(p, cy(r * 1.3, 0.02), BK, x, y, z + 0.005, H); add(p, cy(r, 0.05), m, x, y, z - 0.0, H); add(p, rb(r * 1.6, r * 0.22, 0.03, 0.01), BK, x, y, z + 0.025, 0, 0, 0.5); add(p, rb(r * 0.22, r * 1.6, 0.03, 0.01), BK, x, y, z + 0.025, 0, 0, 0.5); };
const rail = (p, w, y = 0) => { add(p, rb(w, 2.7, 0.12, 0.03), ZN, 0, y, -0.75); for (const s of [-1, 1]) { add(p, rb(w, 0.12, 0.75, 0.03), ZN, 0, y + s * 1.3, -0.42); add(p, rb(w, 0.5, 0.12, 0.03), ZN, 0, y + s * 1.52, -0.06); } for (let x = -w / 2 + 1; x < w / 2; x += 2.2) add(p, rb(1.3, 0.5, 0.14, 0.2), BK, x, y, -0.745); };

/* ---------- DIN-rail devices ---------- */
const P = [[0, -4.25], [4.4, -4.25], [4.4, -2.45], [5.9, -2.3], [6.05, -2.1], [6.05, 2.1], [5.9, 2.3], [4.4, 2.45], [4.4, 4.25], [0, 4.25]];
const module = (p, x, n, o) => {
  const w = 1.75; const W = w * n; const g = new T.Group(); g.position.x = x; p.add(g);
  for (let i = 0; i < n; i++) { const cx = -W / 2 + w * (i + 0.5); add(g, prof(P, w - 0.02), PL, cx, 0, 0); for (const s of [-1, 1]) { screw(g, cx, s * 3.38, 4.4, 0.33); add(g, rb(0.95, 0.06, 1.1, 0.02), BK, cx, s * 4.235, 2.5); add(g, rb(0.6, 0.07, 0.7, 0.02), AG, cx, s * 4.225, 2.5); } }
  const lever = (cx, lw) => { add(g, rb(lw + 0.14, 1.75, 0.1, 0.06), DK, cx, -0.55, 6.03); const l = add(g, rb(lw, 0.62, 1.5, 0.14), o.lever, cx, -0.28, 6.6, -0.5); return l; };
  if (o.rcd) { lever(W / 2 - 0.9, 0.95); add(g, rb(0.72, 0.72, 0.28, 0.08), YEL, -W / 2 + 0.85, -0.9, 6.14); face(g, 0.6, 0.6, (c) => { tx(c, 'T', 0.3, 0.32, 0.5, '#1b1e22', 800); }, -W / 2 + 0.85, -0.9, 6.295); } else { for (let i = 0; i < n; i++) lever(-W / 2 + w * (i + 0.5), 0.95); if (n > 1) add(g, rb(W - w + 0.9, 0.32, 0.36, 0.08), o.lever, 0, 0.03, 7.2); }
  face(g, W - 0.12, 4.1, (c, a, h) => o.print(c, a, h), 0, 0, 6.056, { k: 260 });
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) face(g, 1.2, 0.4, (c) => tx(c, o.term(i, s), 0.6, 0.2, 0.32, '#3b424b', 700), -W / 2 + w * (i + 0.5), s * 2.68, 4.42, {});
  return g;
};
const mcbPrint = (n) => (c, w) => { tx(c, 'C16', w / 2, 0.4, 0.5, '#14181d', 800); tx(c, n === 1 ? '230/400 V~' : '400 V~  50 Hz', w / 2, 0.84, n === 1 ? 0.23 : 0.27, '#333a42'); c.strokeStyle = '#333a42'; c.lineWidth = 0.025; const x = n === 1 ? 0.12 : n === 2 ? 0.1 : w / 2 - 0.76; c.strokeRect(x, 1.1, 0.62, 0.3); tx(c, '6000', x + 0.31, 1.26, 0.22); c.strokeRect(x + 0.7, 1.1, 0.26, 0.3); tx(c, '3', x + 0.83, 1.26, 0.22); for (let i = 0; i < n; i++) { c.fillStyle = '#c8281f'; c.fillRect(w / 2 + 0.38 + (i - (n - 1) / 2) * 1.75, 1.13, 0.34, 0.24); } tx(c, 'I-ON', w / 2, 3.75, 0.2, '#c8281f', 800); };

const models = {
  mcb() {
    const g = new T.Group(); rail(g, 15); module(g, -4.55, 1, { lever: DK, print: mcbPrint(1), term: (i, s) => (s > 0 ? '1' : '2') }); module(g, -1.6, 2, { lever: DK, print: mcbPrint(2), term: (i, s) => String(i * 2 + (s > 0 ? 1 : 2)) }); module(g, 3.1, 3, { lever: DK, print: mcbPrint(3), term: (i, s) => String(i * 2 + (s > 0 ? 1 : 2)) });
    return { g, cam: [-8, 6.5, 27], at: [0.2, -0.1, 2.4], fov: 23.5, pts: { supply: [-4.55, 3.38, 4.5], lever: [3.1, 0.1, 7.5], print: [-4.55, 1.6, 6.1], flag: [-0.72, 0.8, 6.1], load: [4.85, -3.38, 4.5], rail: [6.9, 0.3, -0.4], tie: [-1.6, 0.03, 7.3] } };
  },
  elcb() {
    const g = new T.Group(); rail(g, 14);
    const pr = (four) => (c, w) => { tx(c, four ? '63 A' : '40 A', four ? w / 2 - 1.6 : 0.62, 0.42, four ? 0.5 : 0.38, '#14181d', 800); tx(c, 'IΔn 30 mA', four ? w / 2 + 1.1 : 2.25, 0.42, four ? 0.36 : 0.29, '#14181d', 800); tx(c, four ? '400 V~  50 Hz' : '230 V~  50 Hz', w / 2, 0.92, 0.28, '#333a42'); c.strokeStyle = '#333a42'; c.lineWidth = 0.03; c.strokeRect(w / 2 - 0.4, 1.15, 0.8, 0.4); c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(w / 2 - 0.32 + (i / 40) * 0.64, 1.35 - Math.sin((i / 40) * Math.PI * 2) * 0.13); c.stroke(); tx(c, 'TEST', 0.8, 3.55, 0.2, '#333a42', 700); tx(c, 'Press every month', w / 2, 3.86, 0.2, '#333a42'); };
    module(g, -3.1, 2, { rcd: 1, lever: BLU, print: pr(false), term: (i, s) => (i ? 'N' : s > 0 ? '1' : '2') }); module(g, 2.6, 4, { rcd: 1, lever: BLU, print: pr(true), term: (i, s) => (i === 3 ? 'N' : String(i * 2 + (s > 0 ? 1 : 2))) });
    return { g, cam: [-7, 6.5, 26], at: [0.5, -0.1, 2.4], fov: 23.5, pts: { supply: [-4, 3.38, 4.5], neutral: [-2.25, -3.38, 4.5], test: [-0.05, -0.9, 6.3], lever: [5.2, -0.1, 7.3], rating: [3.9, 1.65, 6.1], type: [2.6, 0.7, 6.1], rail: [6.4, 0.3, -0.4] } };
  },
  mccb() {
    const g = new T.Group(); const B = M('#2c3138', 0.5, 0, { clearcoat: 0.15 }); const B2 = M('#3a4048', 0.5);
    add(g, rb(10.5, 11.6, 6.4, 0.25), B, 0, 0, 3.2); add(g, rb(10.5, 16, 3.2, 0.2), B, 0, 0, 1.6); add(g, rb(9.9, 8.6, 1.7, 0.3), B2, 0, 0.35, 6.9);
    for (const s of [-1, 1]) for (const x of [-3.5, 0, 3.5]) { add(g, rb(2.3, 6.4, 0.5, 0.06), CU, x, s * 8.1, 3.45); add(g, cy(0.78, 0.45, 0.78, 6), ZN, x, s * 7, 3.9, H); add(g, cy(1.0, 0.1), ZN, x, s * 7, 3.72, H); add(g, cy(0.42, 0.52), BK, x, s * 10.4, 3.45, H); }
    for (const s of [-1, 1]) for (const x of [-5.15, -1.75, 1.75, 5.15]) add(g, rb(0.26, 2.6, 5.9, 0.06), B, x, s * 6.9, 2.95);
    for (const x of [-3.5, 0, 3.5]) for (let i = 0; i < 5; i++) add(g, rb(0.14, 0.9, 0.08, 0.03), BK, x - 0.7 + i * 0.35, 5.15, 6.42);
    add(g, rb(3.2, 4, 0.25, 0.15), DK, 0, 1.75, 7.78); add(g, rb(1.4, 2.9, 0.2, 0.06), BK, 0, 1.75, 7.88); add(g, rb(1.15, 1, 2.5, 0.2), M('#1a1d21', 0.45, 0, { clearcoat: 0.4 }), 0, 2.45, 8.7, -0.28); add(g, rb(1.17, 0.25, 0.3, 0.06), M('#e9ebed', 0.5), 0, 2.8, 9.85, -0.28);
    face(g, 1.2, 0.6, (c) => tx(c, 'I  ON', 0.6, 0.3, 0.38, '#fff', 800), 2.5, 3.1, 7.765); face(g, 1.4, 0.6, (c) => tx(c, 'O OFF', 0.7, 0.3, 0.38, '#fff', 800), 2.55, 0.5, 7.765); face(g, 2, 0.5, (c) => tx(c, 'TRIPPED', 1, 0.25, 0.32, '#f2c21a', 800), 2.9, 1.8, 7.765);
    add(g, rb(9.3, 2.5, 0.35, 0.12), PL2, 0, -2.45, 7.75);
    [['Ir', '100 A'], ['tr', '16 s'], ['Isd', '×8'], ['Ii', '×11']].forEach(([a, b], i) => { const x = -3.3 + i * 1.85; add(g, cy(0.5, 0.2), M('#3f7f4f', 0.5), x, -2.35, 7.98, H); add(g, rb(0.12, 0.72, 0.1, 0.03), M('#f4f5f6', 0.5), x, -2.35, 8.1, 0, 0, 0.6 - i * 0.5); face(g, 1.6, 0.42, (c) => tx(c, a, 0.8, 0.2, 0.36, '#14181d', 800), x, -1.55, 7.935); face(g, 1.7, 0.4, (c) => tx(c, b, 0.85, 0.2, 0.3, '#333a42', 700), x, -3.15, 7.935); });
    add(g, cy(0.24, 0.2), RED, 4, -2.1, 7.95, H); face(g, 1.2, 0.4, (c) => tx(c, 'TEST', 0.6, 0.2, 0.28, '#14181d', 800), 4, -2.75, 7.935);
    face(g, 3, 3.6, (c, w, h) => { c.fillStyle = '#e9ecef'; c.fillRect(0, 0, w, h); tx(c, '160 A', 1.5, 0.5, 0.62, '#14181d', 800); tx(c, 'Ue 440 V~  50 Hz', 1.5, 1.15, 0.29); tx(c, 'Icu 36 kA', 1.5, 1.6, 0.34, '#14181d', 800); tx(c, 'Ics = 100 % Icu', 1.5, 2.05, 0.29); tx(c, 'Uimp 8 kV', 1.5, 2.45, 0.29); tx(c, 'IEC 60947-2', 1.5, 3.0, 0.32, '#14181d', 700); }, -3.25, 1.95, 7.765);
    return { g, cam: [-15, 11, 46], at: [0, 0, 3.6], fov: 29, pts: { line: [-3.5, 9.2, 3.8], handle: [0, 2.7, 10], plate: [-3.25, 2.2, 7.8], dials: [-1.45, -2.35, 8.1], testb: [4, -2.1, 8.1], barrier: [5.15, 7.2, 5.6], vents: [3.5, 5.15, 6.5], load: [3.5, -9.2, 3.8] } };
  },
  mpcb() {
    const g = new T.Group(); rail(g, 8.6, 4.9); rail(g, 8.6, -5.4); const B = M('#cfd3d6', 0.45, 0, { clearcoat: 0.2 }); const D2 = M('#2a2f36', 0.5);
    const U = new T.Group(); U.position.y = 4.9; g.add(U);
    add(U, prof([[0, -4.45], [5, -4.45], [5, -2.7], [7.4, -2.5], [7.6, -2.3], [7.6, 2.3], [7.4, 2.5], [5, 2.7], [5, 4.45], [0, 4.45]], 4.5), B, 0, 0, 0);
    ['1/L1', '3/L2', '5/L3'].forEach((l, i) => { const x = -1.42 + i * 1.42; screw(U, x, 3.55, 5, 0.38); screw(U, x, -3.55, 5, 0.38); face(U, 1.3, 0.4, (c) => tx(c, l, 0.65, 0.2, 0.3, '#14181d', 800), x, 2.9, 5.03); face(U, 1.3, 0.4, (c) => tx(c, ['2/T1', '4/T2', '6/T3'][i], 0.65, 0.2, 0.3, '#14181d', 800), x, -2.92, 5.03); });
    add(U, rb(4.1, 4.3, 0.16, 0.1), D2, 0, 0, 7.62); add(U, cy(0.98, 0.3), M('#15181c', 0.5), 0, 0.7, 7.8, H); add(U, rb(0.55, 1.85, 0.85, 0.2), M('#111418', 0.4, 0, { clearcoat: 0.5 }), 0, 0.7, 8.25); add(U, rb(0.12, 0.7, 0.06, 0.02), M('#ffffff', 0.5), 0, 1.2, 8.68);
    face(U, 4, 0.5, (c) => { tx(c, 'O', 0.5, 0.25, 0.42, '#fff', 800); tx(c, 'I', 2, 0.25, 0.42, '#fff', 800); tx(c, 'TRIP', 3.45, 0.25, 0.3, '#f2c21a', 800); }, 0, 1.9, 7.712);
    add(U, cy(0.5, 0.2), BLU, -0.95, -1.45, 7.74, H); add(U, rb(0.12, 0.8, 0.1, 0.02), M('#fff', 0.5), -0.95, -1.45, 7.86, 0, 0, 0.35); face(U, 2.2, 1.7, (c) => { ['4', '4.7', '5.5', '6.3'].forEach((s, i) => { const a = -2.75 + i * 0.79; tx(c, s, 1.1 + Math.cos(a) * 0.8, 1.15 + Math.sin(a) * 0.78, 0.25, '#fff', 800); }); }, -0.95, -1.15, 7.712); face(U, 1.6, 0.5, (c) => tx(c, '4–6.3 A', 0.8, 0.25, 0.34, '#fff', 800), 1.1, -1.05, 7.712); add(U, cy(0.2, 0.12), RED, 1.1, -1.65, 7.72, H);
    const C = new T.Group(); C.position.y = -5.4; g.add(C); const D3 = M('#31363d', 0.5, 0, { clearcoat: 0.15 });
    add(C, prof([[0, -3.9], [5.2, -3.9], [5.2, -2.2], [7.6, -2.1], [7.8, -1.9], [7.8, 1.9], [7.6, 2.1], [5.2, 2.2], [5.2, 3.9], [0, 3.9]], 4.5), D3, 0, 0, 0); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) screw(C, -1.42 + i * 1.42, s * 3.05, 5.2, 0.38);
    add(C, rb(1.5, 2.2, 0.35, 0.1), M('#454b53', 0.5), 0, 0.2, 7.85); face(C, 3.6, 1, (c) => { tx(c, '9 A  AC-3', 1.8, 0.3, 0.36, '#fff', 800); tx(c, 'Coil 230 V 50 Hz', 1.8, 0.75, 0.28, '#dfe3e7'); }, 0, -1.4, 7.82);
    const col = [M('#a8322a', 0.5), M('#e0b21f', 0.5), M('#2a5ca8', 0.5)];
    for (let i = 0; i < 3; i++) { const x = -1.42 + i * 1.42; tube(g, [[x, 4.9 - 4.1, 4.4], [x, 0.1, 4.7], [x, -0.9, 4.7], [x, -1.8, 4.5]], 0.24, col[i]); tube(g, [[x, 9.0, 4.3], [x, 10.2, 4.3], [x, 12.2, 3.6]], 0.24, col[i]); tube(g, [[x, -9.0, 4.4], [x, -10.2, 4.4], [x, -12, 3.8]], 0.24, col[i]); }
    return { g, cam: [-15, 6, 46], at: [0.1, 0.1, 3.4], fov: 28, pts: { line: [-1.42, 8.45, 5.2], knob: [0, 5.7, 8.7], dial: [-0.95, 3.55, 7.9], testb: [1.1, 3.25, 7.8], out: [1.42, 1.35, 5.2], contactor: [0, -5.2, 8.1], motor: [1.42, -11, 4.2] } };
  },
  vcb() {
    const g = new T.Group(); const E2 = EPOXY;
    add(g, rb(9, 8.6, 3.6, 0.12), GREY, 0, 5.9, 4.4); add(g, rb(8.3, 7.8, 0.12, 0.05), M('#cdd2d0', 0.5), 0, 5.9, 6.25);
    add(g, rb(10, 0.9, 9.5, 0.1), M('#7b848c', 0.5, 0.5), 0, 1.25, 1.4); for (const x of [-4.4, 4.4]) for (const z of [-2.4, 5]) { add(g, cy(0.75, 0.55), DK, x, 0.75, z, 0, 0, H); add(g, cy(0.35, 0.6), ST, x, 0.75, z, 0, 0, H); }
    add(g, cy(0.55, 0.3), GRN, -2.6, 8.2, 6.4, H); add(g, cy(0.55, 0.3), RED, -1, 8.2, 6.4, H); face(g, 3.4, 0.6, (c) => { tx(c, 'ON', 0.9, 0.3, 0.42, '#14181d', 800); tx(c, 'OFF', 2.5, 0.3, 0.42, '#14181d', 800); }, -1.8, 7.25, 6.33);
    face(g, 2, 1, (c) => { c.fillStyle = '#1f8f46'; c.fillRect(0, 0, 2, 1); tx(c, 'O', 1, 0.52, 0.75, '#fff', 800); }, 1.3, 8.2, 6.33); face(g, 2, 1, (c) => { c.fillStyle = '#f2c21a'; c.fillRect(0, 0, 2, 1); c.strokeStyle = '#14181d'; c.lineWidth = 0.1; c.beginPath(); for (let i = 0; i < 7; i++) c.lineTo(0.35 + i * 0.22, i % 2 ? 0.25 : 0.75); c.stroke(); }, 3.2, 8.2, 6.33);
    face(g, 2, 0.7, (c) => { c.fillStyle = '#14181d'; c.fillRect(0, 0, 2, 0.7); tx(c, '00128', 1, 0.37, 0.48, '#fff', 700); }, 2.9, 6.9, 6.33); add(g, cy(0.42, 0.3), DK, 0.6, 6.7, 6.35, H); add(g, cy(0.2, 0.34), ST, 0.6, 6.7, 6.38, H);
    face(g, 4.6, 3, (c) => { c.fillStyle = '#eef0f2'; c.fillRect(0, 0, 4.6, 3); c.strokeStyle = '#707a84'; c.lineWidth = 0.05; c.strokeRect(0.1, 0.1, 4.4, 2.8); tx(c, 'VACUUM CIRCUIT BREAKER', 2.3, 0.5, 0.29, '#14181d', 800); [['Ur', '36 kV'], ['Up / Ud', '170 / 70 kV'], ['Ir', '1250 A'], ['Isc', '25 kA'], ['fr', '50 Hz']].forEach(([a, b], i) => { tx(c, a, 0.4, 0.98 + i * 0.4, 0.3, '#333a42', 600, 'left'); tx(c, b, 2.1, 0.98 + i * 0.4, 0.3, '#14181d', 700, 'left'); }); }, -1.6, 3.9, 6.33);
    for (const x of [-3.3, 0, 3.3]) {
      const q = new T.Group(); q.position.set(x, 0, -1.1); g.add(q); add(q, rb(1.5, 1.6, 2.4, 0.15), E2, 0, 3.6, 1.6); add(q, rb(1.5, 1.6, 2.4, 0.15), E2, 0, 8.6, 1.6);
      const pts = []; const y0 = 2.3; const y1 = 12.4; const n = 14; pts.push(new T.Vector2(0.001, y0), new T.Vector2(1.05, y0)); for (let i = 0; i < n; i++) { const y = y0 + 0.5 + (i * (y1 - y0 - 1)) / n; const big = i % 2 ? 1.42 : 1.55; pts.push(new T.Vector2(1.12, y), new T.Vector2(big, y + 0.16), new T.Vector2(big, y + 0.24), new T.Vector2(1.12, y + 0.42)); } pts.push(new T.Vector2(1.05, y1 - 0.2), new T.Vector2(0.9, y1), new T.Vector2(0.001, y1)); add(q, new T.LatheGeometry(pts, 64), E2);
      for (const y of [4.1, 10.9]) { add(q, cy(0.62, 2.6, 0.72), E2, 0, y, -2.1, H); add(q, cy(0.42, 2.4), CU, 0, y, -4.2, H); add(q, cy(0.82, 0.22), ST, 0, y, -4.9, H); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; add(q, rb(0.2, 0.24, 1.5, 0.06), AG, Math.cos(a) * 0.66, y + Math.sin(a) * 0.66, -5.6, 0, 0, a + H); } for (const z of [-5.25, -5.95]) add(q, new T.TorusGeometry(0.82, 0.05, 10, 48), ST, 0, y, z); }
    }
    return { g, cam: [24, 15, 19], at: [0.1, 6, -1.3], fov: 31, pts: { pole: [3.3, 7.6, 0.4], upper: [3.3, 10.9, -5.8], lower: [3.3, 4.1, -5.8], box: [4.5, 7.6, 3.9], buttons: [-1, 8.2, 6.6], spring: [3.2, 8.2, 6.4], plate: [-1.6, 3.9, 6.4], truck: [5, 1.25, 1.2] } };
  },
  sf6() {
    const g = new T.Group(); const STEEL = M('#aab2b8', 0.5, 0.55);
    for (const x of [-5.4, 5.4]) for (const z of [-1.1, 1.1]) { add(g, rb(0.35, 9.5, 0.1, 0.02), STEEL, x, 4.75, z); add(g, rb(0.1, 9.5, 0.35, 0.02), STEEL, x + (x < 0 ? -0.13 : 0.13), 4.75, z); add(g, rb(1, 0.14, 1, 0.03), STEEL, x, 0.07, z); }
    for (const x of [-5.4, 5.4]) for (const y of [1.6, 4, 6.4]) { add(g, rb(0.08, 3.1, 0.28, 0.02), STEEL, x, y + 0.2, 0, 0.8); add(g, rb(0.08, 0.28, 2.2, 0.02), STEEL, x, y - 1, 0); }
    add(g, rb(13, 1.3, 2.4, 0.08), M('#bfc6ca', 0.5, 0.3), 0, 10.1, 0); add(g, rb(4.2, 5.8, 2.9, 0.1), GREY, 0, 6.4, 0.35); add(g, rb(3.9, 5.4, 0.12, 0.05), M('#d3d8d6', 0.5), 0, 6.4, 1.85); add(g, rb(4.6, 0.18, 3.3, 0.05), GREY, 0, 9.35, 0.4); add(g, rb(0.18, 1.1, 0.22, 0.06), DK, 1.5, 6.4, 2.02); for (const y of [4.5, 8.3]) add(g, cy(0.1, 0.6), ST, -1.95, y, 1.95);
    face(g, 2.6, 1.5, (c) => { c.fillStyle = '#eef0f2'; c.fillRect(0, 0, 2.6, 1.5); tx(c, 'SF₆ CIRCUIT BREAKER', 1.3, 0.3, 0.2, '#14181d', 800); tx(c, '36 kV   1250 A   25 kA', 1.3, 0.66, 0.19); tx(c, 'SF₆ 3.8 bar abs. at 20 °C', 1.3, 0.96, 0.18); tx(c, '50 Hz', 1.3, 1.24, 0.18); }, -0.25, 7.6, 1.92); add(g, cy(0.5, 0.3), DK, -2.9, 9.0, 1.25, H); face(g, 0.9, 0.9, (c) => { c.fillStyle = '#f5f6f7'; c.beginPath(); c.arc(0.45, 0.45, 0.42, 0, 7); c.fill(); c.lineWidth = 0.09; for (const [a, b, k] of [[2.4, 3.6, '#c8281f'], [3.6, 4.2, '#f2c21a'], [4.2, 6.9, '#1f8f46']]) { c.strokeStyle = k; c.beginPath(); c.arc(0.45, 0.45, 0.33, a, b); c.stroke(); } c.strokeStyle = '#14181d'; c.lineWidth = 0.05; c.beginPath(); c.moveTo(0.45, 0.45); c.lineTo(0.62, 0.22); c.stroke(); }, -2.9, 9.0, 1.41);
    face(g, 1.2, 1.1, (c) => { c.fillStyle = '#f2c21a'; c.beginPath(); c.moveTo(0.6, 0.05); c.lineTo(1.15, 1.05); c.lineTo(0.05, 1.05); c.fill(); c.strokeStyle = '#14181d'; c.lineWidth = 0.06; c.stroke(); c.fillStyle = '#14181d'; c.beginPath(); c.moveTo(0.66, 0.3); c.lineTo(0.42, 0.68); c.lineTo(0.58, 0.68); c.lineTo(0.5, 0.96); c.lineTo(0.78, 0.56); c.lineTo(0.62, 0.56); c.fill(); }, 0, 5.1, 1.92);
    const ins = (p, y0, y1, r, n) => { const pts = [new T.Vector2(0.001, y0), new T.Vector2(r, y0)]; for (let i = 0; i < n; i++) { const y = y0 + 0.15 + (i * (y1 - y0 - 0.3)) / n; const k = (y1 - y0 - 0.3) / n; const R = i % 2 ? r * 1.45 : r * 1.62; pts.push(new T.Vector2(r, y), new T.Vector2(R, y + k * 0.3), new T.Vector2(R * 1.01, y + k * 0.4), new T.Vector2(r * 1.05, y + k * 0.85)); } pts.push(new T.Vector2(r, y1), new T.Vector2(0.001, y1)); add(p, new T.LatheGeometry(pts, 72), PORC); };
    for (const x of [-4.8, 0, 4.8]) { const q = new T.Group(); q.position.x = x; g.add(q); add(q, cy(0.95, 0.5), ZN, 0, 11, 0); ins(q, 11.25, 16, 0.62, 13); add(q, cy(0.95, 0.9), ZN, 0, 16.45, 0); add(q, rb(1.1, 0.16, 2.6, 0.05), AG, 0, 16.5, 1.7); for (const d of [-0.28, 0.28]) add(q, cy(0.12, 0.3), ST, d, 16.55, 2.6); ins(q, 16.9, 21.6, 0.74, 13); add(q, cy(0.95, 0.7), ZN, 0, 21.95, 0); add(q, rb(1.1, 0.16, 2.6, 0.05), AG, 0, 22.35, 1.1); add(q, cy(0.5, 0.25), ZN, 0, 22.5, -0.2); tube(q, [[0, 22.5, 2.1], [0, 23.2, 2.9], [0, 23.4, 5], [0, 22.6, 7.5]], 0.14, AG); tube(q, [[0, 16.6, 2.7], [0, 17, 3.3], [0, 17, 5.2], [0, 16, 7.6]], 0.14, AG); }
    add(g, rb(0.6, 0.05, 0.05, 0.01), CU, -5.7, 1.2, 1.35); tube(g, [[-5.6, 0.1, 1.35], [-5.6, 3, 1.35], [-5.6, 9.4, 1.35]], 0.09, M('#3d9a4a', 0.5));
    return { g, cam: [-25, 19, 50], at: [0.1, 11.6, 1], fov: 25.5, pts: { chamber: [4.8, 19.4, 0.9], support: [4.8, 13.6, 0.9], top: [0, 22.4, 1.9], mid: [0, 16.5, 2.4], cabinet: [0.9, 6.6, 2], gauge: [-2.9, 9, 1.5], frame: [5.4, 3, 1.1], earth: [-5.6, 4, 1.4] } };
  },
  panel() {
    const g = new T.Group(); const W = 5.6; const HH = 15.4; const D = 12; const IN = M('#c3c9c8', 0.6, 0.2); const door = M('#e4e7e4', 0.5, 0.05);
    const front = (x) => {
      add(g, rb(W - 0.16, 3.3, 0.16, 0.05), door, x, 13.6, D / 2); add(g, rb(W - 0.16, 7.1, 0.16, 0.05), door, x, 8.25, D / 2); add(g, rb(W - 0.16, 4.3, 0.16, 0.05), door, x, 2.4, D / 2);
      add(g, rb(1.8, 2, 0.35, 0.08), DK, x - 1.2, 13.7, D / 2 + 0.2); face(g, 1.4, 0.7, (c) => { c.fillStyle = '#9fd08a'; c.fillRect(0, 0, 1.4, 0.7); tx(c, '33.1 kV', 0.7, 0.22, 0.25, '#12240c', 700); tx(c, '412 A', 0.7, 0.5, 0.25, '#12240c', 700); }, x - 1.2, 14.15, D / 2 + 0.385); for (let i = 0; i < 4; i++) add(g, cy(0.1, 0.08), [GRN, YEL, RED, M('#dfe3e7', 0.5)][i], x - 1.7 + i * 0.33, 13.2, D / 2 + 0.4, H);
      [[RED, 0.6], [GRN, 1.3], [YEL, 2]].forEach(([m, d]) => add(g, cy(0.2, 0.2), m, x + d, 14.4, D / 2 + 0.15, H)); add(g, cy(0.38, 0.3), DK, x + 1.3, 13.3, D / 2 + 0.2, H); add(g, rb(0.14, 0.7, 0.25, 0.05), M('#eceff1', 0.5), x + 1.3, 13.3, D / 2 + 0.4, 0, 0, 0.7);
      add(g, rb(2.4, 1.3, 0.1, 0.1), DK, x, 10.4, D / 2 + 0.06); add(g, rb(2.1, 1.0, 0.1, 0.08), M('#3c5666', 0.1, 0, { clearcoat: 1 }), x, 10.4, D / 2 + 0.1); for (const y of [8.2, 2.5]) { add(g, rb(0.3, 1.5, 0.3, 0.1), DK, x + 2.1, y, D / 2 + 0.2); }
      face(g, 3, 3.4, (c) => { c.strokeStyle = '#b5241c'; c.lineWidth = 0.12; c.beginPath(); c.moveTo(0.2, 0.2); c.lineTo(2.8, 0.2); c.moveTo(1.5, 0.2); c.lineTo(1.5, 1); c.moveTo(1.5, 2); c.lineTo(1.5, 3.3); c.stroke(); c.strokeRect(1.1, 1, 0.8, 1); }, x - 0.3, 7.7, D / 2 + 0.09); face(g, 1.3, 1.2, (c) => { c.fillStyle = '#f2c21a'; c.beginPath(); c.moveTo(0.65, 0.05); c.lineTo(1.25, 1.1); c.lineTo(0.05, 1.1); c.fill(); c.strokeStyle = '#14181d'; c.lineWidth = 0.06; c.stroke(); c.fillStyle = '#14181d'; c.beginPath(); c.moveTo(0.71, 0.34); c.lineTo(0.47, 0.72); c.lineTo(0.63, 0.72); c.lineTo(0.55, 1.0); c.lineTo(0.83, 0.6); c.lineTo(0.67, 0.6); c.fill(); }, x - 0.3, 2.8, D / 2 + 0.09);
    };
    for (const x of [-W, 0]) { add(g, rb(W - 0.05, HH, D, 0.06), GREY, x, HH / 2 + 0.2, 0); front(x); }
    /* last panel: right side left open */
    const x = W; front(x); const L = x - W / 2 + 0.05; const wall = (w, h, d, a, b, c, m = IN) => add(g, rb(w, h, d, 0.03), m, a, b, c);
    wall(0.1, HH, D, L, HH / 2 + 0.2, 0, IN); wall(W, 0.12, D, x, HH + 0.15, 0, GREY); wall(W, 0.14, D, x, 0.27, 0, GREY); wall(W, HH, 0.12, x, HH / 2 + 0.2, -D / 2, GREY); wall(W, 0.1, D * 0.34, x, 11.9, D / 2 - D * 0.17); wall(W, 3.4, 0.1, x, 13.6, D / 2 - D * 0.34); wall(W, 0.1, D * 0.34 + 0, x, 4.7, D / 2 - D * 0.17 - 0.0); wall(W, 10.6, 0.1, x, 5.6, 0.3); wall(W, 0.1, 6.3, x, 9.0, -2.85); for (const z of [-D / 2, D / 2 - 0.1]) wall(0.18, HH, 0.25, x + W / 2 - 0.08, HH / 2 + 0.2, z, GREY); wall(0.18, 0.25, D, x + W / 2 - 0.08, HH + 0.1, 0, GREY); wall(0.18, 0.25, D, x + W / 2 - 0.08, 0.3, 0, GREY);
    [[-3.9, 13.4], [-2.6, 11.9], [-1.3, 10.4]].forEach(([z, y]) => { add(g, rb(W + 0.3, 0.95, 0.22, 0.04), CU, x + 0.1, y, z); add(g, cy(0.42, 0.9, 0.52), EPOXY, x + 1.4, y, z - 0.55, H); });
    for (let i = 0; i < 3; i++) { const q = x - 1.55 + i * 1.55; const A = M('#6f7f8b', 0.35, 0.25, { clearcoat: 0.6 }); add(g, cy(0.62, 5, 0.62), A, q, 8.2, 2.9); add(g, cy(0.72, 0.35), ZN, q, 10.75, 2.9); add(g, cy(0.72, 0.35), ZN, q, 5.7, 2.9); for (const y of [9.9, 6.6]) { add(g, cy(0.3, 2.4), CU, q, y, 1.5, H); add(g, cy(0.52, 0.9, 0.62), EPOXY, q, y, 0.1, H); add(g, cy(0.24, 1.6), CU, q, y, -0.9, H); } add(g, rb(0.3, y3(q, x), 0.16, 0.03), CU, q, 9.9 + y3(q, x) / 2 - 0.1, -1.6); add(g, rb(0.3, 2.6, 0.16, 0.03), CU, q, 5.5, -1.7); add(g, rb(1.15, 1.5, 1.5, 0.15), EPOXY, q, 3.9, -1.9); add(g, rb(0.3, 1.1, 0.16, 0.03), CU, q, 3, -2.9); add(g, cy(0.22, 1.9, 0.42), M('#b5322a', 0.5), q, 2.2, -2.9); add(g, cy(0.26, 1.4), DK, q, 0.9, -2.9); }
    add(g, rb(4.6, 0.9, 2.3, 0.08), M('#8b949b', 0.5, 0.5), x, 5.05, 3.4); add(g, rb(4.4, 4.6, 1.2, 0.08), M('#d5d9d7', 0.5), x, 7.6, 4.9); add(g, rb(4.6, 0.2, 0.5, 0.04), CU, x + 0.1, 0.65, 4.6); add(g, rb(0.2, 1.8, 0.5, 0.05), ST, x + 1.9, 2.6, -4.5, 0.5); add(g, cy(0.1, W - 0.8), ST, x, 1.9, -4.9, 0, 0, H);
    return { g, cam: [39, 16, 37], at: [1.5, 7.7, 0.4], fov: 23.5, pts: { lv: [x + 2.7, 13.6, 4], relay: [-W - 1.2, 13.7, 6.4], bus: [x + 2.8, 11.9, -2.6], breaker: [x + 2.1, 8.2, 2.9], ct: [x + 2.1, 3.9, -1.9], cable: [x + 1.7, 2.2, -2.9], earthbar: [x + 2.4, 0.65, 4.6], window: [0, 10.4, 6.2] } };
  },
};
const y3 = (q, x) => (q < x - 1 ? 3.4 : q > x + 1 ? 0.7 : 2.1);

Object.assign(models, equipment({ T, M, add, rb, cy, tube, prof, face, tx, screw, rail, H, mat: { PL, PL2, DK, BK, CU, AG, ST, ZN, GREY, RED, GRN, YEL, BLU, EPOXY, PORC } }));

/* ---------- render: average many frames with moving lights, for soft shade ---------- */
window.shoot = async (name, w, h, N = 200) => {
  const { g, cam, at, fov, pts, floor, back = -0.85 } = models[name]();
  const r = new T.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(w, h); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.NoToneMapping;
  const s = new T.Scene(); s.add(g); const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; s.environmentIntensity = 0.42;
  const box = new T.Box3().setFromObject(g); const c = box.getCenter(new T.Vector3()); const R = box.getSize(new T.Vector3()).length() / 2;
  const floorY = floor || ['vcb', 'sf6', 'panel'].includes(name) ? 0 : null; const fl = new T.Mesh(new T.PlaneGeometry(R * 8, R * 8), new T.ShadowMaterial({ opacity: 0.5 })); fl.receiveShadow = true; if (floorY !== null) { fl.rotation.x = -H; fl.position.y = 0; } else fl.position.z = back; s.add(fl);
  const camera = new T.PerspectiveCamera(fov, w / h, 0.5, 500); camera.position.set(...cam); camera.lookAt(...at); camera.updateMatrixWorld();
  const mk = (i) => { const l = new T.DirectionalLight('#ffffff', i); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.1, far: R * 6 }); l.shadow.bias = -0.0006; l.shadow.normalBias = R * 0.0012; l.target.position.copy(c); s.add(l, l.target); return l; };
  const key = mk(2.1); const dome = mk(1.9); const kd = new T.Vector3(...(floorY === null ? [-0.55, 0.9, 1.2] : [cam[0] > 0 ? 0.35 : -0.6, 1.25, 0.95])).normalize();
  const rt = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType }); const acc = new T.WebGLRenderTarget(w, h, { type: T.FloatType }); const q = new T.Mesh(new T.PlaneGeometry(2, 2)); const qs = new T.Scene(); qs.add(q); const qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); const vs = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
  const addM = new T.ShaderMaterial({ uniforms: { t: { value: rt.texture } }, vertexShader: vs, fragmentShader: 'varying vec2 v; uniform sampler2D t; void main(){ gl_FragColor = texture2D(t, v); }', blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, depthTest: false, depthWrite: false, transparent: true });
  const outM = new T.ShaderMaterial({ uniforms: { t: { value: acc.texture }, n: { value: N } }, vertexShader: vs, fragmentShader: `varying vec2 v; uniform sampler2D t; uniform float n; vec3 f(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); } void main(){ vec4 c = texture2D(t, v)/n; vec3 k = c.a > .001 ? c.rgb/c.a : vec3(0.); k = f(k*.66); k = mix(12.92*k, 1.055*pow(k, vec3(1./2.4))-.055, step(.0031308, k)); vec2 e = min(v, 1.-v); float d = min(e.x, e.y); gl_FragColor = vec4(k, c.a*(c.a > .995 ? smoothstep(0., .05, d) : smoothstep(0., .24, d))); }`, blending: T.NoBlending, depthTest: false });
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  r.autoClear = false; r.setRenderTarget(acc); r.clear();
  for (let i = 0; i < N; i++) {
    const j = new T.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(0.34); key.position.copy(c).addScaledVector(kd.clone().add(j).normalize(), R * 3);
    const u = rnd(); const a = rnd() * Math.PI * 2; const sr = Math.sqrt(u); const up = Math.sqrt(1 - u); const d = floorY === null ? new T.Vector3(sr * Math.cos(a), sr * Math.sin(a), up + 0.05) : new T.Vector3(sr * Math.cos(a), up + 0.05, sr * Math.sin(a)); dome.position.copy(c).addScaledVector(d.normalize(), R * 3);
    camera.setViewOffset(w, h, rnd() - 0.5, rnd() - 0.5, w, h); r.setRenderTarget(rt); r.clear(); r.render(s, camera); q.material = addM; r.setRenderTarget(acc); r.render(qs, qc);
    if (i % 25 === 0) await new Promise((f) => setTimeout(f, 0));
  }
  camera.clearViewOffset(); q.material = outM; r.setRenderTarget(null); r.clear(); r.render(qs, qc);
  const at2 = Object.fromEntries(Object.entries(pts).map(([k, p]) => { const v = new T.Vector3(...p).project(camera); return [k, [Math.round((v.x + 1) * 500) / 10, Math.round((1 - v.y) * 500) / 10]]; }));
  const blob = await new Promise((f) => r.domElement.toBlob(f, 'image/webp', 0.82)); const buf = new Uint8Array(await blob.arrayBuffer()); let str = ''; for (let i = 0; i < buf.length; i += 8192) str += String.fromCharCode(...buf.subarray(i, i + 8192)); r.dispose(); r.forceContextLoss();
  return { img: btoa(str), pts: at2, gl: r.capabilities.maxTextureSize };
};
