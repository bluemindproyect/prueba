import type { M4, Malla, Material, P2, V3 } from './contrato';
import { Forma } from './malla';
import { aplicar, azarFijo, cadena, girarY, trasladar } from './matematicas';
import type { Rect } from './mundo-plano';
import type { Obstaculo } from './rutas';

/** Junta todo lo que se va construyendo: lo fijo, lo que tapa la vista, los choques y los senderos. */
export class Obra {
  readonly fijo = new Forma();
  readonly tapan: { malla: Malla; centro: V3; radio: number }[] = [];
  readonly obstaculos: Obstaculo[] = [];
  readonly senderos: Rect[] = [];
  /** focos de la calle, por si el motor quiere alumbrar el piso */
  readonly faroles: V3[] = [];
  /** asientos: no estorban para sentarse, pero nadie camina por encima si puede rodear */
  readonly asientos: Rect[] = [];
  constructor(readonly rng: () => number) {}

  /** Agrega un pedazo que se puede desvanecer. El radio sale de sus medidas. */
  tapa(f: Forma, ajuste = 0.86): void {
    const malla = f.hacer(), d = malla.datos, a: V3 = [1e9, 1e9, 1e9], b: V3 = [-1e9, -1e9, -1e9];
    for (let i = 0; i < d.length; i += 10) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], d[i + k]); b[k] = Math.max(b[k], d[i + k]); }
    this.tapan.push({ malla, centro: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], radio: (Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2) * ajuste });
  }

  bola(x: number, z: number, r: number, alto = false): void { this.obstaculos.push({ tipo: 'circulo', x, z, r, alto }); }
  /** Caja de choque por sus orillas. `alto` = tapa la vista. */
  muro(x0: number, x1: number, z0: number, z1: number, alto = true): void {
    this.obstaculos.push({ tipo: 'caja', x: (x0 + x1) / 2, z: (z0 + z1) / 2, mx: Math.abs(x1 - x0) / 2, mz: Math.abs(z1 - z0) / 2, alto });
  }
  /** Lo mismo, en las medidas propias de un edificio (solo giros de 0, 90 o 180 grados). */
  muroDe(m: M4, x0: number, x1: number, z0: number, z1: number, alto = true): void {
    const p = aplicar(m, [x0, 0, z0]), q = aplicar(m, [x1, 0, z1]);
    this.muro(Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[2], q[2]), Math.max(p[2], q[2]), alto);
  }
  /** Piso de concreto (o lo que sea) al ras, por donde se camina con gusto. */
  sendero(x0: number, x1: number, z0: number, z1: number, hex = '#b7b2a6', mat: Material = 'concreto', y = 0.008): void {
    this.fijo.cuad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], hex, mat);
    this.senderos.push({ x0, x1, z0, z1 });
  }
}

/** Marco propio de un edificio: origen al centro de su fachada, frente hacia +z. */
export const marco = (p: P2, giro = 0): M4 => cadena(trasladar(p.x, 0, p.z), girarY(giro));
/** Marco pegado a una pared: se dibuja como si mirara a +z. */
export const pegado = (m: M4, x: number, z: number, giro: number): M4 => cadena(m, trasladar(x, 0, z), girarY(giro));

export const nuevoAzar = azarFijo;

/** Tabla pegada a una pared: frente y cantos, sin espalda. (x, y) es el centro de su base. */
export function tabla(f: Forma, x: number, y: number, z: number, w: number, h: number, d: number, hex: string | V3, mat: Material = 'liso', m?: M4): void {
  const a = x - w / 2, b = x + w / 2, c = y, e = y + h, g = z + d;
  f.cuad([a, c, g], [b, c, g], [b, e, g], [a, e, g], hex, mat, m).cuad([b, c, g], [b, c, z], [b, e, z], [b, e, g], hex, mat, m).cuad([a, c, z], [a, c, g], [a, e, g], [a, e, z], hex, mat, m);
  f.cuad([a, e, g], [b, e, g], [b, e, z], [a, e, z], hex, mat, m).cuad([a, c, z], [b, c, z], [b, c, g], [a, c, g], hex, mat, m);
}

/* ---------- letras de bloque ---------- */

const LETRAS: Record<string, string> = {
  A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01111100001000010000100001000001111', D: '11110100011000110001100011000111110',
  E: '11111100001000011110100001000011111', F: '11111100001000011110100001000010000', G: '01111100001000010011100011000101111', H: '10001100011000111111100011000110001',
  I: '11111001000010000100001000010011111', J: '00111000100001000010000101001001100', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001',
  N: '10001110011010110011100011000110001', O: '01110100011000110001100011000101110', P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101',
  R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100', U: '10001100011000110001100011000101110',
  V: '10001100011000110001100010101000100', Y: '10001100010101000100001000010000100', Z: '11111000010001000100010001000011111', Ñ: '01010001011000111001101011001110001',
};
/** Letrero de letras en relieve, centrado en x, con su base en y. `alto` es la altura de la letra. */
export function letrero(f: Forma, texto: string, x: number, y: number, z: number, alto: number, hex: string, mat: Material = 'luz', m?: M4, grueso = 0.06): void {
  const u = alto / 7, ancho = texto.length * 6 * u - u;
  let cx = x - ancho / 2;
  for (const letra of texto) {
    const g = LETRAS[letra];
    if (g) {
      // Se juntan los cuadros seguidos (de pie o acostados) para gastar pocos triángulos.
      const usado = new Array<boolean>(35).fill(false);
      const hay = (c: number, r: number): boolean => c < 5 && r < 7 && g[r * 5 + c] === '1' && !usado[r * 5 + c];
      for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) {
        if (!hay(c, r)) continue;
        let w = 1, h = 1;
        while (hay(c + w, r)) w++;
        while (hay(c, r + h)) h++;
        if (h > w) w = 1; else h = 1;
        for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) usado[(r + j) * 5 + c + i] = true;
        tabla(f, cx + (c + w / 2) * u, y + (7 - r - h) * u, z, w * u, h * u, grueso, hex, mat, m);
      }
    }
    cx += 6 * u;
  }
}

/* ---------- plantas ---------- */

export const VERDES: readonly string[] = ['#4f8a3c', '#5b9645', '#437a37', '#6aa04a', '#3c7040'];
const elige = <T,>(rng: () => number, v: readonly T[]): T => v[Math.floor(rng() * v.length) % v.length];

/** Copa de varias bolas chuecas. */
export function copa(f: Forma, rng: () => number, x: number, y: number, z: number, r: number, tonos: readonly string[], lejos = false): void {
  const c = elige(rng, tonos), a0 = rng() * 6.28;
  f.bola(x, y, z, r, r * 0.92, r, c, 'hojas', { gajos: lejos ? 7 : 9, aros: lejos ? 4 : 6, chueca: 0.1, rng });
  if (lejos) return;
  for (let i = 0; i < 3; i++) {
    const a = a0 + (i * 6.28) / 3 + rng() * 0.6, k = 0.56 + rng() * 0.12;
    f.bola(x + Math.sin(a) * r * 0.62, y - r * (0.1 + rng() * 0.3), z + Math.cos(a) * r * 0.62, r * k, r * k * 0.88, r * k, elige(rng, tonos), 'hojas', { gajos: 7, aros: 5, chueca: 0.12, rng });
  }
  f.bola(x + Math.sin(a0) * r * 0.16, y + r * 0.36, z + Math.cos(a0) * r * 0.16, r * 0.76, r * 0.68, r * 0.76, c, 'hojas', { gajos: 8, aros: 5, chueca: 0.08, rng });
}

export interface OpArbol { x: number; z: number; r?: number; alto?: number; tonos?: readonly string[]; tipo?: 'redondo' | 'palma' | 'cipres'; /** fuera del barrio: todo va a lo fijo y sin choque */ lejos?: boolean }
export function arbol(o: Obra, a: OpArbol): void {
  const { x, z, r = 1.5, alto = 1.7, tonos = VERDES, tipo = 'redondo', lejos = false } = a, rng = o.rng;
  const f = lejos ? o.fijo : new Forma(), t = o.fijo;
  if (tipo === 'palma') {
    const h = alto + 3.2, inc = (rng() - 0.5) * 0.5;
    for (let i = 0; i < 5; i++) t.tubo(x + (inc * i * i) / 16, (h * i) / 5, z, 0.2 - i * 0.012, 0.15 - i * 0.012, h / 5 + 0.02, 7, i % 2 ? '#8a6a48' : '#7b5d3e', 'madera');
    const cx = x + inc;
    for (let i = 0; i < 11; i++) {
      const b = (i / 11) * 6.28 + rng() * 0.3, caida = i % 2 ? 0.5 : 0.15, L = r * (0.95 + rng() * 0.25), c = elige(rng, ['#4d8a3a', '#5c9a42', '#3f7a35']);
      const en = (k: number, l: number, y: number): V3 => [cx + Math.sin(b) * k + Math.cos(b) * l, h + y, z + Math.cos(b) * k - Math.sin(b) * l];
      const n: [number, number, number][] = [[0.05, 0.1, 0.05], [L * 0.4, 0.26, 0.42 - caida * 0.5], [L * 0.78, 0.22, 0.12 - caida], [L * 1.05, 0.03, -0.55 - caida]];
      for (let k = 0; k < 3; k++) {
        const [p, w, y] = n[k], [q, v, s] = n[k + 1];
        f.cuad(en(p, 0, y), en(q, 0, s), en(q, v, s - 0.12), en(p, w, y - 0.12), c, 'hojas').cuad(en(q, 0, s), en(p, 0, y), en(p, -w, y - 0.12), en(q, -v, s - 0.12), c, 'hojas');
      }
    }
    f.bola(cx, h - 0.1, z, 0.26, 0.3, 0.26, '#7a6a3a', 'hojas', { gajos: 6, aros: 4 });
  } else if (tipo === 'cipres') {
    t.tubo(x, -0.05, z, 0.14, 0.1, 0.7, 6, '#5a4230', 'madera');
    const c = elige(rng, ['#2f6238', '#376b3b']);
    f.tubo(x, 0.35, z, r * 0.62, r * 0.78, 0.6, 8, c, 'hojas').tubo(x, 0.95, z, r * 0.78, r * 0.5, alto * 0.9, 8, c, 'hojas').tubo(x, 0.95 + alto * 0.9, z, r * 0.5, 0, alto * 0.95, 8, c, 'hojas');
  } else {
    const n = lejos ? 5 : 7, corteza = elige(rng, ['#6b4c34', '#5f452f', '#775840']), y = alto + r * 0.55;
    t.tubo(x, -0.05, z, r * 0.17, r * 0.11, alto + r * 0.2, n, corteza, 'madera');
    if (!lejos) {
      t.tubo(x, -0.05, z, r * 0.27, r * 0.15, 0.22, n, corteza, 'madera');
      for (const s of [1, -1]) t.tubo(0, 0, 0, r * 0.07, r * 0.04, r * 0.75, 5, corteza, 'madera', cadena(trasladar(x, alto * 0.72, z), girarY(rng() * 6), new Float32Array([0.78, -0.62 * s, 0, 0, 0.62 * s, 0.78, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])));
    }
    copa(f, rng, x, y, z, r, tonos, lejos);
  }
  if (!lejos) { o.tapa(f, tipo === 'redondo' ? 0.66 : 0.6); o.bola(x, z, tipo === 'cipres' ? r * 0.72 : Math.max(0.2, r * 0.17)); }
}

/** Mata redonda, con flores si se da un color. */
export function arbusto(o: Obra, x: number, z: number, r = 0.5, flor?: string, choca = true): void {
  const rng = o.rng, f = o.fijo;
  f.bola(x, r * 0.55, z, r, r * 0.8, r, elige(rng, VERDES), 'hojas', { gajos: 7, aros: 5, chueca: 0.12, rng });
  if (flor) for (let i = 0; i < 9; i++) {
    const a = rng() * 6.28, e = 0.25 + rng() * 1.0, k = r * 1.02;
    f.bola(x + Math.sin(a) * Math.sin(e) * k, r * 0.55 + Math.cos(e) * k * 0.8, z + Math.cos(a) * Math.sin(e) * k, 0.075, 0.065, 0.075, flor, 'hojas', { gajos: 4, aros: 3 });
  }
  if (choca && r > 0.3) o.bola(x, z, r * 0.8);
}

/** Seto recortado (x0..x1, z0..z1), con la orilla dispareja. */
export function seto(o: Obra, x0: number, x1: number, z0: number, z1: number, alto = 0.8, hex = '#3f7436', choca = true): void {
  const rng = o.rng, f = o.fijo, enX = x1 - x0 > z1 - z0, L = enX ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(L / 1.1));
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, h = alto * (0.94 + rng() * 0.1), g = 0.06;
    const X0 = enX ? x0 + L * a : x0, X1 = enX ? x0 + L * b : x1, Z0 = enX ? z0 : z0 + L * a, Z1 = enX ? z1 : z0 + L * b;
    const p: V3[] = [[X0, 0, Z1], [X1, 0, Z1], [X1, 0, Z0], [X0, 0, Z0]], q: V3[] = [[X0 + g, h, Z1 - g], [X1 - g, h, Z1 - g], [X1 - g, h, Z0 + g], [X0 + g, h, Z0 + g]];
    const med = p.map((v): V3 => [v[0] + (rng() - 0.5) * 0.08, h * 0.55, v[2] + (rng() - 0.5) * 0.08]), c: V3 = [(X0 + X1) / 2, h + 0.05, (Z0 + Z1) / 2];
    for (let k = 0; k < 4; k++) { const s = (k + 1) % 4; f.cuad(p[k], p[s], med[s], med[k], hex, 'hojas').cuad(med[k], med[s], q[s], q[k], hex, 'hojas').tri(q[k], q[s], c, hex, 'hojas'); }
  }
  if (choca) o.muro(x0, x1, z0, z1, alto > 1.6);
}

/** Jardinera al ras con tierra, orilla de ladrillo y flores. */
export function macizo(o: Obra, x0: number, x1: number, z0: number, z1: number, flores: readonly string[], choca = true): void {
  const f = o.fijo, rng = o.rng, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  f.caja(xm, -0.02, z1, w + 0.12, 0.14, 0.12, '#9a5a44', 'ladrillo').caja(xm, -0.02, z0, w + 0.12, 0.14, 0.12, '#9a5a44', 'ladrillo').caja(x0, -0.02, zm, 0.12, 0.139, d, '#9a5a44', 'ladrillo').caja(x1, -0.02, zm, 0.12, 0.139, d, '#9a5a44', 'ladrillo');
  f.cuad([x0, 0.07, z1], [x1, 0.07, z1], [x1, 0.07, z0], [x0, 0.07, z0], '#5a4232', 'hojas');
  const n = Math.max(3, Math.round(w * d * 5));
  for (let i = 0; i < n; i++) {
    const x = x0 + 0.14 + rng() * (w - 0.28), z = z0 + 0.14 + rng() * (d - 0.28), h = 0.16 + rng() * 0.18;
    f.bola(x, 0.07 + h * 0.4, z, 0.14, h * 0.6, 0.14, elige(rng, VERDES), 'hojas', { gajos: 5, aros: 3, chueca: 0.15, rng });
    f.bola(x, 0.1 + h, z, 0.09, 0.07, 0.09, elige(rng, flores), 'hojas', { gajos: 5, aros: 3 });
  }
  if (choca) o.muro(x0 - 0.06, x1 + 0.06, z0 - 0.06, z1 + 0.06, false);
}

/** Bugambilia que cuelga de una barda o pared: nube de bolas moradas y verdes. */
export function bugambilia(f: Forma, rng: () => number, x: number, y: number, z: number, w: number, h: number, d: number, hex = '#c2307e'): void {
  const n = Math.round(6 + w * h * 5);
  for (let i = 0; i < n; i++) {
    const r = 0.17 + rng() * 0.17, u = (rng() - 0.5) * w, k = 1 - Math.abs(u / w) * 0.9;
    f.bola(x + u, y + (rng() - 0.35) * h * k, z + (rng() - 0.3) * d, r, r * 0.8, r, rng() < 0.3 ? '#4b7d38' : rng() < 0.5 ? hex : '#d94c97', 'hojas', { gajos: 5, aros: 4, chueca: 0.18, rng });
  }
}

export function maceta(o: Obra, x: number, z: number, r = 0.2, flor?: string, barro = '#b5623f'): void {
  o.fijo.tubo(x, 0, z, r * 0.7, r, r * 1.5, 8, barro).tubo(x, r * 1.4, z, r * 1.12, r * 1.12, r * 0.3, 8, barro);
  o.fijo.bola(x, r * 2.3, z, r * 1.25, r * 1.2, r * 1.25, elige(o.rng, VERDES), 'hojas', { gajos: 6, aros: 4, chueca: 0.15, rng: o.rng });
  if (flor) for (let i = 0; i < 5; i++) { const a = o.rng() * 6.28; o.fijo.bola(x + Math.sin(a) * r * 0.9, r * (2.6 + o.rng() * 0.8), z + Math.cos(a) * r * 0.9, 0.06, 0.06, 0.06, flor, 'hojas', { gajos: 4, aros: 3 }); }
  o.bola(x, z, r * 1.1);
}

/* ---------- cercas y bardas ---------- */

type EstiloCerca = 'picos' | 'tablas' | 'reja' | 'barda' | 'malla';
/** Cerca recta entre dos puntos sobre un eje (mismo x o misma z). */
export function cerca(o: Obra, a: P2, b: P2, estilo: EstiloCerca, alto: number, hex: string, choca = true): void {
  const f = o.fijo, enX = Math.abs(b.x - a.x) > Math.abs(b.z - a.z), L = Math.abs(enX ? b.x - a.x : b.z - a.z), x0 = Math.min(a.x, b.x), z0 = Math.min(a.z, b.z);
  if (L < 0.15) return;
  const en = (t: number, y: number, w: number, h: number, d: number, c: string, mat: Material = 'liso'): void => { if (enX) f.caja(x0 + t, y, a.z, w, h, d, c, mat); else f.caja(a.x, y, z0 + t, d, h, w, c, mat); };
  if (estilo === 'barda') {
    en(L / 2, -0.05, L, alto + 0.05, 0.16, hex); en(L / 2, alto, L + 0.08, 0.08, 0.26, '#cfc6b6', 'concreto');
    const n = Math.max(1, Math.round(L / 3)); for (let i = 0; i <= n; i++) en(Math.min(L - 0.12, Math.max(0.12, (L * i) / n)), -0.05, 0.24, alto + 0.18, 0.24, hex);
  } else if (estilo === 'tablas') {
    const n = Math.max(1, Math.round(L / 1.9)), p = L / n;
    for (let i = 0; i <= n; i++) en(Math.min(L - 0.05, Math.max(0.05, i * p)), -0.05, 0.1, alto + 0.1, 0.12, '#6f5238');
    for (let i = 0; i < n; i++) en((i + 0.5) * p, 0.06, p - 0.08, alto - 0.08, 0.05, hex, 'madera');
    en(L / 2, alto - 0.03, L, 0.05, 0.13, '#8a6846');
  } else if (estilo === 'picos') {
    const n = Math.max(2, Math.round(L / 0.24));
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) * L) / n, w = 0.055;
      en(t, 0.05, w * 2, alto - 0.1, 0.03, hex);
      const P = (u: number, y: number, d: number): V3 => (enX ? [x0 + t + u, y, a.z + d] : [a.x + d, y, z0 + t - u]), y = alto - 0.05;
      f.tri(P(-w, y, 0.015), P(w, y, 0.015), P(0, alto + 0.03, 0), hex).tri(P(w, y, -0.015), P(-w, y, -0.015), P(0, alto + 0.03, 0), hex);
    }
    for (const y of [alto * 0.25, alto * 0.68]) en(L / 2, y, L, 0.07, 0.07, hex);
    for (const t of [0.05, L - 0.05]) en(t, -0.05, 0.12, alto + 0.12, 0.12, hex);
  } else {
    const n = Math.max(2, Math.round(L / (estilo === 'reja' ? 0.2 : 0.3)));
    for (let i = 0; i <= n; i++) en((i * L) / n, 0.05, 0.028, alto - 0.05, 0.028, hex);
    for (const y of [0.12, alto - 0.12]) en(L / 2, y, L, 0.05, 0.045, hex);
    const m = Math.max(1, Math.round(L / 2.4)); for (let i = 0; i <= m; i++) en(Math.min(L - 0.04, Math.max(0.04, (i * L) / m)), -0.05, 0.09, alto + 0.12, 0.09, hex);
  }
  if (choca) { const g = 0.08, alta = alto >= 1.6 && estilo !== 'reja' && estilo !== 'malla'; if (enX) o.muro(x0, x0 + L, a.z - g, a.z + g, alta); else o.muro(a.x - g, a.x + g, z0, z0 + L, alta); }
}

/* ---------- cosas de la calle ---------- */

/** Farol de poste con linterna de vidrio: de noche se ve prendido desde arriba. */
export function farola(o: Obra, x: number, z: number, choca = true): void {
  const f = o.fijo, c = '#2f3a3c';
  f.tubo(x, -0.05, z, 0.16, 0.11, 0.42, 8, c).tubo(x, 0.3, z, 0.06, 0.045, 2.95, 7, c).tubo(x, 1.0, z, 0.08, 0.08, 0.07, 7, c).tubo(x, 3.2, z, 0.06, 0.17, 0.1, 6, c);
  f.tubo(x, 3.3, z, 0.14, 0.24, 0.42, 6, '#fff1c9', 'luz').tubo(x, 3.72, z, 0.3, 0.09, 0.15, 6, c).bola(x, 3.92, z, 0.06, 0.08, 0.06, c, 'liso', { gajos: 5, aros: 3 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832, P = (r: number, y: number, d: number): V3 => [x + Math.sin(a + d) * r, y, z + Math.cos(a + d) * r]; f.cuad(P(0.15, 3.3, -0.09), P(0.15, 3.3, 0.09), P(0.25, 3.72, 0.06), P(0.25, 3.72, -0.06), c); }
  o.faroles.push([x, 3.5, z]);
  if (choca) o.bola(x, z, 0.13);
}
export function buzon(o: Obra, x: number, z: number, hex = '#2f5f7d'): void {
  const f = o.fijo;
  f.caja(x, 0, z, 0.08, 0.9, 0.08, '#6f5238', 'madera').caja(x, 0.9, z, 0.24, 0.17, 0.42, hex).caja(x + 0.14, 1.0, z - 0.08, 0.03, 0.16, 0.03, '#c33a2f').caja(x + 0.14, 1.12, z - 0.02, 0.03, 0.06, 0.12, '#c33a2f');
  const p = (a: number, zz: number): V3 => [x + Math.cos(a) * 0.12, 1.07 + Math.sin(a) * 0.11, zz];
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI, b = ((i + 1) / 4) * Math.PI; f.cuad(p(a, z + 0.21), p(a, z - 0.21), p(b, z - 0.21), p(b, z + 0.21), hex).tri([x, 1.07, z + 0.21], p(a, z + 0.21), p(b, z + 0.21), hex).tri([x, 1.07, z - 0.21], p(b, z - 0.21), p(a, z - 0.21), hex); }
  o.bola(x, z, 0.16);
}
/** Bote de basura con ruedas. */
export function bote(o: Obra, x: number, z: number, hex = '#3e6b4c'): void {
  const f = o.fijo;
  f.tubo(x, 0.08, z, 0.27, 0.36, 0.82, 4, hex, 'liso', undefined).caja(x, 0.9, z, 0.58, 0.07, 0.58, hex).caja(x, 0.97, z, 0.42, 0.04, 0.42, hex).caja(x, 0, z - 0.2, 0.5, 0.14, 0.12, '#22262a');
  o.bola(x, z, 0.34);
}
/** Banca de madera; el respaldo queda atrás y se sienta uno mirando a `giro`. */
export function banca(o: Obra, x: number, z: number, giro = 0, ancho = 1.6): void {
  const f = o.fijo, m = cadena(trasladar(x, 0, z), girarY(giro)), t = '#9a6a3e', h = '#30383b';
  for (const zz of [0.17, 0.02, -0.13]) f.caja(0, 0.42, zz, ancho, 0.05, 0.12, t, 'madera', m);
  for (const y of [0.58, 0.74]) f.caja(0, y, -0.24, ancho, 0.12, 0.045, t, 'madera', m);
  for (const l of [1, -1]) f.caja(l * (ancho / 2 - 0.16), 0, 0, 0.07, 0.42, 0.4, h, 'liso', m).caja(l * (ancho / 2 - 0.16), 0.4, -0.27, 0.07, 0.46, 0.05, h, 'liso', m);
  o.muroDe(m, -ancho / 2, ancho / 2, -0.3, -0.2, false);
  o.asientos.push({ x0: x - ancho / 2 - 0.3, x1: x + ancho / 2 + 0.3, z0: z - 0.6, z1: z + 0.6 });
}
export function hidrante(o: Obra, x: number, z: number): void {
  const c = '#d0382c', f = o.fijo;
  f.tubo(x, 0, z, 0.17, 0.17, 0.08, 8, c).tubo(x, 0.08, z, 0.12, 0.11, 0.46, 8, c).bola(x, 0.55, z, 0.13, 0.12, 0.13, c, 'liso', { gajos: 8, aros: 4 }).caja(x, 0.33, z, 0.38, 0.11, 0.11, '#e8e2d2').tubo(x, 0.64, z, 0.05, 0.04, 0.06, 6, '#e8e2d2');
  o.bola(x, z, 0.2);
}
/** Señal con poste: alto, o cruce de peatones. */
export function senal(o: Obra, x: number, z: number, tipo: 'alto' | 'peatones' | 'parada', giro = 0): void {
  const f = o.fijo, m = cadena(trasladar(x, 0, z), girarY(giro));
  f.tubo(0, 0, 0, 0.035, 0.035, 2.35, 6, '#8f979c', 'liso', m);
  if (tipo === 'alto') {
    const oct = (r: number, zz: number, c: string): void => { for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 6.2832, b = ((i + 1.5) / 8) * 6.2832; f.tri([0, 2.1, zz], [Math.cos(a) * r, 2.1 + Math.sin(a) * r, zz], [Math.cos(b) * r, 2.1 + Math.sin(b) * r, zz], c, 'liso', m); } };
    oct(0.36, 0.045, '#f2efe8'); oct(0.32, 0.055, '#c3272b'); letrero(f, 'ALTO', 0, 2.03, 0.05, 0.15, '#f6f3ea', 'liso', m, 0.015); f.caja(0, 1.78, 0.03, 0.6, 0.62, 0.02, '#8f979c', 'liso', m);
  } else {
    const c = tipo === 'peatones' ? '#e8b92f' : '#2d6da3';
    f.caja(0, 1.75, 0.045, 0.56, 0.6, 0.03, c, 'liso', m);
    if (tipo === 'peatones') { f.bola(0.02, 2.22, 0.07, 0.05, 0.05, 0.03, '#1d1f23', 'liso', { gajos: 6, aros: 4, m }); tabla(f, 0, 2.0, 0.06, 0.09, 0.16, 0.02, '#1d1f23', 'liso', m); tabla(f, -0.06, 1.82, 0.06, 0.05, 0.2, 0.02, '#1d1f23', 'liso', m); tabla(f, 0.08, 1.82, 0.06, 0.05, 0.2, 0.02, '#1d1f23', 'liso', m); }
    else { tabla(f, 0, 1.92, 0.06, 0.36, 0.26, 0.02, '#f4f1e8', 'liso', m); tabla(f, 0, 2.03, 0.08, 0.3, 0.09, 0.012, '#2d6da3', 'liso', m); for (const l of [1, -1]) tabla(f, l * 0.11, 1.86, 0.06, 0.07, 0.06, 0.02, '#f4f1e8', 'liso', m); }
  }
  o.bola(x, z, 0.1);
}
