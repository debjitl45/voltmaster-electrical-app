import { A, Ar, Axes, BAD, BG, Box, Coil, Dg, Dot, E, Gnd, INK, L, L2, L3, LN, MU, Mot, N, OK, Person, Res, SOFT, Tx, W, plot, type Draw } from './kit';
import { Bus, Bv, CU, Dash, Fn, Hd, Kc, Kh, Km, Kt, Lp, Meter, Ol, Pb, Pt, Rule, STEEL, Tr } from './symbols';

/* Drawings for the transformer, motor, motor control centre, contactor and drive guides. */
const PH = [[L, 'L1'], [L2, 'L2'], [L3, 'L3']] as const;
const OIL = '#caa13c';

/* ---------- transformer ---------- */

export const transinside: Draw = () => (
  <Dg h={326} t="Inside an oil-filled transformer">
    <rect x={120} y={104} width={168} height={178} rx={4} fill={OIL} opacity={0.2} /><rect x={120} y={104} width={168} height={178} rx={4} fill="none" stroke={STEEL} strokeWidth={4} />
    <rect x={20} y={30} width={100} height={34} rx={14} fill="none" stroke={STEEL} strokeWidth={3} /><path d="M23 48H117V52C116 60 112 62 106 62H34C28 62 24 60 23 48Z" fill={OIL} opacity={0.35} /><Tx x={70} y={22} s={13}>Conservator</Tx>
    <path d="M104 64V112H120" stroke={STEEL} strokeWidth={6} fill="none" /><Box x={92} y={74} w={24} h={20} c={BAD} /><Tx x={87} y={89} s={12.5} a="end">Buchholz</Tx>
    <path d="M22 54V104" stroke={STEEL} strokeWidth={4} /><rect x={13} y={104} width={18} height={30} rx={3} fill="#2451b8" stroke={STEEL} strokeWidth={2} /><Tx x={6} y={150} s={12.5} a="start">Breather</Tx>
    {[150, 180, 210].map((x) => <g key={x}><rect x={x - 5} y={60} width={10} height={46} fill="#a5532f" />{[66, 74, 82, 90].map((y) => <path key={y} d={`M${x - 10} ${y}h20`} stroke="#a5532f" strokeWidth={4} strokeLinecap="round" />)}<path d={`M${x} 60v-10`} stroke={CU} strokeWidth={4} /></g>)}<Tx x={180} y={42} s={13}>HV bushings</Tx>
    {[240, 254, 268].map((x) => <g key={x}><rect x={x - 4} y={86} width={8} height={20} fill="#a5532f" /><path d={`M${x} 86v-8`} stroke={CU} strokeWidth={4} /></g>)}<Tx x={254} y={70} s={13}>LV</Tx>
    <rect x={142} y={128} width={124} height={134} fill={STEEL} /><rect x={156} y={142} width={34} height={106} fill="#1c2228" /><rect x={204} y={142} width={48} height={106} fill="#1c2228" />
    <rect x={190} y={128} width={14} height={134} fill={STEEL} /><rect x={238} y={128} width={14} height={134} fill={STEEL} /><rect x={252} y={142} width={14} height={106} fill={STEEL} />
    {[149, 197, 245].map((x) => <g key={x}>{[-1, 1].map((s) => <g key={s}><rect x={x + s * 11 - 2.5} y={150} width={5} height={90} fill={N} /><rect x={x + s * 18.5 - 3.5} y={150} width={7} height={90} fill={L} /></g>)}<rect x={x - 7} y={130} width={14} height={130} fill={STEEL} /></g>)}
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={306 + i * 11} y={124} width={6} height={140} rx={2} fill={STEEL} />)}<path d="M288 126H360M288 262H360" stroke={STEEL} strokeWidth={6} /><Ar x1={338} y1={100} x2={368} y2={100} c={BAD} /><Tx x={332} y={105} s={12.5} a="end">hot oil</Tx><Ar x1={376} y1={130} x2={376} y2={256} c={N} /><Tx x={340} y={284} s={12.5}>cooled oil</Tx>
    <Pt x={160} y={232} tx={92} ty={196} a="end" t="LV winding" /><Pt x={130.5} y={214} tx={92} ty={226} a="end" t="HV winding" /><Pt x={149} y={255} tx={92} ty={256} a="end" t="Steel core" /><Tx x={204} y={306} s={13}>Tank full of insulating oil</Tx><Tx x={334} y={306} s={13}>Radiators</Tx>
  </Dg>
);

export const dyn11: Draw = () => (
  <Dg h={344} t="Connection of a Dyn11 transformer">
    <Hd x={90} y={18} a="middle">33 kV side: delta</Hd><Hd x={310} y={18} a="middle">440 V side: star</Hd><Rule d="M200 6V190" />
    {PH.map(([c, t], i) => { const x = 42 + i * 50; return <g key={t}><Tx x={x} y={42} s={13} c={c} b>{['1U', '1V', '1W'][i]}</Tx><W d={`M${x} 48V78`} c={c} /><Coil x={x} y={78} n={4} s={15} v c={c} /><W d={i < 2 ? `M${x} 138V146L${x + 50} 68` : `M${x} 138V166H16V66H42`} c={c} /><Dot x={x} y={i === 0 ? 66 : 68} r={3} c={c} /></g>; })}
    {PH.map(([c, t], i) => { const x = 250 + i * 45; return <g key={t}><Tx x={x} y={42} s={13} c={c} b>{['2U', '2V', '2W'][i]}</Tx><W d={`M${x} 48V78`} c={c} flow /><Coil x={x} y={78} n={4} s={15} v c={c} /><W d={`M${x} 138V156`} c={N} /></g>; })}
    <W d="M232 156H340M376 156H340M232 156V168" c={N} /><Dot x={250} y={156} r={3} c={N} /><Dot x={295} y={156} r={3} c={N} /><Dot x={340} y={156} r={3} c={N} /><Gnd x={232} y={162} /><Tx x={380} y={161} s={13} a="start" c={N} b>2N</Tx>
    <path d="M8 198H392" stroke={LN} strokeWidth={1.5} />
    <circle cx={84} cy={274} r={56} fill={SOFT} stroke={LN} strokeWidth={2} />{Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return <path key={i} d={`M${84 + 49 * Math.sin(a)} ${274 - 49 * Math.cos(a)}L${84 + 56 * Math.sin(a)} ${274 - 56 * Math.cos(a)}`} stroke={MU} strokeWidth={2} />; })}
    <Ar x1={84} y1={274} x2={84} y2={228} c={L} w={3.5} /><Ar x1={84} y1={274} x2={65} y2={241} c={N} w={3.5} /><Tx x={97} y={238} s={12.5} a="start" c={L} b>HV</Tx><Tx x={54} y={258} s={12.5} c={N} b>LV</Tx>
    <Tx x={160} y={226} s={13.5} a="start"><tspan fontWeight={700}>D</tspan>  high voltage in delta</Tx><Tx x={160} y={250} s={13.5} a="start"><tspan fontWeight={700}>y</tspan>  low voltage in star</Tx><Tx x={160} y={274} s={13.5} a="start"><tspan fontWeight={700}>n</tspan>  neutral brought out</Tx><Tx x={160} y={298} s={13.5} a="start"><tspan fontWeight={700}>11</tspan>  LV stands at 11 o’clock:</Tx><Tx x={160} y={316} s={13.5} a="start" c={MU}>it leads the HV by 30°</Tx>
  </Dg>
);

export const transprotect: Draw = () => (
  <Dg h={336} t="Protection scheme of a power transformer">
    <W d="M150 4V20" c={L} flow /><Bv x={150} y={20} c={L} on /><Tx x={132} y={38} s={13} a="end" b>VCB</Tx><Tx x={132} y={54} s={12} a="end" c={MU}>33 kV</Tx><W d="M150 60V106" c={L} flow /><circle cx={150} cy={82} r={11} fill="none" stroke={INK} strokeWidth={2.5} />
    <Tr x={150} y={106} r={20} /><W d="M150 174V226" c={L2} flow /><circle cx={150} cy={206} r={11} fill="none" stroke={INK} strokeWidth={2.5} /><Bv x={150} y={226} c={L2} on /><Tx x={132} y={244} s={13} a="end" b>ACB</Tx><Tx x={132} y={260} s={12} a="end" c={MU}>440 V</Tx><W d="M150 266V288" c={L2} flow /><Bus x1={60} x2={236} y={288} />
    <W d="M130 154H94V196" c={N} /><circle cx={94} cy={176} r={10} fill="none" stroke={INK} strokeWidth={2.5} /><Gnd x={94} y={192} />
    <path d="M161 82H232M180 82V124H232M161 206H180V124" stroke={MU} strokeWidth={2} fill="none" /><Dot x={180} y={82} r={3} c={MU} /><Dot x={180} y={124} r={3} c={MU} /><path d="M84 176H70M139 206H112V222H36V198" stroke={MU} strokeWidth={2} fill="none" /><path d="M170 146H210V174H232" stroke={OIL} strokeWidth={2} strokeDasharray="2 4" fill="none" />
    <Fn x={232} y={62} w={140} h={38} t="50/51 Overcurrent" s="HV side" /><Fn x={232} y={106} w={140} h={38} t="87 Differential" s="in compared with out" /><Fn x={232} y={150} w={140} h={48} t="On the tank" s="gas, pressure, heat" /><Fn x={4} y={156} w={66} h={42} t="64R" s="earth" />
    <Box x={232} y={216} w={140} h={42} c={BAD} f={SOFT} /><Tx x={302} y={234} s={13.5} b>86 Lockout relay</Tx><Tx x={302} y={250} s={12} c={MU}>reset by hand only</Tx><path d="M372 81H388V237H374M372 125H388M372 174H388" stroke={BAD} strokeWidth={2} fill="none" /><path d="M381 232l-7 5l7 5" stroke={BAD} strokeWidth={2} fill="none" />
    <Dash c={BAD} d="M232 228H204V40H160M232 246H160" /><Tx x={210} y={34} s={12.5} a="start" c={BAD} b>trips both breakers</Tx><Tx x={200} y={322} s={13} c={MU}>64R also trips 86. No relay may re-close after 86.</Tx>
  </Dg>
);

export const transalarm: Draw = () => {
  const row = (y: number, t: string, x: string) => <g key={t}><Tx x={36} y={y - 7} s={12.5} a="start">{x}</Tx><W d={`M28 ${y}H176M210 ${y}H236`} /><Kh x={176} y={y} c={y < 180 ? A : BAD} /></g>;
  return (
    <Dg h={340} t="Alarm and trip contacts of the devices on a transformer tank">
      <W d="M28 20V326" c={BAD} /><W d="M384 20V326" c={N} /><Tx x={36} y={18} s={13} a="start" c={BAD} b>+ 110 V DC</Tx><Tx x={376} y={18} s={13} a="end" c={N} b>−</Tx>
      {([[56, 'Buchholz: slow gas'], [90, 'Oil hot, stage 1'], [124, 'Winding hot, stage 1'], [158, 'Oil level low']] as const).map(([y, x]) => row(y, `a${y}`, x))}<W d="M236 56V158M236 107H279M301 107H384" /><Lp x={290} y={107} /><Dot x={236} y={107} r={3} /><Tx x={302} y={84} s={13.5} c={A} b>Alarm</Tx><Tx x={306} y={136} s={12.5} c={MU}>lamp and horn</Tx>
      {([[210, 'Buchholz: oil surge'], [244, 'Pressure relief'], [278, 'Oil hot, stage 2'], [312, 'Winding hot, stage 2']] as const).map(([y, x]) => row(y, `t${y}`, x))}<W d="M236 210V312M236 261H270M314 261H384" /><Dot x={236} y={261} r={3} /><Box x={270} y={243} w={44} h={36} c={BAD} /><Tx x={292} y={266} s={14} b>86</Tx><Tx x={302} y={232} s={13.5} c={BAD} b>Trip</Tx><Tx x={310} y={298} s={12.5} c={MU}>opens HV and LV</Tx>
    </Dg>
  );
};

export const transtests: Draw = () => (
  <Dg h={448} t="How to connect the testers to a transformer">
    <Hd x={8} y={18}>1. Insulation, all cables off</Hd><Box x={170} y={66} w={170} h={56} c={STEEL} /><Tx x={255} y={100} s={13}>transformer tank</Tx>{[190, 212, 234].map((x) => <path key={x} d={`M${x} 66V46`} stroke="#a5532f" strokeWidth={7} />)}{[276, 296, 316].map((x) => <path key={x} d={`M${x} 66V54`} stroke="#a5532f" strokeWidth={6} />)}
    <W d="M190 44H234" c={CU} w={4} /><W d="M276 50H316" c={CU} w={4} /><Tx x={212} y={36} s={12.5}>HV linked</Tx><Tx x={296} y={42} s={12.5}>LV linked</Tx><Meter x={64} y={80} t="MΩ" s="up to 5 kV DC" /><W d="M64 59V44H190" c={BAD} w={2} /><W d="M316 50H366V122M64 101V128H366M340 110H366" c={E} w={2} /><Gnd x={366} y={124} />
    <path d="M8 160H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={182}>2. Ratio, on every tap</Hd><Tr x={200} y={196} r={24} /><Meter x={66} y={236} t="Ratio" s="turns tester" /><W d="M66 215V206H178" c={L} w={2} /><W d="M66 257V268H182" c={N} w={2} /><Tx x={150} y={200} s={12.5} c={L}>HV</Tx><Tx x={150} y={284} s={12.5} c={N}>LV</Tx><Tx x={246} y={222} s={13} a="start">33 000 to 440 V: 75 to 1</Tx><Tx x={246} y={242} s={13} a="start" c={MU}>Allowed error is</Tx><Tx x={246} y={258} s={13} a="start" c={MU}>usually 0.5 %</Tx>
    <path d="M8 298H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={320}>3. Oil strength</Hd><path d="M150 348V424H286V348" stroke={STEEL} strokeWidth={4} fill={OIL} fillOpacity={0.25} /><path d="M140 388H200M296 388H236" stroke={STEEL} strokeWidth={5} /><circle cx={204} cy={388} r={12} fill={STEEL} /><circle cx={232} cy={388} r={12} fill={STEEL} /><path className="dg-pulse" d="M216 388l2 -5l1 8l2 -6" stroke={BAD} strokeWidth={2.5} fill="none" /><Tx x={218} y={368} s={12.5}>2.5 mm gap</Tx>
    <Box x={14} y={364} w={92} h={46} c={BAD} r={6} /><Tx x={60} y={383} s={14} b>kV</Tx><Tx x={60} y={400} s={12} c={MU}>raised slowly</Tx><W d="M106 388H140" c={BAD} flow /><W d="M296 388H318V398" c={E} /><Gnd x={318} y={396} /><Tx x={304} y={352} s={13} a="start">Note the kV</Tx><Tx x={304} y={368} s={13} a="start">at the spark</Tx>
  </Dg>
);

/* ---------- motor ---------- */

export const motorinside: Draw = () => (
  <Dg h={290} t="Cutaway of a three-phase motor">
    <rect x={76} y={70} width={212} height={160} rx={6} fill={BG} stroke={STEEL} strokeWidth={5} /><path d="M62 52H30C22 52 18 60 18 70V230C18 240 22 248 30 248H62" stroke={STEEL} strokeWidth={4} fill="none" />
    <Box x={146} y={36} w={72} h={34} c={STEEL} /><Tx x={182} y={28} s={13}>Terminal box</Tx>{[164, 182, 200].map((x, i) => <W key={x} d={`M${x} 42V92`} c={PH[i][0]} w={2} />)}
    {[84, 180].map((y) => <g key={y}><rect x={112} y={y} width={140} height={36} fill={STEEL} />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${122 + i * 10} ${y}v36`} stroke={BG} strokeWidth={1.2} />)}<rect x={92} y={y + 6} width={20} height={24} rx={8} fill={CU} /><rect x={252} y={y + 6} width={20} height={24} rx={8} fill={CU} /></g>)}
    <rect x={114} y={124} width={136} height={52} fill="#5d6873" /><path d="M110 129H254M110 171H254" stroke={CU} strokeWidth={6} /><rect x={36} y={142} width={336} height={16} fill={STEEL} stroke={INK} strokeWidth={1} />
    {[80, 270].map((x) => <g key={x}><rect x={x} y={130} width={14} height={12} fill={BG} stroke={INK} strokeWidth={1.5} /><rect x={x} y={158} width={14} height={12} fill={BG} stroke={INK} strokeWidth={1.5} /><circle cx={x + 7} cy={136} r={4} fill={STEEL} /><circle cx={x + 7} cy={164} r={4} fill={STEEL} /></g>)}
    <path d="M44 74V142M44 158V226" stroke={N} strokeWidth={8} strokeLinecap="round" /><Ar x1={4} y1={100} x2={34} y2={100} c={N} /><Ar x1={58} y1={60} x2={96} y2={60} c={N} /><Ar x1={58} y1={240} x2={96} y2={240} c={N} />
    <Pt x={240} y={98} tx={304} ty={76} t="Stator core" /><Pt x={262} y={104} tx={304} ty={98} t="Winding" /><Pt x={277} y={136} tx={304} ty={122} t="Bearing" /><Tx x={344} y={176} s={13}>Shaft</Tx><Pt x={236} y={166} tx={304} ty={204} t="Rotor cage" /><Tx x={44} y={270} s={13}>Fan</Tx><Tx x={182} y={258} s={13}>Cooling air runs along the ribs</Tx>
  </Dg>
);

export const stardeltapower: Draw = () => (
  <Dg h={400} t="Power circuit of a star-delta starter">
    {PH.map(([c, t], i) => { const x = 50 + i * 36; const d = 222 + i * 36; const k = 340 + i * 20; return <g key={t}>
      <Tx x={x} y={16} s={13} c={c} b>{t}</Tx><W d={`M${x} 22V34`} c={c} flow /><Bv x={x} y={34} c={c} on /><W d={`M${x} 74V122`} c={c} flow /><W d={`M${x} ${86 + i * 9}H${d}V122`} c={c} /><Dot x={x} y={86 + i * 9} r={3} c={c} /><Km x={x} y={122} c={c} on /><Ol x={x} y={166} c={c} /><W d={`M${x} 162V166M${x} 190V250`} c={c} />
      <Km x={d} y={122} c={c} /><W d={`M${d} 162V250`} c={c} /><W d={`M${d} ${186 + i * 9}H${k}V218`} c={c} /><Dot x={d} y={186 + i * 9} r={3} c={c} /><Km x={k} y={218} c={c} on /></g>; })}
    <W d="M340 258V270H380V258M360 258V270" c={INK} /><Tx x={360} y={288} s={12.5} c={MU}>star point</Tx>
    <Dash d="M40 144H132M212 144H304M330 240H390" /><Tx x={22} y={60} s={13.5} b>Q1</Tx><Tx x={22} y={150} s={13.5} b>KM1</Tx><Tx x={22} y={183} s={13.5} b>F1</Tx><Tx x={186} y={150} s={13.5} b>KM2</Tx><Tx x={316} y={136} s={12.5} a="start" c={MU}>delta</Tx><Tx x={344} y={176} s={13.5} b>KM3</Tx><Tx x={316} y={150} s={12.5} a="start" c={MU}>contactor</Tx>
    <Box x={26} y={250} w={292} h={92} c={A} f="none" /><W d="M50 250V276H258V250" c={L} /><W d="M86 250V296H294V250" c={L2} /><W d="M122 250V316H222V250" c={L3} />{[276, 296, 316].map((y, i) => <Res key={y} x={172} y={y} c={PH[i][0]} len={50} />)}
    {['U1', 'V1', 'W1'].map((t, i) => <Tx key={t} x={61 + i * 36} y={266} s={12} b>{t}</Tx>)}{['W2', 'U2', 'V2'].map((t, i) => <Tx key={t} x={233 + i * 36} y={266} s={12} b>{t}</Tx>)}<Tx x={172} y={336} s={12} c={MU}>three motor windings</Tx>
    <Tx x={26} y={366} s={13.5} a="start"><tspan fontWeight={700}>Start:</tspan> KM1 and KM3 closed, winding in star</Tx><Tx x={26} y={386} s={13.5} a="start"><tspan fontWeight={700}>Run:</tspan> KM1 and KM2 closed, winding in delta</Tx>
  </Dg>
);

export const stardeltacontrol: Draw = () => (
  <Dg h={420} t="Control circuit of a star-delta starter">
    <W d="M30 26H388" c={L} /><W d="M30 384H388" c={N} /><Tx x={22} y={31} s={13} a="end" c={L} b>L</Tx><Tx x={22} y={389} s={13} a="end" c={N} b>N</Tx><Tx x={388} y={18} s={12.5} a="end" c={MU}>230 V control</Tx>
    <W d="M60 26V38M60 72V86M60 120V140M60 174V196H312M60 130H132V140M132 174V196M60 196V320M60 356V384" /><Kt x={60} y={38} nc /><Kt x={60} y={86} nc /><Pb x={60} y={86} /><Kt x={60} y={140} /><Pb x={60} y={140} /><Kt x={132} y={140} /><Dot x={60} y={130} r={3} /><Dot x={60} y={196} r={3} /><Dot x={132} y={196} r={3} />
    <Tx x={76} y={60} s={13} a="start">F1 overload, 95–96</Tx><Tx x={76} y={108} s={13} a="start" c={BAD} b>Stop</Tx><Tx x={72} y={162} s={13} a="start" c={OK} b>Start</Tx><Tx x={144} y={162} s={13} a="start">KM1 holds itself</Tx>
    <Kc x={60} y={320} t="KM1" /><W d="M132 196V320M132 356V384" /><Kc x={132} y={320} t="KT" /><Dot x={132} y={196} r={3} />
    <W d="M212 196V212M212 246V262M212 296V320M212 356V384" /><Kt x={212} y={212} nc c={A} /><Kt x={212} y={262} nc c={BAD} /><Kc x={212} y={320} t="KM3" /><Dot x={212} y={196} r={3} /><Tx x={228} y={228} s={12.5} a="start" c={A} b>KT opens</Tx><Tx x={228} y={243} s={12} a="start" c={MU}>after 8 s</Tx><Tx x={228} y={284} s={12.5} a="start" c={BAD} b>KM2</Tx>
    <W d="M312 196V212M312 246V262M312 296V320M312 356V384" /><Kt x={312} y={212} c={A} /><Kt x={312} y={262} nc c={BAD} /><Kc x={312} y={320} t="KM2" /><Tx x={326} y={228} s={12.5} a="start" c={A} b>KT closes</Tx><Tx x={326} y={243} s={12} a="start" c={MU}>after 8 s</Tx><Tx x={328} y={284} s={12.5} a="start" c={BAD} b>KM3</Tx>
    <Tx x={60} y={408} s={12.5} c={MU}>line</Tx><Tx x={132} y={408} s={12.5} c={MU}>timer</Tx><Tx x={212} y={408} s={12.5} c={MU}>star</Tx><Tx x={312} y={408} s={12.5} c={MU}>delta</Tx>
  </Dg>
);

export const motorprotect: Draw = () => {
  const left = [['49 Overload', 'set to motor current'], ['50 Short circuit', 'trips at once'], ['46 Lost phase', 'uneven currents'], ['51LR Locked rotor', 'cannot start or jams']];
  const right = [['50N Earth fault', 'winding to frame'], ['27 Low voltage', 'no restart by itself'], ['PTC in the winding', 'hot copper'], ['Bearing sensor', 'heat and vibration']];
  return (
    <Dg h={296} t="Protection functions around a motor">
      {left.map(([t, s], i) => <g key={t}><path d={`M138 ${33 + i * 64}L200 148`} stroke={LN} strokeWidth={2} /><Fn x={4} y={10 + i * 64} w={134} t={t} s={s} c={i === 1 ? BAD : A} /></g>)}{right.map(([t, s], i) => <g key={t}><path d={`M262 ${33 + i * 64}L200 148`} stroke={LN} strokeWidth={2} /><Fn x={262} y={10 + i * 64} w={134} t={t} s={s} c={i === 0 ? BAD : A} /></g>)}
      <Mot x={200} y={130} r={38} t="M" spin /><Tx x={200} y={288} s={13} c={MU}>Small motors need the first three. Large and HV motors have all.</Tx>
    </Dg>
  );
};

const TBox = ({ x, y }: { x: number; y: number }) => <><Box x={x} y={y} w={132} h={64} c={STEEL} />{['W2', 'U2', 'V2'].map((t, i) => <g key={t}><circle cx={x + 28 + i * 38} cy={y + 20} r={6} fill={BG} stroke={CU} strokeWidth={3} /><circle cx={x + 28 + i * 38} cy={y + 46} r={6} fill={BG} stroke={CU} strokeWidth={3} /><Tx x={x + 42 + i * 38} y={y + 16} s={11} c={MU}>{t}</Tx><Tx x={x + 42 + i * 38} y={y + 60} s={11} c={MU}>{['U1', 'V1', 'W1'][i]}</Tx></g>)}</>;
export const motortests: Draw = () => (
  <Dg h={424} t="How to test a three-phase motor">
    <Hd x={8} y={18}>1. Insulation, cable off and links out</Hd><TBox x={216} y={36} /><Meter x={72} y={68} t="MΩ" s="500 V or 1 kV DC" /><W d="M126 60H180V82H238" c={BAD} w={2} /><W d="M72 89V116H282V100M282 116H372V120" c={E} w={2} /><Gnd x={372} y={116} /><Tx x={190} y={136} s={12.5} c={MU}>to the frame, then between the windings</Tx>
    <path d="M8 152H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={174}>2. Winding resistance</Hd><TBox x={216} y={188} /><Meter x={72} y={220} t="Ω" s="low-ohm meter" /><W d="M126 212H170V182H282V202" c={N} w={2} /><W d="M126 230H196V240L238 236" c={BAD} w={2} /><Tx x={200} y={272} s={12.5} c={MU}>U1–U2, V1–V2 and W1–W2 must read the same</Tx>
    <path d="M8 288H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={310}>3. Current at full load</Hd>{PH.map(([c, t], i) => <g key={t}><Tx x={20} y={337 + i * 26} s={13} c={c} b>{t}</Tx><W d={`M34 ${332 + i * 26}H300L322 ${358 + (i - 1) * 12}`} c={c} flow /><ellipse cx={120 + i * 62} cy={332 + i * 26} rx={8} ry={13} fill="none" stroke={A} strokeWidth={4} /><Tx x={134 + i * 62} y={324 + i * 26} s={12.5} a="start" b>{['118 A', '120 A', '117 A'][i]}</Tx></g>)}<Mot x={346} y={358} r={26} spin /><Tx x={200} y={416} s={12.5} c={MU}>three almost equal currents, not above the nameplate</Tx>
  </Dg>
);

/* ---------- motor control centre ---------- */

export const mccline: Draw = () => {
  const xs = [44, 122, 200, 278, 356];
  return (
    <Dg h={424} t="Single-line diagram of a motor control centre">
      <W d="M200 2V8" c={L} /><Tr x={200} y={8} r={15} /><Tx x={226} y={30} s={13} a="start">Transformer</Tx><Tx x={226} y={46} s={12.5} a="start" c={MU}>440 V, 50 Hz</Tx><W d="M200 59V72" c={L} flow /><Bv x={200} y={72} c={L} on /><Tx x={216} y={90} s={13} a="start" b>ACB 1600 A</Tx><Tx x={216} y={106} s={12.5} a="start" c={MU}>incomer</Tx><W d="M200 112V150" c={L} flow /><circle cx={200} cy={130} r={9} fill="none" stroke={INK} strokeWidth={2.5} /><path d="M191 130H132" stroke={MU} strokeWidth={2} /><Fn x={36} y={110} w={96} h={40} t="Meter, relay" s="V A kW 50/51" />
      <Bus x1={14} x2={386} y={156} /><Tx x={386} y={146} s={12.5} a="end">main busbars</Tx>
      {xs.map((x) => <g key={x}><W d={`M${x} 160V170`} c={L} flow /><Bv x={x} y={170} c={L} on /><W d={`M${x} 210V226`} c={L} flow /></g>)}
      <Km x={44} y={226} c={L} on /><Ol x={44} y={266} c={L} /><W d="M44 290V312" c={L} flow /><Mot x={44} y={334} r={22} spin />
      <Box x={92} y={226} w={60} h={64} /><Tx x={122} y={254} s={13} b>Y / Δ</Tx><Tx x={122} y={272} s={12} c={MU}>starter</Tx><W d="M122 290V312" c={L} flow /><Mot x={122} y={334} r={22} spin />
      <Box x={170} y={226} w={60} h={64} c={A} /><Tx x={200} y={254} s={13} b>Drive</Tx><Tx x={200} y={272} s={12} c={MU}>0–50 Hz</Tx><W d="M200 290V312" c={L} flow /><Mot x={200} y={334} r={22} spin />
      <Box x={248} y={226} w={60} h={64} /><Tx x={278} y={254} s={13} b>Soft</Tx><Tx x={278} y={272} s={12} c={MU}>starter</Tx><W d="M278 290V312" c={L} flow /><Mot x={278} y={334} r={22} spin />
      <W d="M356 226V296" c={L} flow /><Ar x1={356} y1={290} x2={356} y2={312} c={L} /><Tx x={356} y={330} s={13}>Lighting</Tx><Tx x={356} y={346} s={12.5} c={MU}>board</Tx>
      {['Direct', 'Star-delta', 'Speed', 'Gentle'].map((t, i) => <Tx key={t} x={xs[i]} y={374} s={13}>{t}</Tx>)}<Tx x={356} y={374} s={13}>Feeder</Tx><path d="M14 396H386" stroke={E} strokeWidth={5} /><Tx x={14} y={416} s={12.5} a="start" c={E}>earth bar through all sections, bonded to every frame and door</Tx>
    </Dg>
  );
};

export const mccdrawer: Draw = () => (
  <Dg h={256} t="The three positions of a withdrawable drawer">
    {([['Service', 0, 0, 'ready to run', OK], ['Test', 18, 0, 'control only', A], ['Isolated', 36, 22, 'dead, lock it', BAD]] as const).map(([t, p, k, s, c], i) => { const x = 8 + i * 132; return <g key={t}>
      <Tx x={x + 60} y={18} s={15} c={c} b>{t}</Tx><path d={`M${x + 8} 32V186`} stroke={CU} strokeWidth={7} /><Box x={x + 2} y={28} w={122} h={164} f="none" />
      <path d={`M${x + 12} 76H${x + 24}`} stroke={CU} strokeWidth={9} /><Box x={x + 34 + p} y={48} w={50} h={124} c={c} f={SOFT} /><path d={`M${x + 24 + p} 76H${x + 36 + p}`} stroke={CU} strokeWidth={5} /><Tx x={x + 60 + p} y={81} s={12.5}>power</Tx>
      <path d={`M${x + 12} 146H${x + 24}`} stroke={MU} strokeWidth={4} />{k ? <path d={`M${x + 24 + p} 146H${x + 36 + p}`} stroke={MU} strokeWidth={4} /> : <path d={`M${x + 24} 146q${p / 2} 14 ${p + 12} 0`} stroke={MU} strokeWidth={4} fill="none" />}<Tx x={x + 60 + p} y={151} s={12.5}>control</Tx>
      <path d={`M${x + 76 + p} 100v28`} stroke={INK} strokeWidth={5} strokeLinecap="round" />{p === 0 && <W d={`M${x + 24} 76H${x + 40}`} c={L} flow />}<Tx x={x + 62} y={214} s={13} c={MU}>{s}</Tx></g>; })}
    <Tx x={200} y={244} s={13}>In Test you can try start, stop and trips. The motor cannot run.</Tx>
  </Dg>
);

export const bustests: Draw = () => (
  <Dg h={344} t="How to test the busbars of a motor control centre">
    <Hd x={8} y={18}>1. Insulation between all bars and to earth</Hd>{PH.map(([c, t], i) => <g key={t}><path d={`M176 ${46 + i * 24}H380`} stroke={CU} strokeWidth={9} /><Tx x={168} y={51 + i * 24} s={13} a="end" c={c} b>{t}</Tx></g>)}<path d="M176 118H380" stroke={E} strokeWidth={6} /><Tx x={168} y={123} s={13} a="end" c={E} b>PE</Tx>
    <Meter x={66} y={82} t="MΩ" s="1000 V DC" /><W d="M66 61V34H230V42" c={BAD} w={2} /><W d="M66 103V136H230V122" c={E} w={2} /><Tx x={200} y={158} s={12.5} c={MU}>all drawers out, meters and electronics disconnected</Tx>
    <path d="M8 174H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={196}>2. Resistance of every joint</Hd><path d="M20 240H220" stroke={CU} strokeWidth={14} /><path d="M180 254H380" stroke="#a8744a" strokeWidth={14} />{[190, 210].map((x) => <g key={x}><rect x={x - 6} y={226} width={12} height={42} rx={2} fill={STEEL} /><path d={`M${x - 8} 228l16 6`} stroke={BAD} strokeWidth={2.5} /></g>)}
    <Tx x={200} y={216} s={12.5} c={BAD}>paint mark across bolt and bar</Tx><Meter x={200} y={306} t="µΩ" s="100 A DC" /><W d="M146 312H60V250" c={BAD} w={3} flow /><W d="M254 312H340V264" c={BAD} w={3} flow /><W d="M146 298H150V250" c={N} w={2} /><W d="M254 298H250V264" c={N} w={2} /><Tx x={200} y={340} s={12.5} c={MU}>compare with the same joint on the other phases</Tx>
  </Dg>
);

export const arcflash: Draw = () => (
  <Dg h={252} t="Where to stand when you switch a panel">
    <path d="M8 226H392" stroke={LN} strokeWidth={3} /><Box x={50} y={50} w={82} h={176} c={STEEL} /><path d="M60 90H122M60 134H122M60 178H122" stroke={LN} strokeWidth={2} /><Box x={80} y={144} w={22} h={22} c={BAD} /><path d="M132 60A150 150 0 0 1 132 226" fill={BAD} opacity={0.14} /><path className="dg-pulse" d="M134 116l34 -18l-12 22l44 -6l-34 18l30 18l-40 -4l8 22l-30 -20" fill={BAD} opacity={0.55} />
    <path d="M212 30V226" stroke={BAD} strokeWidth={2} strokeDasharray="7 6" /><Tx x={220} y={44} s={13} a="start" c={BAD} b>danger zone</Tx><Tx x={220} y={60} s={12.5} a="start" c={MU}>others stay outside</Tx><Person x={24} y={156} c={OK} /><Tx x={8} y={34} s={13} a="start" c={OK} b>Stand to the side, door shut</Tx><Person x={304} y={156} c={MU} /><Tx x={304} y={146} s={12.5} c={MU}>second person</Tx>
    <Tx x={200} y={246} s={12.5} c={MU}>An arc blows forward out of the panel, in milliseconds.</Tx>
  </Dg>
);

/* ---------- contactor ---------- */

export const contactorinside: Draw = () => (
  <Dg h={300} t="Inside a contactor, off and on">
    {([['Coil off', 0, 22, MU], ['Coil on', 200, 0, OK]] as const).map(([t, x, g, c]) => <g key={t}><Tx x={x + 98} y={20} s={15} c={c} b>{t}</Tx>
      <path d={`M${x + 50} 284H${x + 146}V190H${x + 124}V258H${x + 109}V190H${x + 87}V258H${x + 72}V190H${x + 50}Z`} fill={STEEL} /><rect x={x + 73} y={204} width={13} height={50} fill={g ? '#8a5f3c' : CU} /><rect x={x + 110} y={204} width={13} height={50} fill={g ? '#8a5f3c' : CU} />{!g && <rect x={x + 68} y={198} width={60} height={60} fill="none" stroke={A} strokeWidth={2} strokeDasharray="4 4" />}
      <g transform={`translate(0 ${-g})`}><path d={`M${x + 50} 186H${x + 146}V160H${x + 50}Z`} fill="#7c8894" /><rect x={x + 92} y={78} width={12} height={84} fill="#4a535d" /><path d={`M${x + 44} 92H${x + 152}`} stroke={CU} strokeWidth={8} strokeLinecap="round" /><rect x={x + 46} y={96} width={14} height={7} fill="#dfe3e7" /><rect x={x + 136} y={96} width={14} height={7} fill="#dfe3e7" /></g>
      <path d={`M${x + 10} 110H${x + 62}M${x + 186} 110H${x + 134}`} stroke={CU} strokeWidth={8} /><rect x={x + 46} y={103} width={14} height={5} fill="#dfe3e7" /><rect x={x + 136} y={103} width={14} height={5} fill="#dfe3e7" />{!g && <W d={`M${x + 6} 110H${x + 53}V92H${x + 143}V110H${x + 190}`} c={L} flow w={3} />}
      <path d={`M${x + 40} ${186 - g}l5 ${(g + 22) / 8 + 2}l-10 ${(g + 22) / 8}l10 ${(g + 22) / 8}l-10 ${(g + 22) / 8}l10 ${(g + 22) / 8}l-5 ${(g + 22) / 8}M${x + 156} ${186 - g}l5 ${(g + 22) / 8 + 2}l-10 ${(g + 22) / 8}l10 ${(g + 22) / 8}l-10 ${(g + 22) / 8}l10 ${(g + 22) / 8}l-5 ${(g + 22) / 8}`} stroke={MU} strokeWidth={2} fill="none" /></g>)}
    <Tx x={98} y={50} s={12.5}>springs hold it open</Tx><Tx x={298} y={50} s={12.5}>magnet pulls it shut</Tx><Tx x={200} y={130} s={12.5} c={MU}>contacts</Tx><Tx x={200} y={176} s={12.5} c={MU}>moving iron</Tx><Tx x={200} y={234} s={12.5} c={MU}>coil</Tx><Tx x={200} y={280} s={12.5} c={MU}>fixed iron</Tx>
  </Dg>
);

export const dolstarter: Draw = () => (
  <Dg h={440} t="Direct-on-line starter with a contactor and an overload relay">
    <Hd x={88} y={18} a="middle">Power, 440 V</Hd><Hd x={292} y={18} a="middle">Control, 230 V</Hd><Rule d="M184 6V430" />
    {PH.map(([c, t], i) => { const x = 52 + i * 36; return <g key={t}><Tx x={x} y={40} s={13} c={c} b>{t}</Tx><W d={`M${x} 46V62`} c={c} flow /><Bv x={x} y={62} c={c} on /><W d={`M${x} 102V140`} c={c} flow /><Km x={x} y={140} c={c} on /><W d={`M${x} 180V214`} c={c} flow /><Ol x={x} y={214} c={c} /><W d={`M${x} 238V284L${88 + (i - 1) * 18} 308`} c={c} flow /><Tx x={x + 10} y={130} s={11} c={MU}>{i * 2 + 1}</Tx><Tx x={x + 10} y={196} s={11} c={MU}>{i * 2 + 2}</Tx></g>; })}
    <Dash d="M42 84H136M40 160H136" /><Box x={38} y={208} w={112} h={36} c={A} f="none" dash="5 5" /><Tx x={22} y={89} s={13.5} b>Q1</Tx><Tx x={20} y={165} s={13.5} b>KM1</Tx><Tx x={22} y={231} s={13.5} b>F1</Tx><Mot x={88} y={334} r={30} spin /><W d="M118 334H152V350" c={E} /><Gnd x={152} y={346} /><Tx x={88} y={388} s={13} c={MU}>motor, cable of 3</Tx><Tx x={88} y={404} s={13} c={MU}>phases and earth</Tx>
    <W d="M212 36H388" c={L} /><Tx x={206} y={41} s={13} a="end" c={L} b>L</Tx><W d="M212 404H388" c={N} /><Tx x={206} y={409} s={13} a="end" c={N} b>N</Tx>
    <W d="M244 36V54M244 88V112M244 146V176M244 210V280M244 316V404" /><Kt x={244} y={54} nc c={A} /><Kt x={244} y={112} nc /><Pb x={244} y={112} /><Kt x={244} y={176} /><Pb x={244} y={176} /><W d="M244 162H306V176M306 210V232H244" /><Kt x={306} y={176} /><Dot x={244} y={162} r={3} /><Dot x={244} y={232} r={3} /><Kc x={244} y={280} t="KM1" /><Tx x={230} y={272} s={12} a="end" c={MU}>A1</Tx><Tx x={230} y={332} s={12} a="end" c={MU}>A2</Tx>
    <Tx x={260} y={70} s={13} a="start">F1, 95–96</Tx><Tx x={260} y={86} s={12} a="start" c={MU}>opens first</Tx><Tx x={260} y={134} s={13} a="start" c={BAD} b>Stop</Tx><Tx x={256} y={199} s={13} a="start" c={OK} b>Start</Tx><Tx x={316} y={188} s={13} a="start">KM1</Tx><Tx x={316} y={203} s={12} a="start" c={MU}>holds</Tx><Tx x={316} y={217} s={12} a="start" c={MU}>itself</Tx>
    <W d="M374 36V250M374 284V330M374 352V404" /><Kt x={374} y={250} c={BAD} /><Lp x={374} y={341} c={BAD} /><Tx x={360} y={264} s={12.5} a="end">F1,</Tx><Tx x={360} y={280} s={12.5} a="end">97–98</Tx><Tx x={358} y={346} s={12.5} a="end" c={BAD}>tripped</Tx>
  </Dg>
);

export const fwdrevpower: Draw = () => (
  <Dg h={380} t="Power circuit of a forward and reverse starter">
    {PH.map(([c, t], i) => { const x = 74 + i * 40; const r = 244 + i * 40; const o = 74 + (2 - i) * 40; return <g key={t}><Tx x={x} y={16} s={13} c={c} b>{t}</Tx><W d={`M${x} 22V34`} c={c} flow /><Bv x={x} y={34} c={c} on /><W d={`M${x} 74V136`} c={c} flow /><W d={`M${x} ${88 + i * 12}H${r}V136`} c={c} /><Dot x={x} y={88 + i * 12} r={3} c={c} /><Km x={x} y={136} c={c} on /><Km x={r} y={136} c={c} /><W d={`M${r} 176V${200 + i * 14}H${o}`} c={c} /><Dot x={o} y={200 + i * 14} r={3} c={c} /></g>; })}
    {PH.map(([, t], i) => <g key={t}><W d={`M${74 + i * 40} 176V246`} c={INK} /><Ol x={74 + i * 40} y={246} /><W d={`M${74 + i * 40} 270V296L${114 + (i - 1) * 18} 312`} /></g>)}
    <Dash d="M62 158H170M232 158H340" /><Tx x={36} y={60} s={13.5} b>Q1</Tx><Tx x={34} y={156} s={13.5} b>KM1</Tx><Tx x={34} y={172} s={12} c={MU}>forward</Tx><Tx x={364} y={156} s={13.5} b>KM2</Tx><Tx x={364} y={172} s={12} c={MU}>reverse</Tx><Tx x={36} y={263} s={13.5} b>F1</Tx><Mot x={114} y={338} r={28} spin />
    <Tx x={206} y={272} s={13.5} a="start"><tspan fontWeight={700}>KM2 swaps L1 and L3.</tspan></Tx><Tx x={206} y={290} s={13} a="start" c={MU}>Two phases changed over</Tx><Tx x={206} y={306} s={13} a="start" c={MU}>turn the motor backwards.</Tx><Tx x={206} y={332} s={13} a="start" c={BAD} b>KM1 and KM2 together</Tx><Tx x={206} y={348} s={13} a="start" c={BAD}>would be a short circuit.</Tx>
  </Dg>
);

export const fwdrevcontrol: Draw = () => (
  <Dg h={424} t="Control circuit of a forward and reverse starter with interlock">
    <W d="M40 26H384" c={L} /><W d="M40 384H384" c={N} /><Tx x={32} y={31} s={13} a="end" c={L} b>L</Tx><Tx x={32} y={389} s={13} a="end" c={N} b>N</Tx><Tx x={384} y={18} s={12.5} a="end" c={MU}>230 V control</Tx>
    <W d="M86 26V38M86 72V88M86 122V150H276" /><Kt x={86} y={38} nc c={A} /><Kt x={86} y={88} nc /><Pb x={86} y={88} /><Tx x={102} y={60} s={13} a="start">F1 overload, 95–96</Tx><Tx x={102} y={110} s={13} a="start" c={BAD} b>Stop</Tx><Dot x={86} y={150} r={3} />
    {([[86, 'Forward', 'KM1', 'KM2'], [276, 'Reverse', 'KM2', 'KM1']] as const).map(([x, t, k, o]) => <g key={t}><W d={`M${x} 150V166M${x} 200V246M${x} 280V320M${x} 356V384M${x} 158H${x + 58}V166M${x + 58} 200V218H${x}`} /><Kt x={x} y={166} /><Pb x={x} y={166} /><Kt x={x + 58} y={166} /><Dot x={x} y={158} r={3} /><Dot x={x} y={218} r={3} /><Tx x={x - 24} y={186} s={13} a="end" c={OK} b>{t}</Tx><Tx x={x + 68} y={184} s={13} a="start">{k}</Tx><Tx x={x + 68} y={199} s={12} a="start" c={MU}>holds</Tx><Kt x={x} y={246} nc c={BAD} /><Tx x={x + 16} y={262} s={13} a="start" c={BAD} b>{o}</Tx><Tx x={x + 16} y={277} s={12} a="start" c={MU}>interlock</Tx><Kc x={x} y={320} t={k} /></g>)}
    <path d="M108 338H254" stroke={BAD} strokeWidth={2} strokeDasharray="5 5" /><path d="M170 330L181 346H159Z" fill={BG} stroke={BAD} strokeWidth={2.5} /><Tx x={181} y={366} s={12.5} c={BAD}>mechanical interlock</Tx><Tx x={212} y={412} s={13} c={MU}>Each contactor opens the coil circuit of the other.</Tx>
  </Dg>
);

export const coordination: Draw = () => (
  <Dg h={320} t="Coordination of the motor, overload relay and breaker">
    <Axes x={46} y={262} w={338} h={224} xl="Current" yl="Time" /><path d="M118 38C122 110 150 160 236 190V262H384V38Z" fill={BAD} opacity={0.08} />
    <path d="M92 38V184H212V262" stroke={OK} strokeWidth={4} fill="none" /><path d="M116 38C120 92 148 140 262 168" stroke={A} strokeWidth={4} fill="none" /><path d="M178 38C180 100 210 140 262 168V246H384" stroke={BAD} strokeWidth={4} fill="none" strokeLinejoin="round" />
    <Tx x={54} y={204} s={13} a="start" c={OK} b>Motor: runs at In,</Tx><Tx x={54} y={220} s={13} a="start" c={OK} b>starts at 6 × In</Tx><Tx x={220} y={60} s={13} a="start" c={BAD} b>Breaker or fuse</Tx><Tx x={220} y={76} s={12.5} a="start" c={MU}>takes the short circuit</Tx><Pt x={128} y={88} tx={220} ty={112} t="Overload relay" /><Tx x={220} y={128} s={12.5} a="start" c={MU}>takes the overload</Tx>
    <circle cx={262} cy={168} r={6} fill={BG} stroke={INK} strokeWidth={3} /><Tx x={274} y={164} s={13} a="start">change-over</Tx><Tx x={274} y={180} s={13} a="start">point</Tx><Tx x={92} y={280} s={12.5} c={MU}>In</Tx><Tx x={212} y={280} s={12.5} c={MU}>6 × In</Tx><Tx x={262} y={280} s={12.5} a="start" c={MU}>10–14 × In</Tx>
    <Tx x={215} y={316} s={12.5} c={MU}>The green line must stay under both curves, or a start will trip.</Tx>
  </Dg>
);

export const contactortests: Draw = () => (
  <Dg h={396} t="How to test a contactor and its overload relay">
    <Hd x={8} y={18}>1. Coil, wires off</Hd><Box x={216} y={34} w={92} h={50} c={A} /><Tx x={262} y={64} s={14} b>A1 – A2</Tx><Meter x={80} y={58} t="Ω" s="multimeter" /><W d="M134 50H216" c={BAD} w={2} /><W d="M134 68H216" c={N} w={2} /><Tx x={200} y={106} s={12.5} c={MU}>open circuit means a burnt coil; 0 Ω means a shorted one</Tx>
    <path d="M8 122H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={144}>2. Main contacts, coil energised</Hd><path d="M150 190H220M250 190H320M214 182H256" stroke={CU} strokeWidth={8} /><Meter x={235} y={234} t="µΩ" s="10 A DC or more" /><W d="M181 234H130V190H150M289 234H340V190H320" c={BAD} w={2.5} flow /><Tx x={66} y={196} s={12.5}>L1 to T1,</Tx><Tx x={66} y={212} s={12.5}>L2 to T2,</Tx><Tx x={66} y={228} s={12.5}>L3 to T3</Tx>
    <path d="M8 268H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={290}>3. Overload relay, all three poles in series</Hd><Box x={196} y={306} w={176} h={52} c={STEEL} />{[0, 1, 2].map((i) => <Ol key={i} x={226 + i * 50} y={320} c={BAD} />)}<Meter x={76} y={332} t="A + time" s="injection set" /><W d="M130 324H170V312H226V320M226 344V350H252V314H276V320M276 344V350H302V314H326V320M326 344V366H150V342H130" c={BAD} w={2.5} flow /><Tx x={200} y={388} s={12.5} c={MU}>at 1.5 × the setting a class 10 relay trips within 4 minutes, warm</Tx>
  </Dg>
);

/* ---------- drive ---------- */

const pwm = (x: number, y: number) => { let d = `M${x} ${y}`; for (let i = 0; i < 20; i++) { const s = Math.sin(((i + 0.5) / 20) * 2 * Math.PI); const w = 5.4 * Math.abs(s); const a = x + i * 5.6 + (5.6 - w) / 2; d += `H${a.toFixed(1)}V${s > 0 ? y - 26 : y + 26}H${(a + w).toFixed(1)}V${y}`; } return `${d}H${x + 112}`; };
export const driveinside: Draw = () => (
  <Dg h={318} t="The three stages inside a frequency drive">
    {([[8, 'Rectifier', 'AC to DC'], [144, 'DC link', 'stores energy'], [280, 'Inverter', 'DC to new AC']] as const).map(([x, t, s]) => <g key={t}><Box x={x} y={36} w={112} h={124} c={t === 'DC link' ? BAD : A} /><Tx x={x + 56} y={26} s={14.5} c={t === 'DC link' ? BAD : A} b>{t}</Tx><Tx x={x + 56} y={178} s={12.5} c={MU}>{s}</Tx></g>)}
    {[34, 64, 94].map((x) => <g key={x} fill={BG} stroke={INK} strokeWidth={2.2} strokeLinejoin="round"><path d={`M${x} 48V148`} /><path d={`M${x - 8} 80h16l-8 -14zM${x - 8} 66h16M${x - 8} 130h16l-8 -14zM${x - 8} 116h16`} /></g>)}<path d="M34 48H94M34 148H94" stroke={INK} strokeWidth={2.5} /><W d="M94 48H144M256 48H306" c={BAD} flow /><W d="M94 148H144M256 148H306" c={N} flow /><W d="M144 48H256" c={BAD} /><W d="M144 148H256" c={N} />
    <W d="M200 48V90M200 106V148" /><path d="M178 90H222M178 106H222" stroke={BAD} strokeWidth={5} /><Tx x={172} y={74} s={14} c={BAD} b>+</Tx><Tx x={172} y={134} s={14} c={N} b>−</Tx>
    {[306, 336, 366].map((x) => <g key={x} stroke={INK} strokeWidth={2.2} fill="none"><path d={`M${x} 48V62M${x} 88V108M${x} 134V148M${x - 8} 64V86M${x - 8} 70L${x} 62M${x - 8} 80L${x} 88M${x - 8} 110V132M${x - 8} 116L${x} 108M${x - 8} 126L${x} 134`} /><path d={`M${x - 13} 64V86M${x - 13} 110V132`} strokeWidth={1.6} /></g>)}<path d="M306 48H366M306 148H366" stroke={INK} strokeWidth={2.5} />
    <path d={plot((t) => 0.5 + 0.5 * Math.sin(t * 4 * Math.PI), 8, 264, 112, 52)} stroke={L} strokeWidth={3} fill="none" /><path d="M8 238H120M144 238H256M280 238H392" stroke={LN} strokeWidth={1.5} /><path d={plot((t) => 0.9 + 0.04 * Math.sin(t * 12 * Math.PI), 144, 264, 112, 52)} stroke={BAD} strokeWidth={3} fill="none" /><path d={pwm(280, 238)} stroke={MU} strokeWidth={1.4} fill="none" /><path d={plot((t) => 0.5 + 0.38 * Math.sin(t * 2 * Math.PI), 280, 264, 112, 52)} stroke={A} strokeWidth={3} fill="none" />
    <Tx x={64} y={286} s={13}>440 V, 50 Hz</Tx><Tx x={200} y={286} s={13}>about 600 V DC</Tx><Tx x={336} y={286} s={13}>0–440 V, 0–50 Hz</Tx><Tx x={200} y={310} s={12.5} c={BAD}>The DC link stays charged after you switch off.</Tx>
  </Dg>
);

export const drivewiring: Draw = () => (
  <Dg h={470} t="Power and control wiring of a frequency drive">
    <Hd x={70} y={16} a="middle">Power</Hd><Hd x={300} y={16} a="middle">Control</Hd>
    {PH.map(([c, t], i) => { const x = 36 + i * 34; return <g key={t}><Tx x={x} y={38} s={13} c={c} b>{t}</Tx><W d={`M${x} 44V54`} c={c} flow /><Bv x={x} y={54} c={c} on /><W d={`M${x} 94V112`} c={c} /><Coil x={x} y={112} n={3} s={10} v c={c} /><W d={`M${x} 142V162`} c={c} flow /><W d={`M${x} 346V392L${70 + (i - 1) * 16} 404`} c={c} flow /><Tx x={x} y={180} s={12.5} b>{t}</Tx><Tx x={x} y={340} s={12.5} b>{['U', 'V', 'W'][i]}</Tx></g>; })}
    <Tx x={120} y={79} s={13} a="start">Q1</Tx><Tx x={120} y={131} s={13} a="start">line choke</Tx><Box x={16} y={162} w={172} h={184} c={A} f={SOFT} /><Tx x={76} y={252} s={17} b>DRIVE</Tx><Tx x={76} y={272} s={12.5} c={MU}>440 V, 50 Hz</Tx>
    <rect x={24} y={358} width={92} height={22} rx={10} fill="none" stroke={MU} strokeWidth={2} strokeDasharray="4 3" /><path d="M116 369H146V352" stroke={E} strokeWidth={2.5} fill="none" /><Tx x={152} y={366} s={12.5} a="start">screen earthed</Tx><Tx x={152} y={381} s={12.5} a="start">at both ends</Tx><Mot x={70} y={428} r={26} spin /><W d="M96 428H132V438" c={E} /><Gnd x={132} y={434} /><Tx x={166} y={440} s={12.5} a="start" c={MU}>motor cable kept apart</Tx><Tx x={166} y={455} s={12.5} a="start" c={MU}>from the control cable</Tx>
    {([['+24 V', 46], ['DI1', 78], ['STO 1', 118], ['STO 2', 146], ['+10 V', 196], ['AI1', 224], ['0 V', 252], ['RO1', 300], ['RO1', 328]] as const).map(([t, y]) => <g key={y}><Box x={226} y={y - 12} w={50} h={24} r={2} sw={1.5} /><Tx x={251} y={y + 5} s={12.5} b>{t}</Tx></g>)}<path d="M188 190H208V46M208 46H226M208 78H226M208 118H226M208 146H226M188 224H226M188 196H226M188 252H226M188 300H226M188 328H226" stroke={MU} strokeWidth={1.6} fill="none" />
    <W d="M276 46H386V146M276 78H310M344 78H386" /><Kh x={310} y={78} /><Dot x={386} y={78} r={2.5} /><Dot x={386} y={118} r={2.5} /><Tx x={327} y={96} s={12.5} c={OK} b>Run</Tx>
    <W d="M276 118H298M332 118H386M276 146H298M332 146H386" /><Kh x={298} y={118} nc c={BAD} /><Kh x={298} y={146} nc c={BAD} /><Dash c={BAD} d="M315 108V150" /><Tx x={326} y={170} s={12.5} c={BAD} b>E-stop, 2 channels</Tx>
    <W d="M276 196H330V202M330 246V252H276M276 224H316" /><Res x={330} y={224} v len={44} /><path d="M308 219l8 5l-8 5" stroke={INK} strokeWidth={2.5} fill="none" /><Tx x={346} y={221} s={12.5} a="start">speed</Tx><Tx x={346} y={236} s={12.5} a="start">knob</Tx>
    <W d="M276 300H330M352 300H384M276 328H384" /><Lp x={341} y={300} c={BAD} /><Tx x={334} y={350} s={12.5}>fault lamp on relay</Tx>
  </Dg>
);

export const softstarter: Draw = () => (
  <Dg h={408} t="Power circuit of a soft starter with bypass">
    {PH.map(([c, t], i) => { const x = 46 + i * 64; return <g key={t}><Tx x={x} y={16} s={13} c={c} b>{t}</Tx><W d={`M${x} 22V32`} c={c} flow /><Bv x={x} y={32} c={c} on /><W d={`M${x} 72V82`} c={c} flow /><Km x={x} y={82} c={c} on /><W d={`M${x} 122V160M${x} 146H${x + 34}V174M${x + 34} 214V244H${x}M${x} 232V266`} c={c} /><Dot x={x} y={146} r={3} c={c} /><Dot x={x} y={244} r={3} c={c} /><Km x={x + 34} y={174} c={c} /><Box x={x - 20} y={160} w={40} h={72} c={A} />
      <path d={`M${x - 9} 166V226M${x + 9} 166V226M${x} 160V166M${x} 226V232M${x - 9} 166H${x + 9}M${x - 9} 226H${x + 9}`} stroke={INK} strokeWidth={2} /><path d={`M${x - 15} 186h12l-6 14zM${x - 15} 200h12M${x + 3} 206h12l-6 -14zM${x + 3} 192h12`} fill={BG} stroke={INK} strokeWidth={2} strokeLinejoin="round" /><W d={`M${x} 266V300L${110 + (i - 1) * 18} 322`} c={c} flow /></g>; })}
    <Dash d="M36 104H186M70 194H220" /><Tx x={196} y={56} s={13.5} a="start" b>Q1 breaker</Tx><Tx x={196} y={109} s={13.5} a="start" b>KM1 line contactor</Tx><Tx x={226} y={192} s={13.5} a="start" b>KB bypass</Tx><Tx x={226} y={208} s={12.5} a="start" c={MU}>closes at full speed</Tx><Tx x={226} y={160} s={13.5} a="start" b>Thyristor pairs</Tx><path d="M222 156H196V170" stroke={MU} strokeWidth={1.2} fill="none" /><Mot x={110} y={348} r={28} spin />
    <path d="M232 372V274M232 372H388" stroke={LN} strokeWidth={2} /><path d="M232 346L316 290H380" stroke={A} strokeWidth={4} fill="none" /><Tx x={232} y={264} s={12.5} a="start" c={MU}>motor voltage</Tx><Tx x={388} y={390} s={12.5} a="end" c={MU}>time</Tx><Tx x={268} y={366} s={12.5} c={A}>ramp</Tx><Tx x={350} y={282} s={12.5} c={A}>bypass</Tx>
  </Dg>
);

export const discharge: Draw = () => (
  <Dg h={290} t="Voltage left in a capacitor after switching off">
    <Axes x={44} y={232} w={342} h={186} xl="Time after switching off" yl="Voltage" /><path d={`${plot((t) => 0.95 * Math.exp(-t * 3.6), 84, 232, 296, 176)}V232H84Z`} fill={BAD} opacity={0.1} />
    <path d="M44 65H84" stroke={BAD} strokeWidth={4} /><path d={plot((t) => 0.95 * Math.exp(-t * 3.6), 84, 232, 296, 176)} stroke={BAD} strokeWidth={4} fill="none" /><path d="M44 206H384" stroke={OK} strokeWidth={2} strokeDasharray="6 5" /><Tx x={380} y={200} s={13} a="end" c={OK} b>50 V: safe limit</Tx>
    <path d="M84 46V232" stroke={MU} strokeWidth={1.5} strokeDasharray="4 4" /><Tx x={92} y={56} s={13} a="start" b>Switched off</Tx><Tx x={150} y={112} s={15} a="start" c={BAD} b>Still deadly</Tx><Tx x={150} y={130} s={13} a="start" c={MU}>although everything is off</Tx><Dot x={244} y={206} r={6} c={OK} f={BG} /><path d="M244 212V232" stroke={OK} strokeWidth={2} /><Tx x={244} y={250} s={13} c={OK} b>label time</Tx><Tx x={200} y={286} s={13}>Wait the time on the label. Then measure. Then touch.</Tx>
  </Dg>
);

export const drivetests: Draw = () => (
  <Dg h={350} t="Two tests on a frequency drive">
    <Hd x={8} y={18}>1. Is the DC link empty?</Hd><Box x={216} y={34} w={168} h={88} c={A} f={SOFT} /><Tx x={300} y={60} s={14} b>DRIVE</Tx><Tx x={300} y={78} s={12.5} c={MU}>off for 5 minutes</Tx>{[['DC+', 246], ['DC−', 290], ['PE', 334]].map(([t, x]) => <g key={t}><circle cx={Number(x)} cy={100} r={6} fill={BG} stroke={CU} strokeWidth={3} /><Tx x={Number(x) + 2} y={118} s={11.5}>{t}</Tx></g>)}<Meter x={76} y={78} t="0 V DC" s="1000 V meter" /><W d="M130 70H200V100H240" c={BAD} w={2} /><W d="M130 88H184V136H290V106" c={N} w={2} /><Tx x={200} y={158} s={12.5} c={MU}>also measure DC+ to PE, DC− to PE, and the terminals U, V, W</Tx>
    <path d="M8 174H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={196}>2. Cable and motor insulation</Hd><Box x={12} y={222} w={70} h={62} c={A} f={SOFT} /><Tx x={47} y={257} s={13} b>DRIVE</Tx><path d="M88 236l16 34M104 236l-16 34" stroke={BAD} strokeWidth={4} /><Tx x={96} y={296} s={12.5} c={BAD} b>cable off</Tx><W d="M120 252H320" c={L} w={3} /><rect x={150} y={242} width={140} height={20} rx={9} fill="none" stroke={MU} strokeWidth={2} strokeDasharray="4 3" /><Mot x={348} y={252} r={27} /><Meter x={206} y={312} t="MΩ" s="1000 V DC" /><W d="M152 312H132V254" c={BAD} w={2} /><W d="M260 312H348V280" c={E} w={2} /><Tx x={200} y={346} s={12.5} c={BAD}>Never connect this tester to the drive itself.</Tx>
  </Dg>
);
