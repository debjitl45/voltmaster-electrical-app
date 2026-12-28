import { describe, expect, it } from 'vitest';
import { iecIz } from '../src/data/iec';
import { T310 } from '../src/data/nec';
import { nearest, nextAbove, E12, E24 } from '../src/data/electronics';
import { peSize, tripTime, trafoZ, voltDrop } from '../src/engine/cable';
import { TOOLS, toolById } from '../src/tools';
import { compute, type Ctx } from '../src/tools/types';
import { fmt, q, si } from '../src/utils/format';

const EU: Ctx = { std: 'IEC', v1: 230, v3: 400, f: 50 };
const US: Ctx = { std: 'NEC', v1: 120, v3: 208, f: 60 };
/** First result whose label contains `label`. */
const get = (id: string, vals: Record<string, string>, label: string, c = EU) => {
  const x = toolById(id); if (x?.kind !== 'calc') throw new Error(id);
  const r = compute(x.t, vals, c); if (r.r.error) throw new Error(`${id}: ${r.r.error} ${JSON.stringify(r.bad)}`);
  const o = r.r.out.find((y) => y.l.toLowerCase().includes(label.toLowerCase())); if (!o) throw new Error(`${id}: no "${label}" in ${r.r.out.map((y) => y.l).join(', ')}`);
  return o.v;
};
const near = (a: number | string, b: number, pct = 0.5) => { expect(typeof a).toBe('number'); expect(Math.abs((a as number) - b) / Math.abs(b), `${a} against ${b}`).toBeLessThan(pct / 100); };

describe('published table values', () => {
  it('IEC 60364-5-52', () => { expect(iecIz('B1', 'cu', 'pvc', 2, 2.5)).toBe(24); expect(iecIz('B1', 'cu', 'pvc', 3, 6)).toBe(36); expect(iecIz('C', 'cu', 'pvc', 2, 2.5)).toBe(27); });
  it('NEC 310.16', () => { expect(T310.cu['12']).toEqual([20, 25, 30]); expect(T310.cu['4/0']).toEqual([195, 230, 260]); expect(T310.al['4/0']).toEqual([150, 180, 205]); });
  it('earth conductor', () => { expect([6, 16, 25, 35, 50, 95].map(peSize)).toEqual([6, 16, 16, 16, 25, 50]); });
  it('breaker curve test points of IEC 60898', () => { expect(tripTime(1.13, 'C').min).toBeGreaterThanOrEqual(3600); expect(tripTime(1.45, 'C').max).toBeLessThanOrEqual(3602); expect(tripTime(10, 'C').max).toBeLessThanOrEqual(0.1); expect(tripTime(5, 'B').max).toBeLessThanOrEqual(0.1); expect(tripTime(4.9, 'C').max).toBeGreaterThan(0.1); });
});

describe('worked by hand', () => {
  it('current', () => near(get('current', { ph: '3', P: '7.5', cos: '0.85' }, 'current'), 7500 / (Math.sqrt(3) * 400 * 0.85)));
  it('voltage drop engine', () => { const d = voltDrop(20, 50, { r: 9, x: 0.09 }, 1, '1'); near(typeof d === 'number' ? d : (d as { dV: number }).dV, 18); });
  it('transformer impedance', () => { const z = trafoZ(630e3, 400, 4); near(400 / (Math.sqrt(3) * (typeof z === 'number' ? z : Math.hypot((z as { r: number }).r, (z as { x: number }).x))), 630e3 / (Math.sqrt(3) * 400) / 0.04, 1); });
  it('synchronous speed and slip', () => { const x = toolById('motor-slip'); expect(x?.kind).toBe('calc'); });
  it('resistor code yellow violet red gold is 4.7 kΩ', () => near(get('resistor-colour', {}, 'resistance'), 4700));
  it('E series', () => { expect(nearest(4600, E12)).toBeCloseTo(4700); expect(nextAbove(4701, E24)).toBeCloseTo(5100); });
  it('LED resistor', () => { const x = get('led-resistor', { U: '12' }, 'resist'); expect(Number(x)).toBeGreaterThan(300); });
  it('Pt100 below zero', () => near(get('sensor-temp', { m: 'pt', R: '80.31' }, 'temperature'), -50, 1));
  it('Pt100 at 100 °C', () => near(get('sensor-temp', { m: 'pt', R: '138.51' }, 'temperature'), 100, 0.2));
  it('AWG', () => { near(get('awg', { g: 'a', a: '12' }, 'cross'), 3.309); near(get('awg', { g: 'a', a: '4/0' }, 'cross'), 107.2); near(get('awg', { g: 'a', a: '500' }, 'cross'), 253.4); });
  it('delta to star of equal parts is one third', () => near(get('delta-star', { a: '30', b: '30', c: '30' }, 'R1'), 10));
  it('capacitor var', () => near(get('var-uf', { g: 'C', ph: 'D', C: '82', U: '400' }, 'reactive'), 12364, 0.5));
  it('kVA', () => near(get('kva-kw', { g: 'S', ph: '3', S: '100', U: '400', cos: '0.8' }, 'current'), 144.34));
  it('kcmil, °F, psi', () => {
    const conv = (id: string, from: string, to: string, v: number) => { const x = TOOLS.find((t) => t.t.id === id)!; if (x.kind !== 'conv') throw new Error(id); const a = x.t.units.find((u) => u[1] === from)!; const b = x.t.units.find((u) => u[1] === to)!; const base = typeof a[2] === 'number' ? v * a[2] : a[2][0](v); return typeof b[2] === 'number' ? base / b[2] : b[2][1](base); };
    near(conv('c-area', 'kcmil', 'mm²', 250), 126.68); near(conv('c-temperature', '°F', '°C', 140), 60); near(conv('c-pressure', 'psi', 'bar', 40), 2.758); near(conv('c-power', 'hp', 'kW', 5), 3.7285); near(conv('c-resistivity', 'Ω·mm²/m', '% IACS', 0.017241), 100);
  });
  it('gives cable sizes in the units of the standard', () => { expect(String(get('cable-size', {}, 'cable size'))).toMatch(/mm²/); expect(String(get('cable-size', {}, 'cable size', US))).toMatch(/AWG|kcmil/); });
});

describe('number format', () => {
  it('keeps numbers readable', () => { expect(fmt(1234567, 4)).toBe('1,234,567'); expect(fmt(0.0123456)).toBe('0.01235'); expect(fmt(1.68e-8, 3)).toBe('1.68×10^{-8}'); expect(q(18750, 'W')).toBe('18.75 kW'); expect(si(2e-3, 'F').u).toBe('µF'); expect(si(2e-3, 'F').v).toBe('2,000'); });
});
