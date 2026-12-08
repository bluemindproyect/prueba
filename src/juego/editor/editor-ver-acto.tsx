'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { mezclarExtras } from '../cuerpo3d/cuerpo-3d';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { AJUSTES as AJUSTES_BASE } from '../ajustes/ajustes';
import type { Ajustes, Ritmo } from '../ajustes/ajustes';
import { PIEL, PIEL_SOMBRA, ROPA_BIKINI, ROPA_DESNUDA } from '../chica/chica-cuerpo-ropa-y-poses';
import type { Pose, Ropa } from '../chica/chica-cuerpo-ropa-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import { ELLA_3D, articulaciones3D, dibujarCuerpo3D, hombre3D, poseDeEl, poseDeElla, ropaDeElla } from '../cuerpo3d/cuerpo-3d';
import { manchasSvg } from '../cuerpo3d/manchas';
import type { DondeManchas } from '../cuerpo3d/manchas';
import { LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import { PISO } from '../escenario/escenario-cuartos-medidas';
import { SC, SE, poner } from '../escenario/escenario-caminar';
import { cn } from '@/lib/cn';
import { Manijas, puntosDe } from './manijas-articulaciones';
import styles from './editor-panel.module.css';

/**
 * VER ACTO: los dos monos haciendo el acto completo con los valores que estás editando y, al
 * lado, los archivos que influyen en él. En cada instante se marcan en color las líneas que
 * están actuando (ropa en rosa, pose, tiempos, movimiento, cara, nivel) y la mona lleva una
 * etiqueta del mismo color; al tocarla te lleva a esa línea.
 *
 * Las coreografías imitan a las del juego (`animaciones/` y `escenas/escena-momento-intimo.tsx`).
 */

type ActoId = keyof Ajustes['actos'];
type RopaPaso = 'bikini' | 'topFuera' | 'desnuda' | 'vestido';

/* ---------- marcas: qué parte del código está actuando ---------- */

type TipoMarca = 'ropa' | 'pose' | 'tiempo' | 'mov' | 'cara' | 'nivel';
/** `archivo` es `variables` (el JSON del acto, a la izquierda de las pestañas) o una ruta dentro de `src/juego`. */
interface Busca {
  archivo: string;
  texto: string;
}
interface Marca {
  tipo: TipoMarca;
  texto: string;
  buscar: Busca[];
}

const COLOR: Record<TipoMarca, string> = {
  ropa: '#ff6fae',
  pose: '#f0b35a',
  tiempo: '#6fc3ee',
  mov: '#7fd99a',
  cara: '#b9a2f0',
  nivel: '#f08a5d',
};
const NOMBRE_TIPO: Record<TipoMarca, string> = { ropa: 'Ropa', pose: 'Pose', tiempo: 'Tiempo', mov: 'Movimiento', cara: 'Cara', nivel: 'Nivel' };
const VARS = 'variables';

/* ---------- lo que se dibuja ---------- */

interface Cuadro {
  ella: Pose;
  el: PoseChico;
  /** distancia entre los dos (px del escenario) */
  d: number;
  /** cuánto se corre cada uno hacia la izquierda (empuje) */
  ex?: number;
  ox?: number;
  /** cuánto baja ella (px) y cuánto se apoya en el piso (0 a 1) */
  sube?: number;
  apoyo?: number;
  caraElla?: string;
  caraEl: string;
  ropa: RopaPaso;
  desnudo: boolean;
  /** grados de mecerse */
  mece?: number;
  /** marcas extra que pone el movimiento (por ejemplo, la profundidad) */
  marcas?: Marca[];
  /** él se está viniendo */
  corrida?: boolean;
  /** lo que le dejó encima (se queda en los pasos siguientes) */
  manchas?: DondeManchas;
  /** ella de espaldas a él (en cuatro) */
  vuelta?: boolean;
}

/** Un tramo: llega al `cuadro` en `ir` segundos y se queda `quedarse`. */
interface Tramo {
  nombre: string;
  ir: number;
  quedarse: number;
  cuadro: Cuadro;
  mover?: (c: Cuadro, t: number) => Cuadro;
  /** siempre activas en este tramo */
  marcas: Marca[];
  /** activa mientras llega a la pose */
  tiempo?: Marca;
  /** activa mientras se queda moviéndose */
  mueve?: Marca;
}

interface Acto {
  archivos: string[];
  tramos: Tramo[];
  /** dónde buscar la cara de cada uno */
  cara: (id: string, quien: 'ella' | 'el') => Busca[];
  /** dónde buscar el cambio de ropa */
  ropa: Busca[];
}

const L = (a: number, b: number, t: number): number => a + (b - a) * t;
const C = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const suave = (t: number): number => {
  const x = C(t, 0, 1);
  return x * x * (3 - 2 * x);
};

function mezclaPose(a: Pose, b: Pose, t: number): Pose {
  const k = C(t, 0, 1);
  return {
    ...(k < 0.5 ? a : b),
    di: L(a.di, b.di, k),
    fi: L(a.fi, b.fi, k),
    dd: L(a.dd, b.dd, k),
    fd: L(a.fd, b.fd, k),
    inc: L(a.inc, b.inc, k),
    cab: L(a.cab, b.cab, k),
    sep: L(a.sep ?? 0, b.sep ?? 0, k),
    rod: L(a.rod ?? 0, b.rod ?? 0, k),
    baja: L(a.baja ?? 0, b.baja ?? 0, k),
    flex: L(a.flex ?? 0, b.flex ?? 0, k),
    ...mezclarExtras(a, b, k),
    inclinar: L(a.inclinar ?? 0, b.inclinar ?? 0, k),
    ladear: L(a.ladear ?? 0, b.ladear ?? 0, k),
  };
}
function mezclaChico(a: PoseChico, b: PoseChico, t: number): PoseChico {
  const k = C(t, 0, 1);
  return {
    izq: [L(a.izq[0], b.izq[0], k), L(a.izq[1], b.izq[1], k)],
    der: [L(a.der[0], b.der[0], k), L(a.der[1], b.der[1], k)],
    cab: L(a.cab ?? 0, b.cab ?? 0, k),
    inc: L(a.inc ?? 0, b.inc ?? 0, k),
    flex: L(a.flex ?? 0, b.flex ?? 0, k),
    sep: L(a.sep ?? 0, b.sep ?? 0, k),
    baja: L(a.baja ?? 0, b.baja ?? 0, k),
    ...mezclarExtras(a, b, k, 'el'),
    inclinar: L(a.inclinar ?? 0, b.inclinar ?? 0, k),
    ladear: L(a.ladear ?? 0, b.ladear ?? 0, k),
    pene: L(a.pene ?? 9, b.pene ?? 9, k),
    peneLado: L(a.peneLado ?? 0, b.peneLado ?? 0, k),
    peneLargo: L(a.peneLargo ?? 1, b.peneLargo ?? 1, k),
  };
}
function mezclaCuadro(a: Cuadro, b: Cuadro, t: number): Cuadro {
  const k = C(t, 0, 1);
  return {
    ...(k < 0.5 ? a : b),
    ella: mezclaPose(a.ella, b.ella, k),
    el: mezclaChico(a.el, b.el, k),
    d: L(a.d, b.d, k),
    ex: L(a.ex ?? 0, b.ex ?? 0, k),
    ox: L(a.ox ?? 0, b.ox ?? 0, k),
    sube: L(a.sube ?? 0, b.sube ?? 0, k),
    apoyo: L(a.apoyo ?? 0, b.apoyo ?? 0, k),
    mece: L(a.mece ?? 0, b.mece ?? 0, k),
  };
}

const v = (aj: Ajustes, acto: ActoId, n: string, d: number): number => {
  const x = aj.actos[acto].variables[n];
  return typeof x === 'number' && Number.isFinite(x) ? x : d;
};

/** El vaivén de la mamada: 0 arriba, 1 abajo (igual que `animacion-mamada.ts`). */
function vaiven(aj: Ajustes, t: number, r: Ritmo): number {
  const p = aj.actos.mamada.ritmo[r] || 1;
  const a = 0.5 + 0.5 * Math.sin((t / p) * Math.PI * 2 - Math.PI / 2);
  const b = 0.12 * Math.sin((t / p) * Math.PI * 4);
  return C(a + b, 0, 1);
}

/* =====================================================================
   COREOGRAFÍAS (con sus marcas)
   ===================================================================== */

const F = {
  abrazo: 'src/juego/animaciones/animacion-abrazo.ts',
  caminar: 'src/juego/escenario/escenario-caminar.tsx',
  carasAbrazo: 'src/juego/reacciones/reacciones-caras-abrazo.ts',
  mamada: 'src/juego/animaciones/animacion-mamada.ts',
  momento: 'src/juego/escenas/escena-momento-intimo.tsx',
  minijuego: 'src/juego/reacciones/reacciones-mamada.ts',
  escenaMamada: 'src/juego/escenas/escena-mamada.tsx',
  frases: 'src/juego/datos/frases-del-momento.ts',
  aSolas: 'src/juego/reacciones/reacciones-momento-a-solas.ts',
};

function coreografia(aj: Ajustes, acto: ActoId, r: Ritmo): Acto {
  const parada = aj.ella.poses[0];
  const parado: PoseChico = aj.el.parado;
  const pose = (id: string) => aj.ella.poses.find((p) => p.id === id) ?? parada;

  /** Marca de una pose del acto: su clave en el JSON y donde la usa el código. */
  const mPose = (quien: 'ella' | 'el', clave: string, nombre: string, archivos: string[]): Marca => ({
    tipo: 'pose',
    texto: `${quien === 'ella' ? '♀' : '♂'} ${nombre} (${clave})`,
    buscar: [{ archivo: VARS, texto: `"${clave}"` }, ...archivos.map((archivo) => ({ archivo, texto: clave }))],
  });
  /** Marca de una variable de tiempo o distancia. */
  const mVar = (tipo: TipoMarca, nombre: string, valor: number, archivos: string[], unidad = 's'): Marca => ({
    tipo,
    texto: `${nombre} = ${valor}${unidad}`,
    buscar: [{ archivo: VARS, texto: `"${nombre}"` }, ...archivos.map((archivo) => ({ archivo, texto: nombre }))],
  });

  if (acto === 'abrazo') {
    const A = aj.actos.abrazo;
    const V = (n: string, d: number) => v(aj, 'abrazo', n, d);
    const SEP = V('SEPARACION', 40);
    const MENEO = V('T_MENEO', 0.9) || 0.9;
    const meneo = (t: number) => (Math.sin((t / MENEO) * Math.PI * 2) + Math.sin((t / MENEO) * Math.PI * 4) * 0.35) * 1.7;
    const menear = (c: Cuadro, t: number): Cuadro => {
      const m = meneo(t);
      return { ...c, ella: { ...c.ella, inc: c.ella.inc + m, baja: (c.ella.baja ?? 0) + Math.abs(m) }, el: { ...c.el, inc: (c.el.inc ?? 0) + m * 0.6 } };
    };
    const mMeneo: Marca = { tipo: 'mov', texto: `Meneo de cadera cada ${MENEO}s`, buscar: [{ archivo: VARS, texto: '"T_MENEO"' }, { archivo: F.abrazo, texto: 'export function meneo' }, { archivo: F.abrazo, texto: 'T_MENEO' }] };
    const archivos = [F.abrazo, F.caminar];
    const base = { caraEl: 'enamorado', ropa: 'vestido' as const, desnudo: false };
    return {
      archivos: [F.abrazo, F.caminar, F.carasAbrazo],
      ropa: [],
      cara: (id, quien) => (quien === 'el' ? [{ archivo: F.carasAbrazo, texto: `'${id}'` }] : [{ archivo: VARS, texto: `"cara": "${id}"` }]),
      tramos: [
        { nombre: 'Se ven', ir: 0, quedarse: 0.5, cuadro: { ...base, ella: parada, el: parado, d: SEP * 2.2, caraElla: 'dulce', caraEl: 'sereno' }, marcas: [mVar('pose', 'SEPARACION', SEP, [F.abrazo, F.caminar], 'px')] },
        {
          nombre: 'Abre los brazos',
          ir: V('T_ABRIR', 0.5),
          quedarse: 0.1,
          cuadro: { ...base, ella: A.ella.ELLA_ABRE, el: A.el.EL_ABRE, d: SEP * 1.7 },
          marcas: [mPose('ella', 'ELLA_ABRE', A.ella.ELLA_ABRE.nombre, archivos), mPose('el', 'EL_ABRE', A.el.EL_ABRE.nombre, archivos)],
          tiempo: mVar('tiempo', 'T_ABRIR', V('T_ABRIR', 0.5), archivos),
        },
        {
          nombre: 'Cierra el abrazo',
          ir: V('T_CERRAR', 0.7),
          quedarse: 0.4,
          cuadro: { ...base, ella: A.ella.ELLA_ABRAZA, el: A.el.EL_ABRAZA, d: SEP },
          marcas: [mPose('ella', 'ELLA_ABRAZA', A.ella.ELLA_ABRAZA.nombre, archivos), mPose('el', 'EL_ABRAZA', A.el.EL_ABRAZA.nombre, archivos)],
          tiempo: mVar('tiempo', 'T_CERRAR', V('T_CERRAR', 0.7), [F.abrazo, F.caminar]),
        },
        {
          nombre: 'Pegados (nivel «pegado»)',
          ir: V('T_PEGAR', 0.5),
          quedarse: V('T_MANTENER', 2.6),
          cuadro: { ...base, ella: A.ella.ELLA_PEGADA, el: A.el.EL_PEGADO, d: SEP * 0.85 },
          mover: menear,
          marcas: [
            mPose('ella', 'ELLA_PEGADA', A.ella.ELLA_PEGADA.nombre, [F.abrazo]),
            mPose('el', 'EL_PEGADO', A.el.EL_PEGADO.nombre, [F.abrazo]),
            { tipo: 'nivel', texto: `Excitación ≥ ${V('NIVEL_PEGADO', 35)}`, buscar: [{ archivo: VARS, texto: '"NIVEL_PEGADO"' }, { archivo: F.abrazo, texto: 'NIVEL_PEGADO' }] },
          ],
          tiempo: mVar('tiempo', 'T_PEGAR', V('T_PEGAR', 0.5), [F.abrazo]),
          mueve: mMeneo,
        },
        {
          nombre: 'De espaldas (nivel «espaldas»)',
          ir: V('T_PEGAR', 0.5),
          quedarse: V('T_MANTENER', 2.6),
          cuadro: { ...base, ella: A.ella.ELLA_ESPALDAS, el: A.el.EL_DETRAS, d: SEP * 0.7 },
          mover: menear,
          marcas: [
            mPose('ella', 'ELLA_ESPALDAS', A.ella.ELLA_ESPALDAS.nombre, [F.abrazo]),
            mPose('el', 'EL_DETRAS', A.el.EL_DETRAS.nombre, [F.abrazo]),
            { tipo: 'nivel', texto: `Excitación ≥ ${V('NIVEL_ESPALDAS', 70)}`, buscar: [{ archivo: VARS, texto: '"NIVEL_ESPALDAS"' }, { archivo: F.abrazo, texto: 'NIVEL_ESPALDAS' }] },
          ],
          tiempo: mVar('tiempo', 'T_MANTENER', V('T_MANTENER', 2.6), archivos),
          mueve: mMeneo,
        },
        {
          nombre: 'Lo suelta',
          ir: V('T_SOLTAR', 0.8),
          quedarse: V('T_DESPUES', 2.4),
          cuadro: { ...base, ella: parada, el: parado, d: SEP * 2.2, caraElla: 'dulce', caraEl: 'feliz' },
          marcas: [mVar('tiempo', 'T_DESPUES', V('T_DESPUES', 2.4), archivos)],
          tiempo: mVar('tiempo', 'T_SOLTAR', V('T_SOLTAR', 0.8), archivos),
        },
      ],
    };
  }

  if (acto === 'mamada') {
    const M = aj.actos.mamada;
    const V = (n: string, d: number) => v(aj, 'mamada', n, d);
    const SEP = V('SEPARACION', 20);
    const abajo = V('Y_RODILLAS', 60) * SE;
    const HONDA = V('NIVEL_HONDA', 45);
    const GARGANTA = V('NIVEL_GARGANTA', 78);
    const TERMINA = C(V('TERMINA_EN', 100), 5, 100);
    // 9 s de 0 a 100 de excitación: se queda mamando hasta que llega a TERMINA_EN
    const DURA = Math.max(1, (9 * TERMINA) / 100);
    const fondo = M.fondo[r] ?? 0.4;
    const archivos = [F.mamada, F.momento];
    // arrodillada derecha, sin apoyo en el piso (eso es solo para el perrito)
    const base = { ropa: 'bikini' as const, desnudo: true, apoyo: 0, sube: abajo, d: SEP };
    const mDesnudo: Marca = { tipo: 'ropa', texto: 'Él sin ropa (mamando)', buscar: [{ archivo: F.momento, texto: 'const desnudoEl' }] };
    return {
      archivos: [F.mamada, F.momento, F.minijuego],
      ropa: [{ archivo: F.momento, texto: 'const desnudoEl' }],
      cara: (id, quien) =>
        quien === 'ella'
          ? [{ archivo: VARS, texto: `"${id}"` }, { archivo: F.mamada, texto: 'CARA_DE' }]
          : [{ archivo: F.momento, texto: `'${id}'` }],
      tramos: [
        { nombre: 'De pie', ir: 0, quedarse: 0.5, cuadro: { ...base, ella: parada, el: parado, d: SEP * 2.4, apoyo: 0, sube: 0, caraEl: 'nervioso' }, marcas: [mVar('pose', 'SEPARACION', SEP, [F.mamada, F.momento], 'px')] },
        {
          nombre: 'Se agacha',
          ir: V('T_BAJAR', 0.7) * 0.6,
          quedarse: 0,
          cuadro: { ...base, ella: M.ella.ELLA_BAJA, el: parado, sube: abajo * 0.5, caraEl: 'nervioso' },
          marcas: [mPose('ella', 'ELLA_BAJA', M.ella.ELLA_BAJA.nombre, archivos), mVar('pose', 'Y_RODILLAS', V('Y_RODILLAS', 60), archivos, 'px'), mDesnudo],
          tiempo: mVar('tiempo', 'T_BAJAR', V('T_BAJAR', 0.7), archivos),
        },
        {
          nombre: 'Manos en sus muslos',
          ir: V('T_BAJAR', 0.7) * 0.4,
          quedarse: 0.4,
          cuadro: { ...base, ella: M.ella.ELLA_AGACHA, el: M.el.EL_MANOS, caraEl: 'embobado' },
          marcas: [mPose('ella', 'ELLA_AGACHA', M.ella.ELLA_AGACHA.nombre, archivos), mPose('el', 'EL_MANOS', M.el.EL_MANOS.nombre, archivos)],
          tiempo: mVar('tiempo', 'T_BAJAR', V('T_BAJAR', 0.7), archivos),
        },
        {
          nombre: 'Mamando (sube la excitación)',
          ir: V('T_ABRIR', 0.35),
          quedarse: DURA,
          cuadro: { ...base, ella: M.ella.ELLA_MAMA, el: M.el.EL_MANOS, caraEl: 'embobado' },
          marcas: [mPose('ella', 'ELLA_MAMA', M.ella.ELLA_MAMA.nombre, [F.mamada]), mPose('ella', 'ELLA_HONDO', M.ella.ELLA_HONDO.nombre, [F.mamada])],
          tiempo: mVar('tiempo', 'T_ABRIR', V('T_ABRIR', 0.35), [F.mamada]),
          mueve: {
            tipo: 'mov',
            texto: `Vaivén ${r}: ${M.ritmo[r]}s, fondo ${fondo}`,
            buscar: [{ archivo: VARS, texto: '"ritmo"' }, { archivo: VARS, texto: '"fondo"' }, { archivo: F.mamada, texto: 'export function vaiven' }, { archivo: F.mamada, texto: 'export function posesDe' }, { archivo: F.momento, texto: 'vaivenM(' }],
          },
          mover: (c, t) => {
            const exc = (t / DURA) * TERMINA;
            const prof = exc >= GARGANTA ? 'garganta' : exc >= HONDA ? 'honda' : 'suave';
            const env = fondo + (1 - fondo) * vaiven(aj, t, r);
            const k = prof === 'garganta' ? 0.45 + env * 0.55 : prof === 'honda' ? 0.2 + env * 0.65 : env * 0.5;
            const elClaves = prof === 'garganta' ? ['EL_CABEZA', 'EL_AGUANTA'] : prof === 'honda' ? ['EL_AGARRA', 'EL_CABEZA'] : ['EL_MANOS', 'EL_AGARRA'];
            const elK = prof === 'garganta' ? 0.3 + env * 0.55 : prof === 'honda' ? 0.25 + env * 0.6 : 0.3 + env * 0.5;
            const el = mezclaChico(M.el[elClaves[0]], M.el[elClaves[1]], elK);
            const nivel: Marca = {
              tipo: 'nivel',
              texto: `Profundidad: ${prof} (excitación ${Math.round(exc)})`,
              buscar: [
                { archivo: VARS, texto: prof === 'garganta' ? '"NIVEL_GARGANTA"' : '"NIVEL_HONDA"' },
                { archivo: F.mamada, texto: 'export function profundidadDe' },
                { archivo: F.mamada, texto: `profundidad === '${prof}'` },
              ],
            };
            return {
              ...c,
              ella: mezclaPose(M.ella.ELLA_MAMA, M.ella.ELLA_HONDO, k),
              el,
              caraElla: M.caras[prof],
              caraEl: prof === 'garganta' ? 'rendido' : 'embobado',
              marcas: [nivel, mPose('el', elClaves[0], M.el[elClaves[0]].nombre, [F.mamada]), mPose('el', elClaves[1], M.el[elClaves[1]].nombre, [F.mamada])],
            };
          },
        },
        {
          nombre: `Él termina (al ${TERMINA}% de excitación)`,
          ir: 0.3,
          quedarse: Math.max(1.2, v(aj, 'minijuego', 'CORRIDA_MIN', 0.9) + 1),
          cuadro: { ...base, ella: M.ella.ELLA_HONDO, el: M.el.EL_AGUANTA, caraElla: M.caras.garganta, caraEl: 'rendido', corrida: true, manchas: 'cara' },
          marcas: [
            { tipo: 'nivel', texto: `Termina al ${TERMINA}%`, buscar: [{ archivo: VARS, texto: '"TERMINA_EN"' }, { archivo: F.minijuego, texto: 'TERMINA' }, { archivo: F.minijuego, texto: "fase: 'corrida'" }] },
            mPose('ella', 'ELLA_HONDO', M.ella.ELLA_HONDO.nombre, [F.mamada]),
            mPose('el', 'EL_AGUANTA', M.el.EL_AGUANTA.nombre, [F.mamada]),
          ],
        },
        {
          nombre: 'Sale a respirar',
          ir: V('T_SALIR', 0.6),
          quedarse: 0.8,
          cuadro: { ...base, ella: M.ella.ELLA_SALE, el: M.el.EL_AGARRA, caraEl: 'rendido', manchas: 'cara' },
          marcas: [mPose('ella', 'ELLA_SALE', M.ella.ELLA_SALE.nombre, [F.mamada])],
          tiempo: mVar('tiempo', 'T_SALIR', V('T_SALIR', 0.6), [F.mamada]),
        },
        {
          nombre: 'Traga',
          ir: V('T_TRAGAR', 0.9),
          quedarse: V('T_LIMPIAR', 1.8),
          cuadro: { ...base, ella: M.ella.ELLA_TRAGA, el: M.el.EL_MANOS, caraEl: 'rendido', manchas: 'cara' },
          marcas: [mPose('ella', 'ELLA_TRAGA', M.ella.ELLA_TRAGA.nombre, archivos), mVar('tiempo', 'T_LIMPIAR', V('T_LIMPIAR', 1.8), [F.mamada])],
          tiempo: mVar('tiempo', 'T_TRAGAR', V('T_TRAGAR', 0.9), [F.mamada]),
        },
        { nombre: 'Se levanta', ir: 0.9, quedarse: 0.8, cuadro: { ...base, ella: parada, el: parado, d: SEP * 2.4, apoyo: 0, sube: 0, caraElla: 'alivio', caraEl: 'embobado', manchas: 'cara' }, marcas: [] },
      ],
    };
  }

  if (acto === 'momento') {
    const MO = aj.actos.momento;
    const mecer = MO.mecer[r] || 2.6;
    const empuje = MO.empuje[r] || 6;
    const mece = (c: Cuadro, t: number): Cuadro => ({ ...c, mece: Math.sin((t / mecer) * Math.PI * 2) * 1.6 });
    const SEPP = v(aj, 'momento', 'SEPARACION_PERRITO', 22);
    const mMecer: Marca = { tipo: 'mov', texto: `Se mecen cada ${mecer}s (${r})`, buscar: [{ archivo: VARS, texto: '"mecer"' }, { archivo: F.momento, texto: 'MECER' }] };
    const fuertes = MO.posesFuertes.map(pose);
    return {
      archivos: [F.momento, F.frases, F.aSolas],
      ropa: [
        { archivo: F.momento, texto: 'const ropa = ropaDe' },
        { archivo: F.momento, texto: 'const ropaElla = ' },
        { archivo: F.momento, texto: 'const desnudoEl' },
        { archivo: F.momento, texto: 'ROPA_TOP_FUERA' },
        { archivo: F.momento, texto: 'const tramo: Tramo' },
        { archivo: F.frases, texto: 'export const ropaDe' },
      ],
      cara: (id, quien) => [{ archivo: F.momento, texto: `'${id}'` }, ...(quien === 'ella' ? [{ archivo: F.momento, texto: 'const caraElla =' }] : [{ archivo: F.momento, texto: 'const caraOtro =' }])],
      tramos: [
        {
          nombre: 'Se acercan',
          ir: 0,
          quedarse: 1.2,
          cuadro: { ella: pose(MO.poseCerca), el: parado, d: 76, caraElla: 'nervios', caraEl: 'nervioso', ropa: 'bikini', desnudo: false },
          marcas: [{ tipo: 'pose', texto: `♀ ${pose(MO.poseCerca).nombre} (poseCerca)`, buscar: [{ archivo: VARS, texto: '"poseCerca"' }, { archivo: F.momento, texto: 'CERCA' }] }],
        },
        {
          nombre: 'Abrazo',
          ir: 0.8,
          quedarse: 2,
          cuadro: { ella: MO.ella.ABRAZO, el: MO.el.ABRAZO_EL, d: 40, caraElla: 'deseoella', caraEl: 'embobado', ropa: 'bikini', desnudo: false },
          mover: mece,
          marcas: [mPose('ella', 'ABRAZO', MO.ella.ABRAZO.nombre, [F.momento]), mPose('el', 'ABRAZO_EL', MO.el.ABRAZO_EL.nombre, [F.momento])],
          mueve: mMecer,
        },
        {
          nombre: 'Beso',
          ir: 0.6,
          quedarse: 2,
          cuadro: { ella: MO.ella.BESO, el: MO.el.BESO_EL, d: 34, caraElla: 'deseoella', caraEl: 'embobado', ropa: 'topFuera', desnudo: true },
          mover: mece,
          marcas: [mPose('ella', 'BESO', MO.ella.BESO.nombre, [F.momento]), mPose('el', 'BESO_EL', MO.el.BESO_EL.nombre, [F.momento])],
          mueve: mMecer,
        },
        ...fuertes.map(
          (p, i): Tramo => ({
            nombre: `Postura fuerte ${i + 1}: ${p.nombre}`,
            ir: 0.6,
            quedarse: 2.4,
            cuadro: { ella: p, el: i % 2 === 0 ? MO.el.DETRAS_EL : MO.el.ENCIMA_EL, d: 28, caraElla: 'ojoscerrados', caraEl: 'rendido', ropa: 'desnuda', desnudo: true },
            mover: mece,
            marcas: [
              { tipo: 'pose', texto: `♀ ${p.nombre} (posesFuertes)`, buscar: [{ archivo: VARS, texto: '"posesFuertes"' }, { archivo: VARS, texto: `"${p.id}"` }, { archivo: F.momento, texto: 'FUERTES' }] },
              i % 2 === 0 ? mPose('el', 'DETRAS_EL', MO.el.DETRAS_EL.nombre, [F.momento]) : mPose('el', 'ENCIMA_EL', MO.el.ENCIMA_EL.nombre, [F.momento]),
            ],
            mueve: mMecer,
          }),
        ),
        {
          nombre: 'De perrito',
          ir: 1.2,
          quedarse: 6,
          cuadro: { ella: MO.ella.PERRO_ELLA, el: MO.el.PERRO_EL, d: SEPP, apoyo: 1, caraElla: 'ojoscerrados', caraEl: 'rendido', ropa: 'desnuda', desnudo: true, vuelta: true },
          mover: (c, t) => {
            const vv = Math.sin(t * empuje);
            return { ...c, d: SEPP + vv * 2.4, ex: vv * 1.6, ox: vv * 3.2 };
          },
          marcas: [
            mPose('ella', 'PERRO_ELLA', MO.ella.PERRO_ELLA.nombre, [F.momento]),
            mPose('el', 'PERRO_EL', MO.el.PERRO_EL.nombre, [F.momento]),
            { tipo: 'nivel', texto: 'Excitación ≥ 62 → perrito', buscar: [{ archivo: F.momento, texto: 'const perrito =' }, { archivo: F.momento, texto: 'const apoyoElla' }] },
          ],
          mueve: { tipo: 'mov', texto: `Empuje ${empuje} rad/s (${r})`, buscar: [{ archivo: VARS, texto: '"empuje"' }, { archivo: F.momento, texto: 'EMPUJE' }, { archivo: F.momento, texto: 'const ellaX' }, { archivo: F.momento, texto: 'const otroX' }] },
        },
        {
          nombre: `Él termina (excitación ${v(aj, 'momento', 'TERMINA_EN', 100)})`,
          ir: 0.4,
          quedarse: v(aj, 'momento', 'ACABA_TRAS', 0) > 0 ? v(aj, 'momento', 'ACABA_TRAS', 0) : 2.2,
          cuadro: { ella: MO.ella.PERRO_ELLA, el: MO.el.PERRO_EL, d: SEPP, apoyo: 1, caraElla: 'orgasmo', caraEl: 'rendido', ropa: 'desnuda', desnudo: true, corrida: true, manchas: 'espalda', vuelta: true },
          marcas: [
            { tipo: 'nivel', texto: `Termina en ${v(aj, 'momento', 'TERMINA_EN', 100)}`, buscar: [{ archivo: VARS, texto: '"TERMINA_EN"' }, { archivo: F.momento, texto: 'TERMINA_EN' }, { archivo: F.momento, texto: 'const corrida =' }] },
            { tipo: 'tiempo', texto: `Se cierra sola tras ${v(aj, 'momento', 'ACABA_TRAS', 0)}s (0 = tú)`, buscar: [{ archivo: VARS, texto: '"ACABA_TRAS"' }, { archivo: F.momento, texto: 'ACABA_TRAS' }] },
          ],
        },
        {
          nombre: 'Como si nada',
          ir: 0.9,
          quedarse: 1.5,
          cuadro: { ella: pose(MO.poseComoSiNada), el: parado, d: 68, caraElla: 'dulce', caraEl: 'avergonzado', ropa: 'desnuda', desnudo: true, manchas: 'espalda' },
          marcas: [{ tipo: 'pose', texto: `♀ ${pose(MO.poseComoSiNada).nombre} (poseComoSiNada)`, buscar: [{ archivo: VARS, texto: '"poseComoSiNada"' }, { archivo: F.momento, texto: 'COMO_SI_NADA' }] }],
        },
      ],
    };
  }

  // minijuego: perrito con el vaivén del minijuego
  const MJ = aj.actos.minijuego;
  const SEPM = v(aj, 'minijuego', 'SEPARACION_M', 21);
  const fondo = aj.actos.mamada.fondo[r] ?? 0.4;
  return {
    archivos: [F.minijuego, F.escenaMamada, F.mamada],
    ropa: [],
    cara: (id) => [{ archivo: F.minijuego, texto: `'${id}'` }],
    tramos: [
      {
        nombre: 'Perrito (minijuego)',
        ir: 0,
        quedarse: 8,
        cuadro: { ella: MJ.ella.PERRO_ELLA, el: MJ.el.PERRO_EL, d: SEPM, apoyo: 1, caraElla: 'ojoscerrados', caraEl: 'ojoscerrados', ropa: 'desnuda', desnudo: true, vuelta: true },
        mover: (c, t) => {
          const env = fondo + (1 - fondo) * vaiven(aj, t, r);
          const emp = env * 5;
          return { ...c, ella: { ...c.ella, cab: MJ.ella.PERRO_ELLA.cab + env * 4 }, el: { ...c.el, dobla: (MJ.el.PERRO_EL.dobla ?? 0) + env * 6 }, ex: emp, ox: emp };
        },
        marcas: [
          mPose('ella', 'PERRO_ELLA', MJ.ella.PERRO_ELLA.nombre, [F.minijuego]),
          mPose('el', 'PERRO_EL', MJ.el.PERRO_EL.nombre, [F.minijuego]),
          mVar('pose', 'SEPARACION_M', SEPM, [F.minijuego], 'px'),
        ],
        mueve: { tipo: 'mov', texto: `Vaivén ${r} (empuje)`, buscar: [{ archivo: F.minijuego, texto: 'export function poses3DDe' }, { archivo: F.minijuego, texto: "s.modo === 'perrito'" }, { archivo: F.mamada, texto: 'export function vaiven' }] },
      },
      {
        nombre: 'Él termina',
        ir: 0.3,
        quedarse: Math.max(1.4, v(aj, 'minijuego', 'CORRIDA_MIN', 0.9) + 1),
        cuadro: { ella: MJ.ella.PERRO_ELLA, el: MJ.el.PERRO_EL, d: SEPM, apoyo: 1, caraElla: 'orgasmo', caraEl: 'rendido', ropa: 'desnuda', desnudo: true, vuelta: true, corrida: true, manchas: 'espalda' },
        marcas: [{ tipo: 'nivel', texto: 'Llega a la carga', buscar: [{ archivo: VARS, texto: '"META_BASE"' }, { archivo: F.minijuego, texto: 'TERMINA' }, { archivo: F.minijuego, texto: "fase: 'corrida'" }] }],
      },
    ],
  };
}

/** El cuadro en el segundo `t`, en qué tramo va y si está llegando (ir) o quieto. */
function cuadroEn(tramos: Tramo[], t: number): { cuadro: Cuadro; i: number; llegando: boolean; desdeTramo: number } {
  let desde = tramos[0].cuadro;
  let t0 = 0;
  for (let i = 0; i < tramos.length; i++) {
    const tr = tramos[i];
    const fin = t0 + tr.ir + tr.quedarse;
    if (t < fin || i === tramos.length - 1) {
      const dt = t - t0;
      if (dt < tr.ir) return { cuadro: mezclaCuadro(desde, tr.cuadro, suave(dt / tr.ir)), i, llegando: true, desdeTramo: dt };
      const quieto = Math.min(dt - tr.ir, tr.quedarse);
      return { cuadro: tr.mover ? tr.mover(tr.cuadro, quieto) : tr.cuadro, i, llegando: false, desdeTramo: dt };
    }
    desde = tr.mover ? tr.mover(tr.cuadro, tr.quedarse) : tr.cuadro;
    t0 = fin;
  }
  return { cuadro: tramos[0].cuadro, i: 0, llegando: false, desdeTramo: 0 };
}
type Ruta = (string | number)[];

/** Dónde vive en `ajustes.json` el objeto de pose `obj` (se busca por identidad: las coreografías usan los mismos objetos). */
function rutaDe(aj: Ajustes, obj: unknown): Ruta | null {
  const i = aj.ella.poses.indexOf(obj as Pose);
  if (i >= 0) return ['ella', 'poses', i];
  if (obj === aj.el.parado) return ['el', 'parado'];
  for (const [id, a] of Object.entries(aj.actos) as [string, Ajustes['actos'][ActoId]][]) {
    for (const lado of ['ella', 'el'] as const) for (const [k, p] of Object.entries(a[lado])) if (p === obj) return ['actos', id, lado, k];
  }
  for (const [k, p] of Object.entries(aj.actos.momento.reaccionesEl)) if (p === obj) return ['actos', 'momento', 'reaccionesEl', k];
  return null;
}
/** Segundo en que el tramo `i` ya llegó a su pose. */
const llegadaDe = (tramos: Tramo[], i: number): number => tramos.slice(0, i).reduce((s, x) => s + x.ir + x.quedarse, 0) + tramos[i].ir;

const duracion = (tramos: Tramo[]): number => tramos.reduce((s, x) => s + x.ir + x.quedarse, 0);

const ROPA_TOP_FUERA: Ropa = { ...ROPA_BIKINI, vestido: PIEL, sombra: PIEL_SOMBRA };
const ROPA_VESTIDO: Ropa = { vestido: '#d4748a', sombra: '#b95a72', zapatos: '#f4efe6' };
const ROPA_DE: Record<RopaPaso, Ropa> = { bikini: ROPA_BIKINI, topFuera: ROPA_TOP_FUERA, desnuda: ROPA_DESNUDA, vestido: ROPA_VESTIDO };
const ROPA_TEXTO: Record<RopaPaso, string> = { bikini: 'Bikini', topFuera: 'Se quita el top', desnuda: 'Se queda desnuda', vestido: 'Vestido' };

/** Posturas rápidas de todo el cuerpo: [nombre, inclinar, ladear]. */
export const POSTURAS: [string, number, number][] = [
  ['🧍 De pie', 0, 0],
  ['🛌 Boca arriba', -90, 0],
  ['⬇ Boca abajo', 90, 0],
  ['↪ De lado', 0, 90],
  ['↩ Al otro lado', 0, -90],
];

const ACTOS_LISTA: { id: ActoId; nombre: string }[] = [
  { id: 'abrazo', nombre: '🤍 Abrazo' },
  { id: 'mamada', nombre: '🧎‍♀️ Mamada' },
  { id: 'momento', nombre: '🔥 Momento a solas' },
  { id: 'minijuego', nombre: '🐾 Perrito (minijuego)' },
];

/* =====================================================================
   EDITOR DE CÓDIGO CON LÍNEAS MARCADAS
   ===================================================================== */

const ALTO_LINEA = 20;
const SIN_LINEAS: Map<number, string[]> = new Map();

/** memo: solo se vuelve a dibujar si cambia el texto, lo marcado o el foco (no en cada cuadro de la animación). */
const CodigoMarcado = memo(function CodigoMarcado({
  texto,
  onCambio,
  lineas,
  foco,
  malo,
}: {
  texto: string;
  onCambio: (t: string) => void;
  /** línea (desde 0) → colores que la marcan */
  lineas: Map<number, string[]>;
  /** línea a la que hay que llevar la vista */
  foco: { linea: number; n: number } | null;
  malo?: boolean;
}) {
  const area = useRef<HTMLTextAreaElement>(null);
  const fondo = useRef<HTMLDivElement>(null);
  const numeros = useRef<HTMLDivElement>(null);
  const total = useMemo(() => texto.split('\n').length, [texto]);

  const sincronizar = () => {
    const a = area.current;
    if (!a) return;
    const y = `translateY(${-a.scrollTop}px)`;
    if (fondo.current) fondo.current.style.transform = y;
    if (numeros.current) numeros.current.style.transform = y;
  };

  useEffect(() => {
    const a = area.current;
    if (!a || !foco) return;
    const destino = Math.max(0, foco.linea * ALTO_LINEA - a.clientHeight / 3);
    a.scrollTo({ top: destino, behavior: 'smooth' });
  }, [foco]);

  const tecla = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const el = e.currentTarget;
    const { selectionStart: a, selectionEnd: b } = el;
    onCambio(`${texto.slice(0, a)}  ${texto.slice(b)}`);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = a + 2;
    });
  };

  return (
    <div className={cn(styles.codigoCaja, malo && styles.malo)}>
      <div className={styles.numeros} aria-hidden>
        <div ref={numeros}>
          {Array.from({ length: total }, (_, i) => (
            <div key={i} className={styles.numero} style={lineas.has(i) ? { color: lineas.get(i)![0], fontWeight: 700 } : undefined}>
              {i + 1}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.fondoLineas} aria-hidden>
        <div ref={fondo}>
          {Array.from({ length: total }, (_, i) => {
            const cs = lineas.get(i);
            return (
              <div
                key={i}
                className={styles.lineaFondo}
                style={cs ? { background: cs.length > 1 ? `linear-gradient(90deg, ${cs.map((c, j) => `${c}55 ${(j / cs.length) * 100}%, ${c}55 ${((j + 1) / cs.length) * 100}%`).join(', ')})` : `${cs[0]}44`, boxShadow: `inset 3px 0 0 ${cs[0]}` } : undefined}
              />
            );
          })}
        </div>
      </div>
      <textarea ref={area} className={styles.codigoArea} spellCheck={false} wrap="off" value={texto} onChange={(e) => onCambio(e.target.value)} onScroll={sincronizar} onKeyDown={tecla} />
    </div>
  );
});

/* =====================================================================
   LA VISTA
   ===================================================================== */

interface ArchivoAbierto {
  original: string;
  texto: string;
}

export function VerActo({
  aj,
  gesto,
  onActo,
  onPoner,
}: {
  aj: Ajustes;
  gesto: (id: string | undefined, quien: 'ella' | 'otro') => Gesto;
  onActo: (acto: ActoId, datos: unknown) => void;
  /** cambia un valor de ajustes.json (lo usan las manijas de las articulaciones) */
  onPoner: (ruta: Ruta, valor: unknown) => void;
}) {
  const [editarPose, setEditarPose] = useState(false);
  const [acto, setActo] = useState<ActoId>('abrazo');
  const [ritmo, setRitmo] = useState<Ritmo>('firme');
  const [vel, setVel] = useState(1);
  const [repetir, setRepetir] = useState(true);
  const [seguir, setSeguir] = useState(true);
  const [t, setT] = useState(0);
  const [tocando, setTocando] = useState(false);
  const [tab, setTab] = useState<string>(VARS);
  const [archivos, setArchivos] = useState<Record<string, ArchivoAbierto>>({});
  const [avisoArchivo, setAvisoArchivo] = useState<string | null>(null);

  // Si el JSON quedó sin alguna pose, no se rompe: avisa y sigue con lo último que servía.
  const ultimoBueno = useRef<Acto | null>(null);
  const [datos, fallo] = useMemo((): [Acto, string | null] => {
    try {
      const a = coreografia(aj, acto, ritmo);
      for (const x of a.tramos) {
        if (!x.cuadro.ella || !x.cuadro.el) throw new Error(`falta una pose en «${x.nombre}»`);
        poseDeElla(x.cuadro.ella);
        poseDeEl(x.cuadro.el);
      }
      return [a, null];
    } catch (err) {
      return [ultimoBueno.current ?? coreografia(AJUSTES_BASE, acto, ritmo), err instanceof Error ? err.message : String(err)];
    }
  }, [aj, acto, ritmo]);
  if (!fallo) ultimoBueno.current = datos;
  const tramos = datos.tramos;
  const total = duracion(tramos);

  // reloj
  const ref = useRef({ total, repetir, vel });
  ref.current = { total, repetir, vel };
  useEffect(() => {
    if (!tocando) return;
    let previo = performance.now();
    let id = 0;
    const paso = (ahora: number) => {
      const dt = ((ahora - previo) / 1000) * ref.current.vel;
      previo = ahora;
      setT((x) => {
        const n = x + dt;
        if (n < ref.current.total) return n;
        return ref.current.repetir ? 0 : ref.current.total;
      });
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [tocando]);
  useEffect(() => {
    if (tocando && !repetir && t >= total) setTocando(false);
  }, [t, total, tocando, repetir]);

  // carga los archivos del acto
  useEffect(() => {
    for (const rel of datos.archivos) {
      if (archivos[rel]) continue;
      fetch(`/api/editor?archivo=${encodeURIComponent(rel)}`, { cache: 'no-store' })
        .then((r) => r.json() as Promise<{ contenido?: string; error?: string }>)
        .then((j) => {
          if (j.contenido === undefined) return setAvisoArchivo(j.error ?? `No se pudo abrir ${rel}`);
          setArchivos((a) => (a[rel] ? a : { ...a, [rel]: { original: j.contenido!, texto: j.contenido! } }));
        })
        .catch(() => setAvisoArchivo('Los archivos solo se pueden ver con pnpm dev.'));
    }
  }, [datos.archivos, archivos]);

  const elegir = (a: ActoId) => {
    setActo(a);
    setT(0);
    setTab(VARS);
    setTocando(true);
  };

  // el JSON del acto (se aplica en vivo mientras sea JSON válido)
  const actual = JSON.stringify(aj.actos[acto], null, 2);
  const [texto, setTexto] = useState(actual);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setTexto((viejo) => {
      try {
        if (JSON.stringify(JSON.parse(viejo)) === JSON.stringify(JSON.parse(actual))) return viejo;
      } catch {
        /* texto a medias */
      }
      return actual;
    });
    setError(null);
  }, [actual]);
  useEffect(() => {
    setTexto(JSON.stringify(aj.actos[acto], null, 2));
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acto]);

  const cambiarJson = (nuevo: string) => {
    setTexto(nuevo);
    try {
      const d = JSON.parse(nuevo) as unknown;
      setError(null);
      onActo(acto, d);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'JSON inválido');
    }
  };

  /* ---------- el instante ---------- */

  const tt = Math.min(t, total);
  const instante = cuadroEn(tramos, tt);
  const { i, desdeTramo } = instante;
  // Moviendo articulaciones: se congela en la pose exacta del paso (sin vaivén) para que lo que mueves sea lo que se guarda.
  const llegando = editarPose ? false : instante.llegando;
  const c = editarPose ? { ...tramos[i].cuadro, marcas: instante.cuadro.marcas } : instante.cuadro;
  const rutaElla = editarPose ? rutaDe(aj, tramos[i].cuadro.ella) : null;
  const rutaEl = editarPose ? rutaDe(aj, tramos[i].cuadro.el) : null;
  const irAPaso = (k: number) => setT(llegadaDe(tramos, Math.max(0, Math.min(tramos.length - 1, k))) + 0.001);
  const tramo = tramos[i];
  const ropaAntes = i > 0 ? tramos[i - 1].cuadro.ropa : tramos[0].cuadro.ropa;
  const desnudoAntes = i > 0 ? tramos[i - 1].cuadro.desnudo : tramos[0].cuadro.desnudo;

  const marcas: Marca[] = [...tramo.marcas, ...(c.marcas ?? [])];
  if (llegando && tramo.tiempo) marcas.push(tramo.tiempo);
  if (!llegando && tramo.mueve) marcas.push(tramo.mueve);
  if ((c.ropa !== ropaAntes || c.desnudo !== desnudoAntes) && datos.ropa.length) {
    marcas.unshift({ tipo: 'ropa', texto: c.ropa !== ropaAntes ? `👙 ${ROPA_TEXTO[c.ropa]}` : '👕 Él se desnuda', buscar: datos.ropa });
  }
  const caraElla = c.caraElla ?? c.ella.cara;
  marcas.push({ tipo: 'cara', texto: `♀ cara: ${caraElla}`, buscar: datos.cara(caraElla, 'ella') });
  marcas.push({ tipo: 'cara', texto: `♂ cara: ${c.caraEl}`, buscar: datos.cara(c.caraEl, 'el') });

  /** Las líneas marcadas de cada archivo (incluye `variables`). */
  const textoDe = useCallback((rel: string) => (rel === VARS ? texto : archivos[rel]?.texto ?? ''), [texto, archivos]);
  const lineasPorArchivo = useMemo(() => {
    const out = new Map<string, Map<number, string[]>>();
    const cache = new Map<string, string[]>();
    for (const m of marcas) {
      for (const b of m.buscar) {
        let ls = cache.get(b.archivo);
        if (!ls) {
          ls = textoDe(b.archivo).split('\n');
          cache.set(b.archivo, ls);
        }
        let mapa = out.get(b.archivo);
        if (!mapa) out.set(b.archivo, (mapa = new Map()));
        ls.forEach((l, n) => {
          if (!l.includes(b.texto)) return;
          const cs = mapa!.get(n) ?? [];
          if (!cs.includes(COLOR[m.tipo])) mapa!.set(n, [...cs, COLOR[m.tipo]]);
        });
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(marcas.map((m) => [m.tipo, m.buscar])), textoDe]);

  // A dónde llevar la vista: la primera línea marcada de la pestaña abierta (cuando cambia lo marcado).
  const [foco, setFoco] = useState<{ linea: number; n: number } | null>(null);
  const clave = `${tab}|${[...(lineasPorArchivo.get(tab)?.keys() ?? [])].join(',')}`;
  const claveRef = useRef('');
  useEffect(() => {
    if (!seguir || clave === claveRef.current) return;
    claveRef.current = clave;
    const ls = [...(lineasPorArchivo.get(tab)?.keys() ?? [])].sort((a, b) => a - b);
    if (ls.length) setFoco((f) => ({ linea: ls[0], n: (f?.n ?? 0) + 1 }));
  }, [clave, seguir, tab, lineasPorArchivo]);

  /** Toca una etiqueta: abre el archivo donde está y lleva la vista a esa línea. */
  const irAMarca = (m: Marca) => {
    setTocando(false);
    const prefiere = [...m.buscar].sort((a, b) => (a.archivo === VARS ? 1 : 0) - (b.archivo === VARS ? 1 : 0));
    for (const b of prefiere) {
      const n = textoDe(b.archivo).split('\n').findIndex((l) => l.includes(b.texto));
      if (n >= 0) {
        setTab(b.archivo);
        claveRef.current = '';
        setFoco((f) => ({ linea: n, n: (f?.n ?? 0) + 1 }));
        return;
      }
    }
  };

  const guardarArchivo = async (rel: string) => {
    const a = archivos[rel];
    if (!a) return;
    const r = await fetch('/api/editor', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ archivo: rel, contenido: a.texto }) });
    const j = (await r.json()) as { ok?: boolean; error?: string };
    if (!r.ok || !j.ok) return setAvisoArchivo(`No se guardó: ${j.error ?? r.status}`);
    setArchivos((x) => ({ ...x, [rel]: { original: a.texto, texto: a.texto } }));
    setAvisoArchivo(`Guardado ${rel.replace('src/juego/', '')}. El juego ya lo usa (copia del anterior en .respaldos/).`);
  };

  // Función estable para el editor (así el memo no se rompe en cada cuadro).
  const cambioRef = useRef<(nuevo: string) => void>(() => undefined);
  cambioRef.current = (nuevo) => (tab === VARS ? cambiarJson(nuevo) : setArchivos((x) => ({ ...x, [tab]: { ...x[tab], texto: nuevo } })));
  const onCambioCodigo = useCallback((nuevo: string) => cambioRef.current(nuevo), []);

  /* ---------- dibujo ---------- */

  const giro = acto === 'minijuego' ? v(aj, 'minijuego', 'GIRO_M', 60) : v(aj, 'momento', 'GIRO', 62);
  const elev = acto === 'minijuego' ? v(aj, 'minijuego', 'ELEV_M', 8) : v(aj, 'momento', 'ELEV', 7);
  const centro = 200;
  const ellaX = centro - c.d / 2 - (c.ex ?? 0);
  const otroX = centro + c.d / 2 - (c.ox ?? 0);
  const giroElla = c.vuelta ? giro + 180 : giro;
  const pose3Ella = { ...poseDeElla(c.ella), apoyo: c.apoyo ?? 0 };
  const svgElla = dibujarCuerpo3D(ELLA_3D, pose3Ella, { gesto: gesto(caraElla, 'ella'), uid: 'va-e', giro: giroElla, elev, ropaElla: ropaDeElla(ROPA_DE[c.ropa], PIEL) });
  // las manchas van apareciendo mientras se viene y luego se quedan
  const svgManchas = c.manchas ? manchasSvg(articulaciones3D(ELLA_3D, pose3Ella, giroElla, elev), c.manchas, c.corrida && !editarPose ? Math.min(1, desdeTramo / Math.max(0.3, tramo.ir + tramo.quedarse * 0.8)) : 1) : '';
  const svgEl = dibujarCuerpo3D(hombre3D(LOOK_EL), poseDeEl(c.el), {
    gesto: gesto(c.caraEl, 'otro'),
    uid: 'va-h',
    giro: -giro,
    elev,
    ropaEl: c.desnudo ? null : { arriba: LOOK_EL.ropa, abajo: LOOK_EL.pantalon, zapatos: '#2a2320' },
  });
  // En la mamada: él detrás, ella encima y luego solo sus brazos (las manos sobre la cabeza de ella).
  const mamada = acto === 'mamada';
  const svgBrazos = mamada
    ? dibujarCuerpo3D(hombre3D(LOOK_EL), poseDeEl(c.el), { gesto: gesto(c.caraEl, 'otro'), uid: 'va-hb', giro: -giro, elev, ropaEl: c.desnudo ? null : { arriba: LOOK_EL.ropa, abajo: LOOK_EL.pantalon, zapatos: '#2a2320' }, soloBrazos: true })
    : '';

  // etiquetas sobre la mona (en unidades del SVG)
  const x0 = centro - 120;
  const y0 = PISO - 245;
  const etiquetas = marcas.slice(0, 7);
  const anchoEt = (s: string) => Math.min(112, s.length * 3.3 + 9);
  const cabezaElla = { x: ellaX, y: PISO - 437 * SE + 40 + (c.sube ?? 0) };

  const pestanas = [VARS, ...datos.archivos];
  const nombreArchivo = (rel: string) => (rel === VARS ? `📋 Variables · ${acto}` : rel.split('/').pop() ?? rel);

  return (
    <div className={styles.verActo}>
      <div className={styles.escenario}>
        <div className={styles.chips}>
          {ACTOS_LISTA.map((a) => (
            <button key={a.id} type="button" className={cn(styles.chip, acto === a.id && styles.chipOn)} onClick={() => elegir(a.id)}>
              {a.nombre}
            </button>
          ))}
        </div>

        <svg viewBox={`${x0} ${y0} 240 260`} className={styles.escena} role="img" aria-label={`Animación: ${aj.actos[acto].nombre}`}>
          <rect x={x0} y={PISO} width="240" height="20" fill="#000" fillOpacity="0.25" />
          <g transform={`rotate(${(c.mece ?? 0).toFixed(2)} ${centro} ${PISO})`}>
            {!mamada && <g transform={poner(ellaX, 1, SE, c.sube ?? 0)} dangerouslySetInnerHTML={{ __html: svgElla + svgManchas }} />}
            <g transform={poner(otroX, 1, SC)} dangerouslySetInnerHTML={{ __html: svgEl }} />
            {mamada && <g transform={poner(ellaX, 1, SE, c.sube ?? 0)} dangerouslySetInnerHTML={{ __html: svgElla + svgManchas }} />}
            {mamada && <g transform={poner(otroX, 1, SC)} dangerouslySetInnerHTML={{ __html: svgBrazos }} />}
            {/* las manijas van encima de los dos cuerpos */}
            {rutaEl && (
              <g transform={poner(otroX, 1, SC)}>
                <Manijas quien="el" pose={c.el} giro={-giro} elev={elev} desnudo={c.desnudo} onCambio={(p) => onPoner(rutaEl, p)} />
              </g>
            )}
            {rutaElla && (
              <g transform={poner(ellaX, 1, SE, c.sube ?? 0)}>
                <Manijas quien="ella" pose={c.ella} giro={giroElla} elev={elev} apoyo={c.apoyo ?? 0} onCambio={(p) => onPoner(rutaElla, p)} />
              </g>
            )}
          </g>
          {c.corrida && (() => {
            const [px, py] = puntosDe('el', c.el, -giro, elev).penePunta;
            const gx = otroX - 120 * SC + px * SC;
            const gy = PISO - 437 * SC + py * SC;
            return (
              <g pointerEvents="none">
                {[0, 1, 2, 3, 4].map((k) => (
                  <ellipse key={k} cx={gx} cy={gy} rx="1.3" ry="2" fill="#f4efe6" opacity="0.95">
                    <animate attributeName="cx" values={`${gx};${gx - 10 - k * 3}`} dur="0.7s" begin={`${k * 0.14}s`} repeatCount="indefinite" />
                    <animate attributeName="cy" values={`${gy};${gy + 6 + k * 2}`} dur="0.7s" begin={`${k * 0.14}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.95;0" dur="0.7s" begin={`${k * 0.14}s`} repeatCount="indefinite" />
                  </ellipse>
                ))}
              </g>
            );
          })()}
          {!editarPose && etiquetas.map((m, k) => {
            const w = anchoEt(m.texto);
            const y = y0 + 6 + k * 12;
            const nueva = m.tipo === 'ropa' && desdeTramo < 1.6;
            return (
              <g key={`${m.texto}-${k}`} className={cn(styles.etiqueta, nueva && styles.etiquetaNueva)} onClick={() => irAMarca(m)} role="button" aria-label={`Ir al código: ${m.texto}`}>
                {k === 0 && <line x1={x0 + 4 + w} y1={y + 5} x2={cabezaElla.x} y2={cabezaElla.y} stroke={COLOR[m.tipo]} strokeWidth="0.6" strokeDasharray="2 1.5" />}
                <rect x={x0 + 4} y={y} width={w} height="10" rx="5" fill={COLOR[m.tipo]} fillOpacity="0.92" />
                <text x={x0 + 4 + w / 2} y={y + 7} textAnchor="middle" fontSize="5.6" fill="#1a1020" fontFamily="system-ui, sans-serif" fontWeight="600">
                  {m.texto.length > 34 ? `${m.texto.slice(0, 33)}…` : m.texto}
                </text>
              </g>
            );
          })}
        </svg>

        <p className={styles.fase}>
          <b>
            {i + 1}/{tramos.length}
          </b>{' '}
          {tramo.nombre} <small>{llegando ? `· llegando (${tramo.ir}s)` : tramo.mover ? '· moviéndose' : '· quieta'}</small>
        </p>

        <div className={styles.controlesActo}>
          <button
            type="button"
            className={cn(styles.primario, styles.grande)}
            onClick={() => {
              if (tocando) return setTocando(false);
              if (t >= total) setT(0);
              setEditarPose(false);
              setTocando(true);
            }}
          >
            {tocando ? '❚❚ Pausa' : '▶ Reproducir'}
          </button>
          <button
            type="button"
            onClick={() => {
              setT(0);
              setTocando(true);
            }}
          >
            ⏮ Inicio
          </button>
          <input
            type="range"
            className={styles.linea}
            min={0}
            max={total}
            step={0.01}
            value={tt}
            onChange={(e) => {
              setTocando(false);
              setT(Number(e.target.value));
            }}
            aria-label="Línea de tiempo"
          />
          <span className={styles.reloj}>
            {tt.toFixed(1)} / {total.toFixed(1)} s
          </span>
        </div>
        <div className={styles.controlesActo}>
          <button
            type="button"
            className={cn(editarPose && styles.primario)}
            onClick={() => {
              setTocando(false);
              setEditarPose((x) => !x);
            }}
            title="Congela la animación en la pose del paso y te deja arrastrar codos, manos, cabeza, torso y rodillas"
          >
            ✋ {editarPose ? 'Moviendo articulaciones' : 'Mover articulaciones'}
          </button>
          {editarPose && (
            <>
              <button type="button" onClick={() => irAPaso(i - 1)} disabled={i === 0}>
                ◀ Paso anterior
              </button>
              <button type="button" onClick={() => irAPaso(i + 1)} disabled={i === tramos.length - 1}>
                Paso siguiente ▶
              </button>
            </>
          )}
        </div>
        {editarPose && (
          <p className={styles.nota}>
            Arrastra los círculos: <b style={{ color: '#ff6fae' }}>rosa</b> = ella, <b style={{ color: '#6fc3ee' }}>azul</b> = él. Cambias la pose del paso «{tramo.nombre}»
            {rutaElla && (
              <>
                {' '}· ella: <code>{rutaElla.join('.')}</code>
              </>
            )}
            {rutaEl && (
              <>
                {' '}· él: <code>{rutaEl.join('.')}</code>
              </>
            )}
            . Luego 💾 Guardar arriba. Usa la perilla ⟳ para girar todo el cuerpo.
          </p>
        )}
        {editarPose && (
          <div className={styles.controlesActo}>
            {(
              [
                ['ella', rutaElla],
                ['él', rutaEl],
              ] as const
            ).map(([quien, ruta]) =>
              ruta ? (
                <span key={quien} className={styles.posturas}>
                  {quien}:
                  {POSTURAS.map(([nombre, inc, lad]) => (
                    <button
                      key={nombre}
                      type="button"
                      onClick={() => {
                        onPoner([...ruta, 'inclinar'], inc);
                        onPoner([...ruta, 'ladear'], lad);
                      }}
                    >
                      {nombre}
                    </button>
                  ))}
                </span>
              ) : null,
            )}
          </div>
        )}
        <div className={styles.controlesActo}>
          <label>
            Ritmo{' '}
            <select value={ritmo} onChange={(e) => setRitmo(e.target.value as Ritmo)}>
              {(['lento', 'firme', 'rapido'] as Ritmo[]).map((r) => (
                <option key={r} value={r}>
                  {aj.actos.momento.nombreRitmo[r] ?? r}
                </option>
              ))}
            </select>
          </label>
          <label>
            Velocidad{' '}
            <select value={vel} onChange={(e) => setVel(Number(e.target.value))}>
              <option value={0.25}>×0.25</option>
              <option value={0.5}>×0.5</option>
              <option value={1}>×1</option>
              <option value={2}>×2</option>
            </select>
          </label>
          <label className={styles.check}>
            <input type="checkbox" checked={repetir} onChange={(e) => setRepetir(e.target.checked)} /> Repetir
          </label>
          <label className={styles.check}>
            <input type="checkbox" checked={seguir} onChange={(e) => setSeguir(e.target.checked)} /> El código sigue a la animación
          </label>
        </div>
        <div className={styles.leyenda}>
          {(Object.keys(COLOR) as TipoMarca[]).map((k) => (
            <span key={k}>
              <i style={{ background: COLOR[k] }} />
              {NOMBRE_TIPO[k]}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.panelCodigo}>
        <nav className={styles.tabsArchivos}>
          {pestanas.map((rel) => {
            const activos = lineasPorArchivo.get(rel);
            const colores = [...new Set([...(activos?.values() ?? [])].flat())];
            const sucio = rel !== VARS && archivos[rel] && archivos[rel].texto !== archivos[rel].original;
            return (
              <button key={rel} type="button" className={cn(styles.tabArchivo, tab === rel && styles.tabArchivoOn)} onClick={() => setTab(rel)} title={rel}>
                {nombreArchivo(rel)}
                {sucio && ' ●'}
                <span className={styles.puntos}>
                  {colores.map((col) => (
                    <i key={col} style={{ background: col }} />
                  ))}
                </span>
              </button>
            );
          })}
        </nav>

        <div className={styles.codigoBarra}>
          <code>{tab === VARS ? `ajustes.json → actos.${acto}` : tab}</code>
          {tab === VARS ? (
            error || fallo ? (
              <span className={styles.estadoSucio}>⚠ {error ?? `La animación no puede usar esto: ${fallo}`}</span>
            ) : (
              <span className={styles.estado}>Cambia un número y se ve al instante · luego 💾 Guardar arriba</span>
            )
          ) : archivos[tab] ? (
            <>
              <span className={styles.estado}>{archivos[tab].texto !== archivos[tab].original ? '● Sin guardar' : 'La animación de aquí al lado es una copia: al guardar, el cambio va al juego'}</span>
              <button type="button" disabled={archivos[tab].texto === archivos[tab].original} onClick={() => setArchivos((x) => ({ ...x, [tab]: { ...x[tab], texto: x[tab].original } }))}>
                ↶ Descartar
              </button>
              <button type="button" className={styles.primario} disabled={archivos[tab].texto === archivos[tab].original} onClick={() => void guardarArchivo(tab)}>
                💾 Guardar archivo
              </button>
            </>
          ) : (
            <span className={styles.estado}>Cargando…</span>
          )}
        </div>
        {avisoArchivo && (
          <p className={styles.nota} onClick={() => setAvisoArchivo(null)}>
            {avisoArchivo}
          </p>
        )}

        <CodigoMarcado
          key={`${acto}-${tab}`}
          texto={textoDe(tab)}
          malo={tab === VARS && !!error}
          lineas={lineasPorArchivo.get(tab) ?? SIN_LINEAS}
          foco={foco}
          onCambio={onCambioCodigo}
        />

        <div className={styles.activos}>
          {marcas.map((m, k) => (
            <button key={`${m.texto}-${k}`} type="button" className={styles.activo} style={{ borderColor: COLOR[m.tipo] }} onClick={() => irAMarca(m)}>
              <i style={{ background: COLOR[m.tipo] }} />
              {m.texto}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
