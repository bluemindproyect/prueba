import { alcanzar, contacto3D, ladoDeAca, poseDeEl, poseDeElla, puntoDe } from '../cuerpo3d/cuerpo-3d';
import type { Capa3D, Parte, Personaje3D, Pose3D, Punto3D } from '../cuerpo3d/cuerpo-3d';
import { ACTOS } from '../ajustes/ajustes';
import type { AgarreAjuste, CapaPareja, PosturaAjuste } from '../ajustes/ajustes';
import type { Gesto } from '../caras/caras-lista-de-gestos';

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

/* =====================================================================
   QUE SE VEAN VIVOS: el cuerpo reacciona al vaivén, las manos agarran y las capas se intercalan
   ===================================================================== */

/** Las dos poses de una postura ya en 3D, con sus grados extra; ella con su apoyo (0 a 1). */
export function posesDePostura(postura: PosturaAjuste, apoyo = postura.apoyo): { ella: Pose3D; el: Pose3D } {
  return {
    ella: { ...poseDeElla(postura.ella), ...postura.extra?.ella, apoyo },
    el: { ...poseDeEl(postura.el), ...postura.extra?.el },
  };
}

/** El instante del vaivén: `fase` es la del empuje (la misma de `hondoDe`), `intensidad` de 0 a 100 y `t` los segundos del acto. */
export interface Pulso {
  fase: number;
  intensidad: number;
  t: number;
}

/** Qué tan adentro va (−1 afuera, 1 al fondo) con un retraso: el cuerpo llega después que la cadera. */
const golpe = (p: Pulso, retraso: number): number => Math.sin(p.fase - retraso);
const fuerzaDe = (p: Pulso): number => 0.35 + 0.65 * Math.max(0, Math.min(1, p.intensidad / 100));

/**
 * La pose con vida: la espalda se arquea, la cabeza se va hacia atrás con cada embestida (un instante
 * después que la cadera), los hombros suben y el pecho respira. Va ANTES de `encajar`.
 */
export function conVida(postura: Pick<PosturaAjuste, 'mueve' | 'vida'>, quien: 'ella' | 'el', n: Pose3D, p: Pulso): Pose3D {
  const k = fuerzaDe(p) * (postura.vida?.[quien] ?? 1);
  const u = golpe(p, 0), u1 = golpe(p, 0.55), u2 = golpe(p, 1.1);
  const aire = Math.sin(p.t * (1.7 + p.intensidad / 60));
  // quien empuja mete la cadera y el pecho se le queda atrás; quien recibe se dobla con el golpe
  const empuja = (quien === 'el') === (postura.mueve === 'el');
  const base = { ...n, pechoF: n.pechoF + aire * 1.3, hombros: n.hombros + aire * 0.9 + Math.max(0, u1) * 1.6 * k };
  if (empuja) {
    return {
      ...base,
      cinturaF: n.cinturaF - u * 5 * k,
      pechoF: base.pechoF - u1 * 3.5 * k,
      cabezaF: n.cabezaF + u2 * 6 * k,
      cab: n.cab + Math.sin(p.fase * 0.5) * 2.5 * k,
    };
  }
  return {
    ...base,
    cinturaF: n.cinturaF + u1 * 3.5 * k,
    pechoF: base.pechoF + u1 * 2.5 * k,
    cuelloF: n.cuelloF - u1 * 3 * k,
    cabezaF: n.cabezaF - u2 * 9 * k,
    cab: n.cab + Math.sin(p.fase * 0.5 + 1) * 3 * k,
  };
}

/**
 * Encaja a la pareja; si la postura dice `planta: 'rodillas'`, ella no sube entera: sus rodillas se
 * quedan en el piso y abre o cierra los muslos hasta que su entrada queda a la altura que toca.
 * `encaja` es `encajar` con todo menos la pose de ella.
 */
export function encajarPlantada(postura: PosturaAjuste, ella: Lado, elev: number, piso: number, encaja: (n: Pose3D) => Encaje): { n: Pose3D; enc: Encaje } {
  const directo = encaja(ella.n);
  if (postura.planta !== 'rodillas' || postura.mueve !== 'ella') return { n: ella.n, enc: directo };
  // con la espinilla en el piso: rodilla = cadera − inclinación + 90
  const con = (c: number): Pose3D => ({ ...ella.n, cadera: c, rodilla: Math.max(0, Math.min(175, c - ella.n.inclinar + 90)) });
  // a qué altura queda su entrada con ese muslo, ya apoyada en el piso, contra la que toca
  const falta = (c: number): number => piso - 437 * ella.escala + contacto3D(ella.pj, con(c), ella.giro, elev).entrada[1] * ella.escala - directo.punto[1];
  let a = 8, b = 112, fa = falta(a), fb = falta(b);
  // no hay muslo que alcance: se queda con el extremo que más se acerca (lo que falte, lo sube `encajar`)
  if (fa * fb > 0) { const n = con(Math.abs(fa) < Math.abs(fb) ? a : b); return { n, enc: encaja(n) }; }
  let c = (a + b) / 2;
  for (let i = 0; i < 7; i++) {
    // entre la cuerda y la mitad: llega rápido sin atorarse
    c = i % 2 ? (a + b) / 2 : a - (fa * (b - a)) / (fb - fa);
    const fc = falta(c);
    if (Math.abs(fc) < 0.05) break;
    if (fc * fa > 0) { a = c; fa = fc; } else { b = c; fb = fc; }
  }
  const n = con(c);
  return { n, enc: encaja(n) };
}

/**
 * Para la mamada: él se queda parado en `otroX` y ella, sin mover las rodillas, se dobla desde la
 * cintura hasta que su boca llega a donde toca. `encaja` es `encajar` (con `mueve: 'el'` y sin
 * reparto) con todo menos la pose de ella.
 */
export function encajarInclinada(ella: Pose3D, otroX: number, encaja: (n: Pose3D) => Encaje): { n: Pose3D; enc: Encaje } {
  // la cabeza no se agacha con la espalda: sigue de frente a él, con la boca hacia la verga
  const con = (d: number): Pose3D => ({ ...ella, cinturaF: ella.cinturaF + d * 0.5, pechoF: ella.pechoF + d * 0.4, cuelloF: ella.cuelloF + d * 0.1, cabezaF: ella.cabezaF - d * 0.85 });
  // cuánto tendría que moverse él si ella se dobla `d` grados: buscamos que no se mueva
  const falta = (d: number): number => encaja(con(d)).otroX - otroX;
  let a = -35, b = 75, fa = falta(a), fb = falta(b);
  if (fa * fb > 0) { const n = con(Math.abs(fa) < Math.abs(fb) ? a : b); return { n, enc: encaja(n) }; }
  let c = 0;
  for (let i = 0; i < 7; i++) {
    c = i % 2 ? (a + b) / 2 : a - (fa * (b - a)) / (fb - fa);
    const fc = falta(c);
    if (Math.abs(fc) < 0.08) break;
    if (fc * fa > 0) { a = c; fa = fc; } else { b = c; fb = fc; }
  }
  const n = con(c);
  return { n, enc: encaja(n) };
}

/** Lo que cuelga y rebota: las tetas (unidades del cuerpo) y el pelo (grados). */
export function rebotes(p: Pulso): { rebote: number; pelo: number } {
  const k = fuerzaDe(p);
  return { rebote: -Math.cos(p.fase - 0.9) * 3.2 * k, pelo: Math.sin(p.fase - 1.4) * 5 * k };
}

/**
 * La cara con vida: la boca se abre más con cada embestida, los ojos se aprietan cuando va fuerte,
 * las cejas suben y de vez en cuando parpadea.
 */
export function gestoVivo(g: Gesto, quien: 'ella' | 'el', p: Pulso): Gesto {
  const k = fuerzaDe(p), u = Math.max(0, golpe(p, 0.7));
  const parpadea = (p.t + (quien === 'el' ? 1.3 : 0)) % 3.4 < 0.13;
  const abiertos = g.forma === 0 || g.forma === 3;
  return {
    ...g,
    open: Math.min(1, g.open + u * (quien === 'ella' ? 0.3 : 0.16) * k),
    h: g.h + u * 0.35 * k,
    a: g.a - u * 0.25 * k,
    abre: parpadea && abiertos ? 0.05 : abiertos ? g.abre * (1 - 0.45 * u * k) : g.abre,
    k: g.k - u * 0.15 * k,
  };
}

/** Un cuerpo ya puesto en la escena. */
export interface Puesto extends Lado {
  x: number;
  sube: number;
}

/** De un punto del marco de un cuerpo (con profundidad) al de otro, pasando por la escena. */
function deUnoAOtro(q: Punto3D, de: Puesto, a: Puesto, piso: number): Punto3D {
  const [ex, ey] = aEscena([q[0], q[1]], de.x, de.escala, de.sube, piso);
  return [(ex - a.x + 120 * a.escala) / a.escala, (ey - (piso - 437 * a.escala + a.sube)) / a.escala, (q[2] * de.escala) / a.escala];
}

const ARRIBA = new Set<Parte>(['cabeza', 'nuca', 'hombro', 'pecho', 'espalda']);

function manos(yo: Puesto, otro: Puesto, cfg: { aca?: AgarreAjuste; alla?: AgarreAjuste } | undefined, elev: number, piso: number): Pose3D {
  if (!cfg) return yo.n;
  let n = yo.n;
  const miAca = ladoDeAca(yo.pj, yo.n, yo.giro, elev);
  for (const cual of ['aca', 'alla'] as const) {
    const a = cfg[cual];
    if (!a) continue;
    const dueno = a.de === 'yo' ? yo : otro;
    const suAca = ladoDeAca(dueno.pj, dueno.n, dueno.giro, elev, ARRIBA.has(a.en) ? 'hombros' : 'caderas');
    const lado = a.lado === 'centro' ? 0 : a.lado === 'aca' ? suAca : (-suAca as -1 | 1);
    const q = puntoDe(dueno.pj, dueno.n, dueno.giro, elev, a.en, lado, a.mas);
    const meta = dueno === yo ? q : deUnoAOtro(q, dueno, yo, piso);
    n = alcanzar(yo.pj, n, yo.giro, elev, cual === 'aca' ? miAca : (-miAca as -1 | 1), meta, a.codo);
  }
  return n;
}

/**
 * Las manos de cada quien van a donde dice la postura (`agarres`): la cadera, el hombro, la pierna
 * del otro… Va DESPUÉS de `encajar`, con cada cuerpo ya en su lugar. Primero él (ella no se mueve
 * por sus manos) y luego ella, que se agarra de él ya acomodado.
 */
export function agarrar(postura: Pick<PosturaAjuste, 'agarres'>, ella: Puesto, el: Puesto, elev: number, piso: number): { ella: Pose3D; el: Pose3D } {
  const nEl = manos(el, ella, postura.agarres?.el, elev, piso);
  const nElla = manos(ella, { ...el, n: nEl }, postura.agarres?.ella, elev, piso);
  return { ella: nElla, el: nEl };
}

const ORDEN: CapaPareja[] = ['el.lejos', 'ella.lejos', 'el.centro', 'ella.centro', 'ella.cerca', 'el.cerca'];
/** En qué orden se pintan las capas de los dos (de atrás hacia adelante). */
export function capasDe(postura: Pick<PosturaAjuste, 'orden'>): { quien: 'ella' | 'el'; capa: Capa3D }[] {
  return (postura.orden ?? ORDEN).map((c) => {
    const [quien, capa] = c.split('.') as ['ella' | 'el', Capa3D];
    return { quien, capa };
  });
}
