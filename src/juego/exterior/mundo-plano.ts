/** Las medidas del barrio (metros): calles, carriles, banquetas y cruces. Todo lo demás se acomoda a esto. */

export interface Rect { x0: number; x1: number; z0: number; z1: number }

export const LIMITES = { minX: -45, maxX: 45, minZ: -31, maxZ: 34 } as const;
/** Hasta dónde llega el terreno, para que nunca se vea el vacío. */
export const ORILLA = 110;

/** Calle principal, de lado a lado: dos carriles y lugar para estacionarse a cada lado. */
export const PRINCIPAL = { z0: 2.8, z1: 13.2, centro: 8, oeste: 6.5, este: 9.5, orillaNorte: 4.12, orillaSur: 11.88 } as const;
/** Calle de atrás: se estaciona solo del lado norte. */
export const ATRAS = { z0: -26.4, z1: -18.2, centro: -21.2, oeste: -22.7, este: -19.7, orillaNorte: -25.08 } as const;
/** Calle que cruza a las dos. */
export const CRUCE = { x0: -9.7, x1: -3.3, centro: -6.5, norte: -4.9, sur: -8.1 } as const;
/** Calle del lado, al este: ya fuera del límite, cierra la vuelta para los coches. */
export const LADO = { x0: 48, x1: 54.4, centro: 51.2, norte: 52.8, sur: 49.6 } as const;
export const BANQUETA = 2.2;
export const BANQUETA_ATRAS = 1.8;
/** Por aquí salen los coches del barrio. */
export const FIN_CALLE = 66;

/** Pasos de cebra. `largo` dice en qué sentido van las rayas. */
export const CEBRAS: readonly (Rect & { rayas: 'x' | 'z' })[] = [
  { x0: -13.8, x1: -11.7, z0: PRINCIPAL.z0, z1: PRINCIPAL.z1, rayas: 'x' },
  { x0: -1.3, x1: 0.8, z0: PRINCIPAL.z0, z1: PRINCIPAL.z1, rayas: 'x' },
  { x0: 11.9, x1: 14.1, z0: PRINCIPAL.z0, z1: PRINCIPAL.z1, rayas: 'x' },
  { x0: -13.8, x1: -11.7, z0: ATRAS.z0, z1: ATRAS.z1, rayas: 'x' },
  { x0: -1.3, x1: 0.8, z0: ATRAS.z0, z1: ATRAS.z1, rayas: 'x' },
  { x0: CRUCE.x0, x1: CRUCE.x1, z0: -1.4, z1: 0.7, rayas: 'z' },
  { x0: CRUCE.x0, x1: CRUCE.x1, z0: 15.3, z1: 17.4, rayas: 'z' },
  { x0: CRUCE.x0, x1: CRUCE.x1, z0: -16.2, z1: -14.1, rayas: 'z' },
  { x0: CRUCE.x0, x1: CRUCE.x1, z0: -30.5, z1: -28.4, rayas: 'z' },
  { x0: 43.9, x1: 46, z0: PRINCIPAL.z0, z1: PRINCIPAL.z1, rayas: 'x' },
];

/** Las manzanas, con el borde en la guarnición. */
export const MANZANAS: readonly (Rect & { id: string; banquetas: { n: number; s: number; e: number; o: number } })[] = [
  ...([['o', -ORILLA, CRUCE.x0, 0, BANQUETA], ['c', CRUCE.x1, LADO.x0, BANQUETA, BANQUETA], ['e', LADO.x1, ORILLA, BANQUETA, 0]] as const).flatMap(([id, x0, x1, o, e]) => [
    { id: `medio-${id}`, x0, x1, z0: ATRAS.z1, z1: PRINCIPAL.z0, banquetas: { n: BANQUETA_ATRAS, s: BANQUETA, e, o } },
    { id: `sur-${id}`, x0, x1, z0: PRINCIPAL.z1, z1: ORILLA, banquetas: { n: BANQUETA, s: 0, e, o } },
    { id: `norte-${id}`, x0, x1, z0: -ORILLA, z1: ATRAS.z0, banquetas: { n: 0, s: BANQUETA, e, o } },
  ]),
];

export const dentro = (r: Rect, x: number, z: number, holgura = 0): boolean => x >= r.x0 - holgura && x <= r.x1 + holgura && z >= r.z0 - holgura && z <= r.z1 + holgura;

export type Piso = 'calle' | 'cebra' | 'banqueta' | 'sendero' | 'pasto';
/** Qué se pisa en un punto. `senderos` son los caminos y entradas de concreto que cada lote agrega. */
export function pisoEn(x: number, z: number, senderos: readonly Rect[]): Piso {
  const m = MANZANAS.find((q) => dentro(q, x, z));
  if (!m) return CEBRAS.some((c) => dentro(c, x, z)) ? 'cebra' : 'calle';
  const b = m.banquetas;
  if (x < m.x0 + b.o || x > m.x1 - b.e || z < m.z0 + b.n || z > m.z1 - b.s) return 'banqueta';
  return senderos.some((s) => dentro(s, x, z)) ? 'sendero' : 'pasto';
}
