import { CONVERTERS, CONVERT_CALCS, type Conv } from './convert';
import { ELECTRONICS } from './electronics';
import { EQUIPMENT } from './equipment';
import { tidy, type Guide } from './guide';
import { BREAKERS } from './industrial';
import { MAIN } from './main';
import { MOTOR } from './motor';
import { PINOUTS, type Pinout } from './pinouts';
import { PROTECT } from './protect';
import { TABLES, type Table } from './tables';
import type { Calc, Cat } from './types';

export const CALCS: Calc[] = [...MAIN, ...PROTECT, ...MOTOR, ...ELECTRONICS];
export type Tool = { kind: 'calc'; t: Calc } | { kind: 'conv'; t: Conv } | { kind: 'table'; t: Table } | { kind: 'pinout'; t: Pinout } | { kind: 'guide'; t: Guide };
export const GUIDES: Guide[] = tidy([...BREAKERS, ...EQUIPMENT]);
export const TOOLS: Tool[] = [
  ...CALCS.map((t): Tool => ({ kind: 'calc', t })),
  ...CONVERT_CALCS.map((t): Tool => ({ kind: 'calc', t })),
  ...CONVERTERS.map((t): Tool => ({ kind: 'conv', t })),
  ...TABLES.map((t): Tool => ({ kind: 'table', t })),
  ...PINOUTS.map((t): Tool => ({ kind: 'pinout', t })),
  ...GUIDES.map((t): Tool => ({ kind: 'guide', t })),
];
const BY_ID = new Map(TOOLS.map((x) => [x.t.id, x]));
export const toolById = (id: string) => BY_ID.get(id);

export const CATS: Record<Cat, { name: string; accent: string; page: string; blurb: string }> = {
  main: { name: 'Cables and power', accent: 'volt', page: 'calc', blurb: 'Cable size, voltage drop, current, power' },
  protect: { name: 'Protection', accent: 'rose', page: 'calc', blurb: 'Short circuit, earthing, RCD, K²S²' },
  motor: { name: 'Motors', accent: 'cyan', page: 'calc', blurb: 'Current, starting, slip, capacitor' },
  electronics: { name: 'Electronics', accent: 'violet', page: 'calc', blurb: 'Resistors, LEDs, dividers, timers' },
  convert: { name: 'Converters', accent: 'emerald', page: 'convert', blurb: 'AWG, mm², kW, hp, bar and more' },
  table: { name: 'Tables', accent: 'sky', page: 'tables', blurb: 'Ratings, codes, colours, symbols' },
  pinout: { name: 'Pinouts', accent: 'orange', page: 'pinouts', blurb: 'RJ-45, USB, HDMI, OBD-II, relays' },
  industrial: { name: 'Industrial', accent: 'lime', page: 'industrial', blurb: 'Breakers, motors, transformers, 220 V to 33 kV' },
};

const norm = (x: string) => x.toLowerCase().replace(/²/g, '2').replace(/₆/g, '6').replace(/φ/g, 'phi').replace(/[^a-z0-9µω%+.\s]/g, ' ').replace(/\s+/g, ' ');
const INDEX = TOOLS.map((x) => {
  const t = x.t as { name: string; kw?: string; blurb: string; group?: string };
  const deep = x.kind === 'table' ? x.t.sections.map((s) => `${s.t ?? ''} ${s.rows.map((r) => r.slice(0, 2).join(' ')).join(' ')}`).join(' ') : x.kind === 'conv' ? x.t.units.map((u) => `${u[0]} ${u[1]}`).join(' ') : x.kind === 'guide' ? [...x.t.choose, ...x.t.install, ...x.t.tests, ...x.t.faults, ...x.t.safety, ...x.t.protect].map((r) => r.slice(0, 2).join(' ')).join(' ') : '';
  return { x, name: norm(t.name), kw: norm(`${t.kw ?? ''} ${t.name.replace(/[-/]/g, '')}`), blurb: norm(`${t.blurb} ${t.group ?? ''} ${CATS[x.t.cat].name}`), deep: norm(deep) };
});
/** Every word must match somewhere; matches in the name count most. */
export const search = (query: string, pool?: (t: Tool) => boolean): Tool[] => {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return INDEX.flatMap((e) => {
    if (pool && !pool(e.x)) return [];
    let score = 0;
    for (const w of words) {
      const names = e.name.split(/\s+/);
      const hit = names.includes(w) ? 12 : names.some((n) => n.startsWith(w)) ? 9 : e.name.includes(w) ? 6 : e.kw.split(/\s+/).some((k) => k.startsWith(w)) ? 5 : e.kw.includes(w) || e.blurb.includes(w) ? 3 : ` ${e.deep}`.includes(` ${w}`) ? 1 : 0;
      if (!hit) return [];
      score += hit;
    }
    return [{ x: e.x, score: score - e.name.length / 100 }];
  }).sort((a, b) => b.score - a.score).map((e) => e.x);
};
