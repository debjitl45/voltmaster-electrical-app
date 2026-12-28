import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { SUPPLIES, setState, useStore } from '../lib/store';
import { ctxLabel, useCtx } from '../lib/use';
import type { Std } from '../tools/types';
import { Sheet, Tappable } from './ui';

const STDS: [Std, string, string][] = [['IEC', 'International, India', 'mm², °C'], ['CEI', 'Italy (CEI 64-8)', 'mm², °C'], ['NEC', 'USA (NFPA 70)', 'AWG, kcmil'], ['CEC', 'Canada (CSA C22.1)', 'AWG, kcmil']];

export const StdForm = () => {
  const c = useCtx();
  const std = useStore((s) => s.std);
  const list = SUPPLIES.filter((x) => x.std.includes(std));
  const pick = (id: Std) => { const d = SUPPLIES.find((x) => x.std.includes(id))!; const na = (x: Std) => x === 'NEC' || x === 'CEC'; setState((s) => ({ std: id, ...(na(id) !== na(s.std) || !SUPPLIES.some((x) => x.std.includes(id) && x.v3 === s.supply.v3) ? { supply: { v1: d.v1, v3: d.v3, f: d.f } } : {}) })); };
  const num = (k: 'v1' | 'v3' | 'f', x: string) => { const v = Number(x.replace(',', '.')); if (v > 0) setState((s) => ({ supply: { ...s.supply, [k]: v } })); };
  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-lg font-bold uppercase tracking-wide">Standard</h3>
        <div className="grid grid-cols-2 gap-2">
          {STDS.map(([id, where, unit]) => (
            <Tappable key={id} aria-pressed={std === id} onClick={() => pick(id)} className={`border p-3 text-left ${std === id ? 'border-a bg-asoft' : 'border-line bg-tint'}`}>
              <span className="block font-display text-2xl font-bold tracking-wide">{id}</span><span className="block text-sm text-mute">{where}</span><span className="block text-sm text-dim">{unit}</span>
            </Tappable>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-lg font-bold uppercase tracking-wide">Supply voltage</h3>
        <div className="grid gap-2">
          {list.map((x) => { const on = x.v1 === c.v1 && x.v3 === c.v3 && x.f === c.f; return (
            <Tappable key={x.name} aria-pressed={on} onClick={() => setState({ supply: { v1: x.v1, v3: x.v3, f: x.f } })} className={`flex items-center justify-between gap-3 border px-3 py-2.5 text-left ${on ? 'border-a bg-asoft' : 'border-line bg-tint'}`}>
              <span className="whitespace-nowrap font-semibold">{x.name}</span><span className="text-right text-sm text-mute">{x.where}</span>
            </Tappable>
          ); })}
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {([['v1', 'Phase (V)'], ['v3', 'Line (V)'], ['f', 'Hertz']] as const).map(([k, l]) => (
            <label key={k} className="block"><span className="mb-1 block text-sm text-mute">{l}</span><input key={c[k]} className="field" inputMode="decimal" defaultValue={c[k]} onBlur={(e) => num(k, e.target.value)} /></label>
          ))}
        </div>
      </div>
    </div>
  );
};

export const StdButton = ({ className = '' }: { className?: string }) => {
  const [open, setOpen] = useState(false);
  const c = useCtx();
  return (
    <>
      <Tappable className={`chip inline-flex items-center gap-2 !normal-case ${className}`} data-on onClick={() => setOpen(true)} aria-label={`Standard and supply: ${ctxLabel(c)}. Change`}><SlidersHorizontal size={15} aria-hidden />{ctxLabel(c)}</Tappable>
      <Sheet open={open} onClose={() => setOpen(false)} title="Standard and supply"><StdForm /></Sheet>
    </>
  );
};
