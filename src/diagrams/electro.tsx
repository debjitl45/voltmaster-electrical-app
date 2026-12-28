import { COLOURS } from '../data/electronics';
import { fmt, q } from '../utils/format';
import { A, Ar, Axes, BAD, BG, Box, Cap, Coil, Dg, Dim, Diode, Dot, E, Gnd, INK, L, L3, LN, MU, N, OK, Res, SOFT, Tx, W, clamp, num, plot, type Draw } from './kit';

const hex = (id: string) => COLOURS.find((c) => c.id === id)?.hex ?? '#888';
export const resistor: Draw = ({ d }) => {
  const b: string[] = Array.isArray(d.bands) && d.bands.length ? d.bands : ['yellow', 'violet', 'red', 'gold']; const cnt = b.length;
  const xs = cnt === 6 ? [118, 146, 174, 202, 236, 280] : cnt === 5 ? [122, 152, 182, 212, 276] : [126, 162, 198, 270];
  const names = cnt === 4 ? ['1st digit', '2nd digit', 'multiplier', 'tolerance'] : cnt === 5 ? ['1st', '2nd', '3rd', 'multiplier', 'tolerance'] : ['1st', '2nd', '3rd', 'mult.', 'tol.', 'ppm'];
  return (
    <Dg h={136} t="Resistor with colour bands">
      <W d="M10 50H90M310 50H390" c={L3} w={4} />
      <path d="M90 34Q90 20 106 20H126Q138 20 144 26H256Q262 20 274 20H294Q310 20 310 34V66Q310 80 294 80H274Q262 80 256 74H144Q138 80 126 80H106Q90 80 90 66Z" fill="#d9c39a" stroke={MU} strokeWidth={2} />
      {b.map((c, i) => { const x = xs[i]; const wide = x < 134 || x > 266; return <g key={i}><rect x={x - 7} y={wide ? 21 : 27} width={14} height={wide ? 58 : 46} fill={hex(c)} stroke="#00000055" strokeWidth={1} /><path d={`M${x} 84v${8 + (i % 2) * 17}`} stroke={LN} strokeWidth={1.5} /><Tx x={x} y={106 + (i % 2) * 17} s={13} c={MU}>{names[i]}</Tx></g>; })}
    </Dg>
  );
};
export const smd: Draw = ({ d }) => (
  <Dg h={120} t="SMD part with its printed code"><rect x={92} y={24} width={216} height={72} fill={L3} /><rect x={126} y={24} width={148} height={72} fill="#16181d" stroke={MU} strokeWidth={1} /><text x={200} y={74} fontSize={38} textAnchor="middle" fontWeight={700} style={{ fill: '#f4f5f7' }}>{String(d.txt ?? '103').slice(0, 7)}</text><Tx x={200} y={114} s={13} c={MU}>metal ends are the contacts</Tx></Dg>
);
export const capcode: Draw = ({ d }) => (
  <Dg h={150} t="Ceramic capacitor with its printed code"><W d="M176 92V142M224 92V142" c={L3} w={4} /><ellipse cx={200} cy={56} rx={76} ry={48} fill="#d98a3d" stroke={MU} strokeWidth={2} /><text x={200} y={68} fontSize={32} textAnchor="middle" fontWeight={700} style={{ fill: '#1b1206' }}>{String(d.txt ?? '104').slice(0, 7)}</text><Tx x={290} y={48} a="start" s={13} c={MU}>2 digits +</Tx><Tx x={290} y={66} a="start" s={13} c={MU}>zeros, in pF</Tx></Dg>
);
export const led: Draw = ({ d }) => (
  <Dg h={150} t="LED with a series resistor"><W d="M60 40H340V120H60" c={L} flow /><Dot x={60} y={40} c={BAD} f={BG} r={6} /><Dot x={60} y={120} c={INK} f={BG} r={6} /><Tx x={36} y={46} s={18} b c={BAD}>+</Tx><Tx x={36} y={126} s={18} b>−</Tx><Tx x={60} y={85} b>{d.U === undefined ? 'U' : q(num(d.U, 0), 'V', 3)}</Tx>
    <Res x={170} y={40} c={A} len={60} /><Tx x={170} y={20} b c={A}>{d.R === undefined ? 'R' : `R = ${q(num(d.R, 0), 'Ω', 3)}`}</Tx><rect x={328} y={66} width={24} height={28} fill={BG} /><Diode x={340} y={80} v led /><Tx x={312} y={86} a="end" s={13} c={MU}>LED</Tx><Tx x={200} y={102} b c={L}>{d.I === undefined ? 'I' : q(num(d.I, 0), 'A', 3)}</Tx></Dg>
);
export const divider: Draw = ({ d }) => (
  <Dg h={176} t="Voltage divider"><W d="M90 26H200V150H90M200 88H310M200 150H310" /><Res x={200} y={56} v c={A} /><Res x={200} y={120} v c={A} /><Tx x={180} y={60} a="end" b>R1</Tx><Tx x={180} y={125} a="end" b>R2</Tx><Dot x={90} y={26} f={BG} r={6} /><Dot x={90} y={150} f={BG} r={6} /><Dot x={310} y={88} c={A} f={BG} r={6} /><Dot x={310} y={150} f={BG} r={6} /><Dot x={200} y={88} />
    <Ar x1={90} y1={136} x2={90} y2={42} c={MU} w={2} /><Tx x={74} y={94} a="end" b>Uin</Tx><Ar x1={310} y1={138} x2={310} y2={102} w={2} /><Tx x={322} y={124} a="start" b c={A}>{d.V === undefined ? 'Uout' : q(num(d.V, 0), 'V', 4)}</Tx><Gnd x={200} y={150} c={MU} /></Dg>
);
export const curdivider: Draw = ({ d }) => (
  <Dg h={178} t="Current divider"><W d="M40 30H300M130 30V140M260 30V140M40 140H300" c={L} flow /><W d="M40 30H260M40 140H260" /><Res x={130} y={85} v c={A} /><Res x={260} y={85} v c={A} /><Dot x={130} y={30} /><Dot x={130} y={140} /><Ar x1={60} y1={16} x2={104} y2={16} /><Tx x={118} y={20} a="start" b c={A}>I total</Tx><Tx x={148} y={82} a="start" b>R1</Tx><Tx x={148} y={102} a="start" c={L}>{d.I1 === undefined ? 'I1' : q(num(d.I1, 0), 'A', 3)}</Tx><Tx x={278} y={82} a="start" b>R2</Tx><Tx x={278} y={102} a="start" c={L}>{d.I2 === undefined ? 'I2' : q(num(d.I2, 0), 'A', 3)}</Tx><Tx x={200} y={168} s={13} c={MU}>the smaller resistor takes the larger share</Tx></Dg>
);
export const zener: Draw = ({ d }) => (
  <Dg h={170} t="Zener diode regulator"><W d="M50 34H350M50 136H350M220 34V136M350 34V136" /><Res x={136} y={34} c={A} len={60} /><Tx x={136} y={16} b c={A}>{d.R === undefined ? 'R' : `R = ${q(num(d.R, 0), 'Ω', 3)}`}</Tx><g transform="translate(220 85) rotate(180)"><rect x={-13} y={-13} width={26} height={26} fill={BG} /><path d="M-12 -11H12L0 11Z" fill={SOFT} stroke={INK} strokeWidth={2.5} /><path d="M-14 6V11H14V16" stroke={INK} strokeWidth={3} fill="none" /></g><Tx x={242} y={90} a="start" b>{d.Uz === undefined ? 'Uz' : q(num(d.Uz, 0), 'V', 3)}</Tx><Res x={350} y={85} v /><Tx x={334} y={118} a="end" s={13} c={MU}>load</Tx><Dot x={50} y={34} f={BG} r={6} /><Dot x={50} y={136} f={BG} r={6} /><Tx x={50} y={90} b>{d.U === undefined ? 'Uin' : q(num(d.U, 0), 'V', 3)}</Tx><Tx x={200} y={162} s={13} c={MU}>the zener holds the output steady</Tx></Dg>
);
export const bank: Draw = ({ d }) => {
  const S = clamp(Math.round(num(d.ns, 4)), 1, 6); const P = clamp(Math.round(num(d.np, 2)), 1, 4); const w = 270 / S;
  return (
    <Dg h={40 + P * 42 + 26} t="Battery bank with cells in series and in parallel">
      <path d={`M50 34V${34 + (P - 1) * 42}M350 34V${34 + (P - 1) * 42}`} stroke={INK} strokeWidth={3} /><W d="M20 34H50" c={INK} /><W d="M350 34H380" c={BAD} /><Tx x={20} y={24} s={18} b>−</Tx><Tx x={380} y={24} s={18} b c={BAD}>+</Tx>
      {Array.from({ length: P }, (_, r) => <g key={r}><W d={`M50 ${34 + r * 42}H350`} />{Array.from({ length: S }, (_, i) => <g key={i}><Box x={65 + i * w + 4} y={20 + r * 42} w={w - 8} h={28} c={A} /><rect x={65 + i * w + w - 4} y={28 + r * 42} width={4} height={12} fill={BAD} /></g>)}</g>)}
      <Tx x={200} y={40 + P * 42 + 14} s={13} c={MU}>{fmt(num(d.ns, 4))} in series adds volts, {fmt(num(d.np, 2))} in parallel adds Ah</Tx>
    </Dg>
  );
};
export const resonance: Draw = ({ d }) => (
  <Dg h={176} t="Resonance peak of a coil and a capacitor"><Coil x={30} y={50} v n={4} c={A} /><W d="M30 50V32H100V68M30 106V124H100V88" /><Cap x={100} y={78} v c={N} /><Tx x={14} y={82} b c={A}>L</Tx><Tx x={128} y={82} b c={N}>C</Tx><Axes x={170} y={136} w={210} h={104} xl="frequency" yl="response" /><path d={plot((t) => 1 / Math.sqrt(1 + (9 * (t / 0.5 - 0.5 / Math.max(t, 0.01))) ** 2), 170, 136, 210, 100, 160)} stroke={A} strokeWidth={3} fill="none" /><path d="M275 36V136" stroke={L} strokeWidth={2} strokeDasharray="5 4" /><Tx x={294} y={54} a="start" b c={L}>{d.f === undefined ? 'f0' : q(num(d.f, 0), 'Hz', 3)}</Tx></Dg>
);
export const seriesparallel: Draw = ({ d }) => {
  const k = String(d.kind ?? 'Ω'); const xs: string[] = Array.isArray(d.xs) && d.xs.length ? d.xs : ['a', 'b', 'c'];
  const part = (x: number, y: number) => (k === 'F' ? <Cap x={x} y={y} c={A} /> : k === 'H' ? <g><rect x={x - 24} y={y - 4} width={48} height={8} fill={BG} /><Coil x={x - 24} y={y} n={4} s={12} c={A} /></g> : <Res x={x} y={y} c={A} />);
  const n = xs.length;
  return (
    <Dg h={84 + n * 38 + 6} t="Parts in series and in parallel">
      <W d="M20 40H380" />{xs.map((x, i) => <g key={i}>{part(200 + (i - (n - 1) / 2) * 110, 40)}<Tx x={200 + (i - (n - 1) / 2) * 110} y={20} s={13}>{x}</Tx></g>)}<Tx x={22} y={62} a="start" s={13} c={MU}>series</Tx>
      <path d={`M130 92V${92 + (n - 1) * 38}M270 92V${92 + (n - 1) * 38}`} stroke={INK} strokeWidth={2.5} /><W d="M80 92H130M270 92H320" />{xs.map((x, i) => <g key={i}><W d={`M130 ${92 + i * 38}H270`} />{part(200, 92 + i * 38)}<Tx x={280} y={97 + i * 38 + (i ? 0 : 18)} a="start" s={13}>{x}</Tx></g>)}<Tx x={22} y={97} a="start" s={13} c={MU}>parallel</Tx>
    </Dg>
  );
};
export const rc: Draw = ({ d }) => (
  <Dg h={196} t="Charging curve of a capacitor through a resistor"><Axes x={44} y={150} w={330} h={120} xl="time" yl="voltage" /><path d="M44 36H374" stroke={LN} strokeWidth={2} strokeDasharray="5 5" /><path d={plot((t) => 1 - Math.exp(-5 * t), 44, 150, 330, 114)} stroke={A} strokeWidth={3.5} fill="none" /><path d={plot((t) => Math.exp(-5 * t), 44, 150, 330, 114)} stroke={N} strokeWidth={2.5} strokeDasharray="7 5" fill="none" />
    <path d="M110 150V78H44" stroke={L} strokeWidth={2} strokeDasharray="4 4" fill="none" /><Dot x={110} y={78} c={L} r={5} /><Tx x={120} y={92} a="start" b c={L}>63% after 1τ</Tx><Tx x={110} y={168} b c={L}>{d.tau === undefined ? 'τ' : q(num(d.tau, 0), 's', 3)}</Tx><Tx x={250} y={58} a="start" s={13} c={A}>charge</Tx><Tx x={250} y={128} a="start" s={13} c={N}>discharge</Tx></Dg>
);
export const filter: Draw = ({ d }) => (
  <Dg h={176} t="Filter response with its cut-off frequency"><W d="M14 40H140M14 120H140M104 40V120" /><Res x={58} y={40} c={A} len={40} /><Cap x={104} y={80} v c={N} /><Tx x={58} y={24} b c={A}>R</Tx><Tx x={74} y={86} b c={N}>C</Tx><Tx x={16} y={84} a="start" s={13} c={MU}>in</Tx><Tx x={140} y={84} s={13} c={MU}>out</Tx><Axes x={176} y={136} w={210} h={104} xl="frequency" yl="passes" />
    <path d={plot((t) => 1 / Math.sqrt(1 + 10 ** (4 * (t - 0.5))), 176, 136, 210, 96)} stroke={A} strokeWidth={3} fill="none" /><path d={plot((t) => 1 / Math.sqrt(1 + 10 ** (-4 * (t - 0.5))), 176, 136, 210, 96)} stroke={N} strokeWidth={2.5} strokeDasharray="6 4" fill="none" /><path d="M281 40V136" stroke={L} strokeWidth={2} strokeDasharray="5 4" /><Tx x={281} y={30} b c={L}>{d.f === undefined ? 'fc' : q(num(d.f, 0), 'Hz', 3)}</Tx><Tx x={184} y={60} a="start" s={13} c={A}>low-pass</Tx><Tx x={384} y={60} a="end" s={13} c={N}>high-pass</Tx></Dg>
);
export const rectifier: Draw = () => (
  <Dg h={180} t="Bridge rectifier with smoothing capacitor"><path d="M100 20L160 76L100 132L40 76Z" stroke={INK} strokeWidth={2.5} fill="none" />{[[70, 48, -43], [130, 48, 43], [70, 104, 43], [130, 104, -43]].map(([x, y, r]) => <g key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-9 -9V9L8 0Z" fill={A} stroke={INK} strokeWidth={2} /><path d="M9 -10V10" stroke={INK} strokeWidth={3} /></g>)}
    <W d="M10 76H40M160 76V8H20" c={L} /><Tx x={14} y={98} s={13} c={L}>AC</Tx><path d={plot((t) => Math.abs(Math.sin(t * Math.PI * 3)), 200, 130, 180, 80, 120)} stroke={LN} strokeWidth={2} fill="none" /><path d={plot((t) => { const p = (t * 3) % 1; const s = Math.abs(Math.sin(t * Math.PI * 3)); const e = p > 0.5 ? 1 - (p - 0.5) * 0.3 : t < 0.17 ? 0 : 0.85 - p * 0.3; return Math.max(s, e); }, 200, 130, 180, 80, 240)} stroke={A} strokeWidth={3} fill="none" /><path d="M200 130H384" stroke={LN} strokeWidth={2} /><Tx x={290} y={34} s={13} c={A}>smoothed DC</Tx><Tx x={290} y={150} s={13} c={MU}>without the capacitor</Tx><Tx x={200} y={174} s={13} c={MU}>two diodes conduct at a time</Tx></Dg>
);
export const timer555: Draw = ({ d }) => (
  <Dg h={196} t="555 timer circuit and its output"><Box x={150} y={34} w={96} h={100} c={A} /><Tx x={198} y={90} s={22} b>555</Tx><W d="M60 14H230V34M60 14V34M60 70V92M60 128V150M60 180V184M60 80H150M60 142H130V112H150M198 134V184H60" />
    <Res x={60} y={48} v c={L} len={32} /><Tx x={42} y={53} a="end" b c={L}>RA</Tx>{d.m === 'b' ? <W d="M60 92V128" /> : <><Res x={60} y={110} v c={N} len={32} /><Tx x={42} y={115} a="end" b c={N}>RB</Tx></>}<Cap x={60} y={164} v c={A} /><Tx x={40} y={169} a="end" b c={A}>C</Tx><Dot x={60} y={80} /><Dot x={60} y={142} /><Tx x={156} y={84} a="start" s={12} c={MU}>7</Tx><Tx x={156} y={116} a="start" s={12} c={MU}>2,6</Tx><Tx x={240} y={76} a="end" s={12} c={MU}>3</Tx>
    <W d="M246 72H266" c={OK} /><path d={d.m === 'b' ? 'M272 110H290V60H346V110H392' : 'M272 110V60H304V110H322V60H354V110H372V60H392'} stroke={OK} strokeWidth={3} fill="none" /><Tx x={332} y={136} s={13} c={MU}>{d.m === 'b' ? 'one pulse' : 'endless pulses'}</Tx></Dg>
);
export const opamp: Draw = ({ d }) => {
  const inv = d.m === 'i';
  return (
    <Dg h={180} t={inv ? 'Inverting amplifier' : 'Non-inverting amplifier'}>
      <path d="M180 50V140L270 95Z" fill={BG} stroke={A} strokeWidth={3} strokeLinejoin="round" /><Tx x={194} y={78} s={18} b>−</Tx><Tx x={194} y={126} s={18} b>+</Tx><W d="M270 95H360M310 95V24H140V72M140 72H180" /><Res x={226} y={24} c={L} len={56} /><Tx x={226} y={48} b c={L}>R2</Tx><Res x={96} y={72} c={N} len={50} /><Tx x={96} y={54} b c={N}>R1</Tx><W d="M71 72H40M121 72H140" /><Dot x={140} y={72} /><Dot x={310} y={95} />
      {inv ? <><Dot x={36} y={72} f={BG} r={6} /><Tx x={30} y={96} s={13}>Uin</Tx><W d="M180 120H150V140" /><Gnd x={150} y={140} c={MU} /></> : <><W d="M40 72V84" /><Gnd x={40} y={84} c={MU} /><W d="M180 120H76" /><Dot x={72} y={120} f={BG} r={6} /><Tx x={54} y={140} s={13}>Uin</Tx></>}
      <Dot x={364} y={95} c={A} f={BG} r={6} /><Tx x={360} y={122} s={13} c={A}>Uout</Tx><Tx x={260} y={170} s={13} c={MU}>{inv ? 'output is upside down' : 'output follows the input, larger'}</Tx>
    </Dg>
  );
};
export const regulator: Draw = () => (
  <Dg h={170} t="Adjustable voltage regulator"><W d="M30 40H150M240 40H370M195 72V110M290 40V56M290 96V104H195M195 150V156" /><Box x={150} y={16} w={90} h={56} c={A} /><Tx x={195} y={50} b>LM317</Tx><Res x={290} y={76} v c={L} len={40} /><Tx x={308} y={81} a="start" b c={L}>R1</Tx><Res x={195} y={130} v c={N} len={40} /><Tx x={176} y={135} a="end" b c={N}>R2</Tx><Dot x={290} y={40} /><Dot x={195} y={104} /><Dot x={30} y={40} f={BG} r={6} /><Dot x={374} y={40} c={A} f={BG} r={6} /><Tx x={32} y={66} s={13}>Uin</Tx><Tx x={366} y={66} s={13} c={A}>Uout</Tx><path d="M181 156H209" stroke={MU} strokeWidth={3} /><Tx x={320} y={140} s={13} c={MU}>1.25 V across R1</Tx></Dg>
);
export const bridge: Draw = () => (
  <Dg h={184} t="Wheatstone bridge"><W d="M200 16L300 88L200 160L100 88ZM100 88H176M224 88H300M200 16H40V74M200 160H40V96" />
    {[[150, 52, -36, 'R1', 122, 42], [250, 52, 36, 'R3', 280, 42], [150, 124, 36, 'R2', 122, 142], [250, 124, -36, 'Rx', 280, 142]].map(([x, y, r, t, tx, ty]) => <g key={String(t)}><rect x={-20} y={-9} width={40} height={18} transform={`translate(${x} ${y}) rotate(${r})`} fill={BG} stroke={t === 'Rx' ? BAD : A} strokeWidth={2.5} /><Tx x={Number(tx)} y={Number(ty)} b c={t === 'Rx' ? BAD : A}>{t}</Tx></g>)}
    <circle cx={200} cy={88} r={24} fill={BG} stroke={OK} strokeWidth={2.5} /><Tx x={200} y={94} s={16} b c={OK}>0 V</Tx><path d="M24 78H56M32 92H48" stroke={INK} strokeWidth={3} /><Tx x={352} y={84} s={13} c={MU}>balanced:</Tx><Tx x={352} y={102} s={13} c={MU}>meter at 0</Tx></Dg>
);
export const loop420: Draw = () => (
  <Dg h={170} t="4 to 20 mA signal scale"><Box x={14} y={26} w={92} h={54} c={A} /><Tx x={60} y={50} s={13} b>Sensor</Tx><Tx x={60} y={68} s={12} c={MU}>4–20 mA</Tx><W d="M106 40H290M290 66H106" c={L} flow /><Box x={290} y={26} w={92} h={54} c={LN} /><Tx x={336} y={50} s={13} b>PLC</Tx><Tx x={336} y={68} s={12} c={MU}>input</Tx>
    <path d="M40 120H360" stroke={A} strokeWidth={5} />{[4, 8, 12, 16, 20].map((m, i) => <g key={m}><path d={`M${40 + i * 80} 112V128`} stroke={INK} strokeWidth={2} /><Tx x={40 + i * 80} y={106} s={13}>{m} mA</Tx><Tx x={40 + i * 80} y={148} s={13} c={MU}>{i * 25}%</Tx></g>)}</Dg>
);
export const sensor: Draw = () => (
  <Dg h={186} t="Resistance against temperature for NTC, PTC and Pt100"><Axes x={44} y={146} w={250} h={116} xl="temperature" yl="resistance" /><path d={plot((t) => 0.95 * Math.exp(-3.4 * t), 44, 146, 250, 112)} stroke={N} strokeWidth={3} fill="none" /><path d={plot((t) => 0.32 + 0.42 * t, 44, 146, 250, 112)} stroke={A} strokeWidth={3} fill="none" /><path d={plot((t) => 0.06 + 0.9 / (1 + Math.exp(-(t - 0.78) * 38)), 44, 146, 250, 112)} stroke={BAD} strokeWidth={3} fill="none" />
    <path d="M306 48h18" stroke={N} strokeWidth={4} /><Tx x={330} y={53} a="start" s={13}>NTC</Tx><path d="M306 78h18" stroke={A} strokeWidth={4} /><Tx x={330} y={83} a="start" s={13}>Pt100</Tx><path d="M306 108h18" stroke={BAD} strokeWidth={4} /><Tx x={330} y={113} a="start" s={13}>PTC</Tx></Dg>
);
export const wave: Draw = ({ d }) => {
  const w = d.w === 'sq' || d.w === 'tri' ? d.w : 'sin'; const f = (t: number) => { const s = Math.sin(t * 4 * Math.PI); return w === 'sq' ? Math.sign(s) || 1 : w === 'tri' ? (2 / Math.PI) * Math.asin(s) : s; }; const k = w === 'sq' ? 1 : w === 'tri' ? 0.577 : 0.707;
  return (
    <Dg h={186} t="Waveform with peak and RMS level"><path d="M40 92H350M40 16V168" stroke={LN} strokeWidth={2} /><path d={plot(f, 40, 92, 300, 66, 240)} stroke={A} strokeWidth={3.5} fill="none" /><path d="M40 26H350" stroke={BAD} strokeWidth={1.5} strokeDasharray="5 5" />{k < 1 && <path d={`M40 ${92 - 66 * k}H350`} stroke={OK} strokeWidth={2} strokeDasharray="5 5" />}
      <Tx x={394} y={22} a="end" s={13} b c={BAD}>{d.pk === undefined ? 'peak' : `peak ${q(num(d.pk, 0), 'V', 3)}`}</Tx><Tx x={394} y={92 - 66 * k + (k === 1 ? 20 : 16)} a="end" s={13} b c={OK}>{d.rms === undefined ? 'RMS' : `RMS ${q(num(d.rms, 0), 'V', 3)}`}</Tx><Tx x={394} y={97} s={13} a="end" c={MU}>time</Tx></Dg>
  );
};
export const coil: Draw = () => (
  <Dg h={150} t="Air-core coil with diameter and length">{Array.from({ length: 10 }, (_, i) => <path key={i} d={`M${100 + i * 20} 100C${92 + i * 20} 20 ${116 + i * 20} 20 ${110 + i * 20} 60S${118 + i * 20} 104 ${120 + i * 20} 100`} stroke="#c8763a" strokeWidth={4.5} fill="none" />)}<W d="M50 118H100V100M300 100V118H350" c="#c8763a" w={4.5} /><Dim x1={102} y1={132} x2={298} y2={132} t="length" dy={16} /><Dim x1={74} y1={34} x2={74} y2={104} t="Ø" dx={-18} dy={5} /></Dg>
);
export const heatsink: Draw = () => (
  <Dg h={176} t="Heat path from the chip to the air"><path d="M60 96H220V112H60ZM70 96V40H80V96M94 96V40H104V96M118 96V40H128V96M142 96V40H152V96M166 96V40H176V96M190 96V40H200V96" fill={LN} stroke={MU} strokeWidth={2} /><rect x={104} y={114} width={72} height={26} fill="#16181d" stroke={MU} /><rect className="dg-pulse" x={126} y={118} width={28} height={12} fill={BAD} />{[84, 134, 184].map((x) => <path key={x} d={`M${x} 32q6 -7 0 -14t0 -14`} stroke={BAD} strokeWidth={2.5} fill="none" opacity={0.7} />)}
    {[['Air', 30, N], ['heatsink to air', 62, MU], ['case to heatsink', 98, MU], ['chip to case', 132, MU], ['Chip', 164, BAD]].map(([t, y, c], i) => <Tx key={String(t)} x={262} y={Number(y)} a="start" s={i % 4 ? 13 : 15} b={!(i % 4)} c={String(c)}>{t}</Tx>)}<Ar x1={248} y1={156} x2={248} y2={26} c={BAD} w={2} /></Dg>
);
export const thermocouple: Draw = () => (
  <Dg h={140} t="Thermocouple: two metals joined at the hot end"><W d="M60 60C110 30 160 30 250 40H300" c={OK} w={4} /><W d="M60 60C110 90 160 90 250 80H300" c={L3} w={4} /><circle className="dg-pulse" cx={58} cy={60} r={11} fill={BAD} /><Tx x={58} y={96} s={13} c={BAD}>hot end</Tx><Box x={300} y={28} w={86} h={64} c={A} /><Tx x={343} y={66} b>mV</Tx><Tx x={170} y={24} s={13} c={OK}>metal 1 (+)</Tx><Tx x={170} y={108} s={13} c={MU}>metal 2 (−)</Tx><Tx x={290} y={130} s={13} c={E}>the cold end must be known too</Tx></Dg>
);
