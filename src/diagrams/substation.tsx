import { A, Ar, BAD, BG, Box, Cap, Coil, Dg, Dot, E, Gnd, INK, L, L2, L3, LN, MU, Mot, N, OK, Person, Res, SOFT, Tx, W, plot, type Draw } from './kit';
import { Bus, Bv, CU, Dash, Fn, Fu, Hd, Kc, Kh, Km, Kt, Lock, Lp, Meter, Rule, STEEL, Say, Sw, Tr } from './symbols';

/* Drawings for the isolator, instrument transformer, relay, arrester, capacitor, generator and battery guides, and the shared safety and protection drawings. */
const PH = [[L, 'L1'], [L2, 'L2'], [L3, 'L3']] as const;
const DC = BAD;

/* ---------- safety and protection, shared ---------- */

const Five = ({ hv }: { hv?: boolean }) => (
  <Dg h={366} t={hv ? 'The five safety rules on high voltage' : 'The five safety rules on low voltage'}>
    {([['1. Switch off', hv ? 'Open the breaker, then the isolators on every side.' : 'Open every supply, also UPS, generator and solar.'], ['2. Lock it', 'Your own padlock and tag. You keep the key.'], ['3. Prove it is dead', hv ? 'HV detector, tried on a live point before and after.' : 'Two-pole tester, tried before and after.'], ['4. Earth and short-circuit', hv ? 'Always. Earth clamp first, then the three phases.' : 'Where there are capacitors, lines or generators.'], ['5. Cover live parts nearby', hv ? 'Barriers and signs around the safe work area.' : 'Insulating covers, or switch those off as well.']] as const).map(([t, s], i) => <g key={t}><Box x={8} y={6 + i * 72} w={384} h={64} /><rect x={8} y={6 + i * 72} width={5} height={64} fill={i === 2 ? OK : A} /><Tx x={92} y={33 + i * 72} s={15} a="start" b>{t}</Tx><Tx x={92} y={54 + i * 72} s={12} a="start" c={MU}>{s}</Tx></g>)}
    <path d="M30 38H42M72 38H62M62 38L44 24" stroke={INK} strokeWidth={3} strokeLinecap="round" /><circle cx={42} cy={38} r={3} fill={INK} /><circle cx={62} cy={38} r={3} fill={INK} /><Lock x={51} y={107} /><Box x={30} y={166} w={42} h={30} c={OK} r={3} /><Tx x={51} y={186} s={13} c={OK} b>0 V</Tx>
    <path d="M34 232V246M51 232V246M68 232V246M34 246H68M51 246V254" stroke={E} strokeWidth={3} /><path d="M38 256h26M42 262h18M47 268h8" stroke={E} strokeWidth={3} strokeLinecap="round" /><path d="M30 310H72V318H30Z" fill={BAD} opacity={0.8} /><path d="M36 318V344M66 318V344M30 330H72" stroke={BAD} strokeWidth={3} />
  </Dg>
);
export const safety5lv: Draw = () => <Five />;
export const safety5hv: Draw = () => <Five hv />;

export const gradinglv: Draw = () => (
  <Dg h={348} t="Selective protection with three breakers in a row">
    <W d="M90 4V22" c={L} /><Tr x={90} y={22} r={14} />{([[90, 'ACB, 1600 A', 'waits 0.3 s', 'last resort', LN], [176, 'MCCB, 250 A', 'waits 0.1 s', 'backup', LN], [262, 'MCB, 32 A', 'trips at once', 'clears the fault', OK]] as const).map(([y, t, w, s, c], i) => <g key={t}><W d={`M90 ${i ? y - 46 : 70}V${y}`} c={L} flow /><Bv x={90} y={y} c={i === 2 ? OK : L} on={i < 2} /><Box x={140} y={y - 6} w={250} h={54} c={c} f={i === 2 ? SOFT : BG} /><Tx x={152} y={y + 16} s={14} a="start" b>{t}</Tx><Tx x={152} y={y + 36} s={13} a="start" c={MU}>{s}</Tx><Tx x={380} y={y + 26} s={13.5} a="end" c={i === 2 ? OK : A} b>{w}</Tx><path d={`M102 ${y + 20}H138`} stroke={LN} strokeWidth={1.5} /></g>)}
    <W d="M90 302V318" c={L} /><path className="dg-pulse" d="M84 314l10 8l-8 2l10 10" stroke={BAD} strokeWidth={3.5} fill="none" /><Tx x={110} y={332} s={13.5} a="start" c={BAD} b>Short circuit here</Tx><Tx x={390} y={332} s={12.5} a="end" c={MU}>the rest stays on</Tx>
  </Dg>
);

export const gradinghv: Draw = () => (
  <Dg h={398} t="Protection relay functions of a high-voltage breaker">
    <Bus x1={20} x2={126} y={12} /><W d="M74 14V44" c={L} flow /><Bv x={74} y={44} c={A} on /><Tx x={58} y={70} s={14} a="end" b>52</Tx><W d="M74 84V318" c={L} flow /><circle cx={74} cy={120} r={11} fill="none" stroke={INK} strokeWidth={2.5} /><circle cx={74} cy={160} r={17} fill="none" stroke={INK} strokeWidth={2.5} /><Tx x={8} y={108} s={12.5} a="start" c={MU}>3 CTs</Tx><Tx x={8} y={190} s={12.5} a="start" c={MU}>ring CT</Tx><Tx x={8} y={264} s={12.5} a="start" c={MU}>VT</Tx><W d="M74 236H52" /><circle cx={42} cy={236} r={9} fill="none" stroke={INK} strokeWidth={2.2} /><circle cx={30} cy={236} r={9} fill="none" stroke={INK} strokeWidth={2.2} /><path d="M74 318l-7 -9M74 318l7 -9" stroke={L} strokeWidth={2.5} /><Tx x={74} y={338} s={13}>feeder</Tx>
    <path d="M85 120H146V34M146 84H156M146 34H156M91 160H156M42 245V290H126V210H156" stroke={MU} strokeWidth={1.8} fill="none" />
    {([[14, '50', 'Short circuit', 'trips at once'], [64, '51', 'Overload, far fault', 'trips after a delay'], [140, '50N/51N', 'Earth fault', 'a few amps are enough'], [190, '27 / 59', 'Voltage low or high', 'trips after a delay'], [240, '50BF', 'Breaker failed', 'trips the next breaker'], [290, '74TC', 'Trip circuit broken', 'alarm before it is needed']] as const).map(([y, c, t, s]) => <g key={c}><Box x={156} y={y} w={66} h={40} c={c === '74TC' ? OK : A} f={SOFT} /><Tx x={189} y={y + 25} s={12.5} b>{c}</Tx><Tx x={232} y={y + 17} s={13} a="start" b>{t}</Tx><Tx x={232} y={y + 33} s={12} a="start" c={MU}>{s}</Tx></g>)}
    <path d="M392 34V370H274M126 370H3V52H60M382 34H392M382 84H392M382 160H392M382 210H392" stroke={BAD} strokeWidth={2} strokeDasharray="5 5" fill="none" /><Box x={126} y={350} w={148} h={40} c={BAD} /><Tx x={200} y={367} s={13.5} b>Trip coil, or 86</Tx><Tx x={200} y={383} s={12} c={MU}>opens breaker 52</Tx>
  </Dg>
);

export const sf6gas: Draw = () => (
  <Dg h={270} t="SF6 gas collects in low places">
    <path d="M8 150H150V232H300V150H392" stroke={STEEL} strokeWidth={4} fill="none" /><rect x={152} y={166} width={146} height={64} fill={BAD} opacity={0.22} /><path d="M10 138H150M300 138H390" stroke={BAD} strokeWidth={10} opacity={0.14} /><Box x={34} y={54} w={70} h={94} c={STEEL} /><Tx x={69} y={98} s={14} b>SF₆</Tx><Tx x={69} y={116} s={12.5} c={MU}>breaker</Tx>
    <Ar x1={106} y1={120} x2={160} y2={186} c={BAD} /><Tx x={225} y={196} s={14} c={BAD} b>no oxygen</Tx><Tx x={225} y={214} s={12.5}>trench or pit</Tx><Person x={340} y={72} c={OK} /><Box x={302} y={176} w={88} h={42} c={OK} /><Tx x={346} y={194} s={12.5} b>Fan, sensor</Tx><Tx x={346} y={210} s={12} c={MU}>at floor level</Tx><path d="M302 197H290" stroke={OK} strokeWidth={2} />
    <Tx x={225} y={36} s={13.5} b>SF₆ is 5 times heavier than air</Tx><Tx x={225} y={54} s={12.5} c={MU}>You cannot see it or smell it.</Tx><Tx x={200} y={260} s={13}>Ventilate and measure the oxygen before you go down.</Tx>
  </Dg>
);

/* ---------- isolator ---------- */

export const isoinside: Draw = () => (
  <Dg h={262} t="Centre-break isolator seen from above, closed and open">
    {([['Closed', 14, false], ['Open', 128, true]] as const).map(([t, y, o]) => <g key={t}><Tx x={8} y={y + 12} s={15} a="start" c={o ? OK : L} b>{t}</Tx><path d={`M8 ${y + 48}H92M308 ${y + 48}H392`} stroke={CU} strokeWidth={6} />{[104, 296].map((x, i) => <g key={x}><circle cx={x} cy={y + 48} r={24} fill="#a5532f" /><circle cx={x} cy={y + 48} r={13} fill={STEEL} /><path d={o ? `M${x} ${y + 48}V${y + 108}` : `M${x} ${y + 48}H${i ? 196 : 190}`} stroke={CU} strokeWidth={9} strokeLinecap="round" /></g>)}{o ? <><Ar x1={126} y1={y + 82} x2={274} y2={y + 82} c={OK} both /><Tx x={200} y={y + 74} s={13} c={OK} b>air gap you can see</Tx></> : <><Box x={186} y={y + 38} w={26} h={20} c={INK} /><W d={`M8 ${y + 48}H392`} c={L} flow w={2} /><Tx x={200} y={y + 28} s={13}>contact fingers</Tx></>}</g>)}
    <Tx x={104} y={254} s={12.5} c={MU}>post turns 90°</Tx><Tx x={296} y={254} s={12.5} c={MU}>post turns 90°</Tx>
  </Dg>
);

export const isoline: Draw = () => (
  <Dg h={410} t="Single-line diagram of a 33 kV bay with isolators and an earth switch">
    <W d="M150 4V54" c={L} flow /><Say y={22} t="33 kV line" s="may also be fed from the far end" /><W d="M150 40H84V54" c={E} /><Sw x={84} y={54} /><Gnd x={84} y={92} /><Dot x={150} y={40} r={3} /><Tx x={62} y={74} s={13} a="end" b>Q8</Tx><Tx x={62} y={90} s={12} a="end" c={MU}>earth</Tx><Tx x={62} y={104} s={12} a="end" c={MU}>switch</Tx>
    <Sw x={150} y={54} /><Say y={74} t="Q9 line isolator" s="opened after the breaker" /><W d="M150 92V126" c={L} flow /><circle cx={150} cy={110} r={10} fill="none" stroke={INK} strokeWidth={2.5} /><Tx x={172} y={126} s={12.5} a="start" c={MU}>CT</Tx><Bv x={150} y={126} c={A} on /><Say y={146} t="Q0 breaker" s="the only one that breaks the load" /><W d="M150 166V190" c={L} flow /><W d="M150 180H84V194" c={E} /><Sw x={84} y={194} /><Gnd x={84} y={232} /><Dot x={150} y={180} r={3} /><Tx x={62} y={214} s={13} a="end" b>Q5</Tx><Tx x={62} y={230} s={12} a="end" c={MU}>work earth</Tx>
    <Sw x={150} y={194} /><Say y={214} t="Q1 busbar isolator" s="opened after the breaker" /><W d="M150 232V262" c={L} flow /><Bus x1={60} x2={250} y={264} /><Tx x={260} y={269} s={13} a="start">33 kV busbar</Tx>
    <path d="M8 296H392" stroke={LN} strokeWidth={1.5} /><Dash c={MU} d="M96 74H136M96 212H136" /><Tx x={200} y={320} s={13}>Dashed lines: mechanical interlock.</Tx><Tx x={200} y={338} s={13}>The earth switch cannot close while its isolator is closed.</Tx><Tx x={200} y={366} s={13} c={BAD} b>Never open an isolator under load.</Tx><Tx x={200} y={384} s={13} c={BAD}>It has nothing to put out the arc.</Tx>
  </Dg>
);

export const isosequence: Draw = () => {
  const row = (y: number, xs: readonly (readonly [string, string])[], c: string) => xs.map(([a, b], i) => { const w = (384 - (xs.length - 1) * 16) / xs.length; const x = 8 + i * (w + 16); return <g key={a + b}><Box x={x} y={y} w={w} h={66} c={c} f={SOFT} /><circle cx={x + w / 2} cy={y} r={11} fill={BG} stroke={c} strokeWidth={2} /><Tx x={x + w / 2} y={y + 5} s={13} c={c} b>{String(i + 1)}</Tx><Tx x={x + w / 2} y={y + 33} s={12.5} b>{a}</Tx><Tx x={x + w / 2} y={y + 51} s={12} c={MU}>{b}</Tx>{i < xs.length - 1 && <path d={`M${x + w + 3} ${y + 33}h9m-4 -5l5 5l-5 5`} stroke={c} strokeWidth={2.2} fill="none" />}</g>; });
  return (
    <Dg h={268} t="Order of operation of breaker, isolators and earth switch">
      <Hd x={8} y={18}>To switch off</Hd>{row(42, [['Breaker', 'open'], ['Isolators', 'open'], ['Lock', 'and tag'], ['Test', '0 volts'], ['Earth', 'close']], A)}
      <Hd x={8} y={144}>To switch on again</Hd>{row(168, [['People out', 'permit back'], ['Earth', 'open'], ['Isolators', 'close'], ['Breaker', 'close']], OK)}<Tx x={200} y={260} s={13} c={MU}>The breaker always breaks and makes the current.</Tx>
    </Dg>
  );
};

export const isointerlock: Draw = () => (
  <Dg h={286} t="Electrical interlock of an isolator and its earth switch">
    <W d="M16 20V262" c={DC} /><W d="M384 20V262" c={N} /><Tx x={24} y={18} s={13} a="start" c={DC} b>+ 110 V DC</Tx><Tx x={376} y={18} s={13} a="end" c={N} b>−</Tx>
    <Hd x={28} y={48}>Isolator may move only if</Hd><W d="M16 100H46M80 100H136M170 100H226M260 100H296M350 100H384" /><Kh x={46} y={100} nc c={A} /><Kh x={136} y={100} nc c={A} /><Kh x={226} y={100} /><Box x={296} y={82} w={54} h={36} c={A} /><Tx x={323} y={105} s={13} b>Y1</Tx><Tx x={63} y={80} s={12.5} b>Q0</Tx><Tx x={63} y={122} s={12} c={MU}>breaker</Tx><Tx x={63} y={137} s={12} c={MU}>open</Tx><Tx x={153} y={80} s={12.5} b>Q8</Tx><Tx x={153} y={122} s={12} c={MU}>earth switch</Tx><Tx x={153} y={137} s={12} c={MU}>open</Tx><Tx x={243} y={80} s={12.5} b>S1</Tx><Tx x={243} y={122} s={12} c={MU}>key</Tx><Tx x={323} y={137} s={12} c={MU}>lock coil</Tx>
    <path d="M28 152H372" stroke={LN} strokeWidth={1.5} /><Hd x={28} y={174}>Earth switch may close only if</Hd><W d="M16 222H46M80 222H136M170 222H226M260 222H296M350 222H384" /><Kh x={46} y={222} nc c={A} /><Kh x={136} y={222} nc c={A} /><Kh x={226} y={222} /><Box x={296} y={204} w={54} h={36} c={E} /><Tx x={323} y={227} s={13} b>Y2</Tx><Tx x={63} y={202} s={12.5} b>Q9</Tx><Tx x={63} y={244} s={12} c={MU}>isolator</Tx><Tx x={63} y={259} s={12} c={MU}>open</Tx><Tx x={153} y={202} s={12.5} b>VT relay</Tx><Tx x={153} y={244} s={12} c={MU}>no voltage</Tx><Tx x={153} y={259} s={12} c={MU}>on the line</Tx><Tx x={243} y={202} s={12.5} b>S2</Tx><Tx x={243} y={244} s={12} c={MU}>key</Tx><Tx x={323} y={259} s={12} c={MU}>lock coil</Tx>
  </Dg>
);

/* ---------- instrument transformers ---------- */

export const ctinside: Draw = () => (
  <Dg h={292} t="How a current transformer and a voltage transformer work">
    <Hd x={96} y={18} a="middle">CT: in series</Hd><Hd x={304} y={18} a="middle">VT: across the line</Hd><Rule d="M200 6V284" />
    <W d="M10 92H186" c={L} w={7} /><W d="M10 92H186" c={L} flow w={3} /><Tx x={14} y={80} s={13} a="start" b>200 A</Tx><Tx x={34} y={114} s={12} c={MU}>P1</Tx><Tx x={166} y={114} s={12} c={MU}>P2</Tx><circle cx={98} cy={92} r={40} fill="none" stroke={STEEL} strokeWidth={17} /><path d="M88 92H108" stroke={L} strokeWidth={7} />{[0.55, 0.85, 1.15, 1.45, 1.75, 2.05, 2.35, 2.6].map((a) => <path key={a} d={`M${98 + 30 * Math.cos(a)} ${92 + 30 * Math.sin(a)}L${98 + 51 * Math.cos(a)} ${92 + 51 * Math.sin(a)}`} stroke={CU} strokeWidth={4} strokeLinecap="round" />)}
    <W d="M141 119V196H122M55 119V196H74" c={CU} flow /><circle cx={98} cy={196} r={24} fill={BG} stroke={A} strokeWidth={2.5} /><Tx x={98} y={201} s={14} b>5 A</Tx><Tx x={152} y={140} s={12} c={MU}>S2</Tx><Tx x={44} y={140} s={12} c={MU}>S1</Tx><Tx x={98} y={246} s={13}>200/5 A: divide by 40</Tx><Tx x={98} y={266} s={12.5} c={BAD} b>never open the secondary</Tx>
    <W d="M216 40H392" c={L} w={4} flow /><Tx x={222} y={58} s={13} a="start" b>33 kV</Tx><W d="M276 40V82" c={L} /><Box x={262} y={82} w={92} h={92} c={STEEL} f="none" sw={12} r={1} /><Coil x={264} y={84} n={6} s={14} v c={L} /><W d="M264 84H276M264 168V186" c={L} /><Gnd x={264} y={184} /><Coil x={352} y={106} n={3} s={14} v c={CU} flip /><W d="M352 106H376V186M352 148H362V186" c={CU} /><circle cx={368} cy={208} r={22} fill={BG} stroke={A} strokeWidth={2.5} /><Tx x={368} y={213} s={12.5} b>110 V</Tx><Tx x={304} y={252} s={13}>33 000/110 V: divide by 300</Tx><Tx x={304} y={272} s={12.5} c={BAD} b>never short the secondary</Tx>
  </Dg>
);

export const ctcircuit: Draw = () => (
  <Dg h={344} t="Current transformer circuit with test block and relay">
    {PH.map(([c, t], i) => { const x = 30 + i * 50; const y = 64 + i * 46; return <g key={t}><Tx x={x} y={16} s={13} c={c} b>{t}</Tx><W d={`M${x} 22V254`} c={c} flow w={3.5} /><path d={`M${x + 14} ${y}a7 7 0 0 1 0 14a7 7 0 0 1 0 14`} stroke={CU} strokeWidth={3} fill="none" /><W d={`M${x + 14} ${y}V${y - 6}H222M262 ${y - 6}H296M344 ${y - 6}H382`} /><W d={`M${x + 14} ${y + 28}V214`} c={N} /><Dot x={x + 14} y={214} r={3} c={N} /><Tx x={x + 22} y={y - 11} s={11.5} a="start" c={MU}>S1</Tx><Tx x={x + 22} y={y + 34} s={11.5} a="start" c={MU}>S2</Tx><Box x={296} y={y - 20} w={48} h={28} c={A} f={SOFT} /><Tx x={320} y={y - 1} s={13} b>{['IL1', 'IL2', 'IL3'][i]}</Tx><Dot x={382} y={y - 6} r={3} c={N} /></g>; })}
    <W d="M44 214H222M262 214H296M344 214H382V58" c={N} /><Box x={296} y={200} w={48} h={28} c={A} f={SOFT} /><Tx x={320} y={219} s={13} b>IN</Tx><Box x={222} y={36} w={40} h={200} c={OK} f={SOFT} />{[58, 104, 150, 214].map((y, i) => <g key={y}><circle cx={232} cy={y} r={4} fill={INK} /><circle cx={252} cy={y} r={4} fill={INK} /><path d={`M232 ${y}H252`} stroke={INK} strokeWidth={2.5} /><Tx x={242} y={y - 9} s={11}>{i + 1}</Tx></g>)}<Tx x={242} y={28} s={12.5} c={OK} b>Test block</Tx><Tx x={342} y={28} s={12.5} c={A} b>Relay</Tx>
    <W d="M196 214V232" c={E} /><Dot x={196} y={214} r={3} c={E} /><Gnd x={196} y={228} /><Tx x={212} y={264} s={13} a="start" c={E} b>earth at one point only</Tx><Tx x={200} y={300} s={13}>Three CTs in star. IN carries the sum of the three currents.</Tx><Tx x={200} y={318} s={13} c={MU}>In a healthy circuit the sum is zero.</Tx>
  </Dg>
);

export const ctopen: Draw = () => (
  <Dg h={352} t="Danger of an open current transformer secondary">
    {([['Closed: safe', 0, false], ['Open: deadly', 204, true]] as const).map(([t, x, o]) => <g key={t}><Tx x={x + 96} y={18} s={15} c={o ? BAD : OK} b>{t}</Tx><W d={`M${x + 8} 58H${x + 184}`} c={L} flow w={4} /><circle cx={x + 96} cy={58} r={22} fill="none" stroke={STEEL} strokeWidth={9} /><W d={`M${x + 78} 76V122H${x + 56}${o ? '' : `V146`}M${x + 114} 76V122H${x + 136}${o ? '' : `V146`}`} c={CU} /><path d={`M${x + 20} 184H${x + 176}`} stroke={LN} strokeWidth={1.5} />{o ? <><path className="dg-pulse" d={`M${x + 56} 122l16 -6l-4 12l16 -8l-4 12l18 -8l-4 8l20 -8l22 -2`} stroke={BAD} strokeWidth={3} fill="none" /><path d={`M${x + 24} 184H${x + 42}L${x + 47} 148L${x + 52} 184H${x + 82}L${x + 87} 220L${x + 92} 184H${x + 120}L${x + 125} 148L${x + 130} 184H${x + 172}`} stroke={BAD} strokeWidth={3} fill="none" /><Tx x={x + 96} y={240} s={13} c={BAD} b>thousands of volts</Tx></> : <><circle cx={x + 96} cy={146} r={18} fill={BG} stroke={A} strokeWidth={2.5} /><W d={`M${x + 56} 146H${x + 78}M${x + 136} 146H${x + 114}`} c={CU} /><Tx x={x + 96} y={151} s={13} b>A</Tx><path d={plot((k) => 0.5 + 0.5 * Math.sin(k * 6 * Math.PI), x + 24, 190, 148, 12)} stroke={OK} strokeWidth={2.5} fill="none" /><Tx x={x + 96} y={216} s={13} c={OK} b>about 1 volt</Tx></>}</g>)}
    <path d="M8 256H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={278}>Before you take out a meter or relay</Hd><W d="M20 306H150M20 334H150M230 306H300M230 334H300" c={CU} /><Box x={150} y={294} w={80} h={50} c={OK} f={SOFT} /><path d="M176 306V334" stroke={OK} strokeWidth={7} strokeLinecap="round" /><Tx x={212} y={325} s={12.5}>link</Tx><Box x={300} y={294} w={88} h={50} dash="5 5" /><Tx x={344} y={324} s={13} c={MU}>meter out</Tx><Tx x={84} y={325} s={12.5} c={OK} b>1. short it first</Tx><Tx x={264} y={325} s={12.5}>2. then</Tx>
  </Dg>
);

export const vtcircuit: Draw = () => (
  <Dg h={372} t="Voltage transformer circuit with fuses, MCB and meter">
    {PH.map(([c, t], i) => { const x = 54 + i * 62; return <g key={t}><Tx x={20} y={21 + i * 16} s={12.5} c={c} b>{t}</Tx><W d={`M34 ${16 + i * 16}H240`} c={c} flow w={3.5} /><Dot x={x} y={16 + i * 16} r={3} c={c} /><W d={`M${x} ${16 + i * 16}V66M${x} 98V116`} c={c} /><Fu x={x} y={66} c={c} /><Coil x={x} y={116} n={4} s={12} v c={c} /><W d={`M${x} 164V178`} c={E} /><path d={`M${x + 12} 114V166M${x + 16} 114V166`} stroke={STEEL} strokeWidth={2.5} /><Coil x={x + 28} y={116} n={4} s={12} v c={CU} flip /><W d={`M${x + 28} 116V106`} c={N} /><W d={`M${x + 28} 164V${226 + i * 30}H252M288 ${226 + i * 30}H316`} c={c} /><Bv3 x={252} y={226 + i * 30} c={c} /><Tx x={242} y={220 + i * 30} s={12} c={MU}>{['a', 'b', 'c'][i]}</Tx></g>; })}
    <W d="M54 178H178" c={E} /><Gnd x={178} y={174} /><W d="M82 106H354V204" c={N} /><W d="M324 106V118" c={E} /><Gnd x={324} y={114} /><Dot x={324} y={106} r={3} c={N} /><Tx x={366} y={196} s={12} c={MU}>n</Tx><Tx x={188} y={86} s={13} a="start">HV fuses</Tx><Tx x={224} y={146} s={13} a="start">33 000/√3</Tx><Tx x={224} y={162} s={13} a="start">to 110/√3 V</Tx><Tx x={268} y={208} s={12.5} b>MCB</Tx><Dash d="M270 222V288" />
    <Box x={316} y={204} w={76} h={134} c={A} f={SOFT} /><Tx x={354} y={252} s={13} b>Meter,</Tx><Tx x={354} y={269} s={13} b>relay</Tx><Tx x={354} y={290} s={12.5} c={MU}>110 V</Tx><Tx x={200} y={364} s={13}>A contact on the MCB gives an alarm when it trips.</Tx>
  </Dg>
);
const Bv3 = ({ x, y, c }: { x: number; y: number; c: string }) => <path d={`M${x} ${y}h8l20 -11M${x + 28} ${y}h8M${x + 24} ${y - 4}l8 8M${x + 32} ${y - 4}l-8 8`} stroke={c} strokeWidth={2.5} fill="none" strokeLinecap="round" />;

const CtSym = ({ x, y, w = 120 }: { x: number; y: number; w?: number }) => <><path d={`M${x - w / 2} ${y}H${x + w / 2}`} stroke={CU} strokeWidth={7} strokeLinecap="round" /><circle cx={x} cy={y} r={20} fill="none" stroke={STEEL} strokeWidth={9} /><Tx x={x - w / 2 + 6} y={y - 10} s={12} c={MU}>P1</Tx><Tx x={x + w / 2 - 6} y={y - 10} s={12} c={MU}>P2</Tx></>;
export const ctvttests: Draw = () => (
  <Dg h={452} t="Polarity, ratio and knee-point tests of a current transformer">
    <Hd x={8} y={18}>1. Polarity, with a battery</Hd><CtSym x={200} y={62} /><Box x={20} y={46} w={64} h={32} c={BAD} /><Tx x={52} y={67} s={13} b>9 V</Tx><W d="M52 46V34H124V62H140M52 78V112H276V62H260" c={BAD} w={2} /><W d="M186 80V94H160V126H282M214 80V94H300V104" c={N} w={2} /><circle cx={300} cy={126} r={21} fill={BG} stroke={A} strokeWidth={2.5} /><path d="M300 134L312 114" stroke={BAD} strokeWidth={2.5} /><Tx x={328} y={120} s={12.5} a="start">needle</Tx><Tx x={328} y={136} s={12.5} a="start">kicks right</Tx>
    <path d="M8 158H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={180}>2. Ratio, with primary current</Hd><CtSym x={200} y={222} /><Meter x={66} y={256} t="100 A" s="injection set" /><W d="M66 235V222H140M66 277V296H284V222H260" c={BAD} flow /><W d="M186 240V262H228M214 240V254H316V250" c={N} w={2} /><Tx x={316} y={222} s={13} a="start">200/5 A CT:</Tx><Tx x={316} y={238} s={13} a="start" c={OK} b>must read</Tx><Box x={304} y={250} w={76} h={32} c={OK} /><Tx x={342} y={271} s={14} b>2.50 A</Tx><W d="M228 262H304" c={N} w={2} />
    <path d="M8 308H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={330}>3. Knee point, from the secondary</Hd><path d="M60 344V424H240" stroke={LN} strokeWidth={2} fill="none" /><path d="M60 424C80 392 92 374 122 364S200 354 236 352" stroke={A} strokeWidth={3.5} fill="none" /><Dot x={116} y={366} r={5} c={BAD} f={BG} /><Tx x={126} y={384} s={13} a="start" c={BAD} b>knee</Tx><Tx x={54} y={356} s={12.5} a="end" c={MU}>volts</Tx><Tx x={240} y={442} s={12.5} a="end" c={MU}>magnetising current</Tx><Tx x={256} y={366} s={13} a="start">Primary open.</Tx><Tx x={256} y={384} s={13} a="start">Raise AC volts slowly.</Tx><Tx x={256} y={402} s={13} a="start">Compare the curve</Tx><Tx x={256} y={420} s={13} a="start">with the certificate.</Tx>
  </Dg>
);

/* ---------- protection relay ---------- */

export const relayblock: Draw = () => (
  <Dg h={290} t="What is inside a numerical protection relay">
    {([['CT, 1 or 5 A', 'current'], ['VT, 110 V', 'voltage'], ['Inputs', 'breaker position'], ['Supply', '110 V DC']] as const).map(([t, s], i) => <g key={t}><Fn x={4} y={14 + i * 64} w={112} t={t} s={s} /><Ar x1={118} y1={37 + i * 64} x2={144} y2={37 + i * 64} c={MU} w={2} /></g>)}<Box x={148} y={4} w={104} h={256} c={A} f={SOFT} /><Tx x={200} y={28} s={14} b>Relay</Tx>{[['Sampling', 'reads signals'], ['Processor', 'checks limits'], ['Memory', 'events, curves']].map(([t, s], i) => <g key={t}><Box x={154} y={42 + i * 72} w={92} h={56} sw={1.5} /><Tx x={200} y={66 + i * 72} s={13} b>{t}</Tx><Tx x={200} y={84 + i * 72} s={11} c={MU}>{s}</Tx>{i < 2 && <Ar x1={200} y1={99 + i * 72} x2={200} y2={113 + i * 72} w={2} />}</g>)}
    {([['Trip contact', 'to the trip coil', BAD], ['Alarm contact', 'to control room', A], ['Display, LEDs', 'what and when', A], ['Self-check', 'alarm if it fails', OK]] as const).map(([t, s, c], i) => <g key={t}><Fn x={284} y={14 + i * 64} w={112} t={t} s={s} c={c} /><Ar x1={254} y1={37 + i * 64} x2={280} y2={37 + i * 64} c={MU} w={2} /></g>)}<Tx x={200} y={282} s={12.5} c={MU}>One box does the work of a whole panel of old relays.</Tx>
  </Dg>
);

export const relaydc: Draw = () => {
  const rail = <><W d="M16 24V392" c={DC} /><W d="M384 24V392" c={N} /><Tx x={24} y={18} s={13} a="start" c={DC} b>+ 110 V DC</Tx><Tx x={376} y={18} s={13} a="end" c={N} b>−</Tx></>;
  return (
    <Dg h={404} t="DC circuits of a protection relay: supply, trip, lockout, alarm and supervision">
      {rail}<Hd x={28} y={46}>Supply</Hd><W d="M16 72H46M82 72H200M284 72H384" /><Bv3 x={46} y={72} c={INK} /><Tx x={64} y={92} s={12} c={MU}>F1</Tx><Box x={200} y={56} w={84} h={32} c={A} f={SOFT} /><Tx x={242} y={77} s={13} b>Relay</Tx>
      <Hd x={28} y={120}>Trip</Hd><W d="M16 152H60M94 152H190M224 152H290M334 152H384" c={BAD} flow /><Kh x={60} y={152} c={BAD} /><Kh x={190} y={152} /><Box x={290} y={134} w={44} h={36} c={BAD} /><Tx x={312} y={157} s={13} b>TC</Tx><Tx x={77} y={174} s={12.5}>relay BO1</Tx><Tx x={207} y={174} s={12.5}>52a closed</Tx><Tx x={312} y={186} s={12.5} c={MU}>trip coil</Tx>
      <W d="M44 152V206H100M164 206H252V152" c={OK} w={2} /><Dot x={44} y={152} r={3} c={OK} /><Dot x={252} y={152} r={3} c={OK} /><Box x={100} y={192} w={64} h={28} c={OK} /><Tx x={132} y={211} s={13} b>74TC</Tx><Tx x={176} y={225} s={12} a="start" c={OK}>watches the trip circuit</Tx>
      <Hd x={28} y={254}>Lockout</Hd><W d="M16 282H60M94 282H290M334 282H384" /><Kh x={60} y={282} c={BAD} /><Box x={290} y={264} w={44} h={36} c={BAD} /><Tx x={312} y={287} s={13} b>86</Tx><Tx x={77} y={304} s={12.5}>relay BO2</Tx><Tx x={192} y={274} s={12.5} c={MU}>serious faults only</Tx><Tx x={312} y={316} s={12.5} c={MU}>hand reset</Tx>
      <Hd x={28} y={342}>Alarm</Hd><W d="M16 370H60M94 370H301M323 370H384" /><Kh x={60} y={370} nc c={A} /><Lp x={312} y={370} /><Tx x={112} y={362} s={12.5} a="start">self-check contact: closes</Tx><Tx x={112} y={388} s={12.5} a="start">if the relay fails or loses DC</Tx>
    </Dg>
  );
};

/* Standard inverse curve, t = TMS × 0.14 / ((I/Is)^0.02 − 1), on log scales. */
const SI = (tms: number, m: number) => (tms * 0.14) / (m ** 0.02 - 1);
const px = (a: number) => 52 + (Math.log10(a / 100) / Math.log10(100)) * 330; const py = (t: number) => 252 - (Math.log10(t / 0.1) / 2) * 200;
const curve = (is: number, tms: number, to: number) => Array.from({ length: 61 }, (_, i) => is * 1.15 * (to / (is * 1.15)) ** (i / 60)).filter((a) => SI(tms, a / is) <= 10).map((a, i) => `${i ? 'L' : 'M'}${px(a).toFixed(1)} ${py(SI(tms, a / is)).toFixed(1)}`).join('');
export const idmt: Draw = () => {
  const F = 3000; const rows = [[120, 0.1, OK, 'Feeder'], [400, 0.17, A, 'Incomer'], [800, 0.2, BAD, 'Line']] as const;
  return (
    <Dg h={336} t="Time grading of three inverse-time relays">
      {[0.1, 1, 10].map((t) => <g key={t}><path d={`M52 ${py(t)}H382`} stroke={LN} strokeWidth={1.2} /><Tx x={46} y={py(t) + 5} s={12.5} a="end" c={MU}>{`${t} s`}</Tx></g>)}{[100, 1000, 10000].map((a) => <g key={a}><path d={`M${px(a)} 52V252`} stroke={LN} strokeWidth={1.2} /><Tx x={px(a)} y={270} s={12.5} c={MU}>{['100 A', '1 kA', '10 kA'][Math.log10(a) - 2]}</Tx></g>)}
      <path d={`M${px(F)} 40V252`} stroke={BAD} strokeWidth={2} strokeDasharray="6 5" /><Tx x={px(F)} y={32} s={13} c={BAD} b>fault, 3 kA</Tx>{rows.map(([is, tms, c, t]) => <path key={t} d={curve(is, tms, 9000)} stroke={c} strokeWidth={3.5} fill="none" />)}{rows.map(([is, tms, c, t]) => <Dot key={t} x={px(F)} y={py(SI(tms, F / is))} r={5} c={c} f={BG} />)}
      <Tx x={62} y={224} s={13} a="start" c={OK} b>Feeder trips first</Tx><Tx x={px(F) - 10} y={py(SI(0.17, F / 400)) + 20} s={13} a="end" c={A} b>Incomer</Tx><Tx x={px(F) + 12} y={py(SI(0.2, F / 800)) - 8} s={13} a="start" c={BAD} b>Line</Tx>
      <Tx x={217} y={296} s={13}>{`At 3 kA: ${rows.map(([is, tms]) => `${SI(tms, F / is).toFixed(2)} s`).join(', then ')}`}</Tx><Tx x={217} y={316} s={12.5} c={MU}>At least 0.3 s between steps lets the nearer breaker finish.</Tx>
    </Dg>
  );
};

export const injection: Draw = () => (
  <Dg h={330} t="Secondary injection test of a protection relay">
    <Box x={8} y={34} w={108} h={96} c={BAD} f={SOFT} /><Tx x={62} y={62} s={14} b>Test set</Tx><Tx x={62} y={82} s={12.5} c={MU}>0 to 100 A</Tx><Tx x={62} y={112} s={17} c={BAD} b>0.43 s</Tx><Box x={164} y={34} w={64} h={96} c={OK} /><Tx x={196} y={24} s={13} c={OK} b>Test block</Tx><Box x={284} y={34} w={108} h={96} c={A} f={SOFT} /><Tx x={338} y={80} s={15} b>Relay</Tx><Tx x={338} y={100} s={12.5} c={MU}>on its DC supply</Tx>
    <W d="M116 54H284" c={BAD} flow /><W d="M116 78H284" c={BAD} /><W d="M338 130V152H62V130" c={N} w={2} /><Tx x={200} y={168} s={12.5} c={N}>trip contact stops the clock</Tx><path d="M178 102H214" stroke={OK} strokeWidth={7} strokeLinecap="round" /><Tx x={196} y={122} s={11.5} c={OK} b>shorted</Tx>
    <path d="M8 184H392" stroke={LN} strokeWidth={1.5} /><Tx x={8} y={206} s={13.5} a="start" b>Right times, standard inverse, TMS 0.1</Tx>{([['2 ×', 2], ['5 ×', 5], ['10 ×', 10]] as const).map(([t, m], i) => <g key={t}><Box x={8 + i * 132} y={220} w={120} h={50} /><Tx x={68 + i * 132} y={240} s={13} c={MU}>{`${t} setting`}</Tx><Tx x={68 + i * 132} y={260} s={15} b>{`${SI(0.1, m).toFixed(2)} s`}</Tx></g>)}<Tx x={200} y={294} s={13}>Then let it trip the real breaker once.</Tx><Tx x={200} y={314} s={12.5} c={MU}>Before you start, isolate trips to other breakers.</Tx>
  </Dg>
);

/* ---------- surge arrester ---------- */

export const arresterinside: Draw = () => (
  <Dg h={306} t="Inside a surge arrester and its voltage-current curve">
    <W d="M84 6V34" c={L} flow /><path d="M58 34H110V250H58Z" fill={BG} stroke={STEEL} strokeWidth={3} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M58 ${50 + i * 23}L40 ${56 + i * 23}L58 ${61 + i * 23}M110 ${50 + i * 23}L128 ${56 + i * 23}L110 ${61 + i * 23}`} fill={STEEL} stroke={STEEL} strokeWidth={2} />)}{Array.from({ length: 8 }, (_, i) => <rect key={i} x={70} y={44 + i * 25} width={28} height={21} rx={2} fill="#5d6873" stroke={CU} strokeWidth={2} />)}<Box x={56} y={256} w={56} h={18} c={A} /><Tx x={118} y={270} s={12.5} a="start">counter</Tx><W d="M84 250V256M84 274V280" c={E} /><Gnd x={84} y={276} />
    <Tx x={136} y={80} s={13} a="start">zinc</Tx><Tx x={136} y={96} s={13} a="start">oxide</Tx><Tx x={136} y={112} s={13} a="start">discs</Tx><path d="M132 84L100 84" stroke={MU} strokeWidth={1.2} />
    <path d="M196 30V240H392" stroke={LN} strokeWidth={2} fill="none" /><Tx x={196} y={22} s={12.5} a="start" c={MU}>voltage</Tx><Tx x={392} y={258} s={12.5} a="end" c={MU}>current</Tx><path d="M196 240C200 180 204 150 222 140S320 118 352 104S380 72 386 50" stroke={A} strokeWidth={4} fill="none" /><path d="M196 166H392" stroke={OK} strokeWidth={2} strokeDasharray="6 5" /><Tx x={390} y={160} s={12.5} a="end" c={OK} b>normal line voltage</Tx><Dot x={205} y={166} r={5} c={OK} f={BG} /><Tx x={216} y={186} s={12.5} a="start">under 1 mA,</Tx><Tx x={216} y={202} s={12.5} a="start">almost an insulator</Tx><Dot x={352} y={104} r={5} c={BAD} f={BG} /><Tx x={340} y={82} s={12.5} a="end" c={BAD} b>lightning: 10 000 A</Tx><Tx x={340} y={98} s={12.5} a="end" c={MU}>almost a short circuit</Tx>
  </Dg>
);

export const arresterplace: Draw = () => (
  <Dg h={330} t="Where to place a surge arrester">
    <path className="dg-pulse" d="M22 6l-8 20h10l-8 22" stroke={BAD} strokeWidth={4} fill="none" /><W d="M8 60H346" c={L} w={4} /><path d="M40 56C52 56 56 22 62 22S78 52 108 56" stroke={BAD} strokeWidth={3} fill="none" /><Ar x1={84} y1={34} x2={132} y2={34} c={BAD} /><Tx x={142} y={39} s={13} a="start" c={BAD} b>surge runs along the line</Tx>
    <W d="M240 60V92" c={L} /><Box x={228} y={92} w={24} h={62} c={A} f={SOFT} /><path d="M240 100V146m-5 -8l5 8l5 -8" stroke={A} strokeWidth={2.5} fill="none" /><W d="M240 154V212" c={E} /><Box x={306} y={110} w={80} h={102} c={STEEL} /><Tx x={346} y={156} s={13}>Trans-</Tx><Tx x={346} y={172} s={13}>former</Tx><path d="M346 110V64" stroke="#a5532f" strokeWidth={9} /><W d="M346 212H100" c={E} w={4} /><Gnd x={240} y={212} /><Dot x={240} y={212} r={3} c={E} /><Dot x={346} y={212} r={3} c={E} />
    <Ar x1={250} y1={76} x2={336} y2={76} c={OK} both w={2} /><Tx x={292} y={96} s={13} c={OK} b>short</Tx><Ar x1={212} y1={60} x2={212} y2={208} c={OK} both w={2} /><Tx x={204} y={126} s={13} a="end" c={OK} b>short and straight</Tx><Tx x={204} y={144} s={12.5} a="end" c={MU}>line, arrester, earth</Tx><Tx x={96} y={204} s={12.5} a="start" c={E}>common earth</Tx>
    <Tx x={200} y={264} s={13}>The arrester cuts the surge before it reaches the winding.</Tx><Tx x={200} y={284} s={13} c={MU}>Every extra metre of lead adds voltage on the transformer.</Tx><Tx x={200} y={312} s={13} c={BAD} b>Never put the arrester behind the isolator of the line.</Tx>
  </Dg>
);

export const spdwiring: Draw = () => (
  <Dg h={380} t="Surge protection device in a 440 V board">
    {([[L, 'L1'], [L2, 'L2'], [L3, 'L3'], [N, 'N'], [E, 'PE']] as const).map(([c, t], i) => <g key={t}><Tx x={18} y={25 + i * 20} s={13} c={c} b>{t}</Tx><W d={`M34 ${20 + i * 20}H392`} c={c} flow={i < 3} w={3.5} /></g>)}
    {[0, 1, 2, 3].map((i) => { const x = 100 + i * 46; const c = [L, L2, L3, N][i]; return <g key={x}><Dot x={x} y={20 + i * 20} r={3} c={c} /><W d={`M${x} ${20 + i * 20}V${i < 3 ? 126 : 196}${i < 3 ? `M${x} 166V196` : ''}`} c={c} />{i < 3 && <Bv x={x} y={126} c={c} on />}<Box x={x - 18} y={196} w={36} h={76} c={A} f={SOFT} /><rect x={x - 7} y={206} width={14} height={9} fill={OK} /><path d={`M${x} 224V262m-5 -8l5 8l5 -8`} stroke={INK} strokeWidth={2} fill="none" /><W d={`M${x} 272V294`} c={E} /></g>; })}
    <W d="M100 294H238M238 294H270V100" c={E} w={4} /><Dot x={270} y={100} r={3} c={E} /><Tx x={286} y={142} s={13} a="start" b>F1 backup</Tx><Tx x={286} y={158} s={12.5} a="start" c={MU}>fuse or MCB, as</Tx><Tx x={286} y={173} s={12.5} a="start" c={MU}>the maker says</Tx><Tx x={286} y={214} s={13} a="start" b>SPD, 4 modules</Tx><Tx x={286} y={230} s={12.5} a="start" c={OK}>green: good</Tx><Tx x={286} y={245} s={12.5} a="start" c={BAD}>red: replace</Tx>
    <Tx x={200} y={326} s={13.5} b>All leads together not longer than 0.5 m</Tx><Tx x={200} y={346} s={13} c={MU}>Type 1 at the main board when there is a lightning rod.</Tx><Tx x={200} y={364} s={13} c={MU}>Type 2 at the other boards. Type 3 near the machine.</Tx>
  </Dg>
);

export const arrestertests: Draw = () => (
  <Dg h={366} t="How to test a surge arrester">
    <Hd x={8} y={18}>1. Dead and disconnected</Hd><Box x={250} y={30} w={34} h={88} c={A} f={SOFT} /><path d="M267 40V108m-5 -8l5 8l5 -8" stroke={A} strokeWidth={2.5} fill="none" /><Meter x={110} y={74} t="MΩ" s="5 kV DC" /><W d="M110 53V24H267V30" c={BAD} w={2} /><W d="M110 95V130H267V118" c={E} w={2} /><Gnd x={267} y={126} /><Tx x={300} y={70} s={13} a="start">new: over</Tx><Tx x={300} y={87} s={13} a="start" c={OK} b>1000 MΩ</Tx>
    <path d="M8 164H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={186}>2. In service: leakage current</Hd><W d="M60 200V212" c={L} flow /><Box x={46} y={212} w={28} h={62} c={A} f={SOFT} /><W d="M60 274V326" c={E} flow /><ellipse cx={60} cy={300} rx={15} ry={7} fill="none" stroke={BAD} strokeWidth={4} /><Gnd x={60} y={324} /><Tx x={84} y={298} s={12.5} a="start">clamp on the</Tx><Tx x={84} y={313} s={12.5} a="start">earth lead</Tx>
    <path d="M196 206V322H386" stroke={LN} strokeWidth={2} fill="none" /><Tx x={202} y={212} s={12.5} a="start" c={MU}>resistive mA</Tx><Tx x={386} y={342} s={12.5} a="end" c={MU}>years</Tx><path d="M200 300C260 298 300 294 330 276S362 236 370 218" stroke={A} strokeWidth={3.5} fill="none" />{[[212, 300], [252, 298], [292, 292], [328, 277], [360, 238]].map(([x, y]) => <Dot key={x} x={x} y={y} r={4} c={x > 340 ? BAD : A} f={BG} />)}<Tx x={350} y={222} s={13} a="end" c={BAD} b>replace it</Tx><Tx x={204} y={317} s={12.5} a="start" c={OK}>healthy: flat line</Tx><Tx x={200} y={360} s={12.5} c={MU}>Compare the three phases, in dry weather.</Tx>
  </Dg>
);

/* ---------- capacitor bank ---------- */

export const pfcpower: Draw = () => (
  <Dg h={420} t="Single-line diagram of an automatic power factor panel">
    <Tr x={70} y={4} r={14} /><Bv x={70} y={56} c={L} on /><Tx x={84} y={82} s={13} a="start" b>ACB</Tx><W d="M70 52V56M70 96V134" c={L} flow /><circle cx={70} cy={114} r={10} fill="none" stroke={INK} strokeWidth={2.5} /><Tx x={86} y={112} s={12.5} a="start">CT, on the incomer</Tx><Bus x1={14} x2={386} y={138} /><W d="M36 142V176" c={L} flow /><Mot x={36} y={196} r={20} spin /><Tx x={36} y={234} s={12.5} c={MU}>plant</Tx>
    <W d="M238 142V150" c={L} flow /><Sw x={238} y={150} /><Tx x={252} y={176} s={13} a="start" b>main switch</Tx><W d="M238 188V200" c={L} flow /><Bus x1={92} x2={386} y={204} />
    {['12.5', '25', '25', '50'].map((k, i) => { const x = 116 + i * 82; const on = i < 3; return <g key={x}><W d={`M${x} 208V216`} c={L} /><Fu x={x} y={216} c={L} /><W d={`M${x} 248V256`} c={L} /><Km x={x} y={256} c={L} on={on} /><Coil x={x} y={296} n={3} s={10} v c={L} /><W d={`M${x} 326V344`} c={L} /><Cap x={x} y={348} v c={A} /><Tx x={x} y={376} s={13} b>{k}</Tx><Tx x={x} y={391} s={12} c={MU}>kvar</Tx><Tx x={x} y={410} s={12.5} c={on ? OK : MU} b>{on ? 'on' : 'off'}</Tx></g>; })}
    <Tx x={70} y={264} s={12.5} a="end" c={MU}>fuse</Tx><path d="M74 258L104 238" stroke={MU} strokeWidth={1} /><Tx x={80} y={286} s={12.5} a="end" c={MU}>contactor</Tx><path d="M84 281H100" stroke={MU} strokeWidth={1} /><Tx x={80} y={316} s={12.5} a="end" c={MU}>reactor</Tx><path d="M84 311H108" stroke={MU} strokeWidth={1} /><Tx x={80} y={352} s={12.5} a="end" c={MU}>capacitor</Tx><path d="M84 347H98" stroke={MU} strokeWidth={1} />
  </Dg>
);

export const pfcstep: Draw = () => (
  <Dg h={420} t="Three-phase circuit of one capacitor step">
    {PH.map(([c, t], i) => { const x = 70 + i * 70; return <g key={t}><Tx x={x} y={16} s={13} c={c} b>{t}</Tx><W d={`M${x} 22V34`} c={c} flow /><Fu x={x} y={34} c={c} /><W d={`M${x} 66V92`} c={c} flow /><Km x={x} y={92} c={c} on /><W d={`M${x} 82H${x + 30}V88M${x + 30} 120V126M${x} 148H${x + 30}V142l-8 -13`} c={c} w={2} /><path d={`M${x + 30} 88v6l4 4l-8 4l8 4l-8 4l8 4l-4 4`} stroke={c} strokeWidth={2} fill="none" /><W d={`M${x} 132V160`} c={c} flow /><Coil x={x} y={160} n={4} s={11} v c={c} /><W d={`M${x} 204V${i === 1 ? 240 : 228}`} c={c} flow /></g>; })}
    <path d="M140 240L74 330H206Z" stroke={INK} strokeWidth={2.5} fill="none" /><W d="M70 228V330H74M210 228V330H206" /><g transform="rotate(-54 107 285)"><Cap x={107} y={285} c={A} /></g><g transform="rotate(54 173 285)"><Cap x={173} y={285} c={A} /></g><Cap x={140} y={330} c={A} /><Dot x={140} y={240} r={3} /><Dot x={74} y={330} r={3} /><Dot x={206} y={330} r={3} />
    <W d="M74 330V366H116M164 366H206V330" c={OK} w={2} /><Res x={140} y={366} c={OK} len={48} /><Tx x={222} y={371} s={13} a="start" c={OK} b>discharge resistors</Tx><Tx x={222} y={387} s={12.5} a="start" c={MU}>75 V within 3 minutes</Tx>
    <Tx x={228} y={56} s={13.5} a="start" b>Fuses</Tx><Tx x={260} y={108} s={13.5} a="start" b>Contactor AC-6b</Tx><Tx x={260} y={124} s={12.5} a="start" c={MU}>resistors close first and</Tx><Tx x={260} y={139} s={12.5} a="start" c={MU}>soften the inrush</Tx><Tx x={228} y={184} s={13.5} a="start" b>Detuning reactor</Tx><Tx x={228} y={200} s={12.5} a="start" c={MU}>keeps harmonics out</Tx><Tx x={228} y={268} s={13.5} a="start" b>Capacitor in delta</Tx><Tx x={228} y={284} s={12.5} a="start" c={MU}>25 kvar, 440 V: 32.8 A</Tx>
  </Dg>
);

export const pfccontrol: Draw = () => (
  <Dg h={400} t="Wiring of a power factor controller">
    {PH.map(([c, t], i) => <g key={t}><Tx x={16} y={23 + i * 24} s={13} c={c} b>{t}</Tx><W d={`M30 ${18 + i * 24}H388`} c={c} flow w={3.5} /></g>)}<Tx x={388} y={92} s={12.5} a="end" c={MU}>to the plant</Tx>
    <circle cx={96} cy={18} r={12} fill="none" stroke={INK} strokeWidth={3} /><W d="M88 27V126M104 27V126" /><Tx x={80} y={104} s={12.5} a="end">k</Tx><Tx x={112} y={104} s={12.5} a="start">l</Tx><Tx x={16} y={104} s={12.5} a="start" c={MU}>CT in L1</Tx><W d="M200 42V94M200 118V126" c={L2} /><W d="M240 66V94M240 118V126" c={L3} /><Dot x={200} y={42} r={3} c={L2} /><Dot x={240} y={66} r={3} c={L3} /><Box x={193} y={94} w={14} h={24} c={L2} r={1} /><Box x={233} y={94} w={14} h={24} c={L3} r={1} /><Tx x={254} y={111} s={12.5} a="start">2 A fuses</Tx>
    <Box x={56} y={126} w={288} h={92} c={A} f={SOFT} /><Tx x={200} y={176} s={18} b>cos φ 0.98</Tx><Tx x={200} y={196} s={12.5} c={MU}>power factor controller</Tx>{([['k', 88], ['l', 104], ['L2', 200], ['L3', 240]] as const).map(([t, x]) => <Tx key={t} x={x} y={141} s={12} b>{t}</Tx>)}{['1', '2', '3', '4'].map((t, i) => <g key={t}><Tx x={92 + i * 54} y={212} s={12.5} b>{t}</Tx><W d={`M${92 + i * 54} 218V252M${92 + i * 54} 288V340`} /><Kc x={92 + i * 54} y={252} t={`K${i + 1}`} w={40} /></g>)}<Tx x={318} y={212} s={12.5} b>C</Tx>
    <W d="M92 340H254" c={N} /><Tx x={80} y={345} s={13} a="end" c={N} b>N</Tx><W d="M254 340H270" c={N} /><W d="M318 218V252M318 286V312H388" c={L} /><Kt x={318} y={252} nc c={BAD} /><Tx x={332} y={268} s={12.5} a="start" c={BAD}>too hot:</Tx><Tx x={332} y={283} s={12.5} a="start" c={BAD}>opens</Tx><Tx x={388} y={304} s={13} a="end" c={L} b>L, 230 V</Tx>
    <Tx x={200} y={370} s={13}>The CT goes in L1, the voltage comes from L2 and L3.</Tx><Tx x={200} y={388} s={13} c={MU}>The CT must see the plant and the capacitors together.</Tx>
  </Dg>
);

export const captests: Draw = () => (
  <Dg h={362} t="How to test a power capacitor">
    <Hd x={8} y={18}>1. Discharged? Then measure the capacitance</Hd><Box x={240} y={50} w={92} h={92} c={STEEL} />{[262, 286, 310].map((x, i) => <g key={x}><path d={`M${x} 50V34`} stroke={CU} strokeWidth={5} /><Tx x={x} y={68} s={12} b>{['U', 'V', 'W'][i]}</Tx></g>)}<Tx x={286} y={104} s={13} b>25 kvar</Tx><Tx x={286} y={121} s={12.5} c={MU}>440 V</Tx><Meter x={96} y={88} t="205 µF" s="capacitance meter" /><W d="M96 67V34H262" c={BAD} w={2} /><W d="M150 88H210V42H286" c={N} w={2} /><Tx x={200} y={166} s={12.5} c={MU}>U–V, V–W, W–U: all the same. A low one is damaged.</Tx>
    <path d="M8 182H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={204}>2. Current of each step, in service</Hd>{PH.map(([c, t], i) => <g key={t}><Tx x={16} y={235 + i * 26} s={13} c={c} b>{t}</Tx><W d={`M30 ${230 + i * 26}H286`} c={c} flow /><ellipse cx={90 + i * 54} cy={230 + i * 26} rx={8} ry={13} fill="none" stroke={A} strokeWidth={4} /><Tx x={103 + i * 54} y={222 + i * 26} s={12.5} a="start" b>{['32 A', '33 A', '33 A'][i]}</Tx></g>)}<Box x={286} y={218} w={92} h={76} c={STEEL} /><Cap x={332} y={256} c={A} />
    <Tx x={200} y={320} s={13}>25 000 var ÷ (1.73 × 440 V) = 32.8 A</Tx><Tx x={200} y={340} s={12.5} c={MU}>much lower: aged or a fuse is out; much higher: harmonics</Tx>
  </Dg>
);

/* ---------- generator ---------- */

export const geninside: Draw = () => (
  <Dg h={306} t="How a brushless generator makes its voltage">
    <rect x={8} y={128} width={376} height={12} fill={STEEL} /><Box x={8} y={92} w={82} h={84} c={OK} /><Tx x={49} y={130} s={14} b>Diesel</Tx><Tx x={49} y={148} s={12.5} c={MU}>1500 rpm</Tx><path d="M90 104h10v60h-10" fill={STEEL} /><Box x={112} y={42} w={152} h={34} c={L} f={SOFT} /><Box x={112} y={192} w={152} h={34} c={L} f={SOFT} /><Tx x={188} y={64} s={13} b>Main stator</Tx><Tx x={188} y={214} s={13} b>Main stator</Tx><Box x={124} y={88} w={128} h={92} c={A} /><Tx x={188} y={126} s={13} b>Main rotor</Tx><Tx x={188} y={158} s={12.5} c={MU}>4-pole magnet</Tx>
    <Box x={272} y={106} w={34} h={56} c={BAD} /><path d="M281 142V126L289 134Zm16 -16v16" stroke={BAD} strokeWidth={2} fill="none" transform="translate(-1 0)" /><Tx x={289} y={96} s={12} c={BAD}>diodes</Tx><Box x={318} y={92} w={56} h={84} c={A} /><Tx x={346} y={130} s={12.5} b>Exciter</Tx><Tx x={346} y={146} s={12} c={MU}>rotor</Tx><Box x={318} y={192} w={56} h={34} c={N} f={SOFT} /><Tx x={346} y={214} s={12.5} b>Field</Tx>
    <W d="M188 42V22H300" c={L} flow /><Tx x={308} y={27} s={13.5} a="start" b>440 V, 50 Hz</Tx><W d="M150 226V262H160" c={L} w={2} /><Box x={160} y={246} w={120} h={36} c={OK} f={SOFT} /><Tx x={220} y={262} s={13} b>AVR</Tx><Tx x={220} y={276} s={11.5} c={MU}>keeps the voltage</Tx><W d="M280 264H346V226" c={N} flow /><Tx x={352} y={256} s={12.5} a="start" c={N}>DC</Tx><Tx x={144} y={258} s={12.5} a="end">measures</Tx><Tx x={144} y={273} s={12.5} a="end">the voltage</Tx><Tx x={200} y={302} s={12.5} c={MU}>The governor of the engine keeps the speed, and so the 50 Hz.</Tx>
  </Dg>
);

export const amfpower: Draw = () => (
  <Dg h={392} t="Automatic changeover between mains and generator">
    <Tx x={100} y={16} s={14} b>Mains, 440 V</Tx><W d="M100 24V44" c={L} flow /><Bv x={100} y={44} c={L} on /><Tx x={84} y={70} s={13} a="end" b>Q1</Tx><W d="M100 84V146" c={L} flow /><Km x={100} y={146} c={L} on /><Tx x={82} y={172} s={13} a="end" b>KM</Tx><W d="M100 186V232" c={L} flow />
    <Mot x={300} y={30} r={24} t="G" spin /><W d="M300 54V68" c={A} /><Bv x={300} y={68} c={A} on /><Tx x={316} y={94} s={13} a="start" b>Q2</Tx><W d="M300 108V146" c={A} /><Km x={300} y={146} c={A} /><Tx x={318} y={172} s={13} a="start" b>KG</Tx><W d="M300 186V232" c={A} /><W d="M276 30H246V46" c={E} /><Gnd x={246} y={42} /><Tx x={216} y={84} s={12.5} c={E}>neutral earthed</Tx>
    {[[100, 126], [300, 126]].map(([x, y]) => <g key={x}><path d={`M${x - 7} ${y + 5}l14 -10`} stroke={INK} strokeWidth={2} /><Tx x={x + 12} y={y + 4} s={12} a="start" c={MU}>4</Tx></g>)}<path d="M114 166H286" stroke={BAD} strokeWidth={2} strokeDasharray="5 5" /><path d="M200 156L212 174H188Z" fill={BG} stroke={BAD} strokeWidth={2.5} /><Tx x={200} y={196} s={12.5} c={BAD} b>never both</Tx>
    <Bus x1={60} x2={340} y={236} /><Tx x={346} y={241} s={13} a="start">load bus</Tx>{([[100, 'Lights'], [200, 'Pumps'], [300, 'Lift, UPS']] as const).map(([x, t]) => <g key={t}><W d={`M${x} 240V250`} c={L} flow /><Bv x={x} y={250} c={L} on /><W d={`M${x} 290V306`} c={L} flow /><Tx x={x} y={322} s={13}>{t}</Tx></g>)}
    <Tx x={200} y={354} s={13}>4 poles: the three phases and the neutral.</Tx><Tx x={200} y={376} s={13} c={BAD} b>Without the interlock the generator feeds the street.</Tx>
  </Dg>
);

export const amfcontrol: Draw = () => (
  <Dg h={346} t="Control circuit of an automatic changeover panel">
    <W d="M16 20V216" c={L} /><W d="M384 20V216" c={N} /><W d="M16 262V332" c={DC} /><W d="M384 262V332" c={N} /><Tx x={376} y={250} s={13} a="end" c={N} b>−</Tx><Tx x={24} y={18} s={13} a="start" c={L} b>L, from the live source</Tx><Tx x={376} y={18} s={13} a="end" c={N} b>N</Tx>
    {([[78, 'K1', 'mains healthy', 'KG', 'generator off', 'KM', 'mains contactor', L], [172, 'K2', 'generator ready', 'KM', 'mains off', 'KG', 'generator contactor', A]] as const).map(([y, a, as, b, bs, c, cs, k]) => <g key={y}><W d={`M16 ${y}H60M94 ${y}H170M204 ${y}H284M328 ${y}H384`} /><Kh x={60} y={y} /><Kh x={170} y={y} nc c={BAD} /><Box x={284} y={y - 18} w={44} h={36} c={k} /><Tx x={306} y={y + 5} s={13} b>{c}</Tx><Tx x={77} y={y - 18} s={13} b>{a}</Tx><Tx x={77} y={y + 22} s={12} c={MU}>{as}</Tx><Tx x={187} y={y - 18} s={13} c={BAD} b>{b}</Tx><Tx x={187} y={y + 22} s={12} c={MU}>{bs}</Tx><Tx x={306} y={y + 36} s={12} c={MU}>{cs}</Tx></g>)}
    <path d="M8 228H392" stroke={LN} strokeWidth={1.5} /><Tx x={24} y={246} s={13} a="start" c={DC} b>+ 12 or 24 V DC, starter battery</Tx><W d="M16 296H60M94 296H170M204 296H276M336 296H384" c={DC} /><Kh x={60} y={296} nc /><Kh x={170} y={296} nc c={BAD} /><Box x={276} y={278} w={60} h={36} c={OK} /><Tx x={306} y={301} s={13} b>Start</Tx><Tx x={77} y={278} s={13} b>K1</Tx><Tx x={77} y={318} s={12} c={MU}>mains lost</Tx><Tx x={187} y={278} s={13} c={BAD} b>S0</Tx><Tx x={187} y={318} s={12} c={MU}>emergency stop</Tx><Tx x={306} y={330} s={12} c={MU}>engine controller</Tx>
  </Dg>
);

export const amfsequence: Draw = () => (
  <Dg h={292} t="Time line of a mains failure">
    {([['Mains', [[84, 126], [272, 392]], L], ['Engine', [[148, 364]], OK], ['KM: mains', [[84, 126], [318, 392]], L], ['KG: genset', [[196, 308]], A]] as const).map(([t, xs, c], i) => <g key={t}><Tx x={78} y={53 + i * 42} s={12.5} a="end" b>{t}</Tx><path d={`M84 ${62 + i * 42}H392`} stroke={LN} strokeWidth={1.5} />{xs.map(([a, b]) => <rect key={a} x={a} y={36 + i * 42} width={b - a} height={24} rx={2} fill={c} opacity={0.85} />)}</g>)}
    {([[126, '1'], [148, '2'], [196, '3'], [272, '4'], [313, '5'], [364, '6']] as const).map(([x, t]) => <g key={t}><path d={`M${x} 26V192`} stroke={MU} strokeWidth={1.4} strokeDasharray="4 4" /><circle cx={x} cy={16} r={10} fill={SOFT} stroke={A} strokeWidth={2} /><Tx x={x} y={21} s={12.5} b>{t}</Tx></g>)}
    {([['1  mains fails', 8, 216], ['2  start, after 3 to 5 s', 8, 236], ['3  voltage good, load on', 8, 256], ['4  mains is back, wait', 208, 216], ['5  load back on the mains', 208, 236], ['6  stop, after cooling down', 208, 256]] as const).map(([t, x, y]) => <Tx key={t} x={x} y={y} s={13} a="start">{t}</Tx>)}<Tx x={200} y={284} s={12.5} c={MU}>The times are examples. Set them on the controller.</Tx>
  </Dg>
);

export const genprotect: Draw = () => {
  const left = [['Oil pressure low', 'stops at once'], ['Coolant too hot', 'stops at once'], ['Overspeed', 'stops at once'], ['Emergency stop', 'cuts the fuel']];
  const right = [['50/51 Current', 'overload, short circuit'], ['27/59 Voltage', 'too low or too high'], ['81 Frequency', 'below 47, above 53 Hz'], ['32 Reverse power', 'only in parallel']];
  return (
    <Dg h={302} t="Protection of an engine and its generator">
      <Hd x={71} y={16} a="middle">Engine</Hd><Hd x={329} y={16} a="middle">Generator</Hd>{left.map(([t, s], i) => <g key={t}><path d={`M138 ${47 + i * 62}L200 145`} stroke={LN} strokeWidth={2} /><Fn x={4} y={24 + i * 62} w={134} t={t} s={s} c={BAD} /></g>)}{right.map(([t, s], i) => <g key={t}><path d={`M262 ${47 + i * 62}L200 145`} stroke={LN} strokeWidth={2} /><Fn x={258} y={24 + i * 62} w={138} t={t} s={s} /></g>)}<Mot x={200} y={140} r={36} t="G" spin /><Tx x={200} y={294} s={13} c={MU}>Engine faults stop the engine. Generator faults open Q2 first.</Tx>
    </Dg>
  );
};

export const gentests: Draw = () => (
  <Dg h={336} t="Load bank test of a generator">
    <Mot x={50} y={62} r={28} t="G" spin /><W d="M78 62H112M152 62H220" c={L} flow /><BvH x={112} y={62} /><Tx x={132} y={90} s={13} b>Q2</Tx><circle cx={186} cy={62} r={10} fill={BG} stroke={INK} strokeWidth={2.5} /><Tx x={186} y={90} s={12.5} c={MU}>A, kW</Tx><Box x={220} y={20} w={172} h={88} c={BAD} f={SOFT} />{[0, 1, 2, 3, 4].map((i) => <g key={i}><path d={`M${240 + i * 32} 36v8l5 4l-10 6l10 6l-10 6l10 6l-5 4v6`} stroke={BAD} strokeWidth={2.5} fill="none" /></g>)}<Tx x={306} y={128} s={13} b>Load bank, in the open air</Tx><Tx x={306} y={144} s={12.5} c={MU}>hot air comes out</Tx>
    <path d="M52 168V284H386" stroke={LN} strokeWidth={2} fill="none" /><Tx x={58} y={176} s={12.5} a="start" c={MU}>load</Tx><Tx x={386} y={304} s={12.5} a="end" c={MU}>time</Tx>{([[284, '0'], [252, '30 %'], [230, '50 %'], [204, '75 %']] as const).map(([y, t]) => <Tx key={t} x={46} y={y + 4} s={12} a="end" c={MU}>{t}</Tx>)}<path d="M52 252H386" stroke={BAD} strokeWidth={1.8} strokeDasharray="6 5" /><path d="M56 284V230H168V204H376V284" stroke={A} strokeWidth={4} fill="none" strokeLinejoin="round" /><Tx x={112} y={222} s={13}>30 minutes</Tx><Tx x={272} y={196} s={13}>1 hour</Tx><Tx x={370} y={268} s={12.5} a="end" c={BAD}>below 30 %: soot and oil</Tx><Tx x={200} y={328} s={12.5} c={MU}>Yearly test, when the monthly run is below 30 % load.</Tx>
  </Dg>
);
const BvH = ({ x, y }: { x: number; y: number }) => <path d={`M${x} ${y}h10h22M${x + 32} ${y}h8M${x + 6} ${y - 4}l8 8M${x + 14} ${y - 4}l-8 8`} stroke={L} strokeWidth={2.5} fill="none" strokeLinecap="round" />;

/* ---------- battery ---------- */

export const cellinside: Draw = () => (
  <Dg h={306} t="Inside a lead-acid cell">
    <path d="M96 74V262H286V74" fill={N} fillOpacity={0.12} stroke={STEEL} strokeWidth={4} /><path d="M98 96H284" stroke={N} strokeWidth={2.5} /><rect x={92} y={60} width={198} height={14} rx={3} fill="#3b424b" />{[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 116 + i * 23; const neg = i % 2 === 0; return <g key={i}><rect x={x} y={neg ? 120 : 108} width={9} height={130} fill={neg ? '#8f9aa5' : '#7a4a33'} /><path d={`M${x + 4.5} ${neg ? 120 : 108}V${neg ? 104 : 90}`} stroke={neg ? '#8f9aa5' : '#7a4a33'} strokeWidth={4} />{i < 6 && <path d={`M${x + 16} 104V252`} stroke={OK} strokeWidth={1.8} strokeDasharray="3 3" />}</g>; })}
    <path d="M116 104H263" stroke="#8f9aa5" strokeWidth={6} /><path d="M139 90H240" stroke="#7a4a33" strokeWidth={6} /><path d="M126 104V40" stroke="#8f9aa5" strokeWidth={10} /><path d="M234 90V40" stroke="#7a4a33" strokeWidth={10} /><rect x={170} y={44} width={22} height={18} rx={3} fill="#e0b21f" /><Tx x={126} y={32} s={18} c={N} b>−</Tx><Tx x={234} y={32} s={18} c={BAD} b>+</Tx><Tx x={181} y={36} s={13}>vent plug</Tx>
    <Tx x={88} y={140} s={13} a="end">negative:</Tx><Tx x={88} y={156} s={13} a="end" c={MU}>lead</Tx><path d="M92 136H114" stroke={MU} strokeWidth={1.2} /><Tx x={300} y={120} s={13} a="start">positive:</Tx><Tx x={300} y={136} s={13} a="start" c={MU}>lead dioxide</Tx><path d="M296 118L264 124" stroke="none" /><Tx x={300} y={176} s={13} a="start">separators</Tx><path d="M296 172H272" stroke={OK} strokeWidth={1.5} /><Tx x={300} y={216} s={13} a="start">sulphuric acid</Tx><Tx x={300} y={232} s={13} a="start" c={MU}>and water</Tx>
    <Tx x={190} y={290} s={13.5}>One cell gives 2 V. 24 cells make 48 V, 55 make 110 V.</Tx>
  </Dg>
);

export const dcsystem: Draw = () => (
  <Dg h={420} t="Battery, charger and DC board of a substation">
    <Tx x={100} y={16} s={13} b>440 V AC</Tx><W d="M100 22V32" c={L} flow /><Bv x={100} y={32} c={L} on /><W d="M100 72V90" c={L} flow /><Box x={48} y={90} w={104} h={66} c={A} f={SOFT} /><Tx x={100} y={112} s={14} b>Charger</Tx><Tx x={100} y={130} s={12.5} c={MU}>float 124 V</Tx><Tx x={100} y={146} s={12.5} c={MU}>steady load</Tx>
    <Box x={236} y={60} w={150} h={96} c={OK} f={SOFT} />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${262 + i * 20} 84V112M${270 + i * 20} 90V106`} stroke={INK} strokeWidth={i % 1 === 0 ? 3 : 2} />)}<path d="M236 98H262M370 98H386" stroke="none" /><Tx x={311} y={130} s={13} b>Battery, 55 cells</Tx><Tx x={311} y={147} s={12.5} c={MU}>gives peaks and failure</Tx>
    <W d="M84 156V212" c={BAD} flow /><W d="M116 156V234" c={N} /><W d="M290 156V166M290 198V212" c={BAD} flow /><Fu x={290} y={166} c={BAD} /><W d="M334 156V166M334 198V234" c={N} /><Fu x={334} y={166} c={N} /><Tx x={348} y={187} s={12.5} a="start">fuses</Tx><Bus x1={24} x2={376} y={212} c={BAD} /><Bus x1={24} x2={376} y={234} c={N} /><Tx x={12} y={217} s={15} c={BAD} b>+</Tx><Tx x={12} y={239} s={15} c={N} b>−</Tx><Tx x={200} y={200} s={12.5}>110 V DC board</Tx>
    {([[50, 'Trip', 'coils', BAD], [125, 'Close', 'coils', OK], [200, 'Relays', 'always on', A], [275, 'Alarms', 'lamps', A], [350, 'Emerg.', 'light', A]] as const).map(([x, t, s, c]) => <g key={t}><W d={`M${x - 9} 212V258M${x - 9} 298V322`} c={BAD} /><W d={`M${x + 9} 234V258M${x + 9} 298V322`} c={N} /><Bv x={x - 9} y={258} c={BAD} on /><Bv x={x + 9} y={258} c={N} on /><Box x={x - 32} y={322} w={64} h={46} c={c} /><Tx x={x} y={342} s={13} b>{t}</Tx><Tx x={x} y={358} s={12} c={MU}>{s}</Tx></g>)}
    <Tx x={200} y={392} s={13}>Both poles are protected and insulated from earth.</Tx><Tx x={200} y={411} s={12.5} c={MU}>If the charger fails, the battery carries on with no gap.</Tx>
  </Dg>
);

export const dcearth: Draw = () => (
  <Dg h={318} t="Earth fault indication on a DC system">
    {([['Healthy', 0, false], ['Earth fault on +', 204, true]] as const).map(([t, x, f]) => <g key={t}><Tx x={x + 94} y={18} s={15} c={f ? BAD : OK} b>{t}</Tx><W d={`M${x + 10} 44H${x + 184}`} c={BAD} flow w={3.5} /><W d={`M${x + 10} 214H${x + 184}`} c={N} w={3.5} /><Tx x={x + 180} y={38} s={14} c={BAD} b>+</Tx><Tx x={x + 180} y={232} s={14} c={N} b>−</Tx><W d={`M${x + 56} 44V74M${x + 56} 98V160M${x + 56} 184V214M${x + 56} 129H${x + 90}V140`} /><circle cx={x + 56} cy={86} r={13} fill={f ? BG : A} fillOpacity={f ? 1 : 0.55} stroke={f ? MU : A} strokeWidth={2.5} /><circle cx={x + 56} cy={172} r={13} fill={A} fillOpacity={f ? 1 : 0.55} stroke={A} strokeWidth={2.5} /><Dot x={x + 56} y={129} r={3} /><Gnd x={x + 90} y={136} /><Tx x={x + 78} y={91} s={12.5} a="start">{f ? 'dark' : 'half bright'}</Tx><Tx x={x + 78} y={184} s={12.5} a="start">{f ? 'full bright' : 'half bright'}</Tx>{f && <><W d={`M${x + 152} 44V104`} c={BAD} /><path className="dg-pulse" d={`M${x + 146} 100l10 8l-8 2l8 8`} stroke={BAD} strokeWidth={3} fill="none" /><Gnd x={x + 153} y={118} /></>}</g>)}
    <Rule d="M198 8V240" /><Tx x={200} y={262} s={13}>One earth fault does nothing yet. Find it the same day.</Tx><Tx x={200} y={282} s={13} c={BAD} b>A second one can trip a breaker, or stop it from tripping.</Tx><Tx x={200} y={306} s={12.5} c={MU}>Modern boards use a relay (64) in place of the two lamps.</Tx>
  </Dg>
);

export const batterytests: Draw = () => (
  <Dg h={392} t="Cell voltage and discharge test of a battery">
    <Hd x={8} y={18}>1. Float voltage of every cell</Hd>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}><Box x={20 + i * 38} y={44} w={34} h={60} c={i === 3 ? BAD : STEEL} /><Tx x={37 + i * 38} y={80} s={12.5} c={i === 3 ? BAD : INK} b>{i === 3 ? '2.08' : ['2.25', '2.26', '2.25', '', '2.24', '2.25'][i]}</Tx><path d={`M${29 + i * 38} 44v-8M${45 + i * 38} 44v-8`} stroke={CU} strokeWidth={4} /></g>)}<Meter x={322} y={74} t="2.25 V" s="multimeter" /><Tx x={200} y={128} s={12.5} c={MU}>Cell 4 is weak. Mark it and measure it again in a week.</Tx>
    <path d="M8 144H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={166}>2. Discharge test at the 10-hour current</Hd><path d="M56 184V344H384" stroke={LN} strokeWidth={2} fill="none" /><Tx x={62} y={190} s={12.5} a="start" c={MU}>volts per cell</Tx><Tx x={390} y={378} s={12.5} a="end" c={MU}>hours</Tx>{([[212, '2.0'], [312, '1.85']] as const).map(([y, t]) => <Tx key={t} x={50} y={y + 4} s={12.5} a="end" c={MU}>{t}</Tx>)}{[0, 2, 4, 6, 8, 10].map((h) => <Tx key={h} x={56 + h * 29} y={360} s={12.5} c={MU}>{String(h)}</Tx>)}
    <path d="M56 312H384" stroke={BAD} strokeWidth={2} strokeDasharray="6 5" /><path d="M56 206C150 214 250 226 300 256C324 272 338 292 346 312" stroke={OK} strokeWidth={3.5} fill="none" /><path d="M56 214C120 224 180 238 226 264C246 278 260 296 268 312" stroke={BAD} strokeWidth={3.5} fill="none" /><path d="M288 200V340" stroke={MU} strokeWidth={1.5} strokeDasharray="4 4" /><Tx x={294} y={212} s={12.5} a="start">80 %</Tx><Tx x={306} y={246} s={13} a="start" c={OK} b>good</Tx><Tx x={196} y={282} s={13} a="end" c={BAD} b>replace: under 80 %</Tx><Tx x={200} y={386} s={12.5} c={MU}>Stop at 1.85 V per cell, then recharge at once.</Tx>
  </Dg>
);

export const batterysafe: Draw = () => (
  <Dg h={282} t="Safe battery room">
    <Box x={20} y={30} w={360} h={206} c={STEEL} f="none" sw={4} /><Box x={312} y={22} w={44} h={18} c={OK} f={BG} /><path d="M326 31l8 -5v10zM342 31l-8 -5v10z" fill={OK} /><Ar x1={334} y1={18} x2={334} y2={2} c={OK} /><Tx x={304} y={18} s={12.5} a="end" c={OK} b>fan at the top</Tx><Box x={14} y={196} w={12} h={28} c={OK} f={BG} /><Ar x1={2} y1={210} x2={40} y2={210} c={OK} /><Tx x={46} y={215} s={12.5} a="start" c={OK}>fresh air, low</Tx>
    {[0, 1, 2, 3, 4].map((i) => <g key={i}><Box x={150 + i * 30} y={160} w={27} h={52} c={STEEL} /><circle className="dg-pulse" cx={163 + i * 30} cy={144 - (i % 3) * 20} r={4} fill="none" stroke={A} strokeWidth={2} /><circle cx={170 + i * 30} cy={122 - (i % 2) * 26} r={3} fill="none" stroke={A} strokeWidth={2} /></g>)}<path d="M144 214H306" stroke={STEEL} strokeWidth={6} /><Tx x={226} y={70} s={13} c={A} b>hydrogen rises, 4 % can explode</Tx>
    <Person x={94} y={120} c={OK} /><path d="M86 131h16" stroke={A} strokeWidth={4} /><Tx x={34} y={104} s={12.5} a="start">goggles, gloves</Tx><circle cx={346} cy={124} r={20} fill="none" stroke={BAD} strokeWidth={4} /><path d="M332 110L360 138" stroke={BAD} strokeWidth={4} /><path d="M346 112C356 122 354 134 346 136C338 134 336 122 346 112Z" fill={INK} opacity={0.75} /><Tx x={346} y={162} s={12.5} c={BAD} b>no flame</Tx><Tx x={346} y={194} s={12.5} c={N} b>eye wash</Tx><path d="M334 200h24l-5 12h-14zM346 212v14" fill={N} stroke={N} strokeWidth={2} />
    <Tx x={200} y={258} s={13}>Insulated tools only. A dropped spanner can melt and burn you.</Tx><Tx x={200} y={276} s={12.5} c={MU}>You cannot switch a battery off. Only take the links apart.</Tx>
  </Dg>
);

/* ---------- protection of a drive, a capacitor step and a low-voltage surge path ---------- */

export const driveprotect: Draw = () => (
  <Dg h={344} t="Protection of a drive, its cable and its motor">
    <W d="M8 46H20M120 46H144M256 46H312" c={L} flow /><Fn x={20} y={22} w={100} h={48} t="Q1" s="breaker or fuses" c={L} /><Fn x={144} y={22} w={112} h={48} t="Drive" s="electronics" /><Mot x={340} y={46} r={28} spin />
    {([[8, 76, 112, [['Short circuit', 'before the drive'], ['Overload', 'of the input cable']], L], [144, 76, 112, [['Short circuit', 'after the drive'], ['Motor overload', 'from your data'], ['DC link', 'voltage too high'], ['STO', 'safe stop']], A], [280, 88, 112, [['PTC sensor', 'hot winding'], ['Earth, screen', 'safe to touch']], OK]] as const).map(([x, y, w, xs, c]) => <g key={x}><path d={`M${x + w / 2} ${y}V${y + 14}`} stroke={LN} strokeWidth={2} />{xs.map(([t, s], i) => <Fn key={t} x={x} y={y + 16 + i * 56} w={w} h={48} t={t} s={s} c={c} />)}</g>)}
    <Tx x={200} y={336} s={13} c={MU}>The drive protects the motor only if the motor data are right.</Tx>
  </Dg>
);

export const capprotect: Draw = () => (
  <Dg h={392} t="Protection of one capacitor step">
    <W d="M60 4V18" c={L} flow /><Fu x={60} y={18} c={L} /><W d="M60 50V84" c={L} flow /><Km x={60} y={84} c={L} on /><W d="M60 124V154" c={L} flow /><Coil x={60} y={154} n={3} s={12} v c={L} /><W d="M60 190V230" c={L} flow /><Cap x={60} y={234} v c={A} /><W d="M60 238V252" c={L} /><Box x={22} y={218} w={76} h={48} c={STEEL} f="none" /><Box x={32} y={300} w={56} h={34} c={OK} f={SOFT} /><Tx x={60} y={322} s={13.5} b>45 °C</Tx>
    {([[6, 'Fuses', 'short circuit: only this step goes off', L], [76, 'Contactor AC-6b', 'its resistors limit the inrush current', A], [146, 'Reactor', 'harmonics: stops too much current', A], [216, 'Overpressure separator', 'a swelling can disconnects itself', BAD], [290, 'Thermostat and fan', 'too hot: fan first, then all steps off', OK]] as const).map(([y, t, s, c]) => <g key={t}><path d={`M100 ${y + 27}H124`} stroke={LN} strokeWidth={1.5} /><Box x={124} y={y} w={268} h={54} c={c} /><Tx x={136} y={y + 23} s={14} a="start" b>{t}</Tx><Tx x={136} y={y + 42} s={13} a="start" c={MU}>{s}</Tx></g>)}
    <Tx x={200} y={378} s={13} c={MU}>The controller also switches off when the voltage is too high.</Tx>
  </Dg>
);

export const spdzones: Draw = () => (
  <Dg h={300} t="Surge protection in three steps">
    <path d="M8 40H112V92H232V144H328V184H392V214H8Z" fill={A} fillOpacity={0.14} /><path d="M8 40H112V92H232V144H328V184H392" stroke={A} strokeWidth={3.5} fill="none" /><path d="M8 214H392" stroke={LN} strokeWidth={2} /><path className="dg-pulse" d="M22 4l-8 16h10l-8 16" stroke={BAD} strokeWidth={3.5} fill="none" />
    {([[56, 62, '6 kV'], [172, 114, '4 kV'], [280, 166, '2.5 kV'], [360, 206, '1.5 kV']] as const).map(([x, y, t]) => <Tx key={t} x={x} y={y} s={14} b>{t}</Tx>)}
    {([[112, 'Type 1', 'main board'], [232, 'Type 2', 'sub-board'], [328, 'Type 3', 'machine']] as const).map(([x, t, s]) => <g key={t}><W d={`M${x} 214V224`} c={E} /><Box x={x - 43} y={224} w={86} h={42} c={OK} f={SOFT} /><Tx x={x} y={242} s={13.5} b>{t}</Tx><Tx x={x} y={258} s={12} c={MU}>{s}</Tx></g>)}
    <Tx x={250} y={34} s={13}>Each SPD leads a part to earth.</Tx><Tx x={250} y={52} s={13} c={MU}>The rest gets smaller step by step.</Tx><Tx x={200} y={290} s={12.5} c={MU}>Highest spike that equipment in each zone must stand, 230/400 V.</Tx>
  </Dg>
);

export const isotests: Draw = () => (
  <Dg h={392} t="Contact resistance, insulation and interlock tests of an isolator">
    <Hd x={8} y={18}>1. Contact resistance, closed</Hd><path d="M70 62H330" stroke={CU} strokeWidth={9} strokeLinecap="round" /><Box x={184} y={50} w={32} h={24} c={INK} />{[104, 296].map((x) => <path key={x} d={`M${x} 68V104`} stroke="#a5532f" strokeWidth={16} />)}<Meter x={200} y={118} t="µΩ" s="100 A DC" /><W d="M78 62V118H150M322 62V118H250" c={BAD} flow /><Tx x={200} y={40} s={12.5}>contact</Tx><Tx x={200} y={162} s={13} c={MU}>the three poles must read nearly the same</Tx>
    <path d="M8 178H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={200}>2. Insulation, open</Hd><path d="M150 236H196M392 236H346" stroke={CU} strokeWidth={9} strokeLinecap="round" /><path d="M196 236L214 262M346 236L328 262" stroke={CU} strokeWidth={9} strokeLinecap="round" />{[196, 346].map((x) => <g key={x}><path d={`M${x} 242V282`} stroke="#a5532f" strokeWidth={16} /><Gnd x={x} y={282} /></g>)}<Ar x1={222} y1={236} x2={320} y2={236} c={OK} both w={2} /><Tx x={271} y={226} s={13} c={OK} b>gap</Tx><Meter x={66} y={244} t="MΩ" s="5 kV DC" /><W d="M66 223V212H160V230" c={BAD} w={2} /><W d="M66 265V290H188" c={E} w={2} />
    <path d="M8 312H392" stroke={LN} strokeWidth={1.5} /><Hd x={8} y={334}>3. Interlock</Hd><Lock x={34} y={362} /><Tx x={62} y={358} s={13} a="start">Isolator closed: the earth switch must not move.</Tx><Tx x={62} y={378} s={13} a="start">Breaker closed: the isolator must not move.</Tx>
  </Dg>
);

export const surgelevels: Draw = () => (
  <Dg h={286} t="A surge with and without an arrester">
    <path d="M44 14V232H392" stroke={LN} strokeWidth={2} fill="none" /><Tx x={52} y={20} s={12.5} a="start" c={MU}>voltage</Tx><Tx x={392} y={250} s={12.5} a="end" c={MU}>millionths of a second</Tx><path d="M44 104H392" stroke={BAD} strokeWidth={2.5} strokeDasharray="8 5" /><Tx x={390} y={96} s={13} a="end" c={BAD} b>transformer breaks above 170 kV</Tx>
    <path d="M44 222C74 214 86 34 106 34S140 150 196 186S330 212 392 217" stroke={MU} strokeWidth={3} strokeDasharray="5 5" fill="none" /><Tx x={134} y={48} s={13} a="start" c={MU}>without an arrester</Tx><path d="M44 222C62 214 70 168 82 162H214C260 164 300 198 392 206" stroke={OK} strokeWidth={4} fill="none" /><Tx x={390} y={172} s={13} a="end" c={OK} b>with: about 90 kV</Tx><Ar x1={196} y1={108} x2={196} y2={158} c={OK} both w={2} /><Tx x={206} y={138} s={12.5} a="start">safety margin</Tx><Tx x={200} y={276} s={13} c={MU}>Example for a 33 kV transformer with a 30 kV arrester.</Tx>
  </Dg>
);
