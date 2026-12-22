import type { P2, SitioResuelto } from './contrato';
import { difAngulo, entre } from './matematicas';
import { ATRAS, CRUCE, FIN_CALLE, LADO, LIMITES, PRINCIPAL, pisoEn } from './mundo-plano';
import type { Piso, Rect } from './mundo-plano';

/** Choques, línea de vista y caminos (a pie y en coche) del barrio. */

export type Obstaculo =
  | { tipo: 'circulo'; x: number; z: number; r: number; alto: boolean }
  /** caja alineada a los ejes: `mx` y `mz` son la mitad de cada lado */
  | { tipo: 'caja'; x: number; z: number; mx: number; mz: number; alto: boolean };

/** Distancia de un punto a la orilla de un obstáculo (negativa adentro) y hacia dónde salir. */
function orilla(o: Obstaculo, x: number, z: number): { d: number; nx: number; nz: number } {
  const dx = x - o.x, dz = z - o.z;
  if (o.tipo === 'circulo') { const l = Math.hypot(dx, dz); return l < 1e-6 ? { d: -o.r, nx: 0, nz: 1 } : { d: l - o.r, nx: dx / l, nz: dz / l }; }
  const fx = Math.abs(dx) - o.mx, fz = Math.abs(dz) - o.mz, sx = dx < 0 ? -1 : 1, sz = dz < 0 ? -1 : 1;
  if (fx <= 0 && fz <= 0) return fx > fz ? { d: fx, nx: sx, nz: 0 } : { d: fz, nx: 0, nz: sz };
  const ex = Math.max(fx, 0), ez = Math.max(fz, 0), l = Math.hypot(ex, ez);
  return { d: l, nx: (sx * ex) / l, nz: (sz * ez) / l };
}

export interface Suelo {
  obstaculos: readonly Obstaculo[];
  chocar(a: P2, b: P2, radio: number): P2;
  seVen(a: P2, b: P2): boolean;
  rutaPie(a: P2, b: P2): P2[];
  /** metros libres alrededor de un punto (hasta 2) */
  libreEn(p: P2): number;
}

const CASILLA = 3, PASO = 0.4, HOLGURA = 0.42;
const COSTO: Record<Piso, number> = { calle: 5, cebra: 1, banqueta: 1, sendero: 1, pasto: 1.9 };

export function crearSuelo(obstaculos: readonly Obstaculo[], senderos: readonly Rect[], asientos: readonly Rect[]): Suelo {
  const L = LIMITES;
  // Cuadrícula gruesa: en cada casilla, los obstáculos que quedan a menos de 2 m.
  const cerca = new Map<number, Obstaculo[]>(), llave = (i: number, j: number): number => (i + 500) * 2000 + j + 500, NADA: Obstaculo[] = [];
  for (const o of obstaculos) {
    const mx = (o.tipo === 'caja' ? o.mx : o.r) + 2, mz = (o.tipo === 'caja' ? o.mz : o.r) + 2;
    for (let i = Math.floor((o.x - mx) / CASILLA); i <= Math.floor((o.x + mx) / CASILLA); i++) for (let j = Math.floor((o.z - mz) / CASILLA); j <= Math.floor((o.z + mz) / CASILLA); j++) {
      const k = llave(i, j), v = cerca.get(k);
      if (v) v.push(o); else cerca.set(k, [o]);
    }
  }
  const de = (x: number, z: number): Obstaculo[] => cerca.get(llave(Math.floor(x / CASILLA), Math.floor(z / CASILLA))) ?? NADA;
  const espacio = (x: number, z: number): number => { let m = 2; for (const o of de(x, z)) m = Math.min(m, orilla(o, x, z).d); return m; };
  const enLimites = (p: P2): P2 => ({ x: entre(p.x, L.minX, L.maxX), z: entre(p.z, L.minZ, L.maxZ) });

  /** Saca un círculo de lo que esté tocando. null si no cabe ahí. */
  const acomodar = (p: P2, r: number, vueltas: number): P2 | null => {
    let { x, z } = enLimites(p);
    for (let i = 0; i < vueltas; i++) {
      let peor = 0, n = { d: 0, nx: 0, nz: 0 };
      for (const o of de(x, z)) { const q = orilla(o, x, z); if (r - q.d > peor) { peor = r - q.d; n = q; } }
      if (peor < 1e-4) return { x, z };
      const q = enLimites({ x: x + n.nx * (peor + 1e-4), z: z + n.nz * (peor + 1e-4) }); x = q.x; z = q.z;
    }
    return espacio(x, z) > r - 0.004 ? { x, z } : null;
  };

  const chocar = (a: P2, b: P2, radio: number): P2 => {
    const r = Math.min(radio, 1.5);
    let p = acomodar(a, r, 24) ?? enLimites(a);
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.12)), dx = (b.x - a.x) / n, dz = (b.z - a.z) / n;
    for (let i = 0; i < n; i++) {
      const q = acomodar({ x: p.x + dx, z: p.z + dz }, r, 6) ?? acomodar({ x: p.x + dx, z: p.z }, r, 4) ?? acomodar({ x: p.x, z: p.z + dz }, r, 4);
      if (!q) break;
      p = q;
    }
    return p;
  };

  const altos = obstaculos.filter((o) => o.alto);
  const seVen = (a: P2, b: P2): boolean => {
    const dx = b.x - a.x, dz = b.z - a.z;
    for (const o of altos) {
      if (o.tipo === 'circulo') {
        const t = entre(((o.x - a.x) * dx + (o.z - a.z) * dz) / (dx * dx + dz * dz || 1), 0, 1);
        if (Math.hypot(a.x + dx * t - o.x, a.z + dz * t - o.z) < o.r) return false;
        continue;
      }
      let t0 = 0, t1 = 1, pasa = true;
      for (const [p, d, c, m] of [[a.x, dx, o.x, o.mx], [a.z, dz, o.z, o.mz]]) {
        if (Math.abs(d) < 1e-9) { if (Math.abs(p - c) > m) pasa = false; continue; }
        const u = (c - m - p) / d, v = (c + m - p) / d;
        t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v));
      }
      if (pasa && t0 < t1) return false;
    }
    return true;
  };

  /* ---- a pie: A* sobre una cuadrícula, luego se estiran las rectas ---- */
  const nx = Math.floor((L.maxX - L.minX) / PASO) + 1, nz = Math.floor((L.maxZ - L.minZ) / PASO) + 1, total = nx * nz;
  const costoEn = (x: number, z: number): number => COSTO[pisoEn(x, z, senderos)] * (asientos.some((s) => x > s.x0 && x < s.x1 && z > s.z0 && z < s.z1) ? 7 : 1);
  const X = (i: number): number => L.minX + (i % nx) * PASO, Z = (i: number): number => L.minZ + Math.floor(i / nx) * PASO;
  let peso: Float32Array | null = null;
  /** Lo que cuesta pisar cada cuadro; 0 = no se puede. Se arma la primera vez que hace falta. */
  const pesos = (): Float32Array => {
    if (peso) return peso;
    const p = new Float32Array(total);
    for (let i = 0; i < total; i++) { const x = X(i), z = Z(i), e = espacio(x, z); p[i] = e < HOLGURA ? 0 : costoEn(x, z) * (e < 0.7 ? 1.25 : 1); }
    // Lo que quedó encerrado no cuenta: solo sirve lo que se alcanza desde la banqueta.
    const visto = new Uint8Array(total), cola = [Math.round((1.7 - L.minZ) / PASO) * nx + Math.round((-20 - L.minX) / PASO)];
    visto[cola[0]] = 1;
    for (let c = 0; c < cola.length; c++) { const i = cola[c], col = i % nx; for (const [j, ok] of [[i - 1, col > 0], [i + 1, col < nx - 1], [i - nx, i >= nx], [i + nx, i + nx < total]] as const) if (ok && !visto[j] && p[j] > 0) { visto[j] = 1; cola.push(j); } }
    for (let i = 0; i < total; i++) if (!visto[i]) p[i] = 0;
    return (peso = p);
  };
  const cuadroLibre = (p: P2): number => {
    const w = pesos(), c = Math.round((p.x - L.minX) / PASO), f = Math.round((p.z - L.minZ) / PASO);
    let mejor = -1, d = Infinity;
    for (let r = 0; r < Math.max(nx, nz) && (mejor < 0 || r * PASO < d + PASO); r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) {
      if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
      const a = c + i, b = f + j;
      if (a < 0 || b < 0 || a >= nx || b >= nz) continue;
      const k = b * nx + a; if (!w[k]) continue;
      const q = Math.hypot(X(k) - p.x, Z(k) - p.z); if (q < d) { d = q; mejor = k; }
    }
    return mejor;
  };
  const recto = (a: P2, b: P2, tope: number, holgura: number): boolean => {
    const l = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(l / 0.16)); let c = 0;
    for (let i = 0; i <= n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n, z = a.z + ((b.z - a.z) * i) / n, e = espacio(x, z);
      if (e < holgura) return false;
      if (i < n) { c += costoEn(x, z) * (e < 0.7 ? 1.25 : 1) * (l / n); if (c > tope) return false; }
    }
    return true;
  };

  const rutaPie = (a0: P2, b0: P2): P2[] => {
    const a = enLimites(a0), b = enLimites(b0), w = pesos(), ini = cuadroLibre(a), fin = cuadroLibre(b);
    const llegada = espacio(b.x, b.z) >= 0.28 ? b : { x: X(fin), z: Z(fin) };
    if (ini < 0 || fin < 0) return [a];
    if (recto(a, llegada, Math.hypot(a.x - b.x, a.z - b.z) * 1.12 + 0.5, 0.36)) return [a, llegada];
    const g = new Float32Array(total).fill(Infinity), de0 = new Int32Array(total).fill(-1), listo = new Uint8Array(total);
    // Montón binario con el cuadro y su costo estimado.
    const mk: number[] = [], mv: number[] = [];
    const meter = (k: number, v: number): void => { let i = mk.length; mk.push(k); mv.push(v); while (i > 0) { const p = (i - 1) >> 1; if (mv[p] <= v) break; mk[i] = mk[p]; mv[i] = mv[p]; i = p; } mk[i] = k; mv[i] = v; };
    const sacar = (): number => { const r = mk[0], k = mk.pop() as number, v = mv.pop() as number, n = mk.length; if (n) { let i = 0; for (;;) { let h = i * 2 + 1; if (h >= n) break; if (h + 1 < n && mv[h + 1] < mv[h]) h++; if (mv[h] >= v) break; mk[i] = mk[h]; mv[i] = mv[h]; i = h; } mk[i] = k; mv[i] = v; } return r; };
    const est = (i: number): number => { const dx = Math.abs((i % nx) - (fin % nx)), dz = Math.abs(Math.floor(i / nx) - Math.floor(fin / nx)); return (Math.max(dx, dz) + 0.414 * Math.min(dx, dz)) * PASO; };
    g[ini] = 0; meter(ini, est(ini));
    while (mk.length) {
      const i = sacar(); if (listo[i]) continue; listo[i] = 1; if (i === fin) break;
      const c = i % nx, f = Math.floor(i / nx);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dz) || c + dx < 0 || c + dx >= nx || f + dz < 0 || f + dz >= nz) continue;
        const j = i + dz * nx + dx; if (!w[j] || listo[j] || (dx && dz && (!w[i + dx] || !w[i + dz * nx]))) continue;
        const v = g[i] + (dx && dz ? 1.414 : 1) * PASO * (w[i] + w[j]) * 0.5;
        if (v < g[j]) { g[j] = v; de0[j] = i; meter(j, v + est(j)); }
      }
    }
    if (fin !== ini && de0[fin] < 0) return [a];
    const camino: { p: P2; g: number }[] = [];
    for (let i = fin; i >= 0; i = de0[i]) camino.push({ p: { x: X(i), z: Z(i) }, g: g[i] });
    camino.reverse();
    const extra = (p: P2, q: P2): number => Math.hypot(p.x - q.x, p.z - q.z) * 2;
    camino[0].g -= extra(a, camino[0].p); camino.unshift({ p: a, g: camino[0].g - extra(a, camino[0].p) });
    const u = camino[camino.length - 1]; camino.push({ p: llegada, g: u.g + extra(u.p, llegada) });
    const sale: P2[] = [a];
    for (let i = 0; i < camino.length - 1;) {
      let j = Math.min(camino.length - 1, i + 90);
      while (j > i + 1 && !recto(camino[i].p, camino[j].p, (camino[j].g - camino[i].g) * 1.03 + 0.25, 0.4)) j = j - i > 12 ? j - 3 : j - 1;
      if (Math.hypot(camino[j].p.x - camino[i].p.x, camino[j].p.z - camino[i].p.z) > 0.01) sale.push(camino[j].p);
      i = j;
    }
    return sale;
  };

  return { obstaculos, chocar, seVen, rutaPie, libreEn: (p) => espacio(p.x, p.z) };
}

/* ---------- coches ---------- */

/** Un carril: avanza sobre un eje, en un sentido. Se maneja por la derecha. */
interface Carril { eje: 'x' | 'z'; fijo: number; va: 1 | -1 }
const CARRILES: readonly Carril[] = [
  { eje: 'x', fijo: PRINCIPAL.oeste, va: -1 }, { eje: 'x', fijo: PRINCIPAL.este, va: 1 },
  { eje: 'x', fijo: ATRAS.oeste, va: -1 }, { eje: 'x', fijo: ATRAS.este, va: 1 },
  { eje: 'z', fijo: CRUCE.norte, va: -1 }, { eje: 'z', fijo: CRUCE.sur, va: 1 },
  { eje: 'z', fijo: LADO.norte, va: -1 }, { eje: 'z', fijo: LADO.sur, va: 1 },
];
const PO = 0, PE = 1, AO = 2, AE = 3, CN = 4, CS = 5;

/** Dónde se estaciona un coche: junto a la guarnición o en una entrada de cochera. */
export interface Cajon extends SitioResuelto { tipo: 'cordon' | 'cochera' }

export const ENTRADAS_COCHE: readonly P2[] = [
  { x: -FIN_CALLE, z: PRINCIPAL.centro }, { x: FIN_CALLE, z: PRINCIPAL.centro }, { x: CRUCE.centro, z: -FIN_CALLE }, { x: CRUCE.centro, z: FIN_CALLE },
  { x: -FIN_CALLE, z: ATRAS.centro }, { x: FIN_CALLE, z: ATRAS.centro },
];
/** Carril por donde se entra y carril por donde se sale en cada entrada. */
const POR_ENTRADA: readonly (readonly [number, number])[] = [[PE, PO], [PO, PE], [CS, CN], [CN, CS], [AE, AO], [AO, AE]];

const enCarril = (c: Carril, s: number, lado = c.fijo): P2 => (c.eje === 'x' ? { x: s, z: lado } : { x: lado, z: s });
const curva2 = (a: P2, b: P2, c: P2, n = 9): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, z: u * u * a.z + 2 * u * t * b.z + t * t * c.z }; });
/** Cambio de carril: una ese suave que empieza y termina derecha. */
function ese(a: P2, b: P2, eje: 'x' | 'z', n = 14): P2[] {
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, k = t * t * (3 - 2 * t); return eje === 'x' ? { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * k } : { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * t }; });
}

interface Punta { carril: number; s: number; pts: P2[]; largo: number }
const medir = (p: readonly P2[]): number => p.reduce((t, q, i) => (i ? t + Math.hypot(q.x - p[i - 1].x, q.z - p[i - 1].z) : 0), 0);

/** Vueltas posibles desde un carril: a dónde llega, dónde empieza y dónde termina. */
function vueltas(i: number): { a: number; de: number; hasta: number; pts: P2[]; extra: number }[] {
  const c = CARRILES[i], sale: { a: number; de: number; hasta: number; pts: P2[]; extra: number }[] = [];
  CARRILES.forEach((k, j) => {
    if (k.eje !== c.eje) {
      // Derecha: cerrada. Izquierda: abierta.
      const derecha = c.eje === 'x' ? k.va === c.va : k.va !== c.va, r = derecha ? 3.6 : 4.6;
      const de = k.fijo - r * c.va, hasta = c.fijo + r * k.va;
      sale.push({ a: j, de, hasta, pts: curva2(enCarril(c, de), enCarril(c, k.fijo), enCarril(k, hasta)), extra: derecha ? 0 : 3 });
    } else if (j !== i && Math.abs(k.fijo - c.fijo) < 4) {
      // Vuelta en U dentro de un cruce: se abre, da la media vuelta y se acomoda.
      const medio = (c.fijo + k.fijo) / 2, lado = Math.sign(c.fijo - medio), r = c.fijo > 0 && c.eje === 'x' ? 3.7 : 2.6;
      // La del oeste queda fuera de la vista: es la última salida para quien ya se pasó del cruce.
      for (const cruce of c.eje === 'x' ? [-FIN_CALLE + 6, CRUCE.centro, LADO.centro] : [PRINCIPAL.centro]) {
        const s0 = cruce - 4.8 * c.va, s1 = cruce - 0.4 * c.va, media: P2[] = [];
        for (let n = 1; n < 12; n++) { const a = (n / 12) * Math.PI; media.push(enCarril(c, s1 + Math.sin(a) * r * c.va, medio + Math.cos(a) * r * lado)); }
        sale.push({ a: j, de: s0, hasta: s0, extra: 14, pts: [...ese(enCarril(c, s0), enCarril(c, s1, medio + r * lado), c.eje), ...media, ...ese(enCarril(c, s1, medio - r * lado), enCarril(c, s0, k.fijo), c.eje)] });
      }
    }
  });
  return sale;
}
const VUELTAS = CARRILES.map((_, i) => vueltas(i));

export function crearRutaCoche(cajones: readonly Cajon[]): (a: P2, b: P2) => P2[] {
  const cerca = (p: P2): Cajon | undefined => cajones.find((c) => Math.hypot(c.x - p.x, c.z - p.z) < 1.6);
  const entrada = (p: P2): number => ENTRADAS_COCHE.findIndex((e) => Math.hypot(e.x - p.x, e.z - p.z) < 5);
  const punta = (carril: number, s: number, pts: P2[]): Punta => ({ carril, s, pts, largo: medir(pts) });
  /** Carril de la calle principal o de atrás que le toca a un cajón junto a la guarnición. */
  const suCarril = (c: Cajon): number => CARRILES.reduce((m, k, i) => (k.eje === 'x' && k.va === Math.sign(Math.sin(c.rumbo)) && Math.abs(k.fijo - c.z) < Math.abs(CARRILES[m].fijo - c.z) ? i : m), Math.sin(c.rumbo) < 0 ? PO : PE);
  /** El carril más cercano a un punto cualquiera de la calle. */
  const carrilDe = (p: P2): number => CARRILES.reduce((m, k, i) => { const d = (q: Carril): number => Math.abs((q.eje === 'x' ? p.z : p.x) - q.fijo); return d(k) < d(CARRILES[m]) ? i : m; }, 0);

  const salidas = (p: P2): Punta[] => {
    const c = cerca(p), e = entrada(p);
    if (c?.tipo === 'cordon') { const i = suCarril(c), k = CARRILES[i], s = c.x + 10 * k.va; return [punta(i, s, [{ x: c.x, z: c.z }, ...ese({ x: c.x + k.va, z: c.z }, enCarril(k, s), 'x')])]; }
    // De la cochera se sale de reversa: la cola gira hacia atrás del carril y luego se avanza.
    if (c) return [[PO, 3.6], [PE, 5]].map(([i, r]) => { const k = CARRILES[i], s = c.x - r * k.va; return punta(i, s, [{ x: c.x, z: c.z }, ...curva2({ x: c.x, z: k.fijo - r }, { x: c.x, z: k.fijo }, enCarril(k, s))]); });
    if (e >= 0) { const i = POR_ENTRADA[e][0], k = CARRILES[i], s = -FIN_CALLE * k.va; return [punta(i, s, [enCarril(k, s)])]; }
    const i = carrilDe(p), k = CARRILES[i], s0 = k.eje === 'x' ? p.x : p.z, fuera = Math.abs((k.eje === 'x' ? p.z : p.x) - k.fijo);
    return fuera < 0.3 ? [punta(i, s0, [{ ...p }])] : [punta(i, s0 + 5 * k.va, ese(p, enCarril(k, s0 + 5 * k.va), k.eje))];
  };
  const llegadas = (p: P2): Punta[] => {
    const c = cerca(p), e = entrada(p);
    if (c?.tipo === 'cordon') { const i = suCarril(c), k = CARRILES[i], s = c.x - 10 * k.va; return [punta(i, s, [...ese(enCarril(k, s), { x: c.x - k.va, z: c.z }, 'x'), { x: c.x, z: c.z }])]; }
    if (c) return [[PO, 3.6], [PE, 5]].map(([i, r]) => { const k = CARRILES[i], s = c.x - r * k.va; return punta(i, s, [...curva2(enCarril(k, s), { x: c.x, z: k.fijo }, { x: c.x, z: k.fijo - r }), { x: c.x, z: c.z }]); });
    if (e >= 0) { const i = POR_ENTRADA[e][1], k = CARRILES[i], s = FIN_CALLE * k.va; return [punta(i, s, [enCarril(k, s)])]; }
    const i = carrilDe(p), k = CARRILES[i], s = k.eje === 'x' ? p.x : p.z;
    return [punta(i, s, [enCarril(k, s)])];
  };

  return (a, b) => {
    const fines = llegadas(b);
    let mejor: { largo: number; pts: P2[] } | null = null;
    const seguir = (carril: number, s: number, pts: P2[], largo: number, usados: number[]): void => {
      if (mejor && largo >= mejor.largo) return;
      const k = CARRILES[carril];
      for (const f of fines) if (f.carril === carril && (f.s - s) * k.va > -0.05) { const l = largo + Math.abs(f.s - s) + f.largo; if (!mejor || l < mejor.largo) mejor = { largo: l, pts: [...pts, ...f.pts] }; }
      if (usados.length > 5) return;
      for (const v of VUELTAS[carril]) if ((v.de - s) * k.va > -0.05 && !usados.includes(v.a)) seguir(v.a, v.hasta, [...pts, ...v.pts], largo + Math.abs(v.de - s) + medir(v.pts) + v.extra, [...usados, v.a]);
    };
    for (const i of salidas(a)) seguir(i.carril, i.s, i.pts, i.largo, [i.carril]);
    const hallado = mejor as { largo: number; pts: P2[] } | null;
    if (!hallado) return [a, b];
    return hallado.pts.filter((p, i, v) => i === 0 || Math.hypot(p.x - v[i - 1].x, p.z - v[i - 1].z) > 0.02);
  };
}

/**
 * Hacia dónde apunta el coche en cada tramo de su ruta. Si sale de reversa (la cochera), el frente
 * queda al revés del movimiento hasta que mete primera. `rumboInicial` es el del coche estacionado.
 */
export function rumbosDeRuta(ruta: readonly P2[], rumboInicial?: number): { rumbo: number; reversa: boolean }[] {
  const sale: { rumbo: number; reversa: boolean }[] = [];
  let reversa = false, antes: number | null = null;
  for (let i = 0; i < ruta.length - 1; i++) {
    const va = Math.atan2(ruta[i + 1].x - ruta[i].x, ruta[i + 1].z - ruta[i].z);
    if (antes === null) reversa = rumboInicial !== undefined && Math.abs(difAngulo(rumboInicial, va)) > Math.PI / 2;
    else if (Math.abs(difAngulo(antes, va)) > 2) reversa = !reversa;
    antes = va; sale.push({ rumbo: reversa ? va + Math.PI : va, reversa });
  }
  return sale;
}
