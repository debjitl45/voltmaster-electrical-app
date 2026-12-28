import { BookOpen, Lightbulb, Search, Table2 } from 'lucide-react';
import { useState } from 'react';
import { Card } from '../components/ui';
import { DIAGRAMS } from '../diagrams';
import type { Section, Table } from '../tools/tables';

const HEX: Record<string, string> = { Grey: '#8f98a3', Violet: '#8b5cf6', Tan: '#d2a679', Brown: '#8a5a2b', Red: '#d8392f', Blue: '#2f7fd6', Yellow: '#f0c419', White: '#f4f5f7', Green: '#2f9e44', Orange: '#ee7d22', Black: '#1b1e24' };
export const Swatch = ({ name }: { name: string }) => { const [a, b] = name.split('/').map((x) => HEX[x.trim()[0]?.toUpperCase() + x.trim().slice(1)]); return a ? <span aria-hidden className="mr-2 inline-block h-3.5 w-6 shrink-0 rounded-full border border-line2 align-[-1px]" style={{ background: b ? `linear-gradient(${a} 50%, ${b} 50%)` : a }} /> : null; };
const pow = (x: string | number) => { const m = /^10\^(-?\d+)$/.exec(String(x)); return m ? <>10<sup>{m[1]}</sup></> : x; };

const Sec = ({ s, q }: { s: Section; q: string }) => {
  const w = q.toLowerCase().trim();
  const rows = w ? s.rows.filter((r) => r.some((c) => String(c).toLowerCase().includes(w))) : s.rows;
  if (!rows.length) return null;
  return (
    <Card title={s.t} icon={s.t ? Table2 : undefined}>
      <div className="-mx-4 overflow-x-auto sm:-mx-5"><table className="grid-table"><thead><tr>{s.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, k) => <td key={k}>{k === s.sw && <Swatch name={String(c)} />}{pow(c)}</td>)}</tr>)}</tbody></table></div>
      {s.note && <p className="mt-3 text-sm text-dim">{s.note}</p>}
    </Card>
  );
};
export const TableView = ({ t }: { t: Table }) => {
  const [q, setQ] = useState('');
  const total = t.sections.reduce((n, s) => n + s.rows.length, 0) + (t.symbols?.length ?? 0);
  const syms = t.symbols?.filter(([n]) => n.toLowerCase().includes(q.toLowerCase().trim()));
  const found = !q.trim() || !!syms?.length || t.sections.some((s) => s.rows.some((r) => r.some((c) => String(c).toLowerCase().includes(q.toLowerCase().trim()))));
  return (
    <div className="grid gap-4">
      <Card hud className="!border-aline"><p className="leading-relaxed text-mute">{t.intro}</p>{t.ref && <p className="mt-2 text-sm text-dim">Based on: {t.ref}</p>}</Card>
      {t.dgs && <div className="grid gap-4 md:grid-cols-2">{t.dgs.map((id) => { const D = DIAGRAMS[id]; return <Card key={id} title={t.dgs!.length === 1 ? 'Diagram' : undefined} icon={t.dgs!.length === 1 ? BookOpen : undefined} className={t.dgs!.length === 1 ? 'md:col-span-2' : ''}><div className="mx-auto max-w-xl"><D d={{}} /></div></Card>; })}</div>}
      {total > 14 && <label className="relative block"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-dim" aria-hidden /><input className="field !pl-10" placeholder="Find in this table" aria-label="Find in this table" value={q} onChange={(e) => setQ(e.target.value)} /></label>}
      {syms && syms.length > 0 && <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4">{syms.map(([n, svg]) => <figure key={n} className="card flex flex-col items-center gap-2 p-3 text-center"><svg viewBox="0 0 60 40" className="w-full max-w-32 text-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden dangerouslySetInnerHTML={{ __html: svg }} /><figcaption className="text-sm font-medium leading-snug text-mute">{n}</figcaption></figure>)}</div>}
      {t.sections.map((s, i) => <Sec key={i} s={s} q={q} />)}
      {!found && <p className="py-6 text-center text-mute">Nothing in this table matches “{q}”.</p>}
      {t.use && <Card title="Real-life use" icon={Lightbulb}><h3 className="text-lg font-bold">{t.use.t}</h3><p className="mt-1 leading-relaxed text-mute">{t.use.x}</p></Card>}
    </div>
  );
};
