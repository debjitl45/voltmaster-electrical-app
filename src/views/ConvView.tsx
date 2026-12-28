import { ArrowLeftRight, Info, Lightbulb } from 'lucide-react';
import { Card } from '../components/ui';
import { Val } from '../lib/fx';
import { setState, useStore } from '../lib/store';
import type { Conv } from '../tools/convert';
import { fmt } from '../utils/format';

export const toBase = (u: Conv['units'][number], x: number) => (typeof u[2] === 'number' ? x * u[2] : u[2][0](x));
export const fromBase = (u: Conv['units'][number], b: number) => (typeof u[2] === 'number' ? b / u[2] : u[2][1](b));

export const ConvView = ({ t }: { t: Conv }) => {
  const st = useStore((s) => s.inputs[t.id]);
  const from = t.units.find((u) => u[1] === st?.u) ?? t.units[0];
  const text = st?.x ?? String(t.def);
  const set = (p: { x?: string; u?: string }) => setState((s) => ({ inputs: { ...s.inputs, [t.id]: { x: text, u: from[1], ...p } } }));
  const x = text.trim() === '' ? NaN : Number(text);
  const base = toBase(from, x);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-2">
      <Card title="Convert" icon={ArrowLeftRight} hud className="!border-aline">
        <label htmlFor="cv" className="mb-1 block font-medium text-mute">Value</label>
        <input id="cv" className="field !min-h-14 font-display !text-3xl font-bold tracking-wide" inputMode="decimal" value={text} aria-invalid={!Number.isFinite(x)} onFocus={(e) => e.target.select()} onChange={(e) => set({ x: e.target.value.replace(',', '.').replace(/[^0-9.eE+-]/g, '') })} />
        <label htmlFor="cu" className="mb-1 mt-3 block font-medium text-mute">From</label>
        <select id="cu" className="field" value={from[1]} onChange={(e) => set({ u: e.target.value })}>{t.units.map((u) => <option key={u[1]} value={u[1]}>{u[0]} ({u[1]})</option>)}</select>
        <ul className="mt-4 divide-y divide-line border-t border-line" aria-live="polite">
          {t.units.filter((u) => u !== from).map((u) => { const v = fromBase(u, base); return (
            <li key={u[1]}><button type="button" title={`Convert from ${u[0]}`} onClick={() => set({ u: u[1], x: Number.isFinite(v) ? String(Number(v.toPrecision(7))) : '' })} className="flex w-full items-baseline justify-between gap-3 py-2.5 text-left hover:bg-tint"><span className="text-mute">{u[0]}</span><span className="whitespace-nowrap font-semibold tabular"><span className="text-lg text-a"><Val x={fmt(v, 6)} /></span> {u[1]}</span></button></li>
          ); })}
        </ul>
        <p className="mt-2 text-sm text-dim">Tap a row to convert from that unit.</p>
      </Card>
      <div className="grid gap-4">
        <Card title="Good to know" icon={Info}><p className="leading-relaxed text-mute">{t.why}</p></Card>
        <Card title="Real-life use" icon={Lightbulb}><h3 className="text-lg font-bold">{t.use.t}</h3><p className="mt-1 leading-relaxed text-mute">{t.use.x}</p></Card>
      </div>
    </div>
  );
};
