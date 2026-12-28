import { useSyncExternalStore } from 'react';
import type { Ctx, Std, Vals } from '../tools/types';

export interface ReportItem { key: string; tool: string; vals: Vals; ctx: Ctx; at: number; label?: string }
export interface Project { id: string; title: string; customer: string; site: string; notes: string; at: number; items: ReportItem[] }
export interface Company { name: string; person: string; contact: string; licence: string; logo?: string }
export interface State {
  theme: 'dark' | 'light';
  size: 'normal' | 'large' | 'xlarge';
  std: Std;
  /** Index into SUPPLIES, or -1 for the custom values below. */
  supply: { v1: number; v3: number; f: number };
  fav: string[];
  recent: string[];
  inputs: Record<string, Vals>;
  company: Company;
  projects: Project[];
}

const KEY = 'VoltMaster_v1';
const INITIAL: State = {
  theme: 'dark', size: 'normal', std: 'IEC', supply: { v1: 230, v3: 400, f: 50 },
  fav: [], recent: [], inputs: {}, company: { name: '', person: '', contact: '', licence: '' }, projects: [],
};
export const SUPPLIES: { name: string; where: string; v1: number; v3: number; f: number; std: Std[] }[] = [
  { name: '230 / 400 V', where: 'Europe, India (new), most of the world', v1: 230, v3: 400, f: 50, std: ['IEC', 'CEI'] },
  { name: '240 / 415 V', where: 'India (typical), Kuwait, Kenya', v1: 240, v3: 415, f: 50, std: ['IEC'] },
  { name: '230 / 400 V, 60 Hz', where: 'Saudi Arabia', v1: 230, v3: 400, f: 60, std: ['IEC'] },
  { name: '220 / 380 V', where: 'China, Bangladesh, Egypt', v1: 220, v3: 380, f: 50, std: ['IEC'] },
  { name: '120 / 208 V', where: 'USA and Canada, buildings', v1: 120, v3: 208, f: 60, std: ['NEC', 'CEC'] },
  { name: '277 / 480 V', where: 'USA, industry', v1: 277, v3: 480, f: 60, std: ['NEC'] },
  { name: '347 / 600 V', where: 'Canada, industry', v1: 347, v3: 600, f: 60, std: ['CEC'] },
  { name: '127 / 220 V', where: 'Mexico, Brazil', v1: 127, v3: 220, f: 60, std: ['NEC'] },
];

const obj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const strs = (x: unknown) => (Array.isArray(x) ? x.filter((s): s is string => typeof s === 'string') : []);
const pos = (x: unknown, d: number) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : d);

/** Reads saved data piece by piece, so one damaged part never loses the rest. */
export const revive = (raw: string | null): State => {
  let p: unknown;
  try { p = JSON.parse(raw ?? ''); } catch { return INITIAL; }
  if (!obj(p)) return INITIAL;
  const sup = obj(p.supply) ? p.supply : {};
  const com = obj(p.company) ? p.company : {};
  const text = (o: Record<string, unknown>, k: string) => (typeof o[k] === 'string' ? (o[k] as string) : '');
  return {
    theme: p.theme === 'light' ? 'light' : 'dark',
    size: p.size === 'large' || p.size === 'xlarge' ? p.size : 'normal',
    std: (['IEC', 'CEI', 'NEC', 'CEC'] as Std[]).find((s) => s === p.std) ?? 'IEC',
    supply: { v1: pos(sup.v1, 230), v3: pos(sup.v3, 400), f: pos(sup.f, 50) },
    fav: strs(p.fav), recent: strs(p.recent),
    inputs: obj(p.inputs) ? (Object.fromEntries(Object.entries(p.inputs).filter(([, v]) => obj(v))) as Record<string, Vals>) : {},
    company: { name: text(com, 'name'), person: text(com, 'person'), contact: text(com, 'contact'), licence: text(com, 'licence'), ...(typeof com.logo === 'string' && com.logo.startsWith('data:image/') ? { logo: com.logo } : {}) },
    projects: Array.isArray(p.projects)
      ? p.projects.filter(obj).filter((x) => typeof x.id === 'string').map((x) => ({
          id: x.id as string, title: text(x, 'title') || 'Project', customer: text(x, 'customer'), site: text(x, 'site'), notes: text(x, 'notes'), at: pos(x.at, 0),
          items: (Array.isArray(x.items) ? x.items : []).filter((i) => obj(i) && typeof i.key === 'string' && typeof i.tool === 'string' && obj(i.vals) && obj(i.ctx)) as unknown as ReportItem[],
        }))
      : [],
  };
};

let state: State = revive(typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY));
const subs = new Set<() => void>();
export const getState = () => state;
export const setState = (patch: Partial<State> | ((s: State) => Partial<State>)) => {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked: keep working in memory */ }
  subs.forEach((f) => f());
};
export const useStore = <T,>(pick: (s: State) => T): T => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => pick(state));

export const ctxOf = (s: Pick<State, 'std' | 'supply'>): Ctx => ({ std: s.std, ...s.supply });
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
export const toggleTheme = () => setState((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' }));
export const toggleFav = (id: string) => setState((s) => ({ fav: s.fav.includes(id) ? s.fav.filter((x) => x !== id) : [id, ...s.fav] }));
export const touch = (id: string) => { if (state.recent[0] !== id) setState((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 8) })); };
