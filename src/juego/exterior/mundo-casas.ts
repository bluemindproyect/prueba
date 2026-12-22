import type { M4, Material, P2, V3 } from './contrato';
import { Forma } from './malla';
import { type Obra, marco, pegado, tabla } from './mundo-obra';

/** Piezas de las casas: paredes, ventanas, puertas y techos; y las casas comunes del barrio. */

export const BLANCO = '#f1ede3', PIEDRA = '#a39c90', LOSA = '#b9b3a7';
export const VIDRIO = '#8fb2bd', VIDRIO_OSCURO = '#5d7682';

/* ---------- partes ---------- */

export interface OpVentana { marco?: string; /** contraventanas a los lados */ hojas?: string; /** nadie adentro: no se prende de noche */ apagada?: boolean; partes?: number; reja?: boolean; jardinera?: string }
/** Ventana con marco, travesaños y repisa. (x, y): centro de su base. */
export function ventana(f: Forma, x: number, y: number, z: number, w: number, h: number, m: M4, o: OpVentana = {}): void {
  const b = o.marco ?? BLANCO, g = 0.09, p = o.partes ?? 2;
  f.cuad([x - w / 2, y, z + 0.02], [x + w / 2, y, z + 0.02], [x + w / 2, y + h, z + 0.02], [x - w / 2, y + h, z + 0.02], o.apagada ? VIDRIO_OSCURO : VIDRIO, o.apagada ? 'liso' : 'vidrio', m);
  for (const s of [1, -1]) tabla(f, x + s * (w / 2 + g / 2), y - g, z, g, h + g * 2, 0.07, b, 'liso', m);
  tabla(f, x, y + h, z, w, g, 0.07, b, 'liso', m); tabla(f, x, y - g, z, w + g * 2 + 0.12, g, 0.13, b, 'liso', m);
  for (let i = 1; i < p; i++) tabla(f, x - w / 2 + (w * i) / p, y, z + 0.02, 0.045, h, 0.03, b, 'liso', m);
  if (h > 0.9) tabla(f, x, y + h * 0.55, z + 0.02, w, 0.045, 0.03, b, 'liso', m);
  if (o.hojas) for (const s of [1, -1]) { const a = Math.min(0.42, w * 0.32), cx = x + s * (w / 2 + g + a / 2 + 0.02); tabla(f, cx, y - 0.04, z, a, h + 0.08, 0.05, o.hojas, 'madera', m); }
  if (o.reja) { for (let i = 0; i <= 6; i++) tabla(f, x - w / 2 + (w * i) / 6, y - 0.05, z + 0.12, 0.025, h + 0.1, 0.025, '#23282b', 'liso', m); for (const q of [0.12, 0.5, 0.88]) tabla(f, x, y + h * q, z + 0.12, w + 0.04, 0.025, 0.03, '#23282b', 'liso', m); }
  if (o.jardinera) {
    tabla(f, x, y - 0.34, z, w + 0.1, 0.22, 0.26, '#8a5a3a', 'madera', m);
    for (let i = 0; i < Math.round(w * 6); i++) { const q = x - w / 2 + ((i + 0.5) * w) / Math.round(w * 6); f.bola(q, y - 0.07, z + 0.15, 0.1, 0.1, 0.1, i % 2 ? '#4f8a3c' : o.jardinera, 'hojas', { gajos: 5, aros: 3, m }); }
  }
}
/** Puerta con marco, tableros, perilla y un farolito a un lado. */
export function puerta(f: Forma, x: number, z: number, w: number, h: number, hex: string, m: M4, o: { vidrio?: boolean; farol?: number; marco?: string } = {}): void {
  const b = o.marco ?? BLANCO;
  for (const s of [1, -1]) tabla(f, x + s * (w / 2 + 0.06), 0, z, 0.12, h + 0.12, 0.09, b, 'liso', m);
  tabla(f, x, h, z, w, 0.12, 0.09, b, 'liso', m); tabla(f, x, 0, z, w, h, 0.04, hex, 'liso', m);
  if (o.vidrio) { const c = w * 0.72; f.cuad([x - c / 2, h * 0.32, z + 0.05], [x + c / 2, h * 0.32, z + 0.05], [x + c / 2, h * 0.92, z + 0.05], [x - c / 2, h * 0.92, z + 0.05], VIDRIO, 'vidrio', m); }
  else for (const s of [1, -1]) for (const [y, q] of [[0.14, 0.34], [0.54, 0.38]]) tabla(f, x + s * w * 0.23, h * y, z + 0.04, w * 0.34, h * q, 0.025, hex, 'madera', m);
  f.bola(x + w * 0.38, h * 0.47, z + 0.09, 0.045, 0.045, 0.045, '#d9b45a', 'liso', { gajos: 6, aros: 4, m });
  if (o.farol) { const q = x + o.farol; tabla(f, q, h * 0.78, z, 0.1, 0.24, 0.05, '#2b2f31', 'liso', m); f.caja(q, h * 0.78, z + 0.13, 0.12, 0.2, 0.12, '#fff0c4', 'luz', m).caja(q, h * 0.78 + 0.2, z + 0.13, 0.17, 0.05, 0.17, '#2b2f31', 'liso', m); }
}
/** Cuatro paredes con zoclo; `tapa` cierra por arriba para que no se vea hueco cuando el techo se desvanece. */
export function paredes(f: Forma, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, hex: string, mat: Material, m: M4, tapa = true, zoclo: string | null = PIEDRA): void {
  f.cuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], hex, mat, m).cuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], hex, mat, m);
  f.cuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], hex, mat, m).cuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], hex, mat, m);
  if (tapa) f.cuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], LOSA, 'concreto', m);
  if (zoclo) { const g = 0.045, h = 0.26; f.caja((x0 + x1) / 2, -0.05, (z0 + z1) / 2, x1 - x0 + g * 2, h + 0.05, z1 - z0 + g * 2, zoclo, 'concreto', m); }
}
/** Esquineros blancos, de los que rematan el tablón. */
export function esquineros(f: Forma, x0: number, x1: number, z0: number, z1: number, h: number, m: M4, hex = BLANCO): void {
  for (const x of [x0, x1]) for (const z of [z0, z1]) f.caja(x, 0.2, z, 0.17, h - 0.2, 0.17, hex, 'liso', m);
}

/** Techo de dos aguas con grueso, tapas blancas y triángulos de pared. `eje`: hacia dónde corre el caballete. */
export function dosAguas(f: Forma, x0: number, x1: number, z0: number, z1: number, y: number, alto: number, o: { eje: 'x' | 'z'; vuelo?: number; teja: string; pared: string; matPared?: Material; m: M4; orilla?: string }): void {
  const v = o.vuelo ?? 0.4, m = o.eje === 'x' ? o.m : pegado(o.m, 0, 0, Math.PI / 2), borde = o.orilla ?? BLANCO, g = 0.13;
  // Con el caballete en z se gira el dibujo: el eje propio u corre sobre el caballete y w lo cruza.
  const [u0, u1, w0, w1] = o.eje === 'x' ? [x0, x1, z0, z1] : [-z1, -z0, x0, x1];
  const c = (w0 + w1) / 2, mitad = (w1 - w0) / 2, cae = (alto / mitad) * v, U0 = u0 - v * 0.8, U1 = u1 + v * 0.8, yb = y - cae, yt = y + alto;
  const F = w1 + v, A = w0 - v;
  f.cuad([U0, yb + g, F], [U1, yb + g, F], [U1, yt + g, c], [U0, yt + g, c], o.teja, 'teja', m).cuad([U1, yb + g, A], [U0, yb + g, A], [U0, yt + g, c], [U1, yt + g, c], o.teja, 'teja', m);
  f.cuad([U1, yb, F], [U0, yb, F], [U0, yt, c], [U1, yt, c], '#d9d3c6', 'liso', m).cuad([U0, yb, A], [U1, yb, A], [U1, yt, c], [U0, yt, c], '#d9d3c6', 'liso', m);
  // Orillas.
  f.cuad([U0, yb - 0.03, F + 0.01], [U1, yb - 0.03, F + 0.01], [U1, yb + g, F + 0.01], [U0, yb + g, F + 0.01], borde, 'liso', m).cuad([U1, yb - 0.03, A - 0.01], [U0, yb - 0.03, A - 0.01], [U0, yb + g, A - 0.01], [U1, yb + g, A - 0.01], borde, 'liso', m);
  for (const [U, s] of [[U1, 1], [U0, -1]] as const) {
    const X = U + s * 0.012, q = (a: V3, b: V3, d: V3, e: V3): void => { if (s > 0) f.cuad(a, b, d, e, borde, 'liso', m); else f.cuad(b, a, e, d, borde, 'liso', m); };
    q([X, yb - 0.03, F], [X, yt - 0.05, c], [X, yt + g, c], [X, yb + g, F]); q([X, yt - 0.05, c], [X, yb - 0.03, A], [X, yb + g, A], [X, yt + g, c]);
  }
  // Triángulos de pared y caballete.
  f.tri([u1, y, w1], [u1, y, w0], [u1, yt, c], o.pared, o.matPared ?? 'liso', m).tri([u0, y, w0], [u0, y, w1], [u0, yt, c], o.pared, o.matPared ?? 'liso', m);
  f.caja((U0 + U1) / 2, yt + g - 0.05, c, U1 - U0, 0.1, 0.2, o.teja, 'liso', m);
}

/** Techo plano con pretil. */
export function losa(f: Forma, x0: number, x1: number, z0: number, z1: number, y: number, pretil: number, hex: string, m: M4, remate = BLANCO): void {
  const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, g = 0.16;
  f.caja(xm, y, zm, w + 0.24, 0.16, d + 0.24, remate, 'liso', m);
  f.cuad([x0 + g, y + 0.2, z1 - g], [x1 - g, y + 0.2, z1 - g], [x1 - g, y + 0.2, z0 + g], [x0 + g, y + 0.2, z0 + g], '#a8a196', 'concreto', m);
  for (const [cx, cz, a, b] of [[xm, z1 - g / 2, w, g], [xm, z0 + g / 2, w, g], [x0 + g / 2, zm, g, d - g * 2], [x1 - g / 2, zm, g, d - g * 2]]) { f.caja(cx, y + 0.16, cz, a, pretil, b, hex, 'liso', m); f.caja(cx, y + 0.16 + pretil, cz, a + (a > b ? 0.08 : 0.08), 0.06, b + 0.08, remate, 'liso', m); }
}

export function chimenea(f: Forma, x: number, z: number, y0: number, y1: number, m: M4): void {
  f.caja(x, y0, z, 0.72, y1 - y0, 0.6, '#9a4f38', 'ladrillo', m).caja(x, y1, z, 0.88, 0.12, 0.76, '#b9b0a2', 'concreto', m).tubo(x - 0.16, y1 + 0.1, z, 0.11, 0.09, 0.26, 7, '#8a4a35', 'liso', m).tubo(x + 0.16, y1 + 0.1, z, 0.11, 0.09, 0.26, 7, '#8a4a35', 'liso', m);
}
/** Tinaco negro sobre su base de tabique. */
export function tinaco(f: Forma, x: number, z: number, y: number, m: M4, hex = '#2a2d30'): void {
  f.caja(x, y, z, 1.1, 0.5, 1.1, '#a5614a', 'ladrillo', m).tubo(x, y + 0.5, z, 0.52, 0.52, 0.85, 12, hex, 'liso', m);
  for (const h of [0.72, 0.98, 1.2]) f.tubo(x, y + h, z, 0.545, 0.545, 0.06, 12, hex, 'liso', m);
  f.tubo(x, y + 1.35, z, 0.52, 0.2, 0.22, 12, hex, 'liso', m).tubo(x, y + 1.57, z, 0.2, 0.2, 0.08, 10, '#3d4145', 'liso', m);
  f.caja(x + 0.6, y + 0.1, z, 0.05, 0.7, 0.05, '#8f979c', 'liso', m);
}
export function antena(f: Forma, x: number, z: number, y: number, m: M4): void {
  f.tubo(x, y, z, 0.03, 0.03, 1.5, 5, '#8f979c', 'liso', m);
  for (const [h, w] of [[1.1, 0.9], [1.28, 0.7], [1.45, 0.5]]) f.caja(x, y + h, z, w, 0.025, 0.025, '#8f979c', 'liso', m);
}
/** Aparato de aire acondicionado. */
export function clima(f: Forma, x: number, z: number, y: number, m: M4): void {
  f.caja(x, y, z, 1.0, 0.75, 0.8, '#c9ccca', 'liso', m).tubo(x, y + 0.75, z, 0.32, 0.32, 0.05, 10, '#5c6366', 'liso', m).caja(x, y + 0.2, z + 0.4, 0.8, 0.4, 0.03, '#8d9496', 'liso', m);
}
/** Tendedero con ropa, para las azoteas. */
export function tendedero(f: Forma, x0: number, x1: number, z: number, y: number, m: M4): void {
  for (const x of [x0, x1]) f.tubo(x, y, z, 0.03, 0.03, 1.5, 5, '#8f979c', 'liso', m);
  f.caja((x0 + x1) / 2, y + 1.42, z, x1 - x0, 0.015, 0.015, '#e6e2d6', 'liso', m);
  const ropa = ['#d9574a', '#f0ece0', '#3f7fae', '#e3b341', '#f0ece0', '#7aa35a'], n = Math.min(6, Math.floor((x1 - x0) / 0.5));
  for (let i = 0; i < n; i++) { const h = 0.45 + (i % 3) * 0.14; f.caja(x0 + ((i + 0.6) * (x1 - x0)) / (n + 0.2), y + 1.42 - h, z, 0.36, h, 0.03, ropa[i % 6], 'liso', m); }
}
/** Toldo de rayas inclinado, pegado a la fachada. */
export function toldo(f: Forma, x: number, y: number, z: number, w: number, d: number, cae: number, a: string, b: string, m: M4): void {
  const n = Math.max(4, Math.round(w / 0.42)), p = w / n, x0 = x - w / 2;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? b : a, l = x0 + i * p, r = l + p, yb = y - cae;
    f.cuad([l, yb, z + d], [r, yb, z + d], [r, y, z], [l, y, z], c, 'liso', m).cuad([r, yb - 0.02, z + d], [l, yb - 0.02, z + d], [l, y - 0.02, z], [r, y - 0.02, z], c, 'liso', m);
    f.cuad([l, yb - 0.2, z + d], [r, yb - 0.2, z + d], [r, yb, z + d], [l, yb, z + d], c, 'liso', m).tri([(l + r) / 2, yb - 0.3, z + d], [r, yb - 0.2, z + d], [l, yb - 0.2, z + d], c, 'liso', m);
  }
  f.tri([x0, y - cae, z + d], [x0, y, z], [x0, y - cae, z], a, 'liso', m).tri([x0 + w, y, z], [x0 + w, y - cae, z + d], [x0 + w, y - cae, z], a, 'liso', m);
}

/* ---------- la casa común ---------- */

export interface OpCasa extends P2 {
  giro?: number;
  ancho: number; fondo: number; alto?: number;
  pared: string; mat?: Material;
  techo: 'x' | 'z' | 'plano';
  teja?: string; altoTecho?: number;
  puerta: string; puertaX?: number;
  ventanas: number[]; anchoVentana?: number; hojas?: string; reja?: boolean; jardinera?: string;
  chimenea?: boolean; tinaco?: boolean; tendedero?: boolean; antena?: boolean;
  /** cochera a un lado: 1 derecha, -1 izquierda, vista de frente */
  cochera?: 1 | -1;
  porche?: boolean;
  /** fuera del barrio: sin choque ni desvanecido, y con menos detalle */
  lejos?: boolean;
}
/** Casa de un piso. (x, z) es el centro de su fachada; `giro` = hacia dónde mira. */
export function casa(o: Obra, c: OpCasa): M4 {
  const m = marco(c, c.giro ?? 0), h = c.alto ?? 2.75, mat = c.mat ?? 'liso', w = c.ancho / 2, d = -c.fondo, f = o.fijo, t = c.lejos ? o.fijo : new Forma();
  const px = c.puertaX ?? 0, teja = c.teja ?? '#4c4f57', aw = c.anchoVentana ?? 1.3;
  paredes(f, -w, w, d, 0, 0, h, c.pared, mat, m);
  if (mat === 'madera') esquineros(f, -w, w, d, 0, h, m);
  puerta(f, px, 0, 0.95, 2.05, c.puerta, m, { farol: px > 0 ? -0.8 : 0.8 });
  f.caja(px, -0.05, 0.42, 1.6, 0.14, 0.84, LOSA, 'concreto', m);
  c.ventanas.forEach((x, i) => ventana(f, x, 0.95, 0, aw, 1.15, m, { hojas: c.hojas, reja: c.reja, jardinera: c.jardinera, apagada: i % 3 === 2 }));
  if (!c.lejos) {
    for (const [x, g] of [[w, Math.PI / 2], [-w, -Math.PI / 2]]) { const l = pegado(m, x, d / 2, g); for (const q of c.fondo > 6 ? [-1.8, 1.6] : [0]) ventana(f, q, 1.05, 0, 0.95, 1.0, l, { reja: c.reja, apagada: q < 0 }); }
    const e = pegado(m, 0, d, Math.PI); ventana(f, -w * 0.5, 1.05, 0, 1, 1, e, { apagada: true }); ventana(f, w * 0.4, 1.05, 0, 1.1, 1, e);
    o.muroDe(m, -w, w, d, 0);
  }
  if (c.techo === 'plano') {
    losa(t, -w, w, d, 0, h, 0.42, c.pared, m);
    if (c.tinaco) tinaco(t, w - 1.4, d + 1.6, h + 0.2, m);
    if (c.tendedero) tendedero(t, -w + 0.8, Math.min(w - 2.6, w * 0.3), d * 0.5, h + 0.2, m);
    if (c.antena) antena(t, -w + 0.9, d + 1, h + 0.2, m);
  } else {
    const at = c.altoTecho ?? (c.techo === 'x' ? c.fondo : c.ancho) * 0.27;
    dosAguas(t, -w, w, d, 0, h, at, { eje: c.techo, teja, pared: c.pared, matPared: mat, m });
    if (c.chimenea) chimenea(t, w * 0.55, d * 0.62, h + at * 0.3, h + at + 0.75, m);
    if (c.antena) antena(t, -w * 0.6, d / 2, h + at * 0.8, m);
    if (c.techo === 'z') { const y = h + at * 0.3; tabla(t, 0, y, 0, 0.6, 0.5, 0.05, BLANCO, 'liso', m); for (let i = 0; i < 4; i++) tabla(t, 0, y + 0.06 + i * 0.1, 0.05, 0.48, 0.05, 0.02, '#c9c3b5', 'liso', m); }
  }
  if (c.porche) {
    const a = px - 1.5, b = px + 1.5;
    for (const x of [a + 0.1, b - 0.1]) f.caja(x, 0, 1.35, 0.14, 2.3, 0.14, BLANCO, 'liso', m).caja(x, 0, 1.35, 0.24, 0.16, 0.24, BLANCO, 'liso', m);
    f.caja(px, -0.05, 0.75, 3, 0.1, 1.5, LOSA, 'concreto', m);
    t.caja(px, 2.3, 1.35, 3.1, 0.16, 0.16, BLANCO, 'liso', m).cuad([a - 0.1, 2.44, 1.62], [b + 0.1, 2.44, 1.62], [b + 0.1, 2.8, 0], [a - 0.1, 2.8, 0], teja, 'teja', m).cuad([b + 0.1, 2.38, 1.62], [a - 0.1, 2.38, 1.62], [a - 0.1, 2.74, 0], [b + 0.1, 2.74, 0], '#d9d3c6', 'liso', m);
    t.caja(px, 2.34, 1.62, 3.2, 0.12, 0.05, BLANCO, 'liso', m);
    if (!c.lejos) for (const x of [a + 0.1, b - 0.1]) o.muroDe(m, x - 0.1, x + 0.1, 1.25, 1.45, false);
  }
  if (c.cochera) {
    const s = c.cochera, a = s > 0 ? w : -w - 3.4, b = a + 3.4, dc = -Math.min(c.fondo - 0.6, 6), hc = 2.5;
    paredes(f, a, b, dc, -0.6, 0, hc, c.pared, mat, m);
    portonDe(f, (a + b) / 2, -0.6, 2.6, 2.1, m);
    if (c.techo === 'plano') losa(t, a, b, dc, -0.6, hc, 0.2, c.pared, m); else dosAguas(t, a, b, dc, -0.6, hc, 0.95, { eje: 'x', teja, pared: c.pared, matPared: mat, m, vuelo: 0.3 });
    if (!c.lejos) o.muroDe(m, a, b, dc, -0.6);
  }
  if (!c.lejos) o.tapa(t);
  return m;
}
/** Portón de cochera con tableros. */
export function portonDe(f: Forma, x: number, z: number, w: number, h: number, m: M4, hex = '#ece8dd', orilla = BLANCO): void {
  for (const s of [1, -1]) tabla(f, x + s * (w / 2 + 0.07), 0, z, 0.14, h + 0.14, 0.09, orilla, 'liso', m);
  tabla(f, x, h, z, w, 0.14, 0.09, orilla, 'liso', m); tabla(f, x, 0, z, w, h, 0.03, hex, 'liso', m);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const a = x - w / 2 + ((j + 0.5) * w) / 4, y = ((i + 0.12) * h) / 4;
    if (i === 3) f.cuad([a - w * 0.1, y + 0.05, z + 0.045], [a + w * 0.1, y + 0.05, z + 0.045], [a + w * 0.1, y + (h / 4) * 0.72, z + 0.045], [a - w * 0.1, y + (h / 4) * 0.72, z + 0.045], VIDRIO, 'vidrio', m);
    else tabla(f, a, y, z + 0.03, w * 0.2, (h / 4) * 0.76, 0.025, hex, 'liso', m);
  }
}
/** Ventana de lado: el mismo dibujo, girado un cuarto. */
export const deLado = (m: M4, x: number, z: number, lado: 1 | -1): M4 => pegado(m, x, z, (lado * Math.PI) / 2);
