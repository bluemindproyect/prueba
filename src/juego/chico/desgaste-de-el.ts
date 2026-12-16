/**
 * EL DESGASTE DE ÉL
 * =================
 * Cómo se le nota el quiebre en el cuerpo, sin textos: mientras más quebrado, más pálido, con la
 * ropa más apagada, más encorvado y con la cara más gastada (ojeras, greñas, barba de días).
 * Todo sube poco a poco con `quiebre` (0 a 100); los detalles de la cara salen por etapa.
 */
import type { Gesto, Extra } from '../caras/caras-lista-de-gestos';
import { ETAPA_DESDE, LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import type { Look } from '../datos/datos-lugares-personas-y-tiempos';
import { CHICO_PARADO } from './chico-cuerpo-y-poses';
import type { PoseChico } from './chico-cuerpo-y-poses';

/** Hacia dónde se van los colores cuando está quebrado del todo. */
const PIEL_GASTADA = '#d2c8c0';
const ROPA_GASTADA = '#5f636b';
const PANTALON_GASTADO = '#34343a';

/** Cuánto llega a cambiar cada cosa con el quiebre al 100. */
const MAX = {
  /** piel hacia el gris (0 a 1) */
  piel: 0.65,
  /** ropa hacia el gris */
  ropa: 0.85,
  pantalon: 0.6,
  /** cabeza hacia abajo (grados) */
  cabeza: 22,
  /** cuerpo hacia adelante (grados) */
  cuerpo: 5,
  /** los brazos se le pegan al cuerpo (0 a 1) */
  brazos: 0.6,
} as const;

/** Desde qué etapa sale cada detalle de la cara (0 Confianza … 5 Quiebre). */
const DETALLE_DESDE: readonly [Extra, number][] = [
  ['ojeras', 2], // Celos: no duerme
  ['despeinado', 3], // Rabia: ya no se arregla
  ['barba', 4], // Tristeza: días sin rasurarse
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** Mezcla dos colores #rrggbb: 0 deja el primero, 1 el segundo. */
function mezclar(a: string, b: string, t: number): string {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

/** Su ropa y su piel según el quiebre. */
export function lookGastado(quiebre: number, base: Look = LOOK_EL): Look {
  const t = clamp01(quiebre / 100);
  return {
    ...base,
    piel: mezclar(base.piel, PIEL_GASTADA, MAX.piel * t),
    ropa: mezclar(base.ropa, ROPA_GASTADA, MAX.ropa * t),
    pantalon: mezclar(base.pantalon, PANTALON_GASTADO, MAX.pantalon * t),
  };
}

/** Cómo se para según el quiebre: la cabeza baja, se encorva y los brazos le cuelgan pegados. */
export function poseGastada(quiebre: number, base: PoseChico = CHICO_PARADO): PoseChico {
  // Al principio casi no se nota; al final, mucho.
  const t = clamp01(quiebre / 100) ** 1.4;
  const pegar = 1 - MAX.brazos * t;
  return {
    ...base,
    cab: (base.cab ?? 0) + MAX.cabeza * t,
    inc: (base.inc ?? 0) + MAX.cuerpo * t,
    izq: [base.izq[0] * pegar, base.izq[1]],
    der: [base.der[0] * pegar, base.der[1]],
  };
}

/** Los detalles de la cara que ya se le notan. */
export function detallesGastados(quiebre: number): Extra[] {
  return DETALLE_DESDE.filter(([, etapa]) => quiebre >= ETAPA_DESDE[etapa]).map(([x]) => x);
}

/** Le pone a un gesto los detalles del desgaste (sin repetir los que ya traía). */
export function gestoGastado(g: Gesto, quiebre: number): Gesto {
  const extra = detallesGastados(quiebre).filter((x) => !g.extras.includes(x));
  return extra.length ? { ...g, extras: [...g.extras, ...extra] } : g;
}
