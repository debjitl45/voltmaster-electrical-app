import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DIAGRAMS } from '../src/diagrams';
import { TOOLS, search, toolById } from '../src/tools';
import { BRIEFS, GUIDES, VOLTS } from '../src/tools/industrial';
import { BriefView, GuideView, Industrial } from '../src/views/IndustrialView';

const BAD = /NaN|undefined|\[object/;
const PAGES = ['about', 'circuits', 'install', 'test', 'care'] as const;

describe('industrial', () => {
  it('has exactly the six breaker types that were asked for', () => {
    expect(GUIDES.map((g) => g.id)).toEqual(['mcb', 'mccb', 'mpcb', 'elcb', 'vcb', 'sf6-cb']);
    expect(TOOLS.filter((x) => x.t.cat === 'industrial')).toHaveLength(GUIDES.length + BRIEFS.length);
  });
  it.each(GUIDES.map((g) => [g.id, g] as const))('%s is complete', (_, g) => {
    for (const v of VOLTS) expect(g.fit[v][1].length, v).toBeGreaterThan(10);
    for (const id of [...g.inside, ...g.circuits].map((x) => x[0]).concat(g.testDg)) expect(DIAGRAMS[id], id).toBeTypeOf('function');
    expect(g.circuits.length).toBeGreaterThan(0); expect(g.install.length).toBeGreaterThan(7); expect(g.tests.length).toBeGreaterThan(4); expect(g.care.length).toBeGreaterThan(3); expect(g.faults.length).toBeGreaterThan(3);
    for (const p of g.pics) { expect(new Set(p.parts.map((x) => x[2])).size).toBe(p.parts.length); for (const [x, y] of p.parts) for (const k of [x, y]) { expect(k).toBeGreaterThan(3); expect(k).toBeLessThan(97); } }
    for (const s of g.tables ?? []) for (const r of s.rows) expect(r.length, `${s.t}: ${r[0]}`).toBe(s.cols.length);
  });
  it('starts every installation by making the circuit dead, or with a permit', () => {
    for (const g of GUIDES) expect(g.install[0][0]).toBe(g.hv ? 'Get the permit' : 'Make it dead');
  });
  it('never offers a low-voltage breaker for 3.3 kV or 33 kV, or the other way round', () => {
    for (const g of GUIDES) for (const v of VOLTS) if (!g.hv === v.includes('kV')) expect(g.fit[v][0], `${g.id} ${v}`).toBe('no');
  });
  it('only links to tools that exist', () => {
    for (const x of [...GUIDES, ...BRIEFS]) for (const id of x.see ?? []) expect(toolById(id), `${x.id}: ${id}`).toBeTruthy();
  });
  it('draws every page', () => {
    for (const g of GUIDES) for (const p of PAGES) expect(renderToStaticMarkup(<GuideView t={g} start={p} />), `${g.id} ${p}`).not.toMatch(BAD);
    for (const x of BRIEFS) expect(renderToStaticMarkup(<BriefView t={x} />), x.id).not.toMatch(BAD);
    for (const v of [undefined, ...VOLTS.map(encodeURIComponent)]) expect(renderToStaticMarkup(<Industrial sub={v} />)).not.toMatch(BAD);
  });
  it.each([['mcb', 'mcb'], ['vcb', 'vcb'], ['vacuum breaker', 'vcb'], ['sf6', 'sf6-cb'], ['sulphur hexafluoride', 'sf6-cb'], ['metal clad', 'sf6-cb'], ['mpcb', 'mpcb'], ['elcb', 'elcb'], ['mccb', 'mccb'], ['vfd', 'ind-drive']])('finds "%s"', (q, id) => {
    expect(search(q).slice(0, 3).map((x) => x.t.id)).toContain(id);
  });
});
