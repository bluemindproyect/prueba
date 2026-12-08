export type Modo = 'mamada' | 'perrito';
export type Fase = 'activo' | 'corrida';

export interface Estado {
  modo: Modo;
  carga: number;
  meta: number;
  chorros: number;
  orgasmos: number;
  fase: Fase;
  desdeCorrida: number;
  tiempo: number;
}

export interface ResultadoM {
  modo: Modo;
  orgasmos: number;
  chorros: number;
  segundos: number;
}

import { ACTOS, variable } from '../ajustes/ajustes';
import type { Pose } from '../chica/chica-cuerpo-ropa-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import { poseDeElla, poseDeEl } from '../cuerpo3d/cuerpo-3d';
import type { Pose3D } from '../cuerpo3d/cuerpo-3d';
import { fondo, posesDe, profundidadDe, vaiven } from '../animaciones/animacion-mamada';

// Los números vienen de `ajustes/ajustes.json` → `actos.minijuego`. Edítalos en /editor.
const V = (n: string, d: number) => variable('minijuego', n, d);
const META_BASE = V('META_BASE', 100);
const META_PASO = V('META_PASO', 22);
const META_TOPE = V('META_TOPE', 300);
const SUBIDA = V('SUBIDA', 36);
const SUBIDA_PASO = V('SUBIDA_PASO', 3.4);
const CAIDA = V('CAIDA', 30);
const CAIDA_PASO = V('CAIDA_PASO', 2.6);
const PISO = V('PISO', 0.3);
const CORRIDA_MIN = V('CORRIDA_MIN', 0.9);
/** A qué % de la carga se viene él (actos.mamada.TERMINA_EN, de 5 a 100). */
const TERMINA = Math.max(0.05, Math.min(1, variable('mamada', 'TERMINA_EN', 100) / 100));

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function startMamada(modo: Modo = 'mamada'): Estado {
  return {
    modo,
    carga: 0,
    meta: META_BASE,
    chorros: 0,
    orgasmos: 0,
    fase: 'activo',
    desdeCorrida: 0,
    tiempo: 0,
  };
}

export function metaDe(orgasmos: number): number {
  return Math.min(META_TOPE, META_BASE + orgasmos * META_PASO);
}

export function nivelDe(s: Estado): number {
  return clamp((s.carga / s.meta) * 100, 0, 100);
}

export function cambiarModo(s: Estado, modo: Modo): Estado {
  if (s.modo === modo) return s;
  return { ...s, modo, carga: s.meta * 0.18, fase: 'activo' };
}

/** `intensidad` de 0 a 100 (50 = como antes): más alta, se carga antes y suelta más chorros. */
export function tickMamada(s: Estado, aprieta: boolean, dt: number, intensidad = 50): Estado {
  const ki = 0.5 + intensidad / 100;
  const tiempo = s.tiempo + dt;

  if (s.fase === 'corrida') {
    const carga = Math.max(0, s.carga - s.meta * 1.3 * dt);
    const chorros = s.chorros + (2.6 + s.orgasmos * 1.6) * ki * dt;
    const listo = carga <= 0 && tiempo - s.desdeCorrida >= CORRIDA_MIN;
    if (listo) {
      const meta = metaDe(s.orgasmos);
      return { ...s, carga: meta * PISO, meta, fase: 'activo', chorros, tiempo };
    }
    return { ...s, carga, chorros, tiempo };
  }

  const vel = s.modo === 'perrito' ? 1.12 : 1;
  const subida = (SUBIDA + s.orgasmos * SUBIDA_PASO) * vel * ki;
  const caida = (CAIDA + s.orgasmos * CAIDA_PASO) * vel;
  const carga = clamp(s.carga + (aprieta ? subida : -caida) * dt, 0, s.meta);

  if (carga >= s.meta * TERMINA) {
    return {
      ...s,
      carga: s.meta,
      fase: 'corrida',
      orgasmos: s.orgasmos + 1,
      desdeCorrida: tiempo,
      tiempo,
    };
  }

  return { ...s, carga, tiempo };
}

export function zoomDe(s: Estado): number {
  const n = nivelDe(s) / 100;
  return s.fase === 'corrida' ? 0.2 + n * 0.06 : n * 0.16;
}

export function resultadoM(s: Estado): ResultadoM {
  return {
    modo: s.modo,
    orgasmos: s.orgasmos,
    chorros: Math.round(s.chorros),
    segundos: Math.round(s.tiempo),
  };
}

/* =====================================================================
   CÓMO SE COLOCAN (3D)
   ===================================================================== */

/** Cámara: tres cuartos, enfrentados. */
export const GIRO_M = V('GIRO_M', 60);
export const ELEV_M = V('ELEV_M', 8);
/** Medio hueco entre los dos, en px. */
export const SEPARACION_M = V('SEPARACION_M', 21);

/** De perrito: ella doblada, él encima de su cadera. */
const PERRO_ELLA: Pose = ACTOS.minijuego.ella.PERRO_ELLA;
const PERRO_EL: PoseChico = ACTOS.minijuego.el.PERRO_EL;

export interface Poses3D {
  ella: Pose3D;
  el: Pose3D;
  /** gesto de ella */
  caraElla: string;
  /** gesto de él */
  caraEl: string;
  /** cuánto se acerca él, en px */
  empuje: number;
}

/**
 * Las poses del fotograma. El vaivén lo marca `s.tiempo` (no corre en pausa), más rápido si
 * aprietas o si se está viniendo. En perrito el empuje mueve la cadera de él.
 */
export function poses3DDe(s: Estado, apretando: boolean): Poses3D {
  const v = vaiven(s.tiempo, apretando || s.fase === 'corrida' ? 'rapido' : 'firme');
  const base = fondo('firme');
  const env = base + (1 - base) * v;
  const corrida = s.fase === 'corrida';

  if (s.modo === 'perrito') {
    return {
      ella: { ...poseDeElla(PERRO_ELLA), apoyo: 1, cab: PERRO_ELLA.cab + env * 4 },
      el: poseDeEl({ ...PERRO_EL, dobla: (PERRO_EL.dobla ?? 0) + env * 6 }),
      caraElla: corrida ? 'rendido' : 'ojoscerrados',
      caraEl: corrida ? 'rendido' : 'ojoscerrados',
      empuje: env * 5,
    };
  }

  const p = posesDe(corrida ? 'garganta' : profundidadDe(nivelDe(s)), env);
  return {
    // arrodillada derecha: con apoyo se tumbaba en el piso
    ella: { ...poseDeElla(p.ella), apoyo: 0 },
    el: poseDeEl(p.el),
    caraElla: p.ella.cara ?? 'ojoscerrados',
    caraEl: corrida ? 'rendido' : 'embobado',
    empuje: env * 2,
  };
}

/** Dónde va cada uno, alrededor del centro del marco (x = 120). */
export function sitiosDe(s: Estado, empuje: number): { ellaX: number; otroX: number } {
  const acerca = s.modo === 'perrito' ? empuje : empuje * 0.4;
  return { ellaX: 120 - SEPARACION_M - acerca, otroX: 120 + SEPARACION_M - empuje };
}