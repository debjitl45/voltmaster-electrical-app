import { jsPDF } from 'jspdf';
import { describe, expect, it } from 'vitest';
import { toPlain } from '../src/lib/fx';
import { revive } from '../src/lib/store';
import { BOLD, REGULAR } from '../src/report/fonts';
import { buildPdf } from '../src/report/pdf';
import { TOOLS } from '../src/tools';
import { compute, type Calc } from '../src/tools/types';

const EU = { std: 'IEC' as const, v1: 230, v3: 400, f: 50 }; const US = { std: 'NEC' as const, v1: 120, v3: 208, f: 60 };
const calcs = TOOLS.flatMap((x) => (x.kind === 'calc' ? [x.t] : []));

describe('PDF report', () => {
  it('has a glyph for every character it may print', () => {
    const texts = calcs.flatMap((t: Calc) => [EU, US].flatMap((c) => { const { r, shown, opts } = compute(t, {}, c); return [t.name, ...(typeof t.ref === 'string' ? [t.ref] : Object.values(t.ref ?? {})), ...shown.flatMap((f) => [f.l, f.t === 'num' ? `${f.u ?? ''}${(f.units ?? []).map((u) => u[0]).join('')}` : f.t === 'sel' ? opts[f.k].map((o) => o[1]).join('') : f.def]), ...r.out.flatMap((o) => [o.l, String(o.v), o.u ?? '']), ...(r.notes ?? []).map((n) => n.x), ...(r.steps ?? []).map(toPlain)]; }));
    const chars = new Set([...texts.join('').replace(/∝/g, '~').replace(/μ/g, 'µ')]);
    for (const [name, data] of [['regular', REGULAR], ['bold', BOLD]]) {
      const doc = new jsPDF(); doc.addFileToVFS('x.ttf', data); doc.addFont('x.ttf', 'X', 'normal'); doc.setFont('X', 'normal');
      const meta = (doc.getFont() as unknown as { metadata: { characterToGlyph: (c: number) => number } }).metadata;
      expect([...chars].filter((c) => c !== '\n' && !meta.characterToGlyph(c.codePointAt(0)!)), name).toEqual([]);
    }
  });
  it('builds a report of several calculations', async () => {
    const doc = await buildPdf({ title: 'Shop – 12 kW', customer: 'Example', notes: 'Two lines\nof text' }, calcs.slice(0, 12).map((calc) => ({ calc, vals: {}, ctx: EU })));
    expect(doc.getNumberOfPages()).toBeGreaterThan(3); expect(doc.output().slice(0, 5)).toBe('%PDF-');
  });
  it('uses Letter paper for NEC and CEC', async () => { const doc = await buildPdf({ title: 'x' }, [{ calc: calcs[0], vals: {}, ctx: US }]); expect(Math.round(doc.internal.pageSize.getWidth())).toBe(216); });
});
describe('saved data', () => {
  it('starts fresh from nothing or from rubbish', () => { for (const x of [null, '', '{', '[]', '5', 'null']) expect(revive(x).std).toBe('IEC'); });
  it('keeps the good parts of damaged data', () => {
    const s = revive(JSON.stringify({ theme: 'light', std: 'XXX', supply: { v1: -5, v3: 'a' }, fav: ['a', 3], projects: [{ id: 'p', title: 'T', items: [{ bad: 1 }] }, 7] }));
    expect(s.theme).toBe('light'); expect(s.std).toBe('IEC'); expect(s.supply).toEqual({ v1: 230, v3: 400, f: 50 }); expect(s.fav).toEqual(['a']); expect(s.projects).toHaveLength(1); expect(s.projects[0].items).toEqual([]);
  });
});
