import type { Pose } from '../chica/chica-cuerpo-ropa-y-poses';
import { CHICO_PARADO } from '../chico/chico-cuerpo-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import { ACTOS, variable } from '../ajustes/ajustes';

/**
 * La mamada: ella arrodillada a la altura de su cadera y él de pie, inclinado sobre ella con
 * las manos en su cabeza. Todo en segundos. Igual que en `abrazo`, el brazo «der» de cada
 * figura es el que mira al otro, porque el escenario voltea el dibujo.
 *
 * Ella va bajada con `Y_RODILLAS` en el eje Y y las rodillas dobladas por `flex`. Los `baja`
 * de las posturas acompañan esa bajada. Él se inclina con `inc` para poder alcanzarla: sin
 * inclinarse los brazos no llegan.
 *
 * Orden de fases: bajar, abrir la boca, mamar con el vaivén del ritmo, hundirse, salir a
 * respirar y, si toca, tragar.
 */

/** Qué tan hondo llega. */
export type Profundidad = 'suave' | 'honda' | 'garganta';

/** Efecto que Paseo le pide al escenario. `n` cambia en cada uso para que se repita. */
export interface Efecto {
  tipo: 'mamada';
  /** id de quien la recibe */
  con: string;
  n: number;
  gestos: { antes: Gesto; durante: Gesto; despues: Gesto };
  /** el ritmo con el que se mueve (el mismo del teléfono) */
  ritmo?: 'lento' | 'firme' | 'rapido';
  /** hasta dónde llega (ver `profundidadDe`) */
  profundidad?: Profundidad;
}

// Todos los números y poses vienen de `ajustes/ajustes.json` → `actos.mamada`. Edítalos en /editor.
const V = (n: string, d: number) => variable('mamada', n, d);
const M = ACTOS.mamada;

/** Cuánto hay que bajarla respecto al piso para que la boca quede a la altura de la cadera. */
export const Y_RODILLAS = V('Y_RODILLAS', 60);
/** Qué tan pegada queda a él (entre centros). */
export const SEPARACION = V('SEPARACION', 20);

export const T_BAJAR = V('T_BAJAR', 0.7);
export const T_ABRIR = V('T_ABRIR', 0.35);
/** Periodo base del vaivén, en segundos; cada ritmo lo acorta. */
export const T_MAMAR = V('T_MAMAR', 1.1);
export const T_HUNDIR = V('T_HUNDIR', 0.5);
export const T_SALIR = V('T_SALIR', 0.6);
export const T_LIMPIAR = V('T_LIMPIAR', 1.8);
export const T_TRAGAR = V('T_TRAGAR', 0.9);
/** Umbrales de profundidad; los usa también el 3D para elegir la cara. */
export const NIVEL_HONDA = V('NIVEL_HONDA', 45);
export const NIVEL_GARGANTA = V('NIVEL_GARGANTA', 78);

/* ---------- ella ----------
   Los números del JSON están en la escala del dibujo plano: `flex` 105–110 son 143° de rodilla
   en 3D y los brazos van con los signos cambiados. Aquí se normalizan; `flex` queda en el rango
   de arrodillada (58–90) para que `poseDeElla` dé cadera y rodilla reales. */

export const ELLA_BAJA: Pose = { ...M.ella.ELLA_BAJA, flex: 78, di: 10, fi: -30, dd: 12, fd: -28, cab: 10 };
export const ELLA_AGACHA: Pose = { ...M.ella.ELLA_AGACHA, flex: 62 };
export const ELLA_MAMA: Pose = { ...M.ella.ELLA_MAMA, flex: 88, di: 26, fi: 30, dd: 28, fd: 32 };
export const ELLA_HONDO: Pose = { ...M.ella.ELLA_HONDO, flex: 76, di: 24, fi: 34, dd: 26, fd: 36 };
export const ELLA_SALE: Pose = { ...M.ella.ELLA_SALE, flex: 70 };
export const ELLA_TRAGA: Pose = { ...M.ella.ELLA_TRAGA, flex: 68 };

/* ---------- él ----------
   Las manos van delante y abajo, a la altura de su cabeza. */

export const EL_PLANTADO: PoseChico = CHICO_PARADO;
export const EL_MANOS: PoseChico = { ...M.el.EL_MANOS, izq: [38, 26], der: [44, 32] };
export const EL_AGARRA: PoseChico = { ...M.el.EL_AGARRA, izq: [30, 34], der: [34, 40] };
export const EL_CABEZA: PoseChico = { ...M.el.EL_CABEZA, izq: [48, 58], der: [46, 52] };
export const EL_AGUANTA: PoseChico = { ...M.el.EL_AGUANTA, izq: [26, 20], der: [28, 22] };

const L = (a: number, b: number, t: number): number => a + (b - a) * t;
const C = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

/** Suaviza de 0 a 1. */
export function suave(t: number): number {
  const x = C(t, 0, 1);
  return x * x * (3 - 2 * x);
}

/** Arranca con un tirón hacia atrás antes de bajar, para que no salga plano. */
export function anticipo(t: number): number {
  const x = C(t, 0, 1);
  return x < 0.15 ? -0.12 * (x / 0.15) : suave((x - 0.15) / 0.85);
}

const RITMO: Record<'lento' | 'firme' | 'rapido', number> = M.ritmo;

/**
 * El vaivén de la cabeza: 0 cuando está arriba y 1 cuando está abajo. Cambia de velocidad con el
 * ritmo y se le suma un armónico para que no sea un péndulo perfecto.
 */
export function vaiven(t: number, ritmo: 'lento' | 'firme' | 'rapido' = 'firme'): number {
  const p = RITMO[ritmo];
  const a = 0.5 + 0.5 * Math.sin((t / p) * Math.PI * 2 - Math.PI / 2);
  const b = 0.12 * Math.sin((t / p) * Math.PI * 4);
  return C(a + b, 0, 1);
}

/** Envolvente de fondo: nunca es un 0 plano, siempre queda algo metido. */
export function fondo(ritmo: 'lento' | 'firme' | 'rapido' = 'firme'): number {
  return M.fondo[ritmo];
}

/** Hasta dónde llega según la excitación (0 a 100). */
export function profundidadDe(excitacion: number): Profundidad {
  const e = C(excitacion, 0, 100);
  return e >= NIVEL_GARGANTA ? 'garganta' : e >= NIVEL_HONDA ? 'honda' : 'suave';
}

/** El gesto que le toca a ella en cada profundidad. */
export const CARA_DE: Record<Profundidad, string> = M.caras;

/** Las poses de fondo según la profundidad, ya mezcladas con el vaivén. */
export function posesDe(profundidad: Profundidad, v: number): { ella: Pose; el: PoseChico } {
  const k = profundidad === 'garganta' ? 0.45 + v * 0.55 : profundidad === 'honda' ? 0.2 + v * 0.65 : v * 0.5;
  return {
    ella: mezclaPose(ELLA_MAMA, ELLA_HONDO, k),
    el:
      profundidad === 'garganta'
        ? mezclaChico(EL_CABEZA, EL_AGUANTA, 0.3 + v * 0.55)
        : profundidad === 'honda'
          ? mezclaChico(EL_AGARRA, EL_CABEZA, 0.25 + v * 0.6)
          : mezclaChico(EL_MANOS, EL_AGARRA, 0.3 + v * 0.5),
  };
}

/** Mezcla dos poses. `cara`, `id` y `nombre` los pone la pose dominante, no siempre la segunda. */
export function mezclaPose(a: Pose, b: Pose, t: number): Pose {
  const k = C(t, 0, 1);
  return {
    ...(k < 0.5 ? a : b),
    di: L(a.di, b.di, k),
    fi: L(a.fi, b.fi, k),
    dd: L(a.dd, b.dd, k),
    fd: L(a.fd, b.fd, k),
    inc: C(L(a.inc, b.inc, k), -15, 30),
    cab: C(L(a.cab, b.cab, k), -20, 30),
    sep: C(L(a.sep ?? 0, b.sep ?? 0, k), 0, 45),
    rod: C(L(a.rod ?? 0, b.rod ?? 0, k), -20, 40),
    baja: C(L(a.baja ?? 0, b.baja ?? 0, k), 0, 120),
    flex: C(L(a.flex ?? 0, b.flex ?? 0, k), 0, 110),
    inclinar: L(a.inclinar ?? 0, b.inclinar ?? 0, k),
    ladear: L(a.ladear ?? 0, b.ladear ?? 0, k),
  };
}

export function mezclaChico(a: PoseChico, b: PoseChico, t: number): PoseChico {
  const k = C(t, 0, 1);
  return {
    izq: [L(a.izq[0], b.izq[0], k), L(a.izq[1], b.izq[1], k)],
    der: [L(a.der[0], b.der[0], k), L(a.der[1], b.der[1], k)],
    cab: C(L(a.cab ?? 0, b.cab ?? 0, k), -22, 22),
    inc: C(L(a.inc ?? 0, b.inc ?? 0, k), -15, 34),
    flex: C(L(a.flex ?? 0, b.flex ?? 0, k), 0, 110),
    inclinar: L(a.inclinar ?? 0, b.inclinar ?? 0, k),
    ladear: L(a.ladear ?? 0, b.ladear ?? 0, k),
    pene: L(a.pene ?? 9, b.pene ?? 9, k),
    peneLado: L(a.peneLado ?? 0, b.peneLado ?? 0, k),
    peneLargo: L(a.peneLargo ?? 1, b.peneLargo ?? 1, k),
    paso: 0,
  };
}

export { CHICO_PARADO };