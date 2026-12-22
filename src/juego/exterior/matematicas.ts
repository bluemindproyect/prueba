import type { M4, V3 } from './contrato';

/** Vectores y matrices 4x4 (por columnas) para el mundo de afuera. Sin dependencias. */

export const suma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const resta = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const por = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const punto = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const largo = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const unidad = (a: V3): V3 => { const l = largo(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const entre = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v));
export const mezclar = (a: number, b: number, t: number): number => a + (b - a) * t;
export const suave = (t: number): number => t * t * (3 - 2 * t);
export const rad = (g: number): number => (g * Math.PI) / 180;
/** Diferencia más corta entre dos ángulos (radianes). */
export const difAngulo = (de: number, a: number): number => { let d = (a - de) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export function identidad(): M4 { return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
/** a · b: primero se aplica b y luego a. */
export function multiplicar(a: M4, b: M4): M4 {
  const r = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) r[c * 4 + f] = a[f] * b[c * 4] + a[4 + f] * b[c * 4 + 1] + a[8 + f] * b[c * 4 + 2] + a[12 + f] * b[c * 4 + 3];
  return r;
}
export function cadena(...ms: M4[]): M4 { return ms.reduce(multiplicar); }
export function trasladar(x: number, y: number, z: number): M4 { const m = identidad(); m[12] = x; m[13] = y; m[14] = z; return m; }
export function escalar(x: number, y = x, z = x): M4 { const m = identidad(); m[0] = x; m[5] = y; m[10] = z; return m; }
export function girarX(a: number): M4 { const m = identidad(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
/** Girar en Y: +a lleva +z hacia +x, igual que el rumbo. */
export function girarY(a: number): M4 { const m = identidad(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
export function girarZ(a: number): M4 { const m = identidad(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
export function aplicar(m: M4, p: V3): V3 { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; }
export function aplicarDir(m: M4, p: V3): V3 { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]]; }

export function mirar(ojo: V3, objetivo: V3, arriba: V3 = [0, 1, 0]): M4 {
  const z = unidad(resta(ojo, objetivo)), x = unidad(cruz(arriba, z)), y = cruz(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -punto(x, ojo), -punto(y, ojo), -punto(z, ojo), 1]);
}
export function perspectiva(fov: number, aspecto: number, cerca: number, lejos: number): M4 {
  const f = 1 / Math.tan(fov / 2), m = new Float32Array(16);
  m[0] = f / aspecto; m[5] = f; m[10] = (lejos + cerca) / (cerca - lejos); m[11] = -1; m[14] = (2 * lejos * cerca) / (cerca - lejos);
  return m;
}
export function ortografica(mitad: number, cerca: number, lejos: number): M4 {
  const m = identidad(); m[0] = 1 / mitad; m[5] = 1 / mitad; m[10] = -2 / (lejos - cerca); m[14] = -(lejos + cerca) / (lejos - cerca); return m;
}
/** Azar fijo: la misma semilla da siempre el mismo mundo. */
export function azarFijo(semilla: number): () => number { let s = semilla >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
