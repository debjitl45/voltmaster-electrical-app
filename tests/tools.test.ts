import { describe, expect, it } from 'vitest';
import { DIAGRAMS } from '../src/diagrams';
import { CATS, TOOLS, search } from '../src/tools';
import { fromBase, toBase } from '../src/views/ConvView';
import { compute, resolve, type Calc, type Ctx } from '../src/tools/types';
import { SUPPLIES } from '../src/lib/store';

export const CTXS: Ctx[] = SUPPLIES.flatMap((s) => s.std.map((std) => ({ std, v1: s.v1, v3: s.v3, f: s.f })));
const calcs = TOOLS.flatMap((x) => (x.kind === 'calc' ? [x.t] : []));
const strs = (v: Record<string, unknown>) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, String(x)]));

describe('catalogue', () => {
  it('has more than 200 tools with unique ids', () => {
    expect(TOOLS.length).toBeGreaterThan(200);
    expect(new Set(TOOLS.map((x) => x.t.id)).size).toBe(TOOLS.length);
    for (const x of TOOLS) expect(CATS[x.t.cat]).toBeTruthy();
  });
  it('only refers to diagrams that exist', () => {
    for (const x of TOOLS) for (const d of x.kind === 'calc' ? [x.t.dg] : x.kind === 'table' ? x.t.dgs ?? [] : []) if (d) expect(DIAGRAMS[d], `${x.t.id}: ${d}`).toBeTypeOf('function');
  });
  it('explains every calculator and gives it a real-life use', () => {
    for (const t of calcs) { expect(t.fx.length, t.id).toBeGreaterThan(0); expect(t.why.length, t.id).toBeGreaterThan(20); expect(t.use.t && t.use.x, t.id).toBeTruthy(); }
  });
  it.each([['cable size', 'cable-size'], ['rj45', 'rj45'], ['awg', 'awg'], ['voltage drop', 'voltage-drop'], ['atex', 'atex'], ['obd', 'obd2'], ['usb c', 'usb-c'], ['steinmetz', 'motor-1ph'], ['hp', 'c-power']])('finds "%s"', (q, id) => {
    expect(search(q).slice(0, 6).map((x) => x.t.id)).toContain(id);
  });
});

describe.each(calcs.map((t) => [t.id, t] as [string, Calc]))('%s', (_, t) => {
  it('works with its defaults in every standard and supply', () => {
    for (const c of CTXS) { const { r, bad } = compute(t, {}, c); expect(bad, c.std).toEqual({}); expect(r.error, `${c.std} ${c.v3}`).toBeUndefined(); expect(r.out.some((o) => o.big)).toBe(true); }
  });
  it('works with its example', () => {
    const known = new Set(t.fields.flatMap((f) => [f.k, `${f.k}__u`]));
    for (const k of Object.keys(t.use.v)) expect(known.has(k), `unknown field ${k}`).toBe(true);
    const { r, bad, v } = compute(t, strs(t.use.v), CTXS[0]);
    expect(bad).toEqual({}); expect(r.error).toBeUndefined();
    for (const f of t.fields) if (f.t === 'sel' && f.k in t.use.v) expect(v[f.k], `option ${f.k}`).toBe(String(t.use.v[f.k]));
  });
  it('never shows NaN, Infinity or undefined, whatever is chosen', () => {
    for (const c of [CTXS[0], CTXS.find((x) => x.std === 'NEC')!]) {
      const base = resolve(t, {}, c);
      const tries: Record<string, string>[] = t.fields.flatMap((f) => (f.t === 'sel' ? (base.opts[f.k] ?? []).map(([id]) => ({ [f.k]: id })) : f.t === 'num' ? ['0', '1', '1e9'].map((x) => ({ [f.k]: x })) : [{ [f.k]: 'zzz' }, { [f.k]: '' }]));
      for (const u of tries) {
        const { r } = compute(t, u, c); const text = JSON.stringify(r.error ? r.error : [r.out, r.steps, r.notes]);
        expect(text, JSON.stringify(u)).not.toMatch(/NaN|Infinity|undefined/);
        expect(text, JSON.stringify(u)).not.toMatch(/"v":null/);
      }
    }
  });
});

describe('converters, tables and pinouts', () => {
  it('converts there and back', () => {
    for (const x of TOOLS) if (x.kind === 'conv') for (const u of x.t.units) for (const b of [0.37, 1, 42]) expect(toBase(u, fromBase(u, b)), `${x.t.id} ${u[1]}`).toBeCloseTo(b, 8);
  });
  it('has one cell for every column', () => {
    for (const x of TOOLS) if (x.kind === 'table') { expect(x.t.sections.length + (x.t.symbols?.length ?? 0)).toBeGreaterThan(0); for (const s of x.t.sections) for (const r of s.rows) expect(r.length, `${x.t.id}: ${r[0]}`).toBe(s.cols.length); }
  });
  it('draws every pin it describes, inside the picture', () => {
    for (const x of TOOLS) if (x.kind === 'pinout') for (const c of x.t.conns) {
      const drawn = new Set(c.at.map((a) => a[0]));
      for (const p of c.pins) expect(drawn.has(p[0]), `${x.t.id} pin ${p[0]}`).toBe(true);
      expect(new Set(c.pins.map((p) => p[0])).size, x.t.id).toBe(c.pins.length);
      for (const [id, px, py] of c.at) { expect(px, `${x.t.id} ${id}`).toBeGreaterThan(8); expect(px).toBeLessThan(c.w - 8); expect(py).toBeGreaterThan(8); expect(py).toBeLessThan(c.h - 8); }
      for (let i = 0; i < c.at.length; i++) for (let j = 0; j < i; j++) expect(Math.hypot(c.at[i][1] - c.at[j][1], c.at[i][2] - c.at[j][2]), `${x.t.id} ${c.at[i][0]}/${c.at[j][0]}`).toBeGreaterThan(17);
    }
  });
});
