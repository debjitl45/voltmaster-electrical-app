import { COLOURS, E12, E24, E96, TOL, colour, nearest, nextAbove } from '../data/electronics';
import { U, big, fail, n, note, o, q, s, type Calc, type Opt } from './types';

const dig: Opt[] = COLOURS.filter((c) => c.digit !== undefined).map((c) => [c.id, `${c.name} (${c.digit})`]);
const mul: Opt[] = COLOURS.filter((c) => c.mult !== undefined).map((c) => [c.id, `${c.name} (×${q(c.mult!, '', 3).replace(/,/g, ' ')})`]);
const tol: Opt[] = COLOURS.filter((c) => c.tol !== undefined).map((c) => [c.id, `${c.name} (±${c.tol}%)`]);
const ppm: Opt[] = COLOURS.filter((c) => c.ppm !== undefined).map((c) => [c.id, `${c.name} (${c.ppm} ppm)`]);
const list = (k: string, l: string, def: string) => ({ t: 'txt' as const, k, l, def, help: 'Separate values with a space or comma. You can write 4k7, 10k or 1M.' });
/** Reads "10k, 4k7 220" as ohms (or the base unit of `scale`). */
const parseList = (txt: string) =>
  String(txt).split(/[\s,;]+/).filter(Boolean).map((t) => {
    const m = /^(\d*\.?\d+)([rkm]?)(\d*)$/i.exec(t); if (!m) return NaN;
    const mult = ({ '': 1, r: 1, k: 1e3, m: 1e6 } as Record<string, number>)[m[2].toLowerCase()];
    return Number(m[3] && m[2] ? `${m[1]}.${m[3]}` : m[1]) * mult;
  });
const combo = (id: string, name: string, unit: 'Ω' | 'F' | 'H', scale: number, sLabel: string, kw: string, def: string, why: string, use: Calc['use']): Calc => {
  const swap = unit === 'F';
  return {
    id, name, cat: 'electronics', kw, blurb: `Total of several ${kw.split(' ')[0]}s in series or parallel.`,
    fields: [list('x', `Values in ${sLabel}`, def)],
    run: (v) => {
      const xs = parseList(v.x).map((x) => x * scale); if (!xs.length || xs.some((x) => !(x > 0))) return fail('Type at least one value, for example 100 220 4k7.');
      const sum = xs.reduce((a, b) => a + b, 0); const inv = 1 / xs.reduce((a, b) => a + 1 / b, 0); const [ser, par] = swap ? [inv, sum] : [sum, inv];
      return { out: [big('In series', ser, unit), big('In parallel', par, unit), o('How many', xs.length)], steps: [swap ? `{1|C_s} = Σ{1|C_i} → C_s = ${q(ser, unit)}` : `${unit === 'Ω' ? 'R' : 'L'}_s = Σ = ${q(ser, unit)}`, swap ? `C_p = Σ = ${q(par, unit)}` : `{1|${unit === 'Ω' ? 'R' : 'L'}_p} = Σ{1|${unit === 'Ω' ? 'R' : 'L'}_i} → ${q(par, unit)}`], d: { kind: unit, xs: xs.slice(0, 3).map((x) => q(x, unit, 3)) } };
    },
    fx: swap ? ['{1|C_s} = {1|C_1} + {1|C_2} + …', 'C_p = C_1 + C_2 + …'] : [`${unit === 'Ω' ? 'R' : 'L'}_s = ${unit === 'Ω' ? 'R' : 'L'}_1 + ${unit === 'Ω' ? 'R' : 'L'}_2 + …`, `{1|${unit === 'Ω' ? 'R' : 'L'}_p} = {1|${unit === 'Ω' ? 'R' : 'L'}_1} + {1|${unit === 'Ω' ? 'R' : 'L'}_2} + …`],
    why, use, dg: 'seriesparallel',
  };
};

export const ELECTRONICS: Calc[] = [
  {
    id: 'resistor-colour', name: 'Resistor colour code', cat: 'electronics', kw: 'color bands 4 5 6 band resistor',
    blurb: 'Value from the coloured bands.',
    fields: [s('nb', 'Bands', '4', [['4', '4 bands'], ['5', '5 bands'], ['6', '6 bands']]), s('b1', 'Band 1', 'yellow', dig), s('b2', 'Band 2', 'violet', dig), s('b3', 'Band 3', 'black', dig, { show: (v) => v.nb !== '4' }), s('m', 'Multiplier', 'red', mul), s('t', 'Tolerance', 'gold', tol), s('p', 'Temperature coefficient', 'brown', ppm, { show: (v) => v.nb === '6' })],
    run: (v) => {
      const ds = [v.b1, v.b2, ...(v.nb !== '4' ? [v.b3] : [])].map((c: string) => colour(c).digit!); const R = Number(ds.join('')) * colour(v.m).mult!; const t = colour(v.t).tol!;
      return { out: [big('Resistance', R, 'Ω'), big('Tolerance', `±${t}%`), o('Lowest', R * (1 - t / 100), 'Ω'), o('Highest', R * (1 + t / 100), 'Ω')], steps: [`R = ${ds.join('')} · ${q(colour(v.m).mult!, '', 3)} = ${q(R, 'Ω')}`], d: { bands: [v.b1, v.b2, ...(v.nb !== '4' ? [v.b3] : []), v.m, v.t, ...(v.nb === '6' ? [v.p] : [])] } };
    },
    fx: ['R = digits · multiplier'],
    why: 'The first bands are digits, then a multiplier (how many zeros), then the tolerance. Start from the end where the bands sit closer together; gold and silver are always on the right.',
    use: { t: 'Repairing a power supply', x: 'The burnt resistor still shows yellow, violet, red, gold. That is 4.7 kΩ, 5%.', v: { nb: '4', b1: 'yellow', b2: 'violet', m: 'red', t: 'gold' } },
    dg: 'resistor', ref: 'IEC 60062',
  },
  {
    id: 'resistor-to-colour', name: 'Value to colour code', cat: 'electronics', kw: 'color bands from resistance ohms',
    blurb: 'Bands to look for, and the nearest standard value.',
    fields: [n('R', 'Resistance', 330, U.ohm, { min: 0.01 }), s('nb', 'Bands', '4', [['4', '4 bands, E24 5%'], ['5', '5 bands, E96 1%']])],
    run: (v) => {
      const N = nearest(v.R, v.nb === '4' ? E24 : E96); const k = v.nb === '4' ? 2 : 3; let e = Math.floor(Math.log10(N) + 1e-9) - k + 1; let d = Math.round(N / 10 ** e); if (d >= 10 ** k) { d /= 10; e += 1; }
      const mc = COLOURS.find((c) => c.mult !== undefined && Math.abs(Math.log10(c.mult) - e) < 1e-6); if (!mc) return fail('Outside the range of the colour code.');
      const bands = [...String(d)].map((x) => COLOURS.find((c) => c.digit === Number(x))!); const all = [...bands, mc, colour(v.nb === '4' ? 'gold' : 'brown')];
      return { out: [big('Bands', all.map((c) => c.name).join(', ')), big('Nearest standard value', N, 'Ω'), o('Difference', ((N - v.R) / v.R) * 100, '%', { sig: 3 })], steps: [`${q(N, 'Ω')} = ${d} · 10^{${e}}`], d: { bands: all.map((c) => c.id) } };
    },
    fx: ['R = digits · 10^{n}'],
    why: 'Resistors come in fixed steps (E24 has 24 values per decade). The tool picks the nearest one and writes it in colours.',
    use: { t: 'Finding a part in the box', x: 'The circuit needs 330 Ω. Which colours do you look for?', v: { R: 330, nb: '4' } },
    dg: 'resistor', ref: 'IEC 60062, IEC 60063',
  },
  {
    id: 'smd-resistor', name: 'SMD resistor code', cat: 'electronics', kw: 'surface mount 3 digit 4 digit eia-96 r notation',
    blurb: 'Value printed on a surface-mount resistor.',
    fields: [{ t: 'txt', k: 'c', l: 'Code on the part', def: '472', help: '3 or 4 digits, R as decimal point, or EIA-96 like 01C.' }],
    run: (v) => {
      const c = String(v.c).trim().toUpperCase(); let R = NaN; let t = ''; let m: RegExpExecArray | null;
      if (/^\d*R\d*$/.test(c) && c.length > 1) { R = Number(c.replace('R', '.')); t = 'R marks the decimal point'; }
      else if (/^\d{3}$/.test(c)) { R = Number(c.slice(0, 2)) * 10 ** Number(c[2]); t = '3 digits, 5%'; }
      else if (/^\d{4}$/.test(c)) { R = Number(c.slice(0, 3)) * 10 ** Number(c[3]); t = '4 digits, 1%'; }
      else if ((m = /^(\d{2})([ZYRXSABHCDEF])$/.exec(c)) && Number(m[1]) >= 1 && Number(m[1]) <= 96) { R = E96[Number(m[1]) - 1] * 100 * ({ Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1e3, E: 1e4, F: 1e5 } as Record<string, number>)[m[2]]; t = 'EIA-96, 1%'; }
      if (!Number.isFinite(R)) return fail('Not a known code. Try 472, 4702, 4R7 or 01C.');
      return { out: [big('Resistance', R, 'Ω'), o('Code type', t)], steps: [`${c} → ${q(R, 'Ω')}`], notes: R === 0 ? [note('info', 'A zero-ohm link, used as a wire bridge.')] : [], d: { txt: c } };
    },
    fx: ['XYZ = XY · 10^Z', 'WXYZ = WXY · 10^Z'],
    why: 'The last digit counts the zeros: 472 is 47 with two zeros. EIA-96 uses a two-digit position in the E96 table and a letter for the multiplier.',
    use: { t: 'LED driver board', x: 'A tiny black part marked 01C sits next to the burnt chip. It is 10 kΩ, 1%.', v: { c: '01C' } },
    dg: 'smd', ref: 'IEC 60062, EIA-96',
  },
  {
    id: 'capacitor-code', name: 'Capacitor code', cat: 'electronics', kw: 'ceramic 104 capacitor marking',
    blurb: 'Value from the number on a ceramic or film capacitor.',
    fields: [{ t: 'txt', k: 'c', l: 'Code on the part', def: '104K', help: 'Such as 104, 473J, 2A104K or 4n7.' }],
    run: (v) => {
      const c = String(v.c).trim().toUpperCase(); let C = NaN; let t = ''; let m: RegExpExecArray | null;
      if ((m = /^(?:\d[A-Z])?(\d{2})(\d)([BCDFGJKMZ]?)$/.exec(c))) { const z = Number(m[2]); C = Number(m[1]) * (z === 8 ? 0.01 : z === 9 ? 0.1 : 10 ** z) * 1e-12; t = m[3]; }
      else if ((m = /^(\d+)([PNU])(\d*)([BCDFGJKMZ]?)$/.exec(c))) { C = Number(`${m[1]}.${m[3] || 0}`) * ({ P: 1e-12, N: 1e-9, U: 1e-6 } as Record<string, number>)[m[2]]; t = m[4]; }
      else if ((m = /^(\d{1,2})$/.exec(c))) C = Number(m[1]) * 1e-12;
      if (!Number.isFinite(C)) return fail('Not a known code. Try 104, 473J or 4n7.');
      return { out: [big('Capacitance', C, 'F'), o('In nF', C * 1e9, 'nF'), o('In pF', C * 1e12, 'pF'), o('Tolerance', t ? TOL[t] : 'Not marked')], steps: [`${c} → ${q(C, 'F')}`], d: { txt: c } };
    },
    fx: ['XYZ = XY · 10^Z  pF'],
    why: 'Always counted in picofarads: 104 is 10 with four zeros, 100 000 pF, which is 100 nF or 0.1 µF. The letter is the tolerance: J 5%, K 10%, M 20%.',
    use: { t: 'Fan regulator repair', x: 'The yellow box capacitor says 225K 250V. That is 2.2 µF, 10%.', v: { c: '225K' } },
    dg: 'capcode', ref: 'IEC 60062',
  },
  {
    id: 'inductor-colour', name: 'Inductor code', cat: 'electronics', kw: 'coil color bands choke marking 101 4r7',
    blurb: 'Value from bands or from the printed code.',
    fields: [s('g', 'Marking', 'c', [['c', 'Colour bands'], ['n', 'Printed code']]), s('b1', 'Band 1', 'brown', dig, { show: (v) => v.g === 'c' }), s('b2', 'Band 2', 'black', dig, { show: (v) => v.g === 'c' }), s('m', 'Multiplier', 'brown', mul, { show: (v) => v.g === 'c' }), s('t', 'Tolerance', 'silver', tol, { show: (v) => v.g === 'c' }), { t: 'txt', k: 'c', l: 'Code', def: '101K', show: (v) => v.g === 'n' }],
    run: (v) => {
      if (v.g === 'c') { const L = (colour(v.b1).digit! * 10 + colour(v.b2).digit!) * colour(v.m).mult! * 1e-6; return { out: [big('Inductance', L, 'H'), o('Tolerance', `±${colour(v.t).tol}%`)], steps: [`L = ${colour(v.b1).digit}${colour(v.b2).digit} · ${q(colour(v.m).mult!, '', 3)} µH = ${q(L, 'H')}`], d: { bands: [v.b1, v.b2, v.m, v.t] } }; }
      const c = String(v.c).trim().toUpperCase(); const m = /^(\d{2})(\d)([A-Z]?)$/.exec(c); const r = /^(\d*)([RN])(\d*)([A-Z]?)$/.exec(c);
      const L = m ? Number(m[1]) * 10 ** Number(m[2]) * 1e-6 : r ? Number(`${r[1] || 0}.${r[3] || 0}`) * (r[2] === 'N' ? 1e-9 : 1e-6) : NaN; if (!(L > 0)) return fail('Not a known code. Try 101K, 4R7 or 10N.');
      return { out: [big('Inductance', L, 'H'), o('Tolerance', TOL[(m?.[3] || r?.[4]) ?? ''] ?? 'Not marked')], steps: [`${c} → ${q(L, 'H')}`], d: { bands: ['brown', 'black', 'brown', 'silver'] } };
    },
    fx: ['L = digits · multiplier  µH'],
    why: 'Same code as resistors, but counted in microhenry. Inductors look like fat green or blue resistors; a meter that beeps for continuity tells them apart.',
    use: { t: 'Choke in an LED bulb', x: 'Brown, black, brown, silver on a green part is 100 µH, 10%.', v: { g: 'c', b1: 'brown', b2: 'black', m: 'brown', t: 'silver' } },
    dg: 'resistor', ref: 'IEC 60062',
  },
  {
    id: 'led-resistor', name: 'LED resistor', cat: 'electronics', kw: 'series resistor led current limiting indicator',
    blurb: 'Series resistor for one or more LEDs.',
    fields: [n('U', 'Supply voltage', 12, U.V, { min: 0.1 }), s('Vf', 'LED', '2', [['1.2', 'Infrared (1.2 V)'], ['2', 'Red (2.0 V)'], ['2.1', 'Yellow, orange (2.1 V)'], ['2.2', 'Green, old type (2.2 V)'], ['3.2', 'Blue, white, bright green (3.2 V)']]), n('N', 'LEDs in series', 1, undefined, { min: 1, max: 100, int: true }), n('I', 'LED current', 15, U.mA, { min: 1e-6 })],
    run: (v) => {
      const d = v.U - Number(v.Vf) * v.N; if (d <= 0) return fail('The supply is too low for this many LEDs in series.'); const R = d / v.I; const S = nextAbove(R, E12); const I = d / S; const P = d * I;
      return { out: [big('Resistor', S, 'Ω'), o('Exact value', R, 'Ω'), o('Real current', I, 'A'), o('Heat in the resistor', P, 'W'), o('Resistor power rating', P < 0.125 ? '1/4 W' : P < 0.25 ? '1/2 W' : P < 0.5 ? '1 W' : `${Math.ceil(P * 2)} W`)], steps: [`R = {U − n · U_f|I} = {${v.U} − ${v.N} · ${v.Vf}|${q(v.I)}} = ${q(R, 'Ω')}`], notes: [note('info', 'On 230 V AC use a ready-made indicator lamp, not an LED and a resistor.')], d: { U: v.U, R: S, I } };
    },
    fx: ['R = {U − n · U_f|I}'],
    why: 'An LED drops a fixed voltage and has almost no resistance of its own. The resistor takes the rest of the voltage and sets the current.',
    use: { t: 'Indicator on a 24 V control panel', x: 'A green panel LED on 24 V DC at 10 mA. Which resistor goes in series?', v: { U: 24, Vf: '2.2', I: 10 } },
    dg: 'led',
  },
  {
    id: 'voltage-divider', name: 'Voltage divider', cat: 'electronics', kw: 'potential divider two resistors',
    blurb: 'Output of two resistors, with or without a load.',
    fields: [n('U', 'Input voltage', 12, U.V), n('R1', 'Upper resistor R1', 10, U.kohm, { min: 0.001 }), n('R2', 'Lower resistor R2', 4.7, U.kohm, { min: 0.001 }), s('l', 'Load', 'n', [['n', 'None'], ['y', 'Load across R2']]), n('RL', 'Load resistance', 47, U.kohm, { min: 0.001, show: (v) => v.l === 'y' })],
    run: (v) => { const r = v.l === 'y' ? (v.R2 * v.RL) / (v.R2 + v.RL) : v.R2; const V = (v.U * r) / (v.R1 + r); const I = v.U / (v.R1 + r); return { out: [big('Output voltage', V, 'V'), o('Current from the supply', I, 'A'), o('Heat in R1', I * I * v.R1, 'W'), o('Heat in R2', (V * V) / v.R2, 'W')], steps: [...(v.l === 'y' ? [`R_2 ∥ R_L = ${q(r, 'Ω')}`] : []), `U_{out} = U · {R_2|R_1 + R_2} = ${v.U} · {${q(r)}|${q(v.R1 + r)}} = ${q(V, 'V')}`], d: { V } }; },
    fx: ['U_{out} = U · {R_2|R_1 + R_2}'],
    why: 'Resistors in series share the voltage in proportion to their size. A load across R2 lowers its share, so keep the load at least ten times larger than R2.',
    use: { t: 'Reading a 24 V battery with a 5 V input', x: 'A controller input takes at most 5 V. Which output do 47 kΩ and 10 kΩ give from 28.8 V?', v: { U: 28.8, R1: 47, R2: 10 } },
    dg: 'divider',
  },
  {
    id: 'current-divider', name: 'Current divider', cat: 'electronics', kw: 'parallel branch current split',
    blurb: 'How current splits between two parallel branches.',
    fields: [n('I', 'Total current', 10, U.A), n('R1', 'Branch 1', 4, U.ohm, { min: 1e-6 }), n('R2', 'Branch 2', 6, U.ohm, { min: 1e-6 })],
    run: (v) => { const I1 = (v.I * v.R2) / (v.R1 + v.R2); const R = (v.R1 * v.R2) / (v.R1 + v.R2); return { out: [big('Current in branch 1', I1, 'A'), big('Current in branch 2', v.I - I1, 'A'), o('Combined resistance', R, 'Ω'), o('Voltage across both', v.I * R, 'V')], steps: [`I_1 = I · {R_2|R_1 + R_2} = ${q(v.I)} · {${q(v.R2)}|${q(v.R1 + v.R2)}} = ${q(I1, 'A')}`], d: { I1, I2: v.I - I1 } }; },
    fx: ['I_1 = I · {R_2|R_1 + R_2}'],
    why: 'Both branches see the same voltage, so more current takes the easier path. Note that the other resistor is on top of the fraction.',
    use: { t: 'Two cables in parallel', x: 'Two parallel feeders share 200 A, but one is 20% longer. The shorter one carries more: check it is not overloaded.', v: { I: 200, R1: 10, R2: 12 } },
    dg: 'curdivider',
  },
  {
    id: 'zener', name: 'Zener diode regulator', cat: 'electronics', kw: 'zener series resistor stabilizer reference',
    blurb: 'Series resistor and power for a zener regulator.',
    fields: [n('Umin', 'Lowest input', 11, 'V', { min: 0.1 }), n('Umax', 'Highest input', 15, 'V', { min: 0.1 }), n('Uz', 'Zener voltage', 5.1, 'V', { min: 0.1 }), n('IL', 'Load current', 20, U.mA), n('Iz', 'Smallest zener current', 5, U.mA, { min: 1e-7 })],
    run: (v) => { if (v.Umin <= v.Uz) return fail('The input must stay above the zener voltage.'); if (v.Umax < v.Umin) return fail('The highest input is below the lowest one.'); const R = (v.Umin - v.Uz) / (v.IL + v.Iz); const lower = [...E12.map((x) => x * 10 ** Math.floor(Math.log10(R))), 10 ** (Math.floor(Math.log10(R)) + 1)].filter((x) => x <= R * 1.0001).pop() ?? R; const Im = (v.Umax - v.Uz) / lower; return { out: [big('Series resistor', lower, 'Ω'), o('Exact value', R, 'Ω'), o('Resistor power', ((v.Umax - v.Uz) ** 2 / lower) * 2, 'W'), o('Zener power (no load)', v.Uz * Im * 1.5, 'W'), o('Highest zener current', Im, 'A')], steps: [`R = {U_{min} − U_z|I_L + I_z} = ${q(R, 'Ω')}`, `P_z = U_z · {U_{max} − U_z|R} = ${q(v.Uz * Im, 'W')}`], notes: [note('info', 'Power figures include a safety margin: 2 times for the resistor, 1.5 times for the zener.')], d: { U: v.Umax, Uz: v.Uz, R: lower } }; },
    fx: ['R = {U_{min} − U_z|I_L + I_z}', 'P_z = U_z · {U_{max} − U_z|R}'],
    why: 'A zener holds its voltage steady by swallowing whatever current the load does not take. The worst case for the zener is no load and the highest input.',
    use: { t: '5 V for a small sensor in a car', x: 'Battery voltage swings from 11 to 15 V and the sensor takes 20 mA.', v: {} },
    dg: 'zener',
  },
  {
    id: 'battery-life', name: 'Battery life', cat: 'electronics', kw: 'runtime mah peukert consumption',
    blurb: 'How long a battery lasts, with sleep mode if needed.',
    fields: [n('C', 'Capacity', 2500, [['mAh', 1e-3], ['Ah', 1]], { min: 1e-6 }), n('I', 'Current when on', 50, U.mA, { min: 1e-9 }), n('duty', 'Time on', 100, '%', { min: 0.0001, max: 100 }), n('Is', 'Current asleep', 0.01, U.mA, { show: (v) => v.duty < 100 }), n('k', 'Usable capacity', 85, '%', { min: 1, max: 100 })],
    run: (v) => { const I = (v.I * v.duty) / 100 + (v.duty < 100 ? v.Is * (1 - v.duty / 100) : 0); const h = (v.C * v.k) / 100 / I; return { out: [big('Battery life', h < 72 ? h : h / 24, h < 72 ? 'h' : 'days', { sig: 3 }), o('In hours', h, 'h'), o('In years', h / 8760, 'years', { sig: 3 }), o('Average current', I, 'A')], steps: [`t = {C · k|I_{avg}} = {${q(v.C)} · ${v.k / 100}|${q(I)}} = ${q(h, 'h')}`], d: {} }; },
    fx: ['I_{avg} = I_{on} · D + I_{sleep} · (1 − D)', 't = {C · k|I_{avg}}'],
    why: 'Capacity divided by average current. Cold, age and high current all shrink the capacity, which is why only part of it is counted.',
    use: { t: 'Wireless water-level sensor', x: 'Two AA cells (2500 mAh) and a sensor that wakes 0.1% of the time at 80 mA.', v: { C: 2500, I: 80, duty: 0.1, Is: 0.01 } },
    dg: 'battery',
  },
  {
    id: 'battery-bank', name: 'Battery bank', cat: 'electronics', kw: 'series parallel batteries connection voltage ah',
    blurb: 'Voltage and capacity of batteries in series and parallel.',
    fields: [n('U', 'One battery', 12, 'V', { min: 0.1 }), n('C', 'Capacity of one', 150, 'Ah', { min: 0.001 }), n('ns', 'In series', 2, undefined, { min: 1, max: 100, int: true }), n('np', 'Rows in parallel', 2, undefined, { min: 1, max: 50, int: true })],
    run: (v) => { const V = v.U * v.ns; const C = v.C * v.np; return { out: [big('Voltage', V, 'V'), big('Capacity', C, 'Ah'), o('Energy', V * C, 'Wh'), o('Batteries', v.ns * v.np)], steps: [`U = ${v.ns} · ${v.U} = ${q(V, 'V')},  C = ${v.np} · ${v.C} = ${q(C, 'Ah')}`], notes: [note('warn', 'Use identical batteries of the same age. Fuse each parallel row.')], d: { ns: v.ns, np: v.np } }; },
    fx: ['U = n_s · U_1', 'C = n_p · C_1'],
    why: 'Series adds voltage, parallel adds capacity. The total energy is the same either way.',
    use: { t: '24 V solar bank', x: 'Four 12 V, 150 Ah batteries for a 24 V inverter: two in series, two rows.', v: {} },
    dg: 'bank',
  },
  {
    id: 'resonance', name: 'Resonant frequency', cat: 'electronics', kw: 'lc tank circuit tuning',
    blurb: 'Frequency where a coil and capacitor resonate.',
    fields: [s('g', 'Find', 'f', [['f', 'Frequency'], ['C', 'Capacitance'], ['L', 'Inductance']]), n('L', 'Inductance', 100, U.uH, { min: 1e-15, show: (v) => v.g !== 'L' }), n('C', 'Capacitance', 100, U.nF, { min: 1e-18, show: (v) => v.g !== 'C' }), n('f', 'Frequency', 50, U.Hz, { min: 1e-6, show: (v) => v.g !== 'f' })],
    run: (v) => { const w = 2 * Math.PI * v.f; const L = v.g === 'L' ? 1 / (w * w * v.C) : v.L; const C = v.g === 'C' ? 1 / (w * w * v.L) : v.C; const f = 1 / (2 * Math.PI * Math.sqrt(L * C)); return { out: [big({ f: 'Frequency', C: 'Capacitance', L: 'Inductance' }[v.g as string]!, { f, C, L }[v.g as string]!, { f: 'Hz', C: 'F', L: 'H' }[v.g as string]!), o('Reactance at resonance', Math.sqrt(L / C), 'Ω')], steps: [`f = {1|2π · √{L · C}} = ${q(f, 'Hz')}`], d: { f } }; },
    fx: ['f = {1|2π · √{L · C}}'],
    why: 'Energy swings between the coil and the capacitor. At one frequency both have the same reactance and cancel: in series the current peaks, in parallel the impedance does.',
    use: { t: 'Capacitor bank and harmonics', x: 'A capacitor bank can resonate with the transformer near the 5th harmonic (250 Hz) and blow fuses. Check how close you are.', v: { g: 'f', L: 50, C: 8000, C__u: 'µF' } },
    dg: 'resonance',
  },
  combo('resistors', 'Resistors in series and parallel', 'Ω', 1, 'ohm', 'resistor parallel series total equivalent', '100 220 330', 'In series the current has one path through all of them, so they add. In parallel each one opens another path, so the total is less than the smallest.', { t: 'Two heating elements', x: 'Two 52.9 Ω elements (1 kW each). In parallel they make 2 kW. In series, only 500 W.', v: { x: '52.9 52.9' } }),
  combo('capacitors', 'Capacitors in series and parallel', 'F', 1e-6, 'µF', 'capacitor parallel series total equivalent', '10 22 47', 'Parallel capacitors add their plates, so they add up. In series the gaps add, so the total is smaller, but each one sees only part of the voltage.', { t: 'No 36 µF capacitor in stock', x: 'The AC needs 36 µF. You have 25 and 10 µF. In parallel they give 35 µF, close enough.', v: { x: '25 10' } }),
  combo('inductors', 'Inductors in series and parallel', 'H', 1e-3, 'mH', 'inductor parallel series total equivalent', '10 22', 'Coils that do not share a magnetic field combine just like resistors. Keep them apart or at right angles.', { t: 'Speaker crossover', x: 'You need 1.5 mH and have two 3 mH coils. Side by side in parallel, they are exactly right.', v: { x: '3 3' } }),
  {
    id: 'reactance', name: 'Reactance and impedance', cat: 'electronics', kw: 'xl xc impedance rlc z',
    blurb: 'Reactance of a coil and capacitor, and total impedance.',
    fields: [n('f', 'Frequency', (_, c) => c.f, U.Hz, { min: 1e-6 }), n('R', 'Resistance', 10, U.ohm), n('L', 'Inductance', 50, U.mH), n('C', 'Capacitance', 100, U.uF, { help: 'Enter 0 if there is no capacitor.' }), n('U', 'Voltage', (_, c) => c.v1, U.V)],
    run: (v) => { const w = 2 * Math.PI * v.f; const XL = w * v.L; const XC = v.C > 0 ? 1 / (w * v.C) : 0; const X = XL - XC; const Z = Math.hypot(v.R, X); return { out: [big('Impedance', Z, 'Ω'), o('Inductive reactance', XL, 'Ω'), o('Capacitive reactance', XC, 'Ω'), o('Phase angle', (Math.atan2(X, v.R) * 180) / Math.PI, '°'), o('Power factor', v.R / Z, X >= 0 ? 'lagging' : 'leading', { sig: 3 }), o('Current', v.U / Z, 'A')], steps: [`X_L = 2π · f · L = ${q(XL, 'Ω')}`, ...(v.C > 0 ? [`X_C = {1|2π · f · C} = ${q(XC, 'Ω')}`] : []), `Z = √{R^2 + (X_L − X_C)^2} = ${q(Z, 'Ω')}`], d: { P: v.R, Q: Math.abs(X), S: Z, cos: v.R / Z, z: 1 } }; },
    fx: ['X_L = 2π · f · L', 'X_C = {1|2π · f · C}', 'Z = √{R^2 + (X_L − X_C)^2}'],
    why: 'A coil fights changes in current, a capacitor fights changes in voltage. They act in opposite directions, so in series they subtract.',
    use: { t: 'Why a coil hums and heats on DC', x: 'A 230 V AC contactor coil has little resistance; reactance limits its current. On DC the reactance is gone and it burns out.', v: { R: 60, L: 1000, C: 0 } },
    dg: 'triangle',
  },
  {
    id: 'rc-time', name: 'RC and RL time constant', cat: 'electronics', kw: 'charge discharge capacitor tau delay timer',
    blurb: 'How fast a capacitor charges or a coil current rises.',
    fields: [s('g', 'Circuit', 'RC', [['RC', 'Resistor and capacitor'], ['RL', 'Resistor and coil']]), n('R', 'Resistance', 10, U.kohm, { min: 1e-6 }), n('C', 'Capacitance', 100, U.uF, { min: 1e-15, show: (v) => v.g === 'RC' }), n('L', 'Inductance', 100, U.mH, { min: 1e-12, show: (v) => v.g === 'RL' }), n('U', 'Supply voltage', 12, U.V, { min: 1e-6 }), n('Vt', 'Voltage to reach', 8, U.V, { show: (v) => v.g === 'RC' })],
    run: (v) => { const tau = v.g === 'RC' ? v.R * v.C : v.L / v.R; const tt = v.Vt < v.U ? -tau * Math.log(1 - v.Vt / v.U) : NaN; if (v.g === 'RC' && !Number.isFinite(tt)) return fail('The capacitor can never reach the supply voltage. Choose a lower voltage.'); return { out: [big('Time constant τ', tau, 's'), o('Practically full (5τ)', 5 * tau, 's'), ...(v.g === 'RC' ? [o(`Time to ${q(v.Vt, 'V')}`, tt, 's'), o('Stored energy', 0.5 * v.C * v.U ** 2, 'J')] : [o('Final current', v.U / v.R, 'A')])], steps: [v.g === 'RC' ? `τ = R · C = ${q(v.R, 'Ω')} · ${q(v.C, 'F')} = ${q(tau, 's')}` : `τ = {L|R} = ${q(tau, 's')}`], d: { tau } }; },
    fx: ['τ = R · C', 'τ = {L|R}', 'u = U · (1 − e^{−t/τ})'],
    why: 'After one time constant the capacitor is at 63%, after five it is over 99%. The resistor slows the filling, like a thin pipe into a big tank.',
    use: { t: 'Safe wait before touching a capacitor', x: 'A 50 µF capacitor at 400 V with a 1 MΩ bleeder. It needs five time constants to be nearly empty: over 4 minutes.', v: { g: 'RC', R: 1000, C: 50, U: 400, Vt: 380 } },
    dg: 'rc',
  },
  {
    id: 'filter', name: 'RC filter cut-off', cat: 'electronics', kw: 'low pass high pass crossover bandwidth',
    blurb: 'Cut-off frequency of a simple filter.',
    fields: [n('R', 'Resistance', 1.6, U.kohm, { min: 1e-6 }), n('C', 'Capacitance', 100, U.nF, { min: 1e-18 }), n('f', 'Check at', 5, [['kHz', 1e3], ['Hz', 1], ['MHz', 1e6]], { min: 1e-6 })],
    run: (v) => { const fc = 1 / (2 * Math.PI * v.R * v.C); const g = 1 / Math.sqrt(1 + (v.f / fc) ** 2); return { out: [big('Cut-off frequency', fc, 'Hz'), o('Low-pass passes', g * 100, '%', { sig: 3 }), o('Low-pass gain', 20 * Math.log10(g), 'dB', { sig: 3 }), o('High-pass passes', (v.f / fc) * g * 100, '%', { sig: 3 })], steps: [`f_c = {1|2π · R · C} = ${q(fc, 'Hz')}`], d: { f: fc } }; },
    fx: ['f_c = {1|2π · R · C}'],
    why: 'A capacitor blocks slow changes and passes fast ones. At the cut-off the output is down to 70.7%, which is −3 dB.',
    use: { t: 'Noise on a sensor wire', x: 'A motor drive puts 5 kHz noise on a temperature signal. 1.6 kΩ and 100 nF cut everything above 1 kHz.', v: {} },
    dg: 'filter',
  },
  {
    id: 'transformer-turns', name: 'Transformer turns ratio', cat: 'electronics', kw: 'primary secondary voltage current winding fuses',
    blurb: 'Turns, voltages, currents and fuses of a small transformer.',
    fields: [n('U1', 'Primary voltage', (_, c) => c.v1, U.V, { min: 0.1 }), n('U2', 'Secondary voltage', 24, U.V, { min: 0.01 }), n('S', 'Power', 100, 'VA', { min: 0.01 }), n('N1', 'Primary turns', 1000, undefined, { min: 1 })],
    run: (v) => { const a = v.U1 / v.U2; const I1 = v.S / v.U1; const I2 = v.S / v.U2; const F = [0.1, 0.16, 0.2, 0.25, 0.315, 0.4, 0.5, 0.63, 0.8, 1, 1.25, 1.6, 2, 2.5, 3.15, 4, 5, 6.3, 8, 10, 12.5, 16, 20, 25, 32, 40, 50, 63]; return { out: [big('Turns ratio', a, ': 1'), big('Secondary turns', v.N1 / a), o('Primary current', I1, 'A'), o('Secondary current', I2, 'A'), o('Primary fuse (slow)', F.find((x) => x >= I1 * 1.6) ?? 'Special', 'A'), o('Secondary fuse', F.find((x) => x >= I2) ?? 'Special', 'A')], steps: [`{U_1|U_2} = {N_1|N_2} = ${q(a)}`, `I = {S|U} → ${q(I1, 'A')} and ${q(I2, 'A')}`], notes: [note('info', 'The primary fuse must be slow (T type). Switching on can draw ten times the normal current for a moment.')], d: { U1: v.U1, U2: v.U2 } }; },
    fx: ['{U_1|U_2} = {N_1|N_2} = {I_2|I_1}'],
    why: 'Every turn carries the same share of voltage on both sides. Power in equals power out, so a lower voltage means a higher current.',
    use: { t: 'Control transformer for a panel', x: 'A 100 VA transformer from 230 V to 24 V for contactor coils. Which fuses protect it?', v: {} },
    dg: 'transformer',
  },
  {
    id: 'transformer-design', name: 'Transformer winding', cat: 'electronics', kw: 'core area turns per volt rewinding wire gauge',
    blurb: 'Core, turns and wire for rewinding a small transformer.',
    fields: [n('S', 'Power', 100, 'VA', { min: 1 }), n('U1', 'Primary voltage', (_, c) => c.v1, 'V', { min: 1 }), n('U2', 'Secondary voltage', 24, 'V', { min: 0.1 }), n('f', 'Frequency', (_, c) => c.f, 'Hz', { min: 10 }), n('B', 'Flux density', 1.2, 'T', { min: 0.1, max: 1.8 }), n('J', 'Current density', 3, 'A/mm²', { min: 0.5, max: 8 })],
    run: (v) => { const A = 1.15 * Math.sqrt(v.S); const tpv = 1 / (4.44 * v.f * v.B * A * 1e-4); const d = (I: number) => Math.sqrt((4 * I) / (Math.PI * v.J)); return { out: [big('Primary turns', Math.round(tpv * v.U1)), big('Secondary turns', Math.round(tpv * v.U2 * 1.05)), o('Core area', A, 'cm²'), o('Turns per volt', tpv, '', { sig: 3 }), o('Primary wire', d(v.S / 0.9 / v.U1), 'mm', { sig: 3 }), o('Secondary wire', d(v.S / v.U2), 'mm', { sig: 3 })], steps: [`A = 1.15 · √{S} = ${q(A, 'cm²')}`, `N/V = {1|4.44 · f · B · A} = ${q(tpv, '', 3)}`], notes: [note('info', 'Secondary has 5% extra turns to cover the voltage lost under load.')], d: { U1: v.U1, U2: v.U2 } }; },
    fx: ['A = 1.15 · √{S}  (cm²)', '{N|U} = {1|4.44 · f · B · A}'],
    why: 'The iron must carry the magnetic flux without saturating. More iron means fewer turns. 1.15 √S is a workshop rule for ordinary laminations.',
    use: { t: 'Rewinding a burnt stabiliser', x: 'The core is intact but the winding is charred. Get the turns and wire size for 100 VA.', v: {} },
    dg: 'transformer',
  },
  {
    id: 'rectifier', name: 'Rectifier and smoothing', cat: 'electronics', kw: 'bridge ripple capacitor dc power supply',
    blurb: 'DC voltage and ripple after a bridge rectifier.',
    fields: [n('U', 'AC voltage', 12, 'V', { min: 0.1 }), s('g', 'Rectifier', '2', [['2', 'Bridge, 4 diodes'], ['1', 'Single diode']]), n('I', 'Load current', 1, U.A, { min: 1e-9 }), n('C', 'Smoothing capacitor', 4700, U.uF, { min: 1e-12 }), n('f', 'Frequency', (_, c) => c.f, 'Hz', { min: 1 })],
    run: (v) => { const m = Number(v.g); const Vp = v.U * Math.SQRT2 - 0.7 * m; if (Vp <= 0) return fail('The AC voltage is too low for the diodes.'); const r = v.I / (m * v.f * v.C); return { out: [big('DC voltage', Math.max(0, Vp - r / 2), 'V'), big('Ripple', r, 'V', { sig: 3, tone: r / Vp < 0.1 ? 'ok' : 'warn' }), o('With no load', v.U * Math.SQRT2, 'V'), o('Capacitor voltage rating', [10, 16, 25, 35, 50, 63, 80, 100, 160, 200, 250, 350, 400, 450].find((x) => x >= v.U * Math.SQRT2 * 1.2) ?? 'Special', 'V'), o('Capacitor for 10% ripple', v.I / (m * v.f * Vp * 0.1), 'F')], steps: [`U_p = √{2} · U − ${m} · 0.7 = ${q(Vp, 'V')}`, `ΔU = {I|${m} · f · C} = ${q(r, 'V', 3)}`], d: {} }; },
    fx: ['U_p = √{2} · U − 2 · 0.7', 'ΔU = {I|2 · f · C}'],
    why: 'The capacitor charges to the peak of the wave and feeds the load until the next peak. A bigger load or smaller capacitor lets the voltage sag more in between.',
    use: { t: '12 V supply for a CCTV camera', x: 'A 12 V transformer, bridge and 4700 µF at 1 A. The DC comes out near 15 V, so the camera needs a regulator.', v: {} },
    dg: 'rectifier',
  },
  {
    id: 'timer-555', name: '555 timer', cat: 'electronics', kw: 'astable monostable oscillator blink delay',
    blurb: 'Frequency or pulse time of the classic timer chip.',
    fields: [s('m', 'Mode', 'a', [['a', 'Oscillator (astable)'], ['b', 'One pulse (monostable)']]), n('Ra', 'Resistor RA', 10, U.kohm, { min: 1 }), n('Rb', 'Resistor RB', 68, U.kohm, { min: 1, show: (v) => v.m === 'a' }), n('C', 'Capacitor', 10, U.uF, { min: 1e-13 })],
    run: (v) => { if (v.m === 'b') { const t = 1.1 * v.Ra * v.C; return { out: [big('Pulse length', t, 's')], steps: [`t = 1.1 · R_A · C = ${q(t, 's')}`], d: { m: 'b' } }; } const a = Math.LN2 * (v.Ra + v.Rb) * v.C; const b = Math.LN2 * v.Rb * v.C; return { out: [big('Frequency', 1 / (a + b), 'Hz'), o('Period', a + b, 's'), o('Time high', a, 's'), o('Time low', b, 's'), o('Duty cycle', (a / (a + b)) * 100, '%', { sig: 3 })], steps: [`f = {1.44|(R_A + 2 · R_B) · C} = ${q(1 / (a + b), 'Hz')}`], d: { m: 'a' } }; },
    fx: ['f = {1.44|(R_A + 2 · R_B) · C}', 't = 1.1 · R_A · C'],
    why: 'The chip charges and empties the capacitor between one third and two thirds of the supply. The resistors decide how fast.',
    use: { t: 'Blinking fault lamp', x: 'A warning LED that blinks about once a second.', v: { m: 'a', Ra: 10, Rb: 68, C: 10 } },
    dg: 'timer555',
  },
  {
    id: 'opamp', name: 'Op-amp gain', cat: 'electronics', kw: 'operational amplifier inverting non-inverting',
    blurb: 'Gain and output of a basic amplifier.',
    fields: [s('m', 'Circuit', 'n', [['n', 'Non-inverting'], ['i', 'Inverting']]), n('R1', 'Resistor R1', 1, U.kohm, { min: 1e-3 }), n('R2', 'Feedback resistor R2', 10, U.kohm), n('U', 'Input voltage', 0.1, U.V), n('Vs', 'Supply limit (±)', 12, 'V', { min: 0.1 })],
    run: (v) => { const G = v.m === 'n' ? 1 + v.R2 / v.R1 : -v.R2 / v.R1; const V = G * v.U; const c = Math.max(-v.Vs, Math.min(v.Vs, V)); return { out: [big('Gain', G, '×'), big('Output', c, 'V', { tone: Math.abs(V) > v.Vs ? 'bad' : undefined }), o('Gain in dB', 20 * Math.log10(Math.abs(G)), 'dB', { sig: 3 })], steps: [v.m === 'n' ? `G = 1 + {R_2|R_1} = ${q(G)}` : `G = −{R_2|R_1} = ${q(G)}`], notes: Math.abs(V) > v.Vs ? [note('bad', 'The output hits the supply limit and is clipped.')] : [], d: { m: v.m } }; },
    fx: ['G = 1 + {R_2|R_1}', 'G = −{R_2|R_1}'],
    why: 'The chip does whatever it takes to keep its two inputs at the same voltage. The resistors tell it how much of the output comes back, and that sets the gain.',
    use: { t: 'Amplifying a current shunt', x: 'A shunt gives 75 mV at full current. A gain of about 67 turns that into 5 V.', v: { m: 'n', R1: 1, R2: 65.7, U: 0.075 } },
    dg: 'opamp',
  },
  {
    id: 'regulator', name: 'LM317 regulator', cat: 'electronics', kw: 'adjustable voltage regulator heat',
    blurb: 'Resistors for an LM317, and its heat.',
    fields: [n('Uo', 'Output voltage', 5, 'V', { min: 1.25, max: 37 }), n('R1', 'Resistor R1', 240, 'Ω', { min: 50, max: 1200 }), n('Ui', 'Input voltage', 12, 'V', { min: 1 }), n('I', 'Load current', 0.5, U.A)],
    run: (v) => { const R2 = (v.Uo - 1.25) / (1.25 / v.R1 + 50e-6); const P = (v.Ui - v.Uo) * v.I; if (v.Ui < v.Uo) return fail('The input must be higher than the output.'); return { out: [big('Resistor R2', R2, 'Ω'), o('Nearest standard', R2 > 1 ? nearest(R2, E24) : 0, 'Ω'), o('Heat in the regulator', P, 'W', { tone: P > 1.5 ? 'warn' : 'ok' }), o('Efficiency', (v.Uo / v.Ui) * 100, '%', { sig: 3 })], steps: [`R_2 = {U_o − 1.25|{1.25|R_1} + 50 µA} = ${q(R2, 'Ω')}`], notes: [...(v.Ui - v.Uo < 3 ? [note('warn', 'The LM317 needs about 3 V more at the input than at the output.')] : []), ...(P > 1.5 ? [note('warn', 'Fit a heatsink, or use a switching regulator.')] : [])], d: {} }; },
    fx: ['U_o = 1.25 · (1 + {R_2|R_1}) + I_{adj} · R_2'],
    why: 'The chip keeps exactly 1.25 V across R1. The same current then flows through R2 and lifts the output. What is left over turns into heat.',
    use: { t: 'USB charger from a car battery', x: '5 V at 0.5 A from 13.8 V. More power is lost as heat than reaches the phone.', v: { Uo: 5, Ui: 13.8, I: 0.5 } },
    dg: 'regulator',
  },
  {
    id: 'led-strip', name: 'LED strip supply', cat: 'electronics', kw: 'strip driver power supply watt per metre',
    blurb: 'Power supply and wire for LED strips.',
    fields: [n('L', 'Strip length', 10, U.m, { min: 0.01 }), n('w', 'Power per metre', 14.4, 'W/m', { min: 0.1 }), s('U', 'Voltage', '24', [['5', '5 V'], ['12', '12 V'], ['24', '24 V'], ['48', '48 V']]), n('d', 'Wire from supply to strip', 5, U.m)],
    run: (v) => { const P = v.L * v.w; const V = Number(v.U); const I = P / V; const S = (2 * 0.0207 * v.d * I) / (0.03 * V); const std = [0.5, 0.75, 1, 1.5, 2.5, 4, 6, 10, 16, 25].find((x) => x >= S); const ps = [15, 20, 30, 40, 60, 75, 100, 150, 200, 240, 320, 480, 600].find((x) => x >= P * 1.2); return { out: [big('Power supply', ps ? `${ps} W` : 'Use several'), o('Strip power', P, 'W'), o('Current', I, 'A'), o('Wire for 3% drop', std ?? 'Above 25', 'mm²'), o('Feed points', Math.ceil(v.L / (V <= 12 ? 5 : 10)))], steps: [`P = ${q(v.L)} · ${v.w} = ${q(P, 'W')},  I = {P|U} = ${q(I, 'A')}`], notes: [note('info', 'Feed 12 V strips every 5 m and 24 V strips every 10 m, or the far end looks dim.')], d: { U: V, R: 0, I } }; },
    fx: ['P = L · p', 'I = {P|U}'],
    why: 'Low voltage means high current, and the thin copper on the strip drops voltage fast. The supply gets 20% spare so it runs cool.',
    use: { t: 'Cove light around a living room', x: '18 m of 14.4 W/m strip at 24 V. Which driver, and how many feed points?', v: { L: 18, U: '24' } },
    dg: 'load',
  },
  {
    id: 'shunt', name: 'Meter shunt and multiplier', cat: 'electronics', kw: 'ammeter voltmeter range extend',
    blurb: 'Extend the range of a panel meter.',
    fields: [s('m', 'Make it a', 'A', [['A', 'Ammeter (shunt)'], ['V', 'Voltmeter (series resistor)']]), n('Ig', 'Full scale of the movement', 1, U.mA, { min: 1e-9 }), n('Rg', 'Coil resistance', 100, 'Ω', { min: 0.001 }), n('I', 'Wanted range', 10, U.A, { show: (v) => v.m === 'A' }), n('U', 'Wanted range', 300, U.V, { show: (v) => v.m === 'V' })],
    run: (v) => { const Vg = v.Ig * v.Rg; if (v.m === 'A') { if (v.I <= v.Ig) return fail('The new range must be larger than the movement.'); const R = Vg / (v.I - v.Ig); return { out: [big('Shunt', R, 'Ω'), o('Heat in the shunt', Vg * (v.I - v.Ig), 'W')], steps: [`R_s = {I_g · R_g|I − I_g} = ${q(R, 'Ω')}`], d: {} }; } if (v.U <= Vg) return fail('The new range must be larger than the movement.'); const R = v.U / v.Ig - v.Rg; return { out: [big('Series resistor', R, 'Ω'), o('Heat in the resistor', v.Ig ** 2 * R, 'W')], steps: [`R = {U|I_g} − R_g = ${q(R, 'Ω')}`], d: {} }; },
    fx: ['R_s = {I_g · R_g|I − I_g}', 'R = {U|I_g} − R_g'],
    why: 'The meter coil only takes a tiny current. A shunt carries the rest around it; a series resistor soaks up the extra voltage.',
    use: { t: 'Panel ammeter for a battery charger', x: 'Turn a 1 mA, 100 Ω movement into a 30 A meter.', v: { m: 'A', I: 30 } },
    dg: 'curdivider',
  },
  {
    id: 'wheatstone', name: 'Wheatstone bridge', cat: 'electronics', kw: 'bridge unknown resistance strain gauge cable fault',
    blurb: 'Unknown resistor at balance, or the output voltage.',
    fields: [n('R1', 'R1', 1, U.kohm, { min: 1e-3 }), n('R2', 'R2', 1, U.kohm, { min: 1e-3 }), n('R3', 'R3', 350, U.ohm, { min: 1e-3 }), n('Rx', 'Rx now', 352, U.ohm, { min: 1e-3 }), n('U', 'Supply', 5, U.V)],
    run: (v) => { const V = v.U * (v.Rx / (v.R3 + v.Rx) - v.R2 / (v.R1 + v.R2)); return { out: [big('Rx at balance', (v.R3 * v.R2) / v.R1, 'Ω'), big('Bridge voltage', V, 'V')], steps: [`R_x = R_3 · {R_2|R_1} = ${q((v.R3 * v.R2) / v.R1, 'Ω')}`, `U_g = U · ({R_x|R_3 + R_x} − {R_2|R_1 + R_2}) = ${q(V, 'V')}`], d: {} }; },
    fx: ['R_x = R_3 · {R_2|R_1}'],
    why: 'When the two sides divide the voltage equally, the meter in the middle reads zero. That makes tiny changes easy to see.',
    use: { t: 'Load cell on a weighbridge', x: 'A 350 Ω strain gauge stretches to 352 Ω under load. The bridge turns that into a few millivolts.', v: {} },
    dg: 'bridge',
  },
  {
    id: 'loop-4-20', name: '4–20 mA signal', cat: 'electronics', kw: 'current loop transmitter plc scaling sensor',
    blurb: 'Convert a loop current to a process value and back.',
    fields: [n('lo', 'Value at 4 mA', 0, undefined, { min: -1e6 }), n('hi', 'Value at 20 mA', 10, undefined, { min: -1e6 }), s('g', 'I know the', 'i', [['i', 'Current'], ['x', 'Value']]), n('i', 'Loop current', 12, 'mA', { max: 25, show: (v) => v.g === 'i' }), n('x', 'Process value', 5, undefined, { min: -1e6, show: (v) => v.g === 'x' }), n('R', 'Input resistor', 250, 'Ω')],
    run: (v) => { if (v.hi === v.lo) return fail('The two ends of the range must be different.'); const i = v.g === 'i' ? v.i : 4 + (16 * (v.x - v.lo)) / (v.hi - v.lo); const x = v.lo + ((i - 4) / 16) * (v.hi - v.lo); return { out: [v.g === 'i' ? big('Process value', x) : big('Loop current', i, 'mA'), o('Percent of range', ((i - 4) / 16) * 100, '%'), o('Voltage on the resistor', (i / 1000) * v.R, 'V')], steps: [`x = x_{min} + {I − 4|16} · (x_{max} − x_{min}) = ${q(x)}`], notes: i < 3.8 ? [note('bad', 'Below 3.8 mA. The wire is broken or the transmitter has no power.')] : i > 20.5 ? [note('warn', 'Above 20.5 mA. The sensor is over its range or shorted.')] : [], d: {} }; },
    fx: ['x = x_{min} + {I − 4|16} · (x_{max} − x_{min})'],
    why: 'The current is the same all along the wire, so long cables do not matter. Zero is sent as 4 mA, so a broken wire (0 mA) can never look like a valid zero.',
    use: { t: 'Tank level looks wrong on the PLC', x: 'The level sensor is 0 to 10 m. You measure 12 mA in the loop, so the level must be 5 m.', v: { lo: 0, hi: 10, g: 'i', i: 12 } },
    dg: 'loop420', ref: 'IEC 60381-1',
  },
  {
    id: 'sensor-temp', name: 'NTC and Pt100 temperature', cat: 'electronics', kw: 'thermistor rtd pt1000 resistance temperature beta',
    blurb: 'Temperature from the resistance of a sensor.',
    fields: [s('m', 'Sensor', 'pt', [['pt', 'Pt100'], ['pt1', 'Pt1000'], ['ntc', 'NTC thermistor']]), n('R', 'Measured resistance', (v) => (v.m === 'ntc' ? 5000 : v.m === 'pt1' ? 1194 : 119.4), U.ohm, { min: 0.01 }), n('R25', 'Resistance at 25 °C', 10, U.kohm, { min: 0.001, show: (v) => v.m === 'ntc' }), n('B', 'Beta value', 3950, 'K', { min: 100, show: (v) => v.m === 'ntc' })],
    run: (v) => { let T: number; if (v.m === 'ntc') T = 1 / (1 / 298.15 + Math.log(v.R / v.R25) / v.B) - 273.15; else { const R0 = v.m === 'pt' ? 100 : 1000; const A = 3.9083e-3; const B = -5.775e-7; const r = v.R / R0; T = (-A + Math.sqrt(A * A - 4 * B * (1 - r))) / (2 * B); } return { out: [big('Temperature', T, '°C'), o('In °F', T * 1.8 + 32, '°F')], steps: [v.m === 'ntc' ? `{1|T} = {1|298.15} + {1|B} · ln{R|R_{25}} → ${q(T, '°C')}` : `R = R_0 · (1 + A·T + B·T^2) → ${q(T, '°C')}`], notes: T < -60 && v.m !== 'ntc' ? [note('warn', 'Below −60 °C this formula drifts by more than 1 °C. Use the full IEC 60751 table.')] : [], d: {} }; },
    fx: ['R = R_0 · (1 + A · T + B · T^2)', '{1|T} = {1|T_{25}} + {1|B} · ln{R|R_{25}}'],
    why: 'Platinum rises in a steady, known way, 0.385 Ω per °C for a Pt100. An NTC falls steeply when it warms, so it is cheap and sensitive but not linear.',
    use: { t: 'Oven controller shows nonsense', x: 'Measure the Pt100 at the terminals: 157.3 Ω is 150 °C. If that matches the oven, the controller is at fault.', v: { m: 'pt', R: 157.33 } },
    dg: 'sensor', ref: 'IEC 60751',
  },
  {
    id: 'waveform', name: 'RMS, peak and average', cat: 'electronics', kw: 'sine square triangle effective value vpp',
    blurb: 'Convert between RMS, peak and average values.',
    fields: [s('w', 'Waveform', 'sin', [['sin', 'Sine'], ['tri', 'Triangle'], ['sq', 'Square']]), s('g', 'I know the', 'rms', [['rms', 'RMS'], ['pk', 'Peak'], ['pp', 'Peak to peak']]), n('x', 'Value', (v, c) => (v.g === 'rms' ? c.v1 : 325), 'V')],
    run: (v) => { const k = { sin: Math.SQRT1_2, tri: 1 / Math.sqrt(3), sq: 1 }[v.w as string]!; const a = { sin: 2 / Math.PI, tri: 0.5, sq: 1 }[v.w as string]!; const pk = v.g === 'rms' ? v.x / k : v.g === 'pk' ? v.x : v.x / 2; return { out: [big('RMS', pk * k, 'V'), big('Peak', pk, 'V'), o('Peak to peak', 2 * pk, 'V'), o('Average (rectified)', pk * a, 'V')], steps: [`U_{pk} = ${v.w === 'sin' ? '√{2}' : v.w === 'tri' ? '√{3}' : '1'} · U_{rms} = ${q(pk, 'V')}`], d: { w: v.w, pk, rms: pk * k } }; },
    fx: ['U_{pk} = √{2} · U_{rms}', 'U_{avg} = {2|π} · U_{pk}'],
    why: 'RMS is the DC voltage that would heat a resistor the same. The mains is called 230 V, but it really swings to 325 V, and insulation must hold that peak.',
    use: { t: 'Choosing a diode for 230 V', x: 'A 400 V diode seems plenty for 230 V. The peak is 325 V and spikes go higher, so choose 1000 V.', v: { w: 'sin', g: 'rms', x: 230 } },
    dg: 'wave',
  },
  {
    id: 'decibel', name: 'Decibels', cat: 'electronics', kw: 'db gain attenuation dbm power ratio',
    blurb: 'Ratio of two powers or voltages in dB.',
    fields: [s('m', 'Compare', 'P', [['P', 'Powers'], ['U', 'Voltages or currents']]), n('a', 'Input', 1, undefined, { min: 1e-12 }), n('b', 'Output', 100, undefined, { min: 1e-12 })],
    run: (v) => { const d = (v.m === 'P' ? 10 : 20) * Math.log10(v.b / v.a); return { out: [big('Gain', d, 'dB'), o('Ratio', v.b / v.a, '×'), ...(v.m === 'P' ? [o('Output if in watts', 10 * Math.log10(v.b * 1000), 'dBm')] : [])], steps: [`G = ${v.m === 'P' ? 10 : 20} · log({${v.b}|${v.a}}) = ${q(d, 'dB')}`], d: {} }; },
    fx: ['G = 10 · log({P_2|P_1})', 'G = 20 · log({U_2|U_1})'],
    why: 'Decibels turn multiplication into addition. +3 dB is double the power, +10 dB is ten times, and cable losses simply subtract.',
    use: { t: 'TV signal too weak', x: 'Each splitter halves the power, about −3.5 dB. Add up the losses to choose an amplifier.', v: { m: 'P', a: 2, b: 1 } },
    dg: 'wave',
  },
  {
    id: 'wavelength', name: 'Wavelength and antenna', cat: 'electronics', kw: 'dipole quarter wave radio frequency',
    blurb: 'Wavelength and antenna length for a frequency.',
    fields: [n('f', 'Frequency', 433, [['MHz', 1e6], ['GHz', 1e9], ['kHz', 1e3]], { min: 1e-6 }), n('vf', 'Velocity factor', 95, '%', { min: 10, max: 100 })],
    run: (v) => { const l = 299792458 / v.f; const k = v.vf / 100; return { out: [big('Wavelength', l, 'm'), big('Quarter-wave antenna', (l * k * 100) / 4, 'cm'), o('Half-wave dipole', (l * k * 100) / 2, 'cm')], steps: [`λ = {c|f} = {299 792 458|${q(v.f)}} = ${q(l, 'm')}`], d: { w: 'sin' } }; },
    fx: ['λ = {c|f}'],
    why: 'An antenna works best when its length fits the wave. Waves travel a little slower along a wire, so cut it about 5% short.',
    use: { t: 'Gate remote with poor range', x: 'Replace the receiver wire with one cut to a quarter wave for 433 MHz: 16.4 cm.', v: {} },
    dg: 'wave',
  },
  {
    id: 'coil', name: 'Air-core coil', cat: 'electronics', kw: 'inductance wheeler solenoid turns',
    blurb: 'Inductance of a single-layer coil.',
    fields: [n('d', 'Coil diameter', 20, U.mm, { min: 0.1 }), n('l', 'Coil length', 25, U.mm, { min: 0.1 }), n('N', 'Turns', 30, undefined, { min: 1 })],
    run: (v) => { const r = v.d / 2 / 25.4; const l = v.l / 25.4; const L = ((r * r * v.N * v.N) / (9 * r + 10 * l)) * 1e-6; return { out: [big('Inductance', L, 'H'), o('Wire length', (Math.PI * v.d * v.N) / 1000, 'm')], steps: [`L = {r^2 · N^2|9 · r + 10 · l} = ${q(L, 'H')}`], notes: v.l < 0.4 * v.d ? [note('warn', 'The coil is too short for this formula. Expect a larger error.')] : [], d: {} }; },
    fx: ['L = {r^2 · N^2|9 · r + 10 · l}  (µH, inches)'],
    why: "Wheeler's formula, good to about 1% for coils longer than 0.8 times their radius. Inductance grows with the square of the turns.",
    use: { t: 'RF choke by hand', x: 'Thirty turns on a 20 mm pen. How many microhenry?', v: {} },
    dg: 'coil',
  },
  {
    id: 'heatsink', name: 'Heatsink', cat: 'electronics', kw: 'thermal resistance junction temperature cooling',
    blurb: 'Heatsink needed to keep a part cool.',
    fields: [n('P', 'Heat to remove', 10, 'W', { min: 0.001 }), n('Tj', 'Highest chip temperature', 125, '°C', { max: 300 }), n('Ta', 'Air temperature', 40, '°C', { max: 150 }), n('a', 'Chip to case', 1.5, '°C/W'), n('b', 'Case to sink', 0.5, '°C/W')],
    run: (v) => { const t = (v.Tj - v.Ta) / v.P; const h = t - v.a - v.b; return { out: [big('Heatsink at most', Math.max(0, h), '°C/W', { sig: 3, tone: h > 0 ? 'ok' : 'bad' }), o('Total allowed', t, '°C/W', { sig: 3 }), ...(h > 0 ? [o('Heatsink temperature', v.Ta + v.P * h, '°C', { sig: 3 })] : [])], steps: [`R_{sa} = {T_j − T_a|P} − R_{jc} − R_{cs} = ${q(h, '°C/W', 3)}`], notes: [h <= 0 ? note('bad', 'No heatsink is good enough. Use two parts, a fan or less power.') : note('info', 'A smaller number means a bigger, better heatsink.')], d: {} }; },
    fx: ['R_{sa} = {T_j − T_a|P} − R_{jc} − R_{cs}'],
    why: 'Heat flows like current: temperature difference is the voltage, thermal resistance the resistor. What is left after chip and pad is what the heatsink may have.',
    use: { t: 'Solid state relay in a panel', x: 'A 25 A SSR gives off about 1 W per amp. At 20 A in a 45 °C panel, which heatsink?', v: { P: 20, Tj: 125, Ta: 45, a: 1, b: 0.2 } },
    dg: 'heatsink',
  },
  {
    id: 'pcb-trace', name: 'PCB track width', cat: 'electronics', kw: 'ipc-2221 trace current circuit board',
    blurb: 'Copper track width for a current.',
    fields: [n('I', 'Current', 3, U.A, { min: 0.001 }), n('dT', 'Temperature rise', 10, '°C', { min: 1, max: 100 }), s('oz', 'Copper', '1', [['0.5', '18 µm (½ oz)'], ['1', '35 µm (1 oz)'], ['2', '70 µm (2 oz)']]), s('l', 'Layer', 'o', [['o', 'Outside'], ['i', 'Inside']]), n('L', 'Track length', 50, U.mm)],
    run: (v) => { const k = v.l === 'o' ? 0.048 : 0.024; const A = (v.I / (k * v.dT ** 0.44)) ** (1 / 0.725); const th = Number(v.oz) * 1.378; const w = (A / th) * 0.0254; const R = (0.0172 * (v.L / 1000)) / (w * Number(v.oz) * 0.035); return { out: [big('Track width', w, 'mm', { sig: 3 }), o('In mil', A / th, 'mil', { sig: 3 }), o('Resistance', R, 'Ω'), o('Voltage drop', R * v.I, 'V')], steps: [`A = ({I|k · ΔT^{0.44}})^{1/0.725} = ${q(A)} mil^2`], d: {} }; },
    fx: ['A = ({I|k · ΔT^{0.44}})^{1/0.725}'],
    why: 'A track is a thin flat wire. Outer tracks cool in air and carry about twice as much as inner ones.',
    use: { t: 'Relay board for a pump', x: 'The relay switches 8 A. How wide must the track be so that it does not lift off the board?', v: { I: 8, dT: 20, oz: '2' } },
    dg: 'wire', ref: 'IPC-2221',
  },
  {
    id: 'skin-depth', name: 'Skin depth', cat: 'electronics', kw: 'skin effect high frequency conductor',
    blurb: 'How deep AC current flows into a conductor.',
    fields: [n('f', 'Frequency', (_, c) => c.f, U.Hz, { min: 0.001 }), s('m', 'Metal', '1.68e-8', [['1.68e-8', 'Copper'], ['2.65e-8', 'Aluminium'], ['1.59e-8', 'Silver']])],
    run: (v) => { const d = Math.sqrt(Number(v.m) / (Math.PI * v.f * 4e-7 * Math.PI)) * 1000; return { out: [big('Skin depth', d, 'mm', { sig: 3 }), o('Largest useful wire', 2 * d, 'mm', { sig: 3 })], steps: [`δ = √{{ρ|π · f · μ}} = ${q(d, 'mm', 3)}`], d: {} }; },
    fx: ['δ = √{{ρ|π · f · μ}}'],
    why: 'AC pushes itself to the outside of a conductor. At 50 Hz that starts to matter around 9 mm deep, which is why big busbars are flat, not round.',
    use: { t: 'Why induction cookers use litz wire', x: 'At 25 kHz the current only uses the outer 0.4 mm. Many thin, insulated strands beat one thick wire.', v: { f: 25000 } },
    dg: 'wire',
  },
  {
    id: 'plate-cap', name: 'Plate capacitor and stored energy', cat: 'electronics', kw: 'parallel plate dielectric energy charge',
    blurb: 'Capacitance of two plates, and its energy.',
    fields: [n('A', 'Plate area', 100, 'cm²', { min: 1e-4 }), n('d', 'Gap', 0.1, 'mm', { min: 1e-6 }), s('e', 'Between them', '2.2', [['1', 'Air (1)'], ['2.2', 'Polypropylene (2.2)'], ['3.5', 'Paper (3.5)'], ['5', 'Mica (5)'], ['4.5', 'Glass epoxy (4.5)'], ['80', 'Water (80)']]), n('U', 'Voltage', 400, U.V)],
    run: (v) => { const C = (8.854e-12 * Number(v.e) * v.A * 1e-4) / (v.d * 1e-3); return { out: [big('Capacitance', C, 'F'), o('Charge', C * v.U, 'C'), o('Stored energy', 0.5 * C * v.U ** 2, 'J')], steps: [`C = {ε_0 · ε_r · A|d} = ${q(C, 'F')}`, `E = {1|2} · C · U^2 = ${q(0.5 * C * v.U ** 2, 'J')}`], d: { txt: '' } }; },
    fx: ['C = {ε_0 · ε_r · A|d}', 'E = {1|2} · C · U^2'],
    why: 'Bigger plates and a thinner gap hold more charge. The material between them multiplies the result.',
    use: { t: 'Tingle from a long cable', x: 'Two parallel wires act as a capacitor. That is why an unplugged long cable can still make a tester glow.', v: { A: 500, d: 1, e: '3.5', U: 230 } },
    dg: 'capcode',
  },
];
