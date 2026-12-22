/**
 * LO QUE LE ESCURRE A ELLA
 * ========================
 * Lo que sale de su entrada (lo suyo, transparente; o la leche de él, blanca y espesa) no cuelga
 * como un hilo hasta el piso: corre pegado a la piel por el muslo en un chorrito que se adelgaza y
 * termina en una gota gorda, se junta en una gota que cuelga, se estira un poco, se suelta y cae.
 *
 * Hay 20 formas de escurrir (`FORMAS_DE_ESCURRIR`) para que no se vea igual cada vez: por cuál
 * pierna baja, qué tan largo llega, si se parte en dos, si embarra, qué tan seguido gotea, qué tan
 * gorda es la gota y cuánto cuelga antes de soltarse.
 *
 * Archivo puro: recibe puntos del cuerpo (en sus mismas medidas) y devuelve SVG en texto.
 */

type P = readonly [number, number];

export type TipoEscurre = 'agua' | 'leche';

export interface PiernaEscurre {
  cadera: P;
  rodilla: P;
  tobillo: P;
}

export interface EscurreOp {
  /** de dónde sale: su entrada */
  entrada: P;
  piernas: readonly [PiernaEscurre, PiernaEscurre];
  /** a qué altura queda el piso, en las medidas del cuerpo */
  piso: number;
  tipo: TipoEscurre;
  /** 0 a 1: qué tanto ha avanzado ya el chorrito por la piel */
  avance: number;
  /** segundos que lleva escurriendo: mueve las gotas */
  t: number;
  /** cuál de las formas (0 a FORMAS_DE_ESCURRIR − 1) */
  forma: number;
}

interface Forma {
  /** por dónde baja: 0 no baja por la pierna · 1 la pierna que más cuelga · 2 la otra · 3 las dos */
  pierna: 0 | 1 | 2 | 3;
  /** hasta dónde llega: 1 es la rodilla; más de 1 sigue por la espinilla */
  largo: number;
  grueso: number;
  /** qué tanto serpentea */
  ondas: number;
  /** se parte en dos a medio camino */
  rama?: boolean;
  /** queda embarrado ancho en la cara de adentro del muslo */
  embarra?: boolean;
  /** una gota baja resbalando por el chorrito */
  desliza?: boolean;
  /** cada cuántos segundos suelta una gota (0: no gotea) */
  ritmo: number;
  /** tamaño de la gota */
  gota: number;
  /** cuánto cuelga antes de soltarse */
  cuelga: number;
  /** caen de dos en dos */
  doble?: boolean;
  /** gotea desde donde termina el chorrito, no desde la entrada */
  desdeElFinal?: boolean;
}

const FORMAS: readonly Forma[] = [
  { pierna: 1, largo: 0.3, grueso: 3, ondas: 1, ritmo: 2.2, gota: 2, cuelga: 5 },
  { pierna: 0, largo: 0, grueso: 3.2, ondas: 1, ritmo: 3, gota: 2.8, cuelga: 11 },
  { pierna: 1, largo: 0.55, grueso: 2.8, ondas: 1.3, desliza: true, ritmo: 2.6, gota: 1.9, cuelga: 3, desdeElFinal: true },
  { pierna: 3, largo: 0.3, grueso: 2.7, ondas: 1.1, ritmo: 0, gota: 1.8, cuelga: 3 },
  { pierna: 2, largo: 0.42, grueso: 2.5, ondas: 1.5, ritmo: 1.3, gota: 1.5, cuelga: 2 },
  { pierna: 1, largo: 0.5, grueso: 3, ondas: 1.2, rama: true, ritmo: 0, gota: 1.8, cuelga: 3 },
  { pierna: 0, largo: 0, grueso: 2.6, ondas: 1, ritmo: 1.5, gota: 1.7, cuelga: 3, doble: true },
  { pierna: 1, largo: 0.9, grueso: 2.8, ondas: 1.3, desliza: true, ritmo: 0, gota: 1.8, cuelga: 3 },
  { pierna: 3, largo: 0.5, grueso: 2.9, ondas: 1.1, ritmo: 2.8, gota: 2.1, cuelga: 6 },
  { pierna: 1, largo: 0.25, grueso: 3.2, ondas: 0.7, embarra: true, ritmo: 3.2, gota: 2, cuelga: 4 },
  { pierna: 0, largo: 0, grueso: 3.8, ondas: 1, ritmo: 4.2, gota: 3.3, cuelga: 14 },
  { pierna: 2, largo: 0.65, grueso: 2.4, ondas: 1.7, ritmo: 0, gota: 1.6, cuelga: 2 },
  { pierna: 1, largo: 0.38, grueso: 2.9, ondas: 1.1, ritmo: 2, gota: 1.9, cuelga: 4, desdeElFinal: true },
  { pierna: 3, largo: 0.75, grueso: 2.6, ondas: 1.4, desliza: true, ritmo: 0, gota: 1.7, cuelga: 3 },
  { pierna: 0, largo: 0, grueso: 2.2, ondas: 1, ritmo: 0.9, gota: 1.3, cuelga: 1.5 },
  { pierna: 1, largo: 0.6, grueso: 2.9, ondas: 1.3, rama: true, ritmo: 2.4, gota: 1.9, cuelga: 4 },
  { pierna: 2, largo: 0.28, grueso: 3.8, ondas: 0.9, ritmo: 3.4, gota: 2.6, cuelga: 9 },
  { pierna: 3, largo: 0.22, grueso: 2.9, ondas: 1, ritmo: 1.8, gota: 1.7, cuelga: 3, doble: true },
  { pierna: 1, largo: 1.15, grueso: 2.6, ondas: 2.2, ritmo: 0, gota: 1.7, cuelga: 3 },
  { pierna: 3, largo: 0.35, grueso: 3.1, ondas: 0.9, embarra: true, ritmo: 3.6, gota: 2.3, cuelga: 7 },
];

/** Cuántas formas distintas de escurrir hay. */
export const FORMAS_DE_ESCURRIR = FORMAS.length;

const f = (n: number): string => n.toFixed(1);
const limita = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));
const suave = (v: number): number => {
  const x = limita(v);
  return x * x * (3 - 2 * x);
};
/** Un número de 0 a 1 que siempre sale igual para la misma semilla (no usa azar de verdad). */
const fijo = (semilla: number, i: number): number => {
  const v = Math.sin(semilla * 12.9898 + i * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

const COLOR: Record<TipoEscurre, { cuerpo: string; op: number; sombra: string; opSombra: number; brillo: number }> = {
  // lo de ella: casi sin color; se nota por el brillo
  agua: { cuerpo: '#e9f3fa', op: 0.5, sombra: '#8fb0c8', opSombra: 0.35, brillo: 0.95 },
  // lo de él: blanco espeso y opaco, con su sombrita abajo
  leche: { cuerpo: '#fbfaf3', op: 0.96, sombra: '#cfc8b6', opSombra: 0.6, brillo: 0.9 },
};

/** Una curva cerrada y suave por los puntos. */
function cerrada(p: readonly P[]): string {
  const n = p.length;
  let d = `M${f(p[0][0])} ${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n];
    d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
  }
  return d + 'Z';
}

/** Una cinta de ancho variable por los puntos del centro: así el chorrito no es una raya pareja. */
function cinta(centro: readonly P[], ancho: readonly number[]): string {
  const n = centro.length;
  if (n < 2) return '';
  const izq: P[] = [], der: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = centro[Math.max(0, i - 1)], b = centro[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l, w = ancho[i] / 2;
    izq.push([centro[i][0] + nx * w, centro[i][1] + ny * w]);
    der.push([centro[i][0] - nx * w, centro[i][1] - ny * w]);
  }
  return cerrada([...izq, ...der.reverse()]);
}

/** Una gota: punta arriba y panza abajo, estirada `largo` hacia arriba. */
function gota(x: number, y: number, r: number, largo: number): string {
  const pts: P[] = [
    [x, y - r - largo],
    [x + r * 0.42, y - r * 0.55 - largo * 0.35],
    [x + r, y + r * 0.1],
    [x + r * 0.7, y + r * 0.78],
    [x, y + r],
    [x - r * 0.7, y + r * 0.78],
    [x - r, y + r * 0.1],
    [x - r * 0.42, y - r * 0.55 - largo * 0.35],
  ];
  return cerrada(pts);
}

interface Chorrito {
  centro: P[];
  ancho: number[];
  /** dónde termina (ahí se junta la gota) */
  fin: P;
}

/**
 * El camino del chorrito pegado a la pierna: sale de la entrada, se arrima al muslo y baja hacia
 * la rodilla serpenteando; si `largo` pasa de 1 sigue por la espinilla. Solo baja: donde la pierna
 * deja de ir hacia abajo, ahí se queda.
 */
function porLaPierna(entrada: P, p: PiernaEscurre, fo: Forma, semilla: number, avance: number, k: number): Chorrito | null {
  const dx = p.rodilla[0] - p.cadera[0], dy = p.rodilla[1] - p.cadera[1];
  const lm = Math.hypot(dx, dy) || 1;
  // el muslo tiene que ir hacia abajo para que algo corra por él
  if (dy / lm < 0.22) return null;
  const ex = p.tobillo[0] - p.rodilla[0], ey = p.tobillo[1] - p.rodilla[1];
  const le = Math.hypot(ex, ey) || 1;
  const sigue = ey / le >= 0.22;
  const hasta = Math.min(fo.largo * k, sigue ? 1.75 : 1) * suave(avance);
  if (hasta < 0.05) return null;
  const pasos = Math.max(5, Math.round(hasta * 14));
  const centro: P[] = [], ancho: number[] = [];
  const fase = fijo(semilla, 1) * 6.28, fase2 = fijo(semilla, 2) * 6.28;
  for (let i = 0; i <= pasos; i++) {
    const u = (i / pasos) * hasta;
    // sobre el eje de la pierna
    const eje: P = u <= 1 ? [p.cadera[0] + dx * u, p.cadera[1] + dy * u] : [p.rodilla[0] + ex * (u - 1), p.rodilla[1] + ey * (u - 1)];
    // sale de la entrada y se va arrimando al muslo
    const libre: P = [entrada[0] + dx * u, entrada[1] + dy * u];
    const pega = suave(u * 2.2) * 0.72;
    const nx = u <= 1 ? -dy / lm : -ey / le, ny = u <= 1 ? dx / lm : ex / le;
    const onda = (Math.sin(u * 4.2 + fase) * 1.1 + Math.sin(u * 9.5 + fase2) * 0.4) * fo.ondas * suave(u * 3);
    centro.push([libre[0] + (eje[0] - libre[0]) * pega + nx * onda, libre[1] + (eje[1] - libre[1]) * pega + ny * onda]);
    const v = i / pasos;
    // lo gordo va adelante, en la punta; atrás queda el rastro, más angosto y con sus bultitos
    ancho.push(fo.grueso * (0.5 + 0.5 * v ** 1.4) * (1 + 0.16 * Math.sin(v * 8 + fase2)));
  }
  return { centro, ancho, fin: centro[centro.length - 1] };
}

/** Cuando la pierna no baja (la tiene levantada): un tramo corto que corre hacia abajo por la nalga. */
function haciaAbajo(entrada: P, fo: Forma, semilla: number, avance: number): Chorrito | null {
  const largo = (5 + fo.largo * 10) * suave(avance);
  if (largo < 1.5) return null;
  const pasos = 6;
  const centro: P[] = [], ancho: number[] = [];
  const fase = fijo(semilla, 3) * 6.28;
  for (let i = 0; i <= pasos; i++) {
    const v = i / pasos;
    centro.push([entrada[0] + Math.sin(v * 4 + fase) * 0.9 * fo.ondas * v, entrada[1] + largo * v]);
    ancho.push(fo.grueso * (0.55 + 0.45 * v ** 1.4));
  }
  return { centro, ancho, fin: centro[pasos] };
}

function pintaChorrito(c: Chorrito, tipo: TipoEscurre, cabeza: number, semilla: number): string {
  const col = COLOR[tipo];
  const n = c.centro.length;
  let s = '';
  // el rastro que va dejando: una película mojada, traslúcida (no una raya blanca)
  s += `<path d="${cinta(c.centro, c.ancho.map((w) => w * 0.85))}" fill="${col.cuerpo}" fill-opacity="${f(col.op * 0.42)}"/>`;
  // lo espeso: solo la mitad de adelante, y nace de la nada para fundirse con el rastro
  const i0 = Math.floor(n * 0.42);
  const frente = c.centro.slice(i0), anchoF = c.ancho.slice(i0).map((w, i, a) => w * suave((i / Math.max(1, a.length - 1)) * 2.4));
  if (frente.length > 2) {
    s += `<path d="${cinta(frente.map((p): P => [p[0] + 0.4, p[1] + 0.5]), anchoF)}" fill="${col.sombra}" fill-opacity="${col.opSombra}"/>`;
    s += `<path d="${cinta(frente, anchoF)}" fill="${col.cuerpo}" fill-opacity="${col.op}"/>`;
  }
  // la gota gorda donde va la punta, con su sombra y su brillo
  s += `<path d="${gota(c.fin[0] + 0.4, c.fin[1] + 0.5, cabeza, cabeza * 0.7)}" fill="${col.sombra}" fill-opacity="${col.opSombra}"/>`;
  s += `<path d="${gota(c.fin[0], c.fin[1], cabeza, cabeza * 0.7)}" fill="${col.cuerpo}" fill-opacity="${Math.min(1, col.op + 0.04)}"/>`;
  s += `<ellipse cx="${f(c.fin[0] - cabeza * 0.32)}" cy="${f(c.fin[1] - cabeza * 0.15)}" rx="${f(cabeza * 0.26)}" ry="${f(cabeza * 0.4)}" fill="#fff" fill-opacity="${col.brillo}"/>`;
  // gotitas que se quedaron en el camino, a un lado del rastro
  for (let k = 0; k < 2; k++) {
    const i = 1 + Math.floor(fijo(semilla, 20 + k) * Math.max(1, i0 - 1));
    if (i >= n - 1) continue;
    const p = c.centro[i], lado = fijo(semilla, 30 + k) > 0.5 ? 1 : -1, r = 0.55 + fijo(semilla, 40 + k) * 0.5;
    s += `<ellipse cx="${f(p[0] + lado * (c.ancho[i] * 0.5 + r))}" cy="${f(p[1] + r)}" rx="${f(r)}" ry="${f(r * 1.25)}" fill="${col.cuerpo}" fill-opacity="${col.op}"/>`;
  }
  // un brillo largo sobre lo espeso: se ve mojado, no pintado
  if (frente.length > 3) {
    const m = frente[Math.floor(frente.length * 0.6)], w = anchoF[Math.floor(frente.length * 0.6)];
    s += `<ellipse cx="${f(m[0] - w * 0.2)}" cy="${f(m[1])}" rx="${f(Math.max(0.3, w * 0.14))}" ry="${f(Math.max(0.8, w * 0.7))}" fill="#fff" fill-opacity="${f(col.brillo * 0.75)}"/>`;
  }
  return s;
}

/** Lo embarrado en la cara de adentro del muslo: una mancha ancha y delgada con la orilla irregular. */
function embarrado(c: Chorrito, tipo: TipoEscurre, semilla: number): string {
  const col = COLOR[tipo];
  const m = c.centro[Math.floor(c.centro.length / 2)];
  const pts: P[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 1 + 0.3 * Math.sin(3 * a + semilla) + 0.16 * Math.sin(5 * a + semilla * 2.1);
    pts.push([m[0] + Math.cos(a) * 4.6 * r, m[1] + Math.sin(a) * 8 * r]);
  }
  return `<path d="${cerrada(pts)}" fill="${col.cuerpo}" fill-opacity="${col.op * 0.5}"/>` +
    `<ellipse cx="${f(m[0] - 1.4)}" cy="${f(m[1] - 2)}" rx="0.8" ry="2.6" fill="#fff" fill-opacity="${f(col.brillo * 0.6)}"/>` +
    `<ellipse cx="${f(m[0] + 1.6)}" cy="${f(m[1] + 2.6)}" rx="0.5" ry="1.3" fill="#fff" fill-opacity="${f(col.brillo * 0.45)}"/>`;
}

/**
 * La gota que se junta, cuelga, se estira, se suelta y cae hasta el piso. `fase` va de 0 a 1 en
 * cada vuelta; `periodo` son los segundos que dura la vuelta.
 */
function gotaQueCae(x: number, y: number, piso: number, fo: Forma, tipo: TipoEscurre, fase: number, periodo: number, kCuelga: number): string {
  const col = COLOR[tipo];
  const r = fo.gota * (tipo === 'leche' ? 1 : 0.8);
  const cuelga = fo.cuelga * kCuelga;
  const SUELTA = 0.62;
  let s = '';
  if (fase < SUELTA) {
    // se junta y cuelga: crece y baja estirando su cuello
    const v = fase / SUELTA;
    const rr = r * (0.35 + 0.65 * suave(v * 1.4));
    const baja = cuelga * suave((v - 0.25) / 0.75) ** 1.5;
    const cy = y + rr * 0.6 + baja;
    s += `<path d="${gota(x, cy, rr, baja + rr * 0.6)}" fill="${col.cuerpo}" fill-opacity="${col.op}"/>`;
    s += `<ellipse cx="${f(x - rr * 0.3)}" cy="${f(cy - rr * 0.1)}" rx="${f(rr * 0.28)}" ry="${f(rr * 0.4)}" fill="#fff" fill-opacity="${col.brillo}"/>`;
    return s;
  }
  // lo que quedó colgando se recoge
  const seg = (fase - SUELTA) * periodo;
  const resto = cuelga * 0.45 * (1 - suave(seg / 0.35));
  if (resto > 0.4) s += `<path d="${gota(x, y + resto * 0.5, r * 0.4, resto * 0.6)}" fill="${col.cuerpo}" fill-opacity="${col.op}"/>`;
  // la gota ya suelta: cae cada vez más rápido y se alarga
  const y0 = y + r * 0.6 + cuelga;
  const cae = 620 * seg * seg;
  const yy = y0 + cae;
  if (yy < piso - 1) {
    const vel = 1240 * seg;
    s += `<path d="${gota(x, yy, r * 0.92, Math.min(9, r + vel * 0.012))}" fill="${col.cuerpo}" fill-opacity="${col.op}"/>`;
    s += `<ellipse cx="${f(x - r * 0.28)}" cy="${f(yy - r * 0.1)}" rx="${f(r * 0.25)}" ry="${f(r * 0.36)}" fill="#fff" fill-opacity="${col.brillo}"/>`;
  } else {
    // llegó al piso: salpica un anillo que se abre y se borra
    const llego = Math.sqrt(Math.max(0, piso - 1 - y0) / 620);
    const d = seg - llego;
    if (d < 0.45) {
      const k = d / 0.45;
      s += `<ellipse cx="${f(x)}" cy="${f(piso - 1.5)}" rx="${f(2 + 6 * k)}" ry="${f(0.7 + 1.3 * k)}" fill="none" stroke="#fff" stroke-width="${f(0.9 - 0.5 * k)}" stroke-opacity="${f(0.85 * (1 - k))}"/>`;
      if (k < 0.5) s += `<ellipse cx="${f(x + 2.2)}" cy="${f(piso - 3 - 5 * k * (1 - k) * 4)}" rx="0.6" ry="0.8" fill="${col.cuerpo}" fill-opacity="${f(col.op * (1 - k * 2))}"/>`;
    }
  }
  return s;
}

export interface Escurrido {
  svg: string;
  /** en qué x caen las gotas al piso (ahí va el charco); null si de esta forma no gotea */
  cae: number | null;
}

/** Lo que le escurre a ella, en las medidas de su cuerpo. */
export function escurreDeElla(op: EscurreOp): Escurrido {
  const n = ((Math.round(op.forma) % FORMAS.length) + FORMAS.length) % FORMAS.length;
  const fo = FORMAS[n];
  const leche = op.tipo === 'leche';
  // lo de ella es más aguado: chorrito más delgado, gotea más seguido y casi no cuelga
  const kGrueso = leche ? 1 : 0.72, kRitmo = leche ? 1 : 0.7, kCuelga = leche ? 1 : 0.4;
  const forma: Forma = { ...fo, grueso: fo.grueso * kGrueso };
  // la pierna que más cuelga primero
  const baja = (p: PiernaEscurre): number => (p.rodilla[1] - p.cadera[1]) / (Math.hypot(p.rodilla[0] - p.cadera[0], p.rodilla[1] - p.cadera[1]) || 1);
  const [a, b] = op.piernas;
  const orden: readonly PiernaEscurre[] = baja(a) >= baja(b) ? [a, b] : [b, a];
  const cuales: readonly [PiernaEscurre, number][] =
    fo.pierna === 1 ? [[orden[0], 1]] : fo.pierna === 2 ? [[orden[1], 1]] : fo.pierna === 3 ? [[orden[0], 1], [orden[1], 0.62]] : [];
  const chorritos: Chorrito[] = [];
  cuales.forEach(([p, k], i) => {
    const c = porLaPierna(op.entrada, p, forma, n * 7 + i * 3 + 1, op.avance, k);
    if (c) chorritos.push(c);
  });
  // si quería bajar por la pierna y ninguna baja, corre un tramo hacia abajo
  if (fo.pierna !== 0 && chorritos.length === 0) {
    const c = haciaAbajo(op.entrada, forma, n * 7 + 5, op.avance);
    if (c) chorritos.push(c);
  }
  let svg = '';
  chorritos.forEach((c, i) => {
    if (fo.embarra && i === 0) svg += embarrado(c, op.tipo, n + 1);
    svg += pintaChorrito(c, op.tipo, forma.grueso * 0.72, n * 5 + i);
    // se parte en dos: una rama corta que sale a medio camino
    if (fo.rama && i === 0 && c.centro.length > 6) {
      const m = Math.floor(c.centro.length * 0.45);
      const de = c.centro[m], dir = c.centro[m + 1];
      const dx = dir[0] - de[0], dy = dir[1] - de[1];
      const l = Math.hypot(dx, dy) || 1;
      const lado = fijo(n, 9) > 0.5 ? 1 : -1;
      const centro: P[] = [], ancho: number[] = [];
      for (let j = 0; j <= 5; j++) {
        const v = j / 5;
        centro.push([de[0] + (dx / l) * 9 * v + (-dy / l) * lado * 3.2 * suave(v), de[1] + (dy / l) * 9 * v + (dx / l) * lado * 3.2 * suave(v) + 1.5 * v * v]);
        ancho.push(forma.grueso * 0.6 * (0.55 + 0.45 * v));
      }
      svg += pintaChorrito({ centro, ancho, fin: centro[5] }, op.tipo, forma.grueso * 0.5, n * 5 + 3);
    }
    // una gota que baja resbalando por el chorrito
    if (fo.desliza && c.centro.length > 3) {
      const v = (op.t / 3.4 + i * 0.37) % 1;
      const k = v * (c.centro.length - 1);
      const i0 = Math.floor(k), fr = k - i0;
      const p0 = c.centro[i0], p1 = c.centro[Math.min(c.centro.length - 1, i0 + 1)];
      const x = p0[0] + (p1[0] - p0[0]) * fr, y = p0[1] + (p1[1] - p0[1]) * fr;
      const r = forma.grueso * 0.75;
      svg += `<path d="${gota(x, y, r, r * 0.8)}" fill="${COLOR[op.tipo].cuerpo}" fill-opacity="${COLOR[op.tipo].op}"/>` +
        `<ellipse cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.1)}" rx="${f(r * 0.28)}" ry="${f(r * 0.4)}" fill="#fff" fill-opacity="${COLOR[op.tipo].brillo}"/>`;
    }
  });
  // las gotas que caen
  let cae: number | null = null;
  if (fo.ritmo > 0) {
    const periodo = fo.ritmo * kRitmo;
    const desde: P = fo.desdeElFinal && chorritos.length > 0 && op.avance > 0.85 ? chorritos[0].fin : op.entrada;
    cae = desde[0];
    const fase = (op.t / periodo) % 1;
    svg += gotaQueCae(desde[0], desde[1], op.piso, forma, op.tipo, fase, periodo, kCuelga);
    if (fo.doble) svg += gotaQueCae(desde[0] + 1.6, desde[1] - 0.4, op.piso, { ...forma, gota: forma.gota * 0.8 }, op.tipo, (op.t / periodo + 0.16) % 1, periodo, kCuelga);
  }
  return { svg, cae };
}

export interface CaminoEscurre {
  tipo: TipoEscurre;
  grueso: number;
  /** 0 a 1: qué tanto del camino lleva recorrido */
  avance: number;
  /** segundos: mueve la gota que cuelga */
  t: number;
  semilla: number;
  /** cada cuántos segundos suelta una gota desde la punta (0: no gotea) */
  ritmo: number;
  gota: number;
  cuelga: number;
  piso: number;
}

/**
 * El mismo líquido, pero por un camino dado (la comisura de su boca y la barbilla, por ejemplo):
 * rastro mojado, lo espeso adelante, la gota gorda en la punta y las que se sueltan y caen.
 */
export function escurrePorCamino(camino: readonly P[], op: CaminoEscurre): string {
  if (camino.length < 2) return '';
  const tramos = camino.slice(1).map((q, i) => Math.hypot(q[0] - camino[i][0], q[1] - camino[i][1]));
  const total = tramos.reduce((a, b) => a + b, 0);
  const hasta = total * suave(limita(op.avance));
  if (hasta < 0.5) return '';
  const pasos = 8, fase = fijo(op.semilla, 3) * 6.28;
  const centro: P[] = [], ancho: number[] = [];
  for (let i = 0; i <= pasos; i++) {
    const v = i / pasos;
    let d = hasta * v, k = 0;
    while (k < tramos.length - 1 && d > tramos[k]) { d -= tramos[k]; k++; }
    const u = tramos[k] > 0 ? Math.min(1, d / tramos[k]) : 0;
    const a = camino[k], b = camino[k + 1];
    centro.push([a[0] + (b[0] - a[0]) * u + Math.sin(v * 5 + fase) * op.grueso * 0.16 * v, a[1] + (b[1] - a[1]) * u]);
    ancho.push(op.grueso * (0.55 + 0.45 * v ** 1.4));
  }
  const fin = centro[pasos];
  let svg = pintaChorrito({ centro, ancho, fin }, op.tipo, op.grueso * 0.72, op.semilla);
  if (op.ritmo > 0 && op.avance >= 0.9) {
    const fo: Forma = { pierna: 0, largo: 0, grueso: op.grueso, ondas: 1, ritmo: op.ritmo, gota: op.gota, cuelga: op.cuelga };
    svg += gotaQueCae(fin[0], fin[1], op.piso, fo, op.tipo, (op.t / op.ritmo + fijo(op.semilla, 7)) % 1, op.ritmo, 1);
  }
  return svg;
}
