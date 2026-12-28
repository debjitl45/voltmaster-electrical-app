import type { ReactNode } from 'react';
import type { Vals } from '../tools/types';

export type D = Vals;
export type Draw = (p: { d: D }) => ReactNode;

export const L = 'var(--live)';
export const L2 = 'var(--live2)';
export const L3 = 'var(--live3)';
export const N = 'var(--neutral)';
export const E = 'var(--earth)';
export const INK = 'var(--text)';
export const MU = 'var(--muted)';
export const LN = 'var(--line-2)';
export const A = 'var(--a)';
export const SOFT = 'var(--a-soft)';
export const BG = 'var(--elev)';
export const OK = 'var(--ok)';
export const BAD = 'var(--bad)';

export const Dg = ({ h, w = 400, t, children }: { h: number; w?: number; t: string; children: ReactNode }) => (
  <svg className="dg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={t}>{children}</svg>
);
export const Tx = ({ x, y, s = 14, a = 'middle', c = INK, b, children }: { x: number; y: number; s?: number; a?: 'start' | 'middle' | 'end'; c?: string; b?: boolean; children: ReactNode }) => (
  <text x={x} y={y} fontSize={s} textAnchor={a} style={{ fill: c }} fontWeight={b ? 700 : 500}>{children}</text>
);
/** A wire. `flow` adds moving charge on top. */
export const W = ({ d, c = INK, w = 2.5, flow, dash, f = 'none' }: { d: string; c?: string; w?: number; flow?: boolean; dash?: string; f?: string }) => (
  <>
    <path d={d} stroke={c} strokeWidth={w} fill={f} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" opacity={flow ? 0.55 : 1} />
    {flow && <path className="dg-flow" d={d} stroke={c} strokeWidth={w + 2.5} fill="none" strokeLinecap="round" />}
  </>
);
export const Box = ({ x, y, w, h, c = LN, f = BG, r = 4, sw = 2, dash }: { x: number; y: number; w: number; h: number; c?: string; f?: string; r?: number; sw?: number; dash?: string }) => (
  <rect x={x} y={y} width={w} height={h} rx={r} stroke={c} strokeWidth={sw} fill={f} strokeDasharray={dash} />
);
export const Dot = ({ x, y, r = 4, c = INK, f }: { x: number; y: number; r?: number; c?: string; f?: string }) => <circle cx={x} cy={y} r={r} fill={f ?? c} stroke={c} strokeWidth={2} />;
/** Arrow from (x1,y1) to (x2,y2). */
export const Ar = ({ x1, y1, x2, y2, c = A, w = 2.5, both }: { x1: number; y1: number; x2: number; y2: number; c?: string; w?: number; both?: boolean }) => {
  const g = Math.atan2(y2 - y1, x2 - x1);
  const head = (x: number, y: number, a: number) => `M${x - 9 * Math.cos(a - 0.45)} ${y - 9 * Math.sin(a - 0.45)}L${x} ${y}L${x - 9 * Math.cos(a + 0.45)} ${y - 9 * Math.sin(a + 0.45)}`;
  return <path d={`M${x1} ${y1}L${x2} ${y2}${head(x2, y2, g)}${both ? head(x1, y1, g + Math.PI) : ''}`} stroke={c} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};
/** Resistor between two points on one axis. */
export const Res = ({ x, y, v, c = INK, len = 46 }: { x: number; y: number; v?: boolean; c?: string; len?: number }) => (v ? <Box x={x - 9} y={y - len / 2} w={18} h={len} c={c} r={1} /> : <Box x={x - len / 2} y={y - 9} w={len} h={18} c={c} r={1} />);
export const Cap = ({ x, y, v, c = INK }: { x: number; y: number; v?: boolean; c?: string }) => (
  <g>
    {v ? <rect x={x - 16} y={y - 4} width={32} height={8} fill={BG} /> : <rect x={x - 4} y={y - 16} width={8} height={32} fill={BG} />}
    <path d={v ? `M${x - 16} ${y - 4}H${x + 16}M${x - 16} ${y + 4}H${x + 16}` : `M${x - 4} ${y - 16}V${y + 16}M${x + 4} ${y - 16}V${y + 16}`} stroke={c} strokeWidth={3} />
  </g>
);
/** Coil with n humps, starting at (x,y), running right or down. */
export const Coil = ({ x, y, n = 4, s = 14, v, c = INK, flip }: { x: number; y: number; n?: number; s?: number; v?: boolean; c?: string; flip?: boolean }) => (
  <path d={`M${x} ${y}${Array.from({ length: n }, () => (v ? `a${s / 2} ${s / 2} 0 0 ${flip ? 0 : 1} 0 ${s}` : `a${s / 2} ${s / 2} 0 0 ${flip ? 0 : 1} ${s} 0`)).join('')}`} stroke={c} strokeWidth={2.5} fill="none" />
);
export const Gnd = ({ x, y, c = E }: { x: number; y: number; c?: string }) => <path d={`M${x} ${y}v10M${x - 14} ${y + 10}h28M${x - 9} ${y + 16}h18M${x - 4} ${y + 22}h8`} stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" />;
export const Mot = ({ x, y, r = 26, t = 'M', spin, c = A }: { x: number; y: number; r?: number; t?: string; spin?: boolean; c?: string }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={BG} stroke={c} strokeWidth={2.5} />
    {spin && <circle className="dg-spin" cx={x} cy={y} r={r + 6} fill="none" stroke={c} strokeWidth={2} strokeDasharray={`${r * 1.2} ${r}`} opacity={0.6} />}
    <Tx x={x} y={y + r * 0.27} s={r * 0.8} b>{t}</Tx>
  </g>
);
/** Breaker symbol on a horizontal wire: 40 wide, starting at x. */
export const Brk = ({ x, y, c = INK }: { x: number; y: number; c?: string }) => (
  <g>
    <rect x={x} y={y - 16} width={40} height={22} fill={BG} />
    <path d={`M${x} ${y}h8l24 -13M${x + 32} ${y}h8M${x + 28} ${y - 4}l8 8M${x + 36} ${y - 4}l-8 8`} stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    <circle cx={x + 8} cy={y} r={3} fill={c} />
  </g>
);
export const Diode = ({ x, y, c = INK, v, led }: { x: number; y: number; c?: string; v?: boolean; led?: boolean }) => (
  <g transform={`translate(${x} ${y}) rotate(${v ? 90 : 0})`}>
    <path d="M-11 -11V11L10 0Z" fill={led ? 'var(--a-soft)' : BG} stroke={c} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M11 -12V12" stroke={c} strokeWidth={3} />
    {led && <path d="M2 -16l9 -10m0 0l-6 1m6 -1l0 6M12 -14l9 -10m0 0l-6 1m6 -1l0 6" stroke={A} strokeWidth={2} fill="none" />}
  </g>
);
export const House = ({ x, y, w = 80, h = 60, c = LN }: { x: number; y: number; w?: number; h?: number; c?: string }) => <path d={`M${x} ${y + h}V${y + 22}L${x + w / 2} ${y - 6}L${x + w} ${y + 22}V${y + h}Z`} fill={BG} stroke={c} strokeWidth={2} strokeLinejoin="round" />;
export const Person = ({ x, y, c = INK }: { x: number; y: number; c?: string }) => <path d={`M${x} ${y + 16}V${y + 42}M${x} ${y + 42}l-9 24M${x} ${y + 42}l9 24M${x} ${y + 22}l-18 6M${x} ${y + 22}l14 12M${x} ${y}a8 8 0 1 0 .1 0`} stroke={c} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
/** Dimension line with a label. */
export const Dim = ({ x1, y1, x2, y2, t, dx = 0, dy = -6, c = MU }: { x1: number; y1: number; x2: number; y2: number; t: ReactNode; dx?: number; dy?: number; c?: string }) => (
  <g>
    <Ar x1={x1} y1={y1} x2={x2} y2={y2} c={c} w={1.5} both />
    <Tx x={(x1 + x2) / 2 + dx} y={(y1 + y2) / 2 + dy} s={13} c={c}>{t}</Tx>
  </g>
);
/** Plot axes with labels, origin at (x,y). */
export const Axes = ({ x, y, w, h, xl, yl }: { x: number; y: number; w: number; h: number; xl: string; yl: string }) => (
  <g>
    <path d={`M${x} ${y - h}V${y}H${x + w}`} stroke={LN} strokeWidth={2} fill="none" />
    <Tx x={x + w} y={y + 32} s={13} a="end" c={MU}>{xl}</Tx>
    <Tx x={x - 4} y={y - h - 8} s={13} a="start" c={MU}>{yl}</Tx>
  </g>
);
export const plot = (fn: (t: number) => number, x: number, y: number, w: number, h: number, n = 80) => Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${(x + (i / n) * w).toFixed(1)} ${(y - fn(i / n) * h).toFixed(1)}`).join('');
export const num = (x: unknown, d: number) => (typeof x === 'number' && Number.isFinite(x) ? x : d);
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
