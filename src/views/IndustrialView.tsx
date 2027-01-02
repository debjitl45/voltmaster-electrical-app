import { clsx } from 'clsx';
import { AlertTriangle, BookOpen, Check, ChevronRight, CircuitBoard, ClipboardCheck, Cog, Info, Lightbulb, Minus, TriangleAlert, Wrench, X, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Card, Chip, Grid, Heading, kv } from '../components/ui';
import { DIAGRAMS } from '../diagrams';
import { go } from '../lib/router';
import { toolById, type Tool } from '../tools';
import { BRIEFS, GUIDES, VOLTS, type Brief, type Fit, type Guide, type Pic, type Volt } from '../tools/industrial';
import type { Section } from '../tools/tables';

const tools = (ids: string[]) => ids.map(toolById).filter((x): x is Tool => !!x);
const FIT: Record<Fit, [name: string, icon: LucideIcon, cls: string]> = { yes: ['Yes', Check, 'text-ok'], some: ['Sometimes', Minus, 'text-warn'], no: ['No', X, 'text-dim'] };
const Mark = ({ f, label }: { f: Fit; label?: boolean }) => { const [n, I, c] = FIT[f]; return <span className={clsx('inline-flex items-center gap-1.5 font-semibold', c)}><I size={18} aria-hidden />{label ? n : <span className="sr-only">{n}</span>}</span>; };

/* ---------- the category page ---------- */

export const Industrial = ({ sub }: { sub?: string }) => {
  const on = VOLTS.find((v) => v === decodeURIComponent(sub ?? ''));
  const shown = GUIDES.filter((g) => !on || g.fit[on][0] !== 'no');
  return (
    <div data-accent="lime">
      <h1 className="text-4xl font-bold uppercase tracking-wide">Industrial</h1><p className="mt-1 text-mute">Circuit breakers in detail, from 220 V to 33 kV at 50 Hz, and a short look at other plant equipment.</p>
      <Heading>Circuit breakers</Heading>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="Voltage"><Chip on={!on} onClick={() => go('industrial')}>All voltages</Chip>{VOLTS.map((v) => <Chip key={v} on={on === v} onClick={() => go(`industrial/${encodeURIComponent(v)}`)}>{kv(v)}</Chip>)}</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((g) => (
          <button key={g.id} type="button" onClick={() => go(`t/${g.id}`)} className="card card-tap flex flex-col overflow-hidden text-left">
            <span className="plate block w-full p-2"><img src={g.pics[0].src} width={g.pics[0].w} height={g.pics[0].h} alt="" className="mx-auto h-48 w-full object-contain" /></span>
            <span className="flex flex-1 flex-col p-4"><span className="font-display text-xl font-bold uppercase leading-tight tracking-wide">{g.name}</span><span className="mt-1 text-sm leading-snug text-mute">{on ? g.fit[on][1] : g.blurb}</span><span className="mt-auto flex items-center gap-1 pt-3 text-sm font-semibold text-a">{VOLTS.filter((v) => g.fit[v][0] === 'yes').join(', ')}<ChevronRight size={16} className="ml-auto" aria-hidden /></span></span>
          </button>
        ))}
      </div>
      <div className="mt-4"><Card title="Which breaker for which voltage" icon={Cog}>
        <div className="relative -mx-4 overflow-x-auto sm:-mx-5"><table className="grid-table"><thead><tr><th scope="col">Breaker</th>{VOLTS.map((v) => <th key={v} scope="col" className={clsx('whitespace-nowrap', on === v && '!text-a')}>{v}</th>)}</tr></thead><tbody>{GUIDES.map((g) => <tr key={g.id}><td>{g.short}</td>{VOLTS.map((v) => <td key={v}><Mark f={g.fit[v][0]} /></td>)}</tr>)}</tbody></table></div>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">{(['yes', 'some', 'no'] as const).map((f) => <Mark key={f} f={f} label />)}</p>
        <p className="mt-2 text-sm text-dim">220 V covers 220 to 240 V. 440 V covers 400 to 440 V. The printed voltage must be at least your supply voltage.</p>
      </Card></div>
      <Heading>Other equipment</Heading><p className="-mt-1 mb-3 text-mute">Short overviews only.</p>
      <Grid xs={tools(BRIEFS.map((b) => b.id))} />
    </div>
  );
};

/* ---------- one breaker ---------- */

/** A picture with numbered parts. Tap a number, or a name in the list. */
const Parts = ({ p }: { p: Pic }) => {
  const [sel, setSel] = useState(-1);
  const pick = (i: number) => setSel(sel === i ? -1 : i);
  return (
    <Card title={p.t}>
      <div className={clsx('grid gap-4', p.h > p.w ? 'md:grid-cols-[minmax(0,22rem)_1fr]' : 'lg:grid-cols-[minmax(0,1.25fr)_1fr]')}>
        <div className="plate relative self-start rounded-sm border border-line"><img src={p.src} width={p.w} height={p.h} alt={`${p.t}: ${p.parts.map((x) => x[2]).join(', ')}`} className="block h-auto w-full" />
          {p.parts.map(([x, y, name], i) => <button key={name} type="button" aria-label={`${i + 1}: ${name}`} aria-pressed={sel === i} onClick={() => pick(i)} className="pin" data-on={sel === i} style={{ left: `${x}%`, top: `${y}%` }}><span>{i + 1}</span></button>)}
        </div>
        <ol className="grid content-start gap-0.5">{p.parts.map(([, , name, text], i) => <li key={name}><button type="button" aria-pressed={sel === i} onClick={() => pick(i)} className={clsx('flex w-full gap-3 rounded-sm border px-2.5 py-2 text-left', sel === i ? 'border-aline bg-asoft' : 'border-transparent hover:bg-tint')}><span className="num">{i + 1}</span><span className="leading-snug"><strong className="font-semibold">{name}.</strong> <span className="text-mute">{text}</span></span></button></li>)}</ol>
      </div>
      <p className="mt-3 text-sm text-dim">Computer-made picture. Your model may look different.</p>
    </Card>
  );
};
const Drawings = ({ xs }: { xs: Guide['inside'] }) => <div className="grid items-start gap-4 md:grid-cols-2">{xs.map(([id, t, x]) => { const D = DIAGRAMS[id]; return <Card key={id} title={t} className={xs.length === 1 ? 'md:col-span-2' : ''}><div className="mx-auto max-w-md"><D d={{}} /></div><p className="mt-3 leading-relaxed text-mute">{x}</p></Card>; })}</div>;
const Tab = ({ s }: { s: Section }) => <Card title={s.t}><div className="-mx-4 overflow-x-auto sm:-mx-5"><table className="grid-table"><thead><tr>{s.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{s.rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k}>{c}</td>)}</tr>)}</tbody></table></div>{s.note && <p className="mt-3 text-sm text-dim">{s.note}</p>}</Card>;
const Rows = ({ xs }: { xs: [string, string][] }) => <dl className="grid gap-3">{xs.map(([a, b]) => <div key={a} className="grid gap-x-5 gap-y-0.5 border-b border-line pb-3 last:border-0 last:pb-0 sm:grid-cols-[11rem_1fr]"><dt className="font-semibold">{a}</dt><dd className="leading-relaxed text-mute">{b}</dd></div>)}</dl>;

const Steps = ({ xs }: { xs: [string, string][] }) => {
  const [done, setDone] = useState<number[]>([]);
  return (
    <Card title="Step by step" icon={Wrench} right={<span className="tabular text-sm text-mute" aria-live="polite">{done.length} of {xs.length} done</span>}>
      <ol className="grid gap-1">{xs.map(([t, x], i) => { const on = done.includes(i); return (
        <li key={t}><label className="flex cursor-pointer gap-3 rounded-sm px-1 py-2.5 hover:bg-tint"><input type="checkbox" className="sr-only peer" checked={on} onChange={() => setDone(on ? done.filter((k) => k !== i) : [...done, i])} /><span className={clsx('num peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-a', on && '!bg-a !text-[var(--bg)]')}>{on ? <Check size={16} aria-hidden /> : i + 1}</span><span className={clsx('leading-relaxed', on && 'opacity-60')}><strong className="block font-semibold">{t}</strong><span className="text-mute">{x}</span></span></label></li>
      ); })}</ol>
    </Card>
  );
};

const PAGES = [['about', 'About', Info], ['circuits', 'Circuits', CircuitBoard], ['install', 'Install', Wrench], ['test', 'Test', ClipboardCheck], ['care', 'Maintain', Cog]] as const;
type PageId = (typeof PAGES)[number][0];

export const GuideView = ({ t, start = 'about' }: { t: Guide; start?: PageId }) => {
  const [page, setPage] = useState<PageId>(start);
  const body: Record<PageId, () => ReactNode> = {
    about: () => <>
      {t.pics.map((p) => <Parts key={p.t} p={p} />)}
      <Card title="How it works" icon={Lightbulb}><ul className="grid gap-2.5">{t.how.map((x) => <li key={x} className="flex gap-3 leading-relaxed text-mute"><span className="mt-2.5 size-1.5 shrink-0 bg-a" />{x}</li>)}</ul></Card>
      <Drawings xs={t.inside} />
      <Card title="At each voltage"><dl className="grid gap-3 sm:grid-cols-2">{VOLTS.map((v: Volt) => <div key={v} className="rounded-sm border border-line p-3"><dt className="flex items-center justify-between gap-3 font-display text-xl font-bold">{v}<span className="font-sans text-sm"><Mark f={t.fit[v][0]} label /></span></dt><dd className="mt-1 leading-snug text-mute">{t.fit[v][1]}</dd></div>)}</dl></Card>
      <Card title="How to choose"><Rows xs={t.choose} /></Card>
      {t.tables?.map((s) => <Tab key={s.t} s={s} />)}
      <Card title="Real-life use" icon={Lightbulb}><h3 className="text-lg font-bold">{t.use.t}</h3><p className="mt-1 leading-relaxed text-mute">{t.use.x}</p></Card>
    </>,
    circuits: () => <><Drawings xs={t.circuits} /><p className="text-sm text-dim">These drawings show the idea. Wire from the approved drawing of your panel.</p></>,
    install: () => <><Card title="Tools"><p className="leading-relaxed text-mute">{t.tools}</p></Card><Steps xs={t.install} /></>,
    test: () => { const D = DIAGRAMS[t.testDg]; return <><Card title="Tests" icon={ClipboardCheck}><ol className="grid gap-4">{t.tests.map(([a, how, good], i) => <li key={a} className="flex gap-3 border-b border-line pb-4 last:border-0 last:pb-0"><span className="num">{i + 1}</span><div className="leading-relaxed"><strong className="block font-semibold">{a}</strong><p className="text-mute">{how}</p><p className="mt-1 flex gap-2"><Check size={18} className="mt-1 shrink-0 text-ok" aria-label="Good result" /><span>{good}</span></p></div></li>)}</ol></Card><Card title="How to connect" icon={BookOpen}><div className="mx-auto max-w-md"><D d={{}} /></div>{t.id === 'vcb' && <p className="mt-3 leading-relaxed text-mute">A vacuum bottle under test voltage can give off X-rays. Never go above the voltage in the manual, and keep everybody at least 3 m away.</p>}</Card></>; },
    care: () => <><Card title="Maintenance plan" icon={Cog}><Rows xs={t.care} /></Card><Card title="Faults" icon={AlertTriangle}><ul className="grid gap-4">{t.faults.map(([a, c, f]) => <li key={a} className="border-b border-line pb-4 last:border-0 last:pb-0"><h3 className="text-lg font-bold">{a}</h3><p className="text-mute"><span className="font-semibold text-ink">Cause: </span>{c}.</p><p className="text-mute"><span className="font-semibold text-ink">What to do: </span>{f}</p></li>)}</ul></Card></>,
  };
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <div className="flex gap-3 rounded-sm border border-bad bg-panel p-4 leading-relaxed" role="note"><TriangleAlert size={22} className="mt-0.5 shrink-0 text-bad" aria-hidden /><p>{t.hv ? <><strong>High voltage kills, even without touching.</strong> Only trained and authorised people may work here, with a written permit. This guide explains the work. It does not replace training, the maker’s manual or the site rules.</> : <><strong>Switch off, lock, and prove dead before you touch a terminal.</strong> In most places this is work for a qualified electrician. The maker’s manual and your local rules come first.</>}</p></div>
      <Card hud className="!border-aline"><p className="leading-relaxed text-mute">{t.intro}</p><dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-4">{t.facts.map(([a, b]) => <div key={a}><dt className="text-sm text-dim">{a}</dt><dd className="font-semibold leading-snug">{b}</dd></div>)}</dl></Card>
      <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:gap-2 sm:px-0" role="tablist" aria-label="Guide pages">{PAGES.map(([id, l, I]) => <button key={id} type="button" role="tab" aria-selected={page === id} className="chip !flex !min-h-11 flex-1 items-center justify-center gap-2 max-sm:!px-2 max-sm:!text-[0.88rem] max-sm:!tracking-[0.03em] sm:flex-none" data-on={page === id} onClick={(e) => { setPage(id); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest' }); }}><I size={17} className="max-sm:hidden" aria-hidden />{l}</button>)}</div>
      <div key={page} role="tabpanel" className="fade-in grid grid-cols-[minmax(0,1fr)] gap-4">{body[page]()}</div>
      <section><Heading>Work it out</Heading><Grid xs={tools(t.see)} /></section>
      <p className="text-sm text-dim">Based on: {t.ref}. Values marked as examples come from one maker. Always use the manual of your own breaker.</p>
    </div>
  );
};

/* ---------- a short overview ---------- */

export const BriefView = ({ t }: { t: Brief }) => (
  <div className="grid gap-4">
    <Card hud className="!border-aline"><div className="grid items-center gap-5 sm:grid-cols-[14rem_1fr]"><svg viewBox="0 0 120 84" className="mx-auto w-full max-w-56 text-a" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden dangerouslySetInnerHTML={{ __html: t.svg }} /><Rows xs={t.rows} /></div></Card>
    {t.see && <section><Heading>Work it out</Heading><Grid xs={tools(t.see)} /></section>}
    <p className="text-sm text-dim">This is a short overview. Only trained people should open or work on this equipment.</p>
  </div>
);
