import { contacto3D } from '../cuerpo3d/cuerpo-3d';
import type { Personaje3D, Pose3D } from '../cuerpo3d/cuerpo-3d';
import { ACTOS } from '../ajustes/ajustes';
import type { PosturaAjuste } from '../ajustes/ajustes';

/**
 * Las posturas con penetración y cómo embonan los dos cuerpos.
 *
 * Cada cuerpo se dibuja en su propio marco (x = 120, piso en 438) y el escenario lo pone con
 * `poner(x, 1, escala, sube)`. Aquí se busca dónde poner a cada quien para que la verga de él llegue
 * justo a la entrada de ella (o a su boca), con la profundidad que pide el vaivén:
 *   - `mueve: 'el'`: él se acerca o se aleja (empuja) y apunta la verga a donde está ella.
 *   - `mueve: 'ella'`: él se queda y ella se sube y se baja sobre la verga (encima, cargada, sentada).
 * Después se dibuja él, luego ella encima (lo que entró queda tapado) y, si toca, los brazos de él.
 */

export type IdPostura = keyof typeof ACTOS.momento.posturas;
export const POSTURAS: Record<IdPostura, PosturaAjuste> = ACTOS.momento.posturas;
export const ID_POSTURAS = Object.keys(POSTURAS) as IdPostura[];
export const esPostura = (x: string): x is IdPostura => x in POSTURAS;

type P2 = [number, number];

/** Un cuerpo en la escena: quién, en qué pose, hacia dónde mira y a qué escala se dibuja. */
export interface Lado {
  pj: Personaje3D;
  n: Pose3D;
  giro: number;
  escala: number;
}

export interface Encaje {
  ellaX: number;
  ellaSube: number;
  otroX: number;
  /** el ángulo de la verga (el de `Pose3D.pene`) */
  pene: number;
  /** dónde se tocan, ya en la escena */
  punto: P2;
  /** cuánto más abajo (+) o arriba (−) está ella que la raíz de él, en px de la escena */
  desnivel: number;
}

/** De un punto del marco del cuerpo a la escena, igual que `poner`. */
export const aEscena = (p: P2, x: number, s: number, sube: number, piso: number): P2 => [x - 120 * s + p[0] * s, piso - 437 * s + sube + p[1] * s];

const cruz = (a: P2, b: P2): number => a[0] * b[1] - a[1] * b[0];

/**
 * Acomoda a la pareja. `hondo` va de 0 (la punta apenas toca) a 1 (hasta el fondo); negativo, la sacó.
 * `ellaX` y `otroX` son donde se pararían sin acomodarse; `reparto` pasa a ella parte del empuje.
 */
export function encajar(o: {
  ella: Lado;
  el: Lado;
  elev: number;
  ellaX: number;
  ellaSube?: number;
  otroX: number;
  hacia: 'entrada' | 'boca';
  hondo: number;
  mueve: 'el' | 'ella';
  reparto?: number;
  piso: number;
}): Encaje {
  const { ella, el, elev, piso } = o;
  // negativo: la sacó (se separa sobre el mismo eje)
  const hondo = Math.max(-0.6, Math.min(1, o.hondo));
  const sube0 = o.ellaSube ?? 0;
  const kE = contacto3D(ella.pj, ella.n, ella.giro, elev);
  const meta = o.hacia === 'boca' ? kE.boca : kE.entrada;

  if (o.mueve === 'ella') {
    // Él se queda: el punto a esa profundidad sobre su verga es donde va la entrada de ella.
    const kM = contacto3D(el.pj, el.n, el.giro, elev);
    const R = aEscena(kM.raiz, o.otroX, el.escala, 0, piso);
    const P = aEscena(kM.punta, o.otroX, el.escala, 0, piso);
    const T: P2 = [R[0] + (P[0] - R[0]) * (1 - hondo), R[1] + (P[1] - R[1]) * (1 - hondo)];
    return {
      ellaX: T[0] + 120 * ella.escala - meta[0] * ella.escala,
      ellaSube: T[1] - (piso - 437 * ella.escala + meta[1] * ella.escala),
      otroX: o.otroX,
      pene: el.n.pene,
      punto: T,
      desnivel: 0,
    };
  }

  // Ella se queda: él apunta la verga hacia ella y se acerca hasta que entra lo que toca.
  const k0 = contacto3D(el.pj, { ...el.n, pene: 0 }, el.giro, elev);
  const k90 = contacto3D(el.pj, { ...el.n, pene: 90 }, el.giro, elev);
  const raiz = k0.raiz;
  const Vd: P2 = [k0.punta[0] - raiz[0], k0.punta[1] - raiz[1]];
  const Vf: P2 = [k90.punta[0] - raiz[0], k90.punta[1] - raiz[1]];
  const B = aEscena(meta, o.ellaX, ella.escala, sube0, piso);
  const s = el.escala;
  const Ry = piso - 437 * s + raiz[1] * s;
  const lado = Math.sign(o.otroX - o.ellaX) || 1;
  const dir = (ang: number): P2 => [Math.cos(ang) * Vd[0] + Math.sin(ang) * Vf[0], Math.cos(ang) * Vd[1] + Math.sin(ang) * Vf[1]];
  // Primero apunta con la punta apenas tocándola: así sale el ángulo natural de la verga…
  let otroX = o.otroX;
  let a = Math.PI / 2;
  for (let i = 0; i < 3; i++) {
    const Rx = otroX - 120 * s + raiz[0] * s;
    const u: P2 = [B[0] - Rx, B[1] - Ry];
    a = Math.atan2(-cruz(Vd, u), cruz(Vf, u));
    const v = dir(a);
    if (v[0] * u[0] + v[1] * u[1] < 0) a += Math.PI;
    const largo = Math.hypot(...dir(a)) * s;
    const dy = B[1] - Ry;
    const dx = Math.sqrt(Math.max(largo * largo - dy * dy, (0.3 * largo) ** 2));
    otroX = B[0] + lado * dx + 120 * s - raiz[0] * s;
  }
  // …y luego empuja a lo largo de ella: lo que avanza es lo que entra.
  otroX += dir(a)[0] * s * hondo;
  // Parte del empuje se lo lleva ella: los dos se corren lo mismo y el contacto no se pierde.
  const corre = (otroX - o.otroX) * (o.reparto ?? 0);
  let grados = (a * 180) / Math.PI;
  while (grados > 180) grados -= 360;
  while (grados < -180) grados += 360;
  return { ellaX: o.ellaX - corre, ellaSube: sube0, otroX: otroX - corre, pene: grados, punto: [B[0] - corre, B[1]], desnivel: B[1] - Ry };
}

/** Qué tanto entra en este instante: va y viene con el empuje entre lo más afuera y lo más adentro. */
export function hondoDe(rango: readonly [number, number], fase: number, intensidad: number): number {
  const ola = 0.5 + 0.5 * Math.sin(fase);
  // más intensidad: sale menos y entra más
  const k = Math.max(0, Math.min(1, intensidad / 100));
  const min = rango[0] + (rango[1] - rango[0]) * 0.25 * k;
  return min + (rango[1] - min) * ola;
}
