import { ArrowDown, BookOpen, Calculator, ChartLine, CircleCheck, CircleX, Copy, FileText, Info, Lightbulb, ListChecks, Play, Plus, RotateCcw, Sigma, TriangleAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { StdButton } from '../components/StdPicker';
import { Card, Tappable, toast } from '../components/ui';
import { DIAGRAMS } from '../diagrams';
import { Fx, Val, toPlain } from '../lib/fx';
import { getState, setState, useStore } from '../lib/store';
import { useCtx } from '../lib/use';
import { addToReport, savePdf } from '../report/actions';
import { compute, type Calc, type Field, type Note, type Opt, type Vals } from '../tools/types';
import { fmt, si } from '../utils/format';

export const outText = (v: number | string, u?: string, sig?: number) => { if (typeof v === 'string') return { v, u: u ?? '' }; return si(v, u ?? '', sig ?? 4); };
const NOTE = { ok: [CircleCheck, 'text-ok'], warn: [TriangleAlert, 'text-warn'], bad: [CircleX, 'text-bad'], info: [Info, 'text-a'] } as const;
const NoteLine = ({ n }: { n: Note }) => { const [I, c] = NOTE[n.tone]; return <li className="flex gap-2.5 py-1.5 leading-snug"><I size={18} className={`mt-0.5 shrink-0 ${c}`} aria-hidden /><span>{n.x}</span></li>; };
const EMPTY: Vals = {};

const FieldRow = ({ f, raw, bad, opts, set }: { f: Field; raw: Vals; bad?: string; opts?: Opt[]; set: (k: string, x: string) => void }) => {
  const id = `f-${f.k}`;
  const shown = f.t === 'num' && typeof raw[f.k] === 'number' ? (Number.isFinite(raw[f.k]) ? String(Number(raw[f.k].toPrecision(6))) : '') : String(raw[f.k] ?? '');
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[0.95rem] font-medium text-mute">{f.l}</label>
      {f.t === 'sel' ? (
        opts!.length <= 3 && opts!.every((o) => o[1].length <= 13) ? (
          <div className="flex gap-1.5" role="group" aria-label={f.l}>{opts!.map(([v, l]) => <button key={v} type="button" aria-pressed={raw[f.k] === v} onClick={() => set(f.k, v)} className={`min-h-[2.85rem] flex-1 border px-2 text-[0.95rem] font-semibold ${raw[f.k] === v ? 'border-a bg-asoft text-a' : 'border-line2 bg-elev text-mute'}`}>{l}</button>)}</div>
        ) : <select id={id} className="field" value={raw[f.k]} onChange={(e) => set(f.k, e.target.value)}>{opts!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      ) : (
        <div className="flex">
          <input id={id} className="field" inputMode={f.t === 'num' ? 'decimal' : 'text'} autoComplete="off" value={shown} aria-invalid={!!bad} aria-describedby={bad || f.help ? `${id}-h` : undefined} onFocus={(e) => e.target.select()} onChange={(e) => set(f.k, f.t === 'num' ? e.target.value.replace(',', '.').replace(/[^0-9.eE+-]/g, '') : e.target.value)} />
          {f.t === 'num' && f.units && <select aria-label={`Unit for ${f.l}`} className="field !w-auto shrink-0 border-l-0 bg-panel2 font-semibold" value={raw[`${f.k}__u`]} onChange={(e) => set(`${f.k}__u`, e.target.value)}>{f.units.map(([l]) => <option key={l}>{l}</option>)}</select>}
          {f.t === 'num' && !f.units && f.u && <span className="grid min-w-14 shrink-0 place-items-center border border-l-0 border-line2 bg-panel2 px-3 font-semibold text-mute">{f.u}</span>}
        </div>
      )}
      {(bad || f.help) && <p id={`${id}-h`} className={`mt-1 text-sm leading-snug ${bad ? 'text-bad' : 'text-dim'}`}>{bad ?? f.help}</p>}
    </div>
  );
};

export const CalcView = ({ t }: { t: Calc }) => {
  const c = useCtx();
  const user = useStore((s) => s.inputs[t.id]) ?? EMPTY;
  const { shown, raw, bad, opts, r } = useMemo(() => compute(t, user, c), [t, user, c]);
  const [busy, setBusy] = useState(false);
  const save = (vals: Vals) => setState((s) => ({ inputs: { ...s.inputs, [t.id]: vals } }));
  const set = (k: string, x: string) => save({ ...getState().inputs[t.id], [k]: x });
  const Dgm = t.dg ? DIAGRAMS[t.dg] : undefined;
  const ref = typeof t.ref === 'string' ? t.ref : t.ref?.[c.std];
  const copy = async () => {
    const text = [t.name, ...shown.map((f) => { const u = f.t === 'num' ? raw[`${f.k}__u`] ?? f.u ?? '' : ''; return `${f.l}: ${f.t === 'sel' ? opts[f.k].find((o) => o[0] === raw[f.k])?.[1] : f.t === 'num' && typeof raw[f.k] === 'number' ? fmt(raw[f.k], 6) : raw[f.k]} ${u}`.trim(); }), '', ...r.out.map((x) => { const z = outText(x.v, x.u, x.sig); return `${x.l}: ${toPlain(z.v)} ${z.u}`.trim(); })].join('\n');
    try { await navigator.clipboard.writeText(text); toast('Result copied'); } catch { toast('Copying is blocked in this browser'); }
  };
  const pdf = async () => { setBusy(true); try { await savePdf([{ tool: t.id, vals: user, ctx: c }], { title: t.name }); } catch { toast('The PDF could not be made'); } finally { setBusy(false); } };
  const bigs = r.out.filter((x) => x.big);
  const rest = r.out.filter((x) => !x.big);
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="grid gap-4">
        <Card title="Your values" icon={Calculator} right={<button type="button" onClick={() => save({})} className="flex min-h-9 items-center gap-1.5 text-sm font-semibold text-mute hover:text-ink"><RotateCcw size={15} aria-hidden />Reset</button>}>
          {t.cat !== 'electronics' && t.cat !== 'convert' && <StdButton className="mb-4 w-full justify-center" />}
          <div className="grid gap-3.5">{shown.map((f) => <FieldRow key={f.k} f={f} raw={raw} bad={bad[f.k]} opts={opts[f.k]} set={set} />)}</div>
        </Card>
        {/* Phones: the answer stays in view while you type. */}
        <button type="button" onClick={() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="sticky bottom-2 z-20 flex min-h-14 items-center justify-between gap-3 border border-aline bg-elev px-4 py-2 text-left shadow-lg lg:hidden">
          {r.error ? <span className="font-semibold text-bad">{r.error}</span> : <span className="flex min-w-0 flex-wrap gap-x-5">{bigs.slice(0, 2).map((x) => { const z = outText(x.v, x.u, x.sig); return <span key={x.l} className="min-w-0"><span className="block text-xs text-mute">{x.l}</span><span className="block font-display text-xl font-bold leading-tight text-a"><Val x={z.v} /> {z.u}</span></span>; })}</span>}
          <ArrowDown size={18} className="shrink-0 text-a" aria-hidden />
        </button>
      </div>
      <div id="result" className="grid scroll-mt-4 gap-4">
        <Card title="Result" icon={ChartLine} hud className="!border-aline" right={!r.error && <button type="button" onClick={copy} className="flex min-h-9 items-center gap-1.5 text-sm font-semibold text-mute hover:text-ink"><Copy size={15} aria-hidden />Copy</button>}>
          <div aria-live="polite">
            {r.error ? <p className="flex gap-2.5 text-bad"><CircleX size={19} className="mt-0.5 shrink-0" aria-hidden />{r.error}</p> : (
              <>
                <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-x-5 gap-y-3">
                  {bigs.map((x) => { const z = outText(x.v, x.u, x.sig); return <div key={x.l}><div className="text-sm text-mute">{x.l}</div><div className={`font-display text-[2.4rem] font-bold leading-none tracking-wide ${x.tone === 'bad' ? 'text-bad' : x.tone === 'warn' ? 'text-warn' : x.tone === 'ok' ? 'text-ok' : 'text-a'} ${z.v.length > 14 ? '!text-2xl !leading-tight' : ''}`}><Val x={z.v} />{z.u && <span className="ml-1.5 text-2xl">{z.u}</span>}</div></div>; })}
                </div>
                {rest.length > 0 && <dl className="mt-4 divide-y divide-line border-t border-line">{rest.map((x) => { const z = outText(x.v, x.u, x.sig); return <div key={x.l} className="flex items-baseline justify-between gap-4 py-2"><dt className="text-mute">{x.l}</dt><dd className={`text-right font-semibold tabular ${x.tone === 'bad' ? 'text-bad' : x.tone === 'warn' ? 'text-warn' : x.tone === 'ok' ? 'text-ok' : ''}`}><Val x={z.v} /> {z.u}</dd></div>; })}</dl>}
                {!!r.notes?.length && <ul className="mt-3 border-t border-line pt-2">{r.notes.map((n, i) => <NoteLine key={i} n={n} />)}</ul>}
              </>
            )}
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <Tappable className="btn !px-2 whitespace-nowrap" disabled={!!r.error} onClick={() => addToReport(t, user, c)}><Plus size={18} aria-hidden />Add to report</Tappable>
            <Tappable className="btn btn-main" disabled={!!r.error || busy} onClick={pdf}><FileText size={18} aria-hidden />{busy ? 'Making…' : 'Save PDF'}</Tappable>
          </div>
        </Card>
        {Dgm && <Card title="Diagram" icon={BookOpen}><Dgm d={r.d ?? {}} /></Card>}
        <Card title="Formula" icon={Sigma}>
          <div className="grid gap-3 overflow-x-auto pb-1">{t.fx.map((x) => <Fx key={x} x={x} className="text-[1.05rem] text-a" />)}</div>
          <p className="mt-3 leading-relaxed text-mute">{t.why}</p>
          {!!r.steps?.length && !r.error && <><h3 className="mb-2 mt-4 flex items-center gap-2 text-lg font-bold uppercase tracking-wide"><ListChecks size={17} className="text-a" aria-hidden />With your values</h3><ol className="grid gap-2.5 overflow-x-auto border-l-2 border-aline pb-1 pl-3">{r.steps.map((x, i) => <li key={i}><Fx x={x} className="!text-[0.95rem]" /></li>)}</ol></>}
          {ref && <p className="mt-4 border-t border-line pt-3 text-sm text-dim">Based on: {ref}</p>}
        </Card>
        <Card title="Real-life use" icon={Lightbulb}>
          <h3 className="text-lg font-bold">{t.use.t}</h3><p className="mt-1 leading-relaxed text-mute">{t.use.x}</p>
          <Tappable className="btn mt-3" onClick={() => { save(Object.fromEntries(Object.entries(t.use.v).map(([k, v]) => [k, String(v)]))); document.getElementById('main')?.scrollTo({ top: 0, behavior: 'smooth' }); toast('Example loaded'); }}><Play size={16} aria-hidden />Try this example</Tappable>
          {t.tip && <p className="mt-4 border-t border-line pt-3 leading-relaxed text-mute"><strong className="text-ink">Tip: </strong>{t.tip}</p>}
        </Card>
      </div>
    </div>
  );
};
