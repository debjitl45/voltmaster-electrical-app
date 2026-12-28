import { BUSBARS, CONDUIT_IEC, METHODS, OD_SINGLE, R20, SIZES, TMAX, iecIz, iecSizes, kGroup, kTemp, IN_IEC, type Ins, type Metal, type Method } from '../data/iec';
import { AWG, CONDUIT_NEC, EGC, IN_NEC, THHN, awgName, type NecTemp } from '../data/nec';
import { SQ3, dropK, loadCurrent, necIz, nextUp, peSize, phK, rxIec, rxNec, sizeIec, sizeNec, voltDrop, wayFor, type Ph } from '../engine/cable';
import { exampleI, METAL, PH, PH3, U, big, fCos, fU, fail, isNA, n, note, o, q, s, type Calc, type Ctx, type Field, type Opt, type Result, type Vals } from './types';

const SYSTEM_REF = {
  IEC: 'IEC 60364-5-52 annex B, IEC 60364-4-43',
  CEI: 'CEI 64-8 parts 4 and 5 (HD 60364-5-52 values)',
  NEC: 'NEC 310.16, 310.15, 240.4, 240.6',
  CEC: 'CEC tables 2, 4, 5A, 5C, rules 8-104, 14-104',
};
const INS: Opt[] = [['pvc', 'PVC (70 °C)'], ['xlpe', 'XLPE / EPR (90 °C)']];
const iec = (_: Vals, c: Ctx) => !isNA(c);
const na = (_: Vals, c: Ctx) => isNA(c);
export const vdDefault = (c: Ctx) => ({ IEC: 5, CEI: 4, NEC: 3, CEC: 3 })[c.std];
const fVd = () => n('vd', 'Max voltage drop', (_, c) => vdDefault(c), '%', { min: 0.1, max: 20, help: 'IEC: 3% lighting, 5% other. CEI: 4%. NEC and CEC: 3% per circuit.' });

/** Installation fields. The standard decides which set shows. */
const fInstall = (): Field[] => [
  s('metal', 'Conductor', 'cu', METAL),
  s('ins', 'Insulation', 'pvc', INS, { show: iec }),
  s('m', 'How it is installed', 'B1', () => (Object.keys(METHODS) as Method[]).map((k) => [k, `${k}: ${METHODS[k].name}`] as Opt), { show: iec }),
  s('insT', 'Insulation rating', '90', [['60', '60 °C (TW)'], ['75', '75 °C (THW, RW75)'], ['90', '90 °C (THHN, RW90)']], { show: na }),
  s('termT', 'Terminal rating', '75', [['60', '60 °C'], ['75', '75 °C']], { show: na, help: 'Printed on the breaker or lug. Use 60 °C if you are not sure.' }),
  n('amb', 'Surrounding temperature', (v) => (v.m === 'D1' ? 20 : 30), '°C', { max: 80 }),
  n('grp', 'Circuits grouped together', 1, undefined, { min: 1, max: 20, int: true, show: iec, help: 'Count every loaded circuit in the same conduit or bundle, including this one.' }),
  n('ccc', 'Current-carrying wires in raceway', 3, undefined, { min: 1, max: 60, int: true, show: na }),
];
const necArgs = (v: Vals, c: Ctx) => ({ metal: v.metal as Metal, insT: Number(v.insT) as NecTemp, termT: Number(v.termT) as NecTemp, amb: v.amb, ccc: v.ccc, std: c.std as 'NEC' | 'CEC' });

/** Every conductor size the standard offers for these choices, with its derated ampacity. */
const ladder = (v: Vals, c: Ctx, ph: Ph): { id: string; label: string; Iz: number }[] => {
  if (isNA(c)) {
    return AWG.flatMap((id) => {
      const z = necIz(id, necArgs(v, c));
      return z ? [{ id, label: awgName(id), Iz: z.Iz }] : [];
    });
  }
  const loaded = ph === '3' ? 3 : 2;
  const k = kTemp(v.amb, v.ins, v.m === 'D1') * kGroup(v.grp, wayFor(v.m));
  return iecSizes(v.m, v.metal, v.ins, loaded).map((x) => ({ id: String(x), label: `${x} mm²`, Iz: iecIz(v.m, v.metal, v.ins, loaded, x)! * k }));
};
const sizeOpts = (_: Vals, c: Ctx): Opt[] => (isNA(c) ? AWG.map((x) => [x, awgName(x)] as Opt) : SIZES.map((x) => [String(x), `${x} mm²`] as Opt));
const fSize = (l = 'Cable size', def = '2.5', defNa = '12') => s('S', l, (_, c) => (isNA(c) ? defNa : def), sizeOpts);
const rxOf = (v: Vals, c: Ctx, T?: number) =>
  isNA(c) ? rxNec(v.S, v.metal, T ?? 75, c.f) : rxIec(Number(v.S), v.metal, T ?? TMAX[(v.ins as Ins) ?? 'pvc'], c.f);

const fLoad = (P = 3): Field[] => [
  s('by', 'I know the', 'P', [['P', 'Power'], ['I', 'Current']]),
  n('P', 'Load power', P, U.kW, { show: (v) => v.by === 'P', min: 0.0001 }),
  n('I', 'Load current', 16, U.A, { show: (v) => v.by === 'I', min: 0.0001 }),
];
const ibOf = (v: Vals) => (v.by === 'I' ? v.I : loadCurrent(v.P, v.U, v.cos, v.ph));
const curStep = (v: Vals, I: number) =>
  v.by === 'I' ? `I_b = ${q(I, 'A')}`
  : v.ph === '3' ? `I_b = {P|√{3} · U · cosφ} = {${q(v.P)}|√{3} · ${q(v.U)} · ${v.cos}} = ${q(I, 'A')}`
  : v.ph === 'dc' ? `I_b = {P|U} = {${q(v.P)}|${q(v.U)}} = ${q(I, 'A')}`
  : `I_b = {P|U · cosφ} = {${q(v.P)}|${q(v.U)} · ${v.cos}} = ${q(I, 'A')}`;

export const MAIN: Calc[] = [
  {
    id: 'cable-size', name: 'Cable sizing', cat: 'main', kw: 'wire size cross section breaker mcb selection cable selector',
    blurb: 'Cable size, breaker, voltage drop and earth wire in one go.',
    fields: [
      s('ph', 'System', '1', PH), ...fLoad(3), fU(), fCos(0.95),
      n('L', 'Cable length (one way)', 20, U.m, { min: 0.1 }), fVd(), ...fInstall(),
      s('dev', 'Protected by', 'mcb', [['mcb', 'Circuit breaker'], ['gg', 'gG fuse']], { show: iec }),
      s('cont', 'Runs 3 hours or more', 'y', [['y', 'Yes (add 25%)'], ['n', 'No']], { show: na }),
    ],
    run: (v, c) => {
      const Ib = ibOf(v);
      const r = isNA(c)
        ? sizeNec({ I: Ib, cont: v.cont === 'y', ...necArgs(v, c), U: v.U, L: v.L, cos: v.cos, vdMax: v.vd, ph: v.ph, f: c.f })
        : sizeIec({ Ib, method: v.m, metal: v.metal, ins: v.ins, ph: v.ph, amb: v.amb, groups: v.grp, way: wayFor(v.m), dev: v.dev, U: v.U, L: v.L, cos: v.cos, vdMax: v.vd, f: c.f });
      if (!r) return fail('No single cable in the table can do this. Split the load, use parallel cables, shorten the run or choose a better installation method.');
      const label = isNA(c) ? awgName(r.size) : `${r.size} mm²`;
      const egc = EGC.find((e) => e[0] >= r.In);
      const earth = isNA(c) ? (egc ? awgName(v.metal === 'cu' ? egc[1] : egc[2]) : 'See code') : `${peSize(r.mm2)} mm²`;
      return {
        out: [
          big('Cable size', label), big('Breaker or fuse', r.In, 'A'), o('Load current', Ib, 'A'), o('Cable can carry', r.Iz, 'A'),
          o('Voltage drop', `${q(r.dV, 'V', 3)} (${q(r.dVp, '%', 3)})`), o('Earth wire', earth), o('Voltage at the load', v.U - r.dV, 'V'),
        ],
        steps: [
          curStep(v, Ib),
          isNA(c) ? `I_n ≥ ${v.cont === 'y' ? `1.25 · ${q(Ib, 'A')} = ${q(Ib * 1.25, 'A')}` : q(Ib, 'A')} → ${r.In} A` : `I_n ≥ I_b → ${r.In} A`,
          `I_z = I_{table} · k_t · k_g = ${r.Iz0} · ${r.kt} · ${r.kg} = ${q(r.Iz0 * r.kt * r.kg, 'A')}`,
          `I_b ≤ I_n ≤ I_z → ${q(Ib, '', 3)} ≤ ${r.In} ≤ ${q(r.Iz, '', 3)}`,
          `ΔU = ${q(r.dV, 'V', 3)} = ${q(r.dVp, '%', 3)} of ${q(v.U, 'V')}`,
        ],
        notes: [
          r.by === 'drop'
            ? note('info', `Current alone needs ${isNA(c) ? awgName(r.bySize) : `${r.bySize} mm²`}. The length pushed it up to ${label} to keep the voltage drop within ${v.vd}%.`)
            : note('ok', `Current sets the size here. Voltage drop is within the ${v.vd}% limit.`),
          ...(isNA(c) && r.Iz < r.In ? [note('info', `The breaker is the next standard size above the wire's ${q(r.Iz, 'A')}, which the code allows up to 800 A.`)] : []),
          ...(!isNA(c) && v.m.startsWith('B') && r.mm2 > 120 ? [note('warn', 'B1 and B2 ratings above 120 mm² differ between editions of the standard. Check your copy.')] : []),
          note('warn', 'Also check the short-circuit rating and the earth fault loop before you energise.'),
        ],
        d: { Ib, In: r.In, Iz: r.Iz, label },
      };
    },
    fx: ['I_b ≤ I_n ≤ I_z', 'I_z = I_{table} · k_t · k_g', 'ΔU ≤ ΔU_{max}'],
    why: 'The load current must be less than the breaker rating, and the breaker rating less than what the cable can carry. Heat and grouping reduce what the cable can carry. If the run is long, voltage drop may need a thicker cable still.',
    use: { t: 'Kitchen geyser on its own circuit', x: 'A 3 kW water heater, 18 m from the board, wires in conduit in a 35 °C kitchen. The tool shows the wire, the MCB and the earth wire to buy.', v: { ph: '1', by: 'P', P: 3, cos: 1, L: 18, amb: 35 } },
    tip: 'Round up, never down. A cable one size bigger runs cooler and leaves room for future load.',
    dg: 'coord', ref: SYSTEM_REF,
  },
  {
    id: 'ampacity', name: 'Cable current capacity', cat: 'main', kw: 'ampacity iz current carrying capacity rating',
    blurb: 'How many amps a cable can carry where it is installed.',
    fields: [s('ph', 'System', '1', PH), fSize(), ...fInstall()],
    run: (v, c) => {
      const row = ladder(v, c, v.ph).find((r) => r.id === v.S);
      if (!row) return fail('The table has no rating for this size with this metal and method.');
      if (!row.Iz) return fail('This insulation is not allowed at such a high surrounding temperature.');
      const list = isNA(c) ? IN_NEC : IN_IEC;
      const In = [...list].reverse().find((x) => x <= row.Iz);
      let steps: string[];
      if (isNA(c)) {
        const z = necIz(v.S, necArgs(v, c))!;
        steps = [`I_z = ${z.base} · ${z.kt} · ${z.kg} = ${q(z.derated, 'A')}`, `Terminal limit = ${z.term} A, so I_z = ${q(z.Iz, 'A')}`];
      } else {
        const I0 = iecIz(v.m, v.metal, v.ins, v.ph === '3' ? 3 : 2, Number(v.S))!;
        steps = [`I_z = I_{table} · k_t · k_g = ${I0} · ${kTemp(v.amb, v.ins, v.m === 'D1')} · ${kGroup(v.grp, wayFor(v.m))} = ${q(row.Iz, 'A')}`];
      }
      return { out: [big('Current capacity', row.Iz, 'A'), o('Largest breaker', In ?? 'None', In ? 'A' : undefined), o('Load at this current', phK(v.ph) * (v.ph === '3' ? c.v3 : c.v1) * row.Iz, 'VA')], steps, d: { m: v.m } };
    },
    fx: ['I_z = I_{table} · k_t · k_g'],
    why: 'The table gives the current that brings the cable to its maximum temperature in standard conditions. A hotter place (k_t) or other loaded cables alongside (k_g) leave less room for heating, so the current must come down.',
    use: { t: 'Three circuits in one conduit', x: 'You want to pull a third 4 mm² circuit into a conduit on a hot factory wall at 40 °C. Check what each cable can still carry.', v: { S: '4', grp: 3, amb: 40 } },
    dg: 'method', ref: SYSTEM_REF,
  },
  {
    id: 'breaker-size', name: 'Breaker selection', cat: 'main', kw: 'mcb mccb fuse rating protective device coordination',
    blurb: 'The breaker that protects both the load and the cable.',
    fields: [s('ph', 'System', '1', PH), ...fLoad(5), fU(), fCos(0.9), fSize('Cable size', '4', '10'), ...fInstall(), s('dev', 'Device', 'mcb', [['mcb', 'Circuit breaker'], ['gg', 'gG fuse']], { show: iec })],
    run: (v, c) => {
      const Ib = ibOf(v);
      const row = ladder(v, c, v.ph).find((r) => r.id === v.S);
      if (!row?.Iz) return fail('The table has no rating for this cable in these conditions.');
      const In = nextUp(isNA(c) ? IN_NEC : IN_IEC, isNA(c) ? Ib * 1.25 : Ib);
      if (!In) return fail('The load is larger than the breaker range covered here.');
      const m = !isNA(c) && v.dev === 'gg' ? (In < 16 ? 1.31 : 1.1) : 1;
      const lim = isNA(c) ? nextUp(IN_NEC, row.Iz) ?? 0 : row.Iz / m;
      const okay = In <= lim + 1e-9 && row.Iz >= Ib;
      return {
        out: [big('Breaker or fuse', In, 'A', { tone: okay ? 'ok' : 'bad' }), o('Load current', Ib, 'A'), o('Cable can carry', row.Iz, 'A'), o('Overload trip limit (1.45 × Iz)', 1.45 * row.Iz, 'A')],
        steps: [curStep(v, Ib), `I_b ≤ I_n ≤ I_z → ${q(Ib, '', 3)} ≤ ${In} ≤ ${q(row.Iz, '', 3)}`],
        notes: [okay ? note('ok', 'The cable is protected against overload.') : note('bad', `The cable is too small. A ${In} A device would let it overheat. Use a larger cable.`)],
        d: { Ib, In, Iz: row.Iz },
      };
    },
    fx: ['I_b ≤ I_n ≤ I_z', 'I_2 ≤ 1.45 · I_z'],
    why: 'The breaker must carry the normal load without tripping, and must trip before the cable gets too hot. I_2 is the current that surely trips it within the set time.',
    use: { t: 'Shop with a 5 kW load', x: 'The shop already has 4 mm² wire. Can it take a breaker big enough for the new load, or must the wire be changed?', v: { P: 5, S: '4' } },
    dg: 'coord', ref: { IEC: 'IEC 60364-4-43, 433.1', CEI: 'CEI 64-8, 433.2', NEC: 'NEC 240.4, 210.20', CEC: 'CEC 8-104, 14-104' },
  },
  {
    id: 'voltage-drop', name: 'Voltage drop', cat: 'main', kw: 'vd drop line loss long cable',
    blurb: 'How much voltage the cable loses, and what reaches the load.',
    fields: [s('ph', 'System', '1', PH3), ...fLoad(2), fU(), fCos(0.9), n('L', 'Cable length (one way)', 30, U.m, { min: 0.01 }), fSize(), s('metal', 'Conductor', 'cu', METAL), s('ins', 'Insulation', 'pvc', INS, { show: iec })],
    run: (v, c) => {
      const I = ibOf(v);
      const rx = rxOf(v, c);
      if (!Number.isFinite(rx.r)) return fail('This size is not made in aluminium. Choose a larger one.');
      const dV = voltDrop(I, v.L, rx, v.cos, v.ph);
      const p = (dV / v.U) * 100;
      const lim = vdDefault(c);
      const k = v.ph === '3' ? '√{3}' : '2';
      return {
        out: [big('Voltage drop', dV, 'V'), big('In percent', p, '%', { sig: 3, tone: p <= lim ? 'ok' : 'bad' }), o('Voltage at the load', v.U - dV, 'V'), o('Current', I, 'A'), o('Power lost in the cable', ((v.ph === '3' ? 3 : 2) * I * I * rx.r * v.L) / 1000, 'W')],
        steps: [
          curStep(v, I),
          v.ph === 'dc'
            ? `ΔU = 2 · I · L · R = 2 · ${q(I)} · ${q(v.L / 1000)} · ${q(rx.r)} = ${q(dV, 'V')}`
            : `ΔU = ${k} · I · L · (R·cosφ + X·sinφ) = ${k} · ${q(I)} · ${q(v.L / 1000)} · (${q(rx.r)}·${v.cos} + ${q(rx.x)}·${q(Math.sqrt(1 - v.cos ** 2), '', 2)}) = ${q(dV, 'V')}`,
          `ΔU% = {${q(dV)}|${q(v.U)}} · 100 = ${q(p, '%', 3)}`,
        ],
        notes: [p <= lim ? note('ok', `Within the ${lim}% usually accepted by ${c.std}.`) : note('bad', `More than the ${lim}% usually accepted by ${c.std}. Use a thicker cable or a shorter run.`)],
        d: { dV, p, I, U: v.U },
      };
    },
    fx: ['ΔU = 2 · I · L · (R·cosφ + X·sinφ)', 'ΔU_{3ph} = √{3} · I · L · (R·cosφ + X·sinφ)'],
    why: 'A cable is a long, thin resistor. The more current and the longer the run, the more voltage it uses up before the load. R and X are the cable values per kilometre at working temperature.',
    use: { t: 'Dim lights at the far end of the field', x: 'A 1.5 kW pump hut is 120 m away on 2.5 mm² wire. The motor struggles to start. See how much voltage is left at the hut.', v: { P: 1.5, L: 120, S: '2.5', cos: 0.8 } },
    dg: 'drop', ref: { IEC: 'IEC 60364-5-52 annex G', CEI: 'CEI 64-8, 525', NEC: 'NEC 210.19, 215.2 informational notes; ch. 9 tables 8 and 9', CEC: 'CEC 8-102' },
  },
  {
    id: 'size-by-drop', name: 'Cable size by voltage drop', cat: 'main', kw: 'section drop minimum',
    blurb: 'Smallest conductor area that keeps the drop within a limit.',
    fields: [s('ph', 'System', '1', PH3), ...fLoad(2), fU(), fCos(1), n('L', 'Cable length (one way)', 60, U.m, { min: 0.01 }), n('vd', 'Allowed drop', 3, '%', { min: 0.1, max: 30 }), s('metal', 'Conductor', 'cu', METAL)],
    run: (v) => {
      const I = ibOf(v);
      const dV = (v.vd / 100) * v.U;
      const rho = (v.metal === 'cu' ? 0.017241 : 0.028264) * (1 + (v.metal === 'cu' ? 0.00393 : 0.00403) * 50);
      const S = (dropK(v.ph) * rho * v.L * I * (v.ph === 'dc' ? 1 : v.cos)) / dV;
      const std = SIZES.find((x) => x >= S && (v.metal === 'cu' || x >= 2.5));
      return {
        out: [big('Next standard size', std ?? 'Above 300', 'mm²'), o('Calculated area', S, 'mm²'), o('Allowed drop', dV, 'V'), o('Current', I, 'A')],
        steps: [curStep(v, I), `S = {${v.ph === '3' ? '√{3}' : '2'} · ρ · L · I · cosφ|ΔU} = {${v.ph === '3' ? '1.732' : '2'} · ${q(rho)} · ${q(v.L)} · ${q(I)} · ${v.ph === 'dc' ? 1 : v.cos}|${q(dV)}} = ${q(S, 'mm²')}`],
        notes: [note('warn', 'This covers voltage drop only. The cable must also carry the current: check with Cable sizing.')],
        d: { dV, p: v.vd, I, U: v.U },
      };
    },
    fx: ['S = {2 · ρ · L · I · cosφ|ΔU}', 'S_{3ph} = {√{3} · ρ · L · I · cosφ|ΔU}'],
    why: 'Turn the drop formula around and you get the area. ρ is the resistivity of the metal, taken here at 70 °C, about 20% above its cold value.',
    use: { t: 'Street light at the end of the lane', x: '200 W of LED flood lights, 150 m from the meter. Current is tiny, but the distance decides the wire.', v: { P: 0.2, L: 150, vd: 3 } },
    dg: 'drop',
  },
  {
    id: 'max-length', name: 'Maximum cable length', cat: 'main', kw: 'how far run distance',
    blurb: 'How far a cable can run before the voltage drop is too high.',
    fields: [s('ph', 'System', '1', PH3), ...fLoad(3), fU(), fCos(0.95), fVd(), fSize('Cable size', '4', '10'), s('metal', 'Conductor', 'cu', METAL), s('ins', 'Insulation', 'pvc', INS, { show: iec })],
    run: (v, c) => {
      const I = ibOf(v);
      const rx = rxOf(v, c);
      if (!Number.isFinite(rx.r)) return fail('This size is not made in aluminium. Choose a larger one.');
      const per = voltDrop(I, 1, rx, v.cos, v.ph);
      const dV = (v.vd / 100) * v.U;
      const L = dV / per;
      return { out: [big('Maximum length', L, 'm'), o('In feet', L / 0.3048, 'ft'), o('Allowed drop', dV, 'V'), o('Current', I, 'A')], steps: [curStep(v, I), `L_{max} = {ΔU_{max}|ΔU per metre} = {${q(dV)}|${q(per)}} = ${q(L, 'm')}`], d: { dV, p: v.vd, I, U: v.U } };
    },
    fx: ['L_{max} = {ΔU_{max}|2 · I · (R·cosφ + X·sinφ)}'],
    why: 'Drop grows in step with length. Divide the drop you can accept by the drop of one metre and you have the longest run.',
    use: { t: 'Extension to the terrace', x: 'You have a roll of 4 mm² wire and a 3 kW heater. How far can you take it before the voltage falls too much?', v: { P: 3, S: '4', cos: 1 } },
    dg: 'drop',
  },
  {
    id: 'current', name: 'Load current', cat: 'main', kw: 'operating current intensity amps from kw watts ib',
    blurb: 'Amps drawn by a load, from its power.',
    fields: [s('ph', 'System', '1', PH3), n('P', 'Power', 2, U.kW, { min: 0.00001 }), fU(), fCos(1), n('eff', 'Efficiency', 100, '%', { min: 1, max: 100, help: 'Leave 100% unless the power is the mechanical output of a motor.' })],
    run: (v) => {
      const I = loadCurrent(v.P, v.U, v.cos, v.ph, v.eff / 100);
      const S = phK(v.ph) * v.U * I;
      return { out: [big('Current', I, 'A'), o('Apparent power', S, 'VA'), o('Next breaker size', nextUp(IN_IEC, I) ?? 'Above 1600', 'A')], steps: [curStep({ ...v, by: 'P', P: v.P / (v.eff / 100) }, I)], d: { I, U: v.U } };
    },
    fx: ['I = {P|U · cosφ}', 'I_{3ph} = {P|√{3} · U · cosφ}', 'I_{dc} = {P|U}'],
    why: 'Power is voltage times current. In AC, only the part of the current in step with the voltage does work, so divide by cosφ. Three phases share the load, which gives the √3.',
    use: { t: '1.5 ton air conditioner', x: 'The plate says 1.6 kW at 230 V, power factor 0.95. What current will the socket and wire see?', v: { P: 1.6, cos: 0.95 } },
    dg: 'load',
  },
  {
    id: 'ohm', name: "Ohm's law", cat: 'main', kw: 'voltage current resistance power v=ir',
    blurb: 'Any two of voltage, current, resistance and power give the rest.',
    fields: [
      s('g', 'I know', 'UR', [['UR', 'Voltage and resistance'], ['UI', 'Voltage and current'], ['IR', 'Current and resistance'], ['PU', 'Power and voltage'], ['PI', 'Power and current'], ['PR', 'Power and resistance']]),
      n('U', 'Voltage', 230, U.V, { show: (v) => v.g.includes('U') }), n('I', 'Current', 5, U.A, { show: (v) => v.g.includes('I') }),
      n('R', 'Resistance', 46, U.ohm, { show: (v) => v.g.includes('R') }), n('P', 'Power', 1150, U.W, { show: (v) => v.g.includes('P') }),
    ],
    run: ({ g, U: u, I: i, R: r, P: p }) => {
      const S: Record<string, [number, number, number]> = { UR: [u, u / r, r], UI: [u, i, u / i], IR: [i * r, i, r], PU: [u, p / u, (u * u) / p], PI: [p / i, i, p / (i * i)], PR: [Math.sqrt(p * r), Math.sqrt(p / r), r] };
      const [V, A, R] = S[g];
      return { out: [big('Voltage', V, 'V'), big('Current', A, 'A'), big('Resistance', R, 'Ω'), big('Power', V * A, 'W')], steps: [`U = I · R = ${q(A, 'A')} · ${q(R, 'Ω')} = ${q(V, 'V')}`, `P = U · I = ${q(V, 'V')} · ${q(A, 'A')} = ${q(V * A, 'W')}`], d: { U: V, I: A, R } };
    },
    fx: ['U = I · R', 'P = U · I', 'P = I^2 · R = {U^2|R}'],
    why: 'Voltage pushes, resistance holds back, current is what flows. Double the voltage and the current doubles; double the resistance and it halves.',
    use: { t: 'Testing a geyser element', x: 'The multimeter reads 26.5 Ω across the element with the power off. At 230 V it should draw about 8.7 A and give 2 kW. If it reads open circuit, the element is burnt out.', v: { g: 'UR', U: 230, R: 26.5 } },
    dg: 'ohm',
  },
  {
    id: 'voltage', name: 'Voltage', cat: 'main', kw: 'find volts from power current',
    blurb: 'Supply voltage from power, current and power factor.',
    fields: [s('ph', 'System', '1', PH3), n('P', 'Power', 2, U.kW, { min: 0.00001 }), n('I', 'Current', 9, U.A, { min: 0.0001 }), fCos(1)],
    run: (v) => {
      const V = loadCurrent(v.P, v.I, v.cos, v.ph);
      return { out: [big('Voltage', V, 'V'), ...(v.ph === '3' ? [o('Phase to neutral', V / SQ3, 'V')] : [])], steps: [`U = {P|${v.ph === '3' ? '√{3} · ' : ''}I${v.ph === 'dc' ? '' : ' · cosφ'}} = ${q(V, 'V')}`], d: { U: V, I: v.I } };
    },
    fx: ['U = {P|I · cosφ}', 'U_{3ph} = {P|√{3} · I · cosφ}'],
    why: 'The current formula turned around. Useful when you can clamp the current and read the power, but cannot reach the terminals.',
    use: { t: 'Checking a weak supply', x: 'The energy meter shows 2 kW and the clamp meter 9.4 A on a heater circuit. Work out the voltage that really reaches it.', v: { P: 2, I: 9.4 } },
    dg: 'load',
  },
  ...(
    [
      ['active-power', 'Active power (kW)', 'The power that does real work: heat, light and motion.', 'W', 'cosφ', 'Active power is what the energy meter counts and what you pay for.', 'Reading a clamp meter', 'The clamp shows 12 A on a 230 V air conditioner with power factor 0.9. How many kilowatts is it using?'],
      ['reactive-power', 'Reactive power (kvar)', 'Power that swings back and forth to build magnetic fields.', 'var', 'sinφ', 'Motors and transformers borrow this power to magnetise, then return it. It does no work, but the current it needs still heats the cables.', 'Why the welding shop pays a penalty', 'A welding shop draws 40 A at power factor 0.7. The utility charges for the reactive part. Find how large it is.'],
      ['apparent-power', 'Apparent power (kVA)', 'Total power the cable and transformer must carry.', 'VA', '', 'Apparent power ignores the phase angle. Transformers, generators and UPS units are rated in kVA because their windings heat up with total current.', 'Choosing a generator', 'All the loads together draw 32 A at 230 V. What kVA must the generator supply?'],
    ] as const
  ).map(([id, name, blurb, unit, trig, why, t, x]): Calc => ({
    id, name, cat: 'main', blurb, why, kw: 'power kw kva kvar',
    fields: [s('ph', 'System', '1', PH), fU(), n('I', 'Current', 12, U.A), n('cos', 'Power factor (cosφ)', 0.9, undefined, { min: 0, max: 1 })],
    run: (v) => {
      const S = phK(v.ph) * v.U * v.I;
      const P = S * v.cos;
      const Q = S * Math.sqrt(1 - v.cos ** 2);
      const all = { W: o('Active power P', P, 'W'), var: o('Reactive power Q', Q, 'var'), VA: o('Apparent power S', S, 'VA') };
      const k = v.ph === '3' ? '√{3} · ' : '';
      const f = trig === 'cosφ' ? v.cos : Math.sqrt(1 - v.cos ** 2);
      return { out: [{ ...all[unit], big: true }, ...Object.entries(all).filter(([u]) => u !== unit).map(([, y]) => y)], steps: [`${id[0].toUpperCase() === 'R' ? 'Q' : id === 'active-power' ? 'P' : 'S'} = ${k}U · I${trig ? ` · ${trig}` : ''} = ${k}${q(v.U)} · ${q(v.I)}${trig ? ` · ${q(f, '', 3)}` : ''} = ${q(all[unit].v as number, unit)}`], d: { P, Q, S, cos: v.cos } };
    },
    fx: [`${unit === 'W' ? 'P' : unit === 'var' ? 'Q' : 'S'} = U · I${trig ? ` · ${trig}` : ''}`, `${unit === 'W' ? 'P' : unit === 'var' ? 'Q' : 'S'}_{3ph} = √{3} · U · I${trig ? ` · ${trig}` : ''}`, 'S^2 = P^2 + Q^2'],
    use: { t, x, v: { I: id === 'reactive-power' ? 40 : id === 'apparent-power' ? 32 : 12, cos: id === 'reactive-power' ? 0.7 : 0.9 } },
    dg: 'triangle',
  })),
  {
    id: 'power-factor', name: 'Power factor', cat: 'main', kw: 'cos phi pf',
    blurb: 'How well a load uses the current it draws.',
    fields: [s('g', 'I know', 'PUI', [['PUI', 'Power, voltage, current'], ['PQ', 'Active and reactive power'], ['PS', 'Active and apparent power']]), s('ph', 'System', '3', PH, { show: (v) => v.g === 'PUI' }), n('P', 'Active power', 15, U.kW, { min: 0.00001 }), n('U', 'Voltage', (v, c) => (v.ph === '3' ? c.v3 : c.v1), U.V, { show: (v) => v.g === 'PUI' }), n('I', 'Current', exampleI(15000, 0.8), U.A, { show: (v) => v.g === 'PUI' }), n('Q', 'Reactive power', 10, U.kvar, { show: (v) => v.g === 'PQ' }), n('S', 'Apparent power', 18, U.kVA, { show: (v) => v.g === 'PS' })],
    run: (v) => {
      const S = v.g === 'PUI' ? phK(v.ph) * v.U * v.I : v.g === 'PQ' ? Math.hypot(v.P, v.Q) : v.S;
      const pf = v.P / S;
      if (pf > 1.0001) return fail('Active power cannot be larger than apparent power. Check the readings.');
      const cos = Math.min(1, pf);
      const Q = Math.sqrt(Math.max(0, S * S - v.P * v.P));
      return {
        out: [big('Power factor', cos, '', { sig: 3, tone: cos >= 0.9 ? 'ok' : 'warn' }), o('Angle φ', (Math.acos(cos) * 180) / Math.PI, '°'), o('Apparent power', S, 'VA'), o('Reactive power', Q, 'var')],
        steps: [`cosφ = {P|S} = {${q(v.P, 'W')}|${q(S, 'VA')}} = ${q(cos, '', 3)}`],
        notes: [cos >= 0.9 ? note('ok', 'Good. Most utilities do not charge a penalty above 0.90 to 0.95.') : note('warn', 'Low. Capacitors would cut the current and any penalty on the bill.')],
        d: { P: v.P, Q, S, cos },
      };
    },
    fx: ['cosφ = {P|S}', 'cosφ = {P|√{3} · U · I}'],
    why: 'Power factor is the share of the current that does useful work. At 0.7, the cable carries 43% more current than the work needs.',
    use: { t: 'Lathe workshop', x: 'The panel meter shows 15 kW and 27 A at 400 V. Find the power factor before asking for a capacitor bank.', v: { g: 'PUI', ph: '3', P: 15, I: 27 } },
    dg: 'triangle',
  },
  {
    id: 'pf-correction', name: 'Power factor correction', cat: 'main', kw: 'capacitor bank kvar pfc',
    blurb: 'Capacitor size to raise the power factor.',
    fields: [s('ph', 'System', '3', PH), n('P', 'Active power', 30, U.kW, { min: 0.00001 }), n('c1', 'Power factor now', 0.75, undefined, { min: 0.01, max: 1 }), n('c2', 'Power factor wanted', 0.95, undefined, { min: 0.01, max: 1 }), fU(), n('f', 'Frequency', (_, c) => c.f, 'Hz', { min: 1 }), s('con', 'Capacitors in', 'D', [['D', 'Delta'], ['Y', 'Star']], { show: (v) => v.ph === '3' })],
    run: (v) => {
      if (v.c2 <= v.c1) return fail('The wanted power factor must be higher than the present one.');
      const t = (x: number) => Math.tan(Math.acos(x));
      const Q = v.P * (t(v.c1) - t(v.c2));
      const w = 2 * Math.PI * v.f;
      const C = v.ph === '3' ? (v.con === 'D' ? Q / (3 * w * v.U ** 2) : Q / (w * v.U ** 2)) : Q / (w * v.U ** 2);
      const k = phK(v.ph) * v.U;
      return {
        out: [big('Capacitor bank', Q, 'var'), o(v.ph === '3' ? 'Each of 3 capacitors' : 'Capacitance', C, 'F'), o('Current before', v.P / (k * v.c1), 'A'), o('Current after', v.P / (k * v.c2), 'A'), o('Current saved', (1 - v.c1 / v.c2) * 100, '%', { sig: 3 }), o('Capacitor current', Q / k, 'A')],
        steps: [`Q_c = P · (tanφ_1 − tanφ_2) = ${q(v.P, 'W')} · (${q(t(v.c1), '', 3)} − ${q(t(v.c2), '', 3)}) = ${q(Q, 'var')}`, `C = {Q_c|${v.ph === '3' && v.con === 'D' ? '3 · ' : ''}2π · f · U^2} = ${q(C, 'F')}`],
        notes: [note('warn', 'Do not aim for exactly 1.0. Overcorrection raises the voltage when the load is light. Fit discharge resistors and wait before touching the terminals.')],
        d: { P: v.P, Q1: v.P * t(v.c1), Q2: v.P * t(v.c2), Qc: Q, c1: v.c1, c2: v.c2 },
      };
    },
    fx: ['Q_c = P · (tanφ_1 − tanφ_2)', 'C_Δ = {Q_c|3 · 2π · f · U^2}'],
    why: 'A motor takes reactive power from the line; a capacitor next to it supplies the same thing on the spot. The line then carries only the useful current and what is left over.',
    use: { t: 'Flour mill with a penalty on the bill', x: 'A 30 kW mill runs at 0.75. The utility wants 0.95. Find the capacitor bank to order.', v: { P: 30, c1: 0.75, c2: 0.95 } },
    dg: 'pfc', ref: 'IEC 60831, IEC 61921',
  },
  {
    id: 'capacitor-real', name: 'Capacitor at another voltage', cat: 'main', kw: 'kvar derate voltage frequency capacitor bank',
    blurb: 'Real kvar when a capacitor runs off its rated voltage or frequency.',
    fields: [n('Q', 'Rated reactive power', 25, U.kvar), n('Un', 'Rated voltage', 440, U.V, { min: 1 }), n('U', 'Actual voltage', (_, c) => c.v3, U.V), n('fn', 'Rated frequency', 50, 'Hz', { min: 1 }), n('f', 'Actual frequency', (_, c) => c.f, 'Hz')],
    run: (v) => {
      const Q = v.Q * (v.U / v.Un) ** 2 * (v.f / v.fn);
      return { out: [big('Real reactive power', Q, 'var'), o('Share of the rating', (Q / v.Q) * 100, '%')], steps: [`Q = Q_n · ({U|U_n})^2 · {f|f_n} = ${q(v.Q, 'var')} · ({${v.U}|${v.Un}})^2 · {${v.f}|${v.fn}} = ${q(Q, 'var')}`], notes: v.U > v.Un * 1.1 ? [note('bad', 'More than 10% over the rated voltage. The capacitor will fail early.')] : [], d: {} };
    },
    fx: ['Q = Q_n · ({U|U_n})^2 · {f|f_n}'],
    why: 'Reactive power follows the square of the voltage. A 440 V capacitor on a 400 V line is safe but gives only 83% of its label.',
    use: { t: 'Bank gives less than it should', x: 'You fitted a 25 kvar, 440 V capacitor on a 400 V board and the meter shows about 20 kvar. It is not faulty: this is why.', v: { Q: 25, Un: 440, U: 400 } },
    dg: 'pfc',
  },
  {
    id: 'line-phase', name: 'Three-phase line and phase', cat: 'main', kw: 'star delta wye line voltage phase voltage current',
    blurb: 'Line and phase voltage and current in star or delta.',
    fields: [s('con', 'Connection', 'Y', [['Y', 'Star (Y)'], ['D', 'Delta (Δ)']]), n('U', 'Line voltage', (_, c) => c.v3, U.V), n('I', 'Line current', 20, U.A), n('cos', 'Power factor (cosφ)', 0.85, undefined, { min: 0, max: 1 })],
    run: (v) => {
      const Y = v.con === 'Y';
      return { out: [big('Phase voltage', Y ? v.U / SQ3 : v.U, 'V'), big('Phase current', Y ? v.I : v.I / SQ3, 'A'), o('Active power', SQ3 * v.U * v.I * v.cos, 'W'), o('Apparent power', SQ3 * v.U * v.I, 'VA')], steps: [Y ? `U_f = {U|√{3}} = {${q(v.U)}|1.732} = ${q(v.U / SQ3, 'V')}` : `I_f = {I|√{3}} = {${q(v.I)}|1.732} = ${q(v.I / SQ3, 'A')}`], d: { con: v.con } };
    },
    fx: ['Star: U_f = {U|√{3}},  I_f = I', 'Delta: U_f = U,  I_f = {I|√{3}}'],
    why: 'In star each winding sits between a line and the neutral point, so it sees less voltage. In delta each winding sits across two lines, so it sees full voltage but shares the line current.',
    use: { t: 'Which way to connect a heater', x: 'Three 230 V heating elements on a 400 V supply must go in star: each one then sees 230 V. In delta they would burn out.', v: { con: 'Y', U: 400, I: 13 } },
    dg: 'stardelta',
  },
  {
    id: 'busbar', name: 'Busbar current capacity', cat: 'main', kw: 'copper aluminium bar panel ampacity rating',
    blurb: 'Current rating of a flat copper or aluminium bar.',
    fields: [s('bar', 'Bar size', '30x5', BUSBARS.map(([w, t]) => [`${w}x${t}`, `${w} × ${t} mm`] as Opt)), s('metal', 'Metal', 'cu', METAL), n('amb', 'Air temperature in the panel', 35, '°C', { min: 10, max: 60 }), n('T', 'Allowed bar temperature', 65, '°C', { min: 40, max: 105 }), n('I', 'Current to carry', 300, U.A)],
    run: (v) => {
      if (v.T <= v.amb + 1) return fail('The bar must be allowed to run hotter than the air around it.');
      const [w, t, I0] = BUSBARS.find((b) => `${b[0]}x${b[1]}` === v.bar)!;
      const k = ((v.T - v.amb) / 30) ** 0.61;
      const m = v.metal === 'cu' ? 1 : 0.78;
      const I = I0 * k * m;
      return { out: [big('Current capacity', I, 'A', { tone: I >= v.I ? 'ok' : 'bad' }), o('Cross-section', w * t, 'mm²'), o('Current density', I / (w * t), 'A/mm²', { sig: 3 }), o('Weight', w * t * (v.metal === 'cu' ? 0.00896 : 0.0027), 'kg/m', { sig: 3 })], steps: [`I = I_{table} · ({ΔT|30})^{0.61}${m < 1 ? ' · 0.78' : ''} = ${I0} · ${q(k, '', 3)}${m < 1 ? ' · 0.78' : ''} = ${q(I, 'A')}`], notes: [I >= v.I ? note('ok', `Carries ${q(v.I, 'A')} with ${q((1 - v.I / I) * 100, '%', 2)} to spare.`) : note('bad', `Too small for ${q(v.I, 'A')}.`)], d: { w, t } };
    },
    fx: ['I = I_{table} · ({ΔT|30})^{0.61}'],
    why: 'The table gives the current that warms a bare bar 30 °C above 35 °C air. A hotter panel or a lower temperature limit reduces it. A wide, thin bar cools better than a thick one of the same area.',
    use: { t: 'Main panel for a small factory', x: 'A 250 A incomer feeds six outgoing breakers. The panel runs at 45 °C inside. Is a 30 × 5 mm copper bar enough?', v: { bar: '30x5', amb: 45, I: 250 } },
    dg: 'busbar', ref: 'DIN 43671 (bare copper, one bar per phase, AC up to 60 Hz)',
  },
  {
    id: 'conduit', name: 'Conduit size', cat: 'main', kw: 'conduit fill pipe emt pvc tube wires',
    blurb: 'Conduit that fits the wires you want to pull.',
    fields: [
      n('n1', 'Number of wires', 3, undefined, { min: 1, max: 60, int: true }), fSize('Wire size', '2.5', '12'),
      n('n2', 'More wires of another size', 0, undefined, { max: 60, int: true }), s('S2', 'Their size', (_, c) => (isNA(c) ? '10' : '4'), sizeOpts, { show: (v) => v.n2 > 0 }),
      s('fillM', 'Fill rule', '13', [['13', 'Diameter ≥ 1.3 × bundle (CEI)'], ['15', 'Diameter ≥ 1.5 × bundle (easy to pull)'], ['40', 'Wires take up to 40% of the area']], { show: iec }),
      s('type', 'Conduit type', 'emt', [['emt', 'EMT (steel)'], ['pvc', 'PVC schedule 40']], { show: na }),
    ],
    run: (v, c): Result => {
      const tot = v.n1 + (v.n2 > 0 ? v.n2 : 0);
      if (isNA(c)) {
        const a1 = THHN[v.S]; const a2 = v.n2 > 0 ? THHN[v.S2] : 0;
        if (!a1 || a2 === undefined) return fail('Wire areas are listed up to 500 kcmil.');
        const A = v.n1 * a1 + v.n2 * a2;
        const lim = tot === 1 ? 0.53 : tot === 2 ? 0.31 : 0.4;
        const col = v.type === 'emt' ? 1 : 2;
        const hit = CONDUIT_NEC.find((r) => r[col] * lim >= A);
        if (!hit) return fail('Too many wires for one conduit up to 4 in. Split them.');
        const D = Math.sqrt((4 * hit[col]) / Math.PI);
        return { out: [big('Conduit', `${hit[0]} in`), o('Fill', (A / hit[col]) * 100, '%', { sig: 3 }), o('Limit', lim * 100, '%'), o('Wire area', A, 'in²')], steps: [`A = ${v.n1} · ${a1}${v.n2 > 0 ? ` + ${v.n2} · ${a2}` : ''} = ${q(A, 'in²')}`, `Fill = {${q(A)}|${hit[col]}} = ${q((A / hit[col]) * 100, '%', 3)} ≤ ${lim * 100}%`], notes: tot > 3 ? [note('warn', 'More than three current-carrying wires: reduce their ampacity too.')] : [], d: { D, w: [[v.n1, Math.sqrt((4 * a1) / Math.PI)], [v.n2, Math.sqrt((4 * a2) / Math.PI)]] } };
      }
      const d1 = OD_SINGLE[Number(v.S)]; const d2 = v.n2 > 0 ? OD_SINGLE[Number(v.S2)] : 0;
      if (!d1 || d2 === undefined) return fail('Wire diameters are listed up to 240 mm².');
      const A = (Math.PI / 4) * (v.n1 * d1 ** 2 + v.n2 * d2 ** 2);
      // Circle that encloses the bundle: exact for 1 to 4 equal wires, packing density 0.7 beyond that.
      const eq = Math.sqrt((4 * A) / Math.PI / tot);
      const ring = [0, 1, 2, 2.155, 2.414, 2.701, 3, 3][tot] ?? Math.sqrt(tot / 0.7);
      const bundle = eq * ring;
      const need = v.fillM === '40' ? Math.sqrt((4 * A) / 0.4 / Math.PI) : bundle * (v.fillM === '15' ? 1.5 : 1.3);
      const hit = CONDUIT_IEC.find((r) => r[1] >= need);
      if (!hit) return fail('Too many wires for one conduit up to 63 mm. Split them or use trunking.');
      return { out: [big('Conduit', `${hit[0]} mm`), o('Inside diameter', hit[1], 'mm'), o('Smallest inside diameter', need, 'mm', { sig: 3 }), o('Fill', (A / ((Math.PI / 4) * hit[1] ** 2)) * 100, '%', { sig: 3 })], steps: [`d_{bundle} = ${q(bundle, 'mm', 3)}`, v.fillM === '40' ? `D = √{{4 · A|0.4 · π}} = ${q(need, 'mm', 3)}` : `D ≥ ${v.fillM === '15' ? 1.5 : 1.3} · d_{bundle} = ${q(need, 'mm', 3)}`], notes: [note('info', 'Uses typical H07V wire diameters. Measure your wire if it is a thick or armoured type.')], d: { D: hit[1], w: [[v.n1, d1], [v.n2, d2]] } };
    },
    fx: ['D ≥ 1.3 · d_{bundle}', 'Fill = {ΣA_{wires}|A_{conduit}} ≤ 40%'],
    why: 'Wires need space to be pulled without scraping and to lose heat. The free space also lets you add or replace a wire later.',
    use: { t: 'Two circuits in one pipe', x: 'Six 2.5 mm² wires (two sockets circuits with earth) must go in one conduit in the wall. Which pipe do you chase in?', v: { n1: 6 } },
    dg: 'conduit', ref: { IEC: 'IEC 60364-5-52, 522.8; IEC 61386', CEI: 'CEI 64-8, 522.8.1.1', NEC: 'NEC ch. 9 tables 1, 4, 5', CEC: 'CEC table 8 (40% for 3 or more wires)' },
  },
  {
    id: 'trunking', name: 'Trunking fill', cat: 'main', kw: 'trunking duct raceway tray casing capping',
    blurb: 'Whether the cables fit in a rectangular trunking.',
    fields: [n('w', 'Inside width', 40, U.mm, { min: 1 }), n('h', 'Inside height', 25, U.mm, { min: 1 }), n('n1', 'Number of cables', 8, undefined, { min: 1, max: 400, int: true }), n('d1', 'Cable outside diameter', 3.6, U.mm, { min: 0.1 }), n('n2', 'Second type, number', 0, undefined, { max: 400, int: true }), n('d2', 'Second type, diameter', 8, U.mm, { min: 0.1, show: (v) => v.n2 > 0 }), n('lim', 'Fill limit', 45, '%', { min: 5, max: 100, help: 'BS 7671 guidance is 45%. CEI 64-8 allows 50%. NEC wireways 20%.' })],
    run: (v) => {
      const A = (Math.PI / 4) * (v.n1 * v.d1 ** 2 + (v.n2 > 0 ? v.n2 * v.d2 ** 2 : 0));
      const T = v.w * v.h; const p = (A / T) * 100;
      return { out: [big('Fill', p, '%', { sig: 3, tone: p <= v.lim ? 'ok' : 'bad' }), o('Cable area', A, 'mm²'), o('Trunking area', T, 'mm²'), o('First type that fit', Math.floor(((v.lim / 100) * T - (v.n2 > 0 ? (Math.PI / 4) * v.n2 * v.d2 ** 2 : 0)) / ((Math.PI / 4) * v.d1 ** 2)))], steps: [`Fill = {ΣA|w · h} = {${q(A)}|${q(v.w)} · ${q(v.h)}} = ${q(p, '%', 3)}`], notes: [p <= v.lim ? note('ok', 'The cables fit.') : note('bad', 'Too full. Use a larger trunking.')], d: { p } };
    },
    fx: ['Fill = {Σ(π·d^2/4)|w · h}'],
    why: 'Add up the area of each cable, insulation included, and compare it with the inside of the trunking. Round cables always leave gaps, so never plan for 100%.',
    use: { t: 'Surface trunking in an office', x: 'You need 8 power wires and two network cables in 40 × 25 mm trunking along the skirting.', v: { n1: 8, d1: 3.6, n2: 2, d2: 6 } },
    dg: 'trunking', ref: { IEC: 'IEC 60364-5-52, 522.8', CEI: 'CEI 64-8, 522.8.1.4', NEC: 'NEC 376.22', CEC: 'CEC 12-2100' },
  },
  {
    id: 'pe-size', name: 'Earth conductor size', cat: 'main', kw: 'protective earth pe grounding conductor egc cpc',
    blurb: 'Protective earth wire for a given phase wire or breaker.',
    fields: [
      s('S', 'Phase conductor', '25', SIZES.map((x) => [String(x), `${x} mm²`] as Opt), { show: iec }),
      s('In', 'Breaker rating', '100', EGC.map(([a]) => [String(a), `${a} A`] as Opt), { show: na }), s('metal', 'Earth conductor metal', 'cu', METAL, { show: na }),
      n('Ik', 'Earth fault current', 3, U.kA, { show: iec }), n('t', 'Trip time', 0.1, 's', { min: 0.001, max: 5, show: iec }),
    ],
    run: (v, c) => {
      if (isNA(c)) {
        const e = EGC.find((r) => r[0] >= Number(v.In))!;
        return { out: [big('Equipment grounding wire', awgName(v.metal === 'cu' ? e[1] : e[2]))], steps: [`Table 250.122: ${v.In} A → ${awgName(v.metal === 'cu' ? e[1] : e[2])}`], notes: [note('info', 'If you upsize the phase wires for voltage drop, upsize this one in proportion (250.122(B)).')], d: {} };
      }
      const S = Number(v.S); const simple = peSize(S); const adi = (v.Ik * Math.sqrt(v.t)) / 143;
      return { out: [big('Earth wire (table)', simple, 'mm²'), o('Minimum by calculation', adi, 'mm²', { sig: 3 }), o('Next size by calculation', SIZES.find((x) => x >= adi) ?? 'Above 300', 'mm²')], steps: [S <= 16 ? 'S ≤ 16 → S_{PE} = S' : S <= 35 ? '16 < S ≤ 35 → S_{PE} = 16' : `S > 35 → S_{PE} = {S|2} = ${S / 2} mm²`, `S_{PE} = {√{I^2 · t}|k} = {${q(v.Ik)} · √{${v.t}}|143} = ${q(adi, 'mm²', 3)}`], notes: [note('info', 'k = 143 is for a separate insulated copper wire. If the earth wire is not in the same cable or conduit, use at least 2.5 mm² (4 mm² without mechanical protection).')], d: {} };
    },
    fx: ['S ≤ 16: S_{PE} = S', '16 < S ≤ 35: S_{PE} = 16', 'S > 35: S_{PE} = S/2', 'S_{PE} = {√{I^2 · t}|k}'],
    why: 'In a fault the earth wire carries thousands of amps for a moment. It must survive that heat until the breaker opens. The table is the quick, safe answer; the formula can give a smaller one.',
    use: { t: 'Feeding a sub-panel', x: 'Four 25 mm² phase wires go to the first-floor panel. Which earth wire goes with them?', v: { S: '25' } },
    dg: 'earthfault', ref: { IEC: 'IEC 60364-5-54, 543.1', CEI: 'CEI 64-8, 543.1', NEC: 'NEC table 250.122', CEC: 'CEC table 16' },
  },
  {
    id: 'cable-resistance', name: 'Cable resistance', cat: 'main', kw: 'conductor ohms per km resistance length',
    blurb: 'Resistance of a wire from its size, length and temperature.',
    fields: [n('S', 'Cross-section', 2.5, 'mm²', { min: 0.001 }), n('L', 'Length', 100, U.m), s('metal', 'Conductor', 'cu', METAL), n('T', 'Conductor temperature', 20, '°C', { min: -50, max: 250 }), s('loop', 'Measure', '1', [['1', 'One wire'], ['2', 'There and back']])],
    run: (v) => {
      const rho = v.metal === 'cu' ? 0.017241 : 0.028264; const a = v.metal === 'cu' ? 0.00393 : 0.00403;
      const R20c = (rho * v.L * Number(v.loop)) / v.S; const R = R20c * (1 + a * (v.T - 20));
      const std = R20[v.metal as Metal][v.S];
      return { out: [big('Resistance', R, 'Ω'), o('At 20 °C', R20c, 'Ω'), o('Per kilometre', (R / v.L / Number(v.loop)) * 1000, 'Ω/km'), ...(std ? [o('IEC 60228 maximum at 20 °C', std, 'Ω/km')] : [])], steps: [`R_{20} = {ρ · L|S} = {${rho} · ${q(v.L * Number(v.loop))}|${v.S}} = ${q(R20c, 'Ω')}`, `R_T = R_{20} · (1 + α · (T − 20)) = ${q(R, 'Ω')}`], d: { R } };
    },
    fx: ['R = {ρ · L|S}', 'R_T = R_{20} · (1 + α · (T − 20))'],
    why: 'Longer means more resistance, thicker means less. Hot metal resists more: copper gains about 4% every 10 °C.',
    use: { t: 'How much wire is left on the drum', x: 'Measure both ends of a 2.5 mm² drum with a good meter: 0.62 Ω. Change the length here until the resistance matches: about 90 m.', v: { S: 2.5, L: 90, T: 20 } },
    dg: 'wire',
  },
  {
    id: 'energy-cost', name: 'Energy use and cost', cat: 'main', kw: 'bill units kwh electricity price consumption',
    blurb: 'Units used and what they cost per day, month and year.',
    fields: [n('P', 'Power', 1.5, U.kW), n('h', 'Hours per day', 8, 'h', { max: 24 }), n('d', 'Days per month', 30, undefined, { max: 31 }), n('q', 'How many of them', 1, undefined, { min: 1, int: true }), n('price', 'Price per kWh (unit)', 8, undefined)],
    run: (v) => {
      const e = (v.P * v.h * v.q) / 1000;
      return { out: [big('Cost per month', e * v.d * v.price), o('Energy per month', e * v.d, 'kWh'), o('Cost per day', e * v.price), o('Energy per day', e, 'kWh'), o('Cost per year', e * v.d * v.price * 12)], steps: [`E = P · h · days = ${q(v.P / 1000)} · ${v.h * v.q} · ${v.d} = ${q(e * v.d, 'kWh')}`, `Cost = E · price = ${q(e * v.d)} · ${v.price} = ${q(e * v.d * v.price)}`], notes: [note('info', 'Air conditioners and fridges cycle on and off. Use about 60% of the plate power for them.')], d: {} };
    },
    fx: ['E = P · t', 'Cost = E · price'],
    why: 'One unit on the bill is one kilowatt running for one hour. The result is in the currency you typed the price in.',
    use: { t: 'Is LED worth it?', x: 'Forty 40 W tube lights in a shop run 12 hours a day. Compare with 20 W LED tubes by changing the power.', v: { P: 0.04, h: 12, q: 40 } },
    dg: 'load',
  },
  {
    id: 'meter-blink', name: 'Power from meter blinks', cat: 'main', kw: 'energy meter pulse led imp/kwh check',
    blurb: 'Live load from the blinking LED on the energy meter.',
    fields: [n('imp', 'Meter constant (imp/kWh)', 1600, 'imp/kWh', { min: 1 }), n('N', 'Blinks counted', 10, undefined, { min: 1, int: true }), n('t', 'In how many seconds', 45, 's', { min: 0.1 })],
    run: (v) => { const P = (v.N / v.imp / (v.t / 3600)) * 1000; return { out: [big('Load now', P, 'W'), o('Energy per blink', 1000 / v.imp, 'Wh'), o('If it ran all day', (P * 24) / 1000, 'kWh')], steps: [`P = {N · 3600|imp · t} = {${v.N} · 3600|${v.imp} · ${v.t}} = ${q(P, 'W')}`], d: {} }; },
    fx: ['P = {N · 3600|imp · t}  (kW)'],
    why: 'The LED flashes a fixed number of times per unit of energy, printed on the meter as imp/kWh. Faster flashing means more power.',
    use: { t: 'Is the meter running fast?', x: 'Switch everything off except a known 1000 W iron. If this tool says far more than 1000 W, ask the utility to test the meter.', v: { imp: 3200, N: 20, t: 22 } },
    dg: 'meter',
  },
  {
    id: 'max-demand', name: 'Maximum demand', cat: 'main', kw: 'load schedule diversity factor house load connected',
    blurb: 'Expected peak load of a building, with diversity.',
    fields: [
      s('ph', 'Supply', '1', PH), n('a', 'Lights and fans', 1000, U.W), n('ka', 'Diversity: lights', 66, '%', { max: 100 }), n('b', 'Socket outlets', 4000, U.W), n('kb', 'Diversity: sockets', 40, '%', { max: 100 }),
      n('d', 'Air conditioners', 3500, U.W), n('kd', 'Diversity: AC', 80, '%', { max: 100 }), n('e', 'Water heating and cooking', 4000, U.W), n('ke', 'Diversity: heating', 60, '%', { max: 100 }), n('g', 'Motors and pumps', 750, U.W), n('kg', 'Diversity: motors', 100, '%', { max: 100 }), fU(), fCos(0.9),
    ],
    run: (v) => {
      const tot = v.a + v.b + v.d + v.e + v.g; const D = (v.a * v.ka + v.b * v.kb + v.d * v.kd + v.e * v.ke + v.g * v.kg) / 100; const I = loadCurrent(D, v.U, v.cos, v.ph);
      return { out: [big('Maximum demand', D, 'W'), big('Demand current', I, 'A'), o('Connected load', tot, 'W'), o('Overall diversity', (D / tot) * 100, '%', { sig: 3 }), o('Main switch', nextUp(IN_IEC, I) ?? 'Above 1600', 'A'), o('Apparent power', D / v.cos, 'VA')], steps: [`D = Σ(P · k) = ${q(D, 'W')}`, curStep({ ...v, by: 'P', P: D }, I)], notes: [note('info', 'Diversity values are typical for homes. For shops, hotels and factories use the figures in your local rules.')], d: {} };
    },
    fx: ['D = Σ(P_i · k_i)', 'I = {D|U · cosφ}'],
    why: 'Not everything runs at once. Diversity is the share of each group you expect at the busiest moment. Sizing for the total would waste money; ignoring diversity rules can overload the main switch.',
    use: { t: 'Three-bedroom flat', x: 'Work out the main switch and the load to ask the utility for, with two ACs, a geyser and a pump.', v: { a: 800, b: 4000, d: 3200, e: 5000, g: 750 } },
    dg: 'load',
  },
  {
    id: 'transformer-size', name: 'Transformer size and current', cat: 'main', kw: 'kva full load current transformer rating',
    blurb: 'Transformer kVA for a load, with currents on both sides.',
    fields: [s('ph', 'System', '3', PH), n('P', 'Load', 80, U.kW, { min: 0.001 }), n('cos', 'Power factor (cosφ)', 0.85, undefined, { min: 0.01, max: 1 }), n('sp', 'Spare for the future', 20, '%', { max: 200 }), n('U1', 'Primary voltage', 11000, U.V, { min: 1 }), n('U2', 'Secondary voltage', (v, c) => (v.ph === '3' ? c.v3 : c.v1), U.V, { min: 1 })],
    run: (v) => {
      const S = (v.P / v.cos) * (1 + v.sp / 100); const std = [1, 2, 3, 5, 7.5, 10, 16, 25, 40, 50, 63, 100, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150].find((x) => x * 1e3 >= S);
      const Sn = (std ?? S / 1e3) * 1e3; const k = phK(v.ph);
      return { out: [big('Transformer', std ? `${std} kVA` : 'Above 3150 kVA'), o('Calculated', S, 'VA'), o('Primary full-load current', Sn / (k * v.U1), 'A'), o('Secondary full-load current', Sn / (k * v.U2), 'A'), o('Loaded to', (v.P / v.cos / Sn) * 100, '%', { sig: 3 })], steps: [`S = {P|cosφ} · (1 + spare) = {${q(v.P, 'W')}|${v.cos}} · ${1 + v.sp / 100} = ${q(S, 'VA')}`, `I_2 = {S_n|${v.ph === '3' ? '√{3} · ' : ''}U_2} = ${q(Sn / (k * v.U2), 'A')}`], d: { U1: v.U1, U2: v.U2 } };
    },
    fx: ['S = {P|cosφ} · (1 + spare)', 'I = {S|√{3} · U}'],
    why: 'A transformer is limited by its winding current, so it is rated in kVA. Leave spare capacity: it runs coolest and most efficiently between 50% and 75% load.',
    use: { t: 'New cold storage unit', x: '80 kW of compressors at 0.85, with room for one more. Which 11 kV transformer do you quote?', v: { P: 80, cos: 0.85, sp: 25 } },
    dg: 'transformer', ref: 'IEC 60076',
  },
  {
    id: 'generator-size', name: 'Generator size', cat: 'main', kw: 'genset dg set kva diesel',
    blurb: 'Generator kVA with motor starting taken into account.',
    fields: [n('P', 'Running load (all)', 12, U.kW), n('cos', 'Power factor', 0.8, undefined, { min: 0.01, max: 1 }), n('Pm', 'Largest motor', 3.7, U.kW), s('st', 'It starts', '6', [['6', 'Direct on line (6×)'], ['2.5', 'Star-delta (2.5×)'], ['3', 'Soft starter (3×)'], ['1.2', 'Inverter / VFD (1.2×)']]), n('dip', 'Voltage dip accepted', 20, '%', { min: 5, max: 40 }), n('x', 'Generator reactance x″d', 15, '%', { min: 5, max: 40 }), n('sp', 'Spare', 15, '%', { max: 100 })],
    run: (v) => {
      const run = (v.P / v.cos) * (1 + v.sp / 100); const start = (v.Pm / (0.85 * 0.85)) * Number(v.st); const x = v.x / 100; const d = v.dip / 100;
      const byDip = start * x * ((1 - d) / d); const S = Math.max(run, byDip);
      const std = [2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40, 50, 62.5, 82.5, 100, 125, 160, 200, 250, 320, 400, 500, 625, 750, 1000].find((y) => y * 1e3 >= S);
      return { out: [big('Generator', std ? `${std} kVA` : 'Above 1000 kVA'), o('For the running load', run, 'VA'), o('For motor starting', byDip, 'VA'), o('Motor starting demand', start, 'VA')], steps: [`S_{run} = {P|cosφ} · (1 + spare) = ${q(run, 'VA')}`, `S_{start} = S_{motor} · x″_d · {1 − ΔU|ΔU} = ${q(start, 'VA')} · ${x} · {${q(1 - d, '', 3)}|${d}} = ${q(byDip, 'VA')}`], notes: [note(byDip > run ? 'warn' : 'info', byDip > run ? 'Motor starting decides the size. A star-delta or soft starter would allow a smaller set.' : 'The running load decides the size.')], d: {} };
    },
    fx: ['S_{run} = {P|cosφ} · (1 + spare)', 'S_{start} = S_{motor} · x″_d · {1 − ΔU|ΔU}'],
    why: 'A motor pulls about six times its normal current while starting. A small generator cannot hold its voltage up through that, so lights flicker and contactors drop out.',
    use: { t: 'Backup for a petrol pump', x: '12 kW of load including a 5 hp pump motor on direct start. Will a 15 kVA set do?', v: { P: 12, Pm: 3.7, st: '6' } },
    dg: 'generator',
  },
  {
    id: 'inverter-backup', name: 'Inverter and battery backup', cat: 'main', kw: 'ups inverter battery backup time ah',
    blurb: 'Backup time from a battery, or the battery for a backup time.',
    fields: [s('g', 'Find', 't', [['t', 'Backup time'], ['C', 'Battery size']]), n('P', 'Load', 400, U.W, { min: 0.1 }), n('Ub', 'Battery voltage', 12, 'V', { min: 1 }), n('C', 'Battery capacity', 150, 'Ah', { show: (v) => v.g === 't' }), n('t', 'Backup wanted', 3, 'h', { show: (v) => v.g === 'C' }), n('eff', 'Inverter efficiency', 85, '%', { min: 10, max: 100 }), n('dod', 'Usable part of the battery', 80, '%', { min: 10, max: 100, help: 'Lead-acid tubular 80%, sealed 50%, lithium 90%.' }), n('cos', 'Load power factor', 0.8, undefined, { min: 0.1, max: 1 })],
    run: (v) => {
      const e = (v.eff / 100) * (v.dod / 100); const T = v.g === 't' ? (v.C * v.Ub * e) / v.P : v.t; const C = v.g === 't' ? v.C : (v.P * v.t) / (v.Ub * e);
      return { out: [v.g === 't' ? big('Backup time', T, 'h', { sig: 3 }) : big('Battery needed', C, 'Ah'), ...(v.g === 't' ? [o('In minutes', T * 60, 'min')] : []), o('Current from battery', v.P / (v.Ub * (v.eff / 100)), 'A'), o('Energy in the battery', C * v.Ub, 'Wh'), o('Smallest inverter', (v.P / v.cos) * 1.25, 'VA')], steps: [v.g === 't' ? `t = {C · U · η · DoD|P} = {${v.C} · ${v.Ub} · ${v.eff / 100} · ${v.dod / 100}|${q(v.P)}} = ${q(T, 'h', 3)}` : `C = {P · t|U · η · DoD} = {${q(v.P)} · ${v.t}|${v.Ub} · ${v.eff / 100} · ${v.dod / 100}} = ${q(C, 'Ah')}`], notes: [note('info', 'An old battery may hold only half its label. Heavy loads also shorten the time.')], d: {} };
    },
    fx: ['t = {C · U · η · DoD|P}', 'C = {P · t|U · η · DoD}'],
    why: 'Amp-hours times volts gives the stored energy. Some is lost in the inverter and some must stay in the battery to keep it healthy.',
    use: { t: 'Four fans, six lights and the router', x: 'About 400 W on a 150 Ah tubular battery. How long until it goes dark?', v: { g: 't', P: 400, C: 150 } },
    dg: 'battery',
  },
  {
    id: 'solar', name: 'Solar system size', cat: 'main', kw: 'pv panel photovoltaic rooftop kwp',
    blurb: 'Solar capacity and panel count from daily use.',
    fields: [n('E', 'Energy per day', 12, 'kWh', { min: 0.01 }), n('H', 'Peak sun hours', 4.8, 'h', { min: 0.5, max: 9, help: 'About 4.5 to 5.5 in India, 3 to 4 in central Europe, 4 to 6 in the USA.' }), n('pr', 'System efficiency', 77, '%', { min: 10, max: 100 }), n('W', 'Panel size', 540, 'W', { min: 1 }), n('A', 'Panel area', 2.6, 'm²', { min: 0.1 }), n('Uoc', 'Panel open-circuit voltage', 49.5, 'V', { min: 1 }), n('Tmin', 'Coldest morning', 5, '°C', { min: -50, max: 40 }), n('Umax', 'Inverter max DC voltage', 600, 'V', { min: 10 })],
    run: (v) => {
      const kWp = v.E / (v.H * (v.pr / 100)); const N = Math.ceil((kWp * 1000) / v.W - 1e-9); const uc = v.Uoc * (1 + 0.0028 * (25 - v.Tmin)); const str = Math.floor(v.Umax / uc);
      return { out: [big('Panels', N), big('Array size', (N * v.W) / 1000, 'kWp'), o('Roof area', N * v.A * 1.15, 'm²', { sig: 3 }), o('Energy per month', ((N * v.W) / 1000) * v.H * (v.pr / 100) * 30, 'kWh'), o('Most panels in one string', str), o('Panel voltage when cold', uc, 'V')], steps: [`P = {E|H · η} = {${v.E}|${v.H} · ${v.pr / 100}} = ${q(kWp, 'kWp', 3)}`, `N = {P|P_{panel}} = {${q(kWp * 1000)}|${v.W}} → ${N}`, `U_{oc,cold} = ${v.Uoc} · (1 + 0.0028 · (25 − ${v.Tmin})) = ${q(uc, 'V')}`], notes: [note('warn', 'Panel voltage rises in the cold. A string that is too long can destroy the inverter on a clear winter morning.')], d: { N } };
    },
    fx: ['P = {E|H · η}', 'N_{string} ≤ {U_{max}|U_{oc,cold}}'],
    why: 'Peak sun hours pack the whole day of light into full-strength hours. Dust, heat, cables and the inverter lose about a quarter of what the panels make.',
    use: { t: 'Rooftop for a family home', x: 'The bill shows 360 units a month, so 12 kWh a day. How many 540 W panels cover it?', v: { E: 12, H: 4.8 } },
    dg: 'solar', ref: 'IEC 62548',
  },
  {
    id: 'lighting', name: 'Number of lights', cat: 'main', kw: 'lumen method lux luminaire illumination led',
    blurb: 'Fittings needed to light a room evenly.',
    fields: [n('a', 'Room length', 6, U.m, { min: 0.1 }), n('b', 'Room width', 4, U.m, { min: 0.1 }), n('E', 'Light level', 300, 'lx', { min: 1, help: 'Living room 150, kitchen 300, office 500, workshop 500, corridor 100.' }), n('F', 'Light per fitting', 2000, 'lm', { min: 1 }), n('W', 'Power per fitting', 20, 'W'), n('cu', 'Utilisation', 60, '%', { min: 5, max: 100, help: 'Share of light that reaches the table. 60% for a normal white room.' }), n('mf', 'Maintenance', 80, '%', { min: 10, max: 100 })],
    run: (v) => {
      const A = v.a * v.b; const N = Math.ceil((v.E * A) / (v.F * (v.cu / 100) * (v.mf / 100)) - 1e-9); const rows = Math.max(1, Math.round(Math.sqrt((N * v.b) / v.a))); const per = Math.ceil(N / rows);
      return { out: [big('Fittings', N), o('Suggested layout', `${rows} × ${per}`), o('Real light level', (N * v.F * v.cu * v.mf) / 1e4 / A, 'lx', { sig: 3 }), o('Total power', N * v.W, 'W'), o('Power density', (N * v.W) / A, 'W/m²', { sig: 3 })], steps: [`N = {E · A|Φ · CU · MF} = {${v.E} · ${q(A)}|${v.F} · ${v.cu / 100} · ${v.mf / 100}} → ${N}`], d: { rows, per } };
    },
    fx: ['N = {E · A|Φ · CU · MF}'],
    why: 'Lux is lumens per square metre. Some light is lost on walls and ceiling (CU), and fittings get dusty and fade with age (MF), so you install more than the bare minimum.',
    use: { t: 'Tailoring workshop', x: 'Fine work needs 750 lux in a 6 × 4 m room. How many 2000 lm LED tubes go on the ceiling?', v: { a: 6, b: 4, E: 750 } },
    dg: 'lighting', ref: 'EN 12464-1 light levels',
  },
  {
    id: 'water-heater', name: 'Water heating time', cat: 'main', kw: 'geyser boiler heating time litres',
    blurb: 'Time and energy to heat water.',
    fields: [n('V', 'Water', 25, 'L', { min: 0.01 }), n('T1', 'Cold water', 20, '°C', { min: 0, max: 100 }), n('T2', 'Hot water', 60, '°C', { min: 0, max: 100 }), n('P', 'Heater power', 2, U.kW, { min: 0.001 }), n('eff', 'Efficiency', 90, '%', { min: 10, max: 100 })],
    run: (v) => {
      if (v.T2 <= v.T1) return fail('Hot water must be warmer than cold water.');
      const E = (v.V * 4186 * (v.T2 - v.T1)) / (v.eff / 100); const t = E / v.P;
      return { out: [big('Time', t / 60, 'min', { sig: 3 }), o('Energy', E / 3.6e6, 'kWh', { sig: 3 }), o('Current', v.P / 230, 'A')], steps: [`E = {m · c · ΔT|η} = {${v.V} · 4186 · ${v.T2 - v.T1}|${v.eff / 100}} = ${q(E, 'J')}`, `t = {E|P} = ${q(t / 60, 'min', 3)}`], d: {} };
    },
    fx: ['E = {m · c · ΔT|η}', 't = {E|P}'],
    why: 'It takes 4186 J to warm one litre of water by 1 °C. Divide the total by the heater power to get the seconds.',
    use: { t: 'Is 2 kW enough for the family?', x: 'A 25 L geyser from 15 °C to 60 °C in winter. If it takes too long between baths, look at 3 kW.', v: { V: 25, T1: 15, T2: 60 } },
    dg: 'load',
  },
  {
    id: 'ac-size', name: 'Air conditioner size', cat: 'main', kw: 'btu ton cooling load hvac',
    blurb: 'Cooling capacity for a room, in tons and BTU/h.',
    fields: [n('a', 'Room length', 4.5, U.m, { min: 0.5 }), n('b', 'Room width', 3.6, U.m, { min: 0.5 }), n('h', 'Ceiling height', 3, U.m, { min: 1.5, max: 10 }), n('p', 'People', 2, undefined, { int: true }), s('sun', 'Sun and roof', '1', [['0.9', 'Shaded'], ['1', 'Normal'], ['1.15', 'Direct sun on walls'], ['1.3', 'Top floor under a hot roof']]), n('W', 'Appliances in the room', 200, U.W), n('eer', 'Efficiency (EER, W/W)', 3.5, undefined, { min: 1, max: 8 })],
    run: (v, c) => {
      const Q = (v.a * v.b * 200 * (v.h / 3) * Number(v.sun) + Math.max(0, v.p - 2) * 120 + v.W); const ton = Q / 3517; const std = [0.75, 1, 1.5, 2, 2.5, 3, 4, 5].find((x) => x >= ton * 0.97);
      return { out: [big('Air conditioner', std ? `${std} ton` : `${q(ton, '', 3)} ton (several units)`), o('Cooling needed', Q, 'W'), o('In BTU/h', Q * 3.412, 'BTU/h'), o('Electric power', Q / v.eer, 'W'), o('Current', Q / v.eer / (c.v1 * 0.95), 'A')], steps: [`Q = area · 200 W/m^2 · factors + people + appliances = ${q(Q, 'W')}`, `tons = {Q|3517} = ${q(ton, '', 3)}`], notes: [note('info', 'A rule of thumb for ordinary rooms. Large glass, kitchens and server rooms need a proper heat load study.')], d: {} };
    },
    fx: ['Q ≈ 200 · A · k_{sun} · {h|3} + 120 · (n − 2) + P_{app}', '1 ton = 3517 W = 12 000 BTU/h'],
    why: 'Heat comes in through walls and roof and from people and machines. The unit must remove it as fast as it arrives. Too large is also bad: it cools fast, stops, and leaves the air damp.',
    use: { t: 'Top-floor bedroom', x: 'A 4.5 × 3.6 m bedroom right under the roof slab. 1 ton or 1.5 ton?', v: { sun: '1.3' } },
    dg: 'load',
  },
  {
    id: 'pump-power', name: 'Pump power', cat: 'main', kw: 'water pump head flow hp submersible borewell',
    blurb: 'Motor size to lift water to a height.',
    fields: [n('Q', 'Flow', 60, [['L/min', 1 / 60000], ['m³/h', 1 / 3600], ['L/s', 0.001]], { min: 0.0001 }), n('H', 'Total height (head)', 30, U.m, { min: 0.1, help: 'From water level to tank, plus about 10% for pipe friction.' }), n('ep', 'Pump efficiency', 50, '%', { min: 5, max: 95 }), n('em', 'Motor efficiency', 75, '%', { min: 5, max: 98 }), n('V', 'Tank to fill', 1000, 'L')],
    run: (v) => {
      const Ph = 1000 * 9.81 * v.Q * v.H; const Ps = Ph / (v.ep / 100); const hp = Ps / 745.7; const std = [0.5, 0.75, 1, 1.5, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40, 50].find((x) => x >= hp * 1.1);
      return { out: [big('Motor', std ? `${std} hp` : 'Above 50 hp'), o('Shaft power', Ps, 'W'), o('Electric input', Ps / (v.em / 100), 'W'), o('Time to fill the tank', v.V / 1000 / v.Q / 60, 'min', { sig: 3 })], steps: [`P = {ρ · g · Q · H|η} = {1000 · 9.81 · ${q(v.Q)} · ${q(v.H)}|${v.ep / 100}} = ${q(Ps, 'W')}`], d: {} };
    },
    fx: ['P = {ρ · g · Q · H|η}'],
    why: 'Lifting water is plain work: weight times height per second. Small pumps waste half of it, so the motor must be about twice the bare figure, plus 10% margin.',
    use: { t: 'Four-storey building', x: 'Lift 60 litres a minute from the sump to a roof tank 18 m up. Find the motor and how long 1000 L takes.', v: { H: 20 } },
    dg: 'pump',
  },
  {
    id: 'ev-charge', name: 'EV charging time', cat: 'main', kw: 'electric vehicle charger car scooter wallbox',
    blurb: 'Hours to charge an electric car or scooter.',
    fields: [n('C', 'Battery', 40, 'kWh', { min: 0.1 }), n('a', 'Charge from', 20, '%', { max: 100 }), n('b', 'Charge to', 80, '%', { max: 100 }), s('ph', 'Charger supply', '1', PH), n('I', 'Charging current', 16, 'A', { min: 0.1 }), fU(), n('Pm', 'Car charger limit', 7.4, U.kW, { min: 0.1 }), n('eff', 'Efficiency', 90, '%', { min: 50, max: 100 })],
    run: (v) => {
      if (v.b <= v.a) return fail('The end level must be higher than the start level.');
      const P = Math.min(phK(v.ph) * v.U * v.I, v.Pm); const E = (v.C * (v.b - v.a)) / 100; const Eg = E / (v.eff / 100); const t = (Eg * 1000) / P;
      return { out: [big('Charging time', t, 'h', { sig: 3 }), o('Charging power', P, 'W'), o('Energy into the battery', E, 'kWh'), o('Energy from the meter', Eg, 'kWh')], steps: [`P = min(${v.ph === '3' ? '√{3} · ' : ''}U · I, limit) = ${q(P, 'W')}`, `t = {E|P · η} = ${q(t, 'h', 3)}`], notes: [note('warn', 'Charging is a continuous load. Give it its own circuit, a 30 mA RCD with DC fault protection, and do not run it from an ordinary socket for hours at full current.')], d: {} };
    },
    fx: ['t = {C · (b − a)|P · η}'],
    why: 'The slowest link sets the pace: the supply, the wall box or the charger inside the car. A 22 kW wall box does not help a car limited to 7.4 kW.',
    use: { t: 'Overnight charge at home', x: 'A 40 kWh car from 20% to 80% on a 16 A home charger. Will it be ready by morning?', v: { C: 40, I: 16 } },
    dg: 'ev', ref: 'IEC 61851, IEC 60364-7-722',
  },
];
