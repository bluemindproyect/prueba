import type { Articulacion } from './cuerpo-3d';

/**
 * MANCHAS DE LA CORRIDA
 * =====================
 * Lo que él deja sobre ella al terminar. Se dibuja en el mismo marco que `dibujarCuerpo3D`
 * (x = 120 al centro, piso en y = 438), usando dónde caen sus articulaciones con la misma cámara
 * (`articulaciones3D`), así que va pegado al cuerpo en cualquier pose o ángulo.
 */

export type DondeManchas = 'cara' | 'espalda' | 'pecho';

type P = [number, number];
const mezcla = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const f = (n: number): string => n.toFixed(1);

/** `cuanto` de 0 a 1: van apareciendo mientras se viene y luego se quedan. */
/** `fuerza` (0.5 a 1.6) sale de la intensidad: más grande y más manchas. */
export function manchasSvg(q: Record<Articulacion, P>, donde: DondeManchas, cuanto = 1, fuerza = 1): string {
  const k = Math.max(0, Math.min(1, cuanto));
  if (k <= 0) return '';
  // [centro, ancho, alto]
  const sitios: [P, number, number][] = [];
  const gotas: [P, number][] = [];
  if (donde === 'cara') {
    const barbilla = mezcla(q.cabeza, q.pecho, 0.3);
    sitios.push([mezcla(q.cabeza, q.pecho, 0.16), 7, 4.5], [barbilla, 6, 7.5], [[q.cabeza[0] + 7, q.cabeza[1] - 4], 5, 3.4], [mezcla(q.cabeza, q.pecho, 0.6), 5, 8], [q.pecho, 9, 6]);
    gotas.push([barbilla, 12], [mezcla(q.cabeza, q.pecho, 0.6), 10]);
  } else if (donde === 'espalda') {
    sitios.push([q.pelvis, 10, 6], [mezcla(q.pelvis, q.pecho, 0.35), 9, 5], [mezcla(q.pelvis, q.caderaD, 0.7), 6, 7], [mezcla(q.pelvis, q.pecho, 0.7), 7, 4]);
    gotas.push([mezcla(q.pelvis, q.caderaD, 0.7), 11], [q.pelvis, 8]);
  } else {
    sitios.push([q.pecho, 10, 7], [mezcla(q.pecho, q.pelvis, 0.35), 8, 6], [mezcla(q.pecho, q.pelvis, 0.7), 6, 5]);
    gotas.push([mezcla(q.pecho, q.pelvis, 0.35), 10]);
  }
  if (fuerza > 1.15) {
    // salpicaduras extra cuando él termina fuerte
    sitios.push([[q.pecho[0] - 9, q.pecho[1] + 6], 4, 3], [mezcla(q.pelvis, q.pecho, 0.5), 5, 4]);
    if (donde === 'cara') sitios.push([[q.cabeza[0] - 6, q.cabeza[1] + 2], 4.5, 3.5]);
  }
  const n = Math.max(1, Math.ceil(sitios.length * k));
  const esc = (0.55 + 0.45 * k) * Math.max(0.5, Math.min(1.6, fuerza));
  // azar fijo: el mismo dibujo en cada cuadro
  let semilla = 11;
  const azar = (): number => { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };
  /**
   * Un chorro que cayó sobre la piel. No es una figura con borde: es espeso y casi opaco al centro,
   * transparente en las orillas (se ve la piel), con grumos donde se juntó, brillo húmedo cortado,
   * una sombrita debajo por el grosor y, donde se carga, escurre hacia abajo.
   */
  const cinta = (c: P, largo: number, ancho: number, giro: number): string => {
    const a = (giro * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const curva = (azar() - 0.5) * largo * 0.45;
    const fase1 = azar() * 6.3, fase2 = azar() * 6.3;
    const N = 18, pts: { x: number; y: number; w: number }[] = [];
    for (let j = 0; j <= N; j++) {
      const t = j / N, d = (t - 0.5) * largo, o = curva * 4 * t * (1 - t);
      // grueso donde pegó, se adelgaza al final; grumos donde se juntó
      const grumo = 1 + 0.28 * Math.sin(t * 9 + fase1) + 0.16 * Math.sin(t * 17 + fase2);
      const w = ancho * (1.15 - 0.7 * t) * Math.sin(Math.PI * (0.05 + 0.9 * t)) ** 0.6 * grumo;
      pts.push({ x: c[0] + ux * d + nx * o, y: c[1] + uy * d + ny * o, w: Math.max(0.2, w) });
    }
    const forma = (k: number, dy = 0): string => {
      const ida = pts.map((q) => `${f(q.x + nx * q.w * k)} ${f(q.y + ny * q.w * k + dy)}`);
      const vuelta = pts.map((q) => `${f(q.x - nx * q.w * k)} ${f(q.y - ny * q.w * k + dy)}`).reverse();
      return `M${ida.join(' L')} L${vuelta.join(' L')}Z`;
    };
    // brillo: una línea cortada sobre el lado de la luz
    const luz = pts.slice(2, -3).map((q) => `${f(q.x + nx * q.w * 0.2 - 0.15)} ${f(q.y + ny * q.w * 0.2 - 0.2)}`).join(' L');
    let out =
      `<path d="${forma(0.5, 0.45)}" fill="#a88f78" fill-opacity="0.13"/>` + // sombra por el grosor
      `<path d="${forma(0.62)}" fill="#f1ece1" fill-opacity="0.3"/>` + // orilla mojada, casi transparente
      `<path d="${forma(0.46)}" fill="#efe9dc" fill-opacity="0.62"/>` + // el cuerpo
      `<path d="${forma(0.26)}" fill="#f8f5ee" fill-opacity="0.78"/>` + // lo espeso del centro
      `<path d="M${luz}" fill="none" stroke="#fff" stroke-opacity="0.85" stroke-width="${f(Math.max(0.35, ancho * 0.12))}" stroke-linecap="round" stroke-dasharray="${f(largo * 0.18)} ${f(largo * 0.07)} ${f(largo * 0.09)} ${f(largo * 0.1)}"/>`;
    // donde se carga, escurre hacia abajo
    if (azar() > 0.35) {
      const q0 = pts[Math.floor(N * (0.25 + azar() * 0.4))];
      // sale del borde de abajo de la mancha
      const q = { ...q0, y: q0.y + Math.abs(ny) * q0.w * 0.35 };
      const L = 3 + azar() * 6, w0 = q.w * 0.55;
      out +=
        `<path d="M${f(q.x - w0)} ${f(q.y)} Q${f(q.x - w0 * 0.4)} ${f(q.y + L * 0.6)} ${f(q.x - 0.15)} ${f(q.y + L)} L${f(q.x + 0.15)} ${f(q.y + L)} Q${f(q.x + w0 * 0.4)} ${f(q.y + L * 0.6)} ${f(q.x + w0)} ${f(q.y)}Z" fill="#f1ece1" fill-opacity="0.6"/>` +
        `<ellipse cx="${f(q.x)}" cy="${f(q.y + L + 0.5)}" rx="${f(w0 * 0.75)}" ry="${f(w0 * 0.95)}" fill="#f6f2ea" fill-opacity="0.72"/>` +
        `<ellipse cx="${f(q.x - w0 * 0.25)}" cy="${f(q.y + L + 0.1)}" rx="${f(w0 * 0.2)}" ry="${f(w0 * 0.25)}" fill="#fff" fill-opacity="0.8"/>`;
    }
    return out;
  };
  const manchas = sitios
    .slice(0, n)
    .map(([c, rx, ry], i) => cinta(c, Math.max(rx, ry) * 2.1 * esc, Math.min(rx, ry) * 0.62 * esc, ((i * 37) % 70) - 35 + (ry > rx ? 90 : 0)))
    .join('');
  // lo que escurre largo: un hilo transparente que se adelgaza y termina en gota
  const chorreo = k > 0.5
    ? gotas
        .map(([c, largo]) =>
          `<path d="M${f(c[0])} ${f(c[1])} q1.2 ${f(largo * 0.5)} -0.3 ${f(largo)}" fill="none" stroke="#f1ece1" stroke-opacity="0.35" stroke-width="2.6" stroke-linecap="round"/>` +
          `<path d="M${f(c[0])} ${f(c[1])} q1.2 ${f(largo * 0.5)} -0.3 ${f(largo)}" fill="none" stroke="#f8f5ee" stroke-opacity="0.75" stroke-width="1.2" stroke-linecap="round"/>` +
          `<ellipse cx="${f(c[0] - 0.3)}" cy="${f(c[1] + largo + 1)}" rx="1.5" ry="2" fill="#f6f2ea" fill-opacity="0.75"/>` +
          `<ellipse cx="${f(c[0] - 0.7)}" cy="${f(c[1] + largo + 0.4)}" rx="0.45" ry="0.5" fill="#fff" fill-opacity="0.85"/>`)
        .join('')
    : '';
  return `<g class="manchas">${manchas}${chorreo}</g>`;
}
