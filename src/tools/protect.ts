import { CURVES, SQ3, nextUp, rxIec, trafoZ, tripTime } from '../engine/cable';
import { SIZES, X50, kFactor, type Metal } from '../data/iec';
import { METAL, PH, U, big, fail, n, note, o, q, s, type Calc, type Opt } from './types';

const mm2 = SIZES.map((x) => [String(x), `${x} mm²`] as Opt);
const INS: Opt[] = [['pvc', 'PVC (70 °C)'], ['xlpe', 'XLPE / EPR (90 °C)']];
/** Typical load losses of a distribution transformer, W. Splits the impedance into R and X. */
const typPk = (S: number) => 1750 * (S / 1e5) ** 0.72;
const C_MAX = 1.05;
const ICU = [3, 4.5, 6, 10, 15, 20, 25, 36, 50, 70, 85, 100, 150];
const kappa = (r: number, x: number) => 1.02 + 0.98 * Math.exp((-3 * r) / Math.max(x, 1e-9));
const CURVE: Opt[] = [['B', 'B (3 to 5 × In)'], ['C', 'C (5 to 10 × In)'], ['D', 'D (10 to 20 × In)']];

export const PROTECT: Calc[] = [
  {
    id: 'sc-transformer', name: 'Short circuit at the transformer', cat: 'protect', kw: 'isc ik fault level secondary terminals mva',
    blurb: 'Fault current at the low-voltage terminals.',
    fields: [n('S', 'Transformer', 400, U.kVA, { min: 0.01 }), n('U', 'Secondary voltage', (_, c) => c.v3, U.V, { min: 1 }), n('uk', 'Impedance (uk)', 4, '%', { min: 0.5, max: 25, help: 'On the rating plate. Usually 4% up to 630 kVA, 6% above.' }), n('Sk', 'Fault level of the supply', 500, 'MVA', { min: 1, help: 'Ask the utility. 500 MVA is a common, cautious value for 11 kV.' })],
    run: (v) => {
      const t = trafoZ(v.S, v.U, v.uk, typPk(v.S)); const xq = (C_MAX * v.U ** 2) / (v.Sk * 1e6);
      const r = t.r; const x = t.x + xq; const Ik = (C_MAX * v.U) / (SQ3 * Math.hypot(r, x)); const In = v.S / (SQ3 * v.U);
      return { out: [big('Short-circuit current', Ik, 'A'), o('Full-load current', In, 'A'), o('Times full load', Ik / In, '×', { sig: 3 }), o('Peak current', kappa(r, x) * Math.SQRT2 * Ik, 'A'), o('Breaking capacity to buy', nextUp(ICU, Ik / 1000) ?? 'Special', 'kA')], steps: [`Z_T = {u_k|100} · {U^2|S} = ${q(t.z, 'Ω')}`, `I_k = {c · U|√{3} · Z} = {1.05 · ${v.U}|1.732 · ${q(Math.hypot(r, x), 'Ω')}} = ${q(Ik, 'A')}`], notes: [note('info', 'Every breaker in the main panel must be able to break this current.')], d: { Ik, pts: [[0, Ik]] } };
    },
    fx: ['Z_T = {u_k|100} · {U^2|S}', 'I_k = {c · U|√{3} · Z}'],
    why: 'In a dead short only the transformer and the grid hold the current back. A 4% transformer can push about 25 times its full-load current.',
    use: { t: 'Choosing the main breaker', x: 'An 800 kVA, 4% transformer feeds the main panel. Is a 25 kA breaker enough? The fault current is about 29 kA, so you need the 36 kA type.', v: { S: 800, uk: 4 } },
    dg: 'shortcircuit', ref: 'IEC 60909-0',
  },
  {
    id: 'sc-line', name: 'Short circuit along the line', cat: 'protect', kw: 'isc ik fault current at a point cable end icu breaking capacity',
    blurb: 'Fault current at any point down the cable.',
    fields: [n('S', 'Transformer', 400, U.kVA, { min: 0.01 }), n('U', 'Line voltage', (_, c) => c.v3, U.V, { min: 1 }), n('uk', 'Impedance (uk)', 4, '%', { min: 0.5, max: 25 }), n('L', 'Cable length', 50, U.m), s('A', 'Phase conductor', '50', mm2), s('N', 'Neutral conductor', '50', mm2), s('metal', 'Conductor', 'cu', METAL), n('p', 'Cables in parallel', 1, undefined, { min: 1, max: 12, int: true })],
    run: (v) => {
      const t = trafoZ(v.S, v.U, v.uk, typPk(v.S)); const m = v.metal as Metal;
      const a = rxIec(Number(v.A), m, 20); const nn = rxIec(Number(v.N), m, 20);
      if (!Number.isFinite(a.r) || !Number.isFinite(nn.r)) return fail('This size is not made in aluminium. Choose a larger one.');
      const at = (L: number) => { const k = L / 1000 / v.p; const r = t.r + a.r * k; const x = t.x + a.x * k; return { r, x, Ik: (C_MAX * v.U) / (SQ3 * Math.hypot(r, x)), I1: (C_MAX * v.U) / SQ3 / Math.hypot(r + nn.r * k, x + nn.x * k) }; };
      const e = at(v.L); const z0 = at(0); const pts = Array.from({ length: 13 }, (_, i) => [(v.L * i) / 12, at((v.L * i) / 12).Ik]);
      return { out: [big('Three-phase fault', e.Ik, 'A'), big('Phase to neutral fault', e.I1, 'A'), o('Two-phase fault', (e.Ik * SQ3) / 2, 'A'), o('At the transformer', z0.Ik, 'A'), o('Peak current', kappa(e.r, e.x) * Math.SQRT2 * e.Ik, 'A'), o('Breaking capacity to buy', nextUp(ICU, e.Ik / 1000) ?? 'Special', 'kA')], steps: [`Z_T = ${q(Math.hypot(t.r, t.x), 'Ω')},  Z_{total} = √{R^2 + X^2} = √{${q(e.r * 1000)}^2 + ${q(e.x * 1000)}^2} = ${q(Math.hypot(e.r, e.x), 'Ω')}`, `I_k = {c · U|√{3} · Z_{total}} = ${q(e.Ik, 'A')}`], notes: [note('info', 'This is the highest current, with cold conductors. Use it to choose breaking capacity. Use the lowest current to check that the breaker trips.')], d: { Ik: e.Ik, pts, L: v.L } };
    },
    fx: ['I_k = {c · U|√{3} · √{(R_T + R_L)^2 + (X_T + X_L)^2}}'],
    why: 'Every metre of cable adds resistance, so the fault current falls quickly along the line. That is why a small breaker far from the transformer can be a cheaper 6 kA type.',
    use: { t: 'Sub-panel 50 m away', x: 'The main panel sees about 15 kA. The workshop panel is 50 m away on 50 mm² copper. Can it use 10 kA breakers?', v: { S: 400, L: 50, A: '50', N: '50' } },
    dg: 'shortcircuit', ref: { IEC: 'IEC 60909-0', CEI: 'CEI 11-25 (IEC 60909)', NEC: 'NEC 110.9, 110.24', CEC: 'CEC 14-012' },
  },
  {
    id: 'sc-min', name: 'Lowest short circuit and trip check', cat: 'protect', kw: 'minimum fault current magnetic trip end of line maximum protected length',
    blurb: 'Whether the breaker trips at once for a fault at the far end.',
    fields: [n('U', 'Phase voltage', (_, c) => c.v1, U.V, { min: 1 }), n('L', 'Cable length', 60, U.m, { min: 0.1 }), s('A', 'Phase conductor', '2.5', mm2), s('N', 'Return conductor (N or PE)', '2.5', mm2), s('metal', 'Conductor', 'cu', METAL), n('In', 'Breaker', 16, 'A', { min: 0.5 }), s('cv', 'Curve', 'C', CURVE)],
    run: (v) => {
      const rho = v.metal === 'cu' ? 0.017241 : 0.028264; const S = Number(v.A); const m = S / Number(v.N); const Im = CURVES[v.cv][1] * v.In;
      const per = 1.5 * rho * (1 + m); const Ik = (0.8 * v.U * S) / (per * v.L); const Lmax = (0.8 * v.U * S) / (per * Im); const ok = Ik >= Im;
      return { out: [big('Lowest fault current', Ik, 'A'), big('Longest protected length', Lmax, 'm', { tone: ok ? 'ok' : 'bad' }), o('Instant trip needs', Im, 'A')], steps: [`I_{k,min} = {0.8 · U_0 · S|1.5 · ρ · (1 + m) · L} = {0.8 · ${v.U} · ${S}|1.5 · ${rho} · ${q(1 + m, '', 3)} · ${q(v.L)}} = ${q(Ik, 'A')}`, `I_m = ${CURVES[v.cv][1]} · I_n = ${q(Im, 'A')}`], notes: [ok ? note('ok', 'The breaker trips instantly, even for a fault at the very end.') : note('bad', `Too long. A fault at the end gives less than ${q(Im, 'A')}, so the breaker is slow. Use curve B, a thicker cable or an RCD.`)], d: { In: v.In, cv: v.cv, I: Ik } };
    },
    fx: ['I_{k,min} = {0.8 · U_0 · S|1.5 · ρ · (1 + m) · L}', 'L_{max} = {0.8 · U_0 · S|1.5 · ρ · (1 + m) · I_m}'],
    why: 'A long thin cable can hold a short circuit down to a level the breaker takes for an overload. The 0.8 allows for voltage collapse and the 1.5 for hot conductors.',
    use: { t: 'Socket at the end of the garden', x: '60 m of 2.5 mm² behind a C16 breaker. If someone cuts the cable at the far end, does it trip at once?', v: { L: 60, A: '2.5', N: '2.5', In: 16, cv: 'C' } },
    dg: 'tripcurve', ref: 'IEC 60364-4-43, 434; CEI 64-8, 533.3',
  },
  {
    id: 'k2s2', name: 'Cable short-circuit withstand (K²S²)', cat: 'protect', kw: 'k2s2 i2t adiabatic let through energy minimum section',
    blurb: 'Whether the cable survives the fault until the breaker opens.',
    fields: [n('Ik', 'Short-circuit current', 6, U.kA, { min: 0.0001 }), n('t', 'Trip time', 0.1, 's', { min: 0.0001, max: 5 }), s('A', 'Cable size', '10', mm2), s('metal', 'Conductor', 'cu', METAL), s('ins', 'Insulation', 'pvc', INS)],
    run: (v) => {
      const S = Number(v.A); const k = kFactor(v.metal, v.ins, S); const e = v.Ik ** 2 * v.t; const w = (k * S) ** 2; const Smin = Math.sqrt(e) / k; const ok = e <= w;
      return { out: [big('Smallest safe size', Smin, 'mm²', { sig: 3, tone: ok ? 'ok' : 'bad' }), big('Longest safe time', w / v.Ik ** 2, 's', { sig: 3 }), o('Fault energy I²t', e, 'A²s'), o('Cable limit K²S²', w, 'A²s'), o('Next standard size', nextUp(SIZES, Smin) ?? 'Above 300', 'mm²')], steps: [`I^2 · t = ${q(v.Ik)}^2 · ${v.t} = ${q(e)} A^2s`, `K^2 · S^2 = ${k}^2 · ${S}^2 = ${q(w)} A^2s`, `S_{min} = {√{I^2 · t}|K} = ${q(Smin, 'mm²', 3)}`], notes: [ok ? note('ok', 'The cable survives this fault.') : note('bad', 'The insulation would be destroyed. Use a larger cable or a faster device.'), note('info', 'Below 0.1 s, use the I²t value from the breaker data sheet instead of current and time.')], d: { e, w } };
    },
    fx: ['I^2 · t ≤ K^2 · S^2', 'S_{min} = {√{I^2 · t}|K}'],
    why: 'A short circuit is over so fast that no heat escapes. All of it warms the copper. K holds the metal and insulation limits: 115 for copper with PVC, 143 for copper with XLPE.',
    use: { t: 'Tap-off next to the main panel', x: 'A 10 mm² tap sits where the fault current is 6 kA. The breaker clears in 0.1 s. Does the cable survive?', v: { Ik: 6, t: 0.1, A: '10' } },
    dg: 'k2s2', ref: { IEC: 'IEC 60364-4-43, 434.5.2', CEI: 'CEI 64-8, 434.3', NEC: 'NEC 110.10', CEC: 'CEC 14-100' },
  },
  {
    id: 'earth-rcd', name: 'Earthing and RCD coordination', cat: 'protect', kw: 'tt earth resistance rcd rccb residual current device gfci touch voltage',
    blurb: 'Earth resistance and RCD that keep touch voltage safe.',
    fields: [n('R', 'Earth resistance', 40, 'Ω', { min: 0.001 }), s('I', 'RCD', '0.03', [['0.01', '10 mA'], ['0.03', '30 mA'], ['0.1', '100 mA'], ['0.3', '300 mA'], ['0.5', '500 mA'], ['1', '1 A']]), s('UL', 'Safe touch voltage', '50', [['50', '50 V (dry places)'], ['25', '25 V (wet, farms, building sites)']]), n('U0', 'Phase voltage', (_, c) => c.v1, U.V)],
    run: (v) => {
      const I = Number(v.I); const UL = Number(v.UL); const Ut = v.R * I; const ok = Ut <= UL;
      return { out: [big('Touch voltage at trip', Ut, 'V', { tone: ok ? 'ok' : 'bad' }), big('Highest earth resistance', UL / I, 'Ω'), o('Largest RCD for this earth', UL / v.R, 'A'), o('Fault current without RCD', v.U0 / v.R, 'A')], steps: [`R_E · I_{Δn} = ${v.R} · ${I} = ${q(Ut, 'V')} ${ok ? '≤' : '>'} ${UL} V`, `R_{E,max} = {U_L|I_{Δn}} = {${UL}|${I}} = ${q(UL / I, 'Ω')}`], notes: [ok ? note('ok', 'Coordinated. The metal case never stays above the safe voltage.') : note('bad', 'Not safe. Lower the earth resistance or use a more sensitive RCD.'), note('info', `A normal breaker would see only ${q(v.U0 / v.R, 'A')} here and might never trip. In a TT system the RCD is essential.`)], d: { R: v.R, Ut } };
    },
    fx: ['R_E · I_{Δn} ≤ U_L'],
    why: 'When a live wire touches a metal case, the fault current goes to earth through your electrode. The case rises to R × I. The RCD must trip before that reaches a dangerous level.',
    use: { t: 'Farm house with a poor earth', x: 'The earth tester shows 200 Ω in rocky soil. Is a 100 mA RCD still acceptable for the milking shed (25 V limit)?', v: { R: 200, I: '0.1', UL: '25' } },
    dg: 'rcd', ref: { IEC: 'IEC 60364-4-41, 411.5', CEI: 'CEI 64-8, 413.1.4', NEC: 'NEC 250.53, 210.8 (TT is not used in the NEC)', CEC: 'CEC 10-700, 26-704' },
  },
  {
    id: 'loop-tn', name: 'Earth fault loop (TN)', cat: 'protect', kw: 'zs loop impedance disconnection time tn mcb',
    blurb: 'Loop impedance check against the breaker.',
    fields: [n('U0', 'Phase voltage', (_, c) => c.v1, U.V, { min: 1 }), n('Ze', 'Loop outside the circuit (Ze)', 0.35, 'Ω'), n('L', 'Circuit length', 25, U.m), s('A', 'Phase conductor', '2.5', mm2), s('PE', 'Earth conductor', '2.5', mm2), n('In', 'Breaker', 20, 'A', { min: 0.5 }), s('cv', 'Curve', 'C', CURVE)],
    run: (v) => {
      const R = (0.017241 * 1.2 * v.L * (1 / Number(v.A) + 1 / Number(v.PE))); const x = ((X50[Number(v.A)] ?? 0.08) * 2 * v.L) / 1000;
      const Zs = Math.hypot(v.Ze + R, x); const Ia = CURVES[v.cv][1] * v.In; const Zm = (0.95 * v.U0) / Ia; const If = (0.95 * v.U0) / Zs; const ok = Zs <= Zm;
      return { out: [big('Loop impedance Zs', Zs, 'Ω', { tone: ok ? 'ok' : 'bad' }), big('Highest allowed Zs', Zm, 'Ω'), o('Fault current', If, 'A'), o('Instant trip needs', Ia, 'A'), o('On a cold meter test, stay below', 0.8 * Zm, 'Ω')], steps: [`R_1 + R_2 = ${q(R, 'Ω')}`, `Z_s = Z_e + (R_1 + R_2) = ${q(Zs, 'Ω')}`, `Z_{s,max} = {0.95 · U_0|I_a} = {0.95 · ${v.U0}|${q(Ia)}} = ${q(Zm, 'Ω')}`], notes: [ok ? note('ok', 'The breaker opens instantly on an earth fault, well inside the 0.4 s limit.') : note('bad', 'The breaker may take too long. Shorten the run, use a thicker earth wire or curve B, or add an RCD.')], d: { In: v.In, cv: v.cv, I: If } };
    },
    fx: ['Z_s = Z_e + (R_1 + R_2)', 'Z_s · I_a ≤ U_0'],
    why: 'In a TN system an earth fault runs back through metal, not soil. If that loop has low enough impedance, the current is large and the ordinary breaker opens at once.',
    use: { t: 'Testing a new socket circuit', x: 'The loop tester reads 0.95 Ω at the last socket on a C20 breaker. Is that a pass?', v: { Ze: 0.35, L: 36, A: '2.5', PE: '2.5', In: 20, cv: 'C' } },
    dg: 'earthfault', ref: 'IEC 60364-4-41, 411.4 (0.4 s at 230 V, 0.2 s at 400 V)',
  },
  {
    id: 'mcb-trip', name: 'Breaker trip time', cat: 'protect', kw: 'mcb tripping curve b c d how long overload',
    blurb: 'How long a B, C or D breaker takes at a given current.',
    fields: [n('In', 'Breaker', 16, 'A', { min: 0.5 }), s('cv', 'Curve', 'C', CURVE), n('I', 'Current', 48, U.A)],
    run: (v) => {
      const m = v.I / v.In; const t = tripTime(m, v.cv); const [a, b] = CURVES[v.cv];
      const show = (x: number) => (x === Infinity ? 'may not trip' : x >= 3600 ? 'over 1 hour' : x >= 60 ? `${q(x / 60, 'min', 2)}` : x <= 0.1 ? 'under 0.1 s' : `${q(x, 's', 2)}`);
      return { out: [big('Slowest', show(t.max)), big('Fastest', show(t.min)), o('Times rated current', m, '×', { sig: 3 }), o('Trips instantly above', b * v.In, 'A'), o('Never instantly below', a * v.In, 'A')], steps: [`m = {I|I_n} = {${q(v.I)}|${v.In}} = ${q(m, '', 3)}`], notes: [m <= 1.13 ? note('ok', 'Up to 1.13 times its rating the breaker holds for at least an hour.') : m < 1.45 ? note('warn', 'Between 1.13 and 1.45 times, it may or may not trip within the hour.') : m >= b ? note('ok', 'Magnetic trip: opens at once.') : note('info', 'Thermal trip: the bimetal strip needs time to bend.')], d: { In: v.In, cv: v.cv, I: v.I } };
    },
    fx: ['m = {I|I_n}'],
    why: 'A breaker has two triggers. A bimetal strip bends slowly with overload, and a coil snaps it open on a short circuit. The letter tells you where the coil acts.',
    use: { t: 'Breaker trips when the pump starts', x: 'A pump draws 60 A for a moment on a B10 breaker. Curve B may trip at 30 A, curve C holds to 50 A, curve D to 100 A.', v: { In: 10, cv: 'B', I: 60 } },
    dg: 'tripcurve', ref: 'IEC 60898-1',
  },
  {
    id: 'power-loss', name: 'Power loss in a cable', cat: 'protect', kw: 'joule losses i2r heat efficiency',
    blurb: 'Watts lost as heat in the cable, and what they cost.',
    fields: [s('ph', 'System', '3', PH), n('I', 'Current', 60, U.A), n('L', 'Length', 80, U.m), s('A', 'Conductor size', '16', mm2), s('metal', 'Conductor', 'cu', METAL), n('T', 'Conductor temperature', 60, '°C', { min: 0, max: 120 }), n('h', 'Hours per year', 4000, 'h', { max: 8784 }), n('price', 'Price per kWh', 8)],
    run: (v) => {
      const rx = rxIec(Number(v.A), v.metal, v.T); if (!Number.isFinite(rx.r)) return fail('This size is not made in aluminium. Choose a larger one.');
      const w = v.ph === '3' ? 3 : 2; const R = (rx.r * v.L) / 1000; const P = w * R * v.I ** 2; const E = (P * v.h) / 1000;
      return { out: [big('Power lost', P, 'W'), o('Per metre', P / v.L, 'W/m', { sig: 3 }), o('Energy lost per year', E, 'kWh'), o('Cost per year', E * v.price)], steps: [`P = ${w} · R · I^2 = ${w} · ${q(R)} · ${q(v.I)}^2 = ${q(P, 'W')}`], notes: [note('info', 'One size up often pays for itself in a few years on a line that runs all day.')], d: { R } };
    },
    fx: ['P = 3 · R · I^2', 'P_{1ph} = 2 · R · I^2'],
    why: 'Loss grows with the square of the current. Halve the current, by correcting power factor or using three phases, and the loss falls to a quarter.',
    use: { t: 'Would thicker cable pay back?', x: 'A crusher pulls 60 A for 4000 hours a year over 80 m of 16 mm². Compare the yearly cost with 25 mm².', v: { I: 60, L: 80, A: '16' } },
    dg: 'wire',
  },
  {
    id: 'cable-temp', name: 'Cable temperature', cat: 'protect', kw: 'conductor operating temperature heating',
    blurb: 'How hot the conductor gets at a given load.',
    fields: [n('I', 'Current', 20, U.A), n('Iz', 'Cable capacity (Iz)', 24, 'A', { min: 0.1, help: 'At this surrounding temperature. See Cable current capacity.' }), n('Ta', 'Surrounding temperature', 30, '°C', { min: -40, max: 80 }), s('ins', 'Insulation', 'pvc', INS)],
    run: (v) => {
      const M = v.ins === 'pvc' ? 70 : 90; if (v.Ta >= M) return fail('The surroundings are already as hot as this cable may get.');
      const T = v.Ta + (M - v.Ta) * (v.I / v.Iz) ** 2;
      return { out: [big('Conductor temperature', T, '°C', { sig: 3, tone: T <= M ? 'ok' : 'bad' }), o('Limit', M, '°C'), o('Heating above the air', T - v.Ta, '°C', { sig: 3 })], steps: [`T = T_a + (T_{max} − T_a) · ({I|I_z})^2 = ${v.Ta} + ${M - v.Ta} · ({${q(v.I)}|${v.Iz}})^2 = ${q(T, '°C', 3)}`], notes: [T <= M ? note('ok', 'Within the limit of the insulation.') : note('bad', 'Too hot. As a rule, every 8 to 10 °C over the limit halves the life of the insulation.')], d: {} };
    },
    fx: ['T = T_a + (T_{max} − T_a) · ({I|I_z})^2'],
    why: 'At its full capacity the cable just reaches its limit. Heating follows the square of the current, so at 70% load it warms only half as much.',
    use: { t: 'Warm cable behind the AC', x: 'A 2.5 mm² PVC cable (24 A) carries 20 A in a 40 °C loft, where its capacity falls to 21 A. How hot is the copper?', v: { I: 20, Iz: 21, Ta: 40 } },
    dg: 'wire',
  },
  {
    id: 'neutral-current', name: 'Neutral current', cat: 'protect', kw: 'unbalanced load balance phases in',
    blurb: 'Neutral current when the three phases are not equal.',
    fields: [n('a', 'Phase L1', 30, 'A'), n('b', 'Phase L2', 20, 'A'), n('c', 'Phase L3', 10, 'A'), n('h', 'Third harmonic', 0, '%', { max: 100, help: 'About 0% for motors and heaters, 30% or more with LED lights and computers.' })],
    run: (v) => {
      const { a, b, c } = v; const f = Math.sqrt(Math.max(0, a * a + b * b + c * c - a * b - b * c - a * c)); const h = ((a + b + c) * v.h) / 100; const N = Math.hypot(f, h); const avg = (a + b + c) / 3;
      return { out: [big('Neutral current', N, 'A'), o('From imbalance', f, 'A'), o('From harmonics', h, 'A'), o('Imbalance', avg ? (Math.max(Math.abs(a - avg), Math.abs(b - avg), Math.abs(c - avg)) / avg) * 100 : 0, '%', { sig: 3 })], steps: [`I_N = √{I_1^2 + I_2^2 + I_3^2 − I_1·I_2 − I_2·I_3 − I_1·I_3} = ${q(f, 'A')}`, ...(h ? [`I_{N} = √{${q(f)}^2 + ${q(h)}^2} = ${q(N, 'A')}`] : [])], notes: [N > Math.max(a, b, c) ? note('bad', 'The neutral carries more than any phase. Size it for this current and count it as a loaded conductor.') : note('info', 'If the neutral breaks, light loads can receive close to line voltage and burn out.')], d: { a, b, c, N: f } };
    },
    fx: ['I_N = √{I_1^2 + I_2^2 + I_3^2 − I_1·I_2 − I_2·I_3 − I_1·I_3}'],
    why: 'The three currents are 120° apart. If they are equal they cancel and the neutral carries nothing. What does not cancel returns through the neutral. Third harmonics never cancel: they add up.',
    use: { t: 'Balancing a new building', x: 'Clamp readings are 42, 18 and 25 A. How much runs in the neutral, and is it worth moving circuits?', v: { a: 42, b: 18, c: 25 } },
    dg: 'neutral', ref: 'IEC 60364-5-52, 523.6 and annex E',
  },
  {
    id: 'earth-rod', name: 'Earth rod resistance', cat: 'protect', kw: 'electrode ground rod earthing pit parallel rods',
    blurb: 'Resistance of one or more vertical earth rods.',
    fields: [n('rho', 'Soil resistivity', 100, 'Ω·m', { min: 0.1, help: 'Wet clay 20 to 50, garden soil 100, sand 500, rock 1000 or more.' }), n('L', 'Rod length', 2.5, U.m, { min: 0.1 }), n('d', 'Rod diameter', 16, U.mm, { min: 1 }), n('N', 'Number of rods', 1, undefined, { min: 1, max: 20, int: true }), n('a', 'Distance between rods', 5, U.m, { min: 0.1, show: (v) => v.N > 1 })],
    run: (v) => {
      const R1 = (v.rho / (2 * Math.PI * v.L)) * (Math.log((8 * v.L) / (v.d / 1000)) - 1);
      const lam = [0, 0, 1, 1.66, 2.15, 2.54, 2.87, 3.15, 3.39, 3.61, 3.81][Math.min(10, v.N)] || 0; const alpha = v.rho / (2 * Math.PI * R1 * (v.a || 1));
      const R = v.N > 1 ? (R1 / v.N) * (1 + lam * alpha) : R1;
      return { out: [big('Earth resistance', R, 'Ω'), ...(v.N > 1 ? [o('One rod alone', R1, 'Ω')] : []), o('Largest RCD (50 V)', 50 / R, 'A')], steps: [`R = {ρ|2π · L} · (ln{8 · L|d} − 1) = ${q(R1, 'Ω')}`, ...(v.N > 1 ? [`R_n = {R|n} · (1 + λ · {ρ|2π · R · a}) = ${q(R, 'Ω')}`] : [])], notes: [note('info', 'Soil dries out in summer and resistance can double. Always measure after installing.'), ...(v.N > 1 && v.a < v.L ? [note('warn', 'The rods are too close and share the same soil. Space them at least one rod length apart.')] : [])], d: { N: v.N } };
    },
    fx: ['R = {ρ|2π · L} · (ln{8 · L|d} − 1)', 'R_n = {R|n} · (1 + λ · {ρ|2π · R · a})'],
    why: 'Current spreads out from the rod through shells of soil. Most of the resistance is in the first metre. Going deeper helps much more than a thicker rod.',
    use: { t: 'Earth pit for a new house', x: 'Garden soil, one 2.5 m rod. If the result is too high, see what a second rod 5 m away does.', v: { rho: 100, L: 2.5, N: 2, a: 5 } },
    dg: 'earthrod', ref: 'BS 7430, IEC 60364-5-54 annex D, IS 3043',
  },
  {
    id: 'earth-strip', name: 'Buried earth strip or wire', cat: 'protect', kw: 'horizontal electrode ring ground',
    blurb: 'Resistance of a bare conductor laid in a trench.',
    fields: [n('rho', 'Soil resistivity', 100, 'Ω·m', { min: 0.1 }), n('L', 'Length', 20, U.m, { min: 0.5 }), n('d', 'Wire diameter or strip width', 10, U.mm, { min: 1 }), n('h', 'Depth', 0.6, U.m, { min: 0.05 })],
    run: (v) => { const R = (v.rho / (2 * Math.PI * v.L)) * Math.log(v.L ** 2 / (1.85 * v.h * (v.d / 1000))); return { out: [big('Earth resistance', R, 'Ω'), o('Largest RCD (50 V)', 50 / R, 'A')], steps: [`R = {ρ|2π · L} · ln{L^2|1.85 · h · d} = ${q(R, 'Ω')}`], d: { N: 1 } }; },
    fx: ['R = {ρ|2π · L} · ln{L^2|1.85 · h · d}'],
    why: 'Where rock stops you driving a rod, a long bare conductor in a trench does the job. Length matters most.',
    use: { t: 'Rocky plot', x: 'You cannot drive a rod, but the foundation trench is open. Lay 20 m of bare copper before the concrete goes in.', v: { rho: 300, L: 20 } },
    dg: 'earthrod', ref: 'BS 7430',
  },
  {
    id: 'earth-plate', name: 'Earth plate resistance', cat: 'protect', kw: 'plate electrode earthing pit gi copper',
    blurb: 'Resistance of a buried metal plate.',
    fields: [n('rho', 'Soil resistivity', 100, 'Ω·m', { min: 0.1 }), n('a', 'Plate width', 600, U.mm, { min: 50 }), n('b', 'Plate height', 600, U.mm, { min: 50 })],
    run: (v) => { const A = (v.a * v.b) / 1e6; const R = (v.rho / 4) * Math.sqrt(Math.PI / A); return { out: [big('Earth resistance', R, 'Ω'), o('Plate area', A, 'm²')], steps: [`R = {ρ|4} · √{{π|A}} = {${v.rho}|4} · √{{3.142|${q(A)}}} = ${q(R, 'Ω')}`], notes: [note('info', 'Set the plate upright, at least 1.5 m deep, in soil that stays moist. Charcoal and salt lower the soil resistivity but salt corrodes the plate.')], d: { N: 1 } }; },
    fx: ['R = {ρ|4} · √{{π|A}}'],
    why: 'A plate has a lot of surface but sits in one spot, so it is usually worse than a long rod with the same metal. A is one face of the plate.',
    use: { t: 'Traditional 600 × 600 earth pit', x: 'See what a standard plate gives in 100 Ω·m soil, then compare with a 3 m rod.', v: {} },
    dg: 'earthrod', ref: 'IS 3043, BS 7430',
  },
  {
    id: 'soil-wenner', name: 'Soil resistivity (Wenner)', cat: 'protect', kw: 'four pin earth tester megger',
    blurb: 'Soil resistivity from a four-spike test.',
    fields: [n('a', 'Distance between spikes', 3, U.m, { min: 0.1 }), n('R', 'Tester reading', 5.3, 'Ω')],
    run: (v) => { const r = 2 * Math.PI * v.a * v.R; return { out: [big('Soil resistivity', r, 'Ω·m'), o('Soil type', r < 50 ? 'Wet clay' : r < 150 ? 'Garden soil' : r < 600 ? 'Sand or dry soil' : 'Rock or gravel')], steps: [`ρ = 2π · a · R = 2π · ${q(v.a)} · ${v.R} = ${q(r, 'Ω·m')}`], d: { N: 1 } }; },
    fx: ['ρ = 2π · a · R'],
    why: 'Four spikes in a straight line, equally spaced. The tester sends current through the outer two and reads the voltage between the inner two. The result is the average down to a depth of about a.',
    use: { t: 'Before digging the earth pit', x: 'Spikes 3 m apart, the tester reads 5.3 Ω. Put the result into the earth rod tool to see how many rods you need.', v: { a: 3, R: 5.3 } },
    dg: 'earthrod', ref: 'IEEE 81',
  },
  {
    id: 'body-current', name: 'Electric shock current', cat: 'protect', kw: 'human body resistance touch voltage danger safety',
    blurb: 'Current through a person, and what it does.',
    fields: [n('Ut', 'Touch voltage', (_, c) => c.v1, 'V'), s('R', 'Skin and path', '1000', [['2000', 'Dry hands, shoes on'], ['1000', 'Damp hands'], ['500', 'Wet, bare feet']]), n('t', 'How long', 0.2, 's', { min: 0.01, max: 10 })],
    run: (v) => {
      const I = v.Ut / Number(v.R); const mA = I * 1000; const c1 = Math.min(450, Math.max(45, 45 / v.t)); // approximate c1 curve, on the cautious side
      const z = mA < 0.5 ? 'Not felt' : mA < 5 ? 'Tingling' : mA < 30 && v.t < 0.5 ? 'Painful, muscles tighten' : mA < c1 ? 'Cannot let go, breathing stops' : 'Heart fibrillation: deadly';
      return { out: [big('Current through the body', I, 'A', { tone: mA >= 30 ? 'bad' : 'warn' }), big('Likely effect', z), o('30 mA RCD', I >= 0.03 ? 'Trips' : 'May not trip')], steps: [`I = {U|R} = {${v.Ut}|${v.R}} = ${q(I, 'A')}`], notes: [note('bad', 'Rough figures for learning, not a safety limit. Isolate, lock out and prove dead before you touch.')], d: {} };
    },
    fx: ['I = {U|R_{body}}'],
    why: 'It is the current that kills, and how long it lasts. Above about 30 mA the muscles lock on. An RCD does not stop the shock; it cuts it short, usually within 0.04 s.',
    use: { t: 'Washing machine with a live case', x: '230 V on the case, wet hands and bare feet on tiles. See why bathrooms and laundries must have a 30 mA RCD.', v: { Ut: 230, R: '500', t: 0.2 } },
    dg: 'rcd', ref: 'IEC 60479-1',
  },
  {
    id: 'fuse-wire', name: 'Fuse wire', cat: 'protect', kw: 'rewirable fuse kit kat preece swg tinned copper',
    blurb: 'Current that melts a bare wire.',
    fields: [s('m', 'Wire', '80', [['80', 'Copper'], ['59.2', 'Aluminium'], ['24.6', 'Iron'], ['12.8', 'Tin'], ['10.8', 'Lead']]), s('g', 'Find', 'I', [['I', 'Melting current'], ['d', 'Wire diameter']]), n('d', 'Diameter', 0.2, 'mm', { min: 0.01, show: (v) => v.g === 'I' }), n('I', 'Melting current wanted', 15, 'A', { min: 0.01, show: (v) => v.g === 'd' })],
    run: (v) => { const k = Number(v.m); const d = v.g === 'I' ? v.d : (v.I / k) ** (2 / 3); const I = k * d ** 1.5; return { out: [big('Melts at', I, 'A', { sig: 3 }), big('Diameter', d, 'mm', { sig: 3 }), o('Rough normal current', I / 1.9, 'A', { sig: 2 })], steps: [`I = k · d^{1.5} = ${k} · ${q(d, '', 3)}^{1.5} = ${q(I, 'A', 3)}`], notes: [note('warn', 'Rewirable fuses are slow and easy to defeat with thick wire. Replace them with an MCB when you can.')], d: {} }; },
    fx: ['I = k · d^{1.5}'],
    why: "Preece's old law: a wire melts when the heat made inside beats the heat lost from its surface. For copper in mm, k is 80.",
    use: { t: 'Old kit-kat fuse on a lighting circuit', x: 'What does 0.2 mm (35 SWG) copper wire really hold? About 8 A at melting, so about 4 A in normal use.', v: { m: '80', g: 'I', d: 0.213 } },
    dg: 'fuse',
  },
  {
    id: 'rcd-leakage', name: 'RCD nuisance trips', cat: 'protect', kw: 'leakage standing residual current how many computers',
    blurb: 'How many appliances one RCD can take.',
    fields: [s('I', 'RCD', '30', [['10', '10 mA'], ['30', '30 mA'], ['100', '100 mA'], ['300', '300 mA']]), n('a', 'Computers and TVs (1.5 mA each)', 4, undefined, { int: true }), n('b', 'LED drivers (0.5 mA each)', 10, undefined, { int: true }), n('c', 'Fridge, washer, AC (1 mA each)', 3, undefined, { int: true }), n('d', 'Inverter drives (3.5 mA each)', 0, undefined, { int: true }), n('L', 'Cable length in total', 100, 'm')],
    run: (v) => { const I = v.a * 1.5 + v.b * 0.5 + v.c + v.d * 3.5 + v.L * 0.01; const lim = Number(v.I) * 0.3; const ok = I <= lim; return { out: [big('Standing leakage', I, 'mA', { tone: ok ? 'ok' : 'warn' }), o('Stay below (30%)', lim, 'mA'), o('May trip from', Number(v.I) / 2, 'mA')], steps: [`I_{leak} = Σ(n · I) = ${q(I, 'mA')}`], notes: [ok ? note('ok', 'Enough margin. Nuisance trips are unlikely.') : note('warn', 'Too much normal leakage. Split the loads over two or more RCDs or use RCBOs.')], d: {} }; },
    fx: ['I_{leak} ≤ 0.3 · I_{Δn}'],
    why: 'Filters in electronics leak a little to earth all the time. An RCD may trip at half its rating, so the leakage already there must stay low.',
    use: { t: 'RCD trips every time it rains', x: 'An office RCD feeds 8 computers and 20 LED panels. It is already close to its limit, so a little damp tips it over.', v: { a: 8, b: 20, c: 2 } },
    dg: 'rcd', ref: 'IEC 60364-5-53, 531.3.2',
  },
  {
    id: 'insulation-pi', name: 'Insulation test (PI and DAR)', cat: 'protect', kw: 'megger polarization index insulation resistance motor winding',
    blurb: 'What the megger readings say about a winding.',
    fields: [n('r30', 'Reading at 30 s', 120, 'MΩ', { min: 0.0001 }), n('r1', 'Reading at 1 min', 180, 'MΩ', { min: 0.0001 }), n('r10', 'Reading at 10 min', 420, 'MΩ', { min: 0.0001 }), n('T', 'Winding temperature', 30, '°C', { max: 150 }), n('U', 'Rated voltage', (_, c) => c.v3, 'V')],
    run: (v) => {
      const PI = v.r10 / v.r1; const dar = v.r1 / v.r30; const kt = 0.5 ** ((40 - v.T) / 10); const r40 = v.r1 * kt; const need = v.U < 1000 ? 5 : 100;
      return { out: [big('Polarization index', PI, '', { sig: 3, tone: PI >= 2 ? 'ok' : PI >= 1 ? 'warn' : 'bad' }), big('Corrected to 40 °C', r40, 'MΩ', { tone: r40 >= need ? 'ok' : 'bad' }), o('DAR (1 min / 30 s)', dar, '', { sig: 3 }), o('Minimum', need, 'MΩ')], steps: [`PI = {R_{10}|R_1} = {${v.r10}|${v.r1}} = ${q(PI, '', 3)}`, `R_{40} = R_T · 0.5^{(40 − T)/10} = ${q(r40, 'MΩ')}`], notes: [PI >= 2 && r40 >= need ? note('ok', 'Healthy, dry insulation.') : r40 < need ? note('bad', 'Below the minimum. Dry or repair the winding before you power it.') : r40 > 5000 ? note('info', 'Above 5000 MΩ the PI has no meaning. The insulation is fine.') : note('warn', 'Doubtful: damp or dirty. Clean, dry and test again.')], d: {} };
    },
    fx: ['PI = {R_{10 min}|R_{1 min}}', 'DAR = {R_{60 s}|R_{30 s}}', 'R_{40} = R_T · 0.5^{(40 − T)/10}'],
    why: 'Good insulation keeps charging up, so the reading climbs for minutes. Damp or dirty insulation leaks steadily and the reading stays flat.',
    use: { t: 'Pump motor after a flood', x: 'You dried the motor for a day. Is it safe to run? A PI under 1.5 says it needs more time in the oven.', v: { r30: 20, r1: 22, r10: 26, T: 35 } },
    dg: 'insulation', ref: 'IEEE 43',
  },
];
