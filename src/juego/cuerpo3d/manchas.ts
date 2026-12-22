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
  const perla = '#f3f0e6', orilla = '#cfc8b6';
  // azar fijo por sitio: el mismo dibujo en cada cuadro
  let semilla = 11;
  const azar = (): number => { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; };
  // Cada mancha es un chorro que cayó sobre la piel: una cinta curva de grosor irregular, más gruesa
  // donde pegó primero, perlada y algo transparente, con su brillo húmedo y unos grumos.
  const cinta = (c: P, largo: number, ancho: number, giro: number): string => {
    const a = (giro * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux;
    const curva = (azar() - 0.5) * largo * 0.5;
    const N = 12, ida: string[] = [], vuelta: string[] = [], luz: string[] = [];
    for (let j = 0; j <= N; j++) {
      const t = j / N, d = (t - 0.5) * largo, o = curva * 4 * t * (1 - t);
      const x = c[0] + ux * d + nx * o, y = c[1] + uy * d + ny * o;
      const w = ancho * (1.1 - 0.6 * t) * Math.sin(Math.PI * (0.06 + 0.88 * t)) * (0.75 + 0.5 * azar());
      ida.push(`${f(x + nx * w * 0.5)} ${f(y + ny * w * 0.5)}`);
      vuelta.unshift(`${f(x - nx * w * 0.5)} ${f(y - ny * w * 0.5)}`);
      if (j > 0 && j < N - 2) luz.push(`${f(x + nx * w * 0.18)} ${f(y + ny * w * 0.18)}`);
    }
    const grumo = (t: number, r: number): string => {
      const d = (t - 0.5) * largo, o = curva * 4 * t * (1 - t);
      const x = c[0] + ux * d + nx * o + (azar() - 0.5) * 2, y = c[1] + uy * d + ny * o + (azar() - 0.5) * 2;
      return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.75)}" fill="${perla}" fill-opacity="0.85" stroke="${orilla}" stroke-opacity="0.3" stroke-width="0.25"/>` +
        `<ellipse cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.3)}" rx="${f(r * 0.3)}" ry="${f(r * 0.2)}" fill="#fff" fill-opacity="0.7"/>`;
    };
    return `<path d="M${ida.join(' L')} L${vuelta.join(' L')}Z" fill="${perla}" fill-opacity="0.84" stroke="${orilla}" stroke-opacity="0.35" stroke-width="0.3" stroke-linejoin="round"/>` +
      `<path d="M${luz.join(' L')}" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="${f(ancho * 0.16)}" stroke-linecap="round"/>` +
      grumo(0.12, ancho * 0.5) + (azar() > 0.4 ? grumo(1.02, ancho * 0.32) : '');
  };
  const manchas = sitios
    .slice(0, n)
    .map(([c, rx, ry], i) => cinta(c, Math.max(rx, ry) * 2.1 * esc, Math.min(rx, ry) * 0.62 * esc, ((i * 37) % 70) - 35 + (ry > rx ? 90 : 0)))
    .join('');
  // lo que escurre: un hilo que se adelgaza y termina en gota
  const chorreo = k > 0.5
    ? gotas
        .map(([c, largo]) => `<path d="M${f(c[0])} ${f(c[1])} q1.2 ${f(largo * 0.5)} -0.3 ${f(largo)}" fill="none" stroke="${perla}" stroke-opacity="0.85" stroke-width="1.8" stroke-linecap="round"/>` +
          `<ellipse cx="${f(c[0] - 0.3)}" cy="${f(c[1] + largo + 1)}" rx="1.4" ry="1.9" fill="${perla}" fill-opacity="0.88" stroke="${orilla}" stroke-opacity="0.3" stroke-width="0.25"/>` +
          `<ellipse cx="${f(c[0] - 0.7)}" cy="${f(c[1] + largo + 0.4)}" rx="0.45" ry="0.35" fill="#fff" fill-opacity="0.75"/>`)
        .join('')
    : '';
  return `<g class="manchas">${manchas}${chorreo}</g>`;
}
