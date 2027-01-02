import type { ReactNode } from 'react';
import { A, Ar, Axes, BAD, BG, Box, Coil, Dg, Dot, E, Gnd, INK, L, L2, L3, LN, MU, Mot, N, OK, Person, Res, SOFT, Tx, W, type Draw } from './kit';

/* Materials look the same in both themes, like the real parts. */
const CU = '#c98a5b'; const STEEL = '#8f9aa5'; const PTFE = '#e6e9ec'; const CERAMIC = '#d8cdbd';

/** Breaker pole on a vertical wire, 40 high. */
const Bv = ({ x, y, c = INK, on }: { x: number; y: number; c?: string; on?: boolean }) => (
  <path d={`M${x} ${y}v10M${x} ${y + 40}v-8l${on ? '0 -22' : '-12 -21'}M${x - 4} ${y + 6}l8 8M${x + 4} ${y + 6}l-8 8`} stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" />
);
/** Control contact on a vertical wire, 34 high: normally open, or normally closed. */
const Kt = ({ x, y, nc, c = INK }: { x: number; y: number; nc?: boolean; c?: string }) => (
  <path d={nc ? `M${x} ${y}v8h9M${x} ${y + 34}v-8l8 -21` : `M${x} ${y}v8M${x} ${y + 34}v-8l-10 -17`} stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
);
/** Thin line from a part to its name. */
const Pt = ({ x, y, tx, ty, t, a = 'start' }: { x: number; y: number; tx: number; ty: number; t: string; a?: 'start' | 'end' }) => (
  <g><path d={`M${x} ${y}L${tx + (a === 'start' ? -5 : 5)} ${ty - 4}`} stroke={MU} strokeWidth={1.2} fill="none" /><circle cx={x} cy={y} r={2.5} fill={A} /><Tx x={tx} y={ty} s={13} a={a}>{t}</Tx></g>
);
const Tag = ({ x, y, w, t, c = A }: { x: number; y: number; w: number; t: string; c?: string }) => <g><Box x={x - w / 2} y={y - 12} w={w} h={24} c={c} f={SOFT} sw={1.5} /><Tx x={x} y={y + 5} s={13} b>{t}</Tx></g>;
const Dash = ({ d, c = MU }: { d: string; c?: string }) => <path d={d} stroke={c} strokeWidth={1.8} strokeDasharray="5 5" fill="none" />;

/* ---------- MCB ---------- */

export const mcbinside: Draw = () => (
  <Dg h={336} t="Cutaway of a miniature circuit breaker">
    <path d="M118 30H216V96L266 104V226L216 234V300H118Z" fill={BG} stroke={MU} strokeWidth={3} strokeLinejoin="round" />
    <path d="M118 130h-14v60h14" fill="none" stroke={MU} strokeWidth={3} />
    <W d="M196 4V60M196 60V74" c={L} w={4} flow /><rect x={182} y={42} width={28} height={20} rx={2} fill={STEEL} /><path d="M188 52h16" stroke={BG} strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={178} cy={80 + i * 8} rx={17} ry={5} fill="none" stroke={CU} strokeWidth={4} />)}<rect x={173} y={70} width={10} height={54} fill={STEEL} opacity={0.85} />
    <W d="M196 74H186M176 122V136H160" c={L} w={4} flow /><rect x={150} y={130} width={14} height={11} rx={2} fill={CU} /><rect x={150} y={149} width={13} height={10} rx={2} fill={CU} />
    <path d="M157 155L214 170" stroke={STEEL} strokeWidth={8} strokeLinecap="round" /><Dot x={214} y={170} r={6} c={MU} f={BG} />
    <path d="M220 168L252 150" stroke={MU} strokeWidth={4} /><path d="M252 158L284 128" stroke="#2f363e" strokeWidth={17} strokeLinecap="round" /><path d="M262 148L284 128" stroke="#4a535d" strokeWidth={6} strokeLinecap="round" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M126 ${150 + i * 9}h30`} stroke={STEEL} strokeWidth={4} />)}<path d="M150 146l-6 8 5 3-8 10" className="dg-pulse" stroke={BAD} strokeWidth={2.5} fill="none" />
    <W d="M190 168C190 190 178 188 180 204" c={L} w={3.5} flow /><path d="M180 200V262" stroke={CU} strokeWidth={5} /><path d="M185 200V262" stroke={STEEL} strokeWidth={5} /><W d="M182 262V272H196V284" c={L} w={4} flow /><rect x={182} y={274} width={28} height={20} rx={2} fill={STEEL} /><path d="M188 284h16" stroke={BG} strokeWidth={3} /><W d="M196 294V332" c={L} w={4} flow />
    <Pt x={205} y={50} tx={284} ty={46} t="Line terminal" /><Pt x={192} y={98} tx={284} ty={82} t="Magnetic coil" /><Pt x={282} y={126} tx={300} ty={118} t="Lever" /><Pt x={187} y={236} tx={284} ty={246} t="Bimetal strip" /><Pt x={205} y={286} tx={284} ty={290} t="Load terminal" />
    <Pt x={156} y={144} tx={96} ty={112} t="Contacts" a="end" /><Pt x={130} y={204} tx={96} ty={226} t="Arc plates" a="end" /><Pt x={106} y={160} tx={92} ty={166} t="Rail clip" a="end" />
  </Dg>
);

const Lamp = ({ x, y }: { x: number; y: number }) => <g><circle cx={x} cy={y} r={17} fill={SOFT} stroke={A} strokeWidth={2.5} /><path d={`M${x - 12} ${y - 12}l24 24M${x + 12} ${y - 12}l-24 24`} stroke={A} strokeWidth={2} /></g>;
export const mcbways: Draw = () => (
  <Dg h={310} t="MCB circuits for 220 volt single-phase and 440 volt three-phase">
    <Tx x={82} y={20} s={15} b>220 V single-phase</Tx><Tx x={300} y={20} s={15} b>440 V three-phase</Tx><path d="M190 8V300" stroke={LN} strokeWidth={1.5} strokeDasharray="4 6" />
    <Tx x={42} y={46} s={13} c={L} b>L</Tx><Tx x={122} y={46} s={13} c={N} b>N</Tx>
    <W d="M42 54V92" c={L} flow /><Bv x={42} y={92} c={L} on /><W d="M42 132V222H65" c={L} flow /><Lamp x={82} y={222} /><W d="M99 222H122V54" c={N} flow /><Tx x={54} y={117} s={13} a="start">MCB</Tx><Tx x={82} y={264} s={13} c={MU}>1 pole in the live</Tx><Tx x={82} y={282} s={13} c={MU}>never in N alone</Tx>
    {([[250, L, 'L1'], [295, L2, 'L2'], [340, L3, 'L3']] as const).map(([x, c, t]) => <g key={t}><Tx x={x} y={46} s={13} c={c} b>{t}</Tx><W d={`M${x} 54V92`} c={c} flow /><Bv x={x} y={92} c={c} on /><W d={`M${x} 132V180L${295 + (x - 295) * 0.4} 200`} c={c} flow /></g>)}
    <Dash d="M240 112H356" /><Tx x={360} y={117} s={13} a="start">MCB</Tx><Mot x={295} y={224} r={26} t="M" spin /><W d="M321 224H368V250" c={E} /><Gnd x={368} y={244} /><Tx x={285} y={282} s={13} c={MU}>3 poles trip together</Tx>
  </Dg>
);

/* ---------- MCCB ---------- */

export const mccbsettings: Draw = () => (
  <Dg h={330} t="Time and current curve of an adjustable MCCB">
    <Axes x={46} y={270} w={336} h={236} xl="Current" yl="Time" />
    <path d="M110 34C112 130 138 172 200 184V216H292V254H382V34Z" fill={BAD} opacity={0.1} />
    <path d="M110 34C112 130 138 172 200 184V216H292V254H382" stroke={A} strokeWidth={4} fill="none" strokeLinejoin="round" />
    <Dash d="M110 34V270M200 184V270M292 216V270M46 184H200M46 216H200" />
    <Tx x={110} y={288} s={15} c={A} b>Ir</Tx><Tx x={200} y={288} s={15} c={A} b>Isd</Tx><Tx x={292} y={288} s={15} c={A} b>Ii</Tx><Tx x={52} y={178} s={14} a="start" c={A} b>tr</Tx><Tx x={52} y={210} s={14} a="start" c={A} b>tsd</Tx>
    <Tx x={148} y={82} s={14} a="start">Overload: slow trip</Tx><Tx x={210} y={150} s={14} a="start">Short circuit: short delay</Tx><Tx x={376} y={204} s={14} a="end">At once</Tx><Tx x={78} y={238} s={13} c={OK} b>No trip</Tx>
  </Dg>
);

export const mccbfeeder: Draw = () => (
  <Dg h={392} t="440 volt feeder with an MCCB, shunt trip and signal contacts">
    <W d="M100 6V24" c={L} /><circle cx={100} cy={40} r={17} fill="none" stroke={INK} strokeWidth={2.5} /><circle cx={100} cy={64} r={17} fill="none" stroke={INK} strokeWidth={2.5} /><Tx x={126} y={44} s={13} a="start">Transformer</Tx><Tx x={126} y={62} s={13} a="start" c={MU}>secondary 440 V, 50 Hz</Tx>
    <W d="M100 81V112" c={L} flow /><path d="M20 112H200" stroke={CU} strokeWidth={8} strokeLinecap="round" /><Tx x={206} y={117} s={13} a="start">Busbars L1 L2 L3</Tx>
    <W d="M100 116V148" c={L} flow /><Bv x={100} y={148} c={L} on /><path d="M92 196h16M88 202h24" stroke={MU} strokeWidth={0} /><Box x={66} y={142} w={60} h={74} c={A} f="none" dash="5 5" /><path d="M100 188v4h8v12h-8v6" stroke={L} strokeWidth={2.5} fill="none" /><Tx x={22} y={182} s={14} b a="start">Q1</Tx>
    <W d="M100 210V284" c={L} flow /><path d="M92 250l16 -10M92 256l16 -10M92 262l16 -10" stroke={L} strokeWidth={2} /><Tx x={118} y={258} s={13} a="start" c={MU}>3-core cable</Tx><Box x={52} y={284} w={96} h={44} /><Tx x={100} y={303} s={13}>Sub-board or</Tx><Tx x={100} y={319} s={13}>machine</Tx><W d="M148 306H172V336" c={E} /><Gnd x={172} y={330} />
    <Dash d="M126 166H226" /><Box x={226} y={152} w={34} h={28} c={BAD} /><Tx x={243} y={171} s={13} b>MX</Tx><Tx x={268} y={163} s={13} a="start">Shunt trip coil</Tx><Tx x={268} y={179} s={13} a="start" c={MU}>from the E-stop</Tx>
    <W d="M243 180V200M243 234V318" /><Dot x={243} y={276} r={3} /><Kt x={243} y={200} /><path d="M233 214h-14m0 -8v16" stroke={BAD} strokeWidth={3} /><Tx x={258} y={222} s={13} a="start">E-stop button</Tx><Tx x={254} y={281} s={13} a="start" c={MU}>control supply, L</Tx>
    <Dash d="M126 200H212V335H232" /><Kt x={243} y={318} /><W d="M243 352V372H264" /><circle cx={278} cy={372} r={13} fill={SOFT} stroke={OK} strokeWidth={2.5} /><Tx x={298} y={377} s={13} a="start">On lamp, to N</Tx><W d="M243 152V136H284" /><Tx x={290} y={141} s={13} a="start" c={MU}>to N</Tx><Tx x={258} y={340} s={13} a="start">Signal contact OF</Tx>
  </Dg>
);

/* ---------- MPCB ---------- */

export const mpcbstarter: Draw = () => (
  <Dg h={400} t="Direct-on-line motor starter with an MPCB and a contactor">
    <Tx x={85} y={16} s={14} b>Power, 440 V</Tx><Tx x={290} y={16} s={14} b>Control, 230 V</Tx><path d="M182 6V392" stroke={LN} strokeWidth={1.5} strokeDasharray="4 6" />
    {([[50, L, 'L1'], [85, L2, 'L2'], [120, L3, 'L3']] as const).map(([x, c, t], i) => <g key={t}><Tx x={x} y={36} s={13} c={c} b>{t}</Tx><W d={`M${x} 42V60`} c={c} flow /><Bv x={x} y={60} c={c} on /><path d={`M${x} 100v5h7v10h-7v6`} stroke={c} strokeWidth={2.5} fill="none" /><path d={`M${x} 120V196`} stroke={c} strokeWidth={2.5} /><path d={`M${x} 196v6M${x} 236v-8l-10 -20`} stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" /><path d={`M${x - 4} 202a4 4 0 0 1 8 0`} stroke={c} strokeWidth={2} fill="none" /><W d={`M${x} 236V272L${85 + (x - 85) * 0.5} 294`} c={c} flow /><Tx x={x + 9} y={142} s={11} c={MU}>{i * 2 + 2}</Tx></g>)}
    <Box x={26} y={54} w={118} h={70} c={A} f="none" dash="5 5" /><Tx x={148} y={84} s={13} a="start" b>Q1</Tx><Tx x={148} y={102} s={12} a="start" c={MU}>I &gt;</Tx><Dash d="M34 214H124" /><Tx x={138} y={222} s={13} a="start" b>KM1</Tx><Mot x={85} y={322} r={30} t="M" spin /><Tx x={85} y={374} s={13} c={MU}>3-phase motor</Tx><W d="M115 322H152V344" c={E} /><Gnd x={152} y={338} />
    <W d="M206 34H384" c={L} /><Tx x={200} y={39} s={13} a="end" c={L} b>L</Tx><W d="M206 364H384" c={N} /><Tx x={200} y={369} s={13} a="end" c={N} b>N</Tx>
    <W d="M240 34V60M240 94V112M240 146V176M240 210V250M240 290V364" /><Kt x={240} y={60} /><Kt x={240} y={112} nc /><Kt x={240} y={176} /><W d="M240 166H312V176M312 210V226H240" /><Kt x={312} y={176} /><Dot x={240} y={166} r={3} /><Dot x={240} y={226} r={3} />
    <path d="M226 124h-10m0 -7v14M226 192h-10m0 -7v14" stroke={INK} strokeWidth={2.5} /><Box x={222} y={250} w={36} h={40} c={A} /><Tx x={268} y={275} s={13} a="start" b>KM1 coil</Tx>
    <Tx x={256} y={82} s={13} a="start">Q1 signal contact</Tx><Tx x={256} y={134} s={13} a="start" c={BAD} b>Stop</Tx><Tx x={252} y={199} s={13} a="start" c={OK} b>Start</Tx><Tx x={322} y={199} s={13} a="start">KM1</Tx><Tx x={322} y={215} s={12} a="start" c={MU}>holds itself</Tx>
  </Dg>
);

export const mpcbsingle: Draw = () => (
  <Dg h={312} t="Single-phase motor wired through all three poles of an MPCB">
    <Box x={92} y={66} w={232} h={92} c={A} f="none" dash="5 5" /><Tx x={334} y={116} s={14} a="start" b>MPCB</Tx>
    {[130, 208, 286].map((x, i) => <g key={x}><Bv x={x} y={84} c={L} on /><path d={`M${x} 124v4h7v10h-7v8`} stroke={L} strokeWidth={2.5} fill="none" /><Tx x={x + 15} y={82} s={12} c={MU}>{i * 2 + 1}</Tx><Tx x={x + 17} y={154} s={12} c={MU}>{i * 2 + 2}</Tx></g>)}
    <W d="M130 20V84" c={L} flow /><W d="M130 146V176H168V48H208V84" c={L} flow /><W d="M208 146V176H246V48H286V84" c={L} flow /><W d="M286 146V240H206" c={L} flow /><Mot x={178} y={240} r={28} t="M" spin /><W d="M150 240H50V20" c={N} flow /><W d="M178 268V284" c={E} /><Gnd x={178} y={280} />
    <Tx x={130} y={14} s={14} c={L} b>L</Tx><Tx x={50} y={14} s={14} c={N} b>N</Tx><Tx x={300} y={246} s={13} a="start" c={MU}>220 V motor</Tx><Tx x={212} y={190} s={13} c={MU}>links</Tx>
  </Dg>
);

/* ---------- ELCB ---------- */

export const elcbinside: Draw = () => (
  <Dg h={372} t="Inside a current-operated ELCB: ring, trip coil and test button">
    <Tx x={130} y={16} s={14} c={L} b>L</Tx><Tx x={200} y={16} s={14} c={N} b>N</Tx><W d="M130 22V44" c={L} flow /><W d="M200 44V22" c={N} flow /><Bv x={130} y={44} c={L} on /><Bv x={200} y={44} c={N} on /><Dash d="M62 66H196" />
    <path d="M90 158A75 20 0 0 1 240 158" fill="none" stroke={STEEL} strokeWidth={13} /><W d="M130 84V296" c={L} flow /><W d="M200 296V84" c={N} flow /><path d="M90 158A75 20 0 0 0 240 158" fill="none" stroke={STEEL} strokeWidth={13} /><path d="M90 158A75 20 0 0 0 240 158" fill="none" stroke="#c6ced5" strokeWidth={3} />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${94 + i * 9} ${159 + i * 4}v14`} stroke={CU} strokeWidth={5} strokeLinecap="round" />)}<path d="M94 172V196H62V112M121 184V206H40V112" stroke={CU} strokeWidth={2.5} fill="none" />
    <Box x={30} y={84} w={44} h={28} c={BAD} /><Tx x={52} y={103} s={13} b>Trip</Tx><path d="M62 84V66" stroke={MU} strokeWidth={1.8} strokeDasharray="5 5" /><Tx x={250} y={176} s={13} a="start">Ring (CBCT)</Tx>
    <W d="M130 222H342V212M342 172V160M342 134V120H200" c={MU} w={2} /><Res x={342} y={192} v c={MU} len={40} /><path d="M342 160l-11 -20M342 134v4M326 149h-10m0 -7v14" stroke={A} strokeWidth={2.5} fill="none" strokeLinecap="round" /><Tx x={310} y={142} s={13} a="end" c={A} b>Test</Tx><Tx x={326} y={208} s={12} a="end" c={MU}>resistor</Tx><Dot x={130} y={222} r={3} c={L} /><Dot x={200} y={120} r={3} c={N} />
    <Box x={104} y={296} w={122} h={40} /><Tx x={165} y={321} s={14}>Appliance</Tx><W d="M226 316H300" c={BAD} flow /><Person x={318} y={280} c={BAD} /><Gnd x={318} y={346} /><Tx x={268} y={306} s={13} c={BAD} b>30 mA</Tx>
    <Tx x={122} y={282} s={13} a="end" c={L}>10.00 A</Tx><Tx x={208} y={282} s={13} a="start" c={N}>9.97 A</Tx><Tx x={22} y={232} s={13} a="start" c={MU}>coil sees</Tx><Tx x={22} y={248} s={13} a="start" c={MU}>the 30 mA</Tx>
  </Dg>
);

const Way = ({ x, ok }: { x: number; ok: boolean }) => {
  const c = ok ? OK : BAD;
  return (
    <g>
      <Tag x={x + 90} y={20} w={ok ? 70 : 78} t={ok ? 'Right' : 'Wrong'} c={c} /><Tx x={x + 40} y={56} s={13} c={L} b>L</Tx><Tx x={x + 90} y={56} s={13} c={N} b>N</Tx>
      <W d={`M${x + 40} 62V88`} c={L} flow /><W d={`M${x + 90} 88V62`} c={N} flow /><Bv x={x + 40} y={88} c={L} on /><Bv x={x + 90} y={88} c={N} on /><Box x={x + 14} y={82} w={96} h={54} c={A} f="none" dash="5 5" /><Tx x={x + 116} y={113} s={13} a="start">ELCB</Tx>
      <W d={`M${x + 40} 128V176`} c={L} flow /><Bv x={x + 40} y={176} c={L} on /><Tx x={x + 24} y={200} s={12} a="end" c={MU}>{ok ? 'MCB' : ''}</Tx><W d={`M${x + 40} 216V270`} c={L} flow /><Box x={x + 18} y={270} w={76} h={30} /><Tx x={x + 56} y={290} s={13}>Load</Tx>
      <W d={`M${x + 90} 128V166`} c={N} flow={ok} /><path d={`M${x + 74} 166h52`} stroke={N} strokeWidth={7} strokeLinecap="round" /><Tx x={x + 104} y={186} s={12} a="start" c={MU}>N bar</Tx>
      {ok ? <W d={`M${x + 86} 270V166`} c={N} flow /> : <><W d={`M${x + 94} 285H${x + 164}V72H${x + 92}`} c={BAD} flow /><Dot x={x + 90} y={72} r={3.5} c={BAD} /></>}
      <Tx x={x + 90} y={322} s={13} c={c} b>{ok ? 'All current goes' : 'N skips the ELCB:'}</Tx><Tx x={x + 90} y={339} s={13} c={c} b>{ok ? 'through the ELCB' : 'it trips for no reason'}</Tx>
    </g>
  );
};
export const elcbwiring: Draw = () => (
  <Dg h={350} t="Right and wrong neutral wiring for an ELCB">
    <path d="M200 8V340" stroke={LN} strokeWidth={1.5} strokeDasharray="4 6" /><Way x={6} ok /><Way x={208} ok={false} />
  </Dg>
);

export const elcbtest: Draw = () => (
  <Dg h={296} t="RCD tester connected between live and earth on the load side">
    <Tx x={90} y={18} s={14} c={L} b>L</Tx><Tx x={150} y={18} s={14} c={N} b>N</Tx><Tx x={340} y={18} s={14} c={E} b>PE</Tx><W d="M90 24V48" c={L} flow /><W d="M150 24V48" c={N} /><Bv x={90} y={48} c={L} on /><Bv x={150} y={48} c={N} on /><Box x={62} y={42} w={116} h={54} c={A} f="none" dash="5 5" /><Tx x={186} y={74} s={13} a="start" b>ELCB, on</Tx>
    <W d="M90 88V176H148" c={L} flow /><W d="M150 88V136" c={N} /><W d="M240 176H340V24" c={E} flow /><W d="M340 176V236" c={E} /><Gnd x={340} y={232} /><Meter x={194} y={176} t="RCD tester" s="30 mA, × ½ 1 5" /><Tx x={118} y={222} s={13} c={MU}>loads off</Tx>
    <Tx x={194} y={246} s={13}>The tester leaks a set current from</Tx><Tx x={194} y={263} s={13}>live to earth, and times the trip.</Tx><Tx x={194} y={286} s={13} c={BAD} b>This test is live: use safe probes</Tx>
  </Dg>
);

export const elcbvoltage: Draw = () => (
  <Dg h={250} t="Old voltage-operated ELCB with a coil between the frame and earth">
    <Tx x={26} y={42} s={14} c={L} b>L</Tx><Tx x={26} y={82} s={14} c={N} b>N</Tx><W d="M38 37H104M144 37H262" c={L} flow /><W d="M38 77H104M144 77H262" c={N} /><path d="M104 37h8l24 -12M136 37h8M104 77h8l24 -12M136 77h8" stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" /><Dash d="M124 31V150" />
    <Box x={262} y={22} w={124} h={76} c={STEEL} /><Tx x={324} y={76} s={12.5}>Appliance with</Tx><Tx x={324} y={90} s={12.5}>a metal frame</Tx><path d="M276 37l12 9-7 4 10 12" stroke={BAD} strokeWidth={2.5} fill="none" className="dg-pulse" />
    <W d="M315 98V164H206" c={E} flow /><Coil x={150} y={164} n={4} c={BAD} /><W d="M150 164H124V190" c={E} flow /><Gnd x={124} y={186} /><Tx x={178} y={146} s={13} c={BAD} b>Trip coil</Tx><Tx x={156} y={206} s={13} a="start" c={MU}>its own earth rod</Tx><Tx x={326} y={134} s={13} a="start" c={E}>PE wire</Tx><Tx x={200} y={238} s={13} c={MU}>Trips if the frame rises to about 50 V</Tx>
  </Dg>
);

/* ---------- vacuum and SF6 ---------- */

export const vacuuminside: Draw = () => (
  <Dg h={392} t="Cutaway of a vacuum interrupter">
    <defs>
      <linearGradient id="viCu" x1="0" x2="1"><stop offset="0" stopColor="#7d4b2a" /><stop offset="0.35" stopColor="#f0bd95" /><stop offset="1" stopColor="#8b5430" /></linearGradient>
      <linearGradient id="viSt" x1="0" x2="1"><stop offset="0" stopColor="#5c6670" /><stop offset="0.35" stopColor="#e3e8ec" /><stop offset="1" stopColor="#69737d" /></linearGradient>
      <linearGradient id="viCe" x1="0" x2="1"><stop offset="0" stopColor="#a99c89" /><stop offset="0.5" stopColor="#f3ebdf" /><stop offset="1" stopColor="#b3a693" /></linearGradient>
      <radialGradient id="viArc"><stop offset="0" stopColor="#ffffff" /><stop offset="0.4" stopColor="#9fd6ff" /><stop offset="1" stopColor="#4f7dff" stopOpacity="0" /></radialGradient>
    </defs>
    <rect x={146} y={72} width={108} height={232} fill="#10151c" /><rect x={126} y={72} width={20} height={232} fill="url(#viCe)" /><rect x={254} y={72} width={20} height={232} fill="url(#viCe)" />
    <rect x={122} y={62} width={156} height={12} rx={2} fill="url(#viSt)" /><rect x={122} y={302} width={156} height={12} rx={2} fill="url(#viSt)" />
    <path d="M156 110V232M244 110V232" stroke="url(#viSt)" strokeWidth={5} /><path d="M156 110l8 -10M244 110l-8 -10M156 232l8 10M244 232l-8 10" stroke={STEEL} strokeWidth={4} /><path d="M146 170h10M244 170h10" stroke={STEEL} strokeWidth={4} />
    <rect x={186} y={10} width={28} height={124} fill="url(#viCu)" /><rect x={168} y={134} width={64} height={18} rx={3} fill="url(#viCu)" /><path d="M172 149l10 -12M190 149l10 -12M208 149l10 -12" stroke="#5f3a22" strokeWidth={2} />
    <ellipse cx={200} cy={165} rx={42} ry={17} fill="url(#viArc)" className="dg-pulse" />
    <rect x={168} y={178} width={64} height={18} rx={3} fill="url(#viCu)" /><path d="M172 181l10 12M190 181l10 12M208 181l10 12" stroke="#5f3a22" strokeWidth={2} /><rect x={188} y={196} width={24} height={176} fill="url(#viCu)" />
    {[-1, 1].map((s) => <path key={s} d={`M${200 + s * 14} 246${Array.from({ length: 7 }, (_, i) => `l${s * (i % 2 ? -10 : 10)} 8`).join('')}`} stroke="url(#viSt)" strokeWidth={3.5} fill="none" />)}
    <Ar x1={232} y1={330} x2={232} y2={368} /><Tx x={242} y={356} s={13} a="start" c={A} b>6 to 20 mm gap</Tx>
    <Pt x={204} y={30} tx={292} ty={30} t="Fixed contact" /><Pt x={262} y={106} tx={292} ty={98} t="Ceramic body" /><Pt x={228} y={165} tx={292} ty={162} t="Arc in metal" /><Tx x={292} y={178} s={13} a="start">vapour</Tx><Pt x={222} y={272} tx={292} ty={262} t="Bellows" />
    <Pt x={156} y={130} tx={108} ty={118} t="Metal shield" a="end" /><Pt x={172} y={187} tx={108} ty={190} t="Moving contact" a="end" /><Pt x={166} y={262} tx={108} ty={262} t="High vacuum" a="end" /><Pt x={194} y={350} tx={108} ty={346} t="Drive rod side" a="end" />
  </Dg>
);

const Puff = ({ x, dy, n, t, arc }: { x: number; dy: number; n: string; t: string; arc?: boolean }) => (
  <g>
    <rect x={x - 54} y={44} width={108} height={238} rx={10} fill="#38bdf8" fillOpacity={0.12} stroke={MU} strokeWidth={2.5} /><rect x={x - 8} y={28} width={16} height={112} rx={3} fill="url(#pfCu)" />
    <rect x={x - 29} y={214} width={22} height={9} fill={STEEL} /><rect x={x + 7} y={214} width={22} height={9} fill={STEEL} /><path d={`M${x - 20} 223V282M${x + 20} 223V282`} stroke={STEEL} strokeWidth={4} />
    {arc && <ellipse cx={x} cy={151} rx={9} ry={17} fill="url(#pfArc)" className="dg-pulse" />}
    <g transform={`translate(0 ${dy})`}>
      <path d={`M${x - 32} 136V112L${x - 11} 96V122L${x - 16} 136ZM${x + 32} 136V112L${x + 11} 96V122L${x + 16} 136Z`} fill={PTFE} stroke={MU} strokeWidth={1.5} /><rect x={x - 15} y={118} width={6} height={32} fill="url(#pfCu)" /><rect x={x + 9} y={118} width={6} height={32} fill="url(#pfCu)" />
      <path d={`M${x - 34} 136V200M${x + 34} 136V200M${x - 34} 138H${x - 16}M${x + 16} 138H${x + 34}`} stroke={STEEL} strokeWidth={5} strokeLinecap="square" /><rect x={x - 15} y={148} width={30} height={6} fill="url(#pfCu)" /><rect x={x - 5} y={152} width={10} height={142 - dy} fill={STEEL} />
    </g>
    {arc && <><Ar x1={x - 24} y1={204} x2={x - 24} y2={186} c={N} /><Ar x1={x + 24} y1={204} x2={x + 24} y2={186} c={N} /><Ar x1={x - 19} y1={126} x2={x - 19} y2={92} c={N} /><Ar x1={x + 19} y1={126} x2={x + 19} y2={92} c={N} /></>}
    <Tag x={x} y={14} w={26} t={n} /><Tx x={x} y={312} s={14} b>{t}</Tx>
  </g>
);
export const sf6inside: Draw = () => (
  <Dg h={358} t="Three steps of an SF6 puffer breaker opening">
    <defs><linearGradient id="pfCu" x1="0" x2="1"><stop offset="0" stopColor="#7d4b2a" /><stop offset="0.4" stopColor="#f0bd95" /><stop offset="1" stopColor="#8b5430" /></linearGradient><radialGradient id="pfArc"><stop offset="0" stopColor="#ffffff" /><stop offset="0.45" stopColor="#ffb020" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></radialGradient></defs>
    <Puff x={66} dy={0} n="1" t="Closed" /><Puff x={200} dy={38} n="2" t="Opening" arc /><Puff x={334} dy={62} n="3" t="Open" />
    <Tx x={66} y={330} s={12} c={MU}>current flows</Tx><Tx x={200} y={330} s={12} c={MU}>gas blows out the arc</Tx><Tx x={334} y={330} s={12} c={MU}>gas insulates the gap</Tx><Tx x={200} y={350} s={12} c={N}>Blue = SF₆ gas under pressure</Tx>
  </Dg>
);

export const metalclad: Draw = () => (
  <Dg h={420} t="Side section of a metal-clad panel with four separate compartments">
    <rect x={52} y={30} width={300} height={356} fill={BG} stroke={MU} strokeWidth={4} /><path d="M52 126H160V30M196 30V386M196 172H352M160 126H196M52 300H196" stroke={MU} strokeWidth={3} fill="none" />
    <path d="M210 30l34 -12M262 30l34 -12M100 30" stroke={MU} strokeWidth={4} /><Ar x1={322} y1={26} x2={322} y2={6} c={BAD} /><Tx x={334} y={18} s={12} a="start" c={BAD}>arc gas out</Tx>
    <Box x={62} y={46} w={44} h={34} c={A} /><Tx x={84} y={68} s={13} b>Relay</Tx><path d="M116 52h32M116 62h32M116 72h32" stroke={L} strokeWidth={2} /><Tx x={106} y={104} s={13} c={MU}>A  Controls</Tx>
    {[[232, 62], [272, 84], [312, 106]].map(([x, y]) => <g key={x}><rect x={x - 6} y={y - 15} width={12} height={30} rx={2} fill={CU} /><rect x={x - 3} y={y + 15} width={6} height={10} fill={CERAMIC} /></g>)}<path d="M232 62V150H196" stroke={CU} strokeWidth={6} fill="none" /><Tx x={292} y={160} s={13} c={MU}>B  Busbars</Tx>
    <Box x={66} y={146} w={34} h={124} c={STEEL} /><Tx x={83} y={212} s={11}>Drive</Tx><rect x={118} y={140} width={30} height={132} rx={6} fill="#6f7f8b" /><rect x={123} y={146} width={7} height={120} rx={3} fill="#a9b6c0" /><path d="M148 156H196M148 256H196" stroke={CU} strokeWidth={7} /><path d="M184 144h16v24h-16M184 244h16v24h-16" fill={CERAMIC} stroke={MU} strokeWidth={1.5} /><path d="M58 284h120" stroke={STEEL} strokeWidth={5} /><circle cx={76} cy={291} r={5} fill={STEEL} /><circle cx={160} cy={291} r={5} fill={STEEL} /><path d="M100 178h18M100 236h18" stroke={MU} strokeWidth={4} />
    <Tx x={124} y={320} s={13} c={MU}>C  Breaker on</Tx><Tx x={124} y={336} s={13} c={MU}>its truck, above</Tx>
    <path d="M200 256H240V272" stroke={CU} strokeWidth={6} fill="none" /><rect x={222} y={270} width={36} height={34} rx={4} fill="#8c3b2a" /><Tx x={240} y={292} s={12} c="#ffffff" b>CT</Tx><path d="M240 304V326" stroke={CU} strokeWidth={6} /><path d="M232 326h16l5 26h-26Z" fill="#b5322a" /><path d="M240 352V404" stroke="#2f363e" strokeWidth={12} /><path d="M240 352V404" stroke={L} strokeWidth={2} strokeDasharray="4 4" />
    <path d="M240 222V256M240 222H296M296 222V232M296 266V372" stroke={E} strokeWidth={2.5} fill="none" /><path d="M296 266l-14 -32" stroke={E} strokeWidth={3.5} /><Tx x={306} y={258} s={12} a="start" c={E}>Earth</Tx><Tx x={306} y={272} s={12} a="start" c={E}>switch</Tx><path d="M206 372H344" stroke={E} strokeWidth={6} /><Tx x={290} y={200} s={13} c={MU}>D  Cables and CTs</Tx>
    <Tx x={46} y={210} s={13} a="end" c={A} b>Front</Tx><Tx x={306} y={362} s={12} a="start" c={E}>PE bar</Tx><Tx x={120} y={408} s={12} c={MU}>Steel walls between A, B, C and D</Tx>
  </Dg>
);

/* ---------- high-voltage circuits ---------- */

const Ct = ({ x, y }: { x: number; y: number }) => <><circle cx={x} cy={y} r={11} fill="none" stroke={INK} strokeWidth={2.5} /><path d={`M${x - 11} ${y}H${x - 34}`} stroke={MU} strokeWidth={2} /></>;
const Sw = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y}v8M${x - 7} ${y + 8}h14M${x} ${y + 38}v-8l-13 -20`} stroke={INK} strokeWidth={2.5} fill="none" strokeLinecap="round" />;
const Relay = ({ y, to, t }: { y: number; to: number; t: string }) => <><Box x={12} y={y - 28} w={96} h={56} c={A} /><Tx x={60} y={y - 7} s={13} b>Relay</Tx><Tx x={60} y={y + 13} s={12} c={MU}>{t}</Tx><path d={`M60 ${y - 28}V${to}H132`} stroke={BAD} strokeWidth={2} strokeDasharray="5 5" fill="none" /><Tx x={66} y={to - 6} s={12} a="start" c={BAD}>trip</Tx></>;
const Say = ({ y, t, s }: { y: number; t: string; s?: string }) => <><Tx x={194} y={y} s={13.5} a="start" b>{t}</Tx>{s && <Tx x={194} y={y + 16} s={12.5} a="start" c={MU}>{s}</Tx>}</>;

export const feeder33kv: Draw = () => (
  <Dg h={448} t="Single-line diagram of a 33 kV feeder to a transformer">
    <W d="M150 4V58" c={L} flow /><Say y={22} t="33 kV line, 50 Hz" s="three phases drawn as one" /><W d="M150 40H92V52" c={L} /><Box x={83} y={52} w={18} h={34} r={2} /><path d="M92 58v18m-4 -6l4 6l4 -6" stroke={INK} strokeWidth={2} fill="none" /><Gnd x={92} y={86} /><Tx x={76} y={66} s={13} a="end">Surge</Tx><Tx x={76} y={81} s={13} a="end">arrester</Tx>
    <Sw x={150} y={58} /><Say y={80} t="Isolator" s="opened only with no load" /><W d="M150 96V134" c={L} flow /><Bv x={150} y={134} c={A} on /><Say y={152} t="SF₆ or vacuum breaker" s="36 kV, 1250 A, 25 kA" /><W d="M150 174V236" c={L} flow /><Ct x={150} y={206} /><Say y={204} t="Current transformers" s="such as 200/5 A" /><Relay y={206} to={154} t="50/51 50N/51N" />
    <Sw x={150} y={236} /><Say y={260} t="Isolator" /><W d="M150 274V298" c={L} flow /><circle cx={150} cy={316} r={18} fill="none" stroke={INK} strokeWidth={2.5} /><circle cx={150} cy={342} r={18} fill="none" stroke={INK} strokeWidth={2.5} /><Say y={324} t="Transformer" s="33 kV to 440 V" />
    <W d="M150 360V384" c={L2} flow /><path d="M70 384H230" stroke={CU} strokeWidth={7} strokeLinecap="round" /><Tx x={240} y={389} s={13} a="start">440 V busbars</Tx>{[95, 150, 205].map((x) => <g key={x}><Bv x={x} y={390} c={L2} on /></g>)}<Tx x={240} y={418} s={13} a="start">MCCBs to the plant</Tx>
  </Dg>
);
export const feeder3kv: Draw = () => (
  <Dg h={430} t="Single-line diagram of a 3.3 kV motor feeder">
    <path d="M60 24H240" stroke={CU} strokeWidth={8} strokeLinecap="round" /><Tx x={250} y={29} s={13.5} a="start" b>3.3 kV busbars, 50 Hz</Tx><W d="M150 28V54" c={L} flow /><path d="M138 54l12 12l12 -12M138 63l12 12l12 -12" stroke={INK} strokeWidth={2.5} fill="none" /><W d="M150 75V88" c={L} /><Bv x={150} y={88} c={A} on /><W d="M150 128V138" c={L} /><path d="M138 150l12 -12l12 12M138 159l12 -12l12 12" stroke={INK} strokeWidth={2.5} fill="none" />
    <Say y={104} t="Vacuum breaker on a truck" s="arrows = plug-in contacts" /><W d="M150 148V330" c={L} flow /><Ct x={150} y={188} /><Say y={186} t="Current transformers" s="overload and short circuit" /><Relay y={188} to={108} t="motor type" />
    <W d="M150 226H96V236" c={L} /><Box x={87} y={236} w={18} h={32} r={2} /><Gnd x={96} y={268} /><Tx x={80} y={250} s={13} a="end">Surge</Tx><Tx x={80} y={265} s={13} a="end">limiter</Tx>
    <W d="M150 226H176V232M176 262V268" c={E} /><path d="M176 262l-12 -24" stroke={E} strokeWidth={3} /><Gnd x={176} y={266} /><Tx x={200} y={258} s={13.5} a="start" b>Earth switch</Tx><ellipse cx={150} cy={312} rx={26} ry={9} fill="none" stroke={A} strokeWidth={4} /><Say y={310} t="Ring CT round the cable" s="finds small earth faults" /><Mot x={150} y={360} r={30} t="M" spin /><Say y={362} t="3.3 kV motor" s="hundreds of kW" /><W d="M120 360H84V384" c={E} /><Gnd x={84} y={378} />
  </Dg>
);

const Control = ({ gas }: { gas?: boolean }): ReactNode => {
  const y1 = gas ? 148 : 0; const end = gas ? 196 : 148; const c = end + 38;
  return (
    <Dg h={c + 128} t={gas ? 'Close and trip circuit of an SF6 breaker with gas lockout' : 'Close and trip circuit of a vacuum breaker'}>
      <W d="M14 28H388" c={BAD} /><W d={`M14 ${c + 96}H388`} c={N} /><Tx x={14} y={18} s={13} a="start" c={BAD} b>+ 110 V DC</Tx><Tx x={14} y={c + 116} s={13} a="start" c={N} b>− 110 V DC</Tx>
      <W d={`M44 28V50M44 84V98M44 132V${gas ? y1 : end}${gas ? `M44 ${y1 + 34}V${end}` : ''}M44 ${end + 34}V${c + 20}M44 ${c + 56}V${c + 96}`} /><Kt x={44} y={50} /><Tx x={58} y={72} s={13} a="start" c={OK} b>Close switch</Tx><Kt x={44} y={98} /><Tx x={58} y={120} s={13} a="start">Spring charged</Tx>
      {gas && <><Kt x={44} y={y1} c={A} /><Tx x={58} y={y1 + 22} s={13} a="start" c={A} b>Gas pressure OK</Tx><Kt x={196} y={y1} c={A} /><Tx x={210} y={y1 + 22} s={13} a="start" c={A} b>Gas pressure OK</Tx></>}
      <Kt x={44} y={end} nc /><Tx x={62} y={end + 23} s={13} a="start">52b: breaker open</Tx><Box x={26} y={c + 20} w={36} h={36} c={OK} /><Tx x={44} y={c + 43} s={13} b>CC</Tx><Tx x={70} y={c + 43} s={13} a="start" c={MU}>closing coil</Tx>
      <W d={`M196 28V50M196 84V${gas ? y1 : end}${gas ? `M196 ${y1 + 34}V${end}` : ''}M196 ${end + 34}V${c + 20}M196 ${c + 56}V${c + 96}M196 40H264V50M264 84V98H196`} /><Dot x={196} y={40} r={3} /><Dot x={196} y={98} r={3} /><Kt x={196} y={50} /><Tx x={204} y={72} s={13} a="start" c={BAD} b>Trip</Tx><Kt x={264} y={50} /><Tx x={274} y={66} s={13} a="start">Relay</Tx><Tx x={274} y={81} s={12} a="start" c={MU}>50/51</Tx>
      <Kt x={196} y={end} /><Tx x={210} y={end + 23} s={13} a="start">52a: closed</Tx><Box x={178} y={c + 20} w={36} h={36} c={BAD} /><Tx x={196} y={c + 43} s={13} b>TC</Tx><Tx x={222} y={c + 43} s={13} a="start" c={MU}>trip coil</Tx>
      <W d={`M352 28V98M352 132V${c + 20}M352 ${c + 56}V${c + 96}`} /><Kt x={352} y={98} nc /><Tx x={340} y={116} s={12.5} a="end">limit</Tx><Tx x={340} y={131} s={12.5} a="end">switch</Tx><Mot x={352} y={c + 38} r={18} /><Tx x={344} y={c + 76} s={12.5} a="end" c={MU}>spring motor</Tx>
    </Dg>
  );
};
export const vcbcontrol: Draw = () => <Control />;
export const sf6control: Draw = () => <Control gas />;

/* ---------- tests ---------- */

const Pole = ({ x, y, on }: { x: number; y: number; on?: boolean }) => <g><rect x={x - 62} y={y - 24} width={124} height={42} rx={6} fill={SOFT} stroke={LN} strokeWidth={1.5} /><path d={`M${x - 62} ${y}H${x - 26}M${x + 62} ${y}H${x + 26}l${on ? '-52 0' : '-48 -17'}`} stroke={CU} strokeWidth={6} strokeLinecap="round" fill="none" /><Dot x={x - 62} y={y} r={5} c={CU} /><Dot x={x + 62} y={y} r={5} c={CU} /></g>;
const Meter = ({ x, y, t, s }: { x: number; y: number; t: string; s: string }) => <g><Box x={x - 54} y={y - 21} w={108} h={42} c={A} f={SOFT} r={6} /><Tx x={x} y={y - 2} s={14} b>{t}</Tx><Tx x={x} y={y + 14} s={11.5} c={MU}>{s}</Tx></g>;
const Tests = ({ hv }: { hv?: boolean }): ReactNode => (
  <Dg h={486} t={hv ? 'How to connect the testers to a high-voltage breaker' : 'How to connect the testers to a low-voltage breaker'}>
    <Tx x={8} y={18} s={14} a="start" b>1. Insulation, all dead</Tx><Pole x={92} y={56} /><Meter x={92} y={118} t="MΩ" s={hv ? '2.5 or 5 kV DC' : '500 or 1000 V DC'} /><W d="M38 118H18V56H30M146 118H166V56H154" c={BAD} w={2} /><Tx x={92} y={156} s={12.5} c={MU}>open: across the gap</Tx>
    <Pole x={302} y={56} on /><Meter x={302} y={118} t="MΩ" s={hv ? '2.5 or 5 kV DC' : '500 or 1000 V DC'} /><W d="M248 118H228V56H240M356 118H378V126" c={BAD} w={2} /><Gnd x={378} y={122} /><Tx x={296} y={156} s={12.5} c={MU}>closed: pole to earth</Tx>
    <path d="M8 170H392" stroke={LN} strokeWidth={1.5} /><Tx x={8} y={192} s={14} a="start" b>2. Contact resistance, closed</Tx><Pole x={200} y={232} on /><Meter x={200} y={292} t="µΩ" s={hv ? '100 A DC or more' : 'maker’s current'} /><W d="M146 300H92V232H138M254 300H308V232H262" c={BAD} w={3} flow /><W d="M146 284H112V246H142M254 284H288V246H258" c={N} w={2} /><Tx x={84} y={270} s={12.5} a="end" c={BAD}>current leads</Tx><Tx x={316} y={270} s={12.5} a="start" c={BAD}>outside</Tx><Tx x={102} y={330} s={12.5} c={N}>volt leads inside</Tx>
    <path d="M8 344H392" stroke={LN} strokeWidth={1.5} /><Tx x={8} y={366} s={14} a="start" b>{hv ? '3. AC withstand test, 50 Hz' : '3. Trip test with a current set'}</Tx>
    {hv ? <><Pole x={270} y={410} on /><Box x={40} y={388} w={92} h={44} c={BAD} r={6} /><Tx x={86} y={407} s={14} b>AC set</Tx><Tx x={86} y={423} s={11.5} c={MU}>kV, 1 minute</Tx><W d="M132 410H208" c={BAD} flow /><W d="M86 432V446" c={E} /><Gnd x={86} y={444} /><path d="M190 448H392" stroke={BAD} strokeWidth={2.5} strokeDasharray="8 6" /><Tx x={291} y={470} s={12.5} c={BAD} b>barrier: everybody stays behind</Tx></>
      : <><Pole x={270} y={410} on /><Meter x={78} y={410} t="A + time" s="injection set" /><W d="M132 402H170V410H208M332 410H362V454H104V431" c={BAD} w={3} flow /><Tx x={240} y={474} s={12.5} c={MU}>Compare the time with the maker’s curve</Tx></>}
  </Dg>
);
export const lvtests: Draw = () => <Tests />;
export const hvtests: Draw = () => <Tests hv />;
