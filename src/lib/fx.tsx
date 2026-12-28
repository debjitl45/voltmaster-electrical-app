import type { ReactNode } from 'react';

/** Formula mini notation: {a|b} fraction, _x or _{..} subscript, ^x or ^{..} superscript, √{x} root. */
export type Node = { k: 'text'; x: string } | { k: 'frac'; a: Node[]; b: Node[] } | { k: 'root' | 'sub' | 'sup'; a: Node[] };

export const parseFx = (src: string): Node[] => {
  let i = 0;
  const cs = [...src];
  const seq = (stop: string): Node[] => {
    const out: Node[] = [];
    const text = (x: string) => {
      const last = out[out.length - 1];
      if (last?.k === 'text') last.x += x;
      else out.push({ k: 'text', x });
    };
    while (i < cs.length && !stop.includes(cs[i])) {
      const c = cs[i];
      if (c === '{') {
        i++;
        const a = seq('|}');
        if (cs[i] === '|') { i++; const b = seq('}'); out.push({ k: 'frac', a, b }); } else for (const n of a) if (n.k === 'text') text(n.x); else out.push(n);
        i++;
      } else if ((c === '_' || c === '^' || c === '√') && cs[i + 1] === '{') {
        i += 2;
        const a = seq('}');
        i++;
        out.push({ k: c === '_' ? 'sub' : c === '^' ? 'sup' : 'root', a });
      } else if ((c === '_' || c === '^') && i + 1 < cs.length) {
        out.push({ k: c === '_' ? 'sub' : 'sup', a: [{ k: 'text', x: cs[i + 1] }] });
        i += 2;
      } else { text(c); i++; }
    }
    return out;
  };
  const all: Node[] = [];
  while (i < cs.length) { all.push(...seq('}')); if (cs[i] === '}') i++; }
  return all;
};

const show = (nodes: Node[]): ReactNode[] => nodes.map((n, i) => {
  if (n.k === 'text') return <span key={i}>{n.x}</span>;
  if (n.k === 'frac') return <span key={i} className="fx-frac"><span>{show(n.a)}</span><span>{show(n.b)}</span></span>;
  if (n.k === 'root') return <span key={i} className="fx-root">√<span>{show(n.a)}</span></span>;
  return n.k === 'sub' ? <sub key={i}>{show(n.a)}</sub> : <sup key={i}>{show(n.a)}</sup>;
});

/** Breaks the top level at spaces, so a long formula can wrap between terms. */
const runs = (nodes: Node[]): Node[][] => {
  const out: Node[][] = [[]];
  for (const n of nodes) {
    if (n.k !== 'text') { out[out.length - 1].push(n); continue; }
    n.x.split(' ').forEach((w, i) => { if (i) out.push([]); if (w) out[out.length - 1].push({ k: 'text', x: w }); });
  }
  return out.filter((r) => r.length);
};

export const Fx = ({ x, className = '' }: { x: string; className?: string }) => (
  <span className={`fx ${className}`}>{runs(parseFx(x)).map((r, i) => <span key={i} className="whitespace-nowrap">{show(r)}</span>)}</span>
);
/** Text that may hold a power of ten, such as 5.2×10^{-7}. */
export const Val = ({ x }: { x: string }) => (/[\^_{]/.test(x) ? <>{show(parseFx(x))}</> : <>{x}</>);

const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '−': '⁻', '+': '⁺' };
const wrap = (x: string) => (/[\s+\-−·/]/.test(x.trim()) ? `(${x})` : x);
/** One-line version for PDF reports and the clipboard. */
export const toPlain = (src: string): string => {
  const go = (nodes: Node[]): string => nodes.map((n) => {
    if (n.k === 'text') return n.x;
    if (n.k === 'frac') return `${wrap(go(n.a))} / ${wrap(go(n.b))}`;
    const a = go(n.a);
    if (n.k === 'root') return /^[\w.]+$/.test(a) ? `√${a}` : `√(${a})`;
    if (n.k === 'sub') return a.length > 1 ? `_${a}` : a;
    return [...a].every((c) => SUP[c]) ? [...a].map((c) => SUP[c]).join('') : `^${wrap(a)}`;
  }).join('');
  return go(parseFx(src));
};
