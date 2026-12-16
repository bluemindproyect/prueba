/**
 * ACCIONES DE PRUEBA (página /pruebas)
 * ====================================
 * Cosas que ella le hace a él de frente, y cómo se mueven los dos. Cada acción es una lista de
 * pasos: cada paso dice a qué postura, cara y lugar llega cada quien y cuánto tarda en llegar.
 * Lo que un paso no menciona se queda como estaba.
 *
 * Aquí no hay dibujo: solo números. La pantalla (`escena-de-prueba.tsx`) pide `momentoEn` en
 * cada cuadro y dibuja a los dos con el cuerpo 3D del juego (`cuerpo3d/cuerpo-3d.ts`), vestidos.
 * Es una muestra aparte: el juego principal no usa este archivo.
 */
import { gestoPorId, parse } from '../caras/caras-lista-de-gestos';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import type { Pose } from '../chica/chica-cuerpo-ropa-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import { poseDeEl, poseDeElla } from '../cuerpo3d/cuerpo-3d';
import type { Pose3D } from '../cuerpo3d/cuerpo-3d';

/** Lo que se mueve de un cuerpo, todo en números para poder mezclarlo. El brazo «d» es el que da hacia el otro. */
export interface Postura {
  /** brazo de lejos: hombro y antebrazo (grados desde colgando; + hacia afuera, más de 90 hacia arriba) */
  bi: number;
  abi: number;
  /** brazo de cerca (el que da hacia el otro) */
  bd: number;
  abd: number;
  /** brazos hacia adelante (+) o atrás (−) */
  pi: number;
  pfi: number;
  pd: number;
  pfd: number;
  /** cuerpo de lado, cabeza de lado, cabeza hacia abajo (+), torso doblado hacia adelante (+) */
  inc: number;
  cab: number;
  cabF: number;
  dobla: number;
  /** rodillas dobladas, pies separados, cuánto baja el cuerpo, paso al caminar (−1 a 1) */
  flex: number;
  sep: number;
  baja: number;
  paso: number;
}

/** Uno de los dos en un instante. */
export interface Figura {
  postura: Postura;
  cara: Gesto;
  /** dónde está parado, en unidades de la escena */
  x: number;
  /** hacia dónde está girado: 22 mira al otro, 0 de frente, negativo le da la espalda */
  giro: number;
  /** cuánto se levanta del piso (negativo sube) */
  sube: number;
  /** movimientos que se repiten solos mientras dura el paso */
  brinca: number;
  tiembla: number;
  mece: number;
}

/** La escena completa en un instante. */
export interface Momento {
  ella: Figura;
  el: Figura;
}

type Curva = 'suave' | 'golpe' | 'recto';

interface CambioFigura {
  postura?: Partial<Postura>;
  cara?: string;
  x?: number;
  giro?: number;
  sube?: number;
  brinca?: number;
  tiembla?: number;
  mece?: number;
  /** camina mientras se mueve de lugar */
  anda?: boolean;
}

export interface Paso {
  /** segundos que tarda en llegar */
  dur: number;
  curva?: Curva;
  ella?: CambioFigura;
  el?: CambioFigura;
  /** lo que se lee debajo de la escena desde este paso */
  nota?: string;
}

export interface Accion {
  id: string;
  nombre: string;
  /** lo que él hace, en una línea: se muestra cuando reacciona */
  reaccion: string;
  pasos: readonly Paso[];
}

/* ---------- caras que no están en la lista del juego ---------- */

const CARAS_EXTRA: readonly Gesto[] = [
  parse('ella', 'gritaella|Gritando|.9|-.3|0|1|0|0|0|-.5|.9|1.1|0|Rd'),
  parse('ella', 'friaella|Fría|.35|-.2|0|.8|0|0|0|-.25|0|.8|0|'),
  parse('ella', 'molestaella|Molesta|.7|-.3|0|.85|0|0|0|-.45|.1|.85|0|'),
  parse('el', 'avergonzado|Avergonzado|-.5|0|0|.8|-.3|.6|0|-.4|0|.8|0|R'),
  parse('el', 'asustado|Asustado|-.6|.7|0|1.45|0|0|0|-.3|.5|.8|0|s'),
];

function cara(id: string): Gesto {
  const g = CARAS_EXTRA.find((c) => c.id === id) ?? gestoPorId(id);
  if (!g) throw new Error(`No existe la cara «${id}»`);
  return g;
}

/* ---------- posturas de partida ---------- */

const CERO: Postura = { bi: 0, abi: 0, bd: 0, abd: 0, pi: 0, pfi: 0, pd: 0, pfd: 0, inc: 0, cab: 0, cabF: 0, dobla: 0, flex: 0, sep: 0, baja: 0, paso: 0 };
const ELLA_PARADA: Postura = { ...CERO, bi: 6, abi: 3, bd: 6, abd: 3 };
const EL_PARADO: Postura = { ...CERO, bi: 7, abi: 3, bd: 7, abd: 3 };

/** Dónde se paran al empezar (la escena mide 360 de ancho). */
export const X_EL = 126;
export const X_ELLA = 236;

/** Los dos de pie, tranquilos, mirándose. De aquí sale cada acción. */
export const REPOSO: Momento = {
  ella: { postura: ELLA_PARADA, cara: cara('neutra'), x: X_ELLA, giro: 22, sube: 0, brinca: 0, tiembla: 0, mece: 0 },
  el: { postura: EL_PARADO, cara: cara('sereno'), x: X_EL, giro: 22, sube: 0, brinca: 0, tiembla: 0, mece: 0 },
};

/* ---------- las acciones ---------- */

export const ACCIONES: readonly Accion[] = [
  {
    id: 'besar',
    nombre: 'Besarlo',
    reaccion: 'Se queda sonriendo, con la mano en el pecho.',
    pasos: [
      { dur: 0.9, ella: { x: 176, anda: true, cara: 'dulce' }, el: { cara: 'feliz' } },
      { dur: 0.45, ella: { x: 172, giro: 70, sube: -4, postura: { pd: 85, pfd: 100, bd: 10, cabF: -6 }, cara: 'ojoscerrados' }, el: { giro: 50, postura: { cabF: 8 }, cara: 'enamorado' } },
      { dur: 0.7 },
      { dur: 0.6, ella: { x: 194, giro: 22, sube: 0, postura: ELLA_PARADA, cara: 'dulce' }, el: { giro: 22, postura: { bi: 10, abi: -150, pi: 45, pfi: 100, cabF: 0, cab: 6 }, cara: 'enamorado' } },
      { dur: 1.3, el: { cara: 'feliz', mece: 0.8 } },
    ],
  },
  {
    id: 'abrazar',
    nombre: 'Abrazarlo',
    reaccion: 'Te abraza fuerte y se queda tranquilo.',
    pasos: [
      { dur: 0.9, ella: { x: 182, anda: true, cara: 'dulce' }, el: { cara: 'feliz' } },
      { dur: 0.5, ella: { giro: 50, postura: { pi: 40, pfi: 50, pd: 50, pfd: 60, bi: 22, bd: 22 } }, el: { giro: 50, postura: { pi: 40, pfi: 50, pd: 40, pfd: 50, bi: 22, bd: 22 } } },
      { dur: 0.7, ella: { x: 172, giro: 70, postura: { pi: 70, pfi: 95, pd: 80, pfd: 110, bi: 6, bd: 6, cabF: 6 }, cara: 'ojoscerrados' }, el: { giro: 70, postura: { pi: 50, pfi: 60, pd: 50, pfd: 60, bi: 6, bd: 6, cabF: 6 }, cara: 'ternura' } },
      { dur: 1.7, ella: { mece: 1.4 }, el: { mece: 1.2, cara: 'relajado' } },
      { dur: 0.8, ella: { x: 196, giro: 22, postura: ELLA_PARADA, cara: 'dulce', mece: 0 }, el: { giro: 22, postura: EL_PARADO, cara: 'ternura', mece: 0 } },
      { dur: 1.0, el: { cara: 'feliz' } },
    ],
  },
  {
    id: 'rechazar',
    nombre: 'Rechazar su abrazo',
    reaccion: 'Baja los brazos despacio y no sabe qué hacer.',
    pasos: [
      { dur: 0.9, el: { x: 164, anda: true, giro: 40, postura: { pi: 45, pfi: 55, pd: 50, pfd: 60, bi: 24, bd: 24 }, cara: 'feliz' } },
      { dur: 0.35, curva: 'golpe', ella: { x: 262, giro: 55, postura: { pd: 70, pfd: 95, bd: 12, cab: -8 }, cara: 'friaella' }, el: { cara: 'confundido' } },
      { dur: 0.9 },
      { dur: 1.3, el: { giro: 22, postura: { ...EL_PARADO, cab: 4, cabF: 20, dobla: 6 }, cara: 'decepcionado' }, ella: { giro: 22, postura: { ...ELLA_PARADA, bi: 22, abi: -108, bd: 22, abd: -108, cab: -6 } } },
      { dur: 0.8, el: { x: 152, anda: true, cara: 'triste' } },
      { dur: 0.8 },
    ],
  },
  {
    id: 'espalda',
    nombre: 'Darle la espalda',
    reaccion: 'Estira la mano, no te alcanza y se queda mirando el piso.',
    pasos: [
      { dur: 0.5, ella: { postura: { bi: 22, abi: -108, bd: 22, abd: -108, cab: -4 }, cara: 'molestaella' }, el: { cara: 'extrañado' } },
      { dur: 0.9, ella: { giro: -135, x: 244, postura: { bi: 10, abi: 8, bd: 10, abd: 8, cab: -6 }, cara: 'friaella' }, el: { cara: 'inquieto' } },
      { dur: 0.8, el: { x: 152, anda: true, giro: 45, postura: { pd: 70, pfd: 85, bd: 10 }, cara: 'suplica' } },
      { dur: 1.0 },
      { dur: 1.1, el: { giro: 22, postura: { ...EL_PARADO, cab: 3, cabF: 24, dobla: 7 }, cara: 'triste' } },
      { dur: 0.9, el: { cara: 'abatido' } },
    ],
  },
  {
    id: 'reir',
    nombre: 'Reírte de él',
    reaccion: 'Se pone rojo, se encoge y ya no te mira.',
    pasos: [
      { dur: 0.45, ella: { postura: { bd: 72, abd: 82, cab: 3 }, cara: 'risacontenida' }, el: { cara: 'cejaalzada' } },
      { dur: 0.4, ella: { postura: { bi: 25, abi: -170, pi: 25, pfi: 70, inc: -4, cab: -8 }, cara: 'victoria', brinca: 3 }, el: { cara: 'confundido' } },
      { dur: 0.9, el: { postura: { cabF: 26, cab: 3 }, cara: 'extrañado' } },
      { dur: 0.9, el: { postura: { bi: 14, abi: -100, bd: 12, abd: -30, cabF: 22, inc: -3, baja: 5, dobla: 6 }, cara: 'avergonzado' } },
      { dur: 1.2, ella: { postura: { bd: 30, abd: -50 }, brinca: 1.5 } },
      { dur: 0.9, ella: { brinca: 0, cara: 'burla' }, el: { cara: 'abatido' } },
    ],
  },
  {
    id: 'gritar',
    nombre: 'Gritarle',
    reaccion: 'Se echa para atrás, levanta las manos y se le llenan los ojos.',
    pasos: [
      { dur: 0.3, ella: { postura: { bi: 30, abi: 18, bd: 30, abd: 18, dobla: -4 }, cara: 'molestaella' }, el: { cara: 'extrañado' } },
      { dur: 0.3, curva: 'golpe', ella: { x: 214, giro: 60, postura: { bi: 30, abi: 20, bd: 30, abd: 20, pi: -20, pd: -20, dobla: 18, cabF: -8 }, cara: 'gritaella', tiembla: 1.6 }, el: { x: 108, postura: { pi: 55, pfi: 130, pd: 55, pfd: 130, bi: 18, abi: 10, bd: 18, abd: 10, dobla: -10 }, cara: 'asustado' } },
      { dur: 1.5 },
      { dur: 0.6, ella: { giro: 22, postura: { ...ELLA_PARADA, bi: 34, abi: -52, bd: 34, abd: -52, cab: -3 }, cara: 'molestaella', tiembla: 0 }, el: { postura: { pi: 30, pfi: 70, pd: 30, pfd: 70, dobla: 0, cabF: 10 }, cara: 'ansioso' } },
      { dur: 1.1, el: { postura: { ...EL_PARADO, cab: 4, cabF: 24, dobla: 6 }, cara: 'vidrioso' } },
      { dur: 0.9 },
    ],
  },
  {
    id: 'empujar',
    nombre: 'Empujarlo',
    reaccion: 'Tropieza hacia atrás, se toca el pecho y te mira sin entender.',
    pasos: [
      { dur: 0.7, ella: { x: 202, anda: true, cara: 'molestaella' }, el: { cara: 'extrañado' } },
      { dur: 0.25, ella: { giro: 60, postura: { pi: 30, pfi: 110, pd: 30, pfd: 110, bi: 10, bd: 10, dobla: -5 } } },
      { dur: 0.16, curva: 'golpe', ella: { x: 196, giro: 70, postura: { pi: 80, pfi: 85, pd: 80, pfd: 85, bi: 8, bd: 8, dobla: 10 } }, el: { cara: 'asustado' } },
      { dur: 0.55, curva: 'golpe', el: { x: 80, sube: -3, postura: { bi: 66, abi: 58, bd: 70, abd: 62, dobla: -14, inc: -6, flex: 14, sep: 12 } }, ella: { giro: 45, postura: { pi: 20, pfi: 30, pd: 20, pfd: 30, dobla: 2 } } },
      { dur: 0.6, el: { x: 74, sube: 0, postura: { ...EL_PARADO, bd: 10, abd: -150, pd: 45, pfd: 100, dobla: 2, sep: 4 }, cara: 'confundido' }, ella: { giro: 22, postura: ELLA_PARADA, cara: 'friaella' } },
      { dur: 1.4, el: { postura: { cabF: 10 }, cara: 'decepcionado' } },
    ],
  },
  {
    id: 'irse',
    nombre: 'Irte',
    reaccion: 'Da dos pasos detrás de ti, se detiene y se queda solo.',
    pasos: [
      { dur: 0.5, ella: { postura: { bd: 46, abd: 100, cab: -6 }, cara: 'friaella' }, el: { cara: 'extrañado' } },
      { dur: 0.5, ella: { giro: -80, postura: ELLA_PARADA }, el: { cara: 'inquieto' } },
      { dur: 1.9, curva: 'recto', ella: { x: 430, anda: true }, el: { x: 168, anda: true, giro: 40, postura: { pd: 60, pfd: 80, bd: 12 }, cara: 'suplica' } },
      { dur: 1.2, el: { giro: 22, postura: { ...EL_PARADO, cabF: 8 }, cara: 'triste' } },
      { dur: 1.2, el: { postura: { cabF: 20, dobla: 6 }, cara: 'vacio' } },
    ],
  },
];

/* ---------- mezclar ---------- */

const L = (a: number, b: number, t: number): number => a + (b - a) * t;
const C = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));

function curva(t: number, c: Curva = 'suave'): number {
  const x = C(t, 0, 1);
  if (c === 'recto') return x;
  if (c === 'golpe') return 1 - (1 - x) ** 3;
  return x * x * (3 - 2 * x);
}

const CLAVES = Object.keys(CERO) as (keyof Postura)[];

function mezclaPostura(a: Postura, b: Postura, t: number): Postura {
  const out = { ...a };
  for (const k of CLAVES) out[k] = L(a[k], b[k], t);
  return out;
}

/** Mezcla dos caras: los números se deslizan; la forma de los ojos y los detalles cambian a la mitad. */
export function mezclaCara(a: Gesto, b: Gesto, t: number): Gesto {
  if (a === b || t >= 1) return b;
  if (t <= 0) return a;
  const tarde = t >= 0.5;
  return {
    ...(tarde ? b : a),
    a: L(a.a, b.a, t), h: L(a.h, b.h, t), as: L(a.as, b.as, t), abre: L(a.abre, b.abre, t),
    mx: L(a.mx, b.mx, t), my: L(a.my, b.my, t), k: L(a.k, b.k, t), open: L(a.open, b.open, t),
    w: L(a.w, b.w, t), lado: L(a.lado, b.lado, t),
  };
}

function mezclaFigura(a: Figura, b: Figura, t: number): Figura {
  return {
    postura: mezclaPostura(a.postura, b.postura, t),
    cara: mezclaCara(a.cara, b.cara, t),
    x: L(a.x, b.x, t), giro: L(a.giro, b.giro, t), sube: L(a.sube, b.sube, t),
    brinca: L(a.brinca, b.brinca, t), tiembla: L(a.tiembla, b.tiembla, t), mece: L(a.mece, b.mece, t),
  };
}

function aplicar(f: Figura, c: CambioFigura | undefined): Figura {
  if (!c) return f;
  return {
    postura: c.postura ? { ...f.postura, ...c.postura } : f.postura,
    cara: c.cara ? cara(c.cara) : f.cara,
    x: c.x ?? f.x, giro: c.giro ?? f.giro, sube: c.sube ?? f.sube,
    brinca: c.brinca ?? f.brinca, tiembla: c.tiembla ?? f.tiembla, mece: c.mece ?? f.mece,
  };
}

/** Largo de un paso al caminar, en unidades de la escena. */
const ZANCADA = 26;

/** Le pone las piernas y los brazos de caminar a quien se está moviendo de lugar. */
function caminar(f: Figura, desde: number, hasta: number, u: number, quien: 'ella' | 'el'): Figura {
  const largo = Math.abs(hasta - desde);
  if (largo < 1) return f;
  const fase = (Math.abs(f.x - desde) / ZANCADA) * Math.PI;
  // arranca y frena sin tirón
  const fuerza = Math.sin(C(u, 0, 1) * Math.PI) ** 0.6;
  const s = Math.sin(fase) * fuerza;
  const p = f.postura;
  // los brazos se mecen al revés que las piernas, un poco de lado y un poco adelante y atrás
  const postura: Postura = { ...p, paso: s, bi: p.bi + s * 7, bd: p.bd - s * 7, pi: p.pi + s * 14, pd: p.pd - s * 14 };
  return { ...f, postura, sube: f.sube - Math.abs(Math.sin(fase)) * (quien === 'el' ? 2.5 : 3) * fuerza };
}

/** Los movimientos que se repiten solos: la risa que brinca, el temblor del grito, el vaivén del abrazo. */
function vivo(f: Figura, t: number, desfase: number): Figura {
  if (f.brinca < 0.01 && f.tiembla < 0.01 && f.mece < 0.01) return f;
  const br = Math.abs(Math.sin(t * 9.5 + desfase)) * f.brinca;
  const me = Math.sin(t * 4.5 + desfase) * f.mece;
  return {
    ...f,
    x: f.x + Math.sin(t * 41 + desfase) * f.tiembla,
    sube: f.sube - br,
    postura: { ...f.postura, inc: f.postura.inc + me + Math.sin(t * 9.5 + desfase) * f.brinca * 0.5, cab: f.postura.cab + br * 0.8 },
  };
}

/** Cuánto dura la acción entera, en segundos. */
export function duracionDe(a: Accion): number {
  return a.pasos.reduce((s, p) => s + p.dur, 0);
}

/** Segundos que tarda en volver a la postura tranquila antes de empezar una acción. */
export const T_VOLVER = 0.45;

/**
 * La escena en el segundo `t` de la acción. `desde` es como estaban cuando la elegiste: primero
 * vuelven a estar de pie y tranquilos (`T_VOLVER`) y de ahí arranca. Pasado el final se quedan como acabaron.
 */
export function momentoEn(a: Accion, t: number, desde: Momento = REPOSO): Momento {
  let ella: Figura, el: Figura;
  if (t < T_VOLVER) {
    const u = curva(t / T_VOLVER);
    ella = mezclaFigura(desde.ella, REPOSO.ella, u);
    el = mezclaFigura(desde.el, REPOSO.el, u);
  } else {
    let resto = t - T_VOLVER;
    let antes = REPOSO;
    ella = antes.ella;
    el = antes.el;
    for (const p of a.pasos) {
      const luego: Momento = { ella: aplicar(antes.ella, p.ella), el: aplicar(antes.el, p.el) };
      if (resto <= p.dur) {
        const u = curva(p.dur > 0 ? resto / p.dur : 1, p.curva);
        ella = mezclaFigura(antes.ella, luego.ella, u);
        el = mezclaFigura(antes.el, luego.el, u);
        if (p.ella?.anda) ella = caminar(ella, antes.ella.x, luego.ella.x, u, 'ella');
        if (p.el?.anda) el = caminar(el, antes.el.x, luego.el.x, u, 'el');
        resto = -1;
        break;
      }
      resto -= p.dur;
      antes = luego;
      ella = luego.ella;
      el = luego.el;
    }
  }
  return { ella: vivo(ella, t, 0), el: vivo(el, t, 0.7) };
}

/** En qué segundo de la acción empieza a notarse la reacción de él (para mostrar la línea de abajo). */
export function reaccionDesde(a: Accion): number {
  return T_VOLVER + duracionDe(a) * 0.45;
}

/* ---------- al cuerpo 3D del juego ---------- */

/** La postura en números → el cuerpo 3D de ella. Al caminar se le separan las piernas una adelante y otra atrás. */
export function cuerpoDeElla(p: Postura): Pose3D {
  const pose: Pose = {
    id: 'prueba', nombre: 'Prueba', cara: 'neutra',
    di: p.bi, fi: p.abi, dd: p.bd, fd: p.abd, pi: p.pi, pfi: p.pfi, pd: p.pd, pfd: p.pfd,
    inc: C(p.inc, -15, 15), cab: C(p.cab, -20, 20), cabF: p.cabF, dobla: p.dobla,
    flex: p.flex, sep: C(p.sep, 0, 40), baja: C(p.baja, 0, 60), rod: 0,
  };
  const c = poseDeElla(pose);
  return { ...c, rodilla: c.rodilla + Math.abs(p.paso) * 12, caderaDif: p.paso * 22, rodillaDif: p.paso * 20 };
}

/** La postura en números → el cuerpo 3D de él. */
export function cuerpoDeEl(p: Postura): Pose3D {
  const pose: PoseChico = {
    izq: [p.bi, p.abi], der: [p.bd, p.abd], pi: p.pi, pfi: p.pfi, pd: p.pd, pfd: p.pfd,
    inc: C(p.inc, -15, 15), cab: C(p.cab, -20, 20), cabF: p.cabF, dobla: p.dobla,
    flex: p.flex, sep: p.sep, baja: p.baja, paso: p.paso,
  };
  return poseDeEl(pose);
}
