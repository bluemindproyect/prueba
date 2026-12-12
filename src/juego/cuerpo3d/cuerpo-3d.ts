import type { Gesto } from '../caras/caras-lista-de-gestos';
import type { Pose, Ropa } from '../chica/chica-cuerpo-ropa-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import type { Look } from '../datos/datos-lugares-personas-y-tiempos';
import { huevosEnCuerpo, velloPubico, vergaEnCuerpo } from './verga-2d';

/**
 * CUERPO 3D de ella y de él.
 *
 * Cada fila del torso es una elipse (ancho, profundidad y desplazamiento: el busto sale hacia
 * adelante y los glúteos hacia atrás). Brazos y piernas son huesos de largo fijo con articulaciones
 * reales (19 en total). Una cámara gira el cuerpo y lo proyecta a 2D. El resultado es SVG en el mismo
 * marco de siempre: centro en x = 120 y piso en y = 438, así que entra donde antes iba el dibujo plano.
 *
 * Archivo puro (sin React). Los componentes `Cuerpo` y `CuerpoChico` lo usan.
 */

type V3 = [number, number, number];
type M3 = number[];
type P2 = [number, number, number];

/* =====================================================================
   POSE 3D (todo en grados)
   ===================================================================== */
export interface Pose3D {
  // columna de lado
  pelvis: number; cintura: number; pecho: number; cuello: number; cab: number;
  // adelante / atrás, y acostarse
  inclinar: number; ladear: number; cinturaF: number; pechoF: number; cuelloF: number; cabezaGiro: number; cabezaF: number;
  // brazos
  hombros: number;
  di: number; fi: number; mi: number; pi: number; pfi: number; pmi: number; hi: number; ci: number;
  dd: number; fd: number; md: number; pd: number; pfd: number; pmd: number; hd: number; cd: number;
  // piernas
  cadera: number; rodilla: number; pie: number; dedos: number; abre: number; giro: number; caderaDif: number; rodillaDif: number;
  /** 0 a 1: se inclina sola hasta que manos y rodillas tocan el piso */
  apoyo: number;
  /** pene (solo él): ángulo desde colgando hacia adelante/arriba, hacia un lado y largo (1 normal) */
  pene: number; peneLado: number; peneLargo: number;
  /** 0 a 1: con ropa se le marca el bulto */
  ereccion: number;
}

export const POSE3D_BASE: Pose3D = {
  pelvis: 0, cintura: 0, pecho: 0, cuello: 0, cab: 0, inclinar: 0, ladear: 0, cinturaF: 0, pechoF: 0, cuelloF: 0, cabezaGiro: 0, cabezaF: 0,
  hombros: 0, di: 6, fi: 3, mi: 0, pi: 0, pfi: 0, pmi: 0, hi: 0, ci: 0, dd: 6, fd: 3, md: 0, pd: 0, pfd: 0, pmd: 0, hd: 0, cd: 0,
  cadera: 0, rodilla: 0, pie: 0, dedos: 0, abre: 3, giro: 0, caderaDif: 0, rodillaDif: 0, apoyo: 0,
  pene: 9, peneLado: 0, peneLargo: 1, ereccion: 0,
};

/** `inc` (inclinación de lado) se reparte entre pelvis, cintura y pecho. */
export function pose3D(o: Partial<Pose3D> & { inc?: number }): Pose3D {
  const { inc = 0, ...resto } = o;
  return { ...POSE3D_BASE, pelvis: inc * 0.15, cintura: inc * 0.35, pecho: inc * 0.5, ...resto };
}

/** Pose plana de ella (la de siempre) → pose 3D. */
/**
 * Cadera, rodilla y pie (grados 3D) de una pose plana. `flex` < 58: de pie, doblando rodillas.
 * `flex` de 58 a 110: arrodillada, desde derecha con las espinillas en el piso (58) hasta sentada
 * sobre los talones (110). Si la pose trae `cadera`, `rodilla` o `pie`, esos ganan.
 */
export function piernasDe(p: { flex?: number; cadera?: number; rodilla?: number; pie?: number }, quien: 'ella' | 'el' = 'ella'): { cadera: number; rodilla: number; pie: number } {
  const flex = p.flex ?? 0;
  let cadera: number, rodilla: number, pie: number;
  if (flex >= 58) {
    const t = clamp((flex - 58) / 52, 0, 1);
    cadera = 9 + t * 71;
    // la espinilla queda en el piso: al final, horizontal hacia atrás (rodilla = cadera + 90)
    rodilla = cadera + 66 + t * 24;
    pie = -6 + t * 96;
  } else {
    cadera = flex * 1.2;
    rodilla = flex * (quien === 'ella' ? 1.9 : 1.3);
    pie = quien === 'ella' ? -flex * 0.6 : 0;
  }
  return { cadera: p.cadera ?? cadera, rodilla: clamp(p.rodilla ?? rodilla, 0, 175), pie: p.pie ?? pie };
}

/** Lo que tienen en común las dos poses planas y no viene de `flex`. */
interface Extras3D { pi?: number; pfi?: number; pd?: number; pfd?: number; dobla?: number; cabF?: number; cadera?: number; rodilla?: number; pie?: number; flex?: number }

/** Mezcla los valores nuevos (brazos adelante, torso, cabeza, pierna directa) de dos poses. Va al final de cada `mezcla`. */
export function mezclarExtras(a: Extras3D, b: Extras3D, t: number, quien: 'ella' | 'el' = 'ella'): Partial<Extras3D> {
  const L = (x: number, y: number) => x + (y - x) * t;
  const out: Partial<Extras3D> = {};
  for (const k of ['pi', 'pfi', 'pd', 'pfd', 'dobla', 'cabF'] as const) if (a[k] !== undefined || b[k] !== undefined) out[k] = L(a[k] ?? 0, b[k] ?? 0);
  if ([a.cadera, a.rodilla, a.pie, b.cadera, b.rodilla, b.pie].some((x) => x !== undefined)) {
    const pa = piernasDe(a, quien), pb = piernasDe(b, quien);
    out.cadera = L(pa.cadera, pb.cadera);
    out.rodilla = L(pa.rodilla, pb.rodilla);
    out.pie = L(pa.pie, pb.pie);
  }
  return out;
}

/** Pose plana de ella (la de siempre) → pose 3D. */
export function poseDeElla(p: Pose): Pose3D {
  const pr = piernasDe(p, 'ella');
  const dobla = p.dobla ?? 0;
  return pose3D({
    inclinar: p.inclinar ?? 0, ladear: p.ladear ?? 0,
    inc: p.inc, cab: p.cab, di: p.di, fi: p.fi, dd: p.dd, fd: p.fd,
    pi: p.pi ?? 0, pfi: p.pfi ?? 0, pd: p.pd ?? 0, pfd: p.pfd ?? 0,
    cinturaF: dobla * 0.5, pechoF: dobla * 0.5, cabezaF: p.cabF ?? 0,
    abre: 3 + (p.sep ?? 0) * 0.45, giro: p.rod ?? 0,
    cadera: pr.cadera, rodilla: pr.rodilla, pie: pr.pie,
  });
}

/** Pose plana de él (la de siempre) → pose 3D. */
export function poseDeEl(p: PoseChico): Pose3D {
  const paso = p.paso ?? 0;
  const pr = piernasDe(p, 'el');
  const dobla = p.dobla ?? 0;
  return pose3D({
    inclinar: p.inclinar ?? 0, ladear: p.ladear ?? 0, pene: p.pene ?? 9 + (p.ereccion ?? 0) * 88, peneLado: p.peneLado ?? 0, peneLargo: p.peneLargo ?? 1, ereccion: p.ereccion ?? 0,
    inc: p.inc ?? 0, cab: p.cab ?? 0,
    di: p.izq[0], fi: p.izq[1], dd: p.der[0], fd: p.der[1],
    pi: p.pi ?? 0, pfi: p.pfi ?? 0, pd: p.pd ?? 0, pfd: p.pfd ?? 0,
    cinturaF: dobla * 0.5, pechoF: dobla * 0.5, cabezaF: p.cabF ?? 0,
    abre: 3 + (p.sep ?? 0) * 0.45,
    cadera: pr.cadera, rodilla: pr.rodilla + Math.abs(paso) * 12, pie: pr.pie,
    caderaDif: paso * 22, rodillaDif: paso * 20,
  });
}

/* =====================================================================
   PERSONAJES
   ===================================================================== */
export interface Colores { piel: string; sombra: string; contorno: string; pelo: string; peloLuz: string; ojos: string; boca: string; rubor: string }
export interface Medidas { hombros: number; bustoAncho: number; bustoVolumen: number; cintura: number; cadera: number; piernas: number }
interface Radios { muslo: number[]; pierna: number[]; pie: number[]; brazo: number[]; ante: number[] }
type Fila = [string, number, number, number, number];
export interface Personaje3D {
  id: string; femenino: boolean; escala: number; c: Colores; medidas: Medidas; r: Radios;
  FILAS: Fila[]; CADERA_X: number; HOMBRO_X: number;
  L: { muslo: number; espinilla: number; pie: number; dedos: number; brazo: number; antebrazo: number; mano: number };
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
const rad = (d: number): number => (d * Math.PI) / 180;
const f = (n: number): string => n.toFixed(1);

/** Oscurece un color hex (k de 0 a 1); con k negativo lo aclara. */
export function oscurecer(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = (s: number) => clamp(Math.round(((n >> s) & 255) * (1 - k)), 0, 255);
  return `#${[c(16), c(8), c(0)].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function geometria(pj: Omit<Personaje3D, 'FILAS' | 'CADERA_X' | 'HOMBRO_X' | 'L'>): Personaje3D {
  const m = pj.medidas, v = m.bustoVolumen;
  const ho = m.hombros / 2, bu = m.bustoAncho / 2, ci = m.cintura / 2, ca = m.cadera / 2;
  const FILAS: Fila[] = pj.femenino ? [
    ['cuello', 116, 7.4, 7.2, -1.5], ['cuello', 128, 7.8, 7.6, -2], ['cuello', 136, 8.6, 8.6, -2.5],
    ['pecho', 142, 17, 10, -3], ['pecho', 146, ho - 3.5, 11, -2.5], ['pecho', 152, ho, 12, -1.5],
    ['pecho', 162, lerp(ho, bu, 0.6), 12.5 + v * 0.08, v * 0.08], ['pecho', 176, bu, 12 + v * 0.2, v * 0.2], ['pecho', 190, lerp(bu, ci, 0.55), 11.5 + v * 0.04, 1 + v * 0.03],
    ['cintura', 200, ci + 0.8, 10.5, 1.5], ['cintura', 210, ci, 10.5, 2], ['cintura', 224, lerp(ci, ca, 0.3), 12, 1.5],
    ['pelvis', 238, ca - 3, 14, 0], ['pelvis', 250, ca, 16, -2.5], ['pelvis', 262, ca - 1.5, 17.75, -2.75], ['pelvis', 270, ca * 0.65, 14, -3], ['pelvis', 275, 7, 8, -3],
  ] : [
    // Él: el trapecio baja del cuello al hombro, el pecho sale a la altura de los pectorales, la
    // cintura entra y las nalgas van hacia atrás (de perfil ya no es una tabla).
    ['cuello', 116, 9.4, 9.2, -1.5], ['cuello', 128, 9.8, 9.6, -2], ['cuello', 136, 11.6, 10.4, -2.5],
    ['pecho', 142, 22, 11.5, -3], ['pecho', 146, ho - 4, 13, -2.5], ['pecho', 152, ho, 14.2, -1.5],
    ['pecho', 164, lerp(ho, bu, 0.55), 15.2, 1.2], ['pecho', 174, bu + 1, 15.8, 2.2], ['pecho', 182, bu - 0.5, 15, 1.8], ['pecho', 190, lerp(bu, ci, 0.5), 13.4, 1.2],
    ['cintura', 200, ci + 1, 12.4, 1.2], ['cintura', 212, ci, 12, 1.2], ['cintura', 224, lerp(ci, ca, 0.2), 12.2, 0.6],
    ['pelvis', 238, ca - 1.5, 13.2, -0.4], ['pelvis', 250, ca, 15, -2.2], ['pelvis', 260, ca - 0.6, 15.8, -3], ['pelvis', 268, ca * 0.72, 13, -3], ['pelvis', 275, 8, 8, -2.5],
  ];
  return {
    ...pj, FILAS,
    CADERA_X: ca - pj.r.muslo[0],
    HOMBRO_X: ho - (pj.femenino ? 4 : 4.5),
    L: { muslo: m.piernas * 0.53, espinilla: m.piernas * 0.47, pie: pj.femenino ? 16 : 18, dedos: 8, brazo: pj.femenino ? 58 : 61, antebrazo: pj.femenino ? 50 : 53, mano: pj.femenino ? 25 : 27 },
  };
}

/** Ella: medidas aprobadas. */
export const ELLA_3D: Personaje3D = geometria({
  id: 'ella', femenino: true, escala: 1,
  c: { piel: '#f4cfb0', sombra: '#e6b794', contorno: '#a27667', pelo: '#2b1d22', peloLuz: '#4a3a58', ojos: '#3a2418', boca: '#b8605a', rubor: '#ee7f86' },
  medidas: { hombros: 60, bustoAncho: 50, bustoVolumen: 30, cintura: 42, cadera: 63, piernas: 157 },
  r: { muslo: [15.5, 12.6, 7.5], pierna: [7.5, 7.3, 4.2], pie: [4.2, 3.8, 2.8], brazo: [7, 6.4, 4.6], ante: [4.6, 4.8, 3.3] },
});

const hombres = new Map<string, Personaje3D>();
/** Él (o cualquier hombre del juego) con los colores de su `Look`. */
export function hombre3D(look: Look): Personaje3D {
  const clave = `${look.piel}${look.pelo}`;
  let pj = hombres.get(clave);
  if (!pj) {
    pj = geometria({
      id: 'el', femenino: false, escala: 1,
      c: { piel: look.piel, sombra: oscurecer(look.piel, 0.1), contorno: oscurecer(look.piel, 0.36), pelo: look.pelo, peloLuz: oscurecer(look.pelo, -0.6), ojos: '#2a1a10', boca: '#a0584e', rubor: '#e58a7e' },
      medidas: { hombros: 72, bustoAncho: 62, bustoVolumen: 0, cintura: 52, cadera: 58, piernas: 160 },
      r: { muslo: [15, 13, 8], pierna: [8, 8.2, 4.7], pie: [4.6, 4.2, 3.1], brazo: [8, 7.6, 5.4], ante: [5.4, 5.6, 3.9] },
    });
    hombres.set(clave, pj);
  }
  return pj;
}

/* =====================================================================
   ROPA
   ===================================================================== */
export type TipoRopaElla = 'vestido' | 'escena' | 'bikini' | 'topFuera' | 'desnuda';
export interface RopaElla { tipo: TipoRopaElla; arriba: string; abajo: string; zapatos: string }
/** Ropa de siempre (`Ropa`) → ropa del cuerpo 3D. */
export function ropaDeElla(r: Ropa, piel = ELLA_3D.c.piel): RopaElla {
  const tipo: TipoRopaElla = r.tipo === 'desnuda' ? 'desnuda' : r.tipo === 'bikini' ? (r.vestido === piel ? 'topFuera' : 'bikini') : r.tipo === 'short' ? 'escena' : 'vestido';
  return { tipo, arriba: r.vestido, abajo: r.short ?? r.vestido, zapatos: r.zapatos };
}
export interface RopaEl { arriba: string; abajo: string; zapatos: string }

/* =====================================================================
   MATEMÁTICA 3D (x a la derecha, y hacia los pies, z hacia adelante)
   ===================================================================== */
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const mix = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const largo = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
const norm = (a: V3): V3 => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mm = (A: M3, B: M3): M3 => { const r: number[] = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]); return r; };
const mv = (A: M3, p: V3): V3 => [A[0] * p[0] + A[1] * p[1] + A[2] * p[2], A[3] * p[0] + A[4] * p[1] + A[5] * p[2], A[6] * p[0] + A[7] * p[1] + A[8] * p[2]];
const rX = (g: number): M3 => { const c = Math.cos(rad(g)), s = Math.sin(rad(g)); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const rY = (g: number): M3 => { const c = Math.cos(rad(g)), s = Math.sin(rad(g)); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const rZ = (g: number): M3 => { const c = Math.cos(rad(g)), s = Math.sin(rad(g)); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const escM = (k: number): M3 => [k, 0, 0, 0, k, 0, 0, 0, k];
interface Tr { R: M3; t: V3 }
const ap3 = (T: Tr, p: V3): V3 => add(mv(T.R, p), T.t);
const comp = (A: Tr, B: Tr): Tr => ({ R: mm(A.R, B.R), t: add(mv(A.R, B.t), A.t) });
const piv = (c: V3, R: M3): Tr => ({ R, t: sub(c, mv(R, c)) });
const adelante = (g: number): M3 => rX(-g);

function hueso(s: number, incl: number, L: number, abre: number, giro = 0): V3 {
  let x = 0, z = Math.sin(rad(incl)) * L;
  const y = Math.cos(rad(incl)) * L;
  const g = rad(giro);
  x = s * Math.sin(g) * z; z = Math.cos(g) * z;
  const a = s * rad(abre);
  return [x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a), z];
}

/**
 * El grosor de brazos y piernas de él a lo largo de cada hueso: [dónde (0 a 1), radio, cuánto sale
 * hacia adelante (+) o atrás (-)]. Con esto el brazo tiene hombro, bíceps y codo; el antebrazo su
 * panza; el muslo se llena arriba y la pantorrilla abulta hacia atrás. Ella sigue con sus tres radios.
 */
type Perfil = readonly (readonly [number, number, number?])[];
const PERFIL_EL: Record<'muslo' | 'pierna' | 'brazo' | 'ante', Perfil> = {
  muslo: [[0, 15, 0], [0.15, 15.2, 0.6], [0.35, 14.1, 1.6], [0.55, 12.3, 1.3], [0.75, 10.1, 0.6], [0.9, 8.7, 0.7], [1, 8.2, 0.9]],
  pierna: [[0, 8.2, 0.9], [0.1, 7.8, 0], [0.28, 8.8, -2.3], [0.45, 8, -1.9], [0.62, 6.4, -0.8], [0.8, 5.2, 0], [1, 4.6, 0]],
  brazo: [[0, 8.4], [0.12, 9.2], [0.3, 8.7], [0.5, 8], [0.7, 7.2], [0.88, 6.1], [1, 5.6]],
  ante: [[0, 5.6], [0.15, 6.4], [0.35, 6.2], [0.6, 5], [0.82, 4.1], [1, 3.9]],
};

const J: Record<string, V3> = { pelvis: [120, 256, 0], cintura: [120, 232, 0], pecho: [120, 200, 0], cuello: [120, 140, -2], cabeza: [120, 124, -1.5] };
const CADERA_Y = 258, HOMBRO_Y = 152, PISO = 438;

interface Pierna { s: number; H: V3; K: V3; A: V3; B: V3; T: V3; talon: V3 }
interface Brazo { s: number; S: V3; E: V3; W: V3; F: V3; nudillo: V3; dedos: [V3, V3][]; pulgar: [V3, V3] }
interface Esqueleto { T: Record<string, Tr>; piernas: Pierna[]; brazos: Brazo[]; incl: number }

function esqueleto(pj: Personaje3D, n: Pose3D, incl: number, dy = 0): Esqueleto {
  const T: Record<string, Tr> = {};
  const raiz = comp({ R: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, dy, 0] }, piv(J.pelvis, mm(mm(adelante(incl), rZ(n.ladear)), escM(pj.escala))));
  T.raiz = raiz;
  T.pelvis = comp(raiz, piv(J.pelvis, rZ(n.pelvis)));
  T.cintura = comp(T.pelvis, piv(J.cintura, mm(rZ(n.cintura), adelante(n.cinturaF))));
  T.pecho = comp(T.cintura, piv(J.pecho, mm(rZ(n.pecho), adelante(n.pechoF))));
  T.cuello = comp(T.pecho, piv(J.cuello, mm(rZ(n.cuello), adelante(n.cuelloF))));
  T.cabeza = comp(T.cuello, piv(J.cabeza, mm(mm(rZ(n.cab), rY(n.cabezaGiro)), adelante(n.cabezaF))));
  const L = pj.L;
  const pierna = (s: number): Pierna => {
    const cad = n.cadera + s * n.caderaDif;
    const rod = Math.max(0, n.rodilla + (s > 0 ? Math.max(0, n.rodillaDif) : Math.max(0, -n.rodillaDif)));
    const H = ap3(T.pelvis, [120 + s * pj.CADERA_X, CADERA_Y, 0]);
    const R = raiz.R;
    const K = add(H, mv(R, hueso(s, cad, L.muslo, n.abre, n.giro)));
    const incE = cad - rod;
    const A = add(K, mv(R, hueso(s, incE, L.espinilla, n.abre, n.giro)));
    const incP = incE + 90 - n.pie;
    const B = add(A, mv(R, hueso(s, incP, L.pie, n.abre * 0.5, n.giro)));
    const Tp = add(B, mv(R, hueso(s, incP - n.dedos, L.dedos, n.abre * 0.5, n.giro)));
    const talon = add(A, mv(R, hueso(s, incP + 180, 4.5, n.abre * 0.5, n.giro)));
    return { s, H, K, A, B, T: Tp, talon };
  };
  const brazo = (s: number, ab: number, fab: number, mab: number, pf: number, pff: number, pfm: number, gh: number, gc: number): Brazo => {
    const R = T.pecho.R;
    const S = ap3(T.pecho, [120 + s * pj.HOMBRO_X, HOMBRO_Y - n.hombros, -1.5]);
    const E = add(S, mv(R, hueso(s, pf, L.brazo, ab, gh)));
    const W = add(E, mv(R, hueso(s, pff, L.antebrazo, fab, gc)));
    const F = add(W, mv(R, hueso(s, pfm, L.mano, fab + mab, gc)));
    const dir = norm(sub(F, W));
    let lat = cruz(dir, mv(R, [0, 0, 1]));
    if (largo(lat) < 0.2) lat = mv(R, [1, 0, 0]);
    lat = norm(lat);
    const k = pj.escala, Lm = L.mano * k;
    const nudillo = add(W, mul(dir, Lm * 0.5));
    const dedos = [-1.5, -0.5, 0.5, 1.5].map((i): [V3, V3] => {
      const base = add(nudillo, mul(lat, i * 1.9 * k));
      return [base, add(base, mul(dir, Lm * (Math.abs(i) > 1 ? 0.42 : 0.52)))];
    });
    const pb = add(add(W, mul(dir, Lm * 0.18)), mul(lat, -s * 3 * k));
    return { s, S, E, W, F, nudillo, dedos, pulgar: [pb, add(pb, mul(norm(add(dir, mul(lat, -s * 0.9))), 9 * k))] };
  };
  return {
    T, incl,
    piernas: [pierna(-1), pierna(1)],
    brazos: [brazo(-1, n.di, n.fi, n.mi, n.pi, n.pfi, n.pmi, n.hi, n.ci), brazo(1, n.dd, n.fd, n.md, n.pd, n.pfd, n.pmd, n.hd, n.cd)],
  };
}
const bajoPiernas = (g: Esqueleto): number => Math.max(...g.piernas.flatMap((p) => [p.K[1] + 7.5, p.A[1] + 4.2, p.B[1] + 3.8, p.T[1] + 2.8, p.talon[1] + 3.5]));
const bajoBrazos = (g: Esqueleto): number => Math.max(...g.brazos.flatMap((b) => [b.E[1] + 4.6, b.W[1] + 3.3, b.F[1] + 2.5]));
function bajoTorso(pj: Personaje3D, g: Esqueleto): number {
  let m = -Infinity;
  for (const r of pj.FILAS) {
    const Tr0 = g.T[r[0]];
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      m = Math.max(m, ap3(Tr0, [120 + r[2] * Math.cos(a), r[1], r[4] + r[3] * Math.sin(a)])[1]);
    }
  }
  return Math.max(m, ap3(g.T.cabeza, [120, 98, 0])[1] + 30 * pj.escala);
}
function inclinacionDeApoyo(pj: Personaje3D, n: Pose3D): number {
  let a = 0, b = 130;
  const dif = (inc: number) => { const g = esqueleto(pj, n, inc); return bajoBrazos(g) - bajoPiernas(g); };
  if (dif(a) > 0) return a;
  if (dif(b) < 0) return b;
  for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (dif(m) < 0) a = m; else b = m; }
  return (a + b) / 2;
}
function armar(pj: Personaje3D, n: Pose3D): Esqueleto {
  const incl = n.apoyo > 0.001 ? lerp(n.inclinar, inclinacionDeApoyo(pj, n), n.apoyo) : n.inclinar;
  const g0 = esqueleto(pj, n, incl);
  const dy = PISO - Math.max(bajoPiernas(g0), bajoBrazos(g0), bajoTorso(pj, g0));
  return esqueleto(pj, n, incl, dy);
}

/** Nombres de las articulaciones que se pueden agarrar en el editor. `I` = izquierda de quien mira, `D` = derecha. */
export type Articulacion =
  | 'cabeza' | 'pecho' | 'pelvis'
  | 'hombroI' | 'codoI' | 'manoI' | 'hombroD' | 'codoD' | 'manoD'
  | 'caderaI' | 'rodillaI' | 'tobilloI' | 'caderaD' | 'rodillaD' | 'tobilloD'
  | 'peneRaiz' | 'penePunta';

/** Raíz y punta del pene en 3D, según `pene` (ángulo), `peneLado` y `peneLargo`. Con los valores por defecto queda colgando como antes. */
function peneDe(T: Record<string, Tr>, n: Pose3D): { raiz: V3; punta: V3 } {
  const a = rad(n.pene ?? 9), l = rad(n.peneLado ?? 0), L = 26.3 * (n.peneLargo ?? 1);
  const r0: V3 = [120, 266, 11];
  const d: V3 = [Math.sin(l), Math.cos(l) * Math.cos(a), Math.cos(l) * Math.sin(a)];
  return { raiz: ap3(T.pelvis, r0), punta: ap3(T.pelvis, add(r0, mul(d, L))) };
}

/**
 * Dónde cae cada articulación en el dibujo (mismo marco que `dibujarCuerpo3D`: x = 120 al centro,
 * piso en y = 438), con la misma cámara. Lo usa el editor para poner las manijas sobre el cuerpo.
 */
export function articulaciones3D(pj: Personaje3D, n: Pose3D, giro = 0, elev = 5): Record<Articulacion, [number, number]> {
  const g = armar(pj, n);
  const T = g.T;
  const cg = Math.cos(rad(giro)), sg = Math.sin(rad(giro)), ce = Math.cos(rad(elev)), se = Math.sin(rad(elev));
  const proy = (p: V3): [number, number] => {
    const z = -(p[0] - 120) * sg + p[2] * cg;
    return [120 + (p[0] - 120) * cg + p[2] * sg, PISO + (p[1] - PISO) * ce + z * se];
  };
  const [bI, bD] = g.brazos;
  const [pI, pD] = g.piernas;
  return {
    cabeza: proy(ap3(T.cabeza, [120, 90, 0])),
    pecho: proy(ap3(T.pecho, [120, 178, 0])),
    pelvis: proy(ap3(T.pelvis, [120, 256, 0])),
    hombroI: proy(bI.S), codoI: proy(bI.E), manoI: proy(bI.W),
    hombroD: proy(bD.S), codoD: proy(bD.E), manoD: proy(bD.W),
    caderaI: proy(pI.H), rodillaI: proy(pI.K), tobilloI: proy(pI.A),
    caderaD: proy(pD.H), rodillaD: proy(pD.K), tobilloD: proy(pD.A),
    peneRaiz: proy(peneDe(T, n).raiz), penePunta: proy(peneDe(T, n).punta),
  };
}

/**
 * Los puntos donde se tocan dos cuerpos, en el mismo marco que `dibujarCuerpo3D`: la boca (donde la
 * pinta la cara), la entrada entre las piernas y la raíz y la punta del pene. Con estos se acomoda
 * a la pareja para que de verdad embonen en cualquier postura.
 */
export function contacto3D(pj: Personaje3D, n: Pose3D, giro = 0, elev = 5): { boca: [number, number]; entrada: [number, number]; raiz: [number, number]; punta: [number, number] } {
  const g = armar(pj, n);
  const T = g.T;
  const cg = Math.cos(rad(giro)), sg = Math.sin(rad(giro)), ce = Math.cos(rad(elev)), se = Math.sin(rad(elev));
  const proy = (p: V3): [number, number] => {
    const z = -(p[0] - 120) * sg + p[2] * cg;
    return [120 + (p[0] - 120) * cg + p[2] * sg, PISO + (p[1] - PISO) * ce + z * se];
  };
  // la boca, igual que la dibuja `cara`: sobre el óvalo, girada con la cabeza
  const ment = proy(ap3(T.cabeza, [120, 131, 2])), arr = proy(ap3(T.cabeza, [120, 95, 2]));
  const ang = Math.atan2(arr[0] - ment[0], -(arr[1] - ment[1]));
  const fw = mv(T.cabeza.R, [0, 0, 1]);
  const th = Math.atan2(fw[0] * cg + fw[2] * sg, -fw[0] * sg + fw[2] * cg);
  const bx = BOCA_AFUERA * pj.escala * 31 * Math.sin(th), by = 0.68 * pj.escala * (122 - 135);
  const boca: [number, number] = [ment[0] + bx * Math.cos(ang) - by * Math.sin(ang), ment[1] + bx * Math.sin(ang) + by * Math.cos(ang)];
  const p = peneDe(T, n);
  return { boca, entrada: proy(ap3(T.pelvis, [120, 276, 1])), raiz: proy(p.raiz), punta: proy(p.punta) };
}

/* =====================================================================
   DIBUJO 2D
   ===================================================================== */
type Pt = [number, number] | P2;
const circ = (C: Pt, r: number): string => `M${f(C[0] - r)} ${f(C[1])}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
function tramo(A: Pt, B: Pt, rA: number, rB: number): string {
  const dx = B[0] - A[0], dy = B[1] - A[1];
  const Lg = Math.hypot(dx, dy) || 0.001;
  const nx = -dy / Lg, ny = dx / Lg;
  return `M${f(A[0] + nx * rA)} ${f(A[1] + ny * rA)}L${f(B[0] + nx * rB)} ${f(B[1] + ny * rB)}L${f(B[0] - nx * rB)} ${f(B[1] - ny * rB)}L${f(A[0] - nx * rA)} ${f(A[1] - ny * rA)}Z${circ(A, rA)}${circ(B, rB)}`;
}
const cadena = (pts: [Pt, number][]): string => pts.slice(1).map((p, i) => tramo(pts[i][0], p[0], pts[i][1], p[1])).join('');
function casco(pts: Pt[]): string {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cz = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [], hi: Pt[] = [];
  for (const q of p) { while (lo.length >= 2 && cz(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (hi.length >= 2 && cz(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  const h = lo.slice(0, -1).concat(hi.slice(0, -1));
  return 'M' + h.map((q) => `${f(q[0])} ${f(q[1])}`).join('L') + 'Z';
}
/** Cada pieza en su propio <path>: juntas en uno, las que se enciman al revés dejarían huecos. */
const partes = (d: string): string => d.split(/(?=M)/).filter((p) => p.trim()).map((p) => `<path d="${p}"/>`).join('');
const unir = (d: string, relleno: string, borde: string, ancho = 1.7): string => !d ? '' :
  `<g fill="${borde}" stroke="${borde}" stroke-width="${ancho}" stroke-linejoin="round">${partes(d)}</g><g fill="${relleno}">${partes(d)}</g>`;
const trazo = (d: string, ancho: number, o: number, color: string): string => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dosLados = (svg: string): string => `${svg}<g transform="matrix(-1 0 0 1 240 0)">${svg}</g>`;
const enMedio = (A: Pt, B: Pt, t: number): [number, number] => [lerp(A[0], B[0], t), lerp(A[1], B[1], t)];

const OVALO: Record<string, string> = { ella: 'M89 92 C89 62 102 52 120 52 C138 52 151 62 151 92 C151 114 138 134 120 135 C102 134 89 114 89 92 Z', el: 'M88 90 C88 60 102 50 120 50 C138 50 152 60 152 90 C152 112 142 130 120 136 C98 130 88 112 88 90Z' };
const FLEQUILLO: Record<string, (c: Colores) => string> = {
  ella: (c) => `<path d="M86 102 C80 56 100 38 122 38 C148 38 162 58 154 102 C152 90 148 82 140 80 C128 74 112 78 102 86 C96 90 90 96 86 102 Z" fill="${c.pelo}"/><path d="M104 40 C116 34 130 36 140 44" fill="none" stroke="${c.peloLuz}" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.8"/>`,
  el: (c) => `<path d="M85 94 C81 54 100 36 122 36 C147 36 161 54 155 94 C153 82 147 70 137 66 C125 62 110 64 100 70 C93 75 89 84 85 94Z" fill="${c.pelo}"/><path d="M102 42 C114 37 130 38 142 46" fill="none" stroke="${c.peloLuz}" stroke-width="2" stroke-linecap="round" stroke-opacity="0.7"/>`,
};
const PELO_LARGO = (c: Colores) => `<path d="M86 84 C80 40 100 28 122 28 C146 28 164 46 158 86 C162 126 170 170 160 214 L148 210 C150 170 146 130 146 104 L94 104 C94 130 90 170 92 210 L80 214 C72 170 82 126 86 84 Z" fill="${c.pelo}"/>`;
const PELO_LARGO_ATRAS = (c: Colores) => `<path d="M86 84 C80 40 100 28 122 28 C146 28 164 46 158 86 C162 126 170 170 160 214 L80 214 C72 170 82 126 86 84 Z" fill="${c.pelo}"/><path d="M98 70 C96 110 98 160 100 206 M142 70 C144 110 142 160 140 206 M120 44 C118 100 120 160 120 208" fill="none" stroke="${c.peloLuz}" stroke-width="1.8" stroke-linecap="round" stroke-opacity="0.6"/>`;
const NUCA_CORTA = (c: Colores) => `<path d="M86 90 C82 50 100 34 122 34 C146 34 160 50 156 92 C156 112 148 126 120 128 C94 126 86 112 86 90Z" fill="${c.pelo}"/>`;

/** Qué tan afuera va la boca al girar la cabeza (1 = en la orilla). Abajo la cara es más angosta que la
 * esfera: con más de esto, de perfil la boca se sale del óvalo. */
const BOCA_AFUERA = 0.6;

/** Rasgos sobre una esfera: girar la cabeza los desliza; el gesto mueve cejas, ojos y boca. */
function cara(pj: Personaje3D, ge: Gesto, th: number, uid: string): string {
  const c = pj.c, R = 31, hombre = !pj.femenino;
  const X = (phi: number) => 120 + R * Math.sin(rad(phi) + th);
  const C = (phi: number) => Math.cos(rad(phi) + th);
  const ver = (v: number) => clamp((v - 0.08) * 4, 0, 1);
  const ex = (e: string) => (ge.extras as readonly string[]).includes(e);
  let bajo = '', alto = '';
  for (const phi of [-90, 90]) {
    const cc = C(phi), o = ver(cc);
    if (o > 0) bajo += `<g opacity="${o.toFixed(2)}"><ellipse cx="${f(X(phi))}" cy="101" rx="${f(6 * Math.max(0.3, cc))}" ry="9" fill="${c.piel}" stroke="${c.sombra}" stroke-width="1.4"/><path d="M${f(X(phi) - 1.5 * cc)} 96 Q${f(X(phi) + 1.5 * cc)} 101 ${f(X(phi) - cc)} 106" fill="none" stroke="${c.sombra}" stroke-width="1.2"/></g>`;
  }
  const rub = ex('ruborFuerte') ? 0.55 : ex('rubor') ? 0.42 : hombre ? 0 : 0.26;
  if (rub > 0) for (const phi of [-42, 42]) {
    const cc = C(phi), o = ver(cc);
    if (o > 0) bajo += `<ellipse cx="${f(X(phi))}" cy="110" rx="${f((ex('ruborFuerte') ? 9 : 7.5) * Math.max(0.35, cc))}" ry="${ex('ruborFuerte') ? 5.4 : 4.4}" fill="${c.rubor}" fill-opacity="${(rub * o).toFixed(2)}"/>`;
  }
  for (const phi of [-24, 24]) {
    const cc = C(phi), o = ver(cc), k = Math.max(0.3, cc), s = phi < 0 ? -1 : 1;
    if (o <= 0) continue;
    const x = X(phi) + ge.mx * 1.6 * k, y = 98 + ge.my * 1.2;
    const base = 86 - ge.h * 5 - (s === 1 ? ge.as * 3 : 0);
    const inY = base + ge.a * 3.2, outY = base - ge.a * 2.4, mid = (inY + outY) / 2 - 1.4;
    const xi = X(phi) - s * 7 * k, xo = X(phi) + s * 7 * k;
    let ojo: string;
    if (ge.forma === 1) ojo = `<path d="M${f(x - 5.5 * k)} 100 Q${f(x)} 91.5 ${f(x + 5.5 * k)} 100" fill="none" stroke="${c.ojos}" stroke-width="2.2" stroke-linecap="round"/>`;
    else if (ge.forma === 2 || ge.abre < 0.15) ojo = `<path d="M${f(x - 5.5 * k)} 96.5 Q${f(x)} 102 ${f(x + 5.5 * k)} 96.5" fill="none" stroke="${c.ojos}" stroke-width="2.2" stroke-linecap="round"/>`;
    else {
      const ry = (ge.forma === 3 ? Math.max(4.4, Math.min(5, 7 * ge.abre)) : Math.max(3.6, 6 * ge.abre)) * (hombre ? 0.85 : 1);
      ojo = `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(Math.min(5.2, ry + 0.9) * k * (hombre ? 0.9 : 1))}" ry="${f(ry)}" fill="${c.ojos}"/><circle cx="${f(x + 1.5 * k)}" cy="${f(y - Math.min(1.8, ry * 0.4))}" r="${f(1.4 * Math.max(0.6, k))}" fill="#fff"/>` +
        (ge.forma === 3 ? `<path d="M${f(x - 4.8 * k)} ${f(y - ry * 0.55)} Q${f(x)} ${f(y - ry * 1.05)} ${f(x + 4.8 * k)} ${f(y - ry * 0.55)}" fill="none" stroke="${c.ojos}" stroke-width="1.6" stroke-linecap="round"/>` : '') +
        (ex('brillo') ? `<circle cx="${f(x - 1.6 * k)}" cy="${f(y + ry * 0.45)}" r="0.8" fill="#fff" fill-opacity="0.8"/>` : '');
    }
    alto += `<g opacity="${o.toFixed(2)}"><path d="M${f(xi)} ${f(inY)} Q${f((xi + xo) / 2)} ${f(mid)} ${f(xo)} ${f(outY)}" fill="none" stroke="${c.pelo}" stroke-opacity="0.85" stroke-width="${hombre ? 2.6 : 1.9}" stroke-linecap="round"/>${ojo}`;
    if (ex('lagrima') && s < 0) alto += `<path d="M${f(x - 2)} 104 Q${f(x)} 109 ${f(x + 2)} 104 Q${f(x)} 100 ${f(x - 2)} 104Z" fill="#86c8ea"/>`;
    if (ex('llanto')) alto += `<path d="M${f(x)} 102 L${f(x + 1.5 * k)} 128 L${f(x - 1.5 * k)} 128Z" fill="#86c8ea" fill-opacity="0.8"/>`;
    alto += '</g>';
  }
  {
    const cc = C(0), o = ver(cc), k = Math.max(0.25, cc), s = Math.sign(Math.sin(th)) || 1;
    // La nariz queda en la orilla; la boca va más abajo, donde la cara ya es más angosta: va más
    // adentro (como en `contacto3D`) para no salirse del óvalo de perfil.
    const xn = X(0), x = 120 + BOCA_AFUERA * R * Math.sin(th);
    // De perfil la nariz ya la dibuja la silueta: la línea se desvanece.
    const sal = clamp((Math.abs(Math.sin(th)) - 0.45) / 0.45, 0, 1) * ver(cc + 0.5);
    if (o > 0) {
      // De perfil la boca abierta se acorta: si no, baja más que la barbilla.
      const abre = ge.open * (1 - 0.45 * sal);
      const w = 7 * ge.w * k, y0 = 119, cL = y0 - ge.k * 2.2, cR = y0 - ge.k * 2.2 - ge.lado * 3, mid = y0 + ge.k * 6, bb = mid + abre * 22 + 3;
      const bocaO = ex('bocaO');
      const boca = bocaO
        ? `<ellipse cx="${f(x)}" cy="${f(mid + 2 + abre * 5)}" rx="${f(Math.max(2.6 * k, w * 0.55))}" ry="${f(3 + abre * 8)}" fill="#5a1f2a" stroke="${c.boca}" stroke-width="2.2"/>`
        : abre > 0.08
        ? `<path d="M${f(x - w)} ${f(cL)} Q${f(x)} ${f(mid)} ${f(x + w)} ${f(cR)} Q${f(x)} ${f(bb)} ${f(x - w)} ${f(cL)}Z" fill="#6a2530" stroke="${c.boca}" stroke-width="1.2"/>` +
          (ex('dientes') && sal < 0.5 ? `<path d="M${f(x - w * 0.7)} ${f(cL + 0.6)} Q${f(x)} ${f(mid)} ${f(x + w * 0.7)} ${f(cR + 0.6)} L${f(x + w * 0.6)} ${f(cR + 3.4)} Q${f(x)} ${f(mid + 3)} ${f(x - w * 0.6)} ${f(cL + 3.4)}Z" fill="#fff"/>` : '')
        : `<path d="M${f(x - w)} ${f(cL)} Q${f(x)} ${f(mid + 1.4)} ${f(x + w)} ${f(cR)}" fill="none" stroke="${c.boca}" stroke-width="1.9" stroke-linecap="round"/>`;
      const nariz = 1 - sal;
      alto += `<g opacity="${o.toFixed(2)}">${nariz > 0.05 ? `<path d="M${f(xn - k)} 105 Q${f(xn + 0.4 * s)} 108.4 ${f(xn + 2 * k * s)} 106.4" fill="none" stroke="${c.sombra}" stroke-opacity="${nariz.toFixed(2)}" stroke-width="1.5" stroke-linecap="round"/>` : ''}${boca}</g>`;
    }
    if (sal > 0.02) {
      // De perfil solo sobresale la nariz: una curva suave pegada al óvalo, donde la cara todavía es
      // ancha. Labios y barbilla los da el mismo óvalo (antes eran bultos y se veía chueco).
      const xe = 120 + s * 29.5, xi = 120 + s * 20;
      bajo += `<path d="M${f(xi)} 95 L${f(xe)} 95 C${f(xe + s * 2 * sal)} 98 ${f(xe + s * 4.6 * sal)} 103 ${f(xe + s * 3.6 * sal)} 106.5 C${f(xe + s * 2.6 * sal)} 108.6 ${f(xe + s * 0.6)} 109 ${f(xe - s * 0.4)} 109 L${f(xi)} 109Z" fill="${c.piel}"/>`;
    }
  }
  if (ex('sudor')) alto += `<g fill="#86c8ea"><path d="M152 84 C156 91 158 94 155 98 C151 94 149 91 152 84 Z"/><path d="M92 90 C95 95 96 98 93.5 101 C90.5 98 90 95 92 90 Z"/></g>`;
  let nuca = '';
  if (Math.abs(Math.sin(th)) > 0.15) {
    const s = Math.sin(th) > 0 ? -1 : 1, xh = 120 + R * Math.sin(rad(s * 72) + th), borde = s < 0 ? 60 : 180;
    nuca = `<clipPath id="co${uid}"><path d="${OVALO[pj.id]}"/></clipPath><path clip-path="url(#co${uid})" d="M${borde} 30 L${f(xh)} 30 C${f(xh - s * 4)} 70 ${f(xh - s * 3)} 110 ${f(xh + s * 6)} 140 L${borde} 140Z" fill="${c.pelo}"/>`;
  }
  const sx = Math.sin(th) * 10, kx = 0.78 + 0.22 * Math.abs(Math.cos(th));
  const tapa = clamp((-Math.cos(th) - 0.25) * 6, 0, 1);
  return `<path d="${OVALO[pj.id]}" fill="${c.piel}"/>${nuca}${bajo}<g transform="translate(${f(120 + sx)} 0) scale(${kx.toFixed(3)} 1) translate(-120 0)">${FLEQUILLO[pj.id](c)}</g>${alto}` +
    (tapa > 0.02 ? `<g opacity="${tapa.toFixed(2)}">${NUCA_CORTA(c)}</g>` : '');
}

/* =====================================================================
   DIBUJAR UN CUERPO
   ===================================================================== */
export interface OpcionesCuerpo {
  gesto: Gesto;
  /** id único y estable (para los clip-path del SVG) */
  uid: string;
  /** giro de la cámara en grados (0 de frente, 90 de lado) */
  giro?: number;
  /** cámara un poco desde arriba, en grados */
  elev?: number;
  ropaElla?: RopaElla;
  /** null = sin ropa */
  ropaEl?: RopaEl | null;
  /** dibuja solo los brazos (para pintarlos encima de otra figura, como las manos de él en su cabeza) */
  soloBrazos?: boolean;
  /** ella trae lencería: el encaje de las orillas y la mancha de la entrepierna (0 a 100) */
  encaje?: { color: string; mancha: number; seca?: boolean };
  /** él trae el rastro del otro en la verga: 0 nada, 1 blanca de la punta a la base (crece con cada embestida) */
  residuo?: number;
}

export function dibujarCuerpo3D(pj: Personaje3D, n: Pose3D, op: OpcionesCuerpo): string {
  const uid = op.uid;
  const c = pj.c, k = pj.escala;
  const g = armar(pj, n);
  const T = g.T;
  const giro = op.giro ?? 0, elev = op.elev ?? 5;
  const cg = Math.cos(rad(giro)), sg = Math.sin(rad(giro)), ce = Math.cos(rad(elev)), se = Math.sin(rad(elev));
  const camZ = (p: V3) => -(p[0] - 120) * sg + p[2] * cg;
  const camDir = (v: V3) => -v[0] * sg + v[2] * cg;
  const proy = (p: V3): P2 => { const z = camZ(p); return [120 + (p[0] - 120) * cg + p[2] * sg, PISO + (p[1] - PISO) * ce + z * se, z]; };
  const deFrente = (seg: string) => camDir(mv(T[seg].R, [0, 0, 1]));
  const cabezaLejos = camZ(ap3(T.cabeza, [120, 100, 0])) < camZ(ap3(T.pecho, [120, 170, 0])) - 8 * k;
  const desnudaElla = pj.femenino && (op.ropaElla?.tipo ?? 'vestido') === 'desnuda';
  const ropaEl = pj.femenino ? null : op.ropaEl ?? null;

  // Torso: elipses unidas de a pares.
  const fila = (r: Fila, extra: number) => { const Tr0 = T[r[0]]; return { C: ap3(Tr0, [120, r[1], r[4]]), U: mv(Tr0.R, [r[2] + extra, 0, 0]), V: mv(Tr0.R, [0, 0, r[3] + extra]) }; };
  const elipseEn = (y: number, extra: number) => {
    const F = pj.FILAS;
    let i = 0;
    while (i < F.length - 2 && y > F[i + 1][1]) i++;
    const a = F[i], b = F[i + 1], t = clamp((y - a[1]) / (b[1] - a[1]), 0, 1);
    const ea = fila(a, extra), eb = fila(b, extra);
    return { C: mix(ea.C, eb.C, t), U: mix(ea.U, eb.U, t), V: mix(ea.V, eb.V, t) };
  };
  const muestras = (e: { C: V3; U: V3; V: V3 }): P2[] => { const out: P2[] = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; out.push(proy(add(e.C, add(mul(e.U, Math.cos(a)), mul(e.V, Math.sin(a)))))); } return out; };
  const tubo = (ys: number[], extra: number, el: (y: number, x: number) => { C: V3; U: V3; V: V3 } = elipseEn) => { const es = ys.map((y) => muestras(el(y, extra))); return es.slice(1).map((e, i) => casco([...es[i], ...e])).join(''); };
  const pasos = (a: number, b: number, p: number) => { const r: number[] = []; for (let y = a; y < b; y += p) r.push(y); r.push(b); return r; };
  const torso = tubo(pasos(cabezaLejos ? 142 : 116, 275, 3), 0);
  const cuelloAtras = cabezaLejos ? unir(tubo(pasos(116, 146, 3), 0), c.piel, c.contorno) : '';

  // Brazos y piernas por capa: lo que queda detrás del cuerpo se dibuja antes.
  const zPelvis = camZ(ap3(T.pelvis, [120, 250, 0])), zPecho = camZ(ap3(T.pecho, [120, 170, 0]));
  const atrasDe = (A: V3, B: V3) => camZ(mix(A, B, 0.5)) < zPelvis - 7 * k;
  type Capa = { piel: string[]; pie: string[]; abajo: string[]; arriba: string[] };
  const atras: Capa = { piel: [], pie: [], abajo: [], arriba: [] }, frente: Capa = { piel: [], pie: [], abajo: [], arriba: [] };
  const R = pj.r;
  const conZapatos = pj.femenino ? !desnudaElla : !!ropaEl;
  const piernas = g.piernas.map((p) => ({ ...p, h: proy(p.H), kk: proy(p.K), a: proy(p.A), b: proy(p.B), t: proy(p.T), ta: proy(p.talon), atras: false }));
  const tipoElla = op.ropaElla?.tipo ?? 'vestido';
  // Él: cada hueso con su perfil de músculo, en 3D (la pantorrilla abulta hacia atrás desde cualquier ángulo).
  const el = !pj.femenino;
  const latR = norm(mv(T.raiz.R, [1, 0, 0]));
  type Cadena = [Pt, number][];
  const perfil3 = (A: V3, B: V3, perf: Perfil, extra = 0): Cadena => {
    const frenteH = norm(cruz(latR, norm(sub(B, A))));
    return perf.map(([t, r, dz = 0]) => [proy(add(mix(A, B, t), mul(frenteH, dz * k))), (r + extra) * k]);
  };
  // Las cadenas de piel de cada capa, para darles volumen (sombra de un lado, luz del otro).
  const volFrente: Cadena[] = [], volAtras: Cadena[] = [], volBrazos: Cadena[] = [];
  /** El pie de él: cortes anchos y bajos (talón, tobillo, empeine, bola, dedos), no una fila de círculos. Con zapato lleva suela; descalzo, los dedos. */
  const pieEl = (p: Pierna, zapato: boolean): { forma: string; suela: string; dedos: string } => {
    const extra = zapato ? 0.8 : 0;
    const dir = norm(sub(p.T, p.talon));
    let lat = cruz(dir, norm(sub(p.K, p.A)));
    lat = largo(lat) < 0.3 ? latR : norm(lat);
    if (lat[0] * latR[0] + lat[1] * latR[1] + lat[2] * latR[2] < 0) lat = mul(lat, -1);
    const abajo = norm(cruz(dir, lat));
    const corte = (P: V3, w: number, h: number, ex = extra): P2[] => {
      const C = add(P, mul(abajo, (4.2 - h + (zapato ? 0.6 : 0)) * k)), out: P2[] = [];
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; out.push(proy(add(C, add(mul(lat, Math.cos(a) * (w + ex) * k), mul(abajo, Math.sin(a) * (h + ex * 0.6) * k))))); }
      return out;
    };
    const puntos: [V3, number, number][] = [[add(p.talon, mul(dir, -0.6 * k)), 2.6, 3], [p.talon, 3.5, 4], [p.A, 4.1, 4.7], [mix(p.A, p.B, 0.55), 4.7, 3.4], [p.B, 5.1, 2.7], [p.T, 4.3, 1.9], [add(p.T, mul(dir, 1.8 * k)), 2.8, 1.3]];
    const une = (cs: P2[][]): string => cs.slice(1).map((c2, i) => casco([...cs[i], ...c2])).join('');
    const forma = une(puntos.map(([P, w, h]) => corte(P, w, h)));
    // la suela: los mismos cortes, pero solo una tira pegada al piso (sin el tobillo, que no pisa)
    const suela = zapato ? une(puntos.filter((_, i) => i !== 2).map(([P, w]) => corte(P, w + 0.5, 0.85, 0.5))) : '';
    // los dedos: cuatro rayitas entre la bola y la punta, por encima
    const arribaPie = (P: V3, i: number, w: number, h: number): P2 => proy(add(P, add(mul(lat, i * w * k), mul(abajo, (4.2 - 2 * h) * k))));
    const dedos = zapato || camDir(dir) < 0.15 ? '' : [-1.5, -0.5, 0.5, 1.5].map((i) => { const q0 = arribaPie(mix(p.B, p.T, 0.45), i, 1.9, 2.3), q1 = arribaPie(add(p.T, mul(dir, 1.2 * k)), i, 1.35, 1.5); return `M${f(q0[0])} ${f(q0[1])}L${f(q1[0])} ${f(q1[1])}`; }).join('');
    return { forma, suela, dedos };
  };
  const suelas: string[] = [], suelasAtras: string[] = [];
  let dedosPies = '';
  // datos de cada pierna para sus detalles (rodilla, espinilla, tobillo, pliegues del pantalón)
  const datosPiernas: { p: typeof piernas[number]; de: number; musloAtras: boolean; piernaAtras: boolean }[] = [];
  for (const p of piernas) {
    const mA = atrasDe(p.H, p.K), eA = atrasDe(p.K, p.A);
    const cm = mA ? atras : frente, ceL = eA ? atras : frente;
    const muslo: Cadena = el ? perfil3(p.H, p.K, PERFIL_EL.muslo) : [[p.h, R.muslo[0] * k], [enMedio(p.h, p.kk, 0.45), R.muslo[1] * k], [p.kk, R.muslo[2] * k]];
    const pierna: Cadena = el ? perfil3(p.K, p.A, PERFIL_EL.pierna) : [[p.kk, R.pierna[0] * k], [enMedio(p.kk, p.a, 0.3), R.pierna[1] * k], [p.a, R.pierna[2] * k]];
    cm.piel.push(cadena(muslo));
    ceL.piel.push(cadena(pierna));
    (mA ? volAtras : volFrente).push(muslo);
    (eA ? volAtras : volFrente).push(pierna);
    let pie: string;
    if (el) {
      const pe = pieEl(p, conZapatos);
      pie = pe.forma;
      if (pe.suela) (eA ? suelasAtras : suelas).push(pe.suela);
      if (!eA) dedosPies += pe.dedos;
      datosPiernas.push({ p, de: camDir(norm(cruz(latR, norm(sub(p.A, p.K))))), musloAtras: mA, piernaAtras: eA });
    } else pie = cadena([[p.ta, R.pie[0] * 0.85 * k], [p.a, R.pie[0] * k], [p.b, R.pie[1] * k], [p.t, R.pie[2] * k]]);
    (conZapatos ? ceL.pie : ceL.piel).push(pie);
    if (pj.femenino) {
      if (tipoElla === 'escena') cm.abajo.push(tramo(p.h, enMedio(p.h, p.kk, 0.3), (R.muslo[0] + 1) * k, (R.muslo[0] - 0.5) * k));
      else if (tipoElla === 'bikini' || tipoElla === 'topFuera') cm.abajo.push(tramo(p.h, enMedio(p.h, p.kk, 0.1), (R.muslo[0] + 0.6) * k, (R.muslo[0]) * k));
    } else if (ropaEl) {
      cm.abajo.push(cadena(perfil3(p.H, p.K, PERFIL_EL.muslo, 1.1)));
      // el pantalón cae recto de la pantorrilla al tobillo
      ceL.abajo.push(cadena(perfil3(p.K, p.A, PERFIL_EL.pierna, 1.2).map(([q, r], i, l): [Pt, number] => [q, i >= l.length - 3 ? Math.max(r, 6.6 * k) : r])));
    }
    p.atras = mA;
  }
  const brazos = g.brazos.map((b) => {
    const sP = proy(b.S), eP = proy(b.E), wP = proy(b.W), nP = proy(b.nudillo);
    const mano = cadena([[wP, R.ante[2] * k], [nP, (R.ante[2] + 1.1) * k]]) + b.dedos.map(([a, z]) => tramo(proy(a), proy(z), 1.35 * k, 1.05 * k)).join('') + tramo(proy(b.pulgar[0]), proy(b.pulgar[1]), 1.6 * k, 1.25 * k);
    const huesos: Cadena = el
      ? [...perfil3(b.S, b.E, PERFIL_EL.brazo), ...perfil3(b.E, b.W, PERFIL_EL.ante).slice(1)]
      : [[sP, R.brazo[0] * k], [enMedio(sP, eP, 0.35), R.brazo[1] * k], [eP, R.brazo[2] * k], [enMedio(eP, wP, 0.3), R.ante[1] * k], [wP, R.ante[2] * k]];
    const forma = cadena(huesos) + mano;
    const mangaPts: Cadena = el && ropaEl ? perfil3(b.S, b.E, PERFIL_EL.brazo, 0.8).slice(0, 4) : [];
    const manga = mangaPts.length ? cadena(mangaPts) : '';
    const esAtras = camZ(b.S) < zPecho - 7 * k || camZ(mix(b.S, b.W, 0.5)) < zPecho - 14 * k;
    (esAtras ? volAtras : volBrazos).push(huesos);
    return { sP, eP, wP, forma, manga, mangaPts, atras: esAtras };
  });
  const cerca = brazos.filter((b) => !b.atras);
  for (const b of brazos) {
    if (b.atras) { atras.piel.push(b.forma); if (b.manga) atras.arriba.push(b.manga); }
    else frente.piel.push(el ? cadena([[b.sP, 8.4 * k], [enMedio(b.sP, b.eP, 0.12), 9.2 * k], [enMedio(b.sP, b.eP, 0.3), 8.6 * k]]) : cadena([[b.sP, R.brazo[0] * k], [enMedio(b.sP, b.eP, 0.3), (R.brazo[0] - 0.4) * k]]));
  }

  // VOLUMEN (él): la luz viene de arriba a la izquierda. Cada pieza redonda lleva una sombra suave del
  // lado contrario y un brillo del lado de la luz; lo de atrás queda además más apagado.
  const volumen = (cs: Cadena[], color: string, oS: number, oL: number, ancho = false): string => {
    let sombra = '', luz = '';
    for (const pts of cs) {
      const lado = (sgn: number, kOff: number): string => pts.map(([q, r], i) => {
        const a = pts[Math.max(0, i - 1)][0], b = pts[Math.min(pts.length - 1, i + 1)][0];
        const dx = b[0] - a[0], dy = b[1] - a[1], lg = Math.hypot(dx, dy) || 1;
        let nx = -dy / lg, ny = dx / lg;
        if (nx * 0.62 + ny * 0.5 < 0) { nx = -nx; ny = -ny; }
        return `${i ? 'L' : 'M'}${f(q[0] + sgn * nx * r * kOff)} ${f(q[1] + sgn * ny * r * kOff)}`;
      }).join('');
      const rm = pts.reduce((t, q) => t + q[1], 0) / pts.length;
      // lo ancho (el torso) lleva la sombra más pegada a la orilla y más difuminada: si no, se ve una franja
      sombra += `<path d="${lado(1, ancho ? 0.9 : 0.72)}" stroke-width="${f(rm * (ancho ? 0.5 : 0.95))}"/>`;
      luz += `<path d="${lado(-1, ancho ? 0.62 : 0.5)}" stroke-width="${f(rm * (ancho ? 0.3 : 0.42))}"/>`;
    }
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#${ancho ? 'fw' : 'fv'}${uid})"><g stroke="${color}" stroke-opacity="${oS}">${sombra}</g><g stroke="#fff" stroke-opacity="${oL}">${luz}</g></g>`;
  };
  // el torso como una cadena más: el centro de cada corte y su medio ancho en pantalla
  const torsoVol: Cadena = pasos(146, 270, 8).map((y): [Pt, number] => { const e = elipseEn(y, 0); return [proy(e.C), Math.hypot(e.U[0] * cg + e.U[2] * sg, e.V[0] * cg + e.V[2] * sg)]; });
  const tono = oscurecer(c.piel, 0.34);
  const volCuerpo = el ? volumen([torsoVol], tono, 0.5, 0.16, true) + volumen(volFrente, tono, 0.36, 0.2) : '';
  const volAtrasSvg = el && atras.piel.length ? `<g clip-path="url(#ca${uid})"><rect x="-300" y="-100" width="840" height="700" fill="${tono}" fill-opacity="0.16"/>${volumen(volAtras, tono, 0.42, 0.12)}</g>` : '';
  let defsRopa = '';
  const defsEl = el ? `<filter id="fv${uid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="fw${uid}" x="-30%" y="-20%" width="160%" height="140%"><feGaussianBlur stdDeviation="4.5"/></filter>` +
    (cerca.length ? `<clipPath id="cb${uid}">${partes(cerca.map((b) => b.forma).join(''))}</clipPath>` : '') +
    (cerca.length && ropaEl ? `<clipPath id="cm${uid}">${partes(cerca.map((b) => b.manga).join(''))}</clipPath>` : '') +
    (atras.piel.length ? `<clipPath id="ca${uid}">${partes(atras.piel.join(''))}</clipPath>` : '') : '';

  // Piezas planas pegadas a la superficie de un hueso: de frente, de espaldas o de abajo.
  const pieza = (seg: string, z: number, lado: 'frente' | 'espalda' | 'abajo', svg: string, fuerza = 1): string => {
    const fr = lado === 'abajo' ? camDir(mv(T[seg].R, [0, 1, 0])) : deFrente(seg);
    const o = clamp((lado === 'espalda' ? -fr : fr) * 1.4 - 0.15, 0, 1) * fuerza;
    if (o < 0.03) return '';
    const Pp = lado === 'abajo' ? (x: number, y: number) => proy(ap3(T[seg], [x, z, y])) : (x: number, y: number) => proy(ap3(T[seg], [x, y, z]));
    const A0 = Pp(0, 0), A1 = Pp(1, 0), A2 = Pp(0, 1);
    const m = [A1[0] - A0[0], A1[1] - A0[1], A2[0] - A0[0], A2[1] - A0[1], A0[0], A0[1]].map((v) => v.toFixed(4)).join(' ');
    return `<g transform="matrix(${m})" opacity="${o.toFixed(2)}">${svg}</g>`;
  };
  const S = c.sombra, tz = (d: string, a: number, o2: number, col = S) => trazo(d, a, o2, col);
  const m = pj.medidas, ho = m.hombros / 2, bu = m.bustoAncho / 2, ci = m.cintura / 2, ca = m.cadera / 2, bajoBusto = lerp(bu, ci, 0.55);
  const fs = `filter="url(#fs${uid})"`;
  const sepRod = Math.hypot(g.piernas[1].K[0] - g.piernas[0].K[0], g.piernas[1].K[2] - g.piernas[0].K[2]) / k;
  const apertura = clamp((sepRod - 2 * pj.CADERA_X - 9.5) / 55 + Math.max(0, n.cadera - 15) / 130 + Math.max(0, n.giro - 8) / 80, 0, 1);
  const vulva = (): string => {
    const a = apertura, w = 3.2 + a * 3.4, iw = a * 2.6, y0 = 266.5, y1 = 280.5 + a * 1.5, ym = (y0 + y1) / 2 + 1;
    let s = `<path d="M120 ${y0} Q${f(120 - w * 1.15)} ${f(ym - 2)} ${f(120 - w * 0.7)} ${f(ym + 4)} Q${f(120 - w * 0.35)} ${f(y1 - 0.5)} 120 ${f(y1)} Q${f(120 + w * 0.35)} ${f(y1 - 0.5)} ${f(120 + w * 0.7)} ${f(ym + 4)} Q${f(120 + w * 1.15)} ${f(ym - 2)} 120 ${y0}Z" fill="${S}" fill-opacity="${f(0.32 + a * 0.15)}" ${fs}/>`;
    s += tz(`M${f(110.5 - a * 2)} 265 Q${f(114.5 - a * 1.5)} 272 ${f(120 - w * 0.6)} ${f(ym + 3)}`, 1.1, 0.22) + tz(`M${f(129.5 + a * 2)} 265 Q${f(125.5 + a * 1.5)} 272 ${f(120 + w * 0.6)} ${f(ym + 3)}`, 1.1, 0.22);
    if (iw < 0.35) s += tz(`M120 ${y0 + 3} L120 ${f(y1 - 1.5)}`, 1.1, 0.55, '#c48776');
    else { const t1 = y0 + 3, t2 = y1 - 1.2; s += `<path d="M120 ${t1} Q${f(120 - iw)} ${f((t1 + t2) / 2)} 120 ${f(t2)} Q${f(120 + iw)} ${f((t1 + t2) / 2)} 120 ${t1}Z" fill="#d98b86" fill-opacity="${f(0.45 + a * 0.3)}"/>`; }
    return s;
  };
  const busto0 = tipoElla === 'desnuda' || tipoElla === 'topFuera';
  const piezasFrente = [
    pieza('cuello', 6, 'frente', `<path d="M110 122 Q120 139 130 122 L130 114 L110 114Z" fill="${S}" fill-opacity="0.8"/>` + dosLados(tz('M113.5 127 Q115.5 134 118.5 141', 1.2, 0.7))),
    pieza('pecho', 9, 'frente', tz('M117 143.5 Q120 148 123 143.5', 1.4, 0.9) + dosLados(
      tz(`M117.5 145.5 C111 144.5 104 146 ${f(120 - ho + 6)} 149`, 1.8, 0.95) + tz(`M117.5 143.6 C111 142.6 104 144.1 ${f(120 - ho + 6)} 147.1`, 1.1, 0.4, '#fff') +
      tz(`M${f(120 - ho + 1)} 148 Q${f(120 - ho - 1.5)} 156 ${f(120 - ho + 1.5)} 165`, 3.2, 0.5) + tz(`M${f(120 - ho + 6)} 165 Q${f(120 - ho + 8.5)} 172 ${f(120 - bu + 3)} 178`, 1.4, 0.55) +
      tz(`M${f(120 - bu + 1.5)} 182 Q${f(120 - bu + 4.5)} 191 ${f(120 - bajoBusto + 3)} 198`, 2.8, 0.45) +
      (pj.femenino ? '' : tz(`M118 184 Q${f(120 - bu * 0.5)} 190 ${f(120 - bu + 6)} 182`, 1.6, 0.5)))),
    pieza('cintura', 11, 'frente', dosLados(tz(`M${f(120 - ci + 1.5)} 202 Q${f(120 - ci + 4)} 213 ${f(120 - ci + 1.2)} 226`, 2.8, 0.45)) + tz('M120 206 L120 221', 1, 0.45) + `<ellipse cx="120" cy="226" rx="1.2" ry="2" fill="${S}"/>` +
      (pj.femenino ? '' : dosLados(tz('M114 208 L126 208 M114 216 L126 216', 0.9, 0.3)))),
    pieza('pelvis', 12, 'frente', dosLados(tz(`M${f(120 - ca + 7)} 241 Q${f(120 - ca + 12)} 255 113 267`, 1.3, 0.6) + tz(`M${f(120 - ca + 1.5)} 243 Q${f(120 - ca + 3.5)} 253 ${f(120 - ca + 2)} 264`, 2.8, 0.4))),
    desnudaElla ? pieza('pelvis', 7, 'frente', vulva()) + pieza('pelvis', 14, 'frente', `<ellipse cx="120" cy="261" rx="9" ry="5.5" fill="#fff" fill-opacity="0.14" ${fs}/>` + tz('M111.5 265.5 Q120 271 128.5 265.5', 2.2, 0.22)) : '',
    // Pezones de él, sin camisa.
    !pj.femenino && !ropaEl ? pieza('pecho', 14.5, 'frente', dosLados(`<circle cx="${f(120 - bu * 0.55)}" cy="180" r="2.6" fill="${S}"/><circle cx="${f(120 - bu * 0.55)}" cy="180" r="1.1" fill="${oscurecer(c.piel, 0.32)}"/>`)) : '',
  ].join('');
  const piezasEspalda = [
    pieza('pecho', -12, 'espalda', tz('M120 146 L120 198', 1.4, 0.55) + dosLados(tz(`M${f(120 - ho + 9)} 158 Q${f(120 - ho + 5)} 172 ${f(120 - ho + 12)} 186`, 2.4, 0.5) + tz(`M${f(120 - ho + 1)} 148 Q${f(120 - ho - 1.5)} 156 ${f(120 - ho + 1.5)} 165`, 3.2, 0.5))),
    pieza('cintura', -10, 'espalda', tz('M120 200 L120 230', 1.6, 0.6) + dosLados(tz(`M${f(120 - ci + 1.5)} 202 Q${f(120 - ci + 4)} 213 ${f(120 - ci + 1.2)} 226`, 2.8, 0.45))),
    pieza('pelvis', pj.femenino ? -19 : -16, 'espalda', tz('M120 247 Q119.5 259 120 273', 1.7, 0.85) + `<ellipse cx="112" cy="240" rx="1.6" ry="1.2" fill="${S}"/><ellipse cx="128" cy="240" rx="1.6" ry="1.2" fill="${S}"/>` +
      dosLados(tz(`M119 272 Q110 278 ${f(120 - ca + 7)} 270`, 1.8, 0.55) + tz(`M${f(120 - ca + 1.5)} 243 Q${f(120 - ca + 3.5)} 253 ${f(120 - ca + 2)} 264`, 2.8, 0.4))),
  ].join('');
  const piezaAbajo = desnudaElla ? pieza('pelvis', 274, 'abajo', (() => {
    const a = apertura, w = 2.6 + a * 2.6, iw = a * 2.2, v0 = -5, v1 = 7;
    let s = tz('M120 -19 L120 -13.5', 1.5, 0.7);
    s += `<ellipse cx="120" cy="-10.5" rx="2.4" ry="2" fill="#c98f80" fill-opacity="0.55" ${fs}/><ellipse cx="120" cy="-10.5" rx="0.9" ry="0.8" fill="#b5715f" fill-opacity="0.8"/>`;
    s += [0, 60, 120, 180, 240, 300].map((gg) => { const cs = Math.cos(rad(gg)), sn = Math.sin(rad(gg)); return tz(`M${f(120 + cs * 1.1)} ${f(-10.5 + sn)} L${f(120 + cs * 2.4)} ${f(-10.5 + sn * 2.1)}`, 0.5, 0.35, '#b5715f'); }).join('');
    s += `<path d="M120 ${v0} Q${f(120 - w)} ${f((v0 + v1) / 2)} 120 ${v1} Q${f(120 + w)} ${f((v0 + v1) / 2)} 120 ${v0}Z" fill="${S}" fill-opacity="${f(0.4 + a * 0.15)}" ${fs}/>`;
    // los labios de afuera, gorditos, con su brillo
    const labio = oscurecer(c.piel, 0.08), ym2 = (v0 + v1) / 2;
    s += [-1, 1].map((sg) => `<ellipse cx="${f(120 + sg * (w * 0.55 + iw * 0.4))}" cy="${f(ym2)}" rx="${f(w * 0.62)}" ry="${f((v1 - v0) * 0.56)}" fill="${labio}" stroke="${c.contorno}" stroke-width="0.5" stroke-opacity="0.55"/>` +
      `<ellipse cx="${f(120 + sg * (w * 0.75 + iw * 0.4))}" cy="${f(ym2 - 1.6)}" rx="${f(w * 0.2)}" ry="1.6" fill="#fff" fill-opacity="0.35"/>`).join('');
    s += iw < 0.35 ? tz(`M120 ${v0 + 1.5} L120 ${v1 - 1}`, 1.1, 0.6, '#c48776') : `<path d="M120 ${v0 + 1.5} Q${f(120 - iw)} ${f((v0 + v1) / 2)} 120 ${v1 - 1} Q${f(120 + iw)} ${f((v0 + v1) / 2)} 120 ${v0 + 1.5}Z" fill="#d98b86" fill-opacity="${f(0.45 + a * 0.3)}"/>`;
    return s;
  })()) : '';
  const ropaE = op.ropaElla;
  const sombraTop = ropaE && !busto0 ? oscurecer(ropaE.arriba, 0.14) : S;
  const rx = bu / 2, ry = m.bustoVolumen / 2, cyB = 176;
  const busto = ry < 1 ? '' : pieza('pecho', 12 + m.bustoVolumen * 0.25, 'frente', [-1, 1].map((s) => {
    const cx = 120 + s * rx;
    return `<ellipse cx="${f(cx)}" cy="${cyB}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#gb${uid}${s < 0 ? 'I' : 'D'})" ${fs}/><path d="M${f(cx - rx * 0.95)} ${f(cyB + ry * 0.15)}Q${f(cx)} ${f(cyB + ry * 1.25)} ${f(cx + rx * 0.95)} ${f(cyB + ry * 0.15)}Q${f(cx)} ${f(cyB + ry * 0.8)} ${f(cx - rx * 0.95)} ${f(cyB + ry * 0.15)}Z" fill="${sombraTop}" fill-opacity="0.5" ${fs}/>` +
      // Pezones de ella, sin top.
      (busto0 ? `<circle cx="${f(cx + s * rx * 0.08)}" cy="${f(cyB + ry * 0.12)}" r="4.4" fill="${S}" fill-opacity="0.6"/><circle cx="${f(cx + s * rx * 0.08)}" cy="${f(cyB + ry * 0.12)}" r="1.7" fill="#b5715f"/>` : '');
  }).join('') + `<path d="M120 ${f(cyB - ry * 0.05)}L120 ${f(cyB + ry * 0.5)}" stroke="${sombraTop}" stroke-width="1.4" stroke-opacity="0.55" stroke-linecap="round" ${fs}/>`);
  const gluteos = pieza('pelvis', -16, 'espalda', [-1, 1].map((s) => `<ellipse cx="${f(120 + s * ca * 0.48)}" cy="258" rx="${f(ca * 0.5)}" ry="15" fill="url(#gb${uid}${s < 0 ? 'I' : 'D'})" ${fs}/>` +
    // el brillo de cada nalga, arriba y hacia afuera, y la sombra donde se juntan
    `<ellipse cx="${f(120 + s * ca * 0.62)}" cy="252" rx="${f(ca * 0.2)}" ry="5.5" fill="#fff" fill-opacity="${pj.femenino ? 0.32 : 0.07}" ${fs}/>`).join('') +
    `<path d="M120 246 Q118.5 262 120 276" stroke="${S}" stroke-width="3.4" stroke-opacity="0.45" fill="none" ${fs}/>`, pj.femenino ? 1 : ropaEl ? 0 : 0.8);

  // ANATOMÍA DE ÉL: lo que hace que el torso se lea como un cuerpo y no como un tubo. Formas suaves
  // (difuminadas) para el volumen y líneas finas para los bordes de cada músculo; todo en el mismo
  // tono de sombra y con la misma luz, para que se vea parejo desde cualquier ángulo.
  let anatFrente = '', anatEspalda = '', detPiernas = '', detBrazos = '', detPantalon = '', dobladillos = '';
  const enHueso = (P: Pt, Q: Pt, svg: string, o = 1): string => o < 0.04 || !svg ? '' :
    `<g transform="translate(${f(P[0])} ${f(P[1])}) rotate(${f((Math.atan2(Q[1] - P[1], Q[0] - P[0]) * 180) / Math.PI - 90)}) scale(${k.toFixed(3)})" opacity="${o.toFixed(2)}">${svg}</g>`;
  const dist = (P: Pt, Q: Pt): number => Math.hypot(Q[0] - P[0], Q[1] - P[1]) / k;
  if (el) {
    const tA = oscurecer(c.piel, 0.3), tF = oscurecer(c.piel, 0.52);
    const suave = (d: string, o: number, col = tA): string => `<path d="${d}" fill="${col}" fill-opacity="${o}" ${fs}/>`;
    const lz = (cx: number, cy: number, rx: number, ry: number, o: number): string => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#fff" fill-opacity="${o}" ${fs}/>`;
    const X = (dx: number): string => f(120 + dx);
    const px = -bu * 0.52; // el centro de cada pectoral
    // cuello: la sombra bajo la barbilla, los dos músculos que bajan al esternón y la nuez
    anatFrente = pieza('cuello', 6, 'frente', `<path d="M110 122 Q120 139 130 122 L130 114 L110 114Z" fill="${S}" fill-opacity="0.8"/>` +
      dosLados(tz('M113.5 127 Q115.5 134 118.5 141', 1.2, 0.6)) + tz('M119 126 Q121.8 128.8 119 131.6', 1, 0.4) + lz(119.4, 128.8, 1.4, 2, 0.2));
    if (!ropaEl) {
      anatFrente += [
        pieza('pecho', 13, 'frente', tz('M117 143.5 Q120 148 123 143.5', 1.4, 0.9) + tz('M120 151 L120 186', 1.2, 0.34) + dosLados(
          // clavícula (sombra y brillo), trapecio y el hombro
          tz(`M117.5 145.5 C111 144.5 104 146 ${X(-ho + 6)} 149`, 1.8, 0.9) + tz(`M117.5 143.6 C111 142.6 104 144.1 ${X(-ho + 6)} 147.1`, 1.1, 0.4, '#fff') +
          tz(`M112.5 137 Q105 142 ${X(-ho + 8)} 146`, 1.6, 0.32) + tz(`M${X(-ho + 1)} 148 Q${X(-ho - 1.5)} 156 ${X(-ho + 1.5)} 165`, 3.2, 0.4) +
          // el surco entre hombro y pectoral
          tz(`M${X(-ho + 7)} 150 Q${X(-ho + 9)} 160 ${X(-bu + 3)} 170`, 1.2, 0.36) +
          // el pectoral: su sombra de abajo, su borde, cómo sube a la axila y su brillo
          suave(`M118.5 183.5 Q${X(px)} 193 ${X(-bu + 2.5)} 181 Q${X(px)} 187.5 118.5 183.5Z`, 0.6) +
          tz(`M118.2 184 Q${X(px)} 190.5 ${X(-bu + 3)} 181.5`, 1.1, 0.5) + tz(`M${X(-bu + 3)} 181.5 Q${X(-bu + 0.5)} 175 ${X(-bu + 3)} 169`, 1.1, 0.32) +
          lz(120 + px, 171, 9, 6.5, 0.09) +
          // las costillas de lado y el arco donde acaban
          tz(`M${X(-bu + 1)} 188 l4.5 2 M${X(-bu + 1.2)} 193 l4.2 2 M${X(-bu + 1.8)} 198 l3.6 1.8`, 1, 0.3) +
          tz(`M119 189 Q${X(-bu * 0.45)} 191 ${X(-ci + 2.5)} 203`, 1.2, 0.26))),
        // pezones: la areola y la punta
        pieza('pecho', 15, 'frente', dosLados(`<ellipse cx="${X(-bu * 0.55)}" cy="179.5" rx="2.7" ry="2.3" fill="${oscurecer(c.piel, 0.2)}"/><circle cx="${X(-bu * 0.55)}" cy="179.5" r="1.05" fill="${oscurecer(c.piel, 0.36)}"/><circle cx="${X(-bu * 0.55 - 0.5)}" cy="179" r="0.4" fill="#fff" fill-opacity="0.5"/>`)),
        // abdomen: la línea del centro, los tres cortes, el borde de afuera, el brillo de cada cuadro y el ombligo
        pieza('cintura', 11.5, 'frente', tz('M120 189 L120 223.5', 1.3, 0.42) + dosLados(
          tz('M111.5 196.5 Q115.5 198.3 119.4 197', 1, 0.32) + tz('M111 205.5 Q115.3 207.3 119.4 206', 1, 0.32) + tz('M111.2 214.5 Q115.3 216 119.4 215', 1, 0.28) +
          tz('M110.2 190 Q107.6 208 111.4 231', 1.3, 0.3) +
          lz(115.2, 192.5, 3.6, 2.8, 0.13) + lz(115.2, 201.5, 3.6, 2.8, 0.13) + lz(115.3, 210.5, 3.5, 2.8, 0.11) + lz(115.5, 221, 3.3, 4, 0.08) +
          tz(`M${X(-ci + 1.5)} 202 Q${X(-ci + 4)} 213 ${X(-ci + 1.2)} 226`, 2.8, 0.4) + tz(`M${X(-ci + 4.5)} 206 Q${X(-ci + 7.5)} 218 ${X(-ci + 5.5)} 230`, 1, 0.2)) +
          `<ellipse cx="120" cy="226" rx="1.7" ry="2.5" fill="${tF}" fill-opacity="0.75"/>` + tz('M118.2 224.6 Q120 222.6 121.8 224.6', 0.9, 0.5) + tz('M118.6 228.8 Q120 230.2 121.4 228.8', 0.8, 0.45, '#fff')),
        // bajo vientre: las dos líneas que bajan de la cadera a la ingle y el caminito de vello
        pieza('pelvis', 12, 'frente', dosLados(tz(`M${X(-ca + 6)} 240 Q${X(-ca + 12)} 255 113.5 266.5`, 1.5, 0.55) + tz(`M${X(-ca + 1.5)} 243 Q${X(-ca + 3.5)} 253 ${X(-ca + 2)} 264`, 2.8, 0.36)) +
          tz('M120 230 L120 250', 1, 0.2) + lz(120, 246, 8, 6, 0.1) +
          `<path d="${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `M${f(120 + (i % 2 ? 0.7 : -0.7))} ${f(231.5 + i * 2.6)}q${i % 2 ? 1.1 : -1.1} 1 0 2.2`).join('')}" fill="none" stroke="${c.pelo}" stroke-width="0.45" stroke-opacity="0.38" stroke-linecap="round"/>`),
      ].join('');
      anatEspalda = [
        // espalda: el canal de la columna, el trapecio, los omóplatos y los dorsales
        pieza('pecho', -13, 'espalda', suave('M118.8 146 L121.2 146 L121 198 L119 198Z', 0.3) + tz('M120 146 L120 198', 0.8, 0.4) + dosLados(
          tz(`M113 138 Q105 143 ${X(-ho + 7)} 148`, 1.4, 0.3) + tz(`M${X(-ho + 9)} 152 Q110 162 119.2 188`, 1.1, 0.24) +
          tz(`M${X(-23)} 157 Q${X(-27)} 170 ${X(-16)} 184 Q${X(-10.5)} 177 ${X(-9.5)} 163`, 1.1, 0.32) + suave(`M${X(-16)} 184 Q${X(-10.5)} 177 ${X(-9.5)} 163 Q${X(-13)} 176 ${X(-19)} 183Z`, 0.4) + lz(120 - 18, 168, 5, 7, 0.06) +
          tz(`M${X(-ho + 4)} 168 Q${X(-bu + 2)} 188 ${X(-ci + 5)} 204`, 1.2, 0.32) + tz(`M${X(-ho + 1)} 148 Q${X(-ho - 1.5)} 156 ${X(-ho + 1.5)} 165`, 3.2, 0.4))),
        // la zona lumbar: el canal más hondo y los dos músculos que lo flanquean
        pieza('cintura', -10.5, 'espalda', suave('M118.6 198 L121.4 198 L121.2 238 L118.8 238Z', 0.4) + tz('M120 200 L120 236', 0.9, 0.5) +
          dosLados(lz(113.4, 216, 3.4, 13, 0.07) + tz(`M${X(-ci + 1.5)} 202 Q${X(-ci + 4)} 213 ${X(-ci + 1.2)} 226`, 2.8, 0.4))),
        // la raya, los hoyuelos de arriba, el pliegue bajo cada nalga y el hueco del costado
        pieza('pelvis', -16, 'espalda', tz('M120 247 Q119.5 259 120 273', 1.7, 0.85) + tz('M112.4 240.4 L120 247.6 L127.6 240.4', 0.9, 0.24) +
          `<ellipse cx="112" cy="240" rx="1.6" ry="1.2" fill="${S}"/><ellipse cx="128" cy="240" rx="1.6" ry="1.2" fill="${S}"/>` +
          dosLados(tz(`M119 272 Q110 278 ${X(-ca + 7)} 270`, 1.8, 0.55) + tz(`M${X(-ca + 1.5)} 243 Q${X(-ca + 3.5)} 253 ${X(-ca + 2)} 264`, 2.8, 0.36) +
            `<ellipse cx="${X(-ca * 0.74)}" cy="257" rx="3.4" ry="8" fill="${tA}" fill-opacity="0.12" ${fs}/>`)),
      ].join('');
    }
    // PIERNAS: de frente la rótula, la espinilla y el tobillo; por atrás la corva, la pantorrilla y el talón de Aquiles.
    const pelvisX = proy(ap3(T.pelvis, [120, 256, 0]))[0];
    for (const { p, de, musloAtras, piernaAtras } of datosPiernas) {
      const Ls = dist(p.kk, p.a), Lt = dist(p.h, p.kk), so = Math.sign(p.h[0] - pelvisX) || p.s;
      const frenteK = clamp((de - 0.25) * 2, 0, 1), atrasK = clamp((-de - 0.25) * 2, 0, 1), W = (x: number): string => f(so * x);
      if (ropaEl) {
        // pantalón: la raya planchada, los pliegues de la rodilla, el dobladillo y el pliegue de la ingle
        const bB = oscurecer(ropaEl.abajo, 0.45);
        if (!piernaAtras) detPantalon += enHueso(p.kk, p.a, tz(`M0 2 L0 ${f(Ls - 4)}`, 0.9, 0.09 * (frenteK + atrasK), '#fff') +
          tz('M-6.5 -2.5 Q-1.5 1 4 -1.5 M-5.5 3.5 Q0 6 5.5 2.5', 1.1, 0.34, bB) + tz(`M-7.5 ${f(Ls - 2.8)} Q0 ${f(Ls - 1.4)} 7.5 ${f(Ls - 2.8)}`, 1.2, 0.6, bB));
        if (!musloAtras) detPantalon += enHueso(p.h, p.kk, tz(`M0 ${f(Lt * 0.22)} L0 ${f(Lt)}`, 0.9, 0.09 * (frenteK + atrasK), '#fff') +
          tz(`M${W(-9)} ${f(Lt * 0.07)} Q${W(-2)} ${f(Lt * 0.14)} ${W(6)} ${f(Lt * 0.06)}`, 1.1, 0.26 * frenteK, bB));
        continue;
      }
      if (!piernaAtras) detPiernas +=
        enHueso(p.kk, p.a, lz(0, -1.5, 4, 4.8, 0.1) + tz('M-4.6 1.8 Q0 7.6 4.6 1.8', 1.2, 0.4) + tz('M-5.9 -4.5 Q-6.9 0 -5.5 3.6 M5.9 -4.5 Q6.9 0 5.5 3.6', 1, 0.22) +
          (Ls > 30 ? tz(`M0.9 9 L0.5 ${f(Ls * 0.78)}`, 1.4, 0.1, '#fff') + tz(`M${W(-2.2)} 10 Q${W(-3.6)} ${f(Ls * 0.3)} ${W(-1.2)} ${f(Ls * 0.55)}`, 1, 0.17) : '') +
          `<circle cx="${W(3.5)}" cy="${f(Ls - 2)}" r="1.7" fill="#fff" fill-opacity="0.2"/>` + tz(`M${W(2.3)} ${f(Ls - 0.2)} q${W(1.6)} 1.2 ${W(2.7)} -0.6`, 0.8, 0.3), frenteK) +
        enHueso(p.kk, p.a, tz('M-4.6 -0.4 Q0 1.8 4.6 -0.4', 1.1, 0.34) + tz('M-4.4 -7 Q-3.6 -3.5 -4.2 -1.5 M4.4 -7 Q3.6 -3.5 4.2 -1.5', 1, 0.16) +
          (Ls > 30 ? tz(`M0 9 Q-0.7 ${f(Ls * 0.28)} 0 ${f(Ls * 0.5)}`, 1.1, 0.24) + lz(-3.2, Ls * 0.27, 2.6, Ls * 0.12, 0.12) + tz(`M-1.8 ${f(Ls * 0.72)} L-1.5 ${f(Ls * 0.97)} M1.8 ${f(Ls * 0.72)} L1.5 ${f(Ls * 0.97)}`, 0.9, 0.26) : ''), atrasK);
      if (!musloAtras && Lt > 30) detPiernas +=
        enHueso(p.h, p.kk, tz(`M${W(4.6)} ${f(Lt * 0.22)} Q${W(6.6)} ${f(Lt * 0.55)} ${W(3.6)} ${f(Lt * 0.86)}`, 1.1, 0.18) + tz(`M${W(-5.4)} ${f(Lt * 0.74)} Q${W(-2.4)} ${f(Lt * 0.86)} ${W(-4.2)} ${f(Lt * 0.96)}`, 1, 0.22) + lz(0, Lt * 0.45, 4, Lt * 0.2, 0.1), frenteK) +
        enHueso(p.h, p.kk, tz(`M0 ${f(Lt * 0.24)} L0 ${f(Lt * 0.9)}`, 1.1, 0.18), atrasK);
    }
    // BRAZOS de adelante: el borde del hombro, el bíceps, el pliegue del codo y la muñeca.
    for (const b of cerca) {
      const La = dist(b.sP, b.eP), Lf = dist(b.eP, b.wP);
      if (!ropaEl && La > 20) detBrazos += enHueso(b.sP, b.eP, tz(`M-6.5 ${f(La * 0.24)} Q0 ${f(La * 0.37)} 6.5 ${f(La * 0.24)}`, 1.1, 0.22) + tz(`M1 ${f(La * 0.4)} Q2.1 ${f(La * 0.62)} 0.6 ${f(La * 0.86)}`, 1, 0.16) + lz(-2, La * 0.52, 2.4, La * 0.14, 0.12));
      if (Lf > 18) detBrazos += enHueso(b.eP, b.wP, tz('M-3.2 -0.4 Q0 2 3.2 -0.4', 1.1, 0.34) + tz(`M1.6 4 Q2.7 ${f(Lf * 0.3)} 0.6 ${f(Lf * 0.62)}`, 1, 0.16) + lz(-1.5, Lf * 0.25, 1.8, Lf * 0.14, 0.12) + tz(`M-3 ${f(Lf - 1.6)} Q0 ${f(Lf - 0.5)} 3 ${f(Lf - 1.6)}`, 0.9, 0.3));
      // la orilla de la manga
      if (ropaEl && La > 12) dobladillos += enHueso(b.sP, b.eP, tz(`M-8.4 ${f(La * 0.5 - 1.6)} Q0 ${f(La * 0.5 - 0.2)} 8.4 ${f(La * 0.5 - 1.6)}`, 1.1, 0.5, oscurecer(ropaEl.arriba, 0.4)));
    }
  }


  // Pene de él, sin ropa: en 3D para que se vea desde cualquier ángulo.
  let pene = '', peneAtras = false;
  if (!pj.femenino && !ropaEl) {
    const { raiz, punta } = peneDe(T, n), esc0 = ap3(T.pelvis, [120, 274, 7]);
    const rP = proy(raiz), pP = proy(punta), eP = proy(esc0), lP = proy(ap3(T.pelvis, [124, 274, 7]));
    const piel2 = oscurecer(c.piel, 0.06), borde2 = c.contorno;
    // El vello encima de la raíz, los huevos colgando y la verga con su glande, venas y sombra.
    const enP = (x: number, y: number): [number, number] => { const q = proy(ap3(T.pelvis, [x, y, 11.2])); return [q[0], q[1]]; };
    const contorno = [enP(112, 257.4), enP(115.5, 255.6), enP(120, 255), enP(124.5, 255.6), enP(128, 257.4), enP(125.4, 262), enP(120, 266.5), enP(114.6, 262)];
    const vello = [[114, 257.5], [118, 257], [122, 257], [126, 257.5], [116, 260], [120, 259.5], [124, 260], [118, 262.5], [122, 262.5], [120, 265]].map(([x, y]) => enP(x, y));
    pene = velloPubico(contorno, vello, c.pelo, k) +
      huevosEnCuerpo([eP[0], eP[1]], [(lP[0] - eP[0]) / 4, (lP[1] - eP[1]) / 4], 6.2 * k, piel2, borde2) +
      vergaEnCuerpo([rP[0], rP[1]], [pP[0], pP[1]], 8.2 * k, piel2, borde2, n.ereccion ?? 0);
    peneAtras = camZ(punta) < zPelvis - 4;
    // El rastro del otro: se le va poniendo blanca de la punta hacia la base. Poco: un brillo con
    // grumos cerca del glande; mucho: una capa blanca y espesa, un anillo en la base y un hilo que cuelga.
    const br = clamp(op.residuo ?? 0, 0, 1);
    if (br > 0.01) {
      const lx = pP[0] - rP[0], ly = pP[1] - rP[1], L2 = Math.hypot(lx, ly) || 1;
      const dx = lx / L2, dy = ly / L2, nx = -dy, ny = dx;
      const en = (t: number, o: number): string => `${f(rP[0] + lx * t + nx * o)} ${f(rP[1] + ly * t + ny * o)}`;
      const w = 3.9 * k;
      // hasta dónde llega lo blanco (de la punta hacia la raíz)
      const desde = 1 - (0.25 + 0.75 * br) * 0.92;
      const ts = Array.from({ length: 7 }, (_, i) => desde + ((0.99 - desde) * i) / 6);
      const ida = ts.map((t, i) => en(t, w * (0.78 + ((i * 37) % 7) / 26)));
      const vuelta = ts.slice().reverse().map((t, i) => en(t, -w * (0.62 + ((i * 23) % 5) / 18)));
      const blanco = '#fbfaf3';
      pene += `<path d="M${ida.join(' L')} L${vuelta.join(' L')}Z" fill="${blanco}" fill-opacity="${f(0.28 + 0.6 * br)}" stroke="#ffffff" stroke-opacity="${f(0.45 + 0.45 * br)}" stroke-width="0.9" stroke-linejoin="round"/>` +
        // grumos: más y más grandes entre más trae
        ([[0.5, 0.5, 1.3], [0.66, -0.3, 1], [0.8, 0.42, 1.2], [0.92, -0.45, 1], [0.38, -0.15, 0.9], [0.27, 0.35, 1.1], [0.58, 0.05, 0.8]] as const)
          .filter(([t], i) => t >= desde - 0.02 && i < 3 + Math.round(br * 4))
          .map(([t, o, r]) => { const c0 = en(t, w * o).split(' '); return `<ellipse cx="${c0[0]}" cy="${c0[1]}" rx="${f(r * (0.8 + br * 0.6) * k)}" ry="${f(r * 0.7 * (0.8 + br * 0.6) * k)}" fill="#ffffff" fill-opacity="${f(0.6 + 0.35 * br)}"/>`; }).join('') +
        // el brillo húmedo por encima
        `<path d="M${en(Math.max(desde, 0.2), w * 0.4)} L${en(0.94, w * 0.48)}" fill="none" stroke="#ffffff" stroke-opacity="${f(0.35 + 0.55 * br)}" stroke-width="${f(1.1 * k)}" stroke-linecap="round"/>` +
        // el hilo que cuelga de la punta
        `<path d="M${f(pP[0])} ${f(pP[1])} q${f(dx * 3 + nx * 1.5)} ${f(dy * 3 + ny * 1.5 + 2)} ${f(dx * (2 + 4 * br))} ${f(dy * (2 + 4 * br) + 4 + 7 * br)}" fill="none" stroke="${blanco}" stroke-opacity="0.85" stroke-width="${f(0.9 + 0.8 * br)}" stroke-linecap="round"/>` +
        `<circle cx="${f(pP[0] + dx * (2 + 4 * br))}" cy="${f(pP[1] + dy * (2 + 4 * br) + 4 + 7 * br)}" r="${f(0.9 + 0.9 * br)}" fill="${blanco}"/>` +
        // ya muy blanca: un anillo en la base y una gota en los huevos
        (br > 0.55
          ? `<path d="M${en(0.06, w * 1.05)} Q${en(0.0, 0)} ${en(0.06, -w * 1.05)}" fill="none" stroke="${blanco}" stroke-opacity="${f((br - 0.55) * 2)}" stroke-width="${f(1.6 * k)}" stroke-linecap="round"/>` +
            `<ellipse cx="${f(eP[0])}" cy="${f(eP[1] + 4 * k)}" rx="${f(1.3 * k)}" ry="${f(1.8 * k)}" fill="${blanco}" fill-opacity="${f((br - 0.55) * 2)}"/>`
          : '');
    }
  }

  // Ropa del torso
  let ropaTorso = '', ropaAtras = '';
  if (pj.femenino && ropaE && tipoElla !== 'desnuda') {
    const bA = oscurecer(ropaE.arriba, 0.4), bB = oscurecer(ropaE.abajo, 0.45);
    const tiras = (z1: number, z2: number, y1: number, y2: number) => [-1, 1].map((s) => tramo(proy(ap3(T.pecho, [120 + s * 9, y1, z1])), proy(ap3(T.pecho, [120 + s * 11, y2, z2])), 1.6, 1.8)).join('');
    const cf = deFrente('pecho') >= 0;
    const abajo = frente.abajo.join('');
    if (tipoElla === 'escena') {
      ropaTorso = unir(tubo(pasos(236, 275, 3), 0.9) + abajo, ropaE.abajo, bB, 1.6) + unir(tubo(pasos(156, 198, 3), 0.9) + tiras(cf ? 7 : -9, cf ? 11 : -11.5, 143, 158), ropaE.arriba, bA, 1.6) +
        pieza('pecho', 15, 'frente', `<path d="M109 156.5 L120 170 L131 156.5Z" fill="${c.piel}"/>` + trazo('M109 156.5 L120 170 L131 156.5', 1.4, 0.9, bA));
    } else if (tipoElla === 'bikini' || tipoElla === 'topFuera') {
      ropaTorso = unir(tubo(pasos(250, 275, 3), 0.6) + abajo, ropaE.abajo, bB, 1.5) +
        (tipoElla === 'bikini' ? unir(tubo(pasos(166, 188, 3), 0.8) + tiras(cf ? 9 : -9, cf ? 14 : -11, 143, 166), ropaE.arriba, bA, 1.5) : '');
    } else {
      // Vestido: torso y una falda que se abre desde la cadera.
      const falda = (y: number, extra: number) => {
        const t = clamp((y - 236) / 86, 0, 1);
        return { C: ap3(T.pelvis, [120, y, lerp(0, -1, t)]), U: mv(T.pelvis.R, [lerp(ca + 1, ca + 15, t) + extra, 0, 0]), V: mv(T.pelvis.R, [0, 0, lerp(15, 25, t) + extra]) };
      };
      ropaTorso = unir(tubo(pasos(146, 238, 3), 1) + tubo(pasos(236, 322, 4), 0.5, falda), ropaE.arriba, bA, 1.6) +
        pieza('pelvis', 20, 'frente', tz('M120 246 L120 318', 1, 0.3, bA) + dosLados(tz(`M${f(120 - ca)} 260 Q${f(120 - ca - 4)} 290 ${f(120 - ca - 9)} 318`, 1, 0.3, bA)));
    }
    ropaAtras = unir(atras.abajo.join(''), ropaE.abajo, bB, 1.6);
  } else if (ropaEl) {
    const bA = oscurecer(ropaEl.arriba, 0.4), bB = oscurecer(ropaEl.abajo, 0.45), claro = oscurecer(ropaEl.arriba, -0.12);
    const camisaD = tubo(pasos(140, 240, 3), 1.1), pantD = tubo(pasos(232, 275, 3), 1) + frente.abajo.join('');
    defsRopa += `<clipPath id="cs${uid}">${partes(camisaD)}</clipPath><clipPath id="cp${uid}">${partes(pantD)}</clipPath>` +
      (atras.abajo.length ? `<clipPath id="cq${uid}">${partes(atras.abajo.join(''))}</clipPath>` : '');
    const X = (dx: number): string => f(120 + dx);
    // Pantalón: bragueta, bolsas, pliegues de la ingle; por atrás la costura, las bolsas y el pliegue bajo la nalga.
    const pantDet = pieza('pelvis', 14.5, 'frente', tz('M120.8 241 L120.8 262 Q120.6 267 116.8 268.5', 0.9, 0.5, bB) +
        dosLados(tz(`M${X(-ca + 2.5)} 241 Q${X(-ca + 9)} 251 ${X(-ca + 0.8)} 256`, 1, 0.5, bB) + tz('M118.5 270 Q112 268.5 107 263', 1.2, 0.3, bB) + tz('M117 273.5 Q109 273 103 269', 1, 0.22, bB))) +
      pieza('pelvis', -16.5, 'espalda', tz('M120 240 L120 274', 1, 0.4, bB) +
        dosLados(`<path d="M${X(-ca * 0.5 - 5.5)} 246 h11 v9 l-5.5 3 l-5.5 -3Z" fill="none" stroke="${bB}" stroke-width="0.9" stroke-opacity="0.55" stroke-linejoin="round"/>` + tz(`M119 273 Q110 277.5 ${X(-ca + 6)} 271`, 1.3, 0.38, bB)));
    // Camisa: cuello con sus dos solapas, la tira de botones, la bolsa del pecho y los pliegues de la tela.
    const boton = (y: number): string => `<circle cx="120" cy="${y}" r="1.25" fill="${oscurecer(ropaEl.arriba, -0.4)}" stroke="${bA}" stroke-width="0.5"/>`;
    const camisaDet =
      pieza('pecho', 14.5, 'frente', `<path d="M112.5 139.5 L120 153 L127.5 139.5Z" fill="${c.piel}"/><path d="M112.5 139.5 L120 147 L127.5 139.5Z" fill="${oscurecer(c.piel, 0.3)}" fill-opacity="0.35"/>` +
        tz('M118.4 154 L118.4 200 M121.6 154 L121.6 200', 0.8, 0.42, bA) + boton(163) + boton(177) + boton(191) +
        dosLados(`<path d="M120 153.5 L112.2 139.5 L106 143 L111.5 157Z" fill="${claro}" stroke="${bA}" stroke-width="1" stroke-linejoin="round"/>` +
          tz(`M${X(-ho + 5)} 164 Q${X(-bu + 9)} 171 ${X(-bu + 14)} 168`, 2, 0.26, bA)) +
        `<path d="M126.5 171 h10.5 v8.5 l-5.25 3 l-5.25 -3Z" fill="none" stroke="${bA}" stroke-width="0.9" stroke-opacity="0.6" stroke-linejoin="round"/>`) +
      pieza('cintura', 12.5, 'frente', tz('M118.4 200 L118.4 238 M121.6 200 L121.6 238', 0.8, 0.42, bA) + boton(205) + boton(219) + boton(233) +
        tz(`M${X(-ci - 1)} 212 Q${X(-ci + 7)} 216.5 ${X(-ci + 13)} 213`, 1.6, 0.26, bA) + tz(`M${X(ci + 1)} 221 Q${X(ci - 8)} 225.5 ${X(ci - 14)} 221`, 1.6, 0.26, bA)) +
      pieza('pecho', -13.5, 'espalda', `<path d="M109.5 141.5 Q120 147 130.5 141.5 L130.5 137 Q120 142 109.5 137Z" fill="${claro}" stroke="${bA}" stroke-width="0.9" stroke-linejoin="round"/>` +
        tz(`M${X(-ho + 2)} 157 Q120 163 ${X(ho - 2)} 157`, 1, 0.5, bA) + tz('M120 161 L120 200', 0.9, 0.3, bA)) +
      pieza('cintura', -11.5, 'espalda', tz('M120 200 L120 238', 0.9, 0.3, bA) + dosLados(tz(`M${X(-ci - 1)} 216 Q${X(-ci + 8)} 221 ${X(-ci + 14)} 217`, 1.6, 0.26, bA)));
    ropaTorso = unir(pantD, ropaEl.abajo, bB, 1.6) + `<g clip-path="url(#cp${uid})">${volumen([torsoVol], '#000', 0.32, 0.08, true)}${volumen(volFrente, '#000', 0.3, 0.09)}${pantDet}${detPantalon}</g>` +
      unir(camisaD, ropaEl.arriba, bA, 1.6) + `<g clip-path="url(#cs${uid})">${volumen([torsoVol], '#000', 0.26, 0.12, true)}${camisaDet}</g>`;
    ropaAtras = unir(atras.abajo.join(''), ropaEl.abajo, bB, 1.6) + (atras.abajo.length ? `<g clip-path="url(#cq${uid})"><rect x="-300" y="-100" width="840" height="700" fill="#000" fill-opacity="0.2"/></g>` : '') + unir(atras.arriba.join(''), ropaEl.arriba, bA, 1.6);
    // El bulto: con erección se le marca en el pantalón, hacia arriba (la tela no lo deja salir).
    const er = clamp(n.ereccion ?? 0, 0, 1);
    if (er > 0.02) {
      const b0 = ap3(T.pelvis, [120, 270, 13]), b1 = ap3(T.pelvis, [120, 270 - 15 * er, 15 + 4 * er]);
      const bulto = unir(tramo(proy(b0), proy(b1), (2.5 + 4 * er) * k, (2 + 3.4 * er) * k), oscurecer(ropaEl.abajo, -0.08), bB, 1.4);
      if (camZ(b1) >= zPelvis - 2) ropaTorso += bulto;
      else ropaAtras = bulto + ropaAtras;
    }
  }

  // La lencería: encaje en las orillas y la mancha de la entrepierna, encima de la tela.
  let encajeSvg = '';
  if (pj.femenino && op.encaje && (tipoElla === 'bikini' || tipoElla === 'topFuera')) {
    const ec = op.encaje.color;
    const ondas = (y: number, x0: number, x1: number): string => {
      let d = `M${f(x0)} ${y}`;
      for (let x = x0; x < x1; x += 3) d += ` q1.5 2.2 3 0`;
      return `<path d="${d}" fill="none" stroke="${ec}" stroke-width="0.9" stroke-opacity="0.9"/>`;
    };
    encajeSvg += pieza('pelvis', 16, 'frente', ondas(251, 120 - ca + 2, 120 + ca - 2) + ondas(266, 106, 134));
    if (tipoElla === 'bikini') encajeSvg += pieza('pecho', 15, 'frente', ondas(167, 120 - bu - 2, 120 + bu + 2));
    const mm = clamp(op.encaje.mancha, 0, 100) / 100;
    if (mm > 0.02) {
      const col = op.encaje.seca ? '#8a7a5a' : '#3b2a33';
      encajeSvg += pieza('pelvis', 17, 'frente',
        `<ellipse cx="120" cy="${f(270 - mm * 3)}" rx="${f(2.5 + mm * 6)}" ry="${f(2 + mm * 5.5)}" fill="${col}" fill-opacity="${f(0.22 + 0.4 * mm)}" ${fs}/>` +
        (op.encaje.seca ? '' : `<ellipse cx="${f(118.5 - mm)}" cy="${f(267 - mm * 3)}" rx="${f(1 + mm * 1.6)}" ry="${f(0.7 + mm)}" fill="#fff" fill-opacity="${f(0.25 + 0.3 * mm)}"/>`));
    }
  }

  // Cabeza y pelo
  const ment = proy(ap3(T.cabeza, [120, 131, 2])), arr = proy(ap3(T.cabeza, [120, 95, 2]));
  const angCab = (Math.atan2(arr[0] - ment[0], -(arr[1] - ment[1])) * 180) / Math.PI;
  const fw = mv(T.cabeza.R, [0, 0, 1]);
  const th = Math.atan2(fw[0] * cg + fw[2] * sg, -fw[0] * sg + fw[2] * cg);
  const e0 = 0.8 * k, e1 = 0.68 * k;
  const transC = `translate(${f(ment[0])} ${f(ment[1])}) rotate(${f(angCab)}) scale(${e0.toFixed(3)} ${e1.toFixed(3)}) translate(-120 -135)`;
  const centro = proy(ap3(T.cabeza, [120, 96, 0]));
  const peloCuelga = (svg: string) => `<g clip-path="url(#piso${uid})"><g transform="translate(${f(centro[0])} ${f(centro[1])}) rotate(${f(angCab * 0.25)}) scale(${e0.toFixed(3)} ${e1.toFixed(3)}) translate(-120 -96)">${svg}</g></g>`;
  const deEspaldas = Math.cos(th) < -0.35;
  const peloDetras = pj.femenino && !deEspaldas ? peloCuelga(PELO_LARGO(c)) : '';
  const peloDelante = pj.femenino && deEspaldas ? peloCuelga(PELO_LARGO_ATRAS(c)) : '';
  const cabeza = `<g transform="${transC}">${cara(pj, op.gesto, th, uid)}</g>`;

  // Brazos de adelante: su borde se oculta junto al hombro, donde ya lo dibuja el cuerpo.
  const mascaras = cerca.map((b, i) => `<mask id="m${uid}${i}" maskUnits="userSpaceOnUse" x="-300" y="-100" width="840" height="700"><rect x="-300" y="-100" width="840" height="700" fill="#fff"/><circle cx="${f(b.sP[0])}" cy="${f(b.sP[1])}" r="${f(9.5 * k)}" fill="#000"/></mask>`).join('');
  const colorRopaArriba = ropaEl?.arriba ?? c.piel;
  const brazosSvg = cerca.map((b, i) => `<g fill="${c.contorno}" stroke="${c.contorno}" stroke-width="2.2" stroke-linejoin="round" mask="url(#m${uid}${i})">${partes(b.forma)}</g>`).join('') +
    (cerca.length ? `<g fill="${c.piel}">${partes(cerca.map((b) => b.forma).join(''))}</g>` : '') +
    (el && cerca.length ? `<g clip-path="url(#cb${uid})">${volumen(volBrazos, tono, 0.42, 0.2)}${detBrazos}</g>` : '') +
    unir(cerca.map((b) => b.manga).join(''), colorRopaArriba, oscurecer(colorRopaArriba, 0.4), 1.6) +
    (el && ropaEl && cerca.length ? `<g clip-path="url(#cm${uid})">${volumen(cerca.map((b) => b.mangaPts), '#000', 0.22, 0.12)}</g>${dobladillos}` : '') +
    (el ? '' : cerca.map((b) => `<circle cx="${f(b.eP[0])}" cy="${f(b.eP[1])}" r="1.6" fill="${S}" fill-opacity="0.6"/>`).join(''));

  const pielCuerpo = torso + frente.piel.join('');
  const colorPie = pj.femenino ? op.ropaElla?.zapatos ?? '#f4efe6' : ropaEl?.zapatos ?? '#3a2f2a';
  const colorSuela = oscurecer(colorPie, -1.1);
  const sombrasPiernas = el ? '' : piernas.filter((p) => !p.atras).map((p) => {
    const s = p.h[0] < p.kk[0] ? -1 : 1, ddx = p.kk[0] - p.h[0], ddy = p.kk[1] - p.h[1], lg = Math.hypot(ddx, ddy) || 1;
    let nx = -ddy / lg, ny = ddx / lg;
    if (nx * s > 0) { nx = -nx; ny = -ny; }
    const a = enMedio(p.h, p.kk, 0.2), b = enMedio(p.h, p.kk, 0.85), dob = Math.min(1, n.rodilla / 90);
    return tz(`M${f(a[0] + nx * 9 * k)} ${f(a[1] + ny * 9 * k)}L${f(b[0] + nx * 5 * k)} ${f(b[1] + ny * 5 * k)}`, 2.6, 0.35) +
      (dob > 0.15 ? tz(`M${f(p.kk[0] - 5)} ${f(p.kk[1] - 0.5)}Q${f(p.kk[0])} ${f(p.kk[1] + 3 * dob)} ${f(p.kk[0] + 5)} ${f(p.kk[1] - 0.5)}`, 1.3, 0.4 + dob * 0.5) : '');
  }).join('');

  const defs = `<defs>${mascaras}${defsEl}${defsRopa}<filter id="fs${uid}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.3"/></filter>
    <clipPath id="c${uid}">${partes(pielCuerpo)}</clipPath><clipPath id="piso${uid}"><rect x="-600" y="-600" width="1500" height="${PISO + 600}"/></clipPath>
    ${['I', 'D'].map((l) => `<radialGradient id="gb${uid}${l}" cx="${l === 'I' ? '35%' : '65%'}" cy="20%" r="85%"><stop offset="0" stop-color="${sombraTop}" stop-opacity="0"/><stop offset="0.55" stop-color="${sombraTop}" stop-opacity="0"/><stop offset="1" stop-color="${sombraTop}" stop-opacity="0.85"/></radialGradient>`).join('')}</defs>`;
  const cabezaAtrasSvg = cabezaLejos ? peloDetras + cuelloAtras + cabeza + peloDelante : '';
  if (op.soloBrazos) return `${defs}${brazosSvg}`;
  return `${defs}${cabezaAtrasSvg}${cabezaLejos ? '' : peloDetras}${peneAtras ? pene : ''}${unir(atras.piel.join(''), c.piel, c.contorno)}${volAtrasSvg}${unir(atras.pie.join(''), colorPie, oscurecer(colorPie, 0.3), 2)}${unir(suelasAtras.join(''), colorSuela, oscurecer(colorSuela, 0.35), 1.2)}${ropaAtras}` +
    `${unir(pielCuerpo, c.piel, c.contorno)}<g clip-path="url(#c${uid})">${volCuerpo}${el ? anatFrente + anatEspalda : piezasFrente + piezasEspalda}${gluteos}${piezaAbajo}${sombrasPiernas}${detPiernas}${dedosPies ? tz(dedosPies, 0.8, 0.45, c.contorno) : ''}</g>` +
    `${unir(frente.pie.join(''), colorPie, oscurecer(colorPie, 0.3), 2)}${unir(suelas.join(''), colorSuela, oscurecer(colorSuela, 0.35), 1.2)}${ropaTorso}${encajeSvg}${busto}${peneAtras ? '' : pene}${cabezaLejos ? '' : peloDelante}${brazosSvg}${cabezaLejos ? '' : cabeza}`;
}
