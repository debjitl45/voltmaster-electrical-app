import {
  ALPHA, IN_IEC, KG, R20, SIZES, TMAX, X50, iecIz, iecSizes, kGroup, kTemp,
  type GroupWay, type Ins, type Metal, type Method,
} from '../data/iec';
import { AWG, AWG_MM2, IN_NEC, R75, SMALL_LIMIT, T310, X60, kBundle, kTempNec, tIdx, type NecTemp } from '../data/nec';

export const SQ3 = Math.sqrt(3);
export type Ph = 'dc' | '1' | '3';

/** Circuit factor for current and losses: √3 for three-phase, 1 otherwise. */
export const phK = (ph: Ph) => (ph === '3' ? SQ3 : 1);
/** Circuit factor for voltage drop: the current flows out and back, except in a balanced three-phase line. */
export const dropK = (ph: Ph) => (ph === '3' ? SQ3 : 2);

export const loadCurrent = (P: number, U: number, cos: number, ph: Ph, eff = 1) => P / (phK(ph) * U * (ph === 'dc' ? 1 : cos) * eff);

const KFT = 3.28084; // Ω/1000 ft -> Ω/km

/** Resistance and reactance in Ω/km, at conductor temperature T (°C) and frequency f (Hz). */
export const rxIec = (size: number, metal: Metal, T: number, f = 50) => ({
  r: R20[metal][size] * (1 + ALPHA[metal] * (T - 20)),
  x: ((X50[size] ?? 0.08) * f) / 50,
});
export const rxNec = (size: string, metal: Metal, T: number, f = 60) => ({
  r: (R75[metal][size] * KFT * (1 + ALPHA[metal] * (T - 20))) / (1 + ALPHA[metal] * 55),
  x: (X60[size] * KFT * f) / 60,
});

/** Voltage drop in volts over L metres. */
export const voltDrop = (I: number, L: number, rx: { r: number; x: number }, cos: number, ph: Ph) => {
  const sin = ph === 'dc' ? 0 : Math.sqrt(Math.max(0, 1 - cos * cos));
  const c = ph === 'dc' ? 1 : cos;
  return (dropK(ph) * I * L * (rx.r * c + (ph === 'dc' ? 0 : rx.x) * sin)) / 1000;
};

export const nextUp = (list: number[], x: number) => list.find((v) => v >= x - 1e-9);

/** Iz must exceed In by this much. Fuses trip later than breakers (I2 up to 1.6 In), so the cable needs a margin. */
export const fuseMargin = (dev: 'mcb' | 'gg', In: number) => (dev === 'mcb' ? 1 : In < 16 ? 1.9 / 1.45 : 1.6 / 1.45);

export interface IecIn {
  Ib: number; method: Method; metal: Metal; ins: Ins; ph: Ph; amb: number; groups: number; way: GroupWay; dev: 'mcb' | 'gg';
  U: number; L: number; cos: number; vdMax: number; f: number;
}
export interface SizeOut {
  size: string; mm2: number; Iz0: number; kt: number; kg: number; Iz: number; In: number; dV: number; dVp: number; by: 'load' | 'drop'; bySize: string;
}
export const wayFor = (m: Method): GroupWay => (m === 'D1' ? 'duct' : m === 'C' ? 'layer' : m === 'E' || m === 'F' ? 'tray' : 'bunched');

export const sizeIec = (a: IecIn): SizeOut | null => {
  const loaded = a.ph === '3' ? 3 : 2;
  const kt = kTemp(a.amb, a.ins, a.method === 'D1');
  const kg = kGroup(a.groups, a.way);
  const In = nextUp(IN_IEC, a.Ib);
  if (!In || !kt) return null;
  let first = '';
  for (const s of iecSizes(a.method, a.metal, a.ins, loaded)) {
    const Iz0 = iecIz(a.method, a.metal, a.ins, loaded, s)!;
    const Iz = Iz0 * kt * kg;
    if (Iz < In * fuseMargin(a.dev, In) - 1e-9) continue;
    first ||= String(s);
    const dV = voltDrop(a.Ib, a.L, rxIec(s, a.metal, TMAX[a.ins], a.f), a.cos, a.ph);
    const dVp = (dV / a.U) * 100;
    if (dVp <= a.vdMax + 1e-9) return { size: String(s), mm2: s, Iz0, kt, kg, Iz, In, dV, dVp, by: first === String(s) ? 'load' : 'drop', bySize: first };
  }
  return null;
};

export interface NecIn {
  I: number; cont: boolean; metal: Metal; insT: NecTemp; termT: NecTemp; amb: number; ccc: number; std: 'NEC' | 'CEC';
  U: number; L: number; cos: number; vdMax: number; ph: Ph; f: number;
}
/** Derated ampacity of one conductor size, limited by the terminal temperature. */
export const necIz = (size: string, a: Pick<NecIn, 'metal' | 'insT' | 'termT' | 'amb' | 'ccc' | 'std'>) => {
  const row = T310[a.metal][size];
  if (!row) return null;
  const kt0 = kTempNec(a.amb, a.insT);
  const kt = a.std === 'CEC' ? Math.min(1, kt0) : kt0; // CEC gives no uprating below 30 °C
  const kg = kBundle(a.ccc, a.std);
  const base = row[tIdx(a.insT)];
  const term = row[Math.min(tIdx(a.termT), tIdx(a.insT))];
  return { base, term, kt, kg, derated: base * kt * kg, Iz: Math.min(base * kt * kg, term) };
};

export const sizeNec = (a: NecIn): SizeOut | null => {
  const Ides = a.I * (a.cont ? 1.25 : 1);
  const In = nextUp(IN_NEC, Ides);
  if (!In) return null;
  let first = '';
  for (const s of AWG) {
    const z = necIz(s, a);
    if (!z || !z.kt) continue;
    if (z.term < Ides || z.derated < a.I) continue;
    // 240.4(B): the next standard rating above the ampacity is allowed up to 800 A.
    const allowed = In <= 800 ? nextUp(IN_NEC, z.Iz) ?? 0 : z.Iz;
    if (allowed < In) continue;
    if ((SMALL_LIMIT[a.metal][s] ?? Infinity) < In) continue;
    first ||= s;
    const dV = voltDrop(a.I, a.L, rxNec(s, a.metal, 75, a.f), a.cos, a.ph);
    const dVp = (dV / a.U) * 100;
    if (dVp <= a.vdMax + 1e-9) return { size: s, mm2: AWG_MM2[s], Iz0: z.base, kt: z.kt, kg: z.kg, Iz: z.Iz, In, dV, dVp, by: first === s ? 'load' : 'drop', bySize: first };
  }
  return null;
};

/** Protective earth conductor, IEC 60364-5-54 table 54.2. */
export const peSize = (s: number) => (s <= 16 ? s : s <= 35 ? 16 : SIZES.find((x) => x >= s / 2) ?? s / 2);

/** Transformer impedance seen from the low-voltage side, Ω. */
export const trafoZ = (S: number, U: number, ukPct: number, Pk = 0) => {
  const z = (ukPct / 100) * ((U * U) / S);
  const r = Pk ? (Pk * U * U) / (S * S) : 0;
  return { z, r, x: Math.sqrt(Math.max(0, z * z - r * r)) };
};

/** Magnetic trip band of IEC 60898 miniature breakers, × In. */
export const CURVES: Record<string, [number, number]> = { B: [3, 5], C: [5, 10], D: [10, 20] };

/**
 * IEC 60898 trip-time band in seconds at a multiple of In. Infinity = may never trip.
 * The slow edge passes through (1.45 In, 1 h) and (2.55 In, 60 s), the fast edge
 * through (1.13 In, 1 h) and (2.55 In, 1 s): the standard's own test points.
 */
export const tripTime = (m: number, curve: string): { min: number; max: number } => {
  const [lo, hi] = CURVES[curve];
  const band = (k: number, a2: number) => (m * m <= a2 ? Infinity : k / (m * m - a2));
  const max = m >= hi ? 0.1 : m < 1.4499 ? Infinity : band(268.5, 2.02793);
  const min = m >= lo ? 0.01 : m <= 1.13 ? Infinity : band(5.227, 1.27545);
  return { min, max };
};

export const maxGroups = KG[KG.length - 1][0];
