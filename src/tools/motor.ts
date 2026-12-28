import { MOTOR_IEC, IN_IEC, SIZES, iecIz } from '../data/iec';
import { IN_NEC, MOTOR_NEC1, MOTOR_NEC3, T310, AWG, awgName } from '../data/nec';
import { SQ3, loadCurrent, nextUp, phK } from '../engine/cable';
import { exampleI, PH, PH3, U, big, fCos, fU, fail, isNA, n, note, o, q, s, type Calc, type Field, type Opt } from './types';

const fMech = (P = 7.5): Field => n('P', 'Motor power (shaft)', P, U.kW, { min: 0.0001 });
const fEff = (e = 88): Field => n('eff', 'Efficiency', e, '%', { min: 1, max: 100 });
const fPoles = (): Field => s('p', 'Poles', '4', ['2', '4', '6', '8', '10', '12'].map((x) => [x, `${x} poles`] as Opt));
const sync = (f: number, p: number) => (120 * f) / p;

export const MOTOR: Calc[] = [
  {
    id: 'motor-current', name: 'Motor current', cat: 'motor', kw: 'full load amps fla kw hp',
    blurb: 'Line current of a running motor.',
    fields: [s('ph', 'System', '3', PH3), fMech(), fU(), fCos(0.84), fEff()],
    run: (v) => { const I = loadCurrent(v.P, v.U, v.cos, v.ph, v.eff / 100); const Pin = v.P / (v.eff / 100); return { out: [big('Motor current', I, 'A'), o('Electric input', Pin, 'W'), o('Heat lost', Pin - v.P, 'W'), o('Overload relay setting', I, 'A')], steps: [`I = {P|${v.ph === '3' ? '√{3} · ' : ''}U${v.ph === 'dc' ? '' : ' · cosφ'} · η} = {${q(v.P)}|${v.ph === '3' ? '1.732 · ' : ''}${q(v.U)}${v.ph === 'dc' ? '' : ` · ${v.cos}`} · ${v.eff / 100}} = ${q(I, 'A')}`], d: { P: v.P, Pin } }; },
    fx: ['I_{3ph} = {P|√{3} · U · cosφ · η}', 'I_{1ph} = {P|U · cosφ · η}'],
    why: 'The plate shows the power at the shaft. The motor takes more than that from the line, because some turns into heat (η) and some of the current only magnetises (cosφ).',
    use: { t: '10 hp irrigation pump', x: 'No readable plate, but you know it is 7.5 kW, three-phase. What should the clamp meter show at full load?', v: { P: 7.5 } },
    dg: 'motorflow',
  },
  {
    id: 'motor-power', name: 'Motor power', cat: 'motor', kw: 'shaft output kw hp from current',
    blurb: 'Shaft power from the measured current.',
    fields: [s('ph', 'System', '3', PH3), n('I', 'Current', 15, U.A), fU(), fCos(0.84), fEff()],
    run: (v) => { const Pin = phK(v.ph) * v.U * v.I * (v.ph === 'dc' ? 1 : v.cos); const P = (Pin * v.eff) / 100; return { out: [big('Shaft power', P, 'W'), big('In horsepower', P / 745.7, 'hp'), o('Electric input', Pin, 'W'), o('Heat lost', Pin - P, 'W')], steps: [`P = ${v.ph === '3' ? '√{3} · ' : ''}U · I${v.ph === 'dc' ? '' : ' · cosφ'} · η = ${q(P, 'W')}`], d: { P, Pin } }; },
    fx: ['P = √{3} · U · I · cosφ · η', '1 hp = 745.7 W'],
    why: 'Input power from the clamp meter, minus what the motor loses as heat, is what reaches the shaft.',
    use: { t: 'Is the motor overloaded?', x: 'A 7.5 kW mixer motor draws 17 A. Work out the shaft power: if it is well above 7.5 kW, the motor is overloaded.', v: { I: 17 } },
    dg: 'motorflow',
  },
  {
    id: 'motor-voltage', name: 'Motor voltage', cat: 'motor', kw: 'supply voltage from power current',
    blurb: 'Voltage at the terminals from power and current.',
    fields: [s('ph', 'System', '3', PH3), fMech(), n('I', 'Current', 15, U.A, { min: 0.001 }), fCos(0.84), fEff()],
    run: (v) => { const V = loadCurrent(v.P, v.I, v.cos, v.ph, v.eff / 100); return { out: [big('Voltage', V, 'V')], steps: [`U = {P|${v.ph === '3' ? '√{3} · ' : ''}I${v.ph === 'dc' ? '' : ' · cosφ'} · η} = ${q(V, 'V')}`], d: { P: v.P, Pin: v.P / (v.eff / 100) } }; },
    fx: ['U = {P|√{3} · I · cosφ · η}'],
    why: 'At the same load, a lower voltage means a higher current. Motors accept about ±10% before they overheat.',
    use: { t: 'Motor runs hot in the evening', x: 'The 7.5 kW motor draws 16.5 A in the evening and 14.6 A in the morning. The supply is sagging at peak time.', v: { P: 7.5, I: 16.5 } },
    dg: 'motorflow',
  },
  {
    id: 'motor-efficiency', name: 'Motor efficiency', cat: 'motor', kw: 'eta losses ie class',
    blurb: 'Share of the electric power that reaches the shaft.',
    fields: [s('ph', 'System', '3', PH3), fMech(), fU(), n('I', 'Current', exampleI(7500, 0.85 * 0.88), U.A, { min: 0.001 }), fCos(0.85)],
    run: (v) => { const Pin = phK(v.ph) * v.U * v.I * (v.ph === 'dc' ? 1 : v.cos); const e = (v.P / Pin) * 100; if (e > 100) return fail('The shaft cannot give more than the motor takes in. Check the current and the power factor.'); return { out: [big('Efficiency', e, '%', { sig: 3 }), o('Electric input', Pin, 'W'), o('Heat lost', Pin - v.P, 'W')], steps: [`η = {P_{shaft}|P_{in}} · 100 = {${q(v.P, 'W')}|${q(Pin, 'W')}} · 100 = ${q(e, '%', 3)}`], d: { P: v.P, Pin } }; },
    fx: ['η = {P_{shaft}|√{3} · U · I · cosφ}'],
    why: 'What does not reach the shaft heats the motor. A 1% gain on a motor that runs all day saves more than the motor costs over its life.',
    use: { t: 'Repair or replace?', x: 'A 20-year-old rewound motor takes 9.6 kW to give 7.5 kW. A new IE3 one gives over 90%.', v: { P: 7.5, I: 16.3 } },
    dg: 'motorflow', ref: 'IEC 60034-30-1 (IE classes)',
  },
  {
    id: 'motor-pf', name: 'Motor power factor', cat: 'motor', kw: 'cos phi motor',
    blurb: 'Power factor from plate or measured values.',
    fields: [s('ph', 'System', '3', PH), fMech(), fU(), n('I', 'Current', exampleI(7500, 0.82 * 0.88), U.A, { min: 0.001 }), fEff()],
    run: (v) => { const pf = v.P / (phK(v.ph) * v.U * v.I * (v.eff / 100)); if (pf > 1) return fail('Power factor cannot be above 1. Check the current and the efficiency.'); const S = phK(v.ph) * v.U * v.I; return { out: [big('Power factor', pf, '', { sig: 3 }), o('Angle φ', (Math.acos(pf) * 180) / Math.PI, '°'), o('Reactive power', S * Math.sqrt(1 - pf * pf), 'var')], steps: [`cosφ = {P|√{3} · U · I · η} = ${q(pf, '', 3)}`], d: { P: S * pf, Q: S * Math.sqrt(1 - pf * pf), S, cos: pf } }; },
    fx: ['cosφ = {P|√{3} · U · I · η}'],
    why: 'A lightly loaded motor still needs its full magnetising current, so its power factor falls. At a quarter load it can drop to 0.5.',
    use: { t: 'Oversized motor on a conveyor', x: 'A 15 kW motor gives only 5 kW to the belt and still draws 15 A. See how poor the power factor is.', v: { P: 5, I: 15, eff: 82 } },
    dg: 'triangle',
  },
  {
    id: 'motor-slip', name: 'Motor slip', cat: 'motor', kw: 'slip percentage rotor frequency',
    blurb: 'How far the rotor lags behind the magnetic field.',
    fields: [n('f', 'Frequency', (_, c) => c.f, 'Hz', { min: 1 }), fPoles(), n('nr', 'Rotor speed', (v) => (v.f === 60 ? 1750 : 1450), 'rpm')],
    run: (v) => { const ns = sync(v.f, Number(v.p)); const sl = ((ns - v.nr) / ns) * 100; if (sl < 0) return fail('The rotor is faster than the field. Check the number of poles, or the machine is running as a generator.'); return { out: [big('Slip', sl, '%', { sig: 3 }), o('Synchronous speed', ns, 'rpm'), o('Speed difference', ns - v.nr, 'rpm'), o('Rotor frequency', (v.f * sl) / 100, 'Hz')], steps: [`n_s = {120 · f|p} = {120 · ${v.f}|${v.p}} = ${q(ns, 'rpm')}`, `s = {n_s − n|n_s} · 100 = ${q(sl, '%', 3)}`], notes: sl > 8 ? [note('warn', 'High slip. Look for overload, low voltage or a broken rotor bar.')] : [], d: { s: sl / 100, k: 2.5 } }; },
    fx: ['n_s = {120 · f|p}', 's = {n_s − n|n_s}'],
    why: 'The rotor must turn a little slower than the field, or no current would be induced in it and there would be no torque. More load means more slip.',
    use: { t: 'Checking load with a tachometer', x: 'The plate says 1450 rpm at full load. Your tachometer shows 1475, so slip is half: the motor is at about 50% load.', v: { p: '4', nr: 1475 } },
    dg: 'torque',
  },
  {
    id: 'motor-speed', name: 'Motor speed', cat: 'motor', kw: 'rpm synchronous poles frequency vfd',
    blurb: 'Speed from frequency, poles and slip.',
    fields: [n('f', 'Frequency', (_, c) => c.f, 'Hz', { min: 0.1 }), fPoles(), n('sl', 'Slip', 3, '%', { max: 99 })],
    run: (v) => { const ns = sync(v.f, Number(v.p)); const nr = ns * (1 - v.sl / 100); return { out: [big('Shaft speed', nr, 'rpm'), o('Synchronous speed', ns, 'rpm'), o('Angular speed', (nr * 2 * Math.PI) / 60, 'rad/s')], steps: [`n_s = {120 · f|p} = ${q(ns, 'rpm')}`, `n = n_s · (1 − s) = ${q(nr, 'rpm')}`], d: { s: v.sl / 100, k: 2.5 } }; },
    fx: ['n = {120 · f|p} · (1 − s)'],
    why: 'The field turns once per pair of poles per cycle. More poles, slower motor. A drive (VFD) changes f, and the speed follows.',
    use: { t: 'Slowing a fan with a drive', x: 'A 4-pole fan motor on a VFD set to 35 Hz. What speed does it run at?', v: { f: 35, p: '4' } },
    dg: 'torque',
  },
  {
    id: 'motor-poles', name: 'Motor poles', cat: 'motor', kw: 'number of poles from rpm',
    blurb: 'Number of poles from the plate speed.',
    fields: [n('f', 'Frequency', (_, c) => c.f, 'Hz', { min: 1 }), n('nr', 'Plate speed', 960, 'rpm', { min: 10 })],
    run: (v) => { const p = 2 * Math.max(1, Math.floor((60 * v.f) / v.nr + 1e-9)); const ns = sync(v.f, p); if (v.nr > ns) return fail('Too fast for a motor at this frequency.'); return { out: [big('Poles', p), o('Synchronous speed', ns, 'rpm'), o('Slip', ((ns - v.nr) / ns) * 100, '%', { sig: 3 })], steps: [`p = {120 · f|n} = {120 · ${v.f}|${v.nr}} = ${q((120 * v.f) / v.nr, '', 3)} → ${p}`], d: { s: (ns - v.nr) / ns, k: 2.5 } }; },
    fx: ['p = {120 · f|n}  (round down to an even number)'],
    why: 'Motors can only have 2, 4, 6, 8 poles and so on. The plate speed is always a little under the exact figure because of slip.',
    use: { t: 'Ordering a replacement', x: 'The old plate shows 960 rpm at 50 Hz. The supplier asks how many poles.', v: { f: 50, nr: 960 } },
    dg: 'torque',
  },
  {
    id: 'motor-torque', name: 'Motor torque', cat: 'motor', kw: 'nm kgm shaft torque',
    blurb: 'Turning force from power and speed.',
    fields: [fMech(), n('nr', 'Speed', 1450, 'rpm', { min: 0.1 }), n('r', 'Pulley or drum radius', 100, U.mm, { min: 0.1 })],
    run: (v) => { const T = (60 * v.P) / (2 * Math.PI * v.nr); return { out: [big('Torque', T, 'N·m'), o('In kgf·m', T / 9.80665, 'kgf·m'), o('In lb·ft', T * 0.737562, 'lb·ft'), o('Pull at the pulley', T / (v.r / 1000), 'N')], steps: [`T = {60 · P|2π · n} = 9.55 · {${q(v.P)}|${v.nr}} = ${q(T, 'N·m')}`], d: { s: 0.033, k: 2.5 } }; },
    fx: ['T = {60 · P|2π · n} = 9.55 · {P|n}'],
    why: 'The same power at half the speed gives twice the torque. That is why slow motors are bigger, and why gearboxes work.',
    use: { t: 'Hoist for a building site', x: 'A 2.2 kW, 1430 rpm motor drives a 60 mm radius drum directly. How much can it lift before gearing?', v: { P: 2.2, nr: 1430, r: 60 } },
    dg: 'torque',
  },
  {
    id: 'motor-max-torque', name: 'Maximum torque', cat: 'motor', kw: 'breakdown pull-out torque kloss',
    blurb: 'Pull-out torque and the speed where it happens.',
    fields: [fMech(), n('f', 'Frequency', (_, c) => c.f, 'Hz', { min: 1 }), fPoles(), n('nr', 'Full-load speed', (v) => Math.round(sync(v.f, Number(v.p)) * 0.967), 'rpm', { min: 1 }), n('k', 'Tmax / Tn (from the catalogue)', 2.5, undefined, { min: 1.05, max: 6 }), n('dU', 'Supply voltage', 100, '%', { min: 30, max: 120 })],
    run: (v) => {
      const ns = sync(v.f, Number(v.p)); const sn = (ns - v.nr) / ns; if (sn <= 0) return fail('Full-load speed must be below the synchronous speed.');
      const Tn = (60 * v.P) / (2 * Math.PI * v.nr); const sb = sn * (v.k + Math.sqrt(v.k ** 2 - 1)); const u = (v.dU / 100) ** 2;
      return { out: [big('Maximum torque', Tn * v.k * u, 'N·m'), o('Full-load torque', Tn, 'N·m'), o('Speed at maximum torque', ns * (1 - Math.min(1, sb)), 'rpm'), o('Slip at maximum torque', sb * 100, '%', { sig: 3 }), o('Starting torque (estimate)', (2 * Tn * v.k * u) / (1 / sb + sb), 'N·m')], steps: [`T_n = 9.55 · {P|n} = ${q(Tn, 'N·m')}`, `T_{max} = k · T_n · ({U|U_n})^2 = ${q(Tn * v.k * u, 'N·m')}`, `s_b = s_n · (k + √{k^2 − 1}) = ${q(sb * 100, '%', 3)}`], notes: v.k * u < 1.3 ? [note('bad', 'Too little reserve. The motor may stall at full load on this voltage.')] : [], d: { s: sn, k: v.k } };
    },
    fx: ['T_{max} = k · T_n · ({U|U_n})^2', '{T|T_{max}} = {2|{s|s_b} + {s_b|s}}'],
    why: 'Past this peak the motor stalls. Torque follows the square of the voltage: at 80% voltage only 64% of the torque is left. Starting torque of real motors is usually higher than this simple estimate.',
    use: { t: 'Crusher stalls on low voltage', x: 'The supply drops to 80% on a hot afternoon. How much torque is left before the crusher jams?', v: { P: 15, dU: 80 } },
    dg: 'torque',
  },
  {
    id: 'motor-flc', name: 'Full-load current table', cat: 'motor', kw: 'flc fla nec 430.250 430.248 iec 60947',
    blurb: 'Standard full-load current for a motor size.',
    fields: [
      s('ph', 'System', '3', PH, { show: (_, c) => isNA(c) }),
      s('kw', 'Motor', '7.5', MOTOR_IEC.map(([k]) => [String(k), `${k} kW`] as Opt), { show: (_, c) => !isNA(c) }),
      s('hp', 'Motor', '10', (v) => (v.ph === '1' ? MOTOR_NEC1 : MOTOR_NEC3).map(([h]) => [String(h), `${{ 0.167: '1/6', 0.25: '1/4', 0.333: '1/3', 0.5: '1/2', 0.75: '3/4', 1.5: '1-1/2', 7.5: '7-1/2' }[h] ?? h} hp`] as Opt), { show: (_, c) => isNA(c) }),
      s('vn', 'Voltage', (v) => (v.ph === '1' ? '230' : '460'), (v) => (v.ph === '1' ? [['115', '115 V'], ['230', '230 V']] : [['208', '208 V'], ['230', '230 V'], ['460', '460 V'], ['575', '575 V']]), { show: (_, c) => isNA(c) }),
      n('Ux', 'Voltage', (_, c) => c.v3, 'V', { min: 100, max: 1000, show: (_, c) => !isNA(c) }),
    ],
    run: (v, c) => {
      if (isNA(c)) {
        const I = v.ph === '1' ? MOTOR_NEC1.find((r) => String(r[0]) === v.hp)![v.vn === '115' ? 1 : 2] : MOTOR_NEC3.find((r) => String(r[0]) === v.hp)![({ 208: 1, 230: 2, 460: 3, 575: 4 } as Record<string, 1 | 2 | 3 | 4>)[v.vn]];
        return { out: [big('Full-load current', I, 'A'), o('Conductors at least (125%)', I * 1.25, 'A'), o('Largest inverse-time breaker (250%)', nextUp(IN_NEC, I * 2.5) ?? 'See code', 'A')], steps: [`Table ${v.ph === '1' ? '430.248' : '430.250'}: ${v.hp} hp at ${v.vn} V → ${I} A`], notes: [note('info', 'Use the table for conductors and breakers. Use the motor plate current for the overload relay (430.6).')], d: {} };
      }
      const I4 = MOTOR_IEC.find((r) => String(r[0]) === v.kw)![1]; const I = (I4 * 400) / v.Ux;
      return { out: [big('Full-load current', I, 'A'), o('At 400 V', I4, 'A'), o('At 690 V', (I4 * 400) / 690, 'A')], steps: [`I = I_{400} · {400|U} = ${I4} · {400|${v.Ux}} = ${q(I, 'A')}`], notes: [note('info', 'Typical 4-pole motor. The plate on your motor always wins.')], d: {} };
    },
    fx: ['I_U = I_{400} · {400|U}'],
    why: 'Standard tables save you from guessing efficiency and power factor. They give a typical current for each size, good for choosing cables and contactors before the motor arrives.',
    use: { t: 'Quoting before the motor is bought', x: 'The customer only says "a 7.5 kW motor". Get the current for the quote.', v: { kw: '7.5', hp: '10' } },
    dg: 'motorflow', ref: { IEC: 'IEC 60947-4-1 annex G', CEI: 'CEI EN 60947-4-1 annex G', NEC: 'NEC tables 430.248 and 430.250', CEC: 'CEC tables 44 and 45 (same values)' },
  },
  {
    id: 'motor-start', name: 'Starting current', cat: 'motor', kw: 'inrush locked rotor lra dol star delta soft starter',
    blurb: 'Current and torque at start for each starting method.',
    fields: [n('In', 'Full-load current', 15, U.A, { min: 0.001 }), n('k', 'Direct start ratio (Ia/In)', 7, undefined, { min: 1, max: 15, help: 'On the plate or in the catalogue. Usually 5 to 8.' }), n('t', 'Direct start torque (Ta/Tn)', 2.2, undefined, { min: 0.1, max: 6 }), s('m', 'Starter', 'dol', [['dol', 'Direct on line (DOL)'], ['yd', 'Star-delta'], ['ss', 'Soft starter'], ['at', 'Autotransformer 65%'], ['vfd', 'Inverter (VFD)']]), n('lim', 'Soft starter limit (× In)', 3.5, undefined, { min: 1, max: 8, show: (v) => v.m === 'ss' })],
    run: (v) => {
      const D = v.In * v.k; const r = { dol: [1, 1], yd: [1 / 3, 1 / 3], ss: [v.lim / v.k, (v.lim / v.k) ** 2], at: [0.4225, 0.4225], vfd: [1.5 / v.k, 1.5 / v.t] }[v.m as string]!; const I = D * Math.min(1, r[0]);
      return { out: [big('Starting current', I, 'A'), o('Times full load', I / v.In, '×', { sig: 3 }), o('Starting torque', v.t * Math.min(v.m === 'vfd' ? 9 : 1, r[1]) * 100, '% of Tn', { sig: 3 }), o('Direct on line would be', D, 'A')], steps: [`I_{DOL} = k · I_n = ${v.k} · ${q(v.In)} = ${q(D, 'A')}`, ...(v.m === 'yd' ? [`I_{YΔ} = {I_{DOL}|3} = ${q(I, 'A')}`] : v.m === 'at' ? [`I = 0.65^2 · I_{DOL} = ${q(I, 'A')}`] : [])], notes: v.m === 'yd' ? [note('warn', 'Star-delta also cuts the torque to a third. Good for fans and pumps, poor for loaded conveyors and compressors.')] : [], d: { m: v.m } };
    },
    fx: ['I_{DOL} = k · I_n', 'I_{YΔ} = {I_{DOL}|3}', 'T_{start} ∝ U^2'],
    why: 'At standstill the motor is like a transformer with a shorted secondary, so it pulls many times its normal current. Lowering the voltage lowers the current, but torque falls even faster.',
    use: { t: 'Lights dip when the lift starts', x: 'A 15 A lift motor on direct start draws over 100 A. See what star-delta or a VFD would do.', v: { In: 15, k: 7, m: 'yd' } },
    dg: 'starters', ref: 'IEC 60947-4-1; NEC 430.7 code letters',
  },
  {
    id: 'motor-1ph', name: 'Three-phase motor on single-phase', cat: 'motor', kw: 'steinmetz capacitor three phase to single phase conversion',
    blurb: 'Run and start capacitors to use one phase only.',
    fields: [n('In', 'Plate current at this connection', 3.3, 'A', { min: 0.01 }), n('U', 'Single-phase supply', (_, c) => c.v1, U.V, { min: 10 }), s('con', 'Motor connected in', 'D', [['D', 'Delta'], ['Y', 'Star']]), n('f', 'Frequency', (_, c) => c.f, 'Hz', { min: 1 }), n('P', 'Plate power', 0.75, U.kW)],
    run: (v) => {
      const C = (((v.con === 'D' ? 4800 : 2800) * v.In) / v.U) * (50 / v.f) * 1e-6;
      return { out: [big('Run capacitor', C, 'F', { sig: 3 }), big('Start capacitor', C * 2, 'F', { sig: 3 }), o('Power you can expect', v.P * 0.7, 'W'), o('Capacitor voltage at least', v.U * 1.6 > 400 ? 450 : 400, 'V AC')], steps: [`C = ${v.con === 'D' ? 4800 : 2800} · {I|U} · {50|f} = ${q(C, 'F', 3)}`], notes: [note('warn', 'Only for small motors, up to about 2.2 kW. Disconnect the start capacitor when the motor reaches speed. A small VFD with single-phase input does this job better.'), note('bad', 'Capacitors stay charged. Discharge them through a resistor before touching.')], d: { con: v.con } };
    },
    fx: ['C_Δ = 4800 · {I|U}  µF at 50 Hz', 'C_Y = 2800 · {I|U}  µF at 50 Hz'],
    why: 'The capacitor shifts the current in the third terminal, so the motor sees something close to a rotating field. It only balances at one load, so you lose about 30% of the power.',
    use: { t: 'Three-phase drill press at home', x: 'A 0.75 kW, 230/400 V motor draws 3.3 A in delta. Which capacitor makes it run from a house socket?', v: { In: 3.3, con: 'D', P: 0.75 } },
    dg: 'steinmetz',
  },
  {
    id: 'motor-protection', name: 'Motor cable and protection', cat: 'motor', kw: 'contactor overload relay breaker motor circuit',
    blurb: 'Breaker, overload, contactor and cable for one motor.',
    fields: [n('In', 'Full-load current', 15, 'A', { min: 0.1 }), s('st', 'Starting', 'dol', [['dol', 'Direct on line'], ['yd', 'Star-delta']]), n('k', 'Start ratio (Ia/In)', 7, undefined, { min: 1, max: 12 }), n('sf', 'Service factor', 1.15, undefined, { min: 1, max: 1.4, show: (_, c) => isNA(c) })],
    run: (v, c) => {
      const pk = v.In * v.k * (v.st === 'yd' ? 1 / 3 : 1);
      if (isNA(c)) {
        const Iw = 1.25 * v.In; const w = AWG.find((x) => T310.cu[x][1] >= Iw)!; const br = nextUp(IN_NEC, 2.5 * v.In);
        return { out: [big('Wire (copper, 75 °C)', w ? awgName(w) : 'Above 1000 kcmil'), big('Breaker, at most', br ?? 'See code', 'A'), o('Overload relay, at most', v.In * (v.sf >= 1.15 ? 1.25 : 1.15), 'A'), o('Wire ampacity at least', Iw, 'A'), o('Starting current', pk, 'A')], steps: [`I_{wire} ≥ 1.25 · I_n = ${q(Iw, 'A')}`, `I_{breaker} ≤ 2.5 · I_n = ${q(2.5 * v.In, 'A')}`, `I_{OL} ≤ ${v.sf >= 1.15 ? 1.25 : 1.15} · I_n`], notes: [note('info', 'A motor breaker may be larger than the wire rating. It covers short circuits; the overload relay covers the wire and motor.')], d: {} };
      }
      const D = IN_IEC.find((x) => x >= v.In * 1.05 && x * 10 >= pk * 1.1); const sz = SIZES.find((x) => (iecIz('B2', 'cu', 'pvc', 3, x) ?? 0) >= (D ?? 1e9));
      return { out: [big('Breaker', D ? `D${D}` : 'Use a motor breaker'), big('Cable (method B2)', sz ? `${sz} mm²` : 'See Cable sizing'), o('Overload relay', v.st === 'yd' ? v.In / SQ3 : v.In, 'A'), o('Contactor (AC-3) at least', v.st === 'yd' ? v.In / SQ3 : v.In, 'A'), o('Starting current', pk, 'A')], steps: [`I_{start} = ${q(pk, 'A')}`, `10 · I_{n,D} ≥ 1.1 · I_{start}`, ...(v.st === 'yd' ? [`I_{OL} = {I_n|√{3}} = ${q(v.In / SQ3, 'A')}  (relay inside the delta)`] : [])], notes: [note('info', 'An adjustable motor breaker set to the plate current protects the motor better than an MCB.')], d: {} };
    },
    fx: ['I_{OL} = I_n', 'I_{OL,YΔ} = {I_n|√{3}}', '10 · I_{breaker} ≥ I_{start}'],
    why: 'Two jobs, two devices. The breaker handles short circuits and must ride through the start. The overload relay watches for slow overheating and is set to the motor plate.',
    use: { t: 'Starter panel for a 7.5 kW pump', x: 'Full-load current 15 A, direct start. Pick the breaker, relay setting, contactor and cable.', v: { In: 15 } },
    dg: 'starters', ref: { IEC: 'IEC 60947-4-1, IEC 60364-5-55', CEI: 'CEI 64-8, 552', NEC: 'NEC 430.22, 430.32, 430.52', CEC: 'CEC 28-106, 28-200, 28-306' },
  },
  {
    id: 'motor-pfc', name: 'Motor capacitor', cat: 'motor', kw: 'power factor correction single motor capacitor',
    blurb: 'Capacitor to fit right at one motor.',
    fields: [fMech(11), fEff(89), n('c1', 'Power factor now', 0.82, undefined, { min: 0.1, max: 1 }), n('c2', 'Power factor wanted', 0.95, undefined, { min: 0.1, max: 1 }), fU(), n('i0', 'No-load current', 40, '% of In', { min: 5, max: 90 })],
    run: (v, c) => {
      if (v.c2 <= v.c1) return fail('The wanted power factor must be higher than the present one.');
      const V = c.v3; const Pin = v.P / (v.eff / 100); const Q = Pin * (Math.tan(Math.acos(v.c1)) - Math.tan(Math.acos(v.c2))); const In = Pin / (SQ3 * V * v.c1); const lim = 0.9 * SQ3 * V * In * (v.i0 / 100);
      return { out: [big('Capacitor', Math.min(Q, lim), 'var'), o('Needed for the target', Q, 'var'), o('Safe limit at the motor', lim, 'var')], steps: [`Q = P_{in} · (tanφ_1 − tanφ_2) = ${q(Q, 'var')}`, `Q_{max} = 0.9 · √{3} · U · I_0 = ${q(lim, 'var')}`], notes: [Q > lim ? note('warn', 'The limit applies. A larger capacitor could make the motor generate a dangerous voltage after you switch it off.') : note('ok', 'Safe to connect directly at the motor.')], d: { P: Pin, Q1: Pin * Math.tan(Math.acos(v.c1)), Q2: Pin * Math.tan(Math.acos(v.c2)), Qc: Q, c1: v.c1, c2: v.c2 } };
    },
    fx: ['Q = P_{in} · (tanφ_1 − tanφ_2)', 'Q_{max} = 0.9 · √{3} · U · I_0'],
    why: 'A capacitor at the motor also relieves the motor cable. But if it covers more than the magnetising current, the motor can excite itself as it spins down.',
    use: { t: 'Long cable to a borewell', x: 'An 11 kW submersible at the end of 200 m. A capacitor at the starter cuts the current in the whole feeder.', v: { P: 11 } },
    dg: 'pfc',
  },
  {
    id: 'pulley', name: 'Pulley and belt', cat: 'motor', kw: 'belt drive speed ratio diameter',
    blurb: 'Speed or pulley size for a belt drive.',
    fields: [n('n1', 'Motor speed', 1450, 'rpm', { min: 1 }), n('d1', 'Motor pulley', 80, U.mm, { min: 1 }), s('g', 'Find', 'n2', [['n2', 'Machine speed'], ['d2', 'Machine pulley']]), n('d2', 'Machine pulley', 240, U.mm, { min: 1, show: (v) => v.g === 'n2' }), n('n2', 'Machine speed', 480, 'rpm', { min: 1, show: (v) => v.g === 'd2' }), n('c', 'Distance between shafts', 500, U.mm, { min: 1 })],
    run: (v) => { const d2 = v.g === 'n2' ? v.d2 : (v.d1 * v.n1) / v.n2; const n2 = (v.n1 * v.d1) / d2; return { out: [v.g === 'n2' ? big('Machine speed', n2, 'rpm') : big('Machine pulley', d2, 'mm'), o('Ratio', d2 / v.d1, ': 1', { sig: 3 }), o('Belt speed', (Math.PI * (v.d1 / 1000) * v.n1) / 60, 'm/s', { sig: 3 }), o('Belt length', 2 * v.c + (Math.PI / 2) * (v.d1 + d2) + (d2 - v.d1) ** 2 / (4 * v.c), 'mm')], steps: [`n_1 · d_1 = n_2 · d_2`, v.g === 'n2' ? `n_2 = {${v.n1} · ${v.d1}|${v.d2}} = ${q(n2, 'rpm')}` : `d_2 = {${v.n1} · ${v.d1}|${v.n2}} = ${q(d2, 'mm')}`], d: { d1: v.d1, d2 } }; },
    fx: ['n_1 · d_1 = n_2 · d_2'],
    why: 'The belt moves at the same speed on both pulleys. A pulley three times larger turns three times slower, with three times the torque.',
    use: { t: 'Flour mill turns too fast', x: 'The motor runs at 1450 rpm but the mill needs 480. Which pulley goes on the mill?', v: { g: 'd2', n1: 1450, d1: 80, n2: 480 } },
    dg: 'pulley',
  },
  {
    id: 'motor-hz', name: 'Motor on another frequency', cat: 'motor', kw: '50hz 60hz imported machine',
    blurb: 'A 60 Hz motor on 50 Hz, or the other way round.',
    fields: [n('f1', 'Plate frequency', 60, 'Hz', { min: 1 }), n('U1', 'Plate voltage', 460, 'V', { min: 1 }), n('n1', 'Plate speed', 1750, 'rpm'), n('P1', 'Plate power', 7.5, U.kW), n('f2', 'Your frequency', 50, 'Hz', { min: 1 }), n('U2', 'Your voltage', (_, c) => c.v3, 'V', { min: 1 })],
    run: (v) => { const flux = v.U2 / v.f2 / (v.U1 / v.f1); return { out: [big('Speed', (v.n1 * v.f2) / v.f1, 'rpm'), big('Power', v.P1 * Math.min(1, v.f2 / v.f1) * Math.min(1, flux), 'W'), o('Right voltage at your frequency', (v.U1 * v.f2) / v.f1, 'V'), o('Magnetic flux', flux * 100, '%', { sig: 3 })], steps: [`U = U_1 · {f_2|f_1} = ${q((v.U1 * v.f2) / v.f1, 'V')}`], notes: [flux > 1.1 ? note('bad', 'Too much flux. The iron saturates, the motor hums and overheats. Lower the voltage.') : flux < 0.9 ? note('warn', 'Weak flux: less torque. Fine for light loads only.') : note('ok', 'Voltage and frequency match well. Expect less cooling at lower speed.')], d: { s: 0.033, k: 2.5 } }; },
    fx: ['{U_2|f_2} = {U_1|f_1}', 'n_2 = n_1 · {f_2|f_1}'],
    why: 'What the motor needs is a constant ratio of volts to hertz. A 460 V, 60 Hz motor is happy on 383 V at 50 Hz, close to a 400 V supply, but runs 17% slower.',
    use: { t: 'Machine imported from the USA', x: 'A 460 V, 60 Hz lathe on a 400 V, 50 Hz supply. Will the motor survive, and how fast will it turn?', v: {} },
    dg: 'torque',
  },
  {
    id: 'motor-saving', name: 'Efficient motor payback', cat: 'motor', kw: 'ie3 ie4 upgrade energy saving cost',
    blurb: 'What a better motor saves each year.',
    fields: [fMech(15), n('load', 'Average load', 75, '%', { min: 1, max: 120 }), n('e1', 'Old efficiency', 87, '%', { min: 10, max: 99 }), n('e2', 'New efficiency', 93, '%', { min: 10, max: 99 }), n('h', 'Hours per year', 5000, 'h', { max: 8784 }), n('price', 'Price per kWh', 8), n('cost', 'Extra cost of the new motor', 60000)],
    run: (v) => { const E = ((v.P * v.load) / 100) * v.h * (100 / v.e1 - 100 / v.e2) / 1000; const m = E * v.price; if (E <= 0) return fail('The new motor must be more efficient than the old one.'); return { out: [big('Saving per year', m), big('Payback', v.cost / m, 'years', { sig: 3 }), o('Energy saved per year', E, 'kWh')], steps: [`ΔE = P · load · h · ({1|η_1} − {1|η_2}) = ${q(E, 'kWh')}`], d: { P: v.P, Pin: v.P / (v.e1 / 100) } }; },
    fx: ['ΔE = P · h · ({1|η_1} − {1|η_2})'],
    why: 'Both motors do the same work. The better one takes less from the line to do it. Costs are in the currency you typed.',
    use: { t: 'Compressor that never stops', x: 'A 15 kW compressor runs 5000 hours a year. Does IE3 pay for itself within two years?', v: {} },
    dg: 'motorflow',
  },
  {
    id: 'voltage-unbalance', name: 'Voltage unbalance', cat: 'motor', kw: 'phase imbalance motor derating nema',
    blurb: 'Unbalance between phases and what it does to a motor.',
    fields: [n('a', 'L1 to L2', 402, 'V'), n('b', 'L2 to L3', 396, 'V'), n('c', 'L3 to L1', 384, 'V')],
    run: (v) => { const m = (v.a + v.b + v.c) / 3; const u = (Math.max(Math.abs(v.a - m), Math.abs(v.b - m), Math.abs(v.c - m)) / m) * 100; const der = u <= 1 ? 1 : u <= 2 ? 0.95 : u <= 3 ? 0.88 : u <= 4 ? 0.82 : u <= 5 ? 0.75 : 0; return { out: [big('Unbalance', u, '%', { sig: 3, tone: u <= 1 ? 'ok' : u <= 2 ? 'warn' : 'bad' }), o('Load the motor to', der ? der * 100 : 'Do not run', der ? '%' : undefined), o('Extra heating', 2 * u * u, '%', { sig: 3 }), o('Average voltage', m, 'V')], steps: [`U_{avg} = ${q(m, 'V')}`, `unbalance = {max |U − U_{avg}|U_{avg}} · 100 = ${q(u, '%', 3)}`.replace('max |', 'max. ')], notes: [u > 2 ? note('bad', 'Find the cause: a loose joint, a blown capacitor fuse or too much single-phase load on one line.') : note('ok', 'Acceptable for a motor.')], d: {} }; },
    fx: ['u = {ΔU_{max}|U_{avg}} · 100', 'Extra heating ≈ 2 · u^2'],
    why: 'A small voltage difference makes a current difference six to ten times larger. The winding with the most current overheats while the others are fine.',
    use: { t: 'Motors keep burning out', x: 'The third rewinding in a year. The meter shows 402, 396 and 384 V between phases.', v: {} },
    dg: 'neutral', ref: 'NEMA MG 1, IEC 60034-26',
  },
];
