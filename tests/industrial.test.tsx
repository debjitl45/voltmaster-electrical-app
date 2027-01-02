import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DIAGRAMS } from '../src/diagrams';
import { GUIDES, TOOLS, search, toolById } from '../src/tools';
import { EQUIPMENT } from '../src/tools/equipment';
import { VOLTS } from '../src/tools/guide';
import { BREAKERS } from '../src/tools/industrial';
import { GuideView, Industrial } from '../src/views/IndustrialView';

const BAD = /NaN|undefined|\[object/;
const PAGES = ['about', 'circuits', 'install', 'test', 'care', 'safety', 'protect'] as const;

describe('industrial', () => {
  it('has exactly the six breaker types that were asked for', () => {
    expect(BREAKERS.map((g) => g.id)).toEqual(['mcb', 'mccb', 'mpcb', 'elcb', 'vcb', 'sf6-cb']);
    expect(TOOLS.filter((x) => x.t.cat === 'industrial')).toHaveLength(GUIDES.length);
    expect(EQUIPMENT).toHaveLength(12);
  });
  it.each(GUIDES.map((g) => [g.id, g] as const))('%s is complete', (_, g) => {
    for (const v of VOLTS) expect(g.fit[v][1].length, v).toBeGreaterThan(10);
    for (const id of [...g.inside, ...g.circuits, ...g.safetyDg, ...g.protectDg].map((x) => x[0]).concat(g.testDg)) expect(DIAGRAMS[id], id).toBeTypeOf('function');
    expect(g.circuits.length).toBeGreaterThan(0); expect(g.install.length).toBeGreaterThan(7); expect(g.tests.length).toBeGreaterThan(4); expect(g.care.length).toBeGreaterThan(3); expect(g.faults.length).toBeGreaterThan(3);
    expect(g.safety.length).toBeGreaterThan(5); expect(g.safety.at(-1)![0]).toBe('If somebody gets a shock'); expect(g.protect.length).toBeGreaterThan(5); expect(g.safetyDg.length).toBeGreaterThan(0); expect(g.protectDg.length).toBeGreaterThan(0);
    for (const xs of [g.safety, g.protect, g.install, g.tests, g.faults, g.choose, ...g.circuits.map((c) => c[3] ?? [])]) expect(new Set(xs.map((x) => x[0])).size, xs[0]?.[0]).toBe(xs.length);
    for (const p of g.pics) { expect(new Set(p.parts.map((x) => x[2])).size).toBe(p.parts.length); for (const [x, y] of p.parts) for (const k of [x, y]) { expect(k).toBeGreaterThan(3); expect(k).toBeLessThan(97); } }
    for (const s of g.tables ?? []) for (const r of s.rows) expect(r.length, `${s.t}: ${r[0]}`).toBe(s.cols.length);
  });
  it('makes the circuit dead, or gets a permit, before anything is connected', () => {
    for (const g of BREAKERS) expect(g.install[0][0]).toBe(g.hv ? 'Get the permit' : 'Make it dead');
    for (const g of EQUIPMENT) {
      if (g.id === 'ind-battery') { expect(g.warn![0]).toMatch(/cannot switch a battery off/); continue; }
      const safe = g.install.findIndex(([t]) => t === (g.hv ? 'Get the permit' : 'Make it dead')); const first = g.install.findIndex(([t]) => /^Connect/.test(t));
      expect(safe, g.id).toBeGreaterThanOrEqual(0); if (first >= 0) expect(safe, g.id).toBeLessThan(first);
    }
  });
  it('never offers a low-voltage breaker for 3.3 kV or 33 kV, or the other way round', () => {
    for (const g of BREAKERS) for (const v of VOLTS) if (!g.hv === v.includes('kV')) expect(g.fit[v][0], `${g.id} ${v}`).toBe('no');
  });
  it('only links to tools that exist', () => {
    for (const x of GUIDES) for (const id of x.see ?? []) expect(toolById(id), `${x.id}: ${id}`).toBeTruthy();
  });
  it('shows a picture card for all 18 guides, and never calls them a short overview', () => {
    const html = renderToStaticMarkup(<Industrial />);
    expect(html.match(/<img /g)).toHaveLength(18); expect(html).not.toMatch(/overview/i);
    expect(JSON.stringify(GUIDES)).not.toMatch(/overview/i);
  });
  it('has the right currents in its tables', () => {
    const amps = (kva: number, kv: number) => kva / (Math.sqrt(3) * kv); const near = (cell: string, x: number) => expect(Math.abs(parseFloat(cell) - x) / x, `${cell} is not ${x}`).toBeLessThan(0.008);
    const rows = (id: string) => GUIDES.find((g) => g.id === id)!.tables![0].rows.map((r) => r.map(String));
    for (const [p, a, b, c] of rows('ind-transformer')) { near(a, amps(parseFloat(p), 0.44)); near(b, amps(parseFloat(p), 3.3)); near(c, amps(parseFloat(p), 33)); }
    for (const [p, kw, a] of rows('ind-generator')) { near(kw, parseFloat(p) * 0.8); near(a, amps(parseFloat(p), 0.44)); }
    for (const [q, a, f] of rows('ind-capacitor')) { near(a, amps(parseFloat(q), 0.44)); expect(parseFloat(f)).toBeGreaterThanOrEqual(1.6 * parseFloat(a)); }
    for (const [, one, c24, c55] of rows('ind-battery').filter((r) => r[0] !== 'Name')) { const v = parseFloat(one.replace('up to ', '')); near(c24, 24 * v); near(c55, 55 * v); }
    const t = rows('ind-relay').map((r) => r[2]); near(t[0], 0.14 / (10 ** 0.02 - 1)); near(t[1], 13.5 / 9); near(t[2], 80 / 99);
  });
  it.each(GUIDES.map((g) => [g.id, g] as const))('draws every page of %s', (_, g) => {
    for (const p of PAGES) expect(renderToStaticMarkup(<GuideView t={g} start={p} />), p).not.toMatch(BAD);
  });
  it('draws the list for every voltage', () => {
    for (const v of [undefined, ...VOLTS.map(encodeURIComponent)]) expect(renderToStaticMarkup(<Industrial sub={v} />)).not.toMatch(BAD);
  });
  it.each([['mcb', 'mcb'], ['vcb', 'vcb'], ['vacuum breaker', 'vcb'], ['sf6', 'sf6-cb'], ['sulphur hexafluoride', 'sf6-cb'], ['metal clad', 'sf6-cb'], ['mpcb', 'mpcb'], ['elcb', 'elcb'], ['mccb', 'mccb'], ['vfd', 'ind-drive'], ['transformer buchholz', 'ind-transformer'], ['star delta motor', 'ind-motor'], ['mcc', 'ind-mcc'], ['contactor', 'ind-contactor'], ['earth switch', 'ind-isolator'], ['ct burden', 'ind-ct-vt'], ['idmt relay', 'ind-relay'], ['lightning arrester', 'ind-arrester'], ['apfc', 'ind-capacitor'], ['dg set', 'ind-generator'], ['battery charger', 'ind-battery']])('finds "%s"', (q, id) => {
    expect(search(q).slice(0, 3).map((x) => x.t.id)).toContain(id);
  });
});
