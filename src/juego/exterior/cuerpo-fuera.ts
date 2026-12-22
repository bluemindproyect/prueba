import { POSE3D_BASE } from '../cuerpo3d/cuerpo-3d';
import type { Pose3D } from '../cuerpo3d/cuerpo-3d';
import type { Apariencia, CaraFuera, M4, Malla, PoseFuera, V3 } from './contrato';
import { CARAS_FUERA } from './contrato';
import { Forma, color } from './malla';
import { aplicar, entre, escalar, girarX, girarY, girarZ, mezclar, multiplicar, rad, suave, trasladar, unidad, cruz, resta } from './matematicas';

/**
 * CUERPOS DEL MUNDO DE AFUERA
 * ===========================
 * Gente de pocas caras para verse desde arriba. Cada hueso es una figura rígida y `matricesDe` dice
 * dónde va cada una según la pose. Las articulaciones son las mismas de `Pose3D` (mismos nombres,
 * signos y grados), así que una pose del juego sirve aquí pasándola por `desdePose3D`.
 *
 * Las figuras se escriben en las unidades del cuerpo de siempre (el muslo mide 83) y al final se
 * pasan a metros con `k`. En cada figura el origen es la articulación, el hueso cuelga hacia -y y el
 * frente es +z.
 */

/* ---------- partes ---------- */

export type Parte =
  | 'pelvis' | 'falda' | 'cintura' | 'pecho' | 'cuello' | 'cabeza' | 'pelo' | 'melena'
  | 'brazoI' | 'anteI' | 'manoI' | 'brazoD' | 'anteD' | 'manoD'
  | 'musloI' | 'piernaI' | 'zapatoI' | 'musloD' | 'piernaD' | 'zapatoD';

/** Largos de los huesos, en metros. */
export interface Huesos {
  /** metros por unidad del dibujo */
  k: number;
  caderaX: number; hombroX: number;
  brazo: number; antebrazo: number; mano: number;
  muslo: number; espinilla: number;
  /** del tobillo al piso, a la punta y al talón */
  tobillo: number; punta: number; talon: number;
}

export interface Cuerpo {
  piezas: Malla[];
  /** ojos, cejas y boca; se pintan con la matriz `cabeza` */
  caras: Record<CaraFuera, Malla>;
  /** metros, de la suela a la punta del pelo */
  estatura: number;
  /** qué es cada pieza, en el mismo orden que `piezas` */
  partes: Parte[];
  huesos: Huesos;
}

/* ---------- colores ---------- */

/** Aclara (k > 0) u oscurece (k < 0) un color. */
const tono = (hex: string, k: number): V3 => { const c = color(hex), m = k > 0 ? 1 : 0, t = Math.abs(k); return [mezclar(c[0], m, t), mezclar(c[1], m, t), mezclar(c[2], m, t)]; };
/** Un pelo o una ropa casi negros se pierden en la sombra: se suben un poco. */
const visible = (hex: string, minimo: number): string => {
  const c = color(hex), l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
  if (l >= minimo) return hex;
  const s = minimo - l;
  return `#${c.map((v) => Math.round(entre(v + s, 0, 1) * 255).toString(16).padStart(2, '0')).join('')}`;
};

/* ---------- figuras ---------- */

/** Un aro: altura, medio ancho, medio fondo y hacia dónde se corre (adelante, a un lado). */
type Aro = [y: number, rx: number, rz: number, cz?: number, cx?: number];

/** Une aros de abajo hacia arriba y tapa las puntas. */
function funda(f: Forma, aros: Aro[], lados: number, hex: string | V3 | ((j: number, i: number) => string | V3), m?: M4): void {
  const p = (a: Aro, i: number): V3 => { const g = ((i + 0.5) / lados) * Math.PI * 2; return [(a[4] ?? 0) + Math.sin(g) * a[1], a[0], (a[3] ?? 0) + Math.cos(g) * a[2]]; };
  const de = (j: number, i: number): string | V3 => (typeof hex === 'function' ? hex(j, i) : hex);
  for (let j = 0; j < aros.length - 1; j++) for (let i = 0; i < lados; i++) f.cuad(p(aros[j], i), p(aros[j], i + 1), p(aros[j + 1], i + 1), p(aros[j + 1], i), de(j, i), 'liso', m);
  const a0 = aros[0], a1 = aros[aros.length - 1], c = (a: Aro): V3 => [a[4] ?? 0, a[0], a[3] ?? 0];
  for (let i = 0; i < lados; i++) { f.tri(c(a0), p(a0, i + 1), p(a0, i), de(0, i), 'liso', m); f.tri(c(a1), p(a1, i), p(a1, i + 1), de(aros.length - 2, i), 'liso', m); }
}

/** El cráneo, de la barbilla a la coronilla. */
const CRANEO: Record<Apariencia['sexo'], Aro[]> = {
  ella: [[-5, 7, 6, 9], [0, 14.5, 14, 6], [9, 21, 21, 3.5], [20, 25, 25.5, 1], [33, 26.5, 28, -1], [46, 24.5, 26.5, -2], [56, 17, 19, -2], [62, 7, 8, -2]],
  el: [[-6, 11, 9, 9], [0, 17.5, 16, 6], [9, 22.5, 22, 3.5], [20, 25, 25.5, 1], [33, 26.5, 28, -1], [46, 25, 26.5, -2], [56, 17.5, 19, -2], [62, 7, 8, -2]],
};
/** Medio ancho, medio fondo y centro del cráneo a una altura. */
function craneoEn(sexo: Apariencia['sexo'], y: number): [number, number, number] {
  const c = CRANEO[sexo];
  for (let j = 0; j < c.length - 1; j++) if (y <= c[j + 1][0]) { const t = entre((y - c[j][0]) / (c[j + 1][0] - c[j][0]), 0, 1); return [mezclar(c[j][1], c[j + 1][1], t), mezclar(c[j][2], c[j + 1][2], t), mezclar(c[j][3] ?? 0, c[j + 1][3] ?? 0, t)]; }
  const u = c[c.length - 1]; return [u[1], u[2], u[3] ?? 0];
}

/** Pelo pegado al cráneo: `borde` dice hasta qué altura baja en cada dirección (0 es el frente) y `grueso` cuánto sale. */
function casco(f: Forma, sexo: Apariencia['sexo'], borde: (a: number) => number, grueso: (a: number, t: number) => number, hex: string, lados = 16, filas = 5): void {
  const alto = 63, p = (i: number, j: number): V3 => {
    const a = (i / lados) * Math.PI * 2, bajo = borde(a);
    if (j < 0) { const [rx, rz, cz] = craneoEn(sexo, bajo); return [Math.sin(a) * rx * 0.9, bajo, cz + Math.cos(a) * rz * 0.9]; }
    const t = j / filas, y = mezclar(bajo, alto, 1 - (1 - t) ** 1.35), [rx, rz, cz] = craneoEn(sexo, y), g = grueso(a, t);
    if (j === filas) return [0, alto + grueso(Math.PI, 1), cz];
    return [Math.sin(a) * (rx + g), y + g * t * 0.9, cz + Math.cos(a) * (rz + g)];
  };
  for (let i = 0; i < lados; i++) for (let j = -1; j < filas; j++) {
    const c = tono(hex, (i % 2 ? 0.05 : 0) + (j > 2 ? 0.07 : 0));
    if (j === filas - 1) f.tri(p(i, j), p(i + 1, j), p(i, j + 1), c); else f.cuad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), c);
  }
}

/* ---------- cara ---------- */

interface Gesto {
  /** medio ancho y medio alto del ojo; `cerrado`: raya hacia arriba (risa) o hacia abajo (llanto) */
  ojo: [number, number]; cerrado?: 'arriba' | 'abajo'; blanco?: boolean;
  /** altura de la ceja y cuánto sube (+) la punta de adentro */
  ceja: [number, number]; cejaOtra?: number;
  /** boca: medio ancho, curva (+ sonríe), qué tan abierta, y corrida de lado */
  boca: [number, number, number]; lado?: number; dientes?: boolean;
  rubor?: number; lagrimas?: boolean; corazon?: boolean;
}
const GESTOS: Record<CaraFuera, Gesto> = {
  normal: { ojo: [3, 4.4], ceja: [36.5, 0], boca: [5, 0.8, 1.6] },
  feliz: { ojo: [4.2, 2], cerrado: 'arriba', ceja: [38.5, 0.6], boca: [8, 4, 5.5], dientes: true, rubor: 0.6 },
  enojo: { ojo: [3.4, 3], ceja: [33.5, -4.2], boca: [6, -2.6, 1.8] },
  furia: { ojo: [3.8, 3.4], blanco: true, ceja: [32.8, -6], boca: [8, -2.4, 7.5], dientes: true, rubor: 1 },
  triste: { ojo: [3, 3.6], ceja: [36.5, 4], boca: [5.5, -3, 1.6] },
  llanto: { ojo: [4.2, 1.9], cerrado: 'abajo', ceja: [36.5, 5], boca: [7, -3.4, 5.5], rubor: 0.7, lagrimas: true },
  miedo: { ojo: [4.4, 6], blanco: true, ceja: [40.5, 3.6], boca: [6.5, -1.4, 3.6], dientes: true },
  sorpresa: { ojo: [4.4, 6.2], blanco: true, ceja: [42, 0.4], boca: [4, 0, 9] },
  duda: { ojo: [3, 3.4], ceja: [34.5, -1.4], cejaOtra: 5.5, boca: [5, -0.6, 1.6], lado: 3 },
  pena: { ojo: [3, 2.6], ceja: [37.5, 3], boca: [4.5, 1.6, 1.6], rubor: 1.3 },
  enamorado: { ojo: [4.6, 5], corazon: true, ceja: [40, 1.4], boca: [6.5, 3.2, 2.2], rubor: 1 },
};

function hacerCara(a: Apariencia, id: CaraFuera, k: number): Malla {
  const f = new Forma(), g = GESTOS[id], M = escalar(k), piel = a.look.piel, ella = a.sexo === 'ella';
  const enPiel = (x: number, y: number, fuera: number): V3 => { const [rx, rz, cz] = craneoEn(a.sexo, y); return [x, y, cz + (rz + fuera) * Math.sqrt(Math.max(0.04, 1 - (x / (rx + fuera)) ** 2))]; };
  /** Figura plana pegada a la cara: puntos en contra del reloj. */
  const parche = (pts: [number, number][], hex: string | V3, fuera: number): void => {
    const n = pts.length, cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n, c = enPiel(cx, cy, fuera);
    for (let i = 0; i < n; i++) f.tri(c, enPiel(...pts[i], fuera), enPiel(...pts[(i + 1) % n], fuera), hex, 'liso', M);
  };
  const ovalo = (cx: number, cy: number, rx: number, ry: number, hex: string | V3, fuera: number, n = 8): void => parche(Array.from({ length: n }, (_, i): [number, number] => { const t = ((i + 0.5) / n) * Math.PI * 2; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; }), hex, fuera);
  /** Raya gruesa que pasa por varios puntos. */
  const raya = (pts: [number, number][], grueso: number, hex: string | V3, fuera: number): void => { for (let i = 0; i < pts.length - 1; i++) { const [p, q] = [pts[i], pts[i + 1]]; parche([[p[0], p[1] - grueso], [q[0], q[1] - grueso], [q[0], q[1] + grueso], [p[0], p[1] + grueso]], hex, fuera); } };

  const OJO = '#2a1712', ceja = tono(visible(a.look.pelo, 0.12), -0.15), ox = 10.8, oy = 25.5;
  for (const s of [-1, 1]) {
    const x = s * ox;
    if (g.rubor) ovalo(s * 15.5, 15.5, 4.6, 2.6, [mezclar(color(piel)[0], 0.93, 0.35 * g.rubor), mezclar(color(piel)[1], 0.38, 0.35 * g.rubor), mezclar(color(piel)[2], 0.38, 0.35 * g.rubor)], 0.7);
    if (g.cerrado) { const v = g.cerrado === 'arriba' ? 1 : -1; raya([[x - g.ojo[0], oy - v * g.ojo[1]], [x - g.ojo[0] * 0.4, oy + v * g.ojo[1] * 0.7], [x + g.ojo[0] * 0.4, oy + v * g.ojo[1] * 0.7], [x + g.ojo[0], oy - v * g.ojo[1]]], 1.15, OJO, 1.3); }
    else if (g.corazon) parche([[x, oy - 5], [x + 5, oy + 1], [x + 4, oy + 4.4], [x + 1.6, oy + 4.6], [x, oy + 2.6], [x - 1.6, oy + 4.6], [x - 4, oy + 4.4], [x - 5, oy + 1]], '#d9365f', 1.4);
    else {
      if (g.blanco) ovalo(x, oy, g.ojo[0] + 0.9, g.ojo[1] + 0.6, '#fffaf4', 1.1);
      const k2 = g.blanco ? 0.52 : 1;
      ovalo(x, oy, g.ojo[0] * k2, g.ojo[1] * k2, OJO, 1.6);
      ovalo(x + 0.9, oy + g.ojo[1] * 0.4 * k2, 0.9, 1.1, '#ffffff', 2, 5);
      if (ella) raya([[x + s * g.ojo[0] * 0.3, oy + g.ojo[1] * 0.95], [x + s * (g.ojo[0] + 2.4), oy + g.ojo[1] * 0.8 + 0.8]].sort((p, q) => p[0] - q[0]) as [number, number][], 0.8, OJO, 1.8);
    }
    const cy = s > 0 && g.cejaOtra ? g.ceja[0] + g.cejaOtra : g.ceja[0], inc = s > 0 && g.cejaOtra ? 0 : g.ceja[1];
    raya(([[s * 5.6, cy + inc], [s * 11, cy + 0.9 + inc * 0.1], [s * 16.4, cy - 0.8 - inc * 0.45]] as [number, number][]).sort((p, q) => p[0] - q[0]), ella ? 1.15 : 1.75, ceja, 1.6);
    if (g.lagrimas) raya([[x + s * 1.5 - 1.3, 14], [x + s * 1.5 + 1.3, 14]], 7, '#8fd3f5', 1.5);
  }
  // boca: labio de arriba y labio de abajo
  const [an, cu, ab] = g.boca, bx = g.lado ?? 0, by = 6.8, n = 6, arriba: [number, number][] = [], abajo: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * 2 - 1, curva = cu * (t * t - 0.4);
    arriba.push([bx + t * an, by + curva + (1 - t * t) * ab * 0.25 + 0.55]); abajo.push([bx + t * an, by + curva - (1 - t * t) * ab * 0.75 - 0.55]);
  }
  const LABIO = ella ? '#b63e52' : '#9a5148', dentro = ab > 3 ? '#5e1f26' : LABIO;
  for (let i = 0; i < n; i++) parche([abajo[i], abajo[i + 1], arriba[i + 1], arriba[i]], dentro, 1.2);
  if (g.dientes) for (let i = 1; i < n - 1; i++) parche([[arriba[i][0], arriba[i][1] - ab * 0.36], [arriba[i + 1][0], arriba[i + 1][1] - ab * 0.36], arriba[i + 1], arriba[i]], '#fffaf4', 1.7);
  return f.hacer();
}

/* ---------- el cuerpo ---------- */

/** Alturas de las articulaciones, igual que en el cuerpo de siempre (de la pelvis hacia arriba). */
const A_CINTURA = 24, A_PECHO = 32, A_CUELLO = 60, A_CABEZA = 16, A_CADERA = -2, A_HOMBRO = 48;
const PUNTA_PELO = 68;

export function crearCuerpo(a: Apariencia): Cuerpo {
  const ella = a.sexo === 'ella', estatura = a.estatura ?? (ella ? 1.66 : 1.78);
  const U = ella
    ? { caderaX: 15.5, hombroX: 30, brazo: 58, antebrazo: 50, mano: 23, muslo: 83.2, espinilla: 73.8, tobillo: 9, punta: 24, talon: 10 }
    : { caderaX: 16, hombroX: 39.5, brazo: 61, antebrazo: 53, mano: 25, muslo: 84.8, espinilla: 75.2, tobillo: 9.5, punta: 28, talon: 11 };
  const k = estatura / (U.tobillo + U.espinilla + U.muslo - A_CADERA + A_CINTURA + A_PECHO + A_CUELLO + A_CABEZA + PUNTA_PELO);
  const M = escalar(k), piel = a.look.piel, pielS = tono(piel, -0.08), ropa = visible(a.look.ropa, 0.1), pelo = visible(a.look.pelo, 0.13);
  // Blusa y pantalón del mismo color es un vestido; si no se pide falda, el pantalón se vuelve de mezclilla.
  const abajo = visible(ella && !a.falda && a.look.pantalon === a.look.ropa ? '#3f5f8f' : a.look.pantalon, 0.13);
  const ropaS = tono(ropa, -0.12), abajoS = tono(abajo, -0.12), zapato = ella ? '#f4efe8' : '#3b2b23', suela = ella ? '#d8cfc4' : '#cfc6b8';
  const partes: Parte[] = [], piezas: Malla[] = [];
  const pieza = (parte: Parte, llenar: (f: Forma) => void): void => { const f = new Forma(); llenar(f); partes.push(parte); piezas.push(new Forma().agregar(f.hacer(), M).hacer()); };

  /* torso */
  pieza('pelvis', (f) => funda(f, ella
    ? [[-20, 15, 12, -3], [-14, 28, 18.5, -3], [-5, 32.5, 20, -3.5], [8, 31, 18.5, -2.5], [24, 25.5, 15, -0.5]]
    : [[-21, 16, 12, -2], [-14, 28, 17.5, -2], [-3, 30.5, 18.5, -2.5], [10, 30, 17, -1.5], [24, 29, 15.5, 0]], 12, abajo));
  // el centro de la falda va aparte: se levanta con los muslos al sentarse
  if (a.falda) pieza('falda', (f) => funda(f, [[-69, 32, 24, 0], [-14, 31.5, 21, -1.5], [2, 29, 18, -2]], 12, (j) => (j === 0 ? tono(abajo, -0.03) : abajo)));
  pieza('cintura', (f) => {
    const vuelo: Aro[] = ella ? [[-14, 34.5, 23, -2.8], [-3, 30.5, 19.5, -1.8], [12, 24, 14.5, 0.5], [26, 24, 14.8, 1.2], [38, 26, 16.5, 2]] : [[-16, 34.5, 22.5, -1.8], [-4, 32.8, 20, -1.2], [12, 31, 17, 0], [26, 32, 17.5, 0.8], [38, 34, 18, 1]];
    funda(f, vuelo, 12, (j) => (j === 0 ? ropaS : ropa));
  });
  pieza('pecho', (f) => {
    if (ella) {
      funda(f, [[-4, 24.5, 15, 1.2], [8, 27, 17.8, 2.6], [18, 28.6, 20, 4.2], [28, 29.5, 18.8, 3.4], [39, 31.5, 15.5, 0.5], [49, 32.5, 12.6, -1.5], [54.5, 26, 11, -2.2], [58.5, 14, 9.6, -2.4]], 12, ropa);
      funda(f, [[54, 18, 12.4, -1], [58.5, 13, 9.5, -2.2], [62, 9.5, 9, -2.2]], 10, piel);
      parcheEscote(f, piel);
    } else {
      funda(f, [[-4, 32.5, 17.5, 0.8], [10, 36, 19.5, 1.6], [24, 39, 21.5, 2.2], [37, 42, 19.5, 0.6], [48, 43.5, 15.5, -1], [54.5, 35, 13.2, -2], [60, 17, 11.5, -2.4]], 12, ropa);
      // cuello de la camisa y su abertura
      funda(f, [[55, 17, 14.5, -1.4], [63, 14.2, 13, -2.6]], 10, tono(ropa, 0.18));
      f.tri([-6.5, 61.5, 10.5], [0, 43, 20.6], [6.5, 61.5, 10.5], pielS);
      for (const y of [31, 19, 7]) f.caja(0, y, 23.6 - Math.abs(y - 24) * 0.1, 2.4, 2.4, 1.6, tono(ropa, 0.55));
    }
  });
  pieza('cuello', (f) => funda(f, ella ? [[-6, 10, 9.5, 0], [4, 8.6, 8.4, 0.5], [20, 8.8, 9, 1.5]] : [[-6, 13.5, 12, -0.5], [4, 11.8, 11, 0.2], [20, 11.5, 11.5, 1.5]], 9, pielS));

  /* cabeza */
  pieza('cabeza', (f) => {
    funda(f, CRANEO[a.sexo], 14, piel);
    const nz = ella ? 26 : 27;
    f.tri([-3, 13, nz - 1.5], [0, 12.4, nz + 4.6], [0, 22.5, nz], pielS).tri([0, 12.4, nz + 4.6], [3, 13, nz - 1.5], [0, 22.5, nz], tono(piel, 0.1)).tri([-3, 13, nz - 1.5], [3, 13, nz - 1.5], [0, 12.4, nz + 4.6], tono(piel, -0.2));
    for (const s of [-1, 1]) if (!ella || !a.look.largo) f.bola(s * 26.5, 21, -1.5, 2.6, 6, 4, pielS, 'liso', { gajos: 6, aros: 4 });
    if (a.barba) {
      const c = tono(pelo, 0.02), g = (i: number): number => ((i - 5) / 5) * 1.75;
      const p = (i: number, y: number, fuera: number): V3 => { const [rx, rz, cz] = craneoEn(a.sexo, y); return [Math.sin(g(i)) * (rx + fuera), y, cz + Math.cos(g(i)) * (rz + fuera)]; };
      const alto = (i: number): number => [22, 21, 15, 7, 3, 2.5, 3, 7, 15, 21, 22][i];
      for (let i = 0; i < 10; i++) f.cuad(p(i, -8, 1), p(i + 1, -8, 1), p(i + 1, -2, 2.4), p(i, -2, 2.4), c).cuad(p(i, -2, 2.4), p(i + 1, -2, 2.4), p(i + 1, alto(i + 1), 1.4), p(i, alto(i), 1.4), c);
      for (const s of [-1, 1]) f.cuad([s < 0 ? -9 : 0, 9.8, nz - 3 + (s < 0 ? 0 : 3.4)], [s < 0 ? 0 : 9, 9.8, nz - 3 + (s < 0 ? 3.4 : 0)], [s < 0 ? 0 : 8, 12.6, nz - 2.4 + (s < 0 ? 3.6 : 0)], [s < 0 ? -8 : 0, 12.6, nz - 2.4 + (s < 0 ? 0 : 3.6)], c);
    }
  });
  const largoPelo = a.look.largo ?? false;
  pieza('pelo', (f) => {
    if (largoPelo) {
      // raya de lado, el pelo enmarca la cara y tapa las orejas
      casco(f, a.sexo, (g) => { const c = Math.cos(g), s = Math.sin(g); return c > 0.72 ? 47 + (s > 0 ? -s * 6 : s * 3) : c > 0.2 ? 22 - (0.72 - c) * 18 : 4; }, (g, t) => 3.2 + (1 - Math.max(0, Math.cos(g))) * 2.6 * (1 - t) + t * 2.2, pelo);
      for (const s of [-1, 1]) funda(f, [[-17, 2.4, 3, 9, s * 21], [-4, 4.6, 6, 8, s * 23], [14, 5, 7.5, 7, s * 25.4], [34, 4.4, 7.5, 9, s * 25], [46, 3, 5, 9, s * 21]], 6, (_, i) => tono(pelo, i % 2 ? 0.08 : 0.02));
    } else if (ella) {
      // recogido en chongo
      casco(f, a.sexo, (g) => { const c = Math.cos(g); return c > 0.7 ? 46 : c > 0.1 ? 33 : 8; }, (_, t) => 2.6 + t * 1.6, pelo);
      f.bola(0, 52, -29, 11, 10, 9.5, tono(pelo, 0.07), 'liso', { gajos: 8, aros: 5 });
    } else {
      // corto: rapado a los lados y con volumen arriba, peinado de lado
      casco(f, a.sexo, (g) => { const c = Math.cos(g), s = Math.sin(g); return c > 0.7 ? 46.5 + s * 1.5 : c > 0.05 ? 30 : c > -0.6 ? 20 : 8; }, (g, t) => a.gorra ? 1.5 : (t < 0.35 ? 1.6 : 2.6 + t * 2.4) + Math.max(0, Math.cos(g)) * (t > 0.1 ? 3.4 : 2) - (t > 0.99 ? 1.4 : 0), pelo);
    }
    if (a.gorra) {
      const g = a.gorra;
      casco(f, a.sexo, () => 41, (_, t) => 6.6 + t * 1.6, g, 14, 4);
      f.cuad([-17, 42, 24], [17, 42, 24], [12.5, 40, 42], [-12.5, 40, 42], tono(g, -0.18)).cuad([-12.5, 39.5, 42], [12.5, 39.5, 42], [17, 40.6, 24], [-17, 40.6, 24], tono(g, -0.4));
    }
  });
  if (largoPelo) pieza('melena', (f) => funda(f, [[-80, 8, 3, -1], [-68, 17, 6, -1], [-46, 23, 8.5, -2], [-22, 25, 10.5, -1], [2, 25, 12, 4], [16, 20, 10, 6]], 10, (_, i) => tono(pelo, i % 2 ? 0.07 : 0)));

  /* brazos */
  for (const [s, L] of [[-1, 'I'], [1, 'D']] as const) {
    const [B, C] = ella ? [8.4, 6.3] : [11.6, 8.8];
    pieza(`brazo${L}`, (f) => {
      f.bola(0, -1.5, 0, B, B * 0.92, B * 1.04, ropa, 'liso', { gajos: 8, aros: 6 });
      const corte = ella ? -27 : -40;
      funda(f, [[corte, B * 1.02, B * 1.06], [-12, B * 1.06, B * 1.1], [-3, B * 0.98, B]], 8, (j) => (j === 0 ? ropaS : ropa));
      funda(f, [[-U.brazo - 1, C * 0.8, C * 0.8], [-U.brazo * 0.9, C * 0.92, C * 0.92], [-U.brazo * 0.55, C * 1.08, C * 1.08], [corte + 1, C * 1.1, C * 1.12]], 8, piel);
    });
    pieza(`ante${L}`, (f) => {
      const D = ella ? 4.1 : 5.6;
      funda(f, [[-U.antebrazo - 1, D, D * 0.92], [-U.antebrazo * 0.45, C * 0.94, C * 0.94], [-5, C * 1.06, C * 1.05], [2, C * 1.0, C * 1.0], [C * 0.85, C * 0.5, C * 0.5]], 8, piel);
      if (!ella && s < 0) funda(f, [[-U.antebrazo + 2, D * 1.25, D * 1.2], [-U.antebrazo + 8, D * 1.28, D * 1.22]], 8, '#2b2b30');
    });
    pieza(`mano${L}`, (f) => {
      const w = ella ? 5.6 : 7, g = ella ? 3.3 : 4;
      // la palma mira hacia adentro cuando el brazo cuelga
      funda(f, [[-U.mano - 1, g * 0.6, w * 0.62], [-U.mano * 0.72, g * 0.95, w * 0.98], [-U.mano * 0.35, g * 1.1, w * 1.08], [2, g * 1.1, w * 0.74]], 8, piel);
      funda(f, [[-15, 1.7, 1.8, w + 2.6, -s * 1.4], [-9, 2.2, 2.4, w + 1.4, -s], [-2, 1.8, 2.2, w * 0.5]], 6, pielS);
    });
  }

  /* piernas */
  for (const L of ['I', 'D'] as const) {
    const s = L === 'I' ? -1 : 1, [A, R, T] = ella ? [16.2, 9.6, 7] : [16.6, 11.2, 8.8];
    pieza(`muslo${L}`, (f) => {
      const Lm = U.muslo;
      if (a.falda) {
        // cada pierna lleva su mitad del vuelo: así la falda camina y se sienta con ella
        funda(f, [[-Lm * 0.86, 24.5, 26, 0, -s * 3], [-Lm * 0.8, 24, 25.5, 0, -s * 3], [-Lm * 0.4, 20.5, 22.5, -1, -s * 1.5], [-8, 17.4, 19.6, -2.5], [6, 14, 16, -2.5]], 12, (j) => (j === 0 ? abajoS : abajo));
        funda(f, [[-Lm - 2, R * 0.72, R * 0.74, 0.6], [-Lm * 0.6, R * 1.15, R * 1.2, 0.8]], 9, piel);
      } else {
        funda(f, [[-Lm - 2, R * 0.84, R * 0.86, 0.6], [-Lm * 0.9, R * 1.0, R * 1.04, 0.8], [-Lm * 0.62, R * 1.22, R * 1.28, 0.8], [-Lm * 0.28, A * 0.98, A * 1.06, 0.2], [-6, A, A * 1.08, -1.5], [6, A * 0.8, A * 0.9, -2]], 10, abajo);
      }
    });
    pieza(`pierna${L}`, (f) => {
      const Le = U.espinilla;
      if (a.falda) funda(f, [[-Le - 2, 4.6, 4.8], [-Le * 0.7, 5.4, 6, -0.6], [-Le * 0.34, R * 0.84, R * 0.96, -1.8], [-5, R * 0.9, R * 0.95, 0.6], [2, R * 0.86, R * 0.92, 0.8], [R * 0.75, R * 0.45, R * 0.45, 0.6]], 9, piel);
      else funda(f, [[-Le + 1, T * 1.06, T * 1.12, 0.4], [-Le * 0.6, T * 1.1, T * 1.2, -0.6], [-Le * 0.3, R * 0.98, R * 1.08, -1.4], [-5, R * 1.08, R * 1.12, 0.6], [3, R * 1.03, R * 1.08, 0.8], [R * 0.8, R * 0.5, R * 0.5, 0.6]], 9, (j) => (j === 0 ? abajoS : abajo));
    });
    pieza(`zapato${L}`, (f) => {
      const w = ella ? 7 : 8.4, y = -U.tobillo, P = U.punta, H = -U.talon, c = (P + H) / 2, h = (P - H) / 2;
      funda(f, [[y, w, h, c], [y + 3, w * 1.02, h * 1.01, c]], 12, suela);
      funda(f, [[y + 3, w * 0.98, h * 0.98, c], [y + 7.5, w * 0.92, h * 0.86, c - 1.5], [y + 11.5, w * 0.78, h * 0.55, c - 6.5], [y + 15.5, w * 0.7, w * 0.8, 0]], 12, (j) => (j === 1 ? tono(zapato, ella ? -0.03 : 0.08) : zapato));
    });
  }

  const caras = {} as Record<CaraFuera, Malla>;
  for (const id of CARAS_FUERA) caras[id] = hacerCara(a, id, k);
  return {
    piezas, partes, caras, estatura,
    huesos: { k, caderaX: U.caderaX * k, hombroX: U.hombroX * k, brazo: U.brazo * k, antebrazo: U.antebrazo * k, mano: U.mano * k, muslo: U.muslo * k, espinilla: U.espinilla * k, tobillo: U.tobillo * k, punta: U.punta * k, talon: U.talon * k },
  };
}

/** Escote redondo de la blusa. */
function parcheEscote(f: Forma, piel: string): void {
  const pts: V3[] = [[-13.5, 55.5, 9.5], [-8, 47, 14.6], [0, 43.5, 16.4], [8, 47, 14.6], [13.5, 55.5, 9.5]];
  for (let i = 0; i < pts.length - 1; i++) f.tri([0, 58, 9.8], pts[i], pts[i + 1], piel);
}

/* ---------- poses ---------- */

/** De pie, tranquila: los brazos un poco despegados y los codos apenas doblados. */
export const POSE_PARADA: PoseFuera = {
  pelvis: 0, cintura: 0, pecho: 0, cuello: 0, cab: 0, inclinar: 0, ladear: 0, cinturaF: 0, pechoF: 0, cuelloF: 0, cabezaGiro: 0, cabezaF: 0, hombros: 0,
  di: 11, fi: 7, mi: -3, pi: -2, pfi: 10, pmi: 14, hi: 0, ci: 0, dd: 11, fd: 7, md: -3, pd: -2, pfd: 10, pmd: 14, hd: 0, cd: 0,
  cadera: 0, rodilla: 0, pie: 0, abre: 4, giro: 0, caderaDif: 0, rodillaDif: 0, alto: 0,
};
export const JUNTAS = Object.keys(POSE_PARADA) as (keyof PoseFuera)[];

export function posePlena(p: Partial<PoseFuera>): PoseFuera { return { ...POSE_PARADA, ...p }; }

/**
 * Trae una pose del juego. Las poses de siempre casi nunca dicen hacia dónde va la mano (`pmi`, `pmd`)
 * porque de frente no se nota; desde arriba sí, así que cuando viene en 0 sigue al antebrazo.
 */
export function desdePose3D(p: Pose3D): PoseFuera {
  const r: PoseFuera = { ...POSE_PARADA };
  for (const j of JUNTAS) if (j !== 'alto') r[j] = p[j] ?? POSE3D_BASE[j];
  if (!p.pmi) r.pmi = r.pfi;
  if (!p.pmd) r.pmd = r.pfd;
  return r;
}

/* ---------- dónde va cada pieza ---------- */

const mueve = (m: M4, x: number, y: number, z: number): M4 => { const r = new Float32Array(m), p = aplicar(m, [x, y, z]); r[12] = p[0]; r[13] = p[1]; r[14] = p[2]; return r; };
const gira = (m: M4, ...gs: M4[]): M4 => gs.reduce(multiplicar, m);
/** El giro de `m` puesto en el punto `p`. */
const enPunto = (m: M4, p: V3): M4 => { const r = new Float32Array(m); r[12] = p[0]; r[13] = p[1]; r[14] = p[2]; return r; };
/** Hueso que cuelga: `adel` grados hacia adelante, `abre` hacia afuera y `giro` para abrir o cerrar lo que va adelante. */
const colgar = (base: M4, p: V3, s: number, adel: number, abre: number, giro: number): M4 => enPunto(gira(base, girarZ(rad(s * abre)), girarY(rad(s * giro)), girarX(rad(-adel))), p);

/**
 * Matriz de cada pieza (mismo orden que `c.piezas`) y la de la cabeza para la cara. El cuerpo se apoya
 * solo en lo que quede más abajo; `alto` lo sube o lo baja de ahí.
 *
 * Dos cosas salen solas, porque `Pose3D` no las tiene: al dar el paso la cadera y los hombros giran en
 * contra, y si la cabeza voltea más de 40 grados los hombros la acompañan.
 */
export function matricesDe(c: Cuerpo, pose: PoseFuera, x: number, z: number, rumbo: number, y = 0): { piezas: M4[]; cabeza: M4 } {
  const n = pose, h = c.huesos, k = h.k;
  const giroPaso = entre(n.caderaDif, -45, 45), giroCab = Math.sign(n.cabezaGiro) * Math.max(0, Math.abs(n.cabezaGiro) - 40) * 0.6;
  const yPelvis = giroPaso * 0.22, yPecho = -giroPaso * 0.34 + giroCab;

  const raiz = gira(trasladar(x, 0, z), girarY(rumbo), girarX(rad(n.inclinar)), girarZ(rad(-n.ladear)));
  const pelvis = gira(raiz, girarY(rad(yPelvis)), girarZ(rad(-n.pelvis)));
  const cintura = gira(mueve(pelvis, 0, A_CINTURA * k, 0), girarY(rad((yPecho - yPelvis) * 0.4)), girarZ(rad(-n.cintura)), girarX(rad(n.cinturaF)));
  const pecho = gira(mueve(cintura, 0, A_PECHO * k, 0), girarY(rad((yPecho - yPelvis) * 0.6)), girarZ(rad(-n.pecho)), girarX(rad(n.pechoF)));
  const cuello = gira(mueve(pecho, 0, A_CUELLO * k, -2 * k), girarY(rad(-yPecho * 0.5)), girarZ(rad(-n.cuello)), girarX(rad(n.cuelloF)));
  const cabeza = gira(mueve(cuello, 0, A_CABEZA * k, 0.5 * k), girarZ(rad(-n.cab)), girarY(rad(n.cabezaGiro - yPecho * 0.5)), girarX(rad(n.cabezaF)));

  const de: Partial<Record<Parte, M4>> = { pelvis, cintura, pecho, cuello, cabeza, pelo: cabeza };
  if (c.partes.includes('falda')) de.falda = colgar(raiz, aplicar(pelvis, [0, A_CADERA * k, 0]), 1, n.cadera, 0, 0);
  if (c.partes.includes('melena')) {
    // el pelo largo sigue a la cabeza a medias: la otra mitad descansa en la espalda
    const nuca = mueve(cabeza, 0, 12 * k, -21 * k), eje = (i: number): V3 => [cabeza[i] * 0.7 + pecho[i], cabeza[i + 1] * 0.7 + pecho[i + 1], cabeza[i + 2] * 0.7 + pecho[i + 2]];
    const ej = unidad(eje(4)), ex = unidad(cruz(ej, eje(8))), ez2 = cruz(ex, ej);
    de.melena = new Float32Array([...ex, 0, ...ej, 0, ...ez2, 0, nuca[12], nuca[13], nuca[14], 1]);
  }

  let bajo = Infinity;
  const toca = (m: M4, p: V3): void => { const v = m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]; if (v < bajo) bajo = v; };

  for (const [s, L, ab, fab, mab, pf, pff, pfm, gh, gc] of [[-1, 'I', n.di, n.fi, n.mi, n.pi, n.pfi, n.pmi, n.hi, n.ci], [1, 'D', n.dd, n.fd, n.md, n.pd, n.pfd, n.pmd, n.hd, n.cd]] as const) {
    const S = aplicar(pecho, [s * h.hombroX, (A_HOMBRO + n.hombros) * k, -1.5 * k]);
    const brazo = colgar(pecho, S, s, pf, ab, gh), E = aplicar(brazo, [0, -h.brazo, 0]);
    const ante = colgar(pecho, E, s, pff, fab, gc), W = aplicar(ante, [0, -h.antebrazo, 0]);
    const mano = colgar(pecho, W, s, pfm, fab + mab, gc);
    de[`brazo${L}`] = brazo; de[`ante${L}`] = ante; de[`mano${L}`] = mano;
    toca(mano, [0, -h.mano, 0]); toca(ante, [0, 0, 0]); toca(ante, [0, -h.antebrazo, 0]);
  }

  // piernas: primero los tobillos, para saber cuál pie carga
  const piernas = ([[-1, 'I'], [1, 'D']] as const).map(([s, L]) => {
    const cad = n.cadera + s * n.caderaDif, rod = Math.max(0, n.rodilla + Math.max(0, s * n.rodillaDif));
    const muslo = colgar(raiz, aplicar(pelvis, [s * h.caderaX, A_CADERA * k, 0]), s, cad, n.abre, n.giro);
    const pierna = colgar(raiz, aplicar(muslo, [0, -h.muslo, 0]), s, cad - rod, n.abre, n.giro);
    return { s, L, muslo, pierna, tobillo: aplicar(pierna, [0, -h.espinilla, 0]), punta: cad - rod - n.pie };
  });
  const piso = Math.min(piernas[0].tobillo[1], piernas[1].tobillo[1]);
  const disparejas = Math.min(1, (Math.abs(n.caderaDif) + Math.abs(n.rodillaDif)) / 14);
  for (const p of piernas) {
    // `pie` es uno solo para los dos pies: con las piernas disparejas, el que carga se acomoda al piso
    const real = p.punta - n.inclinar, plano = n.inclinar + Math.sign(real) * Math.max(0, Math.abs(real) - 12), w = disparejas * (1 - suave(entre((p.tobillo[1] - piso) / 0.12, 0, 1)));
    const zapato = colgar(raiz, p.tobillo, p.s, mezclar(p.punta, plano, w), n.abre * 0.5, n.giro);
    de[`muslo${p.L}`] = p.muslo; de[`pierna${p.L}`] = p.pierna; de[`zapato${p.L}`] = zapato;
    toca(zapato, [0, -h.tobillo, h.punta * 0.82]); toca(zapato, [0, -h.tobillo, -h.talon * 0.82]);
    toca(p.pierna, [0, 0, 9 * k]);
  }
  toca(pelvis, [0, -25 * k, -2 * k]); toca(pelvis, [0, -5 * k, -22 * k]); toca(pelvis, [0, 0, 17 * k]);
  toca(pecho, [0, 40 * k, -15 * k]); toca(pecho, [0, 20 * k, 22 * k]); toca(cabeza, [0, 30 * k, -32 * k]); toca(cabeza, [0, 62 * k, 0]);

  const sube = y + n.alto - bajo, listas = new Set<M4>();
  const piezas = c.partes.map((p) => de[p] ?? pelvis);
  for (const m of [...piezas, cabeza]) if (!listas.has(m)) { listas.add(m); m[13] += sube; }
  return { piezas, cabeza };
}

/* ---------- lo que llevan en la mano ---------- */

/** Cosas chicas que acompañan a algunos movimientos. Son opcionales: el movimiento se entiende sin ellas. */
export type Utileria = 'telefono' | 'bolsa' | 'escoba' | 'manguera' | 'paquete';

export function crearUtileria(u: Utileria): Malla {
  const f = new Forma();
  if (u === 'telefono') f.caja(0, -0.16, 0, 0.014, 0.17, 0.085, '#1d1f26').caja(-0.009, -0.15, 0, 0.004, 0.15, 0.072, '#bfe3ff', 'luz').caja(0.009, -0.15, 0, 0.004, 0.15, 0.072, '#bfe3ff', 'luz');
  if (u === 'bolsa') { funda(f, [[-0.5, 0.1, 0.15], [-0.4, 0.14, 0.19], [-0.24, 0.12, 0.17], [-0.2, 0.09, 0.13]], 8, '#f3ead6'); f.bola(0, -0.2, 0.03, 0.07, 0.07, 0.08, '#d5502f').bola(0.02, -0.2, -0.07, 0.06, 0.08, 0.05, '#6f9a3c'); for (const s of [-1, 1]) f.caja(0, -0.24, s * 0.05, 0.012, 0.18, 0.012, '#c9b994'); }
  // escoba y manguera: el origen es la mano de arriba y van hacia -y
  if (u === 'escoba') { f.tubo(0, -1.12, 0, 0.016, 0.016, 1.3, 6, '#b98a52'); funda(f, [[-1.42, 0.2, 0.05], [-1.2, 0.13, 0.045], [-1.1, 0.03, 0.03]], 8, '#d9b04a'); f.tubo(0, -1.2, 0, 0.07, 0.03, 0.09, 8, '#b23a3a'); }
  if (u === 'manguera') { f.tubo(0, -0.3, 0, 0.018, 0.026, 0.16, 7, '#e0a92e').tubo(0, -0.16, 0, 0.024, 0.024, 0.34, 7, '#3d8a4e'); f.tubo(0, -1.35, 0, 0.09, 0.012, 1.05, 6, '#bfe6fb', 'vidrio'); }
  if (u === 'paquete') f.caja(0, -0.1, 0, 0.26, 0.2, 0.2, '#c79a63', 'madera').caja(0, -0.101, 0, 0.05, 0.202, 0.202, '#e0457b');
  return f.hacer();
}

/** Dónde va la cosa, a partir de las matrices de `matricesDe`. La escoba se acomoda entre las dos manos. */
export function matrizUtileria(c: Cuerpo, u: Utileria, piezas: M4[]): M4 {
  // la mano derecha de la persona es la `I`: la que queda a la izquierda de quien la ve de frente
  const D = piezas[c.partes.indexOf('manoI')], I = piezas[c.partes.indexOf('manoD')], centro = (m: M4): V3 => aplicar(m, [0, -c.huesos.mano * 0.55, 0]);
  if (u === 'telefono') return mueve(D, 0, -c.huesos.mano * 0.2, 0.01);
  if (u === 'bolsa') { const p = centro(D); return enPunto(girarY(Math.atan2(D[8], D[10])), p); }
  if (u === 'paquete') { const a = centro(D), b = centro(I), e = unidad(resta(a, b)); return enPunto(girarY(Math.atan2(-e[2], e[0])), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); }
  if (u === 'manguera') return mueve(D, 0, -c.huesos.mano * 0.55, 0);
  const a = centro(I), b = centro(D), arriba = a[1] > b[1] ? a : b, abajo = a[1] > b[1] ? b : a, ey = unidad(resta(arriba, abajo)), ex = unidad(cruz(ey, [D[8], 0, D[10]])), ez = cruz(ex, ey);
  // el palo se estira o se acorta un poco para que siempre barra el piso
  const piso = Math.min(...(['zapatoI', 'zapatoD'] as const).map((p) => piezas[c.partes.indexOf(p)][13])) - c.huesos.tobillo, k = entre((arriba[1] - piso) / (1.4 * Math.max(0.3, ey[1])), 0.75, 1.35);
  return new Float32Array([...ex, 0, ey[0] * k, ey[1] * k, ey[2] * k, 0, ...ez, 0, ...arriba, 1]);
}
