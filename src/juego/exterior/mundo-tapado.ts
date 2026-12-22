import type { Malla, V3 } from './contrato';

/** Dice con exactitud qué techos y copas quedan entre la cámara y ella (con la pura bola se desvanecerían de más). */

const cajas = new WeakMap<Malla, readonly [V3, V3]>();
function cajaDe(m: Malla): readonly [V3, V3] {
  const ya = cajas.get(m); if (ya) return ya;
  const a: V3 = [1e9, 1e9, 1e9], b: V3 = [-1e9, -1e9, -1e9];
  for (let i = 0; i < m.datos.length; i += 10) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], m.datos[i + k]); b[k] = Math.max(b[k], m.datos[i + k]); }
  const r = [a, b] as const; cajas.set(m, r); return r;
}

/** ¿La línea de `p` a `q` cruza la malla? */
export function cruzaMalla(m: Malla, p: V3, q: V3): boolean {
  const [a, b] = cajaDe(m), d: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
  let t0 = 0, t1 = 1;
  for (let k = 0; k < 3; k++) {
    if (Math.abs(d[k]) < 1e-9) { if (p[k] < a[k] || p[k] > b[k]) return false; continue; }
    const u = (a[k] - p[k]) / d[k], v = (b[k] - p[k]) / d[k]; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
  }
  if (t0 > t1) return false;
  const s = m.datos;
  for (let i = 0; i < s.length; i += 30) {
    const ux = s[i + 10] - s[i], uy = s[i + 11] - s[i + 1], uz = s[i + 12] - s[i + 2], vx = s[i + 20] - s[i], vy = s[i + 21] - s[i + 1], vz = s[i + 22] - s[i + 2];
    const hx = d[1] * vz - d[2] * vy, hy = d[2] * vx - d[0] * vz, hz = d[0] * vy - d[1] * vx, det = ux * hx + uy * hy + uz * hz;
    if (Math.abs(det) < 1e-9) continue;
    const wx = p[0] - s[i], wy = p[1] - s[i + 1], wz = p[2] - s[i + 2], f = 1 / det, u = f * (wx * hx + wy * hy + wz * hz);
    if (u < 0 || u > 1) continue;
    const kx = wy * uz - wz * uy, ky = wz * ux - wx * uz, kz = wx * uy - wy * ux, v = f * (d[0] * kx + d[1] * ky + d[2] * kz);
    if (v < 0 || u + v > 1) continue;
    const t = f * (vx * kx + vy * ky + vz * kz);
    if (t > 0.001 && t < 0.999) return true;
  }
  return false;
}

/** Para cada pedazo de `tapan`: true si tapa a quien está parada en (x, z), vista desde `ojo`. */
export function queTapa(tapan: readonly { malla: Malla }[], ojo: V3, x: number, z: number): boolean[] {
  const puntos: V3[] = [[x, 1.6, z], [x, 0.95, z], [x - 0.25, 1.2, z], [x + 0.25, 1.2, z], [x, 0.25, z]];
  return tapan.map((t) => puntos.some((p) => cruzaMalla(t.malla, p, ojo)));
}
