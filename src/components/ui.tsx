import { clsx } from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, Cable, ChevronRight, Cpu, Factory, Fan, Plug, ShieldCheck, Star, Table2, X, type LucideIcon } from 'lucide-react';
import { useEffect, type ComponentProps, type ReactNode } from 'react';
import { go } from '../lib/router';
import { toggleFav, useStore } from '../lib/store';
import { CATS, type Tool } from '../tools';
import type { Cat } from '../tools/types';

export const ICONS: Record<Cat, LucideIcon> = { main: Cable, protect: ShieldCheck, motor: Fan, electronics: Cpu, convert: ArrowLeftRight, table: Table2, pinout: Plug, industrial: Factory };

/** Button with a springy press response. */
export const Tappable = ({ children, ...rest }: ComponentProps<typeof motion.button> & { 'data-accent'?: string; 'data-on'?: boolean }) => (
  <motion.button type="button" whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 520, damping: 30 }} {...rest}>{children}</motion.button>
);
/** Capital headings would turn kV into KV, which is wrong. */
export const kv = (x: string) => x.split(/(kV)/).map((p, i) => (p === 'kV' ? <span key={i} className="normal-case">kV</span> : p));
export const Chip = ({ on, onClick, children }: { on?: boolean; onClick: () => void; children: ReactNode }) => (
  <Tappable className="chip" data-on={!!on} aria-pressed={!!on} onClick={onClick}>{children}</Tappable>
);
export const Card = ({ title, icon: Icon, right, children, className, hud }: { title?: string; icon?: LucideIcon; right?: ReactNode; children: ReactNode; className?: string; hud?: boolean }) => (
  <section className={clsx('card relative p-4 sm:p-5', hud && 'hud', className)}>
    {(title || right) && (
      <div className="mb-3 flex min-h-8 items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-bold uppercase tracking-wide">{Icon && <Icon size={18} className="shrink-0 text-a" aria-hidden />}<span>{title && kv(title)}</span></h2>
        {right}
      </div>
    )}
    {children}
  </section>
);
export const FavBtn = ({ id, className }: { id: string; className?: string }) => {
  const on = useStore((s) => s.fav.includes(id));
  return (
    <button type="button" aria-pressed={on} aria-label={on ? 'Remove from favourites' : 'Add to favourites'} onClick={(e) => { e.stopPropagation(); toggleFav(id); }} className={clsx('icon-btn', className, on && '!border-aline !text-a')}>
      <Star size={18} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
};
export const ToolCard = ({ x, compact }: { x: Tool; compact?: boolean }) => {
  const Icon = ICONS[x.t.cat];
  return (
    <div data-accent={CATS[x.t.cat].accent} className="card card-tap relative flex items-stretch">
      <button type="button" onClick={() => go(`t/${x.t.id}`)} className="flex min-w-0 flex-1 items-center gap-3 p-3 text-left sm:p-3.5">
        <span className="grid size-10 shrink-0 place-items-center rounded-sm border border-aline bg-asoft text-a"><Icon size={20} aria-hidden /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{x.t.name}</span>
          {!compact && <span className="mt-0.5 block text-sm leading-snug text-mute">{x.t.blurb}</span>}
        </span>
        <ChevronRight size={18} className="shrink-0 text-dim" aria-hidden />
      </button>
    </div>
  );
};
export const Grid = ({ xs, compact }: { xs: Tool[]; compact?: boolean }) => <div className={clsx('grid gap-2.5 sm:grid-cols-2', compact && 'xl:grid-cols-3')}>{xs.map((x) => <ToolCard key={x.t.id} x={x} compact={compact} />)}</div>;

export const Heading = ({ children, right }: { children: ReactNode; right?: ReactNode }) => (
  <div className="mb-3 mt-7 flex items-end justify-between gap-3"><h2 className="text-2xl font-bold uppercase tracking-wide">{children}</h2>{right}</div>
);
export const Empty = ({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) => (
  <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center"><Icon size={30} className="text-a" aria-hidden /><h3 className="text-xl font-bold uppercase tracking-wide">{title}</h3><p className="max-w-sm text-mute">{children}</p></div>
);
export const Sheet = ({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) => {
  useEffect(() => {
    if (!open) return;
    const f = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', f);
    return () => window.removeEventListener('keydown', f);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} initial={{ y: 40 }} animate={{ y: 0 }} exit={{ y: 40 }} transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="hud relative max-h-[88dvh] w-full max-w-lg overflow-y-auto border border-line2 bg-elev p-5 pb-8 sm:pb-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="text-2xl font-bold uppercase tracking-wide">{title}</h2><button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><X size={18} /></button></div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
export const Text = ({ l, v, on, area, ph }: { l: string; v: string; on: (x: string) => void; area?: boolean; ph?: string }) => (
  <label className="block"><span className="mb-1 block text-sm font-medium text-mute">{l}</span>{area ? <textarea className="field min-h-24" value={v} placeholder={ph} onChange={(e) => on(e.target.value)} /> : <input className="field" value={v} placeholder={ph} onChange={(e) => on(e.target.value)} />}</label>
);
let toastFn: (x: string) => void = () => {};
export const toast = (x: string) => toastFn(x);
export const bindToast = (f: (x: string) => void) => { toastFn = f; };
