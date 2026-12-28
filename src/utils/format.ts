/** Plain number, at most `sig` significant digits, never in exponent form for everyday sizes. */
export const fmt = (n: number, sig = 4): string => {
  if (!Number.isFinite(n)) return '–';
  if (n === 0) return '0';
  const a = Math.abs(n);
  if (a >= 1e12 || a < 1e-6) {
    const [m, e] = n.toExponential(sig - 1).split('e');
    return `${Number(m)}×10^{${Number(e)}}`;
  }
  const dec = Math.max(0, Math.min(12, sig - 1 - Math.floor(Math.log10(a))));
  return Number(n.toFixed(dec)).toLocaleString('en-US', { maximumFractionDigits: dec });
};

const PREFIX: [number, string][] = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
/** Units that take an SI prefix. Everything else (mm², °C, %, rpm) is shown as it is. */
const SCALABLE = new Set(['A', 'V', 'W', 'VA', 'var', 'Ω', 'F', 'H', 'Hz', 'J', 'S', 'C', 'Wh', 's', 'T', 'Wb', 'S/m']);

export const si = (v: number, unit = '', sig = 4): { v: string; u: string } => {
  if (!Number.isFinite(v)) return { v: '–', u: unit };
  if (v === 0 || !SCALABLE.has(unit)) return { v: fmt(v, sig), u: unit };
  const a = Math.abs(v);
  const table = unit === 's' ? PREFIX.filter(([f]) => f <= 1) : unit === 'F' ? PREFIX.filter(([f]) => f !== 1e-3) : PREFIX;
  const hit = table.find(([f]) => a >= f * 0.99995) ?? table[table.length - 1];
  return { v: fmt(v / hit[0], sig), u: hit[1] + unit };
};

/** Value and unit in one string, for steps and reports: "18.7 A". */
export const q = (v: number, unit = '', sig = 4) => {
  const r = si(v, unit, sig);
  return r.u ? `${r.v} ${r.u}` : r.v;
};
