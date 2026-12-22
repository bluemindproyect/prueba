import type { LugarFuera, LugarFueraId, M4, SitioResuelto, V3 } from './contrato';
import { Forma } from './malla';
import { cadena, girarX, girarY, girarZ, trasladar } from './matematicas';
import { BLANCO, antena, casa, chimenea, clima, deLado, dosAguas, esquineros, losa, paredes, portonDe, puerta, tinaco, toldo, ventana } from './mundo-casas';
import { arbol, arbusto, banca, bote, bugambilia, buzon, cerca, letrero, macizo, maceta, marco, pegado, senal, seto, tabla } from './mundo-obra';
import type { Obra } from './mundo-obra';
import { ATRAS, PRINCIPAL } from './mundo-plano';

/** Los nueve lugares del barrio. Se dibujan con las medidas del mundo: x al este, z al sur. */

export const JACARANDA: readonly string[] = ['#8f78bd', '#7d68ad', '#a08ac9'];
const NORTE = Math.PI, OESTE = -Math.PI / 2, ESTE = Math.PI / 2;
const M0 = marco({ x: 0, z: 0 });
const sitio = (x: number, z: number, rumbo = 0): SitioResuelto => ({ x, z, rumbo });

/** Techito inclinado del porche. */
function porche(t: Forma, x0: number, x1: number, zAtras: number, zFrente: number, yAtras: number, yFrente: number, teja: string): void {
  const g = 0.1;
  t.cuad([x0, yFrente + g, zFrente], [x1, yFrente + g, zFrente], [x1, yAtras + g, zAtras], [x0, yAtras + g, zAtras], teja, 'teja').cuad([x1, yFrente, zFrente], [x0, yFrente, zFrente], [x0, yAtras, zAtras], [x1, yAtras, zAtras], '#d9d3c6');
  t.caja((x0 + x1) / 2, yFrente - 0.05, zFrente, x1 - x0 + 0.04, 0.17, 0.05, BLANCO);
  for (const [x, s] of [[x1, 1], [x0, -1]]) { const a: V3 = [x + s * 0.01, yFrente - 0.04, zFrente], b: V3 = [x + s * 0.01, yAtras - 0.04, zAtras], c: V3 = [x + s * 0.01, yAtras + g, zAtras], d: V3 = [x + s * 0.01, yFrente + g, zFrente]; if (s > 0) t.cuad(a, b, c, d, BLANCO); else t.cuad(b, a, d, c, BLANCO); }
}

/* ---------- casa: la de ella ---------- */
function hacerCasa(o: Obra): LugarFuera {
  const f = o.fijo, t = new Forma(), pared = '#e8dcc0', teja = '#4a4d56', azul = '#3f5f6e', h = 2.8;
  // Cuerpo principal, ala del frente y cochera.
  paredes(f, -40, -31, -13, -6, 0, h, pared, 'madera', M0); esquineros(f, -40, -31, -13, -6, h, M0);
  paredes(f, -39.6, -35.6, -6.05, -4.2, 0, h, pared, 'madera', M0); esquineros(f, -39.6, -35.6, -4.2, -4.2, h, M0);
  paredes(f, -31, -26.6, -12.4, -6.6, 0, 2.5, pared, 'madera', M0); esquineros(f, -26.6, -26.6, -12.4, -6.6, 2.5, M0);
  dosAguas(t, -40, -31, -13, -6, h, 2.0, { eje: 'x', teja, pared, matPared: 'madera', m: M0, vuelo: 0.45 });
  dosAguas(t, -39.6, -35.6, -9.4, -4.2, h, 1.5, { eje: 'z', teja, pared, matPared: 'madera', m: M0, vuelo: 0.4 });
  dosAguas(t, -31, -26.6, -12.4, -6.6, 2.5, 1.4, { eje: 'x', teja, pared, matPared: 'madera', m: M0, vuelo: 0.35 });
  tabla(t, -37.6, h + 0.5, -4.2, 0.62, 0.5, 0.05, BLANCO); for (let i = 0; i < 4; i++) tabla(t, -37.6, h + 0.56 + i * 0.1, -4.15, 0.5, 0.05, 0.02, '#c9c3b5');
  chimenea(t, -32.6, -10.4, h + 0.9, h + 2.9, M0);
  o.tapa(t, 0.8);
  const p = new Forma(); porche(p, -35.45, -30.95, -5.62, -4.15, 2.6, 2.36, teja); o.tapa(p, 0.7);
  // Porche: piso, postes, barandal y escalón.
  f.caja(-33.3, -0.05, -5.2, 4.5, 0.11, 1.7, '#c2bbad', 'concreto').caja(-33.3, -0.05, -4.2, 1.7, 0.09, 0.36, '#b0a99c', 'concreto');
  for (const x of [-35.3, -34.3, -32.3, -31.1]) f.caja(x, 0, -4.42, 0.13, 2.36, 0.13, BLANCO).caja(x, 0, -4.42, 0.22, 0.2, 0.22, BLANCO);
  for (const [a, b] of [[-35.3, -34.3], [-32.3, -31.1]]) { f.caja((a + b) / 2, 0.72, -4.42, b - a, 0.07, 0.08, BLANCO).caja((a + b) / 2, 0.16, -4.42, b - a, 0.06, 0.06, BLANCO); for (let i = 1; i < 6; i++) f.caja(a + ((b - a) * i) / 6, 0.16, -4.42, 0.045, 0.58, 0.045, BLANCO); o.muro(a, b, -4.5, -4.34, false); }
  puerta(f, -33.3, -6, 1.0, 2.1, '#a8332d', M0, { farol: 0.82 });
  f.caja(-33.3, 0.06, -5.5, 0.9, 0.02, 0.5, '#8a5a3a');
  ventana(f, -34.75, 0.95, -6, 0.8, 1.2, M0); ventana(f, -31.85, 0.95, -6, 0.75, 1.2, M0);
  ventana(f, -37.6, 0.85, -4.2, 1.7, 1.35, M0, { hojas: azul, partes: 3, jardinera: '#d8486f' });
  portonDe(f, -28.8, -6.6, 3.0, 2.15, M0); for (const x of [-30.75, -26.85]) f.caja(x, 1.75, -6.48, 0.12, 0.22, 0.14, '#fff0c4', 'luz').caja(x, 1.97, -6.48, 0.18, 0.05, 0.2, '#2b2f31');
  const este = deLado(M0, -26.6, -9.5, 1), oeste = deLado(M0, -40, -9.5, -1), ala = deLado(M0, -35.6, -5.1, 1), atras = pegado(M0, -35, -13, Math.PI);
  ventana(f, 0, 1.0, 0, 1.0, 0.9, este, { apagada: true }); ventana(f, -1.6, 1.0, 0, 1, 1.1, oeste, { hojas: azul }); ventana(f, 1.9, 1.0, 0, 1, 1.1, oeste, { apagada: true });
  ventana(f, 0, 1.05, 0, 0.7, 1, ala); ventana(f, 1.6, 1, 0, 1.2, 1.1, atras); ventana(f, -2, 1, 0, 1.2, 1.1, atras, { apagada: true });
  o.muro(-40, -31, -13, -6); o.muro(-39.6, -35.6, -6, -4.2); o.muro(-31, -26.6, -12.4, -6.6);
  // Entrada, camino y jardín.
  o.sendero(-34.1, -32.5, -4.4, 0.62, '#c4bdae'); o.sendero(-30.7, -26.9, -6.6, 0.62, '#b3aea2');
  for (let z = -5; z < 0; z += 1.6) f.cuad([-30.7, 0.012, z + 0.03], [-26.9, 0.012, z + 0.03], [-26.9, 0.012, z - 0.03], [-30.7, 0.012, z - 0.03], '#8f8a7f');
  const B = '#f3efe5';
  cerca(o, { x: -43, z: 0.45 }, { x: -34.15, z: 0.45 }, 'picos', 0.85, B); cerca(o, { x: -32.45, z: 0.45 }, { x: -30.8, z: 0.45 }, 'picos', 0.85, B);
  cerca(o, { x: -26.3, z: 0.45 }, { x: -26.3, z: -3.6 }, 'picos', 0.85, B); cerca(o, { x: -26.3, z: -3.6 }, { x: -26.3, z: -16.2 }, 'tablas', 1.75, '#a57c54');
  cerca(o, { x: -43, z: 0.45 }, { x: -43, z: -0.9 }, 'picos', 0.85, B); cerca(o, { x: -43, z: -0.9 }, { x: -43, z: -16.2 }, 'tablas', 1.75, '#a57c54');
  cerca(o, { x: -43, z: -16.2 }, { x: -26.3, z: -16.2 }, 'tablas', 1.75, '#a57c54'); 
  // Dos cercas encontradas: se pasa en zigzag y desde la calle no se ve el costado de la casa.
  cerca(o, { x: -43, z: -5.9 }, { x: -41.3, z: -5.9 }, 'tablas', 1.75, '#a57c54'); cerca(o, { x: -41.3, z: -4.12 }, { x: -39.55, z: -4.12 }, 'tablas', 1.75, '#a57c54');
  macizo(o, -39.5, -35.7, -3.95, -3.35, ['#e25c7f', '#f2c14e', '#f4efe6', '#d8486f']); macizo(o, -32.3, -31.0, -3.9, -3.3, ['#f2c14e', '#e8743b', '#f4efe6']);
  macizo(o, -42.6, -39.2, -0.25, 0.2, ['#b06fc4', '#f4efe6', '#e25c7f']); macizo(o, -37.6, -34.5, -0.25, 0.2, ['#e25c7f', '#f4efe6', '#f2c14e']);
  arbol(o, { x: -40.4, z: -1.5, r: 1.4, alto: 1.9, tonos: JACARANDA }); arbol(o, { x: -37.6, z: -14.7, r: 1.3, alto: 1.8 }); arbol(o, { x: -30, z: -14.4, r: 1.45, alto: 1.7 });
  for (const [x, z, c] of [[-38.6, -2.6, '#f4efe6'], [-31.5, -0.4, '#d8486f'], [-42.4, -10.2, undefined], [-41, -12.4, '#f2c14e'], [-34, -14.6, undefined]] as const) arbusto(o, x, z, 0.45, c);
  maceta(o, -34.0, -5.65, 0.17, '#e25c7f'); maceta(o, -32.55, -5.65, 0.17, '#f2c14e');
  buzon(o, -31.9, 1.0, azul); bote(o, -31.6, -6.1, '#3e6b4c');
  // Manguera enrollada junto a la pared.
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; f.caja(-35.5 + 0.02, 0.62 + Math.sin(a) * 0.2, -4.75 + Math.cos(a) * 0.2, 0.07, 0.07, 0.17, '#3f8a4f'); }
  return { id: 'casa', nombre: 'Tu casa', entraA: 'casa-habitacion', centro: { x: -34, z: -5 }, sitios: { puerta: sitio(-33.3, -4.95), banqueta: sitio(-33.3, 1.7), coche: sitio(-28.8, -2.7, NORTE), escondite: sitio(-42.1, -7.3) } };
}

/* ---------- vecina ---------- */
function hacerVecina(o: Obra): LugarFuera {
  const f = o.fijo;
  const m = casa(o, { x: -21, z: -5, ancho: 7.8, fondo: 7.4, alto: 2.85, pared: '#3fa59b', techo: 'plano', puerta: '#f0b63c', puertaX: 1.6, ventanas: [-1.75], anchoVentana: 1.9, reja: true, tinaco: true, tendedero: true, antena: true });
  // Franja pintada y azulejos junto a la puerta.
  for (const [a, b] of [[-3.9, 0.98], [2.22, 3.9]]) tabla(f, (a + b) / 2, 0.21, 0, b - a, 0.42, 0.03, '#d9573f', 'liso', m);
  o.sendero(-20.2, -18.6, -4.2, 0.62, '#b9775c', 'concreto');
  cerca(o, { x: -26.1, z: 0.45 }, { x: -20.25, z: 0.45 }, 'barda', 0.75, '#e9e0cc'); cerca(o, { x: -18.55, z: 0.45 }, { x: -15.7, z: 0.45 }, 'barda', 0.75, '#e9e0cc');
  cerca(o, { x: -15.7, z: 0.45 }, { x: -15.7, z: -16.2 }, 'barda', 1.75, '#e9e0cc'); cerca(o, { x: -26.3, z: -16.2 }, { x: -15.7, z: -16.2 }, 'barda', 1.75, '#e9e0cc');
  bugambilia(f, o.rng, -24, 0.8, 0.3, 3, 0.85, 0.5); bugambilia(f, o.rng, -15.75, 1.7, -5.2, 0.9, 1.0, 2.6, '#d9622b');
  for (const [x, z, c] of [[-20.7, -3.6, '#e25c7f'], [-18.0, -4.3, '#f2c14e'], [-17.4, -4.2, '#d8486f']] as const) maceta(o, x, z, 0.21, c);
  arbol(o, { x: -23.4, z: -2, r: 1.15, alto: 1.5, tonos: ['#5d9140', '#6ea148'] });
  // Limones en el árbol del patio.
  for (let i = 0; i < 9; i++) { const a = i * 2.4; f.bola(-23.4 + Math.sin(a) * 1.12, 1.9 + (i % 3) * 0.28, -2 + Math.cos(a) * 1.12, 0.075, 0.075, 0.075, '#f1d340', 'liso', { gajos: 5, aros: 4 }); }
  // Silla de plástico para tomar el fresco.
  const s = cadena(trasladar(-17.3, 0, -2.4), girarY(-0.5)); f.caja(0, 0.4, 0, 0.46, 0.05, 0.44, '#e8e8e4', 'liso', s).caja(0, 0.45, -0.2, 0.46, 0.44, 0.05, '#e8e8e4', 'liso', s); for (const a of [-0.19, 0.19]) for (const b of [-0.18, 0.18]) f.caja(a, 0, b, 0.05, 0.4, 0.05, '#e8e8e4', 'liso', s);
  o.bola(-17.3, -2.4, 0.3); buzon(o, -18.1, 1.0, '#d9573f'); arbol(o, { x: -24, z: -14.3, r: 1.3, alto: 1.7 });
  return { id: 'vecina', nombre: 'La casa de la vecina', centro: { x: -20.5, z: -4 }, sitios: { puerta: sitio(-19.4, -3.75), banqueta: sitio(-19.4, 1.7) } };
}

/* ---------- parada del camión ---------- */
function hacerParada(o: Obra): LugarFuera {
  const f = o.fijo, t = new Forma(), g = '#39474c', x0 = -15.2, x1 = -12.4;
  o.sendero(-15.6, -11.9, -2, 0.62, '#c0b9ab');
  for (const x of [x0, x1]) for (const z of [-1.32, 0.12]) f.caja(x, 0, z, 0.08, 2.35, 0.08, g);
  for (const y of [0.25, 1.15, 2.2]) f.caja((x0 + x1) / 2, y, -1.32, x1 - x0, 0.06, 0.05, g);
  f.cuad([x0, 0.3, -1.32], [x1, 0.3, -1.32], [x1, 2.2, -1.32], [x0, 2.2, -1.32], '#9fc0c6', 'liso');
  // Anuncio iluminado al costado y mapa de la ruta.
  f.caja(x0, 0.35, -0.6, 0.12, 1.65, 1.05, g).caja(x0 + 0.065, 0.45, -0.6, 0.02, 1.45, 0.88, '#f3e2b8', 'luz').caja(x0 + 0.08, 0.95, -0.6, 0.02, 0.5, 0.5, '#c2307e').caja(x0 + 0.08, 0.62, -0.6, 0.02, 0.1, 0.6, '#2d6da3');
  tabla(f, -12.95, 1.25, -1.3, 0.55, 0.75, 0.03, '#f4f1e8'); for (let i = 0; i < 3; i++) tabla(f, -12.95, 1.36 + i * 0.2, -1.27, 0.4, 0.05, 0.01, ['#c23b32', '#2d6da3', '#3e8a4f'][i]);
  t.caja((x0 + x1) / 2, 2.35, -0.6, x1 - x0 + 0.5, 0.1, 1.9, '#d9573f').caja((x0 + x1) / 2, 2.45, -0.6, x1 - x0 + 0.3, 0.05, 1.7, '#e8705a').caja((x0 + x1) / 2, 2.3, -0.6, 1.8, 0.05, 0.16, '#fff3cf', 'luz');
  letrero(t, 'PARADA', (x0 + x1) / 2, 2.5, 0.2, 0.3, '#f6f1e4', 'liso', M0, 0.05);
  o.tapa(t, 0.7);
  banca(o, -14.2, -0.85, 0, 1.6); senal(o, -15.35, 1.0, 'parada'); bote(o, -12.2, -1.72, '#5c6468');
  o.muro(x0, x1, -1.38, -1.26, false); o.muro(x0 - 0.06, x0 + 0.06, -1.1, -0.1, false); for (const x of [x0, x1]) o.bola(x, 0.12, 0.06);
  seto(o, -15.5, -12, -2.7, -2.15, 0.85);
  arbol(o, { x: -13.8, z: -5.6, r: 1.5, alto: 1.8 }); arbol(o, { x: -13.7, z: -11.4, r: 1.35, alto: 1.7, tonos: JACARANDA }); arbusto(o, -14.7, -8.4, 0.5, '#f4efe6'); arbusto(o, -12.8, -8.8, 0.42);
  return { id: 'parada', nombre: 'La parada del camión', centro: { x: -13.8, z: 0 }, sitios: { puerta: sitio(-12.95, -0.35), banqueta: sitio(-14.1, 1.7), banca: sitio(-14.2, -0.72) } };
}

/* ---------- tienda ---------- */
function hacerTienda(o: Obra): LugarFuera {
  const f = o.fijo, t = new Forma(), x0 = -0.9, x1 = 9.6, z0 = -10, z1 = -2.2, h = 3.0, crema = '#efe2c2', rojo = '#c8382f';
  o.sendero(-1.1, 11.4, -2.3, 0.62, '#bdb6a8');
  paredes(f, x0, x1, z0, z1, 0, h, '#e7ab3e', 'liso', M0, true, null);
  for (const [a, b] of [[x0, 3.55], [5.25, x1]]) tabla(f, (a + b) / 2, 0, z1, b - a, 0.8, 0.035, rojo);
  const lado = deLado(M0, x1, (z0 + z1) / 2, 1), poniente = deLado(M0, x0, (z0 + z1) / 2, -1), fondo = pegado(M0, (x0 + x1) / 2, z0, Math.PI);
  tabla(f, 0, 0, 0, z1 - z0, 0.8, 0.035, rojo, 'liso', lado); tabla(f, 0, 0, 0, z1 - z0, 0.8, 0.035, rojo, 'liso', poniente); tabla(f, 0, 0, 0, x1 - x0, 0.8, 0.035, rojo, 'liso', fondo);
  // Escaparates con mercancía atrás del vidrio.
  for (const [x, w] of [[1.35, 3.1], [7.35, 3.0]]) {
    ventana(f, x, 0.95, z1, w, 1.25, M0, { partes: 3 });
    for (let i = 0; i < 9; i++) tabla(f, x - w / 2 + 0.2 + (i * (w - 0.35)) / 8, 0.97, z1 + 0.025, 0.17, 0.2 + ((i * 7) % 4) * 0.06, 0.02, ['#c23b32', '#f0b63c', '#3e8a4f', '#2d6da3', '#f1ede3'][i % 5]);
  }
  puerta(f, 4.4, z1, 1.3, 2.15, '#2f6b52', M0, { vidrio: true });
  tabla(f, 4.4, 2.28, z1, 1.2, 0.3, 0.06, '#fff2c8', 'luz');
  ventana(f, 1.8, 1.2, 0, 1.6, 1, poniente, { reja: true }); ventana(f, -1.4, 1.2, 0, 1.2, 1, lado, { reja: true, apagada: true }); puerta(f, 2.6, 0, 0.9, 2.05, '#6d7479', fondo);
  losa(t, x0, x1, z0, z1, h, 0.75, '#e7ab3e', M0);
  // Anuncio pintado sobre el pretil.
  tabla(t, 4.35, h + 0.02, z1 + 0.12, 8.6, 1.14, 0.1, crema); tabla(t, 4.35, h - 0.04, z1 + 0.12, 8.8, 0.09, 0.14, rojo); tabla(t, 4.35, h + 1.14, z1 + 0.12, 8.8, 0.09, 0.14, rojo);
  letrero(t, 'ABARROTES', 4.35, h + 0.42, z1 + 0.2, 0.62, rojo, 'luz'); letrero(t, 'LA ESQUINA', 4.35, h + 0.1, z1 + 0.2, 0.23, '#2f6b52', 'liso');
  tinaco(t, 7.9, -8, h + 0.2, M0); clima(t, 1.4, -7.6, h + 0.2, M0); antena(t, 0.2, -9.2, h + 0.2, M0);
  o.tapa(t, 0.84);
  const l = new Forma(); toldo(l, 4.35, 2.86, z1 + 0.05, 8.4, 1.15, 0.42, rojo, '#f3ecdc', M0); o.tapa(l, 0.6);
  o.muro(x0, x1, z0, z1);
  // Cajas de fruta en gradas, hielera y anaquel de garrafones.
  const frutas = ['#e2572f', '#f0c33a', '#6aa843', '#c5303a'];
  for (let i = 0; i < 4; i++) { const x = 0.0 + i * 0.68, m = cadena(trasladar(x, 0.42, -1.62), girarX(0.32)); f.caja(x, 0, -1.62, 0.6, 0.42, 0.62, '#8a6240', 'madera').caja(0, 0, 0, 0.62, 0.17, 0.62, '#b98a55', 'madera', m); for (let k = 0; k < 9; k++) f.bola(-0.19 + (k % 3) * 0.19, 0.2, -0.19 + Math.floor(k / 3) * 0.19, 0.1, 0.09, 0.1, frutas[i], 'liso', { gajos: 5, aros: 4, m }); }
  o.muro(-0.32, 2.38, -2, -1.28, false);
  f.caja(7.0, 0, -1.72, 1.35, 0.85, 0.72, '#dfe8ea').caja(7.0, 0.85, -1.72, 1.4, 0.06, 0.76, '#3a7fae').caja(7.0, 0.35, -1.35, 1.0, 0.26, 0.02, '#3a7fae'); o.muro(6.3, 7.7, -2.1, -1.34, false);
  for (let i = 0; i < 6; i++) f.tubo(8.35 + (i % 3) * 0.36, i < 3 ? 0 : 0.5, -1.8, 0.16, 0.16, 0.4, 8, '#8cc3dc').tubo(8.35 + (i % 3) * 0.36, i < 3 ? 0.4 : 0.9, -1.8, 0.06, 0.06, 0.07, 6, '#2d6da3'); o.muro(8.15, 9.3, -2, -1.6, false);
  bote(o, 10.4, -1.7, '#3a6f94'); cerca(o, { x: 9.6, z: -2.6 }, { x: 11.4, z: -2.6 }, 'tablas', 1.9, '#8d6a48');
  // Baldío de atrás, con barda baja y huerto de los vecinos.
  cerca(o, { x: 9.8, z: -16.2 }, { x: 11.4, z: -16.2 }, 'tablas', 1.9, '#8d6a48');
  macizo(o, 0.6, 3.4, -12.6, -11.6, ['#c5303a', '#f0c33a', '#6aa843']); macizo(o, 0.6, 3.4, -14.8, -13.8, ['#e2572f', '#6aa843']);
  arbol(o, { x: 7, z: -13.2, r: 1.5, alto: 1.8 }); arbusto(o, 5, -11.4, 0.5); arbusto(o, 9, -11.8, 0.55, '#f2c14e');
  return { id: 'tienda', nombre: 'Abarrotes La Esquina', centro: { x: 4.4, z: -3 }, sitios: { puerta: sitio(4.4, -0.95), banqueta: sitio(4.4, 1.7), coche: sitio(8.8, PRINCIPAL.orillaNorte, OESTE) } };
}

/* ---------- trabajo ---------- */
function hacerTrabajo(o: Obra): LugarFuera {
  const f = o.fijo, t = new Forma(), x0 = 11.4, x1 = 22.8, z0 = -12.4, z1 = -2.4, h = 3.1, alto = 6.2, pared = '#d6cfc0', franja = '#2f4858';
  o.sendero(11.4, 22.8, -2.4, 0.62, '#b5b0a5');
  paredes(f, x0, x1, z0, z1, 0, h, '#a35a44', 'ladrillo', M0); paredes(t, x0, x1, z0, z1, h, alto, pared, 'liso', M0, false, null);
  t.caja((x0 + x1) / 2, h - 0.02, (z0 + z1) / 2, x1 - x0 + 0.24, 0.24, z1 - z0 + 0.24, franja);
  losa(t, x0, x1, z0, z1, alto, 0.5, pared, M0, franja);
  for (const x of [13.1, 20.1]) ventana(f, x, 0.75, z1, 2.4, 1.6, M0, { partes: 3, marco: franja });
  tabla(f, 16.6, 0, z1, 3.1, 2.75, 0.05, pared); puerta(f, 16.1, z1 + 0.05, 1.0, 2.2, franja, M0, { vidrio: true, marco: franja }); puerta(f, 17.1, z1 + 0.05, 1.0, 2.2, franja, M0, { vidrio: true, marco: franja });
  f.caja(16.6, 2.62, z1 + 0.62, 3.6, 0.16, 1.25, franja).caja(16.6, 2.6, z1 + 0.62, 2.4, 0.02, 0.5, '#fff3cf', 'luz').caja(16.6, -0.03, z1 + 0.5, 3.2, 0.06, 1.0, '#a8a296', 'concreto');
  for (let i = 0; i < 5; i++) ventana(t, 12.7 + i * 2.2, 3.95, z1, 1.55, 1.25, M0, { marco: franja, apagada: i === 3 });
  // Nombre del despacho sobre la entrada.
  letrero(t, 'GRUPO NORTE', 17.1, 5.52, z1 + 0.02, 0.5, franja, 'luz'); t.caja(0, 0, 0, 0.42, 0.42, 0.07, '#e08a2e', 'luz', cadena(trasladar(13.3, 5.47, z1 + 0.05), girarZ(Math.PI / 4)));
  const lateral = deLado(M0, x1, -7.4, 1);
  for (const [m, n] of [[lateral, 4], [deLado(M0, x0, -7.4, -1), 4], [pegado(M0, 17.1, z0, Math.PI), 4]] as const) for (let i = 0; i < n; i++) { ventana(t, -3.3 + i * 2.2, 3.95, 0, 1.3, 1.25, m, { marco: franja, apagada: i % 2 === 0 }); if (m !== lateral && i % 2 === 0) ventana(f, -3.3 + i * 2.2, 1.3, 0, 1.1, 0.9, m, { marco: franja, reja: true, apagada: i === 0 }); }
  clima(t, 14, -9, alto + 0.2, M0); clima(t, 15.4, -9, alto + 0.2, M0); t.caja(20.4, alto + 0.2, -9.6, 2.4, 1.5, 2.2, pared).caja(20.4, alto + 1.7, -9.6, 2.6, 0.1, 2.4, franja); antena(t, 20.4, -9.6, alto + 1.8, M0);
  o.tapa(t, 0.8); o.muro(x0, x1, z0, z1);
  for (const x of [13.1, 20.1]) { f.caja(x, 0, z1 + 0.45, 2.7, 0.42, 0.6, '#8f897d', 'concreto'); seto(o, x - 1.25, x + 1.25, z1 + 0.22, z1 + 0.7, 0.8, '#457d3a', false); o.muro(x - 1.35, x + 1.35, z1, z1 + 0.76, false); }
  seto(o, 11.8, 21.6, -14.3, -13.6, 0.8); arbol(o, { x: 13.5, z: -15.2, r: 1.1, alto: 1.7 }); arbol(o, { x: 19.6, z: -15.2, r: 1.15, alto: 1.7 });
  return { id: 'trabajo', nombre: 'Su trabajo', entraA: 'trabajo-oficina', centro: { x: 17, z: -3 }, sitios: { puerta: sitio(16.6, -0.95), banqueta: sitio(16.6, 1.7), coche: sitio(19.6, PRINCIPAL.orillaNorte, OESTE) } };
}

/* ---------- callejón ---------- */
function hacerCallejon(o: Obra): LugarFuera {
  const f = o.fijo, x0 = 22.8, x1 = 26.6, oeste = deLado(M0, x0, -7, 1), este = deLado(M0, x1, -7, -1);
  o.sendero(x0, x1, -16.4, 0.62, '#8b877e', 'concreto', 0.006);
  // Canaleta al centro, parches y charcos.
  f.cuad([24.6, 0.011, 0.5], [24.85, 0.011, 0.5], [24.85, 0.011, -16.3], [24.6, 0.011, -16.3], '#6c6962', 'concreto');
  for (const [x, z, r] of [[25.6, -4, 0.5], [25.3, -10.9, 0.6], [25.7, -13.6, 0.4]]) for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, b = ((i + 1) / 9) * 6.283, k = (v: number): number => r * (0.8 + 0.25 * Math.sin(v * 3 + x)); f.tri([x, 0.015, z], [x + Math.sin(a) * k(a), 0.015, z + Math.cos(a) * k(a) * 1.4], [x + Math.sin(b) * k(b), 0.015, z + Math.cos(b) * k(b) * 1.4], '#4a5257'); }
  // Contenedor de basura.
  const v = '#3a6b57', m = marco({ x: 23.55, z: -7 }, ESTE);
  f.caja(0, 0.14, 0, 2.1, 1.0, 1.2, v, 'liso', m).caja(0, 1.14, 0, 2.2, 0.07, 1.28, '#2c5244', 'liso', m); for (let i = -2; i <= 2; i++) f.caja(i * 0.46, 0.14, 0.62, 0.08, 1.0, 0.06, '#2c5244', 'liso', m);
  for (const a of [-0.5, 0.52]) f.cuad([a - 0.5, 1.23, 0.6], [a + 0.48, 1.23, 0.6], [a + 0.48, 1.42, -0.55], [a - 0.5, 1.42, -0.55], '#23282a', 'liso', m).cuad([a + 0.48, 1.21, 0.6], [a - 0.5, 1.21, 0.6], [a - 0.5, 1.21, -0.55], [a + 0.48, 1.21, -0.55], '#23282a', 'liso', m);
  for (const a of [-0.9, 0.9]) for (const b of [-0.45, 0.45]) f.tubo(a, 0, b, 0.08, 0.08, 0.14, 6, '#1d1f21', 'liso', m);
  o.muro(x0, 24.2, -8.1, -5.9);
  f.bola(24.5, 0.24, -5.5, 0.3, 0.28, 0.3, '#24272b', 'liso', { gajos: 7, aros: 5, chueca: 0.1, rng: o.rng }).bola(23.2, 0.26, -5.35, 0.32, 0.3, 0.3, '#2b2f33', 'liso', { gajos: 7, aros: 5, chueca: 0.1, rng: o.rng }); o.bola(23.2, -5.35, 0.35); o.bola(24.45, -5.5, 0.28);
  // Tarimas y cajas de cartón: atrás de ellas no se ve a nadie.
  f.caja(23.66, 0, -10.6, 1.65, 0.14, 0.9, '#8a6a48', 'madera').caja(24.1, 0.14, -10.6, 0.72, 0.66, 0.74, '#b98d5c').caja(23.3, 0.14, -10.62, 0.78, 0.82, 0.78, '#a97f50').caja(24.05, 0.8, -10.58, 0.62, 0.58, 0.62, '#c39a68').caja(23.3, 0.96, -10.6, 0.6, 0.7, 0.6, '#b98d5c').caja(24.1, 0.42, -10.22, 0.72, 0.08, 0.01, '#e2d2b0').caja(23.3, 0.5, -10.22, 0.78, 0.08, 0.01, '#e2d2b0');
  o.muro(x0, 24.5, -11.05, -10.15);
  // Paredes: puerta de servicio con foco, tubos, medidores, climas y un grafiti sencillo.
  puerta(f, 2.35, 0, 0.95, 2.05, '#7a3b30', oeste, { farol: -0.8, marco: '#4b4f50' });
  for (const a of [4.7, 5.0]) f.caja(a, 0, 0.09, 0.1, 3.0, 0.1, '#8c9194', 'liso', oeste); tabla(f, 4.3, 1.5, 0, 0.4, 0.6, 0.16, '#9aa0a0', 'liso', oeste); tabla(f, -3.0, 2.1, 0, 0.9, 0.62, 0.42, '#c2c6c4', 'liso', oeste);
  f.caja(-5.2, 0, 0.09, 0.11, 3.0, 0.11, '#6f7578', 'liso', este);
  for (const [x, y, w, h, c] of [[1.2, 0.8, 1.7, 0.16, '#d94c97'], [0.55, 0.8, 0.18, 1.0, '#d94c97'], [1.2, 1.6, 1.2, 0.18, '#f0b63c'], [2.0, 0.95, 0.18, 0.8, '#3fa59b'], [1.35, 1.15, 0.5, 0.3, '#3fa59b']] as const) tabla(f, x - 4.9, y, 0, w, h, 0.012, c, 'liso', oeste);
  bote(o, 23.25, -14.9, '#5c6468'); bote(o, 23.25, -14.1, '#3a6f94');
  return { id: 'callejon', nombre: 'El callejón', entraA: 'callejon', centro: { x: 24.7, z: -6 }, sitios: { puerta: sitio(24.4, -0.9), banqueta: sitio(24.4, 1.7), coche: sitio(28.2, PRINCIPAL.orillaNorte, OESTE), escondite: sitio(23.6, -9.1, ESTE) } };
}

/* ---------- gimnasio ---------- */
function hacerGym(o: Obra): LugarFuera {
  const f = o.fijo, t = new Forma(), x0 = 26.6, x1 = 40.8, z0 = -13, z1 = -2, h = 3.05, alto = 4.9, pared = '#454b54', oro = '#f0b429';
  o.sendero(x0, 45.8, -2, 0.62, '#aeaaa0');
  paredes(f, x0, x1, z0, z1, 0, h, pared, 'liso', M0); paredes(t, x0, x1, z0, z1, h, alto, pared, 'liso', M0, false, null);
  tabla(t, (x0 + x1) / 2, h, z1, x1 - x0, 0.14, 0.09, oro);
  losa(t, x0, x1, z0, z1, alto, 0.35, pared, M0, oro);
  for (const [x, w] of [[29, 3.4], [36.8, 5.4]]) {
    ventana(f, x, 0.35, z1, w, 2.2, M0, { partes: Math.round(w / 1.2), marco: '#24282d' });
    // Siluetas de aparatos detrás del vidrio.
    for (let i = 0; i < Math.floor(w / 1.5); i++) { const q = x - w / 2 + 0.75 + i * 1.5 + (w % 1.5) / 2, s = '#333a41'; for (const d of [-0.32, 0.32]) tabla(f, q + d, 0.36, z1 + 0.022, 0.06, 1.0, 0.012, s); tabla(f, q, 1.22, z1 + 0.024, 1.3, 0.045, 0.014, s); for (const d of [-0.56, 0.56]) { tabla(f, q + d, 1.03, z1 + 0.024, 0.08, 0.42, 0.016, s); tabla(f, q + d * 0.84, 1.1, z1 + 0.024, 0.07, 0.28, 0.016, s); } }
  }
  tabla(f, 32.4, 0, z1, 2.7, 2.75, 0.07, oro); puerta(f, 31.85, z1 + 0.07, 1.05, 2.25, '#24282d', M0, { vidrio: true, marco: '#24282d' }); puerta(f, 32.95, z1 + 0.07, 1.05, 2.25, '#24282d', M0, { vidrio: true, marco: '#24282d' });
  // GYM y una mancuerna.
  letrero(t, 'GYM', 30.9, 3.42, z1, 1.2, '#f7f2e4', 'luz', M0, 0.12);
  tabla(t, 35.2, 3.92, z1, 1.7, 0.2, 0.12, oro, 'luz'); for (const s of [1, -1]) { tabla(t, 35.2 + s * 0.72, 3.5, z1, 0.26, 1.04, 0.16, oro, 'luz'); tabla(t, 35.2 + s * 1.02, 3.68, z1, 0.2, 0.68, 0.14, oro, 'luz'); }
  letrero(t, 'FUERZA', 38.4, 3.78, z1, 0.46, '#f7f2e4', 'luz', M0, 0.08);
  for (const [m, n] of [[deLado(M0, x1, -7.5, 1), 3], [pegado(M0, 33.7, z0, Math.PI), 4]] as const) for (let i = 0; i < n; i++) ventana(f, (i - (n - 1) / 2) * 2.8, 1.7, 0, 1.8, 0.8, m, { marco: '#24282d', apagada: i === 1 });
  tabla(f, -3.4, 0, 0, 3.0, 2.95, 0.02, '#e6e0d2', 'liso', deLado(M0, x1, -7.5, 1));
  for (const x of [30, 33.4, 36.8]) clima(t, x, -9, alto + 0.2, M0); t.tubo(39, alto + 0.2, -10.5, 0.3, 0.3, 0.9, 8, '#9aa0a2').tubo(39, alto + 1.1, -10.5, 0.42, 0.2, 0.2, 8, '#9aa0a2');
  o.tapa(t, 0.8); o.muro(x0, x1, z0, z1);
  // Estacionamiento de bicis y jardineras.
  for (let i = 0; i < 4; i++) { const x = 36.4 + i * 0.7; for (const s of [-0.35, 0.35]) f.caja(x, 0, -1.0 + s, 0.05, 0.75, 0.05, '#9aa3a8'); f.caja(x, 0.72, -1.0, 0.05, 0.05, 0.75, '#9aa3a8'); }
  const bici = (x: number, c: string): void => { const m = cadena(trasladar(x, 0.33, -0.95), girarZ(Math.PI / 2)); for (const z of [-0.5, 0.5]) { f.tubo(0, -0.02, z, 0.32, 0.32, 0.04, 10, '#24262a', 'liso', m).tubo(0, -0.026, z, 0.25, 0.25, 0.052, 10, '#b9bec2', 'liso', m); } f.caja(x, 0.55, 0 - 0.95, 0.05, 0.05, 0.62, c).caja(x, 0.33, -1.15, 0.05, 0.5, 0.05, c).caja(x, 0.33, -0.55, 0.05, 0.62, 0.05, c).caja(x, 0.82, -1.17, 0.14, 0.05, 0.24, '#24262a').caja(x, 0.94, -0.55, 0.46, 0.05, 0.05, '#24262a'); };
  bici(36.75, '#c23b32'); bici(38.15, '#2d6da3'); o.muro(36.25, 38.7, -1.45, -0.45, false);
  maceta(o, 30.6, -1.55, 0.26, undefined, '#24282d'); maceta(o, 34.2, -1.55, 0.26, undefined, '#24282d');
  seto(o, 41.6, 45.4, -2.9, -2.3, 0.85); arbol(o, { x: 43.4, z: -6, r: 1.6, alto: 1.9 }); arbol(o, { x: 43.2, z: -11.8, r: 1.4, alto: 1.8 }); arbusto(o, 42.2, -8.9, 0.5, '#f4efe6'); seto(o, 27.4, 40, -14.6, -13.9, 0.8);
  return { id: 'gym', nombre: 'El gimnasio', entraA: 'gym-sala', centro: { x: 33, z: -3 }, sitios: { puerta: sitio(32.4, -0.8), banqueta: sitio(32.4, 1.7), coche: sitio(36.2, PRINCIPAL.orillaNorte, OESTE) } };
}

/* ---------- hotel ---------- */
function hacerHotel(o: Obra): LugarFuera {
  const f = o.fijo, t = new Forma(), x0 = 5.2, x1 = 20.8, z0 = -42, z1 = -32.3, h = 3.1, piso = 2.75, alto = h + piso * 2, pared = '#d98d72', crema = '#f0e4cd', vino = '#7d2f3f', xm = 13;
  o.sendero(7.4, 18.6, z1, -28.55, '#c3b8a4');
  paredes(f, x0, x1, z0, z1, 0, h, crema, 'liso', M0); paredes(t, x0, x1, z0, z1, h, alto, pared, 'liso', M0, false, null); losa(t, x0, x1, z0, z1, alto, 0.6, pared, M0, crema);
  for (const y of [h, h + piso]) t.caja(xm, y - 0.02, (z0 + z1) / 2, x1 - x0 + 0.2, 0.2, z1 - z0 + 0.2, crema);
  for (const s of [1, -1]) t.caja(xm + s * 7.7, h, z1 + 0.04, 0.5, alto - h, 0.2, crema);
  for (let p = 0; p < 2; p++) for (let i = 0; i < 5; i++) {
    const x = xm - 5.6 + i * 2.8, y = h + 0.22 + p * piso;
    ventana(t, x, y + 0.1, z1, 1.25, 1.95, M0, { marco: crema, apagada: (i * 3 + p * 2) % 5 < 2 });
    // Balcón con barandal negro.
    t.caja(x, y - 0.1, z1 + 0.38, 1.9, 0.12, 0.76, crema); t.caja(x, y + 0.82, z1 + 0.72, 1.9, 0.05, 0.05, '#262a2c'); for (const s of [1, -1]) t.caja(x + s * 0.925, y + 0.82, z1 + 0.38, 0.05, 0.05, 0.72, '#262a2c');
    for (let k = 0; k <= 7; k++) t.caja(x - 0.925 + k * 0.264, y, z1 + 0.72, 0.03, 0.84, 0.03, '#262a2c');
    if ((i + p) % 2) t.bola(x + 0.6, y + 0.2, z1 + 0.45, 0.2, 0.2, 0.2, '#4f8a3c', 'hojas', { gajos: 6, aros: 4 });
  }
  for (const [m, n] of [[deLado(M0, x1, -37.1, 1), 3], [deLado(M0, x0, -37.1, -1), 3]] as const) for (let i = 0; i < n; i++) { for (let p = 0; p < 2; p++) ventana(t, (i - 1) * 2.9, h + 0.75 + p * piso, 0, 1.1, 1.3, m, { marco: crema, apagada: (i + p) % 2 === 0 }); ventana(f, (i - 1) * 2.9, 1, 0, 1.3, 1.4, m, { marco: vino, apagada: i === 1 }); }
  for (const x of [7.6, 18.4]) ventana(f, x, 0.7, z1, 2.4, 1.8, M0, { partes: 3, marco: vino });
  // Entrada con marquesina.
  puerta(f, 12.45, z1, 1.05, 2.3, vino, M0, { vidrio: true, marco: '#c9a34f' }); puerta(f, 13.55, z1, 1.05, 2.3, vino, M0, { vidrio: true, marco: '#c9a34f' });
  f.cuad([12.2, 0.014, -28.6], [13.8, 0.014, -28.6], [13.8, 0.014, z1], [12.2, 0.014, z1], '#8c2f3c');
  const q = new Forma(); q.caja(xm, 2.95, z1 + 1.0, 5.2, 0.3, 2.0, vino).caja(xm, 2.93, z1 + 1.0, 4.2, 0.02, 1.0, '#fff3cf', 'luz').caja(xm, 3.0, z1 + 2.02, 5.3, 0.06, 0.05, '#c9a34f'); letrero(q, 'BIENVENIDOS', xm, 3.05, z1 + 2.0, 0.17, '#f6e3b0', 'luz'); o.tapa(q, 0.7);
  for (const s of [1, -1]) { f.tubo(xm + s * 2.35, 0, z1 + 1.8, 0.09, 0.09, 2.95, 8, '#c9a34f'); o.bola(xm + s * 2.35, z1 + 1.8, 0.12); }
  // Anuncio de azotea con luna.
  for (const x of [8.7, 13, 17.3]) t.caja(x, alto + 0.7, z1 - 0.55, 0.1, 1.5, 0.1, '#3a4043'); letrero(t, 'HOTEL LUNA', 13.7, alto + 0.95, z1 - 0.5, 1.15, '#ffe9b8', 'luz', M0, 0.12);
  for (let i = 0; i < 10; i++) { const a = -2.0 + i * 0.4, b = a + 0.4, P = (v: number, r: number, dx: number): V3 => [7.4 - Math.cos(v) * r + dx, alto + 1.55 + Math.sin(v) * r, z1 - 0.4]; t.cuad(P(b, 0.62, 0), P(a, 0.62, 0), P(a, 0.5, 0.26), P(b, 0.5, 0.26), '#ffd870', 'luz').cuad(P(a, 0.62, 0), P(b, 0.62, 0), P(b, 0.5, 0.26), P(a, 0.5, 0.26), '#ffd870', 'luz'); }
  t.caja(17.8, alto + 0.2, -38.6, 2.6, 1.7, 2.6, pared).caja(17.8, alto + 1.9, -38.6, 2.8, 0.12, 2.8, crema); tinaco(t, 9, -39.4, alto + 0.2, M0); tinaco(t, 10.6, -39.4, alto + 0.2, M0); clima(t, 13.6, -38, alto + 0.2, M0);
  o.tapa(t, 0.74); o.muro(x0, x1, z0, z1);
  for (const x of [9.2, 16.8]) { macizo(o, x - 1.3, x + 1.3, -31.4, -30.4, ['#e25c7f', '#f4efe6', '#f2c14e']); arbol(o, { x, z: -30.9, r: 1.6, alto: 1.3, tipo: 'palma' }); }
  maceta(o, 11.3, -31.6, 0.26, '#e25c7f', '#7d2f3f'); maceta(o, 14.7, -31.6, 0.26, '#e25c7f', '#7d2f3f');
  seto(o, 5.2, 7.2, -29.3, -28.75, 0.75); seto(o, 18.8, 20.8, -29.3, -28.75, 0.75);
  return { id: 'hotel', nombre: 'El Hotel Luna', entraA: 'hotel-bar', centro: { x: 13, z: -31 }, sitios: { puerta: sitio(13, -30.95), banqueta: sitio(13, -27.4), coche: sitio(9, ATRAS.orillaNorte, OESTE) } };
}

/* ---------- parque ---------- */
/** Disco al ras. */
function disco(f: Forma, x: number, z: number, r: number, y: number, hex: string, n = 24, mat: 'concreto' | 'liso' = 'concreto'): void {
  for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832; f.tri([x, y, z], [x + Math.sin(a) * r, y, z + Math.cos(a) * r], [x + Math.sin(b) * r, y, z + Math.cos(b) * r], hex, mat); }
}
function kiosco(o: Obra, x: number, z: number): void {
  const f = o.fijo, t = new Forma(), n = 8, verde = '#2f6b5a', crema = '#efe6d2', P = (i: number, r: number, y: number): V3 => { const a = ((i + 0.5) / n) * 6.2832; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; };
  f.tubo(x, 0, z, 2.95, 2.95, 0.2, n, '#b3aa9a', 'concreto', cadena(trasladar(x, 0, z), girarY(Math.PI / 8), trasladar(-x, 0, -z))).tubo(x, 0.2, z, 2.65, 2.65, 0.32, n, '#a35a44', 'ladrillo', cadena(trasladar(x, 0, z), girarY(Math.PI / 8), trasladar(-x, 0, -z)));
  f.tubo(x, 0.52, z, 2.72, 2.72, 0.06, n, '#cbbfa8', 'concreto', cadena(trasladar(x, 0, z), girarY(Math.PI / 8), trasladar(-x, 0, -z)));
  for (let i = 0; i < n; i++) {
    const [a, , c] = P(i, 2.4, 0), [d, , e] = P(i + 1, 2.4, 0);
    f.tubo(a, 0.58, c, 0.07, 0.06, 2.2, 6, crema).tubo(a, 0.58, c, 0.12, 0.1, 0.18, 6, crema);
    if (i === 3) continue; // la entrada, del lado de la calle
    const L = Math.hypot(d - a, e - c), m = cadena(trasladar((a + d) / 2, 0, (c + e) / 2), girarY(Math.atan2(d - a, e - c) - Math.PI / 2));
    f.caja(0, 1.32, 0, L, 0.07, 0.08, verde, 'liso', m).caja(0, 0.72, 0, L, 0.05, 0.05, verde, 'liso', m); for (let k = 1; k < 7; k++) f.caja(-L / 2 + (L * k) / 7, 0.72, 0, 0.035, 0.62, 0.035, verde, 'liso', m);
  }
  for (let i = 0; i < n; i++) {
    const s = i + 1, teja = '#b5563c';
    t.cuad(P(i, 3.05, 2.72), P(s, 3.05, 2.72), P(s, 1.0, 3.75), P(i, 1.0, 3.75), teja, 'teja').cuad(P(s, 3.05, 2.7), P(i, 3.05, 2.7), P(i, 1.0, 3.7), P(s, 1.0, 3.7), crema);
    t.cuad(P(i, 3.05, 2.6), P(s, 3.05, 2.6), P(s, 3.05, 2.74), P(i, 3.05, 2.74), verde).cuad(P(i, 0.95, 3.72), P(s, 0.95, 3.72), P(s, 0.95, 4.0), P(i, 0.95, 4.0), crema).tri(P(i, 1.2, 3.98), P(s, 1.2, 3.98), [x, 4.75, z], teja, 'teja').tri(P(s, 1.2, 3.97), P(i, 1.2, 3.97), [x, 4.2, z], crema);
  }
  t.bola(x, 4.85, z, 0.13, 0.17, 0.13, '#d9b45a', 'liso', { gajos: 6, aros: 5 }).bola(x, 2.95, z, 0.17, 0.17, 0.17, '#fff1c9', 'luz', { gajos: 7, aros: 5 }).tubo(x, 3.1, z, 0.02, 0.02, 0.7, 4, '#3a4043');
  o.tapa(t, 0.7); o.bola(x, z, 2.95);
}
function fuente(o: Obra, x: number, z: number): void {
  const f = o.fijo, c = '#b9ad98';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.2832, b = ((i + 1) / 12) * 6.2832, P = (v: number, r: number, y: number): V3 => [x + Math.sin(v) * r, y, z + Math.cos(v) * r]; f.cuad(P(a, 1.5, 0), P(b, 1.5, 0), P(b, 1.42, 0.48), P(a, 1.42, 0.48), c, 'concreto').cuad(P(a, 1.48, 0.48), P(b, 1.48, 0.48), P(b, 1.2, 0.48), P(a, 1.2, 0.48), '#cfc5b2', 'concreto').cuad(P(b, 1.2, 0.2), P(a, 1.2, 0.2), P(a, 1.2, 0.48), P(b, 1.2, 0.48), c, 'concreto'); }
  disco(f, x, z, 1.21, 0.36, '#5aa7bd', 12, 'liso'); f.tubo(x, 0.1, z, 0.24, 0.16, 0.95, 8, c, 'concreto').tubo(x, 1.0, z, 0.15, 0.68, 0.2, 10, c, 'concreto'); disco(f, x, z, 0.6, 1.205, '#6bb8cc', 10, 'liso');
  f.tubo(x, 1.2, z, 0.1, 0.07, 0.4, 7, c, 'concreto').bola(x, 1.7, z, 0.14, 0.18, 0.14, '#d5f0f5', 'liso', { gajos: 6, aros: 5 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.2832; f.tubo(x + Math.sin(a) * 0.72, 0.36, z + Math.cos(a) * 0.72, 0.05, 0.025, 0.8, 5, '#cfeaf0'); }
  o.bola(x, z, 1.5);
}
function juegos(o: Obra, x: number, z: number): void {
  const f = o.fijo, rojo = '#d0402f', azul = '#2d6da3', oro = '#f0b63c';
  f.cuad([x - 4.4, 0.006, z + 2.7], [x + 4.4, 0.006, z + 2.7], [x + 4.4, 0.006, z - 2.7], [x - 4.4, 0.006, z - 2.7], '#d3b987', 'concreto');
  o.senderos.push({ x0: x - 4.4, x1: x + 4.4, z0: z - 2.7, z1: z + 2.7 });
  for (const [cx, cz, w, d] of [[x, z + 2.7, 8.9, 0.14], [x, z - 2.7, 8.9, 0.14], [x - 4.4, z, 0.14, 5.4], [x + 4.4, z, 0.14, 5.4]]) f.caja(cx, -0.02, cz, w, 0.13, d, '#8a6240', 'madera');
  // Columpios.
  const X = x - 2.1;
  for (const s of [1, -1]) for (const k of [1, -1]) f.tubo(0, 0, 0, 0.05, 0.05, 2.35, 6, azul, 'liso', cadena(trasladar(X + s * 1.6, 0, z + k * 0.75), girarX(-k * 0.31)));
  f.caja(X, 2.2, z, 3.3, 0.09, 0.09, azul); for (const q of [-0.7, 0.7]) { for (const s of [1, -1]) f.caja(X + q + s * 0.22, 0.5, z, 0.025, 1.72, 0.025, '#5c6366'); f.caja(X + q, 0.46, z, 0.52, 0.05, 0.24, rojo); }
  o.muro(X - 1.75, X + 1.75, z - 0.75, z + 0.75, false);
  // Resbaladilla.
  const R = x + 2.2, m: M4 = cadena(trasladar(R, 1.55, z - 1.15), girarX(0.62));
  for (const s of [1, -1]) f.caja(R + s * 0.36, 0, z - 1.25, 0.07, 2.25, 0.07, oro).caja(R + s * 0.36, 0, z - 1.95, 0.07, 1.55, 0.07, oro); f.caja(R, 1.5, z - 1.6, 0.8, 0.07, 0.8, rojo); for (let i = 0; i < 5; i++) f.caja(R, 0.25 + i * 0.27, z - 2.02, 0.7, 0.05, 0.06, azul);
  f.caja(0, -0.02, 1.25, 0.66, 0.05, 2.5, oro, 'liso', m).caja(0.33, 0, 1.25, 0.05, 0.18, 2.5, rojo, 'liso', m).caja(-0.33, 0, 1.25, 0.05, 0.18, 2.5, rojo, 'liso', m).caja(R, 0.04, z + 1.05, 0.7, 0.06, 0.45, oro);
  o.muro(R - 0.42, R + 0.42, z - 2.05, z + 1.25, false);
}
function hacerParque(o: Obra): LugarFuera {
  const f = o.fijo, cx = 13, cz = 25, cam = '#c9b48f';
  // Caminos y plazuela.
  o.sendero(12, 14, 15.38, 47, cam); o.sendero(-1.12, 31, 24.1, 25.9, cam); disco(f, cx, cz, 5.2, 0.014, '#c2a981'); disco(f, cx, cz, 5.4, 0.011, '#9a5a44'); o.senderos.push({ x0: cx - 4.3, x1: cx + 4.3, z0: cz - 4.3, z1: cz + 4.3 });
  disco(f, 3.2, 20.2, 2.7, 0.014, '#c2a981'); o.sendero(2.5, 3.9, 22.5, 24.2, cam); o.sendero(2.5, 3.9, 15.38, 17.9, cam); o.senderos.push({ x0: 0.9, x1: 5.5, z0: 17.9, z1: 22.5 });
  kiosco(o, cx, cz); fuente(o, 3.2, 20.2); juegos(o, 24.8, 29.4);
  banca(o, 6.6, 23.5, 0); banca(o, 20.6, 23.5, 0); banca(o, 7.2, 26.5, Math.PI); banca(o, 10.9, 18.6, ESTE, 1.5); banca(o, 15.1, 18.6, OESTE, 1.5); banca(o, 24.6, 26.35, 0);
  // Arco de entrada bajo, con flores a los lados.
  for (const x of [11.5, 14.5]) { f.caja(x, 0, 16, 0.55, 1.05, 0.55, '#a35a44', 'ladrillo').caja(x, 1.05, 16, 0.7, 0.1, 0.7, '#cbbfa8', 'concreto').bola(x, 1.36, 16, 0.2, 0.2, 0.2, '#fff1c9', 'luz', { gajos: 8, aros: 5 }); o.muro(x - 0.3, x + 0.3, 15.7, 16.3, false); }
  seto(o, 4.6, 11.15, 15.75, 16.25, 0.6); seto(o, 14.85, 21.8, 15.75, 16.25, 0.6); seto(o, 24, 30.8, 15.75, 16.25, 0.6);
  macizo(o, 9.2, 11.2, 17.1, 17.8, ['#e25c7f', '#f2c14e', '#f4efe6']); macizo(o, 14.8, 16.8, 17.1, 17.8, ['#b06fc4', '#f4efe6', '#e8743b']);
  // Escondite: setos altos en herradura, abiertos hacia el sur.
  seto(o, 22.4, 27.6, 18.3, 19.0, 1.85, '#386b31'); seto(o, 22.4, 23.0, 19.05, 21.2, 1.85, '#386b31'); seto(o, 27.0, 27.6, 19.05, 21.2, 1.85, '#386b31');
  const arboles: [number, number, number, 'redondo' | 'palma' | 'cipres', (readonly string[])?][] = [
    [0.6, 16.9, 1.35, 'redondo'], [7.9, 19.4, 1.6, 'redondo', JACARANDA], [18.6, 19.6, 1.65, 'redondo'], [21, 17.6, 1.2, 'redondo'], [28.9, 18.2, 1.45, 'redondo'], [29.4, 22.4, 1.5, 'redondo', JACARANDA], [25.2, 17.3, 1.1, 'redondo'],
    [0.4, 28.2, 1.6, 'redondo'], [5.0, 29.6, 1.7, 'redondo'], [9.6, 32, 1.4, 'redondo', JACARANDA], [17.2, 31.4, 1.5, 'redondo'], [18.9, 27.7, 1.2, 'redondo'], [1.2, 32.6, 1.3, 'redondo'],
  ];
  for (const [x, z, r, tipo, tonos] of arboles) arbol(o, { x, z, r, tipo, tonos, alto: 1.6 + r * 0.25 });
  for (const [x, z, c] of [[6.2, 17.4, '#f2c14e'], [17.6, 22.2, '#e25c7f'], [22, 22.4, undefined], [10.2, 29.9, '#f4efe6'], [16, 29.6, '#d8486f'], [-0.3, 22.6, undefined], [30.2, 26.8, '#f2c14e'], [20, 32.6, undefined], [3, 27.2, '#e25c7f']] as const) arbusto(o, x, z, 0.48, c);
  bote(o, 8.2, 23.3, '#2f6b5a'); bote(o, 17.0, 17.0, '#2f6b5a');
  return { id: 'parque', nombre: 'El parque', centro: { x: 13, z: 22 }, sitios: { puerta: sitio(13, 17.2, NORTE), banqueta: sitio(13, 14.4, NORTE), coche: sitio(9.4, PRINCIPAL.orillaSur, ESTE), escondite: sitio(25, 20.0), banca: sitio(6.6, 23.62) } };
}

export function hacerLugares(o: Obra): Record<LugarFueraId, LugarFuera> {
  return { casa: hacerCasa(o), vecina: hacerVecina(o), trabajo: hacerTrabajo(o), gym: hacerGym(o), hotel: hacerHotel(o), callejon: hacerCallejon(o), tienda: hacerTienda(o), parque: hacerParque(o), parada: hacerParada(o) };
}
