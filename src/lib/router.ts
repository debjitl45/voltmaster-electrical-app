import { useSyncExternalStore } from 'react';

const read = () => window.location.hash.replace(/^#\/?/, '');
export const useRoute = () => useSyncExternalStore((f) => { window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, read, () => '');
export const go = (path: string) => { window.location.hash = `/${path}`; };
let depth = 0;
if (typeof window !== 'undefined') window.addEventListener('hashchange', () => { depth++; });
/** Back in the app, or to `fallback` when the page was opened directly. */
export const back = (fallback: string) => { if (depth > 0) { depth -= 2; window.history.back(); } else go(fallback); };
