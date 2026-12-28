import { Info, Lightbulb, Plug } from 'lucide-react';
import { useState } from 'react';
import { Card } from '../components/ui';
import type { Conn, Pinout, Sig } from '../tools/pinouts';
import { Swatch } from './TableView';

export const SIG: Record<Sig, [name: string, colour: string]> = { pwr: ['Power', 'var(--bad)'], gnd: ['Ground', 'var(--earth)'], data: ['Data', 'var(--neutral)'], ctl: ['Control', 'var(--live)'], vid: ['Video', '#a78bfa'], aud: ['Signal', 'var(--a)'], nc: ['Not used', 'var(--dim)'] };

const Face = ({ c }: { c: Conn }) => {
  const [sel, setSel] = useState<string | null>(null);
  const used = [...new Set(c.pins.map((p) => p[2]))];
  const cur = c.pins.find((p) => p[0] === sel);
  const hasCol = c.pins.some((p) => p[4]);
  const dense = c.at.length > 12;
  return (
    <Card title={c.t} icon={c.t ? Plug : undefined}>
      <div className={c.h > c.w ? 'grid items-start gap-4 sm:grid-cols-[13rem_1fr]' : ''}>
        <div>
          <svg className={`dg mx-auto ${c.h > c.w ? 'max-w-52' : 'max-w-lg'}`} viewBox={`0 0 ${c.w} ${c.h}`} role="group" aria-label="Connector drawing">
            <g fill="var(--elev)" stroke="var(--muted)" strokeWidth={2.5} strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: c.shell }} />
            {c.at.map(([id, x, y], i) => {
              const p = c.pins.find((q) => q[0] === id); const col = p ? SIG[p[2]][1] : 'var(--dim)'; const on = sel === id; const r = c.r ?? 12; const bw = dense ? 20 : 24;
              return (
                <g key={`${id}-${i}`} role="button" tabIndex={0} aria-label={`Pin ${id}${p ? `, ${p[1]}` : ''}`} onClick={() => setSel(on ? null : id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSel(on ? null : id); } }} style={{ cursor: 'pointer' }} opacity={sel && !on ? 0.45 : 1}>
                  {c.shape === 'round' ? <circle cx={x} cy={y} r={r} fill={col} fillOpacity={on ? 1 : 0.3} stroke={col} strokeWidth={2} /> : <rect x={x - bw / 2} y={y - 12} width={bw} height={24} rx={2} fill={col} fillOpacity={on ? 1 : 0.3} stroke={col} strokeWidth={2} />}
                  <text x={x} y={y + 4} fontSize={id.length > 2 ? 9.5 : r < 10 ? 10.5 : 12.5} fontWeight={700} textAnchor="middle" style={{ fill: on ? 'var(--bg)' : 'var(--text)' }}>{id}</text>
                </g>
              );
            })}
          </svg>
          {c.view && <p className="mt-2 text-center text-sm text-dim">{c.view}</p>}
          <p className="mt-2 min-h-7 text-center" aria-live="polite">{cur ? <><strong>Pin {cur[0]}: {cur[1]}</strong>{cur[3] && <span className="text-mute"> {cur[3]}</span>}</> : <span className="text-sm text-dim">Tap a pin to see what it does</span>}</p>
          <ul className="mb-3 mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-mute">{used.map((s) => <li key={s} className="flex items-center gap-1.5"><span className="size-3 rounded-sm" style={{ background: SIG[s][1] }} />{SIG[s][0]}</li>)}</ul>
        </div>
        <div className="-mx-4 overflow-x-auto sm:mx-0"><table className="grid-table"><thead><tr><th scope="col">Pin</th><th scope="col">Name</th>{hasCol && <th scope="col">Wire</th>}<th scope="col">What it does</th></tr></thead>
          <tbody>{c.pins.map((p, i) => <tr key={i} onClick={() => setSel(sel === p[0] ? null : p[0])} className={`cursor-pointer ${sel === p[0] ? 'bg-asoft' : ''}`}><td>{p[0]}</td><td className="whitespace-nowrap !text-ink"><span className="mr-2 inline-block size-2.5 rounded-sm" style={{ background: SIG[p[2]][1] }} />{p[1]}</td>{hasCol && <td className="whitespace-nowrap">{p[4] ? <><Swatch name={p[4]} />{p[4]}</> : '–'}</td>}<td>{p[3] || SIG[p[2]][0]}</td></tr>)}</tbody></table></div>
      </div>
    </Card>
  );
};
export const PinoutView = ({ t }: { t: Pinout }) => (
  <div className="grid gap-4">
    <Card hud className="!border-aline"><p className="leading-relaxed text-mute">{t.intro}</p>{t.ref && <p className="mt-2 text-sm text-dim">Based on: {t.ref}</p>}</Card>
    {t.conns.map((c, i) => <Face key={i} c={c} />)}
    {t.notes && <Card title="Good to know" icon={Info}><ul className="grid gap-2">{t.notes.map((n) => <li key={n} className="flex gap-2.5 leading-relaxed text-mute"><span className="mt-2.5 size-1.5 shrink-0 bg-a" />{n}</li>)}</ul></Card>}
    {t.use && <Card title="Real-life use" icon={Lightbulb}><h3 className="text-lg font-bold">{t.use.t}</h3><p className="mt-1 leading-relaxed text-mute">{t.use.x}</p></Card>}
    <p className="text-sm text-dim">Wire colours differ between makers. Measure before you connect power.</p>
  </div>
);
