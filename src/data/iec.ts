/**
 * IEC 60364-5-52 (HD 60364-5-52, CEI 64-8) cable data.
 *
 * Cross-checked against the ABB Electrical Installation Handbook, vol. 2
 * (tables 4, 5, 8, 10, 11 and 14): methods A1, A2, C, E and F in full, B1 and
 * B2 up to 120 mm². B1/B2 from 150 mm² and D1 follow the 2009 edition, which
 * that handbook does not print. Where sources differ, the lower value is used.
 */

export type Metal = 'cu' | 'al';
export type Ins = 'pvc' | 'xlpe';
export type Method = 'A1' | 'A2' | 'B1' | 'B2' | 'C' | 'D1' | 'E' | 'F';

export const SIZES = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240, 300];

/** `method|metal|insulation|loaded conductors` -> ampacity, right-aligned to SIZES (short rows start at a larger size). */
const RAW: Record<string, string> = {
  'A1|cu|pvc|2': '14.5 19.5 26 34 46 61 80 99 119 151 182 210 240 273 321 367',
  'A2|cu|pvc|2': '14 18.5 25 32 43 57 75 92 110 139 167 192 219 248 291 334',
  'B1|cu|pvc|2': '17.5 24 32 41 57 76 101 125 151 192 232 269 300 341 400 458',
  'B2|cu|pvc|2': '16.5 23 30 38 52 69 90 111 133 168 201 232 258 294 344 394',
  'C|cu|pvc|2': '19.5 27 36 46 63 85 112 138 168 213 258 299 344 392 461 530',
  'D1|cu|pvc|2': '22 29 37 46 60 78 99 119 140 173 204 231 261 292 336 379',
  'E|cu|pvc|2': '22 30 40 51 70 94 119 148 180 232 282 328 379 434 514 593',
  'F|cu|pvc|2': '131 162 196 251 304 352 406 463 546 629',

  'A1|cu|pvc|3': '13.5 18 24 31 42 56 73 89 108 136 164 188 216 245 286 328',
  'A2|cu|pvc|3': '13 17.5 23 29 39 52 68 83 99 125 150 172 196 223 261 298',
  'B1|cu|pvc|3': '15.5 21 28 36 50 68 89 110 134 171 207 239 262 296 346 394',
  'B2|cu|pvc|3': '15 20 27 34 46 62 80 99 118 149 179 206 225 255 297 339',
  'C|cu|pvc|3': '17.5 24 32 41 57 76 96 119 144 184 223 259 299 341 403 464',
  'D1|cu|pvc|3': '18 24 30 38 50 64 82 98 116 143 169 192 217 243 280 316',
  'E|cu|pvc|3': '18.5 25 34 43 60 80 101 126 153 196 238 276 319 364 430 497',
  'F|cu|pvc|3': '110 137 167 216 264 308 356 409 485 561',

  'A1|cu|xlpe|2': '19 26 35 45 61 81 106 131 158 200 241 278 318 362 424 486',
  'A2|cu|xlpe|2': '18.5 25 33 42 57 76 99 121 145 183 220 253 290 329 386 442',
  'B1|cu|xlpe|2': '23 31 42 54 75 100 133 164 198 253 306 354 393 449 528 603',
  'B2|cu|xlpe|2': '22 30 40 51 69 91 119 146 175 221 265 305 334 384 459 532',
  'C|cu|xlpe|2': '24 33 45 58 80 107 138 171 209 269 328 382 441 506 599 693',
  'D1|cu|xlpe|2': '25 33 43 53 71 91 116 139 164 203 239 271 306 343 395 446',
  'E|cu|xlpe|2': '26 36 49 63 86 115 149 185 225 289 352 410 473 542 641 741',
  'F|cu|xlpe|2': '161 200 242 310 377 437 504 575 679 783',

  'A1|cu|xlpe|3': '17 23 31 40 54 73 95 117 141 179 216 249 285 324 380 435',
  'A2|cu|xlpe|3': '16.5 22 30 38 51 68 89 109 130 164 197 227 259 295 346 396',
  'B1|cu|xlpe|3': '20 28 37 48 66 88 117 144 175 222 269 312 342 384 450 514',
  'B2|cu|xlpe|3': '19.5 26 35 44 60 80 105 128 154 194 233 268 300 340 398 455',
  'C|cu|xlpe|3': '22 30 40 52 71 96 119 147 179 229 278 322 371 424 500 576',
  'D1|cu|xlpe|3': '21 28 36 44 58 75 96 115 135 167 197 223 251 281 324 365',
  'E|cu|xlpe|3': '23 32 42 54 75 100 127 158 192 246 298 346 399 456 538 621',
  'F|cu|xlpe|3': '135 169 207 268 328 383 444 510 607 703',

  'A1|al|pvc|2': '14.5 20 26 36 48 63 77 93 118 142 164 189 215 252 289',
  'A2|al|pvc|2': '14.5 19.5 25 33 44 58 71 86 108 130 150 172 195 229 263',
  'B1|al|pvc|2': '18.5 25 32 44 60 79 97 118 150 181 210 234 266 312 358',
  'B2|al|pvc|2': '17.5 24 30 41 54 71 86 104 131 157 181 201 230 269 308',
  'C|al|pvc|2': '21 28 36 49 66 83 103 125 160 195 226 261 298 352 406',
  'D1|al|pvc|2': '22 29 36 47 61 77 93 109 135 159 180 204 228 262 296',
  'E|al|pvc|2': '23 31 39 54 73 89 111 135 173 210 244 282 322 380 439',
  'F|al|pvc|2': '98 122 149 192 235 273 316 363 430 497',

  'A1|al|pvc|3': '14 18.5 24 32 43 57 70 84 107 129 149 170 194 227 261',
  'A2|al|pvc|3': '13.5 17.5 23 31 41 53 65 78 98 118 135 155 176 207 237',
  'B1|al|pvc|3': '16.5 22 28 39 53 70 86 104 133 161 186 204 230 269 306',
  'B2|al|pvc|3': '15.5 21 27 36 48 62 77 92 116 139 160 176 199 232 265',
  'C|al|pvc|3': '18.5 25 32 44 59 73 90 110 140 170 197 227 259 305 351',
  'D1|al|pvc|3': '18.5 24 30 39 50 64 77 91 112 132 150 169 190 218 247',
  'E|al|pvc|3': '19.5 26 33 46 61 78 96 117 150 183 212 245 280 330 381',
  'F|al|pvc|3': '84 105 128 166 203 237 274 315 375 434',

  'A1|al|xlpe|2': '20 27 35 48 64 84 103 125 158 191 220 253 288 338 387',
  'A2|al|xlpe|2': '19.5 26 33 45 60 78 96 115 145 175 201 230 262 307 352',
  'B1|al|xlpe|2': '25 33 43 59 79 105 130 157 200 242 281 307 351 412 471',
  'B2|al|xlpe|2': '23 31 40 54 72 94 115 138 175 210 242 261 300 358 415',
  'C|al|xlpe|2': '26 35 45 62 84 101 126 154 198 241 280 324 371 439 508',
  'D1|al|xlpe|2': '26 33 42 55 71 90 108 128 158 186 211 238 267 307 346',
  'E|al|xlpe|2': '28 38 49 67 91 108 135 164 211 257 300 346 397 470 543',
  'F|al|xlpe|2': '121 150 184 237 289 337 389 447 530 613',

  'A1|al|xlpe|3': '19 25 32 44 58 76 94 113 142 171 197 226 256 300 344',
  'A2|al|xlpe|3': '18 24 31 41 55 71 87 104 131 157 180 206 233 273 313',
  'B1|al|xlpe|3': '22 29 38 52 71 93 116 140 179 217 251 267 300 351 402',
  'B2|al|xlpe|3': '21 28 35 48 64 84 103 124 156 188 216 240 272 318 364',
  'C|al|xlpe|3': '24 32 41 57 76 90 112 136 174 211 245 283 323 382 440',
  'D1|al|xlpe|3': '22 28 35 46 59 75 90 106 130 154 174 197 220 253 286',
  'E|al|xlpe|3': '24 32 42 58 77 97 120 146 187 227 263 304 347 409 471',
  'F|al|xlpe|3': '103 129 159 206 253 296 343 395 471 547',
};

const TABLE = new Map<string, Map<number, number>>();
for (const [key, row] of Object.entries(RAW)) {
  const nums = row.split(' ').map(Number);
  const sizes = SIZES.slice(SIZES.length - nums.length);
  TABLE.set(key, new Map(sizes.map((s, i) => [s, nums[i]])));
}

export const iecRow = (m: Method, metal: Metal, ins: Ins, loaded: 2 | 3) => TABLE.get(`${m}|${metal}|${ins}|${loaded}`)!;
/** Tabulated ampacity at 30 °C air / 20 °C ground, one circuit. */
export const iecIz = (m: Method, metal: Metal, ins: Ins, loaded: 2 | 3, size: number) => iecRow(m, metal, ins, loaded).get(size);
export const iecSizes = (m: Method, metal: Metal, ins: Ins, loaded: 2 | 3) => [...iecRow(m, metal, ins, loaded).keys()];

export const METHODS: Record<Method, { name: string; text: string }> = {
  A1: { name: 'Insulated wall, wires in conduit', text: 'Single-core wires in a conduit buried in a heat-insulating wall. Heat escapes slowly, so ratings are low.' },
  A2: { name: 'Insulated wall, cable in conduit', text: 'A multicore cable in a conduit inside a heat-insulating wall. The lowest ratings of all.' },
  B1: { name: 'Wires in conduit or trunking', text: 'Single-core wires in a conduit or trunking on or in a masonry wall. The usual house and shop wiring.' },
  B2: { name: 'Cable in conduit or trunking', text: 'A multicore cable in a conduit or trunking on or in a masonry wall.' },
  C: { name: 'Clipped to a wall', text: 'Cable fixed directly on a wall or ceiling, or on an unperforated tray.' },
  D1: { name: 'Buried in a duct', text: 'Cable in a duct in the ground, 0.7 m deep, soil 2.5 K·m/W. Also a cautious choice for cable laid straight in the soil.' },
  E: { name: 'Free air, multicore', text: 'Multicore cable on a perforated tray, ladder or brackets, with air all around.' },
  F: { name: 'Free air, single-cores touching', text: 'Single-core cables touching each other on a perforated tray or ladder. Starts at 25 mm².' },
};

/** Ambient factors, base 30 °C in air: [°C, PVC, XLPE/EPR]. 0 = not permitted. */
export const KT_AIR: [number, number, number][] = [
  [10, 1.22, 1.15], [15, 1.17, 1.12], [20, 1.12, 1.08], [25, 1.06, 1.04], [30, 1, 1], [35, 0.94, 0.96], [40, 0.87, 0.91],
  [45, 0.79, 0.87], [50, 0.71, 0.82], [55, 0.61, 0.76], [60, 0.5, 0.71], [65, 0, 0.65], [70, 0, 0.58], [75, 0, 0.5], [80, 0, 0.41],
];
/** Ground temperature factors, base 20 °C. */
export const KT_GROUND: [number, number, number][] = [
  [10, 1.1, 1.07], [15, 1.05, 1.04], [20, 1, 1], [25, 0.95, 0.96], [30, 0.89, 0.93], [35, 0.84, 0.89], [40, 0.77, 0.85],
  [45, 0.71, 0.8], [50, 0.63, 0.76], [55, 0.55, 0.71], [60, 0.45, 0.65], [65, 0, 0.6], [70, 0, 0.53], [75, 0, 0.46], [80, 0, 0.38],
];
/** Grouping factors for [circuits, bunched, single layer on wall, perforated tray, buried ducts touching]. */
export const KG: [number, number, number, number, number][] = [
  [1, 1, 1, 1, 1], [2, 0.8, 0.85, 0.88, 0.85], [3, 0.7, 0.79, 0.82, 0.75], [4, 0.65, 0.75, 0.77, 0.7], [5, 0.6, 0.73, 0.75, 0.65],
  [6, 0.57, 0.72, 0.73, 0.6], [7, 0.54, 0.72, 0.73, 0.57], [8, 0.52, 0.71, 0.72, 0.54], [9, 0.5, 0.7, 0.72, 0.52],
  [12, 0.45, 0.7, 0.72, 0.45], [16, 0.41, 0.7, 0.72, 0.39], [20, 0.38, 0.7, 0.72, 0.35],
];
export const KSOIL: [number, number][] = [[0.5, 1.28], [0.7, 1.2], [1, 1.18], [1.5, 1.1], [2, 1.05], [2.5, 1], [3, 0.96]];

/** Next table row at or above the value, so an in-between ambient always takes the stricter factor. */
const rowAtOrAbove = <T extends number[]>(rows: T[], x: number): T | undefined => rows.find((r) => r[0] >= x - 1e-9);

export const kTemp = (t: number, ins: Ins, ground: boolean) => {
  const row = rowAtOrAbove(ground ? KT_GROUND : KT_AIR, t);
  return row ? row[ins === 'pvc' ? 1 : 2] : 0;
};
export type GroupWay = 'bunched' | 'layer' | 'tray' | 'duct';
export const kGroup = (n: number, way: GroupWay) => {
  const row = rowAtOrAbove(KG, Math.max(1, n)) ?? KG[KG.length - 1];
  return row[{ bunched: 1, layer: 2, tray: 3, duct: 4 }[way]];
};

/** IEC 60228 class 2 maximum DC resistance at 20 °C, Ω/km. */
export const R20: Record<Metal, Record<number, number>> = {
  cu: { 0.5: 36, 0.75: 24.5, 1: 18.1, 1.5: 12.1, 2.5: 7.41, 4: 4.61, 6: 3.08, 10: 1.83, 16: 1.15, 25: 0.727, 35: 0.524, 50: 0.387, 70: 0.268, 95: 0.193, 120: 0.153, 150: 0.124, 185: 0.0991, 240: 0.0754, 300: 0.0601, 400: 0.047, 500: 0.0366, 630: 0.0283 },
  al: { 2.5: 12.1, 4: 7.41, 6: 4.61, 10: 3.08, 16: 1.91, 25: 1.2, 35: 0.868, 50: 0.641, 70: 0.443, 95: 0.32, 120: 0.253, 150: 0.206, 185: 0.164, 240: 0.125, 300: 0.1, 400: 0.0778, 500: 0.0605, 630: 0.0469 },
};
/** Multicore reactance at 50 Hz, Ω/km. */
export const X50: Record<number, number> = {
  1.5: 0.118, 2.5: 0.109, 4: 0.101, 6: 0.0955, 10: 0.0861, 16: 0.0817, 25: 0.0813, 35: 0.0783, 50: 0.0779, 70: 0.0751, 95: 0.0762,
  120: 0.074, 150: 0.0745, 185: 0.0742, 240: 0.0752, 300: 0.075,
};
export const ALPHA: Record<Metal, number> = { cu: 0.00393, al: 0.00403 };
/** Resistivity at 20 °C, Ω·mm²/m. */
export const RHO: Record<Metal, number> = { cu: 0.017241, al: 0.028264 };
export const TMAX: Record<Ins, number> = { pvc: 70, xlpe: 90 };

/** Adiabatic k factors, IEC 60364-4-43 table 43A. */
export const kFactor = (metal: Metal, ins: Ins, size = 1) => {
  if (ins === 'xlpe') return metal === 'cu' ? 143 : 94;
  if (metal === 'cu') return size > 300 ? 103 : 115;
  return size > 300 ? 68 : 76;
};

/** Preferred rated currents of circuit breakers and gG fuses, A. */
export const IN_IEC = [6, 10, 13, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600];

/** IEC 60947-4-1 annex G typical motor currents: [kW, A at 400 V]. */
export const MOTOR_IEC: [number, number][] = [
  [0.06, 0.2], [0.09, 0.3], [0.12, 0.44], [0.18, 0.6], [0.25, 0.85], [0.37, 1.1], [0.55, 1.5], [0.75, 1.9], [1.1, 2.7], [1.5, 3.6],
  [2.2, 4.9], [3, 6.5], [4, 8.5], [5.5, 11.5], [7.5, 15.5], [11, 22], [15, 29], [18.5, 35], [22, 41], [30, 55], [37, 66], [45, 80],
  [55, 97], [75, 132], [90, 160], [110, 195], [132, 230], [160, 280], [200, 350], [250, 430], [315, 540], [355, 610],
];

/** Bare copper busbars, one bar per phase, AC, 35 °C air / 65 °C bar (DIN 43671): [width, thickness, A]. */
export const BUSBARS: [number, number, number][] = [
  [12, 2, 108], [15, 2, 128], [15, 3, 162], [20, 3, 204], [20, 5, 274], [20, 10, 427], [25, 3, 245], [25, 5, 327], [30, 5, 379],
  [30, 10, 573], [40, 5, 482], [40, 10, 715], [50, 5, 583], [50, 10, 852], [60, 5, 688], [60, 10, 985], [80, 5, 885], [80, 10, 1240],
  [100, 5, 1080], [100, 10, 1490], [120, 10, 1740], [160, 10, 2220], [200, 10, 2690],
];

/** Typical outside diameter of H07V single-core wire, mm. */
export const OD_SINGLE: Record<number, number> = {
  1.5: 3, 2.5: 3.6, 4: 4.2, 6: 4.8, 10: 6.1, 16: 7.3, 25: 9, 35: 10.3, 50: 12.1, 70: 14.1, 95: 16.3, 120: 18, 150: 20, 185: 22.3, 240: 25.4,
};
/** IEC 61386 rigid PVC conduit: [outside, inside] mm. */
export const CONDUIT_IEC: [number, number][] = [[16, 13], [20, 16.9], [25, 21.4], [32, 27.8], [40, 35.4], [50, 44.3], [63, 56.5]];
