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
  const manchas = sitios
    .slice(0, n)
    .map(([c, rx, ry], i) => {
      const giro = ((i * 37) % 60) - 30;
      return (
        `<ellipse cx="${f(c[0])}" cy="${f(c[1])}" rx="${f(rx * esc)}" ry="${f(ry * esc)}" transform="rotate(${giro} ${f(c[0])} ${f(c[1])})" fill="#f6f1e8" fill-opacity="0.88" stroke="#ddd2bf" stroke-width="0.7"/>` +
        `<ellipse cx="${f(c[0] - rx * 0.25)}" cy="${f(c[1] - ry * 0.3)}" rx="${f(rx * 0.3 * esc)}" ry="${f(ry * 0.25 * esc)}" fill="#fff" fill-opacity="0.75"/>`
      );
    })
    .join('');
  const chorreo = k > 0.5
    ? gotas
        .map(([c, largo]) => `<path d="M${f(c[0])} ${f(c[1])} q1.2 ${f(largo * 0.5)} -0.3 ${f(largo)}" fill="none" stroke="#f6f1e8" stroke-opacity="0.9" stroke-width="2.4" stroke-linecap="round"/>`)
        .join('')
    : '';
  return `<g class="manchas">${manchas}${chorreo}</g>`;
}
