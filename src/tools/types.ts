import { q } from '../utils/format';

export type Std = 'IEC' | 'CEI' | 'NEC' | 'CEC';
/** Supply and standard chosen in the settings: phase voltage, line voltage, frequency. */
export interface Ctx { std: Std; v1: number; v3: number; f: number }
export const isNA = (c: Ctx) => c.std === 'NEC' || c.std === 'CEC';

// Field values are numbers for numeric fields and strings for choices.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Vals = Record<string, any>;
export type Dyn<T> = T | ((v: Vals, c: Ctx) => T);
/** Unit choices, first is the default: [label, factor to the base unit]. */
export type Units = [string, number][];
export type Opt = [value: string, label: string];

interface Common { k: string; l: string; help?: string; show?: (v: Vals, c: Ctx) => boolean }
export interface NumField extends Common { t: 'num'; def: Dyn<number>; u?: string; units?: Units; min?: number; max?: number; int?: boolean }
export interface SelField extends Common { t: 'sel'; def: Dyn<string>; opts: Dyn<Opt[]> }
export interface TextField extends Common { t: 'txt'; def: string }
export type Field = NumField | SelField | TextField;

export interface Out { l: string; v: number | string; u?: string; big?: boolean; tone?: 'ok' | 'warn' | 'bad'; sig?: number }
export interface Note { tone: 'ok' | 'warn' | 'bad' | 'info'; x: string }
export interface Result { out: Out[]; steps?: string[]; notes?: Note[]; error?: string; d?: Vals }

export type Cat = 'main' | 'protect' | 'motor' | 'electronics' | 'convert' | 'table' | 'pinout' | 'industrial';

export interface Calc {
  id: string;
  name: string;
  cat: 'main' | 'protect' | 'motor' | 'electronics' | 'convert';
  /** One line under the title. */
  blurb: string;
  kw?: string;
  fields: Field[];
  run: (v: Vals, c: Ctx) => Result;
  /** Formulas in the mini notation: {a|b} fraction, _x subscript, ^x superscript, √{x} root. */
  fx: string[];
  /** Short explanation of the formula. */
  why: string;
  /** Real-life use, with the values the "Try it" button loads. */
  use: { t: string; x: string; v: Vals };
  tip?: string;
  dg?: string;
  ref?: Partial<Record<Std, string>> | string;
}

export const n = (k: string, l: string, def: Dyn<number>, u?: string | Units, x: Partial<NumField> = {}): NumField => ({
  t: 'num', k, l, def, ...(typeof u === 'string' ? { u } : u ? { units: u } : {}), min: 0, ...x,
});
export const s = (k: string, l: string, def: Dyn<string>, opts: Dyn<Opt[]>, x: Partial<SelField> = {}): SelField => ({ t: 'sel', k, l, def, opts, ...x });

export const big = (l: string, v: number | string, u?: string, x: Partial<Out> = {}): Out => ({ l, v, u, big: true, ...x });
export const o = (l: string, v: number | string, u?: string, x: Partial<Out> = {}): Out => ({ l, v, u, ...x });
export const fail = (error: string): Result => ({ out: [], error });
export const note = (tone: Note['tone'], x: string): Note => ({ tone, x });
export { q };

/* Shared unit lists. The first entry is what the field shows by default. */
export const U = {
  kW: [['kW', 1e3], ['W', 1], ['hp', 745.7], ['MW', 1e6]] as Units,
  W: [['W', 1], ['kW', 1e3], ['mW', 1e-3]] as Units,
  hp: [['hp', 745.7], ['kW', 1e3], ['W', 1]] as Units,
  kVA: [['kVA', 1e3], ['VA', 1], ['MVA', 1e6]] as Units,
  kvar: [['kvar', 1e3], ['var', 1]] as Units,
  m: [['m', 1], ['ft', 0.3048], ['km', 1e3]] as Units,
  mm: [['mm', 1], ['cm', 10], ['in', 25.4]] as Units,
  V: [['V', 1], ['kV', 1e3], ['mV', 1e-3]] as Units,
  A: [['A', 1], ['mA', 1e-3], ['kA', 1e3]] as Units,
  mA: [['mA', 1e-3], ['A', 1], ['µA', 1e-6]] as Units,
  kA: [['kA', 1e3], ['A', 1]] as Units,
  ohm: [['Ω', 1], ['kΩ', 1e3], ['MΩ', 1e6], ['mΩ', 1e-3]] as Units,
  kohm: [['kΩ', 1e3], ['Ω', 1], ['MΩ', 1e6]] as Units,
  uF: [['µF', 1e-6], ['nF', 1e-9], ['pF', 1e-12], ['mF', 1e-3], ['F', 1]] as Units,
  nF: [['nF', 1e-9], ['µF', 1e-6], ['pF', 1e-12]] as Units,
  mH: [['mH', 1e-3], ['µH', 1e-6], ['H', 1], ['nH', 1e-9]] as Units,
  uH: [['µH', 1e-6], ['mH', 1e-3], ['nH', 1e-9], ['H', 1]] as Units,
  Hz: [['Hz', 1], ['kHz', 1e3], ['MHz', 1e6]] as Units,
};

export const PH3: Opt[] = [['1', 'Single-phase'], ['3', 'Three-phase'], ['dc', 'DC']];
export const PH: Opt[] = [['1', 'Single-phase'], ['3', 'Three-phase']];
export const METAL: Opt[] = [['cu', 'Copper'], ['al', 'Aluminium']];
/** Example current for a load of `P` watts, so the starting values make sense on every supply. */
export const exampleI = (P: number, k: number) => (v: Vals, c: Ctx) => Number((P / (v.ph === '3' ? Math.sqrt(3) * c.v3 : v.ph === 'dc' ? 48 : c.v1) / k).toPrecision(3));
/** Supply voltage that follows the phase choice until the user types one. */
export const fU = (l = 'Voltage') => n('U', l, (v, c) => (v.ph === '3' ? c.v3 : v.ph === 'dc' ? 48 : c.v1), U.V, { min: 0.001 });
export const fCos = (def = 0.9, l = 'Power factor (cosφ)') => n('cos', l, def, undefined, { min: 0.01, max: 1, show: (v) => v.ph !== 'dc' });

const dyn = <T,>(d: Dyn<T>, v: Vals, c: Ctx): T => (typeof d === 'function' ? (d as (v: Vals, c: Ctx) => T)(v, c) : d);

export interface Resolved { shown: Field[]; raw: Vals; v: Vals; bad: Record<string, string>; opts: Record<string, Opt[]> }

/**
 * Turns what the user typed into base-unit values.
 * Untouched fields follow their default, which may depend on earlier fields and on the settings.
 */
export const resolve = (calc: Pick<Calc, 'fields'>, user: Vals, c: Ctx): Resolved => {
  const raw: Vals = {};
  const v: Vals = {};
  const bad: Record<string, string> = {};
  const opts: Record<string, Opt[]> = {};
  const shown: Field[] = [];
  for (const f of calc.fields) {
    if (f.t === 'sel') {
      const list = dyn(f.opts, v, c);
      opts[f.k] = list;
      let x = user[f.k] ?? dyn(f.def, v, c);
      if (!list.some(([id]) => id === x)) {
        const d = dyn(f.def, v, c);
        x = list.some(([id]) => id === d) ? d : list[0]?.[0];
      }
      raw[f.k] = v[f.k] = x;
    } else if (f.t === 'txt') {
      raw[f.k] = v[f.k] = user[f.k] ?? f.def;
    } else {
      const unit = f.units?.find(([l]) => l === user[`${f.k}__u`]) ?? f.units?.[0];
      const typed = user[f.k];
      const x = typed === undefined ? dyn(f.def, v, c) / (f.units ? unit![1] / f.units[0][1] : 1) : typed === '' ? NaN : Number(typed);
      raw[f.k] = typed ?? x;
      if (unit) raw[`${f.k}__u`] = unit[0];
      v[f.k] = x * (unit ? unit[1] : 1);
    }
    if (f.show && !f.show(v, c)) continue;
    shown.push(f);
    if (f.t === 'num') {
      const x = Number(raw[f.k]);
      if (raw[f.k] === '' || !Number.isFinite(x)) bad[f.k] = 'Enter a number';
      else if (f.min !== undefined && x < f.min) bad[f.k] = f.min === 0 ? 'Cannot be negative' : `Must be at least ${f.min}`;
      else if (f.max !== undefined && x > f.max) bad[f.k] = `Must be ${f.max} or less`;
      else if (f.int && !Number.isInteger(x)) bad[f.k] = 'Use a whole number';
    }
  }
  return { shown, raw, v, bad, opts };
};

export const compute = (calc: Calc, user: Vals, c: Ctx): Resolved & { r: Result } => {
  const res = resolve(calc, user, c);
  if (Object.keys(res.bad).length) return { ...res, r: fail('Check the highlighted fields.') };
  let r: Result;
  try {
    r = calc.run(res.v, c);
  } catch {
    r = fail('These values do not give a result. Check the inputs.');
  }
  if (!r.error && r.out.some((x) => typeof x.v === 'number' && !Number.isFinite(x.v))) r = fail('These values do not give a result. Check for a zero or an impossible combination.');
  return { ...res, r };
};
