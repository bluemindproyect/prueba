/**
 * Gestos de las caras. Cada gesto es una combinación de parámetros (cejas, ojos, boca y
 * detalles) que el componente Rostro dibuja. Todos los personajes son adultos e inventados.
 */

export type Quien = 'el' | 'ella' | 'otro';
export type Extra = 'rubor' | 'ruborFuerte' | 'sudor' | 'lagrima' | 'llanto' | 'venas' | 'ojeras' | 'palido' | 'brillo' | 'dientes' | 'bocaO' | 'despeinado' | 'barba';

export interface Gesto {
  id: string;
  nombre: string;
  quien: Quien;
  /** inclinación de las cejas: -1 tristes, 0 neutras, 1 enojadas */
  a: number;
  /** altura de las cejas: -1 bajas, 1 altas */
  h: number;
  /** ceja derecha más alta (+) o más baja (-) que la izquierda */
  as: number;
  /** apertura de los ojos: 0 cerrados, 1 normal, 1.5 muy abiertos */
  abre: number;
  /** hacia dónde miran */
  mx: number;
  my: number;
  /** 0 normal, 1 feliz (arco), 2 cerrado (arco hacia abajo), 3 entrecerrados */
  forma: 0 | 1 | 2 | 3;
  /** sonrisa: -1 triste, 0 recta, 1 sonrisa */
  k: number;
  /** boca abierta: 0 cerrada, 1 muy abierta */
  open: number;
  /** ancho de la boca */
  w: number;
  /** comisura derecha más alta (+) o más baja (-) */
  lado: number;
  extras: readonly Extra[];
}

import { AJUSTES } from '../ajustes/ajustes';

export const X: Record<string, Extra> = { r: 'rubor', R: 'ruborFuerte', s: 'sudor', l: 'lagrima', L: 'llanto', v: 'venas', o: 'ojeras', p: 'palido', b: 'brillo', d: 'dientes', O: 'bocaO', D: 'despeinado', B: 'barba' };

// id|nombre|a|h|as|abre|mx|my|forma|k|open|w|lado|extras
// Los gestos viven en `ajustes/ajustes.json` (`gestos`). Edítalos en /editor.
const SPEC: Record<Quien, readonly string[]> = AJUSTES.gestos;

const n = (s: string): number => Number(s);

/** Convierte una fila `id|nombre|...|extras` en un gesto. */
export function parse(quien: Quien, row: string): Gesto {
  const [id, nombre, a, h, as, abre, mx, my, forma, k, open, w, lado, ex] = row.split('|');
  return {
    id,
    nombre,
    quien,
    a: n(a),
    h: n(h),
    as: n(as),
    abre: n(abre),
    mx: n(mx),
    my: n(my),
    forma: n(forma) as Gesto['forma'],
    k: n(k),
    open: n(open),
    w: n(w),
    lado: n(lado),
    extras: [...(ex ?? '')].map((c) => X[c]).filter(Boolean),
  };
}

/** Lo contrario de `parse`: el gesto en una fila de texto. */
export function serializar(g: Gesto): string {
  const letra = (e: Extra) => Object.keys(X).find((k) => X[k] === e) ?? '';
  const num = (v: number) => String(Math.round(v * 100) / 100).replace(/^0\./, '.').replace(/^-0\./, '-.');
  return [g.id, g.nombre, num(g.a), num(g.h), num(g.as), num(g.abre), num(g.mx), num(g.my), g.forma, num(g.k), num(g.open), num(g.w), num(g.lado), g.extras.map(letra).join('')].join('|');
}

export const GESTOS: readonly Gesto[] = (Object.keys(SPEC) as Quien[]).flatMap((q) => SPEC[q].map((r) => parse(q, r)));

export const gestosDe = (quien: Quien): readonly Gesto[] => GESTOS.filter((g) => g.quien === quien);
export const gestoPorId = (id: string): Gesto | undefined => GESTOS.find((g) => g.id === id);

/** Etapa de él (0 a 5) → gestos que le tocan, en orden de menos a más intenso. */
export const GESTOS_EL_POR_ETAPA: readonly (readonly string[])[] = [
  ['sereno', 'feliz', 'risa', 'ternura', 'orgulloso', 'enamorado', 'relajado', 'bromista'],
  ['curioso', 'extrañado', 'cejaalzada', 'pensativo', 'inquieto', 'distraido', 'sospechosoleve', 'confundido'],
  ['receloso', 'miradafija', 'tenso', 'mandibula', 'forzando', 'ojeroso', 'ansioso', 'vigilante'],
  ['furioso', 'gruñendo', 'rojo', 'gritando', 'desden', 'ceño', 'venas', 'contenido'],
  ['triste', 'vidrioso', 'lloriqueo', 'abatido', 'decepcionado', 'suplica', 'cansado', 'resignado', 'vacio'],
  ['llanto', 'sollozo', 'devastado', 'ausente', 'rota', 'histerico', 'derrumbado', 'calmahueca', 'suplicafinal'],
];

/** Escoge el gesto de él según su etapa y cuánta tensión tiene dentro de ella (0 a 100). */
export function gestoDeEl(etapa: number, tension: number, azar: () => number = Math.random): Gesto {
  const lista = GESTOS_EL_POR_ETAPA[Math.max(0, Math.min(5, etapa))];
  const i = Math.min(lista.length - 1, Math.floor((tension / 101) * lista.length + azar() * 1.5));
  return gestoPorId(lista[i]) ?? GESTOS[0];
}
