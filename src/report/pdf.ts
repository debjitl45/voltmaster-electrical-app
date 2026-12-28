import { jsPDF } from 'jspdf';
import { toPlain } from '../lib/fx';
import type { Company } from '../lib/store';
import { compute, isNA, type Calc, type Ctx, type Vals } from '../tools/types';
import { fmt, si } from '../utils/format';
import { BOLD, REGULAR } from './fonts';

export interface Head { title: string; customer?: string; site?: string; notes?: string; company?: Company; date?: number }
export interface Entry { calc: Calc; vals: Vals; ctx: Ctx; label?: string }
type Pic = (id: string, d: Vals) => Promise<{ url: string; ratio: number } | null>;

const INK = '#0b1220';
const MUTE = '#4a5666';
const LINE = '#d5dae1';
const TONE = { ok: '#047857', warn: '#92400e', bad: '#be123c', info: '#3c4858' };
const clean = (x: string) => x.replace(/∝/g, '~').replace(/μ/g, 'µ');

/** Builds the report. `pic` turns a diagram into an image; tests leave it out. */
export const buildPdf = async (head: Head, entries: Entry[], pic?: Pic): Promise<jsPDF> => {
  const na = entries.some((e) => isNA(e.ctx));
  const doc = new jsPDF({ unit: 'mm', format: na ? 'letter' : 'a4', compress: true });
  doc.addFileToVFS('Inter.ttf', REGULAR);
  doc.addFont('Inter.ttf', 'Inter', 'normal');
  doc.addFileToVFS('InterB.ttf', BOLD);
  doc.addFont('InterB.ttf', 'Inter', 'bold');
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 16;
  const R = W - M;
  const bottom = H - 20;
  let y = M;
  const font = (size: number, b = false, c = INK) => { doc.setFont('Inter', b ? 'bold' : 'normal').setFontSize(size).setTextColor(c); };
  const lh = (size: number) => size * 0.3528 * 1.4;
  const room = (h: number) => { if (y + h > bottom) { doc.addPage(); y = M; } };
  const para = (text: string, x: number, w: number, size: number, b = false, c = INK) => {
    font(size, b, c);
    const lines = doc.splitTextToSize(clean(text), w) as string[];
    if (lines.length <= 6) room(lines.length * lh(size)); // keep short paragraphs in one piece
    for (const l of lines) { room(lh(size)); font(size, b, c); doc.text(l, x, y + size * 0.3528); y += lh(size); }
  };
  const rule = (c = LINE) => { doc.setDrawColor(c).setLineWidth(0.2).line(M, y, R, y); };

  /* header */
  const co = head.company;
  doc.setFillColor('#ffd60a').rect(0, 0, W, 3, 'F');
  y = 11;
  let lx = M;
  if (co?.logo) {
    try { const p = doc.getImageProperties(co.logo); const h = 14; const w = Math.min(40, (p.width / p.height) * h); doc.addImage(co.logo, M, y, w, (w * p.height) / p.width); lx = M + w + 4; } catch { /* unreadable logo: leave it out */ }
  }
  font(14, true); doc.text(clean(co?.name || 'Electrical calculation'), lx, y + 5);
  font(9, false, MUTE);
  [co?.person, co?.contact, co?.licence && `Licence ${co.licence}`].filter(Boolean).forEach((t, i) => doc.text(clean(String(t)).slice(0, 80), lx, y + 9.5 + i * 4));
  font(9, false, MUTE); doc.text(new Date(head.date ?? Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), R, y + 5, { align: 'right' });
  y += 24;
  para(head.title, M, R - M, 20, true);
  y += 1;
  for (const [l, t] of [['Customer', head.customer], ['Site', head.site]]) if (t) para(`${l}: ${t}`, M, R - M, 10, false, MUTE);
  if (head.notes) { y += 1; para(head.notes, M, R - M, 10); }
  y += 3; rule('#ffd60a'); y += 6;

  /* calculations */
  for (const [i, e] of entries.entries()) {
    const { shown, raw, opts, r } = compute(e.calc, e.vals, e.ctx);
    room(50);
    para(`${entries.length > 1 ? `${i + 1}. ` : ''}${e.label || e.calc.name}`, M, R - M, 14, true);
    para(`${e.label ? `${e.calc.name}  ·  ` : ''}${e.ctx.std}  ·  ${e.ctx.v1}/${e.ctx.v3} V  ·  ${e.ctx.f} Hz`, M, R - M, 9, false, MUTE);
    y += 2;
    const rows = (title: string, list: [string, string, string?][]) => {
      room(14); font(10, true); doc.text(title, M, y + 3.5); y += 5.5; rule('#9aa5b3');
      for (const [l, v, c] of list) {
        font(10, true); const vl = doc.splitTextToSize(clean(v), 88) as string[]; font(10); const ll = doc.splitTextToSize(clean(l), 84) as string[];
        const h = Math.max(vl.length, ll.length) * 4.6 + 1.6; room(h);
        font(10, false, MUTE); doc.text(ll, M, y + 4.4); font(10, true, c ?? INK); doc.text(vl, R, y + 4.4, { align: 'right' }); y += h; rule();
      }
      y += 4;
    };
    rows('Inputs', shown.map((f) => {
      if (f.t === 'sel') return [f.l, opts[f.k].find((o) => o[0] === raw[f.k])?.[1] ?? ''];
      if (f.t === 'txt') return [f.l, String(raw[f.k])];
      return [f.l, `${fmt(Number(raw[f.k]), 6)} ${raw[`${f.k}__u`] ?? f.u ?? ''}`.trim()];
    }));
    if (r.error) { para(r.error, M, R - M, 10, true, TONE.bad); y += 4; continue; }
    rows('Results', r.out.map((x) => { const z = typeof x.v === 'string' ? { v: x.v, u: x.u ?? '' } : si(x.v, x.u ?? '', x.sig ?? 4); return [x.l, `${toPlain(z.v)} ${z.u}`.trim(), x.tone && TONE[x.tone]]; }));
    if (e.calc.dg && pic) {
      const p = await pic(e.calc.dg, r.d ?? {});
      if (p) { const w = 105; const h = w * p.ratio; room(h + 4); doc.addImage(p.url, 'JPEG', (W - w) / 2, y, w, h); y += h + 4; }
    }
    if (r.steps?.length) { room(12); para('Working', M, R - M, 10, true); r.steps.forEach((x) => para(toPlain(x), M, R - M, 9.5)); y += 2; }
    (r.notes ?? []).forEach((n) => para(`${n.tone === 'ok' ? 'OK: ' : n.tone === 'info' ? 'Note: ' : 'Warning: '}${n.x}`, M, R - M, 9.5, false, TONE[n.tone]));
    const ref = typeof e.calc.ref === 'string' ? e.calc.ref : e.calc.ref?.[e.ctx.std];
    if (ref) { y += 1; para(`Based on: ${ref}`, M, R - M, 9, false, MUTE); }
    y += 5;
    if (i < entries.length - 1) { rule('#9aa5b3'); y += 6; }
  }

  /* signature */
  room(20); y += 14;
  doc.setDrawColor('#9aa5b3').setLineWidth(0.3).line(M, y, M + 70, y).line(R - 70, y, R, y);
  font(9, false, MUTE); doc.text('Date and signature', M, y + 4.5); doc.text('Customer', R - 70, y + 4.5);

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p); font(8, false, MUTE);
    doc.text('Made with VoltMaster. Check the result against the current standard and local rules before use.', M, H - 9);
    doc.text(`${p} / ${pages}`, R, H - 9, { align: 'right' });
  }
  return doc;
};
