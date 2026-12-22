import { MATERIAL } from './contrato';
import type { Mundo, P2, V3 } from './contrato';
import { Forma } from './malla';
import { azarFijo, cadena, girarX, girarY, trasladar } from './matematicas';
import { COLORES_COCHE, crearCamioneta, crearCoche, MEDIDA_CAMIONETA, MEDIDA_COCHE } from './coches';
import { casa } from './mundo-casas';
import type { OpCasa } from './mundo-casas';
import { JACARANDA, hacerLugares } from './mundo-lugares';
import { Obra, VERDES, arbol, arbusto, bote, bugambilia, buzon, cerca, farola, hidrante, letrero, maceta, macizo, marco, senal, seto } from './mundo-obra';
import { ATRAS, CEBRAS, CRUCE, LADO, LIMITES, MANZANAS, ORILLA, PRINCIPAL, dentro } from './mundo-plano';
import type { Rect } from './mundo-plano';
import { ENTRADAS_COCHE, crearRutaCoche, crearSuelo } from './rutas';
import type { Cajon, Suelo } from './rutas';

/** El barrio completo: terreno, calles, los nueve lugares, casas de relleno, plantas y coches parados. */

const ASFALTO = '#5b5e62', CEMENTO = '#b6b0a4', PASTO = '#47732f', LINEA = '#e9e5d8', AMARILLO = '#d9a93a', GUARNICION = '#cbc5b8';
const Y_CALLE = -0.02, Y_LINEA = -0.012, Y_BANQUETA = -0.008;
/** Rampas de cochera: ahí la guarnición baja. */
const COCHERAS: readonly Rect[] = [{ x0: -30.7, x1: -26.9, z0: 2, z1: 4 }, { x0: -34.9, x1: -31.5, z0: 12.5, z1: 14 }, { x0: 24.2, x1: 25.2, z0: 2, z1: 4 }, { x0: 33.1, x1: 36.7, z0: -27, z1: -26 }];

/* ---------- terreno y calles ---------- */
function terreno(o: Obra): void {
  const f = o.fijo, R = ORILLA, piso = (x0: number, x1: number, z0: number, z1: number, y: number, hex: string, mat: 'pasto' | 'asfalto' | 'concreto' | 'liso'): void => { f.cuad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], hex, mat); };
  piso(-R, R, PRINCIPAL.z0 - 2, PRINCIPAL.z1 + 2, Y_CALLE, ASFALTO, 'asfalto'); piso(-R, R, ATRAS.z0 - 2, ATRAS.z1 + 2, Y_CALLE, ASFALTO, 'asfalto');
  for (const c of [CRUCE, LADO]) for (const [a, b] of [[-R, ATRAS.z0 - 2], [ATRAS.z1 + 2, PRINCIPAL.z0 - 2], [PRINCIPAL.z1 + 2, R]]) piso(c.x0 - 2, c.x1 + 2, a, b, Y_CALLE, ASFALTO, 'asfalto');

  const r = 2, n = 6, abierta = (x0: number, x1: number, z0: number, z1: number): Rect[] => [...CEBRAS, ...COCHERAS].filter((g) => g.x0 < x1 && g.x1 > x0 && g.z0 < z1 && g.z1 > z0);
  for (const q of MANZANAS) {
    const b = q.banquetas, esquinas: { x: number; z: number; a: number; redonda: boolean }[] = [
      { x: q.x1, z: q.z1, a: 0, redonda: b.s > 0 && b.e > 0 }, { x: q.x1, z: q.z0, a: 1, redonda: b.n > 0 && b.e > 0 },
      { x: q.x0, z: q.z0, a: 2, redonda: b.n > 0 && b.o > 0 }, { x: q.x0, z: q.z1, a: 3, redonda: b.s > 0 && b.o > 0 },
    ];
    // Contorno con esquinas redondas, en contra del reloj visto desde arriba.
    const borde: P2[] = [];
    for (const e of esquinas) {
      if (!e.redonda) { borde.push({ x: e.x, z: e.z }); continue; }
      const cx = e.x + (e.a < 2 ? -r : r), cz = e.z + (e.a === 0 || e.a === 3 ? -r : r);
      const arco: P2[] = []; for (let i = 0; i <= n; i++) { const a = (e.a + i / n) * (Math.PI / 2); arco.push({ x: cx + Math.sin(a) * r, z: cz + Math.cos(a) * r }); }
      borde.push(...arco);
      for (let i = 0; i < n; i++) {
        const [p, s] = [arco[i], arco[i + 1]], h = (v: P2, k: number, y: number): V3 => [cx + (v.x - cx) * k, y, cz + (v.z - cz) * k];
        f.cuad(h(p, 1, Y_CALLE), h(s, 1, Y_CALLE), h(s, 1, 0.055), h(p, 1, 0.055), GUARNICION, 'concreto').cuad(h(p, 1, 0.055), h(s, 1, 0.055), h(s, 0.91, 0.055), h(p, 0.91, 0.055), GUARNICION, 'concreto').cuad(h(s, 0.91, Y_BANQUETA), h(p, 0.91, Y_BANQUETA), h(p, 0.91, 0.055), h(s, 0.91, 0.055), GUARNICION, 'concreto');
      }
    }
    const c: V3 = [(q.x0 + q.x1) / 2, Y_BANQUETA, (q.z0 + q.z1) / 2];
    borde.forEach((p, i) => { const s = borde[(i + 1) % borde.length]; f.tri(c, [p.x, Y_BANQUETA, p.z], [s.x, Y_BANQUETA, s.z], CEMENTO, 'concreto'); });
    piso(q.x0 + b.o, q.x1 - b.e, q.z0 + b.n, q.z1 - b.s, 0, PASTO, 'pasto');
    // Guarnición derecha, cortada en rampas y pasos de cebra; y juntas de la banqueta.
    const tramo = (enX: boolean, fijo: number, lado: number, a: number, z: number): void => {
      const cortes = (enX ? abierta(a, z, fijo - 0.3, fijo + 0.3) : abierta(fijo - 0.3, fijo + 0.3, a, z)).map((g) => (enX ? [g.x0, g.x1] : [g.z0, g.z1])).sort((u, v) => u[0] - v[0]);
      let desde = a;
      const pon = (u: number, v: number): void => { if (v - u < 0.05) return; if (enX) f.caja((u + v) / 2, Y_CALLE, fijo + lado * 0.09, v - u, 0.075, 0.18, GUARNICION, 'concreto'); else f.caja(fijo + lado * 0.09, Y_CALLE, (u + v) / 2, 0.18, 0.075, v - u, GUARNICION, 'concreto'); };
      for (const [u, v] of cortes) { pon(desde, u); desde = Math.max(desde, v); }
      pon(desde, z);
    };
    const xa = q.x0 + (b.o > 0 ? r : 0), xb = q.x1 - (b.e > 0 ? r : 0), za = q.z0 + (b.n > 0 ? r : 0), zb = q.z1 - (b.s > 0 ? r : 0);
    if (b.s) tramo(true, q.z1, -1, xa, xb); if (b.n) tramo(true, q.z0, 1, xa, xb); if (b.e) tramo(false, q.x1, -1, za, zb); if (b.o) tramo(false, q.x0, 1, za, zb);
    const J = '#8f897e', y = -0.003, g = 0.018, cerca0 = (v: number): boolean => Math.abs(v) < 62;
    for (let x = Math.ceil(xa / 2.2) * 2.2; x < xb; x += 2.2) if (cerca0(x)) { if (b.s) piso(x - g, x + g, q.z1 - b.s, q.z1 - 0.18, y, J, 'liso'); if (b.n) piso(x - g, x + g, q.z0 + 0.18, q.z0 + b.n, y, J, 'liso'); }
    for (let z = Math.ceil(za / 2.2) * 2.2; z < zb; z += 2.2) if (cerca0(z)) { if (b.e) piso(q.x1 - b.e, q.x1 - 0.18, z - g, z + g, y, J, 'liso'); if (b.o) piso(q.x0 + 0.18, q.x0 + b.o, z - g, z + g, y, J, 'liso'); }
  }

  // Rayas: cebras, línea amarilla al centro, altos y cajones para estacionarse.
  for (const c of CEBRAS) {
    if (c.rayas === 'x') for (let z = c.z0 + 0.35; z < c.z1 - 0.3; z += 0.9) piso(c.x0, c.x1, z, z + 0.48, Y_LINEA, LINEA, 'concreto');
    else for (let x = c.x0 + 0.3; x < c.x1 - 0.3; x += 0.9) piso(x, x + 0.48, c.z0, c.z1, Y_LINEA, LINEA, 'concreto');
  }
  const libreX = (x: number): boolean => ![CRUCE, LADO].some((c) => x > c.x0 - 4.6 && x < c.x1 + 4.8) && !(x > 10.6 && x < 15.4), libreZ = (z: number): boolean => ![PRINCIPAL, ATRAS].some((c) => z > c.z0 - 5.2 && z < c.z1 + 5.2);
  for (let x = -90; x < 90; x += 2.4) { if (!libreX(x) || !libreX(x + 1.4)) continue; piso(x, x + 1.4, PRINCIPAL.centro - 0.07, PRINCIPAL.centro + 0.07, Y_LINEA, AMARILLO, 'concreto'); piso(x, x + 1.4, ATRAS.centro - 0.06, ATRAS.centro + 0.06, Y_LINEA, AMARILLO, 'concreto'); }
  for (const c of [CRUCE, LADO]) for (let z = -90; z < 90; z += 2.4) if (libreZ(z) && libreZ(z + 1.4)) piso(c.centro - 0.06, c.centro + 0.06, z, z + 1.4, Y_LINEA, AMARILLO, 'concreto');
  for (let x = -57; x < 45; x += 6) if (libreX(x)) { piso(x - 0.05, x + 0.05, PRINCIPAL.z0 + 0.1, PRINCIPAL.z0 + 2.15, Y_LINEA, LINEA, 'concreto'); piso(x - 0.05, x + 0.05, PRINCIPAL.z1 - 2.15, PRINCIPAL.z1 - 0.1, Y_LINEA, LINEA, 'concreto'); piso(x - 0.05, x + 0.05, ATRAS.z0 + 0.1, ATRAS.z0 + 2.15, Y_LINEA, LINEA, 'concreto'); }
  for (const c of [CRUCE, LADO]) {
    piso(c.x1 + 4.4, c.x1 + 4.7, PRINCIPAL.oeste - 1.4, PRINCIPAL.centro - 0.1, Y_LINEA, LINEA, 'concreto'); piso(c.x0 - 4.6, c.x0 - 4.3, PRINCIPAL.centro + 0.1, PRINCIPAL.este + 1.4, Y_LINEA, LINEA, 'concreto');
    piso(c.centro + 0.1, c.x1 - 0.1, 18, 18.3, Y_LINEA, LINEA, 'concreto'); piso(c.x0 + 0.1, c.centro - 0.1, -2.2, -1.9, Y_LINEA, LINEA, 'concreto');
  }
  // Parches y tapas de registro, para que el asfalto no se vea nuevo.
  for (let i = 0; i < 26; i++) { const x = -56 + o.rng() * 112, z = o.rng() < 0.6 ? 4 + o.rng() * 8 : -25 + o.rng() * 6; piso(x, x + 0.8 + o.rng() * 1.8, z, z + 0.5 + o.rng() * 0.8, -0.0165, o.rng() < 0.5 ? '#505357' : '#63666a', 'asfalto'); }
  for (const [x, z] of [[-30, 7.2], [22, 9.1], [-6.3, 9.8], [-5.4, -10], [12, -21.9], [-28, -20.4]]) f.tubo(x, Y_CALLE, z, 0.36, 0.36, 0.01, 12, '#43464a').tubo(x, Y_CALLE, z, 0.28, 0.28, 0.014, 12, '#55585c');
  // Matas de pasto sueltas.
  const matas: number[] = [];
  for (let i = 0; i < 1500; i++) {
    const x = -48 + o.rng() * 96, z = -34 + o.rng() * 70, m = MANZANAS.find((q) => dentro(q, x, z));
    if (!m || x < m.x0 + m.banquetas.o + 0.2 || x > m.x1 - m.banquetas.e - 0.2 || z < m.z0 + m.banquetas.n + 0.2 || z > m.z1 - m.banquetas.s - 0.2 || o.senderos.some((s) => dentro(s, x, z, 0.12)) || Math.hypot(x - 13, z - 25) < 5.6 || Math.hypot(x - 3.2, z - 20.2) < 2.9) continue;
    if (o.obstaculos.some((k) => k.tipo === 'caja' && Math.abs(k.x - x) < k.mx + 0.05 && Math.abs(k.z - z) < k.mz + 0.05)) continue;
    // Hojitas acostadas, con la normal al cielo, para que reciban la misma luz que el pasto.
    const a = o.rng() * 3, tono = 0.95 + o.rng() * 0.4;
    for (let k = 0; k < 4; k++) { const b = a + k * 1.57, h = 0.06 + o.rng() * 0.07, l = h + 0.05, s = Math.sin(b), t = Math.cos(b), g = 0.032; for (const v of [[x - t * g, 0.004, z + s * g], [x + s * l, h, z + t * l], [x + t * g, 0.004, z - s * g]]) matas.push(v[0], v[1], v[2], 0, 1, 0, 0.29 * tono, 0.47 * tono, 0.19 * tono, MATERIAL.pasto); }
  }
  f.agregar({ datos: new Float32Array(matas), vertices: matas.length / 10 });
}

/* ---------- casas de relleno ---------- */
function vecindario(o: Obra): void {
  const f = o.fijo, S = Math.PI;
  // Calle de atrás, viendo al sur.
  casa(o, { x: -38, z: -33.2, ancho: 9, fondo: 7.4, pared: '#d9c3a0', techo: 'x', teja: '#6a4a40', puerta: '#2f5f7d', puertaX: 1.2, ventanas: [-2.4, 3.2], hojas: '#2f5f7d', porche: true, chimenea: true });
  casa(o, { x: -26.6, z: -33, ancho: 8.6, fondo: 7, pared: '#d8715b', techo: 'plano', puerta: '#f0e6cf', puertaX: -1.7, ventanas: [1.6], anchoVentana: 2.2, reja: true, tinaco: true, tendedero: true });
  casa(o, { x: -16.4, z: -33.2, ancho: 7.4, fondo: 7, pared: '#e7dfca', mat: 'madera', techo: 'z', teja: '#4d525c', puerta: '#8a3a4a', puertaX: 1.5, ventanas: [-1.6], anchoVentana: 1.5, hojas: '#5d7b62', jardinera: '#e8743b' });
  casa(o, { x: 29.2, z: -33.2, ancho: 7.6, fondo: 7, pared: '#8fb39a', mat: 'madera', techo: 'x', teja: '#4a4d56', puerta: '#d98a2e', puertaX: -1.2, ventanas: [-2.7, 1.7], porche: true, cochera: 1 });
  casa(o, { x: 42.2, z: -33, ancho: 6.6, fondo: 7, pared: '#5d8fb5', techo: 'plano', puerta: '#f1ede3', puertaX: 1.3, ventanas: [-1.3], anchoVentana: 1.8, reja: true, tinaco: true, antena: true });
  // Lado sur de la calle principal: bajas y metidas en su lote, para no tapar la calle.
  casa(o, { x: -38.4, z: 21.6, giro: S, ancho: 8.4, fondo: 7, pared: '#e3cfa6', techo: 'x', altoTecho: 1.6, teja: '#6a4a40', puerta: '#2f6b52', puertaX: 1.6, ventanas: [-1.8], anchoVentana: 1.6, hojas: '#2f6b52', cochera: -1 });
  casa(o, { x: -26.4, z: 21.4, giro: S, ancho: 8, fondo: 7, alto: 2.7, pared: '#b97fa4', techo: 'plano', puerta: '#f0e6cf', puertaX: -1.6, ventanas: [1.6], anchoVentana: 1.8, reja: true, tinaco: true, tendedero: true });
  casa(o, { x: -16.4, z: 21.6, giro: S, ancho: 7, fondo: 7, pared: '#dfe3d6', mat: 'madera', techo: 'x', altoTecho: 1.6, teja: '#4d525c', puerta: '#b5473a', puertaX: 0.4, ventanas: [-2, 2.4], anchoVentana: 1.1, chimenea: true });
  casa(o, { x: 38.6, z: 25.4, giro: S, ancho: 8.6, fondo: 6.6, pared: '#d99a4a', techo: 'plano', puerta: '#2f6b52', puertaX: 1.8, ventanas: [-1.6], anchoVentana: 2, reja: true, tinaco: true });

  // Lotes: caminos, bardas y cercas.
  const camino = (x: number, z0: number, z1: number, w = 1.4): void => o.sendero(x - w / 2, x + w / 2, z0, z1, '#bdb6a8');
  camino(-36.8, -33.2, -28.58); camino(-28.3, -33, -28.58); camino(-14.9, -33.2, -28.58); camino(28, -33.2, -28.58); camino(43.5, -33, -28.58);
  o.sendero(33.1, 36.7, -33.8, -28.58, '#b0aba0');
  camino(-40, 15.38, 21.6); camino(-24.8, 15.38, 21.4); camino(-16.8, 15.38, 21.6); o.sendero(-34.9, -31.5, 15.38, 22.2, '#b0aba0'); camino(36.8, 22.6, 25.4);
  const frente = (x0: number, x1: number, z: number, estilo: 'picos' | 'barda' | 'reja', alto: number, hex: string): void => cerca(o, { x: x0, z }, { x: x1, z }, estilo, alto, hex);
  frente(-43.8, -37.6, -28.9, 'picos', 0.8, '#efe9dc'); frente(-36, -32, -28.9, 'picos', 0.8, '#efe9dc'); frente(-31.6, -29.1, -28.9, 'barda', 0.7, '#e9e0cc'); frente(-27.5, -21.4, -28.9, 'barda', 0.7, '#e9e0cc'); frente(-21, -15.7, -28.9, 'reja', 0.9, '#2f3a3c'); frente(-14.1, -12.3, -28.9, 'reja', 0.9, '#2f3a3c');
  frente(21.4, 27.2, -28.9, 'picos', 0.8, '#efe9dc'); frente(28.8, 33, -28.9, 'picos', 0.8, '#efe9dc'); frente(37.2, 42.7, -28.9, 'reja', 0.9, '#2f3a3c'); frente(44.3, 45.6, -28.9, 'reja', 0.9, '#2f3a3c');
  for (const x of [-31.8, -21.2, 21.2, 37]) cerca(o, { x, z: -28.9 }, { x, z: -42 }, 'tablas', 1.6, '#9a7350');
  frente(-44.6, -40.8, 15.75, 'reja', 0.9, '#2f3a3c'); frente(-39.2, -35, 15.75, 'reja', 0.9, '#2f3a3c'); frente(-31.2, -25.6, 15.75, 'barda', 0.7, '#e9dcc6'); frente(-24, -21.2, 15.75, 'barda', 0.7, '#e9dcc6'); frente(-20.8, -17.6, 15.75, 'picos', 0.8, '#efe9dc'); frente(-16, -12.2, 15.75, 'picos', 0.8, '#efe9dc');
  for (const x of [-31.1, -21]) cerca(o, { x, z: 16.5 }, { x, z: 34 }, 'tablas', 1.5, '#9a7350');
  bugambilia(f, o.rng, -29.6, 0.75, 15.9, 2.2, 0.7, 0.5); bugambilia(f, o.rng, -23.2, 0.75, -28.95, 2.4, 0.8, 0.5, '#d9622b');
  for (const [x, z, c] of [[-34.6, -28.1, '#2f5f7d'], [-26.9, -28.1, '#d8715b'], [27.0, -28.1, '#8fb39a'], [-41.2, 14.9, '#2f6b52'], [-15.7, 14.9, '#b5473a']] as const) buzon(o, x, z, c);
  for (const [x, z, c] of [[-32.6, -29.7, '#3e6b4c'], [38, -29.6, '#5c6468'], [-31.8, 17.0, '#3a6f94'], [-20.3, 16.8, '#3e6b4c']] as const) bote(o, x, z, c);
  macizo(o, -41.6, -38.9, -32.9, -32.3, ['#f2c14e', '#e25c7f']); macizo(o, 30.0, 32.6, -32.8, -32.2, ['#e8743b', '#f4efe6']); macizo(o, -19.6, -17, -32.9, -32.3, ['#b06fc4', '#f4efe6']);
}

/** Puesto de tacos con su lona, foquitos, mesas y bancos. */
function tacos(o: Obra): void {
  const f = o.fijo, t = new Forma(), x = 37.4, z = 18.8, rojo = '#c8382f', acero = '#c6ccce', m = marco({ x, z }, Math.PI);
  o.sendero(31.6, 45.8, 15.38, 22.6, '#a89f90');
  f.caja(0, 0.36, 0, 2.7, 0.62, 1.05, '#e9e2d0', 'liso', m).caja(0, 0.98, 0, 2.85, 0.06, 1.2, acero, 'liso', m).caja(0, 0.98, 0.62, 2.85, 0.05, 0.3, acero, 'liso', m).caja(0, 0.42, 0.53, 2.72, 0.16, 0.02, rojo, 'liso', m).caja(0, 0.42, -0.53, 2.72, 0.16, 0.02, rojo, 'liso', m);
  letrero(f, 'TACOS', 0, 0.63, 0.525, 0.26, rojo, 'liso', m, 0.02); letrero(f, 'TACOS', 0, 0.63, 0.525, 0.26, rojo, 'liso', cadena(m, girarY(Math.PI)), 0.02);
  for (const s of [1, -1]) f.tubo(0, -0.05, 0, 0.3, 0.3, 0.1, 12, '#24262a', 'liso', cadena(m, trasladar(s * 0.85, 0.3, 0.5), girarX(Math.PI / 2))).tubo(0, -0.05, 0, 0.3, 0.3, 0.1, 12, '#24262a', 'liso', cadena(m, trasladar(s * 0.85, 0.3, -0.5), girarX(Math.PI / 2)));
  // Trompo de pastor, ollas y salsas.
  f.tubo(-0.95, 1.04, -0.1, 0.03, 0.03, 0.75, 5, '#6c7376', 'liso', m).tubo(-0.95, 1.12, -0.1, 0.1, 0.2, 0.42, 9, '#b5492a', 'liso', m).bola(-0.95, 1.6, -0.1, 0.1, 0.09, 0.1, '#f0c33a', 'liso', { gajos: 7, aros: 4, m });
  f.tubo(-0.2, 1.04, -0.12, 0.2, 0.2, 0.22, 9, '#8f979a', 'liso', m).tubo(0.35, 1.04, -0.12, 0.2, 0.2, 0.18, 9, '#a5acae', 'liso', m); [['#c5303a', 0.75], ['#5c9a42', 0.93], ['#f1ede3', 1.11]].forEach(([c, q]) => f.tubo(Number(q), 1.04, 0.25, 0.07, 0.08, 0.1, 7, String(c), 'liso', m));
  for (const a of [1.6, -1.6]) for (const b of [0.95, -0.75]) { f.caja(a, 0, b, 0.06, 2.3, 0.06, '#8f979c', 'liso', m); }
  const n = 8; for (let i = 0; i < n; i++) { const a = -1.75 + (i * 3.5) / n, b = a + 3.5 / n, c = i % 2 ? '#f3ecdc' : rojo; t.cuad([a, 2.28, 1.15], [b, 2.28, 1.15], [b, 2.72, 0.1], [a, 2.72, 0.1], c, 'liso', m).cuad([b, 2.28, -0.95], [a, 2.28, -0.95], [a, 2.72, 0.1], [b, 2.72, 0.1], c, 'liso', m).cuad([a, 2.08, 1.15], [b, 2.08, 1.15], [b, 2.28, 1.15], [a, 2.28, 1.15], c, 'liso', m).cuad([b, 2.08, -0.95], [a, 2.08, -0.95], [a, 2.28, -0.95], [b, 2.28, -0.95], c, 'liso', m); }
  o.tapa(t, 0.75); o.muroDe(m, -1.45, 1.45, -0.62, 0.8, false); for (const a of [1.6, -1.6]) for (const b of [0.95, -0.75]) o.bola(x - a, z - b, 0.07);
  // Mesas de lámina con bancos.
  for (const [a, b, c] of [[33.6, 17.8, '#c8382f'], [33.4, 20.8, '#2d6da3'], [41.6, 18.2, '#f0b63c']] as const) { f.tubo(a, 0, b, 0.05, 0.05, 0.72, 6, '#8f979c').caja(a, 0.7, b, 0.95, 0.05, 0.95, c).tubo(a + 0.2, 0.75, b, 0.05, 0.05, 0.14, 6, '#c5303a').tubo(a - 0.1, 0.75, b + 0.1, 0.14, 0.16, 0.03, 8, '#f1ede3'); o.muro(a - 0.48, a + 0.48, b - 0.48, b + 0.48, false); for (const [p, q] of [[0.85, 0], [-0.85, 0]]) { f.tubo(a + p, 0, b + q, 0.17, 0.14, 0.42, 8, '#e8e8e4').tubo(a + p, 0.42, b + q, 0.19, 0.19, 0.04, 8, '#e8e8e4'); o.bola(a + p, b + q, 0.2); } }
  // Foquitos colgados entre postes.
  const postes: P2[] = [{ x: 32.1, z: 16.1 }, { x: 43.4, z: 16.1 }, { x: 43.4, z: 22.2 }, { x: 32.1, z: 22.2 }];
  postes.forEach((p, i) => { f.tubo(p.x, 0, p.z, 0.05, 0.05, 3.1, 6, '#6f5238', 'madera'); o.bola(p.x, p.z, 0.1); const q = postes[(i + 1) % 4]; colgar(f, [p.x, 3.05, p.z], [q.x, 3.05, q.z], 0.45, 'focos'); });
  maceta(o, 40.4, 20.9, 0.24, '#e25c7f'); arbol(o, { x: 33, z: 25, r: 1.4, alto: 1.8 }); arbol(o, { x: 44.4, z: 29.6, r: 1.3, alto: 1.7 }); cerca(o, { x: 31.3, z: 22.7 }, { x: 31.3, z: 34 }, 'malla', 1.3, '#8f979c'); cerca(o, { x: 31.3, z: 22.7 }, { x: 36, z: 22.7 }, 'malla', 1.3, '#8f979c');
}

/** Cable con su panza, y de él cuelgan foquitos o papel picado. */
function colgar(f: Forma, a: V3, b: V3, panza: number, que: 'cable' | 'focos' | 'picado', grueso = 0.018): void {
  const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = que === 'cable' ? 8 : Math.max(5, Math.round(L / 0.85)), P = (i: number): V3 => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - panza * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; };
  const ux = (b[0] - a[0]) / L, uz = (b[2] - a[2]) / L, papel = ['#d94c97', '#f0b63c', '#3fa59b', '#c8382f', '#6a55a8'];
  for (let i = 0; i < n; i++) {
    const p = P(i), q = P(i + 1), g = grueso;
    f.cuad([p[0], p[1] - g, p[2]], [q[0], q[1] - g, q[2]], [q[0], q[1] + g, q[2]], [p[0], p[1] + g, p[2]], '#2a2d2f').cuad([p[0] - uz * g, p[1], p[2] + ux * g], [q[0] - uz * g, q[1], q[2] + ux * g], [q[0] + uz * g, q[1], q[2] - ux * g], [p[0] + uz * g, p[1], p[2] - ux * g], '#2a2d2f');
    if (que === 'focos' && i) f.bola(p[0], p[1] - 0.09, p[2], 0.065, 0.085, 0.065, '#ffe9a8', 'luz', { gajos: 5, aros: 4 });
    if (que === 'picado') { const k = 0.06, w: V3 = [p[0] + (q[0] - p[0]) * k, p[1], p[2] + (q[2] - p[2]) * k], v: V3 = [p[0] + (q[0] - p[0]) * (1 - k), q[1], p[2] + (q[2] - p[2]) * (1 - k)], c = papel[i % 5], h = 0.34; f.cuad([w[0], w[1] - h, w[2]], [v[0], v[1] - h, v[2]], v, w, c).tri([(w[0] + v[0]) / 2, w[1] - h - 0.12, (w[2] + v[2]) / 2], [v[0], v[1] - h, v[2]], [w[0], w[1] - h, w[2]], c); }
  }
}

/** Faroles, señales, postes de luz con cables, árboles de la banqueta y demás. */
function calle(o: Obra): void {
  const f = o.fijo;
  for (const x of [-37.4, -22.8, 1.9, 10.9, 22.4, 42.4]) farola(o, x, 2.35);
  for (const x of [-33, -17.6, 9, 20, 30.6]) farola(o, x, 13.65);
  for (const x of [-34, -22, 3.4, 20.2, 35]) farola(o, x, -26.85);
  for (const [x, z] of [[-50, 2.35], [-60, 13.65], [60, 2.35], [68, 13.65], [-48, -26.85], [62, -26.85]]) farola(o, x, z, false);
  farola(o, 17.6, 21.6); farola(o, 8.4, 28.4); farola(o, -0.2, 23.6);
  senal(o, -2.9, 14.0, 'alto', Math.PI / 5); senal(o, -10.1, 1.9, 'alto', Math.PI); senal(o, 15.0, 2.3, 'peatones', 0.4); senal(o, 11.1, 13.7, 'peatones', 0.3);
  hidrante(o, -24.6, 2.2); hidrante(o, 26.0, -26.9); hidrante(o, 31.3, 13.8);
  for (const [x, z] of [[10.9, 0.9], [-9.9 - 1.6, 14.9], [-2.6, -17], [30.9, 14.9]]) bote(o, x, z, '#4a5a60');
  // Postes de madera con cables, por la orilla de la calle de atrás.
  const xs = [-56, -34.6, -13.2, 0.9, 22.3, 45.2, 57];
  xs.forEach((x, i) => {
    const z = -16.75; f.tubo(x, -0.05, z, 0.14, 0.1, 6.9, 7, '#6a4f38', 'madera').caja(x, 6.2, z, 0.1, 0.12, 1.7, '#5c4431', 'madera').caja(x, 5.6, z, 0.08, 0.1, 1.1, '#5c4431', 'madera');
    for (const d of [-0.75, 0, 0.75]) f.tubo(x, 6.32, z + d, 0.04, 0.04, 0.12, 5, '#d8d4c8');
    if (i % 2) f.tubo(x + 0.3, 4.7, z, 0.23, 0.23, 0.8, 9, '#8d9598').tubo(x + 0.3, 5.5, z, 0.1, 0.06, 0.1, 6, '#5c6366');
    if (Math.abs(x) < 46) o.bola(x, z, 0.16);
    if (i) for (const d of [-0.75, 0, 0.75]) colgar(f, [xs[i - 1], 6.42, z + d], [x, 6.42, z + d], 0.55, 'cable', 0.014);
  });
  // Papel picado del kiosco a los faroles.
  colgar(f, [17.6, 3.2, 21.6], [13.9, 3.0, 22.7], 0.25, 'picado'); colgar(f, [8.4, 3.2, 28.4], [11.2, 3.0, 26.9], 0.2, 'picado'); colgar(f, [17.6, 3.2, 21.6], [16, 3.0, 25.6], 0.25, 'picado');
}

function plantas(o: Obra): void {
  const rng = o.rng;
  const v: [number, number, number, ('redondo' | 'palma' | 'cipres')?, (readonly string[])?][] = [
    // atrás de las casas del norte y sus jardines
    [-42.3, -30.6, 1.3], [-33.4, -31, 1.15, 'cipres'], [-30.2, -30.6, 1.1], [-20, -30.4, 1.25, 'redondo', JACARANDA], [-12.9, -30.7, 1.0, 'cipres'],
    [0.6, -30.5, 1.5], [3.4, -31.2, 1.7, 'palma'], [22.8, -31, 1.4], [38.6, -30.8, 1.2, 'redondo', JACARANDA],
    // patios del lado sur
    [-43, 18.6, 1.3], [-29.4, 18.2, 1.15, 'redondo', JACARANDA], [-22.4, 18.7, 1.0], [-13.4, 18.4, 1.3], [-37, 31, 1.5], [-25, 31, 1.4], [-15, 31.2, 1.5], [41, 33.4, 1.3],
  ];
  for (const [x, z, r, tipo, tonos] of v) arbol(o, { x, z, r, tipo, tonos, alto: 1.5 + r * 0.25 });
  for (const [x, z, c] of [[-40.4, -30.4, '#e25c7f'], [-24.6, -30.6, '#f2c14e'], [24.8, -30, '#f4efe6'], [31.4, -30.3, undefined], [40.2, -29.9, '#d8486f'], [-42, 20.8, '#f2c14e'], [-37, 17.4, undefined], [-27.4, 17, '#e25c7f'], [-19.4, 20.4, '#f4efe6'], [-14.2, 16.9, undefined], [-10.4 - 1.9, 24, undefined], [-13, 27, '#d8486f'], [1.8, -28.95, undefined]] as const) arbusto(o, x, z, 0.42 + rng() * 0.14, c);

  // Fuera del barrio: casas sencillas y arboledas hasta donde alcanza la vista.
  const P = ['#d9c3a0', '#c98770', '#8fb39a', '#dcd6c6', '#7fa3b8', '#d9a85a', '#b98aa6'], T = ['#4a4d56', '#6a4a40', '#565a52'];
  let k = 0;
  const lejos = (x: number, z: number, giro: number): void => { k++; const op: OpCasa = { x, z, giro, ancho: 8 + (k % 3), fondo: 7, pared: P[k % 7], techo: k % 4 === 0 ? 'plano' : k % 5 === 0 ? 'z' : 'x', teja: T[k % 3], puerta: P[(k + 3) % 7], puertaX: 1.4, ventanas: [-2.2], anchoVentana: 1.6, tinaco: k % 4 === 0, chimenea: k % 3 === 0, cochera: k % 2 ? 1 : undefined, lejos: true }; casa(o, op); };
  for (const x of [-52, -65, -78, 62, 75, 88]) { lejos(x, -6, 0); lejos(x, -34, 0); lejos(x, 21.6, Math.PI); }
  for (const x of [-60, -45, -31, -18, 6, 20, 34, 64]) lejos(x, -56, 0);
  for (const x of [-46, -32, -18, 6, 20, 34, 64]) lejos(x, 50, Math.PI);
  const cae = (x: number, z: number): boolean => MANZANAS.some((q) => dentro(q, x, z, -3.4)) && !o.obstaculos.some((b) => b.tipo === 'caja' && Math.abs(b.x - x) < b.mx + 2 && Math.abs(b.z - z) < b.mz + 2);
  // Las casas de lejos no tienen choque: se evitan por sus filas.
  const fila = (x: number, z: number): boolean => (Math.abs(x) > 46 && ((z > -15 && z < -3) || (z > -43 && z < -31.5) || (z > 19.5 && z < 31))) || (z > -65 && z < -53) || (z > 48 && z < 60);
  for (let i = 0, puestos = 0; i < 900 && puestos < 150; i++) {
    const x = -96 + rng() * 192, z = -84 + rng() * 162;
    const adentro = x > LIMITES.minX - 0.5 && x < LIMITES.maxX + 0.5 && z > -43.5 && z < LIMITES.maxZ + 1.5;
    if (adentro || !cae(x, z) || fila(x, z)) continue;
    puestos++; const r = 1.3 + rng() * 0.9;
    arbol(o, { x, z, r, alto: 1.7 + rng() * 0.8, lejos: true, tonos: rng() < 0.12 ? JACARANDA : VERDES, tipo: rng() < 0.1 ? 'cipres' : 'redondo' });
  }
  for (const x of [-20, -13, 6, 20, 27, 40]) seto(o, x - 3, x + 3, 36, 36.6, 0.9, '#3f7436', false);
}

/* ---------- coches parados ---------- */
/** Autos que siempre están ahí. Lejos de los lugares donde se estacionan los personajes. */
const PARADOS: readonly { x: number; z: number; rumbo: number; color: number; camioneta?: boolean }[] = [
  { x: -20.6, z: PRINCIPAL.orillaNorte, rumbo: -Math.PI / 2, color: 2 }, { x: -18.6, z: PRINCIPAL.orillaSur, rumbo: Math.PI / 2, color: 1 },
  { x: -39.5, z: PRINCIPAL.orillaSur, rumbo: Math.PI / 2, color: 6, camioneta: true }, { x: 21.4, z: PRINCIPAL.orillaSur, rumbo: Math.PI / 2, color: 5 },
  { x: 33.8, z: PRINCIPAL.orillaSur, rumbo: Math.PI / 2, color: 3, camioneta: true }, { x: -25, z: ATRAS.orillaNorte, rumbo: -Math.PI / 2, color: 7 },
  { x: 34.9, z: -31, rumbo: 0, color: 1 },
];
function cochesParados(o: Obra): void {
  for (const c of PARADOS) {
    const d = c.camioneta ? MEDIDA_CAMIONETA : MEDIDA_COCHE, m = cadena(trasladar(c.x, Y_CALLE * (c.rumbo === 0 ? 0 : 1), c.z), girarY(c.rumbo));
    o.fijo.agregar((c.camioneta ? crearCamioneta : crearCoche)(COLORES_COCHE[c.color]), m);
    o.muroDe(m, -d.ancho / 2 - 0.04, d.ancho / 2 + 0.04, -d.largo / 2 - 0.04, d.largo / 2 + 0.04, false);
  }
}

/** Todo lo del barrio, con lo que usan las pruebas además del contrato. */
export interface MundoCompleto extends Mundo { suelo: Suelo; senderos: readonly Rect[]; /** focos de los faroles */ faroles: readonly V3[]; cajones: readonly Cajon[] }

export function crearMundo(): MundoCompleto {
  const o = new Obra(azarFijo(20417));
  const lugares = hacerLugares(o);
  vecindario(o); tacos(o); calle(o); plantas(o); cochesParados(o); terreno(o);
  const suelo = crearSuelo(o.obstaculos, o.senderos, o.asientos);
  const cajones: Cajon[] = Object.values(lugares).flatMap((l) => (l.sitios.coche ? [{ ...l.sitios.coche, tipo: l.id === 'casa' ? 'cochera' as const : 'cordon' as const }] : []));
  return {
    fijo: o.fijo.hacer(), tapan: o.tapan, lugares, limites: { ...LIMITES },
    chocar: suelo.chocar, seVen: suelo.seVen, rutaPie: suelo.rutaPie, rutaCoche: crearRutaCoche(cajones),
    entradasCoche: ENTRADAS_COCHE.map((e) => ({ ...e })), suelo, senderos: o.senderos, faroles: o.faroles, cajones,
  };
}
