import { Search, SearchX } from 'lucide-react';
import { useMemo, useState } from 'react';
import { StdButton } from '../components/StdPicker';
import { Chip, Empty, Grid, Heading } from '../components/ui';
import { go } from '../lib/router';
import { CATS, TOOLS, search, type Tool } from '../tools';
import type { Cat } from '../tools/types';

const TITLE: Record<string, [string, string]> = { calc: ['Calculators', 'Type your values and the answer updates at once.'], convert: ['Converters', 'Type a value once and see it in every unit.'], tables: ['Tables', 'Ratings, codes, colours and symbols to look up on site.'], pinouts: ['Pinouts', 'Tap a pin in the drawing to see what it does.'] };
const CALC: Cat[] = ['main', 'protect', 'motor', 'electronics'];

export const ListView = ({ page, sub }: { page: string; sub?: string }) => {
  const [q, setQ] = useState('');
  const pool = useMemo(() => TOOLS.filter((x) => CATS[x.t.cat].page === page), [page]);
  const groupOf = (x: Tool) => (page === 'calc' ? x.t.cat : page === 'convert' ? (x.kind === 'calc' ? 'Electrical' : 'Units') : (x.t as { group: string }).group);
  const groups = useMemo(() => (page === 'calc' ? CALC : [...new Set(pool.map(groupOf))]), [pool]); // eslint-disable-line react-hooks/exhaustive-deps
  const label = (g: string) => (page === 'calc' ? CATS[g as Cat].name : g);
  const on = sub && groups.includes(decodeURIComponent(sub)) ? decodeURIComponent(sub) : '';
  const found = q.trim() ? search(q, (x) => CATS[x.t.cat].page === page && (!on || groupOf(x) === on)) : null;
  const [title, text] = TITLE[page];
  return (
    <div>
      <h1 className="text-4xl font-bold uppercase tracking-wide">{title}</h1><p className="mt-1 text-mute">{text}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <label className="relative min-w-52 flex-1"><Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dim" aria-hidden /><input type="search" className="field !pl-11" placeholder={`Search ${title.toLowerCase()}`} aria-label={`Search ${title.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} /></label>
        {page === 'calc' && <StdButton />}
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"><Chip on={!on} onClick={() => go(page)}>All</Chip>{groups.map((g) => <Chip key={g} on={on === g} onClick={() => go(`${page}/${encodeURIComponent(g)}`)}>{label(g)}</Chip>)}</div>
      {found ? <div className="mt-5">{found.length ? <Grid xs={found} /> : <Empty icon={SearchX} title="Nothing found">No match here. The search on the Home page looks through every tool.</Empty>}</div>
        : groups.filter((g) => !on || g === on).map((g) => <section key={g}><Heading>{label(g)}</Heading><Grid xs={pool.filter((x) => groupOf(x) === g)} /></section>)}
    </div>
  );
};
