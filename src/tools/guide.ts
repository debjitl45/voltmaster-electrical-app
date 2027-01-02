import type { Section } from './tables';

export const VOLTS = ['220 V', '440 V', '3.3 kV', '33 kV'] as const;
export type Volt = (typeof VOLTS)[number];
/** yes: normal choice. some: possible, but not the usual choice. no: never. */
export type Fit = 'yes' | 'some' | 'no';
/** x and y are percentages of the picture. */
export type Part = [x: number, y: number, name: string, text: string];
export interface Pic { src: string; w: number; h: number; t: string; parts: Part[] }
export type Pair = [title: string, text: string];
/** The last item explains the letters and numbers in the drawing. */
export type Drawing = [id: string, title: string, text: string, legend?: Pair[]];

export interface Guide {
  id: string; name: string; short: string; cat: 'industrial'; group: string; blurb: string; kw: string;
  hv?: boolean;
  /** Takes the place of the usual warning at the top. */
  warn?: Pair;
  intro: string;
  facts: [label: string, value: string][];
  fit: Record<Volt, [Fit, string]>;
  pics: Pic[];
  how: string[];
  /** Diagrams that explain how it works, then the circuits. */
  inside: Drawing[];
  circuits: Drawing[];
  choose: Pair[];
  tables?: Section[];
  tools: string;
  install: Pair[];
  testDg: string;
  tests: [test: string, how: string, good: string][];
  care: [when: string, what: string][];
  faults: [sign: string, cause: string, fix: string][];
  safety: Pair[];
  safetyDg: Drawing[];
  protect: [danger: string, device: string, action: string][];
  protectDg: Drawing[];
  use: { t: string; x: string };
  see: string[];
  ref: string;
}

/** Keeps a number and its unit on one line. */
export const tidy = <T,>(x: T): T => (typeof x === 'string' ? x.replace(/(\d) (?=(?:[kM]?VA?|[km]?A|kW|kvar|Ah|[kM]?Ω|MΩ|Hz|mm²?|cm|m|ms|s|rpm|bar|kg|°C|%)(?![\w²]))/g, '$1\u00a0') : Array.isArray(x) ? x.map(tidy) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, k === 'src' || k === 'id' || k === 'kw' ? v : tidy(v)])) : x) as T;

export const pic = (src: string, w: number, h: number, t: string, parts: Part[]): Pic => ({ src, w, h, t, parts });
export const DEAD: Pair = ['Make it dead', 'Switch off the supply upstream, lock it and hang a tag. Prove dead with a tester that you check on a live point before and after.'];
export const PERMIT: Pair = ['Get the permit', 'An authorised person isolates, locks, proves dead and earths the circuit, then gives you a written permit. Do not touch anything before that.'];
export const FIVE_LV: Pair = ['Make it dead first', 'Switch off, lock, test for 0 V, and cover live parts nearby. If the circuit can store energy or feed it back, earth and short-circuit it too.'];
export const FIVE_HV: Pair = ['Five rules, always in this order', 'Open the breaker and the isolators, lock them, prove dead with an HV detector, earth and short-circuit, and put barriers to live parts. Work only with a written permit.'];
export const SHOCK: Pair = ['If somebody gets a shock', 'Switch off first. Do not touch the person before that. Call the emergency number. If the person does not breathe normally, start chest compressions.'];
export const SHOCK_HV: Pair = ['If somebody gets a shock', 'Stay back until the operator confirms that the line is off and earthed. Call the emergency number. Then start chest compressions if the person does not breathe normally.'];
