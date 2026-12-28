import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { DIAGRAMS } from '../diagrams';
import type { Vals } from '../tools/types';

/** Light-theme values, so every report prints on white whatever the app shows. */
const LIGHT: Record<string, string> = {
  '--text': '#0b1220', '--muted': '#3c4858', '--dim': '#586475', '--line': '#d5dae1', '--line-2': '#9aa5b3', '--elev': '#ffffff', '--surface-2': '#f6f8fa', '--bg': '#ffffff',
  '--a': '#8a5d00', '--a-soft': '#fff4c2', '--ok': '#047857', '--warn': '#92400e', '--bad': '#be123c', '--live': '#b45309', '--live2': '#6d4c41', '--live3': '#475569', '--neutral': '#0369a1', '--earth': '#15803d',
};
export const lightSvg = (html: string) => html.replace(/var\((--[a-z0-9-]+)\)/g, (_, k) => LIGHT[k] ?? '#0b1220');

/** Draws a diagram to a PNG. Returns null if the browser cannot, and the report is made without it. */
export const picture = async (id: string, d: Vals): Promise<{ url: string; ratio: number } | null> => {
  const D = DIAGRAMS[id];
  if (!D) return null;
  const host = document.createElement('div');
  const root = createRoot(host);
  try {
    flushSync(() => root.render(createElement(D, { d })));
    const svg = host.querySelector('svg');
    if (!svg) return null;
    const [, , w, h] = svg.getAttribute('viewBox')!.split(' ').map(Number);
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));
    svg.setAttribute('font-family', 'Inter, Segoe UI, Roboto, Arial, sans-serif');
    const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(lightSvg(svg.outerHTML))}`;
    const img = new Image();
    await new Promise<void>((ok, no) => { img.onload = () => ok(); img.onerror = () => no(new Error('svg')); img.src = src; });
    const k = 3;
    const cv = document.createElement('canvas');
    cv.width = w * k;
    cv.height = h * k;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(img, 0, 0, cv.width, cv.height);
    return { url: cv.toDataURL('image/jpeg', 0.9), ratio: h / w };
  } catch {
    return null;
  } finally {
    root.unmount();
  }
};
