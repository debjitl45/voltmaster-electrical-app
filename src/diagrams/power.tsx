import { CURVES, tripTime } from '../engine/cable';
import { fmt, q } from '../utils/format';
import { A, Ar, Axes, BAD, BG, Box, Brk, Cap, Coil, Dg, Dim, Dot, E, Gnd, House, INK, L, L2, L3, LN, MU, Mot, N, OK, Person, Res, SOFT, Tx, W, clamp, num, plot, type Draw } from './kit';

const Bar = ({ y, w, c, t, v }: { y: number; w: number; c: string; t: string; v: string }) => (
  <g>
    <Tx x={10} y={y + 17} a="start" b>{t}</Tx>
    <rect x={112} y={y} width={w} height={24} fill={c} opacity={0.3} />
    <rect x={112} y={y} width={w} height={24} fill="none" stroke={c} strokeWidth={2} />
    <Tx x={112 + w + 8} y={y + 17} a="start" b>{v}</Tx>
  </g>
);
export const coord: Draw = ({ d }) => {
  const Ib = num(d.Ib, 28); const In = num(d.In, 32); const Iz = num(d.Iz, 36); const k = 200 / Math.max(Ib, In, Iz, 1e-9);
  const good = Ib <= In * 1.0001 && In <= Iz * 1.0001;
  return (
    <Dg h={138} t="Load current, breaker rating and cable rating compared">
      <Bar y={8} w={Ib * k} c={L} t="Load  Ib" v={q(Ib, 'A', 3)} />
      <Bar y={44} w={In * k} c={good ? OK : BAD} t="Breaker  In" v={q(In, 'A', 3)} />
      <Bar y={80} w={Iz * k} c={N} t="Cable  Iz" v={q(Iz, 'A', 3)} />
      <Tx x={200} y={130} c={good ? OK : BAD} b>{good ? 'Each bar is longer than the one above: correct' : 'The bars must grow downwards: not protected'}</Tx>
    </Dg>
  );
};

const wires = (x: number, y: number) => [[-7, 5, L], [7, 5, L2], [0, -7, N]].map(([a, b, c]) => <circle key={String(c)} cx={x + Number(a)} cy={y + Number(b)} r={5.5} fill={String(c)} />);
const multi = (x: number, y: number) => <g><circle cx={x} cy={y} r={15} fill={BG} stroke={INK} strokeWidth={2} />{wires(x, y)}</g>;
const pipe = (x: number, y: number) => <circle cx={x} cy={y} r={23} fill={BG} stroke={MU} strokeWidth={3} />;
const brick = (x: number, y: number, w: number, h: number) => <g><rect x={x} y={y} width={w} height={h} fill={LN} opacity={0.55} /><path d={Array.from({ length: Math.floor(h / 14) }, (_, i) => `M${x} ${y + 14 * (i + 1)}h${w}`).join('')} stroke={BG} strokeWidth={1.5} /></g>;
/** One installation method in a 90 x 90 cell. */
const Meth = ({ m, x, y }: { m: string; x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    {m[0] === 'A' && <>{brick(0, 0, 14, 90)}<rect x={14} y={0} width={62} height={90} fill="var(--warn)" opacity={0.22} /><path d="M20 12q8 8 0 16t0 16t0 16t0 16M70 12q-8 8 0 16t0 16t0 16t0 16" stroke="var(--warn)" strokeWidth={1.5} fill="none" opacity={0.7} /><rect x={76} y={0} width={6} height={90} fill={MU} />{pipe(45, 45)}{m === 'A1' ? wires(45, 45) : multi(45, 45)}</>}
    {m[0] === 'B' && <>{brick(0, 0, 26, 90)}{pipe(51, 45)}{m === 'B1' ? wires(51, 45) : multi(51, 45)}</>}
    {m === 'C' && <>{brick(0, 0, 26, 90)}{multi(43, 45)}<path d="M26 24H46A21 21 0 0 1 46 66H26" stroke={MU} strokeWidth={3} fill="none" /></>}
    {m[0] === 'D' && <><path d="M0 20H90" stroke={E} strokeWidth={3} /><rect x={0} y={21} width={90} height={69} fill="var(--live2)" opacity={0.3} />{pipe(45, 58)}{multi(45, 58)}</>}
    {(m === 'E' || m === 'F') && <><path d="M6 66H18M26 66H38M52 66H64M72 66H84M6 66V54M84 66V54" stroke={MU} strokeWidth={4} />{m === 'E' ? multi(45, 48) : [25, 45, 65].map((c, i) => <circle key={c} cx={c} cy={53} r={10} fill={[L, L2, N][i]} stroke={BG} strokeWidth={2} />)}<path d="M30 88q6 -6 0 -12M45 88q6 -6 0 -12M60 88q6 -6 0 -12" stroke={N} strokeWidth={2} fill="none" /></>}
  </g>
);
const METHOD_TEXT: Record<string, string> = { A1: 'Wires in conduit, insulated wall', A2: 'Cable in conduit, insulated wall', B1: 'Wires in conduit', B2: 'Cable in conduit', C: 'Clipped to the wall', D1: 'In a duct, underground', E: 'Multicore on a tray', F: 'Single cores on a tray' };
export const method: Draw = ({ d }) => {
  const m = METHOD_TEXT[d.m] ? String(d.m) : 'B1';
  return (
    <Dg h={124} t={`Installation method ${m}`}>
      <Meth m={m} x={40} y={14} />
      <Tx x={160} y={42} s={22} a="start" b c={A}>Method {m}</Tx>
      <Tx x={160} y={66} a="start">{METHOD_TEXT[m]}</Tx>
      <Tx x={160} y={90} a="start" c={MU}>{m[0] === 'A' ? 'Heat is trapped: lowest rating' : m[0] === 'D' ? 'Depends on the soil' : m === 'E' || m === 'F' ? 'Air all around: highest rating' : 'Heat leaves through the wall'}</Tx>
    </Dg>
  );
};
export const methods: Draw = () => (
  <Dg h={268} t="All installation methods">
    {Object.keys(METHOD_TEXT).map((m, i) => <g key={m}><Meth m={m} x={7 + (i % 4) * 99} y={4 + Math.floor(i / 4) * 132} /><Tx x={52 + (i % 4) * 99} y={114 + Math.floor(i / 4) * 132} b c={A}>{m}</Tx></g>)}
  </Dg>
);

export const drop: Draw = ({ d }) => {
  const U = num(d.U, 230); const dV = num(d.dV, 6.9); const p = num(d.p, 3); const bad = p > 5;
  return (
    <Dg h={170} t="Voltage at the start and at the end of a cable">
      <Box x={6} y={46} w={66} h={66} c={A} /><Tx x={39} y={76} s={13}>Panel</Tx><Tx x={39} y={96} b>{q(U, 'V', 4)}</Tx>
      <W d="M72 64H328" c={L} flow /><W d="M72 96H328" c={N} flow />
      <Res x={200} y={64} c={L} /><Res x={200} y={96} c={N} />
      <Box x={328} y={46} w={66} h={66} c={bad ? BAD : A} /><Tx x={361} y={76} s={13}>Load</Tx><Tx x={361} y={96} b c={bad ? BAD : INK}>{q(U - dV, 'V', 4)}</Tx>
      <Tx x={200} y={32} b c={bad ? BAD : A}>{q(dV, 'V', 3)} lost in the cable ({fmt(p, 3)}%)</Tx>
      <Dim x1={76} y1={134} x2={324} y2={134} t="cable length" dy={20} />
    </Dg>
  );
};
export const load: Draw = ({ d }) => (
  <Dg h={140} t="Current from the supply through the breaker to the load">
    <Dot x={24} y={50} c={L} /><Tx x={24} y={32} b c={L}>L</Tx><Dot x={24} y={100} c={N} /><Tx x={24} y={124} b c={N}>N</Tx>
    <W d="M28 50H300V58M300 92V100H28" c={L} flow /><W d="M28 100H300" c={N} />
    <Brk x={76} y={50} />
    <Box x={262} y={54} w={76} h={42} c={A} /><Tx x={300} y={80} b>Load</Tx>
    <Ar x1={142} y1={34} x2={222} y2={34} /><Tx x={182} y={22} b c={A}>{d.I === undefined ? 'I' : q(num(d.I, 0), 'A', 3)}</Tx>
    <Tx x={150} y={80} c={MU}>{d.U === undefined ? 'U' : q(num(d.U, 0), 'V', 4)}</Tx>
  </Dg>
);
export const ohm: Draw = ({ d }) => (
  <Dg h={156} t="Simple circuit with voltage, current and resistance">
    <W d="M70 30H330V126H70Z" c={L} flow />
    <rect x={56} y={60} width={28} height={36} fill={BG} /><path d="M50 66H90M60 76H80M50 86H90" stroke={INK} strokeWidth={3} />
    <Tx x={104} y={82} a="start" b>U = {d.U === undefined ? '?' : q(num(d.U, 0), 'V', 4)}</Tx>
    <Res x={330} y={78} v c={A} /><Tx x={312} y={82} a="end" b>R = {d.R ? q(num(d.R, 0), 'Ω', 4) : '?'}</Tx>
    <Ar x1={160} y1={16} x2={240} y2={16} /><Tx x={200} y={52} b c={A}>I = {d.I === undefined ? '?' : q(num(d.I, 0), 'A', 4)}</Tx>
    <Tx x={200} y={148} s={13} c={MU}>U pushes, R holds back, I is what flows</Tx>
  </Dg>
);
export const triangle: Draw = ({ d }) => {
  const P = num(d.P, 80); const Q = Math.abs(num(d.Q, 60)); const S = Math.hypot(P, Q) || 1; const k = Math.min(210 / Math.max(P, 1e-12), 120 / Math.max(Q, 1e-12)); const w = clamp(P * k, 24, 210); const h = clamp(Q * k, 10, 120); const y = 150; const x = 40;
  const [a, b, c, u1, u2, u3] = d.z ? ['R', 'X', 'Z', 'Ω', 'Ω', 'Ω'] : ['P', 'Q', 'S', 'W', 'var', 'VA'];
  return (
    <Dg h={190} t={d.z ? 'Impedance triangle' : 'Power triangle'}>
      <path d={`M${x} ${y}H${x + w}V${y - h}Z`} fill={SOFT} stroke="none" />
      <W d={`M${x} ${y}H${x + w}`} c={OK} w={4} /><W d={`M${x + w} ${y}V${y - h}`} c={N} w={4} /><W d={`M${x} ${y}L${x + w} ${y - h}`} c={A} w={4} />
      <Tx x={x + w / 2} y={y + 24} b c={OK}>{a} = {q(P, u1, 3)}</Tx>
      <Tx x={x + w + 10} y={y - h / 2 + 5} a="start" b c={N}>{b} = {q(Q, u2, 3)}</Tx>
      <Tx x={x + 4} y={22} a="start" b c={A}>{c} = {q(num(d.S, S), u3, 3)}</Tx>
      <Tx x={x + 4} y={44} a="start" c={MU}>cosφ = {fmt(num(d.cos, P / S), 3)}</Tx>
      {w > 90 && h > 26 && <Tx x={x + 42} y={y - 6} s={13}>φ</Tx>}
    </Dg>
  );
};
export const pfc: Draw = ({ d }) => {
  const P = num(d.P, 30); const Q1 = num(d.Q1, 26); const Q2 = Math.min(num(d.Q2, 10), Q1); const w = 190; const h1 = clamp((Q1 / P) * w, 20, 120); const h2 = clamp((Q2 / Math.max(Q1, 1e-9)) * h1, 0, h1); const y = 150;
  return (
    <Dg h={184} t="Power triangle before and after the capacitor">
      <W d={`M30 ${y}H${30 + w}`} c={OK} w={4} /><Tx x={30 + w / 2} y={y + 22} b c={OK}>P (work)</Tx>
      <W d={`M30 ${y}L${30 + w} ${y - h1}`} c={BAD} dash="7 5" /><W d={`M30 ${y}L${30 + w} ${y - h2}`} c={A} w={4} />
      <W d={`M${30 + w} ${y}V${y - h2}`} c={N} w={4} /><W d={`M${30 + w} ${y - h2}V${y - h1}`} c={L} w={4} />
      <Tx x={42 + w} y={y - (h1 + h2) / 2 + 5} a="start" b c={L}>{d.Qc === undefined ? 'supplied by capacitor' : `capacitor ${q(num(d.Qc, 0), 'var', 3)}`}</Tx>
      <Tx x={42 + w} y={y - h2 / 2 + 5} a="start" c={N}>from the grid</Tx>
      <Tx x={34} y={20} a="start" c={BAD}>before{d.c1 ? `: cosφ ${fmt(num(d.c1, 0), 3)}` : ''}</Tx><Tx x={34} y={42} a="start" b c={A}>after{d.c2 ? `: cosφ ${fmt(num(d.c2, 0), 3)}` : ''}</Tx>
    </Dg>
  );
};
const Star = ({ x, y, on = true }: { x: number; y: number; on?: boolean }) => (
  <g opacity={on ? 1 : 0.3}>
    <W d={`M${x} ${y}V${y - 46}`} c={L} /><W d={`M${x} ${y}L${x - 46} ${y + 32}`} c={L2} /><W d={`M${x} ${y}L${x + 46} ${y + 32}`} c={L3} />
    <Res x={x} y={y - 26} v c={L} len={28} />
    {[[-24, 16.5, -35, L2], [24, 16.5, 35, L3]].map(([a, b, r, c]) => <rect key={String(a)} x={-14} y={-9} width={28} height={18} transform={`translate(${x + Number(a)} ${y + Number(b)}) rotate(${r})`} fill={BG} stroke={String(c)} strokeWidth={2} />)}
    <Dot x={x} y={y} /><Dot x={x} y={y - 48} c={L} /><Dot x={x - 47} y={y + 33} c={L2} /><Dot x={x + 47} y={y + 33} c={L3} />
  </g>
);
const Delta = ({ x, y, on = true }: { x: number; y: number; on?: boolean }) => (
  <g opacity={on ? 1 : 0.3}>
    <W d={`M${x} ${y - 48}L${x - 52} ${y + 33}H${x + 52}Z`} />
    {[[-26, -7, -57, L], [26, -7, 57, L3], [0, 33, 0, L2]].map(([a, b, r, c]) => <rect key={String(a)} x={-16} y={-9} width={32} height={18} transform={`translate(${x + Number(a)} ${y + Number(b)}) rotate(${r})`} fill={BG} stroke={String(c)} strokeWidth={2} />)}
    <Dot x={x} y={y - 48} c={L} /><Dot x={x - 52} y={y + 33} c={L2} /><Dot x={x + 52} y={y + 33} c={L3} />
  </g>
);
export const stardelta: Draw = ({ d }) => (
  <Dg h={184} t="Star and delta connection">
    <Star x={95} y={72} on={d.con !== 'D'} /><Delta x={305} y={72} on={d.con !== 'Y'} />
    <Tx x={95} y={138} b c={d.con === 'D' ? MU : A}>Star (Y)</Tx><Tx x={95} y={158} s={13} c={MU}>coil gets U ÷ 1.73</Tx><Tx x={95} y={176} s={13} c={MU}>line current = coil current</Tx>
    <Tx x={305} y={138} b c={d.con === 'Y' ? MU : A}>Delta (Δ)</Tx><Tx x={305} y={158} s={13} c={MU}>coil gets full U</Tx><Tx x={305} y={176} s={13} c={MU}>line = 1.73 × coil current</Tx>
  </Dg>
);
export const busbar: Draw = ({ d }) => {
  const w = num(d.w, 40); const t = num(d.t, 5); const k = Math.min(2.4, 100 / w); const h = clamp(w * k, 24, 100); const b = clamp(t * k, 5, 40);
  return (
    <Dg h={160} t="Copper busbars on edge">
      {[0, 1, 2].map((i) => <g key={i}><rect x={60 + i * 74} y={122 - h} width={b} height={h} fill="#c8763a" stroke={[L, L2, L3][i]} strokeWidth={2} /><rect x={52 + i * 74} y={122} width={b + 16} height={12} fill={MU} /></g>)}
      <path d="M36 135H270" stroke={LN} strokeWidth={3} />
      <Dim x1={60 + 148 + b + 14} y1={122 - h} x2={60 + 148 + b + 14} y2={122} t={`${fmt(w)} mm`} dx={34} dy={5} />
      <Tx x={60 + 148 + b / 2} y={122 - h - 8} s={13} c={MU}>{fmt(t)} mm</Tx>
      <Tx x={150} y={154} s={13} c={MU}>on edge: air cools both sides</Tx>
    </Dg>
  );
};
export const conduit: Draw = ({ d }) => {
  const Dm = num(d.D, 20.4); const groups: [number, number][] = Array.isArray(d.w) ? d.w : [[3, 3.4], [2, 2.8]]; const R = 78; const k = R / (Dm / 2); const cx = 110; const cy = 92;
  const put: { x: number; y: number; r: number; g: number }[] = []; let left = 0;
  groups.forEach(([cnt, dia], g) => {
    for (let i = 0; i < Math.min(cnt, 60); i++) {
      const r = (dia / 2) * k; let best: { x: number; y: number } | null = null; const st = Math.max(2, r / 4);
      for (let y = cy + R - r; y >= cy - R + r && !best; y -= st) for (let x = 0; x <= R; x += st) { const hit = [cx - x, cx + x].find((px) => Math.hypot(px - cx, y - cy) + r <= R && put.every((p) => Math.hypot(p.x - px, p.y - y) >= p.r + r - 0.4)); if (hit !== undefined) { best = { x: hit, y }; break; } }
      if (best) put.push({ ...best, r, g }); else left++;
    }
  });
  const fill = groups.reduce((s, [c, dia]) => s + c * dia * dia, 0) / (Dm * Dm);
  return (
    <Dg h={184} t="Cross-section of the conduit with the wires inside">
      <circle cx={cx} cy={cy} r={R + 4} fill={BG} stroke={MU} strokeWidth={7} />
      {put.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r={p.r - 0.6} fill={p.g ? N : L} opacity={0.85} /><circle cx={p.x} cy={p.y} r={p.r * 0.5} fill="#c8763a" /></g>)}
      <Tx x={214} y={62} a="start" s={26} b c={A}>{fmt(fill * 100, 3)}%</Tx><Tx x={214} y={84} a="start">of the conduit is filled</Tx>
      <Tx x={214} y={112} a="start" c={MU}>inside Ø {fmt(Dm, 3)} mm</Tx><Tx x={214} y={134} a="start" c={left ? BAD : MU}>{left ? `${left} wires do not fit` : 'drawn to scale'}</Tx>
    </Dg>
  );
};
export const trunking: Draw = ({ d }) => {
  const p = num(d.p, 38); const h = clamp(p, 0, 100) * 0.92;
  return (
    <Dg h={140} t="Trunking cross-section and how full it is">
      <Box x={40} y={24} w={190} h={96} c={MU} sw={4} /><path d="M34 22H236" stroke={A} strokeWidth={5} />
      <rect x={43} y={118 - h} width={184} height={h} fill={p > 50 ? BAD : L} opacity={0.35} />
      {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={58 + (i % 7) * 26} cy={108 - Math.floor(i / 7) * 22} r={9} fill={[L, L2, L3, N][i % 4]} opacity={h > 14 + Math.floor(i / 7) * 22 ? 1 : 0} />)}
      <path d="M36 72H234" stroke={BAD} strokeWidth={2} strokeDasharray="6 5" /><Tx x={246} y={77} a="start" c={MU}>half full</Tx>
      <Tx x={246} y={44} a="start" s={24} b c={p > 50 ? BAD : A}>{fmt(p, 3)}%</Tx>
    </Dg>
  );
};
export const earthfault: Draw = () => (
  <Dg h={184} t="Path of the current during an earth fault">
    <Coil x={40} y={40} v n={5} c={A} /><Tx x={58} y={82} s={13} a="start" c={MU}>source</Tx>
    <W d="M40 40V30H300V62" c={BAD} flow /><Brk x={86} y={30} /><Tx x={106} y={58} s={13} c={MU}>breaker</Tx>
    <W d="M40 110V122H300V108" c={E} flow />
    <Box x={262} y={56} w={104} h={56} c={INK} /><Tx x={330} y={90} s={13}>machine</Tx>
    <path d="M300 60l-8 12h12l-9 14" stroke={BAD} strokeWidth={3} fill="none" className="dg-pulse" /><Tx x={314} y={48} a="start" b c={BAD}>fault</Tx>
    <Tx x={170} y={20} s={13} c={BAD}>phase wire</Tx><Tx x={170} y={142} s={13} c={E}>earth wire back to the source</Tx>
    <Gnd x={40} y={122} /><Tx x={200} y={174} c={MU}>Low loop resistance = big current = fast trip</Tx>
  </Dg>
);
export const wire: Draw = ({ d }) => (
  <Dg h={130} t="Wire with length and cross-section">
    <path d="M40 40H330A14 24 0 0 1 330 88H40Z" fill={L} opacity={0.35} /><path d="M40 40H330M40 88H330" stroke={L} strokeWidth={2} />
    <ellipse cx={40} cy={64} rx={14} ry={24} fill={BG} stroke={L} strokeWidth={2} /><ellipse cx={40} cy={64} rx={9} ry={16} fill="#c8763a" />
    <path d="M330 40A14 24 0 0 1 330 88" fill="none" stroke={L} strokeWidth={2} /><path d="M330 50H366A8 14 0 0 1 366 78H330" fill="#c8763a" />
    <Dim x1={44} y1={108} x2={326} y2={108} t="length L" dy={18} /><Tx x={40} y={28} b c={A}>area S</Tx>
    <Tx x={190} y={70} s={16} b>{d.R === undefined ? 'thicker = less resistance' : `R = ${q(num(d.R, 0), 'Ω', 3)}`}</Tx>
  </Dg>
);
export const meter: Draw = () => (
  <Dg h={140} t="Energy meter between the grid and the house">
    <W d="M14 70H140" c={L} flow /><Box x={140} y={18} w={110} h={104} c={A} /><Box x={154} y={32} w={82} h={30} c={LN} f={SOFT} /><Tx x={195} y={53} s={17} b>04821</Tx>
    <ellipse className="dg-pulse" cx={195} cy={84} rx={34} ry={6} fill="none" stroke={L} strokeWidth={3} /><Tx x={195} y={112} s={13} c={MU}>kWh</Tx>
    <W d="M250 70H300" c={L} flow /><House x={300} y={40} /><Tx x={64} y={52} s={13} c={MU}>grid</Tx><Tx x={340} y={90} s={13}>loads</Tx>
  </Dg>
);
export const transformer: Draw = ({ d }) => (
  <Dg h={170} t="Transformer with primary and secondary windings">
    <path d="M130 20H270V146H130Z M164 52H236V114H164Z" fillRule="evenodd" fill={LN} opacity={0.6} />
    {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M122 ${50 + i * 11}q26 8 50 0`} stroke={L} strokeWidth={4} fill="none" />)}
    {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M228 ${58 + i * 16}q26 8 50 0`} stroke={N} strokeWidth={5} fill="none" />)}
    <W d="M20 50H122M20 118H122" c={L} /><W d="M278 58H380M278 108H380" c={N} />
    <path className="dg-flow" d="M147 36H253V130H147Z" stroke={A} strokeWidth={3} fill="none" />
    <Tx x={60} y={88} b c={L}>{d.U1 === undefined ? 'U1, N1' : q(num(d.U1, 0), 'V', 4)}</Tx><Tx x={340} y={88} b c={N}>{d.U2 === undefined ? 'U2, N2' : q(num(d.U2, 0), 'V', 4)}</Tx>
    <Tx x={200} y={164} s={13} c={MU}>magnetic field links both coils</Tx>
  </Dg>
);
export const generator: Draw = () => (
  <Dg h={150} t="Generator feeding running loads and a starting motor">
    <Mot x={60} y={72} r={32} t="G" spin /><W d="M92 72H170M170 30V120M170 30H250M170 72H250M170 120H250" c={L} flow />
    <Tx x={262} y={35} a="start">Lights and sockets</Tx><Tx x={262} y={77} a="start">Running motors</Tx><Tx x={262} y={118} a="start" b c={BAD}>Largest motor start</Tx><Tx x={262} y={136} a="start" s={13} c={MU}>5 to 8 times its current</Tx>
    <Tx x={60} y={134} s={13} c={MU}>covers all three</Tx>
  </Dg>
);
export const battery: Draw = () => (
  <Dg h={140} t="Battery, inverter and load">
    <Box x={14} y={38} w={96} h={66} c={A} /><rect x={28} y={28} width={16} height={10} fill={MU} /><rect x={80} y={28} width={16} height={10} fill={BAD} /><Tx x={62} y={68} b>Battery</Tx><Tx x={62} y={90} s={13} c={MU}>V × Ah = Wh</Tx>
    <W d="M110 56H166" c={BAD} flow /><W d="M110 88H166" c={INK} /><Box x={166} y={38} w={86} h={66} c={A} /><Tx x={209} y={68} b>Inverter</Tx><Tx x={209} y={90} s={13} c={MU}>some loss</Tx>
    <W d="M252 72H306" c={L} flow /><Box x={306} y={38} w={80} h={66} c={LN} /><Tx x={346} y={77} b>Loads</Tx><Tx x={200} y={130} s={13} c={MU}>never empty a battery completely</Tx>
  </Dg>
);
export const solar: Draw = ({ d }) => {
  const nP = clamp(Math.round(num(d.N, 8)), 1, 10);
  return (
    <Dg h={176} t="Solar panels, inverter, meter and house">
      <circle cx={362} cy={30} r={15} fill={A} /><path d="M362 5v-4M362 59v-4M337 30h-4M391 30h-4M344 12l-3 -3M344 48l-3 3" stroke={A} strokeWidth={3} strokeLinecap="round" />
      {Array.from({ length: nP }, (_, i) => <g key={i} transform={`translate(${14 + (i % 5) * 60} ${8 + Math.floor(i / 5) * 40})`}><path d="M8 0H56L48 34H0Z" fill="var(--neutral)" opacity={0.35} stroke={N} strokeWidth={2} /><path d="M24 0L16 34M40 0L32 34M4 17H52" stroke={N} strokeWidth={1} /></g>)}
      <W d="M40 84V132H70" c={BAD} flow /><Box x={70} y={108} w={88} h={48} c={A} /><Tx x={114} y={137} b>Inverter</Tx>
      <W d="M158 132H198" c={L} flow /><Box x={198} y={108} w={64} h={48} c={LN} /><Tx x={230} y={137} s={13}>Meter</Tx><W d="M262 132H304" c={L} flow /><House x={304} y={104} w={84} h={56} /><Tx x={346} y={150} s={13}>House</Tx>
      <Tx x={114} y={172} s={13} c={MU}>DC in, AC out</Tx>
    </Dg>
  );
};
export const lighting: Draw = ({ d }) => {
  const r = clamp(Math.round(num(d.rows, 2)), 1, 8); const p = clamp(Math.round(num(d.per, 3)), 1, 12);
  return (
    <Dg h={190} t="Plan of the room with evenly spaced lights">
      <Box x={30} y={12} w={340} h={146} c={MU} sw={3} />
      {Array.from({ length: r * p }, (_, i) => { const x = 30 + (340 * ((i % p) + 0.5)) / p; const y = 12 + (146 * (Math.floor(i / p) + 0.5)) / r; return <g key={i}><circle cx={x} cy={y} r={Math.min(150 / p, 66 / r)} fill={A} opacity={0.14} /><circle cx={x} cy={y} r={Math.min(8, 60 / Math.max(r, p) + 2)} fill={A} /></g>; })}
      <Tx x={200} y={182} s={13} c={MU}>{r} × {p}: wall gap is half the gap between lights</Tx>
    </Dg>
  );
};
export const pump: Draw = () => (
  <Dg h={210} t="Pump lifting water from a well to a tank">
    <path d="M10 150H390" stroke={E} strokeWidth={3} /><rect x={60} y={150} width={70} height={54} fill={N} opacity={0.3} /><path d="M60 150V206M130 150V206" stroke={MU} strokeWidth={3} />
    <W d="M95 196V130H170" c={N} flow w={4} /><Mot x={196} y={130} r={24} spin /><W d="M220 130H300V34" c={N} flow w={4} />
    <Box x={262} y={16} w={100} h={48} c={N} /><rect x={264} y={34} width={96} height={28} fill={N} opacity={0.35} /><Tx x={312} y={54} s={13}>Tank</Tx>
    <Dim x1={28} y1={34} x2={28} y2={186} t="head H" dx={34} dy={0} /><Tx x={196} y={92} s={13} c={MU}>flow Q</Tx>
  </Dg>
);
export const ev: Draw = () => (
  <Dg h={150} t="Wall box charging an electric car">
    <W d="M10 40H60" c={L} flow /><Box x={60} y={14} w={62} h={88} c={A} /><circle className="dg-pulse" cx={91} cy={36} r={8} fill={OK} /><Tx x={91} y={72} s={13}>Wall</Tx><Tx x={91} y={88} s={13}>box</Tx>
    <W d="M122 60C150 120 172 110 196 84" c={L} flow w={4} />
    <path d="M190 104V80Q192 70 210 66L236 40H312L346 66Q382 70 386 86V104Z" fill={BG} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" /><path d="M246 46H272V66H226ZM280 46H308L330 66H280Z" fill={N} opacity={0.35} />
    <circle cx={232} cy={106} r={16} fill={BG} stroke={INK} strokeWidth={4} /><circle cx={346} cy={106} r={16} fill={BG} stroke={INK} strokeWidth={4} />
    <Box x={258} y={78} w={62} h={18} c={OK} /><rect x={261} y={81} width={38} height={12} fill={OK} opacity={0.6} /><Tx x={91} y={128} s={13} c={MU}>own circuit,</Tx><Tx x={91} y={144} s={13} c={MU}>own RCD</Tx>
  </Dg>
);
export const shortcircuit: Draw = ({ d }) => {
  const pts: [number, number][] = Array.isArray(d.pts) && d.pts.length ? d.pts : [[0, 16000], [10, 11000], [20, 8000], [30, 6200], [40, 5000]]; const top = Math.max(...pts.map((p) => p[1])); const len = Math.max(pts[pts.length - 1][0], 1e-9); const one = pts.length < 2;
  const X = (m: number) => 60 + (m / len) * 300; const Y = (i: number) => 178 - (i / top) * 92;
  return (
    <Dg h={214} t="Short-circuit current falls with distance from the transformer">
      <circle cx={30} cy={34} r={13} fill="none" stroke={A} strokeWidth={2.5} /><circle cx={46} cy={34} r={13} fill="none" stroke={A} strokeWidth={2.5} /><W d="M59 34H360" c={L} flow /><Box x={70} y={18} w={20} h={32} c={INK} /><Tx x={80} y={14} s={13} c={MU}>panel</Tx>
      <path className="dg-pulse" d="M362 18l-9 15h13l-10 17" stroke={BAD} strokeWidth={3.5} fill="none" /><Tx x={345} y={64} a="end" s={13} c={BAD}>fault here</Tx>
      {one ? <Tx x={200} y={130} s={26} b c={BAD}>{q(num(d.Ik, top), 'A', 3)}</Tx> : (
        <>
          <Axes x={60} y={178} w={310} h={92} xl={`distance, up to ${fmt(len, 3)} m`} yl="" />
          <path d={pts.map(([m, i], k) => `${k ? 'L' : 'M'}${X(m)} ${Y(i)}`).join('')} stroke={BAD} strokeWidth={3.5} fill="none" />
          <Dot x={X(0)} y={Y(pts[0][1])} c={BAD} /><Dot x={X(len)} y={Y(pts[pts.length - 1][1])} c={BAD} />
          <Tx x={X(0) + 10} y={Y(pts[0][1]) - 6} a="start" b>{q(pts[0][1], 'A', 3)}</Tx><Tx x={X(len) + 6} y={Y(pts[pts.length - 1][1]) - 12} a="end" b>{q(pts[pts.length - 1][1], 'A', 3)}</Tx>
        </>
      )}
      {one && <Tx x={200} y={160} s={13} c={MU}>the closer to the transformer, the higher</Tx>}
    </Dg>
  );
};
export const tripcurve: Draw = ({ d }) => {
  const cv = CURVES[d.cv] ? String(d.cv) : 'C'; const In = num(d.In, 0); const m = In ? num(d.I, 0) / In : 0;
  const X = (k: number) => 56 + (Math.log10(k) / Math.log10(30)) * 316; const Y = (t: number) => 210 - ((Math.log10(clamp(t, 0.01, 7200)) + 2) / (Math.log10(7200) + 2)) * 186;
  const ks = Array.from({ length: 70 }, (_, i) => 1.13 * (30 / 1.13) ** (i / 69)); const hi = ks.map((k) => [X(k), Y(tripTime(k, cv).max)]); const lo = ks.map((k) => [X(k), Y(tripTime(k, cv).min)]);
  const Z = (a: number[][]) => a.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
  return (
    <Dg h={252} t={`Tripping curve ${cv}`}>
      {[1, 2, 3, 5, 10, 20].map((k) => <g key={k}><path d={`M${X(k)} 24V210`} stroke="var(--line)" /><Tx x={X(k)} y={226} s={12} c={MU}>{k}</Tx></g>)}
      {([[0.01, '10 ms'], [0.1, '0.1 s'], [1, '1 s'], [60, '1 min'], [3600, '1 h']] as [number, string][]).map(([t, l]) => <g key={l}><path d={`M56 ${Y(t)}H372`} stroke="var(--line)" /><Tx x={50} y={Y(t) + 4} s={12} a="end" c={MU}>{l}</Tx></g>)}
      <path d={`M${Z(hi)}L${Z([...lo].reverse())}Z`} fill={A} opacity={0.3} stroke={A} strokeWidth={2} />
      <path d="M56 24V210H372" stroke={LN} strokeWidth={2} fill="none" /><Tx x={372} y={246} s={13} a="end" c={MU}>times the breaker rating</Tx>
      <Tx x={366} y={44} a="end" s={20} b c={A}>Curve {cv}</Tx>
      {m > 1 && (() => { const x = X(clamp(m, 1, 30)); return <g><path d={`M${x} 24V210`} stroke={BAD} strokeWidth={2.5} strokeDasharray="6 4" /><Tx x={x > 280 ? x - 6 : x + 6} y={x > 210 ? 66 : 40} a={x > 280 ? 'end' : 'start'} b c={BAD}>{fmt(m, 3)} × In</Tx></g>; })()}
    </Dg>
  );
};
export const k2s2: Draw = ({ d }) => {
  const e = num(d.e, 3.6e6); const w = num(d.w, 1.32e6); const k = 200 / Math.max(e, w, 1e-9); const ok = e <= w;
  return (
    <Dg h={108} t="Fault energy compared with what the cable can take">
      <Bar y={8} w={Math.max(3, e * k)} c={ok ? OK : BAD} t="Fault  I²t" v={fmt(e, 2).replace(/\^\{(.*)\}/, 'E$1')} /><Bar y={44} w={Math.max(3, w * k)} c={N} t="Cable  K²S²" v={fmt(w, 2).replace(/\^\{(.*)\}/, 'E$1')} />
      <Tx x={200} y={98} b c={ok ? OK : BAD}>{ok ? 'The cable survives' : 'The cable burns before the breaker opens'}</Tx>
    </Dg>
  );
};
export const rcd: Draw = ({ d }) => (
  <Dg h={210} t="RCD compares the current going out and coming back">
    <Tx x={16} y={46} b c={L}>L</Tx><Tx x={16} y={86} b c={N}>N</Tx><W d="M28 40H300" c={L} flow /><W d="M300 80H28" c={N} />
    <ellipse cx={130} cy={60} rx={20} ry={42} fill="none" stroke={A} strokeWidth={6} /><Tx x={130} y={122} s={13} c={A}>RCD ring</Tx>
    <Box x={270} y={26} w={84} h={70} c={INK} /><Tx x={312} y={66} s={13}>machine</Tx>
    <path className="dg-pulse" d="M326 92l-6 10h9l-6 10" stroke={BAD} strokeWidth={3} fill="none" /><W d="M300 96V150" c={E} flow /><Gnd x={300} y={150} /><path d="M10 172H270M330 172H390" stroke={LN} strokeWidth={3} />
    <Person x={374} y={104} /><Tx x={284} y={136} a="end" c={E}>{d.R === undefined ? 'leak to earth' : `earth ${q(num(d.R, 0), 'Ω', 3)}`}</Tx>
    {d.Ut !== undefined && <Tx x={284} y={156} a="end" b c={num(d.Ut, 0) > 50 ? BAD : OK}>touch voltage {q(num(d.Ut, 0), 'V', 3)}</Tx>}
    <Tx x={200} y={202} s={13} c={MU}>Out and back differ? Something leaks: it trips</Tx>
  </Dg>
);
export const neutral: Draw = ({ d }) => {
  const v = [num(d.a, 30), num(d.b, 20), num(d.c, 10)]; const k = 74 / Math.max(...v, 1e-9); const cx = 120; const cy = 108; const ang = [-90, 30, 150]; const p = v.map((x, i) => [cx + x * k * Math.cos((ang[i] * Math.PI) / 180), cy + x * k * Math.sin((ang[i] * Math.PI) / 180)]);
  const nx = p.reduce((s, q1) => s + q1[0] - cx, 0); const ny = p.reduce((s, q1) => s + q1[1] - cy, 0); const Nn = num(d.N, Math.hypot(nx, ny) / k);
  return (
    <Dg h={196} t="Three phase currents and the current left in the neutral">
      <circle cx={cx} cy={cy} r={76} fill="none" stroke="var(--line)" strokeWidth={2} />
      {p.map(([x, y], i) => v[i] > 0 && <Ar key={i} x1={cx} y1={cy} x2={x} y2={y} c={[L, L2, L3][i]} w={4} />)}
      {Math.hypot(nx, ny) > 4 && <Ar x1={cx} y1={cy} x2={cx + nx} y2={cy + ny} c={N} w={4} />}
      {v.map((x, i) => <Tx key={i} x={228} y={52 + i * 26} a="start" b c={[L, L2, L3][i]}>L{i + 1}   {q(x, 'A', 3)}</Tx>)}
      <Tx x={228} y={142} a="start" s={18} b c={N}>N   {q(Nn, 'A', 3)}</Tx><Tx x={228} y={166} a="start" s={13} c={MU}>equal loads cancel out</Tx>
    </Dg>
  );
};
export const earthrod: Draw = ({ d }) => {
  const c = clamp(Math.round(num(d.N, 1)), 1, 6);
  return (
    <Dg h={190} t="Earth rods in the ground">
      <rect x={0} y={60} width={400} height={130} fill={L2} opacity={0.2} /><path d="M0 60H400" stroke={E} strokeWidth={3} /><House x={16} y={10} w={64} h={50} />
      <W d={`M62 44V72H${110 + (c - 1) * 54}`} c={E} flow />
      {Array.from({ length: c }, (_, i) => { const x = 110 + i * 54; return <g key={i}><rect x={x - 4} y={66} width={8} height={88} fill="#c8763a" /><path d={`M${x - 4} 154h8l-4 9z`} fill="#c8763a" />{(c < 3 ? [16, 24] : [16]).map((r) => <path key={r} d={`M${x - r} 72V${118}A${r} ${r} 0 0 0 ${x + r} 118V72`} fill="none" stroke={L} strokeWidth={1.5} strokeDasharray="4 5" opacity={0.7} />)}</g>; })}
      <Dim x1={378} y1={64} x2={378} y2={160} t="rod L" dx={-28} dy={4} /><Tx x={200} y={184} s={13} c={MU}>{c > 1 ? 'keep rods at least one rod length apart' : 'deeper, wetter soil works better'}</Tx>
    </Dg>
  );
};
export const fuse: Draw = () => (
  <Dg h={120} t="A fuse element that melts">
    <W d="M20 56H90M310 56H380" c={L} /><rect x={90} y={34} width={24} height={44} fill={MU} /><rect x={286} y={34} width={24} height={44} fill={MU} /><rect x={114} y={38} width={172} height={36} fill={N} opacity={0.15} stroke={LN} strokeWidth={2} />
    <path d="M114 56H186M214 56H286" stroke="#c8763a" strokeWidth={4} /><path className="dg-pulse" d="M190 56l6 -10l4 18l6 -14l5 8" stroke={BAD} strokeWidth={3} fill="none" /><Tx x={200} y={104} s={13} c={MU}>too much current heats the wire until it melts</Tx>
  </Dg>
);
export const insulation: Draw = () => (
  <Dg h={150} t="Insulation test with a megger">
    <Box x={14} y={34} w={100} h={74} c={A} /><Box x={26} y={44} w={76} h={26} c={LN} f={SOFT} /><Tx x={64} y={62} b>MΩ</Tx><Tx x={64} y={92} s={13} c={MU}>500 V DC</Tx>
    <W d="M114 50H200" c={BAD} /><W d="M114 94H160V120H300V92" c={E} />
    <rect x={200} y={30} width={180} height={62} rx={30} fill={LN} opacity={0.5} /><rect x={196} y={46} width={190} height={14} fill="#c8763a" /><path className="dg-pulse" d="M300 62V88M280 62V88M320 62V88" stroke={BAD} strokeWidth={2} strokeDasharray="3 4" />
    <Tx x={290} y={24} s={13} c={MU}>cable</Tx><Tx x={200} y={142} s={13} c={MU}>a tiny leak through the insulation is measured</Tx>
  </Dg>
);
export const motorflow: Draw = ({ d }) => {
  const P = num(d.P, 7.5e3); const I = Math.max(num(d.Pin, 8.4e3), P * 1.0001); const eff = P / I; const h = 70; const o1 = h * clamp(eff, 0.1, 0.98);
  return (
    <Dg h={156} t="Power in, losses and power at the shaft">
      <path d={`M10 40H200L300 40V${40 + o1}H200V${40 + h}H10Z`} fill={OK} opacity={0.3} /><path d={`M200 ${40 + o1}V${40 + h}Q200 ${40 + h + 10} 214 130H240Q${226} ${40 + h} 226 ${40 + o1}Z`} fill={BAD} opacity={0.5} />
      <Mot x={332} y={40 + o1 / 2} r={28} spin /><Tx x={90} y={72} b>{q(I, 'W', 3)}</Tx><Tx x={90} y={92} s={13} c={MU}>from the grid</Tx><Tx x={250} y={30} b c={OK}>{q(P, 'W', 3)} at the shaft</Tx>
      <Tx x={250} y={138} a="start" c={BAD}>{q(I - P, 'W', 3)} lost as heat</Tx><Tx x={90} y={138} s={13} c={MU}>efficiency {fmt(eff * 100, 3)}%</Tx>
    </Dg>
  );
};
export const torque: Draw = ({ d }) => {
  const sn = clamp(num(d.s, 0.033), 0.001, 1); const k = clamp(num(d.k, 2.5), 1.05, 5); const sb = sn * (k + Math.sqrt(k * k - 1)); const T = (s: number) => (s <= 0 ? 0 : (2 * k) / (s / sb + sb / s)); const h = 120 / k;
  return (
    <Dg h={208} t="Motor torque against speed">
      <Axes x={40} y={162} w={330} h={130} xl="speed" yl="torque" />
      <path d={plot((u) => T(1 - u), 40, 162, 310, h)} stroke={A} strokeWidth={3.5} fill="none" /><path d={`M40 ${162 - h}H350`} stroke={L} strokeWidth={2} strokeDasharray="6 5" />
      <Dot x={40 + 310 * (1 - sn)} y={162 - h} c={OK} r={6} /><Dot x={40 + 310 * clamp(1 - sb, 0, 1)} y={162 - (sb <= 1 ? 120 : T(1) * h)} c={BAD} r={5} />
      <Tx x={clamp(40 + 310 * (1 - sb), 80, 300)} y={30} s={13} c={BAD}>breakdown {fmt(k, 3)} × Tn</Tx><Tx x={150} y={162 - h + 18} s={13} c={L}>rated torque</Tx><Tx x={332} y={162 - h + 24} a="end" s={13} c={OK}>works here</Tx><Tx x={40} y={182} a="start" s={13} c={MU}>0</Tx>
    </Dg>
  );
};
export const starters: Draw = ({ d }) => {
  const c: [string, string, (t: number) => number, string][] = [['dol', 'Direct', (t) => (t < 0.55 ? 7 - t * 1.2 : 1 + 5.34 * Math.exp(-(t - 0.55) * 22)), BAD], ['yd', 'Star-delta', (t) => (t < 0.55 ? 2.33 - t * 0.5 : t < 0.6 ? 4.6 : 1 + 3.6 * Math.exp(-(t - 0.6) * 26)), L], ['at', 'Autotransf.', (t) => (t < 0.5 ? 2.96 - t * 0.6 : 1 + 3 * Math.exp(-(t - 0.5) * 20)), L3], ['ss', 'Soft starter', (t) => (t < 0.7 ? Math.min(3, 0.6 + t * 9) : 1 + 2 * Math.exp(-(t - 0.7) * 24)), N], ['vfd', 'Inverter', (t) => Math.min(1.1, 0.4 + t), OK]];
  const on = c.some((x) => x[0] === d.m) ? d.m : null;
  return (
    <Dg h={206} t="Starting current of each kind of starter">
      <Axes x={40} y={160} w={240} h={132} xl="time" yl="current (× In)" />
      {[1, 3, 5, 7].map((v) => <g key={v}><path d={`M40 ${160 - v * 18}H280`} stroke="var(--line)" /><Tx x={32} y={164 - v * 18} s={12} a="end" c={MU}>{v}</Tx></g>)}
      {c.map(([id, name, fn, col], i) => <g key={id} opacity={on && on !== id ? 0.35 : 1}><path d={plot(fn, 40, 160, 240, 18, 160)} stroke={col} strokeWidth={on === id ? 5 : 3} fill="none" /><path d={`M294 ${42 + i * 25}h18`} stroke={col} strokeWidth={4} /><Tx x={318} y={47 + i * 25} a="start" s={13} b={on === id}>{name}</Tx></g>)}
    </Dg>
  );
};
export const steinmetz: Draw = ({ d }) => (
  <Dg h={196} t="Three-phase motor on a single-phase supply with a capacitor">
    <Tx x={18} y={35} b c={L}>L</Tx><Tx x={18} y={155} b c={N}>N</Tx><W d="M28 30H200V46" c={L} flow /><W d="M28 150H130" c={N} flow /><W d="M200 30H306V88M306 118V150H270" c={A} /><Cap x={306} y={103} v c={A} /><Tx x={328} y={100} a="start" s={13} b c={A}>run</Tx><Tx x={328} y={116} a="start" s={13} b c={A}>capacitor</Tx>
    {d.con === 'Y' ? <><W d="M200 46V100L130 150M200 100L270 150" /><Dot x={200} y={100} /></> : <W d="M200 46L130 150H270Z" />}
    <Dot x={200} y={46} c={L} f={BG} r={6} /><Dot x={130} y={150} c={N} f={BG} r={6} /><Dot x={270} y={150} c={A} f={BG} r={6} /><Tx x={180} y={50} a="end" s={13}>U1</Tx><Tx x={130} y={174} s={13}>V1</Tx><Tx x={270} y={174} s={13}>W1</Tx>
    <Tx x={200} y={192} s={13} c={MU}>{d.con === 'Y' ? 'star' : 'delta'}: move the capacitor to L or N to reverse</Tx>
  </Dg>
);
export const pulley: Draw = ({ d }) => {
  const a = num(d.d1, 100); const b = num(d.d2, 200); const k = 62 / Math.max(a, b, 1e-9); const r1 = clamp(a * k, 14, 62); const r2 = clamp(b * k, 14, 62);
  return (
    <Dg h={168} t="Two pulleys and a belt">
      <path d={`M90 ${74 - r1}L300 ${74 - r2}M90 ${74 + r1}L300 ${74 + r2}`} stroke={MU} strokeWidth={4} /><path className="dg-flow" d={`M90 ${74 - r1}L300 ${74 - r2}`} stroke={A} strokeWidth={4} />
      {[[90, r1], [300, r2]].map(([x, r]) => <g key={x}><circle cx={x} cy={74} r={r} fill={BG} stroke={A} strokeWidth={4} /><path className="dg-spin" d={`M${x - r + 5} 74H${x + r - 5}M${x} ${74 - r + 5}V${74 + r - 5}`} stroke={LN} strokeWidth={3} /><Dot x={x} y={74} r={5} /></g>)}
      <Tx x={90} y={160} s={13}>motor{d.d1 ? ` Ø ${fmt(a, 3)}` : ''}</Tx><Tx x={300} y={160} s={13}>machine{d.d2 ? ` Ø ${fmt(b, 3)}` : ''}</Tx><Tx x={195} y={160} s={13} c={MU}>same belt</Tx>
    </Dg>
  );
};

/* ---------- drawings for the tables ---------- */
const sys = (title: string, note: string, o: { pen?: boolean; split?: boolean; rod?: boolean; iso?: boolean }): Draw => () => (
  <Dg h={222} t={title}>
    <Tx x={8} y={22} a="start" s={20} b c={A}>{title}</Tx><Tx x={392} y={20} a="end" s={13} c={MU}>{note}</Tx>
    {[50, 68, 86].map((y, i) => <g key={y}><Coil x={24} y={y} n={3} s={12} c={[L, L2, L3][i]} /><W d={`M60 ${y}H384`} c={[L, L2, L3][i]} /><Tx x={376} y={y - 4} s={12} c={[L, L2, L3][i]}>L{i + 1}</Tx></g>)}
    <W d={`M24 50V116H${o.pen ? 384 : o.split ? 200 : 384}`} c={o.pen || o.split ? E : N} w={o.pen || o.split ? 3.5 : 2.5} />
    {o.split && <><W d="M200 116H384" c={N} /><W d="M200 116V136H384" c={E} /><Dot x={200} y={116} c={E} /><Tx x={112} y={110} s={12} c={E}>PEN</Tx><Tx x={376} y={132} s={12} c={E}>PE</Tx><Tx x={376} y={112} s={12} c={N}>N</Tx></>}
    {o.pen && <Tx x={376} y={112} s={12} c={E}>PEN</Tx>}
    {!o.pen && !o.split && <Tx x={376} y={112} s={12} c={N}>N</Tx>}
    {!o.pen && !o.split && !o.rod && <><W d="M24 116V136H384" c={E} /><Tx x={376} y={132} s={12} c={E}>PE</Tx></>}
    {o.iso ? <><W d="M24 116V130M24 154V170" c={E} /><Res x={24} y={142} v c={MU} len={24} /><Gnd x={24} y={170} /><Tx x={42} y={147} a="start" s={12} c={MU}>isolated or high impedance</Tx></> : <><W d="M24 116V170" c={E} /><Gnd x={24} y={170} /></>}
    <Box x={262} y={154} w={84} h={42} c={INK} /><Tx x={304} y={180} s={13}>machine</Tx><W d="M280 50V154" c={L} />
    <W d="M294 116V154" c={o.pen ? E : N} /><Dot x={280} y={50} r={3} c={L} /><Dot x={294} y={116} r={3} c={o.pen ? E : N} />
    {o.rod ? <><W d="M330 196H366V184" c={E} /><W d="M366 184V186" c={E} /><Gnd x={366} y={186} /></> : <><W d={`M330 154V${o.pen ? 116 : 136}`} c={E} /><Dot x={330} y={o.pen ? 116 : 136} r={3} c={E} /></>}
  </Dg>
);
export const tns = sys('TN-S', 'neutral and earth separate', {});
export const tncs = sys('TN-C-S', 'combined, then split', { split: true });
export const tt = sys('TT', 'house has its own rod', { rod: true });
export const it = sys('IT', 'source not earthed', { rod: true, iso: true });

const Term = ({ con }: { con: 'Y' | 'D' }) => (
  <g>
    <Box x={56} y={34} w={176} h={120} c={MU} sw={3} />
    {['U1', 'V1', 'W1'].map((t, i) => <g key={t}><W d={`M${90 + i * 54} 154V186`} c={[L, L2, L3][i]} w={4} /><Dot x={90 + i * 54} y={126} r={9} c={INK} f={BG} /><Tx x={90 + i * 54} y={150} s={12}>{t}</Tx><Tx x={90 + i * 54} y={202} b c={[L, L2, L3][i]}>L{i + 1}</Tx></g>)}
    {['W2', 'U2', 'V2'].map((t, i) => <g key={t}><Dot x={90 + i * 54} y={68} r={9} c={INK} f={BG} /><Tx x={90 + i * 54} y={52} s={12}>{t}</Tx></g>)}
    {con === 'Y' ? <rect x={82} y={62} width={124} height={12} rx={3} fill="#c8763a" opacity={0.9} /> : [0, 1, 2].map((i) => <rect key={i} x={84 + i * 54} y={62} width={12} height={70} rx={3} fill="#c8763a" opacity={0.9} />)}
  </g>
);
export const motorstar: Draw = () => <Dg h={214} t="Terminal box in star"><Term con="Y" /><Tx x={320} y={30} b c={A}>Star (Y)</Tx><Star x={320} y={102} /><Tx x={320} y={166} s={13} c={MU}>W2, U2, V2</Tx><Tx x={320} y={182} s={13} c={MU}>joined together</Tx></Dg>;
export const motordelta: Draw = () => <Dg h={214} t="Terminal box in delta"><Term con="D" /><Tx x={320} y={30} b c={A}>Delta (Δ)</Tx><Delta x={320} y={102} /><Tx x={320} y={166} s={13} c={MU}>three links, each</Tx><Tx x={320} y={182} s={13} c={MU}>top to bottom</Tx></Dg>;

const CC: Record<string, string> = { Brown: '#8a5a2b', Black: '#1b1e24', Grey: '#8f98a3', Blue: '#2f7fd6', Red: '#d8392f', Yellow: '#f0c419', White: '#f4f5f7', Orange: '#ee7d22', Green: '#2f9e44' };
export const cablecolours: Draw = () => {
  const r: [string, string[]][] = [['Europe, Italy', ['Brown', 'Black', 'Grey', 'Blue', 'GY']], ['India', ['Red', 'Yellow', 'Blue', 'Black', 'Green']], ['USA 120/208 V', ['Black', 'Red', 'Blue', 'White', 'Green']], ['USA 277/480 V', ['Brown', 'Orange', 'Yellow', 'Grey', 'Green']], ['Canada', ['Red', 'Black', 'Blue', 'White', 'Green']]];
  return (
    <Dg h={196} t="Wire colours in different regions">
      {['L1', 'L2', 'L3', 'N', 'PE'].map((t, i) => <Tx key={t} x={158 + i * 52} y={18} s={13} b c={MU}>{t}</Tx>)}
      {r.map(([n1, cs], j) => <g key={n1}><Tx x={6} y={46 + j * 34} a="start" s={13}>{n1}</Tx>{cs.map((c, i) => <g key={i}><rect x={136 + i * 52} y={30 + j * 34} width={44} height={22} rx={11} fill={c === 'GY' ? CC.Green : CC[c]} stroke={MU} strokeWidth={1.5} />{c === 'GY' && <path d={`M${146 + i * 52} ${31 + j * 34}l-6 20M${160 + i * 52} ${31 + j * 34}l-6 20M${174 + i * 52} ${31 + j * 34}l-6 20`} stroke={CC.Yellow} strokeWidth={5} />}</g>)}</g>)}
    </Dg>
  );
};
export const classes: Draw = () => (
  <Dg h={150} t="Symbols for protection classes">
    <g transform="translate(70 0)"><circle cx={0} cy={54} r={32} fill="none" stroke={E} strokeWidth={3} /><path d="M0 32V54M-18 54H18M-12 62H12M-6 70H6" stroke={E} strokeWidth={3} /><Tx x={0} y={112} b>Class I</Tx><Tx x={0} y={132} s={13} c={MU}>earthed case</Tx></g>
    <g transform="translate(200 0)"><rect x={-32} y={22} width={64} height={64} fill="none" stroke={INK} strokeWidth={3} /><rect x={-18} y={36} width={36} height={36} fill="none" stroke={INK} strokeWidth={3} /><Tx x={0} y={112} b>Class II</Tx><Tx x={0} y={132} s={13} c={MU}>double insulated</Tx></g>
    <g transform="translate(330 0)"><path d="M0 14L40 54L0 94L-40 54Z" fill="none" stroke={A} strokeWidth={3} /><Tx x={0} y={62} s={22} b>III</Tx><Tx x={0} y={112} b>Class III</Tx><Tx x={0} y={132} s={13} c={MU}>very low voltage</Tx></g>
  </Dg>
);
/** Face of a socket in a 60 x 60 cell: r round holes, b blades [x,y,w,h]. */
const face = (o: { r?: [number, number, number?][]; b?: [number, number, number, number][]; s?: 'sq' | 'rd'; x?: string }) => (
  <g>{o.s === 'rd' ? <circle cx={30} cy={30} r={29} fill={BG} stroke={MU} strokeWidth={2} /> : <rect x={1} y={1} width={58} height={58} rx={8} fill={BG} stroke={MU} strokeWidth={2} />}{o.r?.map(([x, y, r = 4], i) => <circle key={i} cx={x} cy={y} r={r} fill={INK} />)}{o.b?.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={INK} />)}{o.x && <path d={o.x} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="square" />}</g>
);
const PLUGS: [string, string, Parameters<typeof face>[0]][] = [
  ['A', 'USA, Japan', { b: [[18, 20, 4, 18], [38, 20, 4, 18]] }], ['B', 'USA, Canada', { b: [[18, 14, 4, 18], [38, 14, 4, 18]], r: [[30, 44, 5]] }], ['C', 'Europe', { r: [[20, 30], [40, 30]], s: 'rd' }], ['D', 'India', { r: [[18, 40, 4], [42, 40, 4], [30, 18, 6]] }], ['E', 'France', { r: [[20, 34], [40, 34], [30, 16, 3]], s: 'rd' }],
  ['F', 'Germany', { r: [[20, 30], [40, 30]], b: [[26, 2, 8, 6], [26, 52, 8, 6]], s: 'rd' }], ['G', 'UK, UAE', { b: [[27, 10, 6, 14], [10, 38, 13, 6], [37, 38, 13, 6]] }], ['H', 'Israel', { r: [[18, 22], [42, 22], [30, 44]], s: 'rd' }], ['I', 'Australia, China', { x: 'M21 16L13 28M39 16L47 28M30 38V48' }], ['J', 'Switzerland', { r: [[18, 30], [42, 30], [30, 38]] }],
  ['K', 'Denmark', { r: [[20, 24], [40, 24]], x: 'M24 42A7 7 0 0 0 36 42', s: 'rd' }], ['L', 'Italy', { r: [[14, 30], [30, 30], [46, 30]] }], ['M', 'S. Africa, India', { r: [[16, 42, 6], [44, 42, 6], [30, 16, 7]] }], ['N', 'Brazil', { r: [[18, 32], [42, 32], [30, 25]] }], ['O', 'Thailand', { r: [[20, 24], [40, 24], [30, 44, 5]] }],
];
export const plugs: Draw = () => (
  <Dg h={306} t="Socket faces of types A to O">{PLUGS.map(([t, n1, o], i) => <g key={t} transform={`translate(${10 + (i % 5) * 78} ${4 + Math.floor(i / 5) * 102})`}>{face(o)}<Tx x={30} y={76} b c={A}>{t}</Tx><Tx x={30} y={91} s={11} c={MU}>{n1}</Tx></g>)}</Dg>
);
export const nema: Draw = () => {
  const r: [string, string, Parameters<typeof face>[0]][] = [['5-15', '125 V 15 A', { b: [[17, 14, 4, 16], [39, 14, 4, 16]], r: [[30, 44, 5]] }], ['5-20', '125 V 20 A', { b: [[17, 14, 4, 16], [12, 20, 9, 4], [39, 14, 4, 16]], r: [[30, 44, 5]] }], ['6-15', '250 V 15 A', { b: [[11, 20, 14, 4], [35, 20, 14, 4]], r: [[30, 44, 5]] }], ['6-50', '250 V 50 A', { b: [[14, 20, 4, 20], [42, 20, 4, 20]], r: [[30, 48, 5]] }], ['14-30', '250 V 30 A', { b: [[12, 24, 4, 16], [44, 24, 4, 16]], r: [[30, 12, 5]], x: 'M27 42V52H34' }], ['14-50', '250 V 50 A', { b: [[12, 22, 4, 18], [44, 22, 4, 18], [28, 38, 4, 16]], r: [[30, 12, 5]] }], ['TT-30', '125 V 30 A', { x: 'M16 18L24 28M44 18L36 28', r: [[30, 46, 5]] }], ['L14-30', 'twist-lock', { x: 'M15 22A17 17 0 0 0 15 38M45 22A17 17 0 0 1 45 38M23 13A18 18 0 0 1 37 13M23 47A18 18 0 0 0 37 47', s: 'rd' }]];
  return <Dg h={206} t="NEMA receptacle faces">{r.map(([t, n1, o], i) => <g key={t} transform={`translate(${20 + (i % 4) * 98} ${4 + Math.floor(i / 4) * 102})`}>{face(o)}<Tx x={30} y={76} b c={A}>{t}</Tx><Tx x={30} y={91} s={11} c={MU}>{n1}</Tx></g>)}</Dg>;
};
export const iec60309: Draw = () => {
  const c: [string, string, string, number, number][] = [['#f0c419', '110 V', '4 h', 3, 4], ['#2f7fd6', '230 V', '6 h', 3, 6], ['#d8392f', '400 V', '6 h', 5, 6]];
  return (
    <Dg h={176} t="IEC 60309 socket faces with the earth pin position">
      {c.map(([hex, v, h, n1, e], i) => { const cx = 70 + i * 130; const cy = 66; const off = (e / 12) * 360 - 90; return <g key={v}><circle cx={cx} cy={cy} r={52} fill={hex} opacity={0.9} /><circle cx={cx} cy={cy} r={41} fill={BG} />{Array.from({ length: n1 }, (_, k) => { const a = ((off + (k * 360) / n1) * Math.PI) / 180; return <circle key={k} cx={cx + 26 * Math.cos(a)} cy={cy + 26 * Math.sin(a)} r={k ? 6 : 8.5} fill={k ? INK : E} />; })}<rect x={cx - 6} y={cy + 47} width={12} height={9} fill={BG} stroke={hex} strokeWidth={2} /><Tx x={cx} y={140} b>{v}</Tx><Tx x={cx} y={158} s={13} c={MU}>{n1 === 3 ? '2P+E' : '3P+N+E'}, earth at {h}</Tx></g>; })}
    </Dg>
  );
};
const ring = (x: number, y: number, r: number, p: [number, number, number, string?][]) => <g><circle cx={x} cy={y} r={r} fill={BG} stroke={MU} strokeWidth={2.5} />{p.map(([a, b, c, k], i) => <circle key={i} cx={x + a} cy={y + b} r={c} fill={k ?? INK} />)}</g>;
const T2: [number, number, number, string?][] = [[-9, -17, 3.5, L], [9, -17, 3.5, L], [-17, -1, 5.5, N], [0, -1, 5.5, E], [17, -1, 5.5], [-9, 15, 5.5], [9, 15, 5.5]]; const T1: [number, number, number, string?][] = [[-10, -12, 5.5], [10, -12, 5.5], [-17, 6, 3.5, L], [17, 6, 3.5, L], [0, 14, 5.5, E]]; const DC = (x: number, y: number) => <g><rect x={x - 32} y={y} width={64} height={32} rx={16} fill={BG} stroke={MU} strokeWidth={2.5} /><circle cx={x - 14} cy={y + 16} r={9} fill={BAD} /><circle cx={x + 14} cy={y + 16} r={9} fill={INK} /></g>;
export const evplugs: Draw = () => (
  <Dg h={280} t="EV charging connectors">
    {ring(66, 44, 32, T1)}<Tx x={66} y={98} b c={A}>Type 1</Tx><Tx x={66} y={114} s={12} c={MU}>AC, N. America</Tx>{ring(200, 44, 32, T2)}<Tx x={200} y={98} b c={A}>Type 2</Tx><Tx x={200} y={114} s={12} c={MU}>AC, Europe, India</Tx>
    {ring(334, 44, 32, [[-14, 0, 10, BAD], [14, 0, 10], [0, -16, 6], [0, 16, 6]])}<Tx x={334} y={98} b c={A}>CHAdeMO</Tx><Tx x={334} y={114} s={12} c={MU}>DC, Japan</Tx>
    {ring(66, 168, 30, T1)}{DC(66, 202)}<Tx x={66} y={254} b c={A}>CCS1</Tx><Tx x={66} y={270} s={12} c={MU}>DC, N. America</Tx>{ring(200, 168, 30, T2)}{DC(200, 202)}<Tx x={200} y={254} b c={A}>CCS2</Tx><Tx x={200} y={270} s={12} c={MU}>DC, Europe, India</Tx>
    <rect x={306} y={150} width={56} height={76} rx={26} fill={BG} stroke={MU} strokeWidth={2.5} /><circle cx={321} cy={178} r={9} fill={BAD} /><circle cx={347} cy={178} r={9} fill={INK} /><circle cx={334} cy={204} r={7} fill={E} /><circle cx={318} cy={204} r={3.5} fill={L} /><circle cx={350} cy={204} r={3.5} fill={L} /><Tx x={334} y={254} b c={A}>NACS</Tx><Tx x={334} y={270} s={12} c={MU}>AC and DC</Tx>
  </Dg>
);
