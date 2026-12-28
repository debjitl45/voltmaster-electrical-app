import { toast } from '../components/ui';
import { getState, setState, uid } from '../lib/store';
import { toolById } from '../tools';
import type { Calc, Ctx, Vals } from '../tools/types';
import type { Entry, Head } from './pdf';

export const newProject = (title = 'New project') => {
  const p = { id: uid(), title, customer: '', site: '', notes: '', at: Date.now(), items: [] };
  setState((s) => ({ projects: [p, ...s.projects] }));
  return p;
};
/** Adds to the most recent project, or starts one. */
export const addToReport = (t: Calc, vals: Vals, ctx: Ctx) => {
  const p = getState().projects[0] ?? newProject('My project');
  setState((s) => ({ projects: s.projects.map((x) => (x.id === p.id ? { ...x, items: [...x.items, { key: uid(), tool: t.id, vals: { ...vals }, ctx, at: Date.now() }] } : x)) }));
  toast(`Added to “${p.title}”`);
};

export const savePdf = async (items: { tool: string; vals: Vals; ctx: Ctx; label?: string }[], head: Head) => {
  const [{ buildPdf }, { picture }] = await Promise.all([import('./pdf'), import('./picture')]);
  const entries = items.flatMap((i): Entry[] => { const x = toolById(i.tool); return x?.kind === 'calc' ? [{ calc: x.t, vals: i.vals, ctx: i.ctx, label: i.label }] : []; });
  const doc = await buildPdf({ company: getState().company, ...head }, entries, picture);
  const name = `${head.title.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 60) || 'report'}.pdf`;
  const { Capacitor } = await import('@capacitor/core');
  if (Capacitor.isNativePlatform()) {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
    const { uri } = await Filesystem.writeFile({ path: name, data: doc.output('datauristring').split(',')[1], directory: Directory.Cache });
    // Closing the share sheet rejects. That is a choice, not a failure.
    await Share.share({ title: head.title, files: [uri] }).catch(() => {});
  } else {
    doc.save(name);
    toast('PDF saved');
  }
};
