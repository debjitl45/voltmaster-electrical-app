import { ArrowDown, ArrowUp, Building2, ChevronRight, FileText, FolderPlus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Card, Empty, Tappable, Text, toast } from '../components/ui';
import { go } from '../lib/router';
import { getState, setState, useStore, type Company, type Project } from '../lib/store';
import { newProject, savePdf } from '../report/actions';
import { toolById } from '../tools';
import { compute } from '../tools/types';
import { toPlain } from '../lib/fx';
import { outText } from './CalcView';

const day = (t: number) => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export const CompanyForm = () => {
  const c = useStore((s) => s.company);
  const set = (p: Partial<Company>) => setState((s) => ({ company: { ...s.company, ...p } }));
  const logo = (f?: File) => {
    if (!f) return;
    const img = new Image(); const url = URL.createObjectURL(f);
    img.onload = () => { const k = Math.min(1, 480 / Math.max(img.width, img.height)); const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(img.width * k)); cv.height = Math.max(1, Math.round(img.height * k)); const g = cv.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height); set({ logo: cv.toDataURL('image/jpeg', 0.9) }); URL.revokeObjectURL(url); };
    img.onerror = () => { URL.revokeObjectURL(url); toast('That file is not an image'); };
    img.src = url;
  };
  return (
    <div className="grid gap-3">
      <Text l="Company or your name" v={c.name} on={(name) => set({ name })} /><Text l="Person in charge" v={c.person} on={(person) => set({ person })} /><Text l="Phone, email or address" v={c.contact} on={(contact) => set({ contact })} /><Text l="Licence number" v={c.licence} on={(licence) => set({ licence })} />
      <div className="flex flex-wrap items-center gap-3">{c.logo && <img src={c.logo} alt="Your logo" className="h-14 rounded-sm border border-line" />}<label className="btn cursor-pointer">{c.logo ? 'Change logo' : 'Add logo'}<input type="file" accept="image/*" className="sr-only" onChange={(e) => { logo(e.target.files?.[0]); e.target.value = ''; }} /></label>{c.logo && <button type="button" className="text-sm font-semibold text-mute hover:text-ink" onClick={() => set({ logo: undefined })}>Remove</button>}</div>
    </div>
  );
};

export const Reports = () => {
  const ps = useStore((s) => s.projects);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-4xl font-bold uppercase tracking-wide">Reports</h1><p className="mt-1 text-mute">Collect the calculations of a job and save them as one PDF.</p></div><Tappable className="btn btn-main" onClick={() => go(`reports/${newProject().id}`)}><FolderPlus size={18} aria-hidden />New project</Tappable></div>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-2">
        <div className="grid gap-2.5">
          {ps.length ? ps.map((p) => (
            <Tappable key={p.id} onClick={() => go(`reports/${p.id}`)} className="card card-tap flex items-center gap-3 p-4 text-left"><FileText size={22} className="shrink-0 text-a" aria-hidden /><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{p.title}</span><span className="block truncate text-sm text-mute">{[p.customer, `${p.items.length} ${p.items.length === 1 ? 'calculation' : 'calculations'}`, day(p.at)].filter(Boolean).join(' · ')}</span></span><ChevronRight size={18} className="text-dim" aria-hidden /></Tappable>
          )) : <Empty icon={FileText} title="No projects yet">Open a calculator and press “Add to report”. The first project is made for you.</Empty>}
        </div>
        <Card title="Your details" icon={Building2}><p className="mb-3 text-mute">Printed at the top of every PDF. They stay on this device.</p><CompanyForm /></Card>
      </div>
    </div>
  );
};

export const ProjectView = ({ id }: { id: string }) => {
  const p = useStore((s) => s.projects.find((x) => x.id === id));
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  if (!p) return <Empty icon={FileText} title="Project not found">It may have been deleted.</Empty>;
  const set = (patch: Partial<Project>) => setState((s) => ({ projects: s.projects.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const move = (i: number, d: number) => { const a = [...p.items]; [a[i], a[i + d]] = [a[i + d], a[i]]; set({ items: a }); };
  const pdf = async () => { setBusy(true); try { await savePdf(p.items, { title: p.title, customer: p.customer, site: p.site, notes: p.notes }); } catch { toast('The PDF could not be made'); } finally { setBusy(false); } };
  return (
    <div className="grid items-start gap-4 lg:grid-cols-[2fr_3fr]">
      <Card title="Project" icon={FileText}>
        <div className="grid gap-3"><Text l="Title" v={p.title} on={(title) => set({ title })} /><Text l="Customer" v={p.customer} on={(customer) => set({ customer })} /><Text l="Site address" v={p.site} on={(site) => set({ site })} /><Text l="Notes" v={p.notes} on={(notes) => set({ notes })} area /></div>
        <Tappable className="btn btn-main mt-4 w-full" disabled={!p.items.length || busy} onClick={pdf}>{busy ? 'Making…' : 'Save PDF'}</Tappable>
        <Tappable className="btn mt-2.5 w-full !text-bad" onClick={() => { if (!sure) { setSure(true); return; } setState({ projects: getState().projects.filter((x) => x.id !== id) }); go('reports'); toast('Project deleted'); }}><Trash2 size={17} aria-hidden />{sure ? 'Tap again to delete for good' : 'Delete project'}</Tappable>
      </Card>
      <div className="grid gap-2.5">
        {p.items.length ? p.items.map((it, i) => {
          const x = toolById(it.tool); if (x?.kind !== 'calc') return null;
          const { r } = compute(x.t, it.vals, it.ctx); const main = r.out.filter((o) => o.big);
          return (
            <Card key={it.key}>
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1"><input className="w-full border-b border-transparent bg-transparent font-semibold outline-none placeholder:text-ink focus:border-a" aria-label="Name of this calculation in the report" placeholder={x.t.name} value={it.label ?? ''} onChange={(e) => set({ items: p.items.map((k) => (k.key === it.key ? { ...k, label: e.target.value } : k)) })} />
                  <p className="text-sm text-dim">{it.label ? `${x.t.name} · ` : ''}{it.ctx.std}, {it.ctx.v1}/{it.ctx.v3} V · tap the name to change it</p><p className="mt-2 flex flex-wrap gap-x-5 gap-y-1">{main.map((o) => { const z = outText(o.v, o.u, o.sig); return <span key={o.l}><span className="text-sm text-mute">{o.l} </span><strong className="text-a">{toPlain(z.v)} {z.u}</strong></span>; })}</p></div>
                <div className="flex shrink-0 gap-1.5"><button type="button" className="icon-btn disabled:opacity-30" disabled={!i} aria-label="Move up" onClick={() => move(i, -1)}><ArrowUp size={16} /></button><button type="button" className="icon-btn disabled:opacity-30" disabled={i === p.items.length - 1} aria-label="Move down" onClick={() => move(i, 1)}><ArrowDown size={16} /></button><button type="button" className="icon-btn" aria-label="Remove from project" onClick={() => set({ items: p.items.filter((k) => k.key !== it.key) })}><Trash2 size={16} /></button></div>
              </div>
            </Card>
          );
        }) : <Empty icon={FileText} title="Nothing here yet">Open a calculator and press “Add to report”. It goes to the project at the top of the list.</Empty>}
      </div>
    </div>
  );
};
