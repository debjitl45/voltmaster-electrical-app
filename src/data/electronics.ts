export const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
export const E24 = [1, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1];
/** Rounding 10^(i/96) gives the IEC 60063 E96 values. */
export const E96 = Array.from({ length: 96 }, (_, i) => Number((10 ** (i / 96)).toFixed(2)));

export const nearest = (x: number, series: number[]) => {
  const e = Math.floor(Math.log10(x));
  const all = [e - 1, e, e + 1].flatMap((d) => series.map((m) => m * 10 ** d));
  return all.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
};
export const nextAbove = (x: number, series: number[]) => {
  const e = Math.floor(Math.log10(x));
  return [e, e + 1].flatMap((d) => series.map((m) => m * 10 ** d)).find((y) => y >= x * 0.9999)!;
};

export interface Colour { id: string; name: string; hex: string; digit?: number; mult?: number; tol?: number; ppm?: number }
export const COLOURS: Colour[] = [
  { id: 'black', name: 'Black', hex: '#1b1b1f', digit: 0, mult: 1, ppm: 250 },
  { id: 'brown', name: 'Brown', hex: '#7a4522', digit: 1, mult: 10, tol: 1, ppm: 100 },
  { id: 'red', name: 'Red', hex: '#d62828', digit: 2, mult: 100, tol: 2, ppm: 50 },
  { id: 'orange', name: 'Orange', hex: '#f3722c', digit: 3, mult: 1e3, tol: 0.05, ppm: 15 },
  { id: 'yellow', name: 'Yellow', hex: '#f9c80e', digit: 4, mult: 1e4, tol: 0.02, ppm: 25 },
  { id: 'green', name: 'Green', hex: '#2a9d4a', digit: 5, mult: 1e5, tol: 0.5, ppm: 20 },
  { id: 'blue', name: 'Blue', hex: '#1d6fd1', digit: 6, mult: 1e6, tol: 0.25, ppm: 10 },
  { id: 'violet', name: 'Violet', hex: '#7b3fb5', digit: 7, mult: 1e7, tol: 0.1, ppm: 5 },
  { id: 'grey', name: 'Grey', hex: '#8a8f98', digit: 8, mult: 1e8, tol: 0.01, ppm: 1 },
  { id: 'white', name: 'White', hex: '#f4f4f4', digit: 9, mult: 1e9 },
  { id: 'gold', name: 'Gold', hex: '#c9a227', mult: 0.1, tol: 5 },
  { id: 'silver', name: 'Silver', hex: '#b8bec7', mult: 0.01, tol: 10 },
];
export const colour = (id: string) => COLOURS.find((c) => c.id === id)!;
/** Letter tolerance codes, IEC 60062. */
export const TOL: Record<string, string> = { B: '±0.1', C: '±0.25', D: '±0.5', F: '±1%', G: '±2%', J: '±5%', K: '±10%', M: '±20%', Z: '+80/−20%' };
