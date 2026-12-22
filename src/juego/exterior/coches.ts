import type { Malla, V3 } from './contrato';
import { Forma } from './malla';
import { cadena, girarZ, trasladar } from './matematicas';

/** Coches de pocas caras: centrados en el origen, sobre el piso, con el frente hacia +z. */

/** El color del coche de él: se reconoce de lejos. */
export const COCHE_DE_EL = '#b3232b';
export const COLORES_COCHE: readonly string[] = [COCHE_DE_EL, '#e9e7e1', '#2f4d73', '#8d959c', '#33363b', '#4f7f78', '#c98a2e', '#7a2f45'];
/** Medidas para choques y estacionamiento (metros). */
export const MEDIDA_COCHE = { largo: 4.3, ancho: 1.8 } as const;
export const MEDIDA_CAMIONETA = { largo: 4.9, ancho: 1.92 } as const;

const VENTANA = '#2c3b46', NEGRO = '#1d1f23', LLANTA = '#24262a', RIN = '#c3c8cd', CROMO = '#b9bec4', FARO = '#fff3cf', CALAVERA = '#c8161d';
const PI2 = Math.PI / 2;

const tono = (hex: string, k: number): V3 => { const n = parseInt(hex.slice(1), 16); const c = (v: number): number => Math.min(1, (v / 255) * k); return [c((n >> 16) & 255), c((n >> 8) & 255), c(n & 255)]; };

/** Corte del coche visto de frente: mitad del ancho abajo, en la cintura y arriba, con sus alturas. */
interface Corte { z: number; abajo: number; medio: number; arriba: number; y0: number; y1: number; y2: number }

/** Une los cortes de atrás hacia adelante y tapa las puntas. */
function carroceria(f: Forma, cortes: Corte[], claro: V3 | string, oscuro: V3 | string): void {
  const p = (c: Corte): V3[] => [[c.abajo, c.y0, c.z], [c.medio, c.y1, c.z], [c.arriba, c.y2, c.z], [-c.arriba, c.y2, c.z], [-c.medio, c.y1, c.z], [-c.abajo, c.y0, c.z]];
  for (let i = 0; i < cortes.length - 1; i++) {
    const a = p(cortes[i]), b = p(cortes[i + 1]);
    for (let k = 0; k < 6; k++) { const s = (k + 1) % 6; f.cuad(b[k], a[k], a[s], b[s], k === 5 ? NEGRO : k === 0 || k === 4 ? oscuro : claro); }
  }
  const t = p(cortes[0]), d = p(cortes[cortes.length - 1]);
  for (let k = 1; k < 5; k++) { f.tri(d[0], d[k], d[k + 1], claro); f.tri(t[0], t[k + 1], t[k], claro); }
}

/** Cabina con vidrios: tronco de pirámide oscuro con postes y techo del color del coche. */
function cabina(f: Forma, o: { atras0: number; frente0: number; atras1: number; frente1: number; y0: number; y1: number; w0: number; w1: number; poste?: number }, claro: V3 | string, techo: V3 | string): void {
  const { atras0, frente0, atras1, frente1, y0, y1, w0, w1, poste } = o;
  const F0: V3 = [w0, y0, frente0], F1: V3 = [w1, y1, frente1], A0: V3 = [w0, y0, atras0], A1: V3 = [w1, y1, atras1];
  const esp = (v: V3): V3 => [-v[0], v[1], v[2]];
  const mez = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  f.cuad(esp(F0), F0, F1, esp(F1), VENTANA).cuad(A0, esp(A0), esp(A1), A1, VENTANA);
  f.cuad(F0, A0, A1, F1, VENTANA).cuad(esp(A0), esp(F0), esp(F1), esp(A1), VENTANA);
  // Postes: tiras un poquito por fuera del vidrio.
  const s = 0.012, lado = (t0: number, t1: number): void => {
    const q = [mez(F0, A0, t0), mez(F0, A0, t1), mez(F1, A1, t1), mez(F1, A1, t0)].map((v): V3 => [v[0] + s, v[1], v[2]]);
    f.cuad(q[0], q[1], q[2], q[3], claro).cuad(esp(q[1]), esp(q[0]), esp(q[3]), esp(q[2]), claro);
  };
  lado(0, 0.09); lado(0.9, 1); if (poste !== undefined) lado(poste - 0.035, poste + 0.035);
  // Marco del parabrisas y del vidrio de atrás.
  const tira = (a: V3, b: V3, dz: number, frente: boolean): void => {
    const k = 0.9, q: V3[] = [[a[0], a[1], a[2] + dz], [b[0], b[1], b[2] + dz], [b[0] * k, b[1], b[2] + dz], [a[0] * k, a[1], a[2] + dz]];
    if (frente) { f.cuad(q[3], q[0], q[1], q[2], claro).cuad(esp(q[0]), esp(q[3]), esp(q[2]), esp(q[1]), claro); } else { f.cuad(q[0], q[3], q[2], q[1], claro).cuad(esp(q[3]), esp(q[0]), esp(q[1]), esp(q[2]), claro); }
  };
  tira(F0, F1, s, true); tira(A0, A1, -s, false);
  // Techo con las orillas caídas.
  const y = y1 + 0.055, g = 0.04, u = 0.1;
  const o4: V3[] = [[-w1 - g, y1 - 0.01, frente1 + g], [w1 + g, y1 - 0.01, frente1 + g], [w1 + g, y1 - 0.01, atras1 - g], [-w1 - g, y1 - 0.01, atras1 - g]];
  const i4: V3[] = [[-w1 + u, y, frente1 - u], [w1 - u, y, frente1 - u], [w1 - u, y, atras1 + u], [-w1 + u, y, atras1 + u]];
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; f.cuad(o4[k], o4[n], i4[n], i4[k], techo); }
  f.cuad(i4[0], i4[1], i4[2], i4[3], techo);
}

function llantas(f: Forma, w: number, zs: readonly number[], r: number): void {
  for (const z of zs) for (const l of [1, -1]) {
    // Salpicadera oscura pegada al costado.
    const N = 8, R = r + 0.09, x = l * (w + 0.012);
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI, b = ((i + 1) / N) * Math.PI;
      const p: V3 = [x, r + Math.sin(a) * R, z + Math.cos(a) * R], q: V3 = [x, r + Math.sin(b) * R, z + Math.cos(b) * R], c: V3 = [x, r, z];
      if (l > 0) f.tri(c, q, p, NEGRO); else f.tri(c, p, q, NEGRO);
    }
    const m = cadena(trasladar(l * (w - 0.16), r, z), girarZ(-l * PI2));
    f.tubo(0, 0, 0, r, r, 0.2, 12, LLANTA, 'liso', m).tubo(0, 0.2, 0, r * 0.62, r * 0.5, 0.025, 10, RIN, 'liso', m).tubo(0, 0.225, 0, r * 0.16, r * 0.14, 0.02, 6, '#7d848b', 'liso', m);
  }
}

function placa(f: Forma, z: number, y: number, frente: boolean): void {
  const s = frente ? 1 : -1;
  f.cuad([-0.2 * s, y, z], [0.2 * s, y, z], [0.2 * s, y + 0.13, z], [-0.2 * s, y + 0.13, z], '#f1efe4');
}

/** Sedán de 4.3 x 1.8 m. */
export function crearCoche(color: string): Malla {
  const f = new Forma(), claro = tono(color, 1), oscuro = tono(color, 0.82), techo = tono(color, 1.06);
  carroceria(f, [
    { z: -2.13, abajo: 0.7, medio: 0.78, arriba: 0.68, y0: 0.36, y1: 0.62, y2: 0.86 },
    { z: -1.98, abajo: 0.78, medio: 0.86, arriba: 0.75, y0: 0.24, y1: 0.62, y2: 0.95 },
    { z: -1.3, abajo: 0.82, medio: 0.9, arriba: 0.79, y0: 0.2, y1: 0.62, y2: 0.98 },
    { z: 0.72, abajo: 0.82, medio: 0.9, arriba: 0.79, y0: 0.2, y1: 0.6, y2: 0.94 },
    { z: 1.65, abajo: 0.8, medio: 0.88, arriba: 0.74, y0: 0.22, y1: 0.57, y2: 0.84 },
    { z: 2.02, abajo: 0.74, medio: 0.81, arriba: 0.64, y0: 0.26, y1: 0.54, y2: 0.74 },
    { z: 2.13, abajo: 0.64, medio: 0.7, arriba: 0.56, y0: 0.34, y1: 0.52, y2: 0.64 },
  ], claro, oscuro);
  cabina(f, { atras0: -1.55, frente0: 0.98, atras1: -0.98, frente1: 0.22, y0: 0.94, y1: 1.4, w0: 0.78, w1: 0.6, poste: 0.5 }, claro, techo);
  llantas(f, 0.89, [1.32, -1.32], 0.33);
  for (const l of [1, -1]) {
    f.caja(l * 0.5, 0.53, 2.08, 0.26, 0.1, 0.12, FARO, 'luz').caja(l * 0.62, 0.66, -2.09, 0.24, 0.13, 0.1, CALAVERA);
    f.caja(l * 0.88, 0.88, 0.66, 0.2, 0.12, 0.1, claro);
    // Manijas y rayas de las puertas.
    for (const z of [-0.18, -1.02]) f.caja(l * 0.875, 0.74, z, 0.04, 0.035, 0.16, CROMO);
    for (const z of [0.68, -0.3, -1.16]) { const a: V3 = [l * 0.905, 0.6, z + 0.012], b: V3 = [l * 0.905, 0.6, z - 0.012], c: V3 = [l * 0.8, 0.95, z - 0.012], d: V3 = [l * 0.8, 0.95, z + 0.012], e: V3 = [l * 0.83, 0.26, z + 0.012], g: V3 = [l * 0.83, 0.26, z - 0.012]; if (l > 0) f.cuad(a, b, c, d, NEGRO).cuad(e, g, b, a, NEGRO); else f.cuad(b, a, d, c, NEGRO).cuad(g, e, a, b, NEGRO); }
  }
  f.caja(0, 0.44, 2.1, 0.7, 0.13, 0.08, NEGRO).caja(0, 0.29, 2.08, 1.3, 0.1, 0.1, oscuro).caja(0, 0.36, -2.1, 1.36, 0.13, 0.12, oscuro);
  placa(f, 2.146, 0.45, true); placa(f, -2.166, 0.56, false);
  return f.hacer();
}

/** Camioneta de caja abierta, 4.9 x 1.9 m. */
export function crearCamioneta(color: string): Malla {
  const f = new Forma(), claro = tono(color, 1), oscuro = tono(color, 0.82), techo = tono(color, 1.06), w = 0.94;
  // Cofre y cabina.
  carroceria(f, [
    { z: -0.62, abajo: 0.86, medio: w, arriba: 0.87, y0: 0.34, y1: 0.74, y2: 1.12 },
    { z: 0.95, abajo: 0.86, medio: w, arriba: 0.87, y0: 0.34, y1: 0.74, y2: 1.12 },
    { z: 2.12, abajo: 0.84, medio: 0.92, arriba: 0.8, y0: 0.36, y1: 0.72, y2: 1.04 },
    { z: 2.42, abajo: 0.78, medio: 0.86, arriba: 0.74, y0: 0.42, y1: 0.68, y2: 0.92 },
  ], claro, oscuro);
  cabina(f, { atras0: -0.58, frente0: 1.2, atras1: -0.48, frente1: 0.62, y0: 1.1, y1: 1.68, w0: 0.85, w1: 0.7, poste: 0.55 }, claro, techo);
  // Caja abierta: piso, costados y tapa.
  f.caja(0, 0.36, -1.52, 1.72, 0.36, 1.8, oscuro);
  for (const l of [1, -1]) f.caja(l * 0.87, 0.36, -1.52, 0.14, 0.72, 1.8, claro);
  f.caja(0, 0.42, -2.39, 1.88, 0.66, 0.1, claro).caja(0, 0.72, -1.5, 1.58, 0.03, 1.68, '#3a3d42').caja(0, 0.36, -2.44, 1.7, 0.12, 0.1, CROMO);
  f.caja(-0.35, 0.75, -1.1, 0.6, 0.36, 0.5, '#a8783f', 'madera').caja(0.36, 0.75, -1.35, 0.44, 0.28, 0.6, '#4a6b52');
  llantas(f, w, [1.5, -1.55], 0.39);
  for (const l of [1, -1]) {
    f.caja(l * 0.66, 0.7, 2.38, 0.26, 0.15, 0.1, FARO, 'luz').caja(l * 0.84, 0.72, -2.42, 0.14, 0.26, 0.08, CALAVERA).caja(l * 1.0, 1.12, 0.92, 0.15, 0.17, 0.1, NEGRO);
    f.caja(l * 0.915, 0.9, -0.1, 0.05, 0.04, 0.17, CROMO);
  }
  f.caja(0, 0.6, 2.4, 0.9, 0.2, 0.08, NEGRO).caja(0, 0.4, 2.4, 1.6, 0.13, 0.12, CROMO);
  placa(f, 2.47, 0.41, true); placa(f, -2.45, 0.56, false);
  return f.hacer();
}
