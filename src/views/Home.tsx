import { ArrowRight, Search, SearchX, X } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { StdButton } from '../components/StdPicker';
import { Empty, Grid, Heading, ICONS, Tappable } from '../components/ui';
import { go } from '../lib/router';
import { useStore } from '../lib/store';
import { BREAKERS } from '../tools/industrial';
import { CATS, TOOLS, search, toolById, type Tool } from '../tools';
import type { Cat } from '../tools/types';

const TOP = ['cable-size', 'voltage-drop', 'current', 'breaker-size', 'max-length', 'conduit', 'sc-line', 'motor-current', 'awg'];
const pick = (ids: string[]) => ids.map(toolById).filter((x): x is Tool => !!x);
let kept = '';

export const Home = () => {
  const [q, setQ] = useState(kept);
  const box = useRef<HTMLInputElement>(null);
  const fav = useStore((s) => s.fav);
  const recent = useStore((s) => s.recent);
  const found = useMemo(() => search(q), [q]);
  const type = (x: string) => { kept = x; setQ(x); };
  return (
    <div>
      <section className="hud card relative !border-aline p-5 sm:p-7">
        <h1 className="text-4xl font-bold uppercase tracking-wide sm:text-5xl">What do you need to work out?</h1>
        <p className="mt-2 text-mute">{TOOLS.length} tools: calculations, converters, tables, pinouts and equipment guides. All of them work without internet.</p>
        <div className="relative mt-5">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-dim" aria-hidden />
          <input ref={box} type="search" enterKeyHint="search" className="field !min-h-14 !pl-12 !pr-12 text-lg [&::-webkit-search-cancel-button]:hidden" placeholder="Cable size, RJ45…" aria-label="Search all tools" value={q} onChange={(e) => type(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && found[0]) go(`t/${found[0].t.id}`); }} />
          {q && <button type="button" aria-label="Clear search" className="absolute right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center text-mute hover:text-ink" onClick={() => { type(''); box.current?.focus(); }}><X size={19} /></button>}
        </div>
        <div className="mt-3"><StdButton /></div>
      </section>
      {q.trim() ? (
        <div className="mt-5">{found.length ? <><p className="mb-3 text-mute">{found.length} {found.length === 1 ? 'tool' : 'tools'} found</p><Grid xs={found.slice(0, 40)} /></> : <Empty icon={SearchX} title="Nothing found">Try a shorter word, such as “drop”, “motor” or “usb”.</Empty>}</div>
      ) : (
        <>
          {fav.length > 0 && <><Heading>Favourites</Heading><Grid xs={pick(fav)} compact /></>}
          <Tappable data-accent="lime" onClick={() => go('industrial')} className="card card-tap relative mt-4 flex w-full items-center gap-4 overflow-hidden text-left">
            <span className="plate flex h-28 w-32 shrink-0 items-center justify-center self-stretch sm:w-64"><img src={BREAKERS[4].pics[0].src} alt="" className="h-28 w-full object-contain p-1.5" /></span>
            <span className="min-w-0 flex-1 py-3 pr-4"><span className="block font-display text-xl font-bold uppercase leading-tight tracking-wide sm:text-2xl">Industrial</span><span className="mt-1 block text-sm leading-snug text-mute">Breakers, transformers, motors, drives, relays and more: circuits, installation, tests, maintenance, safety.</span></span>
            <ArrowRight size={18} className="mr-4 hidden shrink-0 text-a sm:block" aria-hidden />
          </Tappable>
          <Heading>Most used</Heading><Grid xs={pick(TOP)} compact />
          {recent.length > 0 && <><Heading>Recent</Heading><Grid xs={pick(recent).slice(0, 6)} compact /></>}
          <Heading>Everything</Heading>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {(Object.keys(CATS) as Cat[]).map((id) => { const c = CATS[id]; const Icon = ICONS[id]; return (
              <Tappable key={id} data-accent={c.accent} onClick={() => go(c.page === 'calc' ? `calc/${id}` : c.page)} className="card card-tap flex flex-col items-start p-4 text-left">
                <Icon size={24} className="text-a" aria-hidden /><span className="mt-3 font-display text-xl font-bold uppercase leading-tight tracking-wide">{c.name}</span><span className="mt-1 text-sm leading-snug text-mute">{c.blurb}</span>
                <span className="mt-auto flex items-center gap-1.5 pt-3 text-sm font-semibold text-a">{TOOLS.filter((x) => x.t.cat === id).length} tools<ArrowRight size={15} aria-hidden /></span>
              </Tappable>
            ); })}
          </div>
        </>
      )}
    </div>
  );
};
