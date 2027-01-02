import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowLeftRight, Calculator, Factory, FileText, House, Moon, Plug, Search, Settings, Sun, Table2, type LucideIcon } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { back, go } from '../lib/router';
import { toggleTheme, useStore } from '../lib/store';
import { ThemeSwitch } from '../views/SettingsView';
import { StdButton } from './StdPicker';
import { bindToast } from './ui';

const NAV: [string, string, LucideIcon][] = [['', 'Home', House], ['calc', 'Calculate', Calculator], ['convert', 'Convert', ArrowLeftRight], ['tables', 'Tables', Table2], ['pinouts', 'Pinouts', Plug], ['reports', 'Reports', FileText]];
/* The phone bar has room for six. There, Industrial opens from Home. */
const RAIL: typeof NAV = [...NAV.slice(0, 5), ['industrial', 'Industrial', Factory], NAV[5], ['settings', 'Settings', Settings]];
const Logo = ({ s = 26 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 64 64" aria-hidden><path d="M38 3 11 37h17l-4 24 29-36H35z" fill="#ffd60a" stroke="#0b0b0d" strokeWidth={2.5} strokeLinejoin="round" /></svg>;
const Word = () => <span className="font-display text-2xl font-bold tracking-wide">VOLT<span className="text-a">MASTER</span></span>;
const saved = new Map<string, number>();

export interface Head { title: string; crumb: string; from: string; right?: ReactNode; accent: string }

export const Layout = ({ route, tab, head, children }: { route: string; tab: string; head?: Head; children: ReactNode }) => {
  const main = useRef<HTMLElement>(null);
  const dark = useStore((s) => s.theme === 'dark');
  const low = tab === 'industrial' ? '' : tab;
  const [msg, setMsg] = useState('');
  useEffect(() => { let t = 0; bindToast((x) => { setMsg(x); window.clearTimeout(t); t = window.setTimeout(() => setMsg(''), 2200); }); return () => window.clearTimeout(t); }, []);
  // Lists come back where you left them. A tool always opens at the top.
  useLayoutEffect(() => { const el = main.current!; el.scrollTop = head ? 0 : (saved.get(route) ?? 0); const f = () => saved.set(route, el.scrollTop); el.addEventListener('scroll', f, { passive: true }); return () => el.removeEventListener('scroll', f); }, [route]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="relative flex h-full flex-col lg:flex-row">
      <div className="shell-bg" aria-hidden />
      <aside className="relative z-10 hidden w-[268px] shrink-0 flex-col border-r border-line bg-panel lg:flex">
        <button type="button" onClick={() => go('')} className="flex items-center gap-2.5 px-6 pb-6 pt-7 text-left"><Logo s={30} /><Word /></button>
        <nav aria-label="Main">{RAIL.map(([id, l, I]) => <button key={id} type="button" className="rail-item" data-on={tab === id} aria-current={tab === id ? 'page' : undefined} onClick={() => go(id)}>{tab === id && <motion.span layoutId="rail" className="rail-lit" />}<I size={19} className="relative shrink-0" aria-hidden /><span className="relative">{l}</span></button>)}</nav>
        <div className="mt-auto grid gap-3 p-5"><StdButton className="w-full justify-center !px-2" /><ThemeSwitch /></div>
      </aside>
      <div className="relative z-10 flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="pt-safe flex items-center gap-2 border-b border-line bg-panel px-4 pb-2.5 lg:hidden">
          {head ? <><button type="button" className="icon-btn" aria-label="Back" onClick={() => back(head.from)}><ArrowLeft size={19} /></button><span className="line-clamp-2 min-w-0 flex-1 font-display text-xl font-bold leading-[1.1] tracking-wide">{head.title}</span></> : <button type="button" onClick={() => go('')} className="flex flex-1 items-center gap-2"><Logo /><Word /></button>}
          {head?.right}
          <button type="button" className="icon-btn" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} onClick={toggleTheme}>{dark ? <Sun size={18} /> : <Moon size={18} />}</button>
          {!head && <button type="button" className="icon-btn" aria-label="Settings" onClick={() => go('settings')}><Settings size={18} /></button>}
        </header>
        <main id="main" ref={main} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain">
          <div key={route.split('/')[0] + (head ? route : '')} data-accent={head?.accent ?? 'volt'} className="fade-in mx-auto max-w-6xl px-4 pb-10 pt-4 sm:px-6 lg:px-9 lg:pt-8">
            {head && <div className="mb-5 hidden items-center gap-4 lg:flex"><button type="button" className="icon-btn" aria-label="Back" onClick={() => back(head.from)}><ArrowLeft size={19} /></button><div className="min-w-0 flex-1"><p className="text-sm text-a">{head.crumb}</p><h1 className="text-4xl font-bold uppercase tracking-wide">{head.title}</h1></div><button type="button" className="icon-btn" aria-label="Search all tools" onClick={() => go('')}><Search size={18} /></button>{head.right}</div>}
            {children}
          </div>
        </main>
        <nav aria-label="Main" className="pb-safe grid grid-cols-6 border-t border-line bg-panel lg:hidden">
          {NAV.map(([id, l, I]) => <button key={id} type="button" aria-current={low === id ? 'page' : undefined} onClick={() => go(id)} className={`relative flex min-h-[3.6rem] flex-col items-center justify-center gap-1 ${low === id ? 'text-a' : 'text-dim'}`}>{low === id && <motion.span layoutId="tab" className="absolute inset-x-2 top-0 h-0.5 bg-a" />}<I size={20} aria-hidden /><span className="tab-label">{l}</span></button>)}
        </nav>
        <AnimatePresence>{msg && <motion.div role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute inset-x-0 bottom-20 z-40 mx-auto w-fit max-w-[90%] border border-aline bg-elev px-4 py-2.5 text-center font-semibold shadow-lg lg:bottom-8">{msg}</motion.div>}</AnimatePresence>
      </div>
    </div>
  );
};
