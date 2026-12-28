import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DIAGRAMS } from '../src/diagrams';
import { Fx, parseFx, toPlain } from '../src/lib/fx';
import { lightSvg } from '../src/report/picture';
import { TOOLS } from '../src/tools';
import { compute } from '../src/tools/types';

const EU = { std: 'IEC' as const, v1: 230, v3: 400, f: 50 };
const BAD = /NaN|Infinity|undefined/;

describe('formulas', () => {
  it('reads nested fractions, roots and powers', () => {
    expect(toPlain('I_b = {P|√{3} · U · cosφ}')).toBe('Ib = P / (√3 · U · cosφ)');
    expect(toPlain('S_{min} = {√{I^2 · t}|K}')).toBe('S_min = (√(I² · t)) / K');
    expect(toPlain('5.2×10^{-7}')).toBe('5.2×10⁻⁷');
    expect(parseFx('{2|{s|s_b} + {s_b|s}}')).toHaveLength(1);
    expect(renderToStaticMarkup(<Fx x="√{{a|b}}" />)).toContain('fx-root');
  });
  it('leaves no raw notation behind in any tool', () => {
    for (const x of TOOLS) if (x.kind === 'calc') for (const s of [...x.t.fx, ...(compute(x.t, {}, EU).r.steps ?? [])]) {
      expect((s.match(/\{/g) ?? []).length, `${x.t.id}: ${s}`).toBe((s.match(/\}/g) ?? []).length);
      expect(toPlain(s), `${x.t.id}: ${s}`).not.toMatch(/[{}]/);
    }
  });
});
describe('diagrams', () => {
  it.each(Object.keys(DIAGRAMS))('%s draws without data', (id) => {
    const D = DIAGRAMS[id]; const html = renderToStaticMarkup(<D d={{}} />);
    expect(html).toMatch(/^<svg/); expect(html).not.toMatch(BAD); expect(lightSvg(html)).not.toContain('var(--');
  });
  it('draws with the data of every calculator, defaults and example', () => {
    for (const x of TOOLS) if (x.kind === 'calc' && x.t.dg) for (const v of [{}, Object.fromEntries(Object.entries(x.t.use.v).map(([k, y]) => [k, String(y)]))]) {
      const D = DIAGRAMS[x.t.dg]; expect(renderToStaticMarkup(<D d={compute(x.t, v, EU).r.d ?? {}} />), x.t.id).not.toMatch(BAD);
    }
  });
});
