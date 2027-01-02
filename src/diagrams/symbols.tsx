import { A, BAD, BG, Box, Dot, INK, LN, MU, SOFT, Tx } from './kit';

/* Materials look the same in both themes, like the real parts. */
export const CU = '#c98a5b'; export const STEEL = '#8f9aa5'; export const PTFE = '#e6e9ec'; export const CERAMIC = '#d8cdbd';
/** Breaker pole on a vertical wire, 40 high. */
export const Bv = ({ x, y, c = INK, on }: { x: number; y: number; c?: string; on?: boolean }) => (
  <path d={`M${x} ${y}v10M${x} ${y + 40}v-8l${on ? '0 -22' : '-12 -21'}M${x - 4} ${y + 6}l8 8M${x + 4} ${y + 6}l-8 8`} stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" />
);
/** Control contact on a vertical wire, 34 high: normally open, or normally closed. */
export const Kt = ({ x, y, nc, c = INK }: { x: number; y: number; nc?: boolean; c?: string }) => (
  <path d={nc ? `M${x} ${y}v8h9M${x} ${y + 34}v-8l8 -21` : `M${x} ${y}v8M${x} ${y + 34}v-8l-10 -17`} stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
/** Thin line from a part to its name. */
export const Pt = ({ x, y, tx, ty, t, a = 'start' }: { x: number; y: number; tx: number; ty: number; t: string; a?: 'start' | 'end' }) => (
  <g><path d={`M${x} ${y}L${tx + (a === 'start' ? -5 : 5)} ${ty - 4}`} stroke={MU} strokeWidth={1.2} fill="none" /><circle cx={x} cy={y} r={2.5} fill={A} /><Tx x={tx} y={ty} s={13} a={a}>{t}</Tx></g>
);
export const Tag = ({ x, y, w, t, c = A }: { x: number; y: number; w: number; t: string; c?: string }) => <g><Box x={x - w / 2} y={y - 12} w={w} h={24} c={c} f={SOFT} sw={1.5} /><Tx x={x} y={y + 5} s={13} b>{t}</Tx></g>;
export const Dash = ({ d, c = MU }: { d: string; c?: string }) => <path d={d} stroke={c} strokeWidth={1.8} strokeDasharray="5 5" fill="none" />;
export const Lamp = ({ x, y }: { x: number; y: number }) => <g><circle cx={x} cy={y} r={17} fill={SOFT} stroke={A} strokeWidth={2.5} /><path d={`M${x - 12} ${y - 12}l24 24M${x + 12} ${y - 12}l-24 24`} stroke={A} strokeWidth={2} /></g>;
export const Ct = ({ x, y }: { x: number; y: number }) => <><circle cx={x} cy={y} r={11} fill="none" stroke={INK} strokeWidth={2.5} /><path d={`M${x - 11} ${y}H${x - 34}`} stroke={MU} strokeWidth={2} /></>;
export const Sw = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y}v8M${x - 7} ${y + 8}h14M${x} ${y + 38}v-8l-13 -20`} stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />;
export const Relay = ({ y, to, t }: { y: number; to: number; t: string }) => <><Box x={12} y={y - 28} w={96} h={56} c={A} /><Tx x={60} y={y - 7} s={13} b>Relay</Tx><Tx x={60} y={y + 13} s={12} c={MU}>{t}</Tx><path d={`M60 ${y - 28}V${to}H132`} stroke={BAD} strokeWidth={2} strokeDasharray="5 5" fill="none" /><Tx x={66} y={to - 6} s={12} a="start" c={BAD}>trip</Tx></>;
export const Say = ({ y, t, s }: { y: number; t: string; s?: string }) => <><Tx x={194} y={y} s={13.5} a="start" b>{t}</Tx>{s && <Tx x={194} y={y + 16} s={12.5} a="start" c={MU}>{s}</Tx>}</>;
export const Pole = ({ x, y, on }: { x: number; y: number; on?: boolean }) => <g><rect x={x - 62} y={y - 24} width={124} height={42} rx={6} fill={SOFT} stroke={LN} strokeWidth={1.5} /><path d={`M${x - 62} ${y}H${x - 26}M${x + 62} ${y}H${x + 26}l${on ? '-52 0' : '-48 -17'}`} stroke={CU} strokeWidth={6} strokeLinecap="round" fill="none" /><Dot x={x - 62} y={y} r={5} c={CU} /><Dot x={x + 62} y={y} r={5} c={CU} /></g>;
export const Meter = ({ x, y, t, s }: { x: number; y: number; t: string; s: string }) => <g><Box x={x - 54} y={y - 21} w={108} h={42} c={A} f={SOFT} r={6} /><Tx x={x} y={y - 2} s={14} b>{t}</Tx><Tx x={x} y={y + 14} s={11.5} c={MU}>{s}</Tx></g>;
/** Contactor main contact on a vertical wire, 40 high. */
export const Km = ({ x, y, c = INK, on }: { x: number; y: number; c?: string; on?: boolean }) => <path d={`M${x} ${y}v10M${x} ${y + 40}v-8l${on ? '0 -20' : '-11 -20'}M${x - 4} ${y + 10}a4 4 0 0 1 8 0`} stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" />;
/** Thermal overload element on a vertical wire, 24 high. */
export const Ol = ({ x, y, c = INK }: { x: number; y: number; c?: string }) => <path d={`M${x} ${y}v6h7v12h-7v6`} stroke={c} strokeWidth={2.5} fill="none" />;
/** Fuse on a vertical wire, 32 high. */
export const Fu = ({ x, y, c = INK }: { x: number; y: number; c?: string }) => <><Box x={x - 7} y={y} w={14} h={32} c={c} r={1} /><path d={`M${x} ${y}v32`} stroke={c} strokeWidth={2} /></>;
/** Push button part beside a control contact drawn at (x, y). */
export const Pb = ({ x, y, c = INK }: { x: number; y: number; c?: string }) => <path d={`M${x - 6} ${y + 16}h-13m0 -7v14`} stroke={c} strokeWidth={2.5} fill="none" />;
/** Relay or contactor coil with its name, 36 high. */
export const Kc = ({ x, y, t, c = A, w = 44 }: { x: number; y: number; t: string; c?: string; w?: number }) => <><Box x={x - w / 2} y={y} w={w} h={36} c={c} /><Tx x={x} y={y + 23} s={13} b>{t}</Tx></>;
/** Signal lamp on a wire. */
export const Lp = ({ x, y, c = A }: { x: number; y: number; c?: string }) => <><circle cx={x} cy={y} r={11} fill={BG} stroke={c} strokeWidth={2.5} /><path d={`M${x - 7.5} ${y - 7.5}l15 15M${x + 7.5} ${y - 7.5}l-15 15`} stroke={c} strokeWidth={2} /></>;
/** Two-winding transformer on a vertical wire, 58 high. */
export const Tr = ({ x, y, r = 18 }: { x: number; y: number; r?: number }) => <><circle cx={x} cy={y + r} r={r} fill="none" stroke={INK} strokeWidth={2.5} /><circle cx={x} cy={y + r * 2.4} r={r} fill="none" stroke={INK} strokeWidth={2.5} /></>;
/** Small heading inside a drawing. */
export const Hd = ({ x, y, children, a = 'start' }: { x: number; y: number; children: string; a?: 'start' | 'middle' | 'end' }) => <Tx x={x} y={y} s={14.5} a={a} c={A} b>{children}</Tx>;
/** Thin dividing line. */
export const Rule = ({ d }: { d: string }) => <path d={d} stroke={LN} strokeWidth={1.5} strokeDasharray="4 6" fill="none" />;
/** Busbar. */
export const Bus = ({ x1, x2, y, c = CU }: { x1: number; x2: number; y: number; c?: string }) => <path d={`M${x1} ${y}H${x2}`} stroke={c} strokeWidth={7} strokeLinecap="round" />;
/** Control contact on a horizontal wire, 34 wide. */
export const Kh = ({ x, y, nc, c }: { x: number; y: number; nc?: boolean; c?: string }) => <g transform={`translate(${x} ${y}) rotate(-90) scale(-1 1)`}><Kt x={0} y={0} nc={nc} c={c} /></g>;
/** A function box: a bold first line and a smaller second line. */
export const Fn = ({ x, y, w, t, s, c = A, h = 46 }: { x: number; y: number; w: number; t: string; s?: string; c?: string; h?: number }) => <><Box x={x} y={y} w={w} h={h} c={c} sw={1.8} /><Tx x={x + w / 2} y={y + (s ? h / 2 - 3 : h / 2 + 5)} s={13} b>{t}</Tx>{s && <Tx x={x + w / 2} y={y + h / 2 + 14} s={12} c={MU}>{s}</Tx>}</>;
/** Padlock. */
export const Lock = ({ x, y, c = A }: { x: number; y: number; c?: string }) => <><path d={`M${x - 7} ${y}v-6a7 7 0 0 1 14 0v6`} stroke={c} strokeWidth={3} fill="none" /><Box x={x - 11} y={y} w={22} h={17} c={c} f={SOFT} r={2} /><circle cx={x} cy={y + 8} r={2.5} fill={c} /></>;
