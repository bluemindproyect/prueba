/**
 * SU CARA DE CERCA (la mamada)
 * ============================
 * Un acercamiento de perfil para el lente de la mamada: la frente con su flequillo, el ojo, la nariz
 * chica, los labios estirados en «O» alrededor de él, la barbilla y el cuello. Él entra por la derecha
 * según lo hondo (lo que entró lo tapa su cara). La saliva y la leche usan el mismo líquido que el
 * resto del juego (`escurrePorCamino`): corren por la barbilla, cuelgan y se sueltan en gotas.
 * Se dibuja en un cuadro de −40 a 40; quien lo usa pone el marco redondo.
 */
import { escurrePorCamino } from './escurrido';
import { mezclar, vergaDeLado } from './verga-2d';

const f = (n: number): string => n.toFixed(1);

export interface CaraDeCerca {
  /** para que los recortes no choquen con otros dibujos */
  id: string;
  /** 0 a 1: cuánto le entró */
  hondo: number;
  /** segundos: mueve las gotas */
  t: number;
  piel: string;
  pielElla: string;
  labios: string;
  pelo: string;
  ojos: string;
  /** él se está viniendo en su boca */
  corrida: boolean;
  /** ya se vino: le queda blanco en los labios y le escurre */
  queda: boolean;
  /** cambia la forma en que escurre */
  semilla?: number;
}

const L = 10, C = 10, LARGO = 46, GRUESO = 11;

export function caraDeCercaSvg(o: CaraDeCerca): string {
  const h = Math.max(0, Math.min(1, o.hondo));
  const dentro = h > 0.02, leche = o.corrida || o.queda, sem = o.semilla ?? 0;
  const c = C;
  const a = dentro ? GRUESO / 2 + 0.3 : 1.1;
  const raiz = L + 8 - h * 34 + LARGO;
  const lleno = Math.max(0, (h - 0.35) / 0.65), cierra = o.corrida ? 0.85 : Math.min(0.55, lleno * 0.55);
  const borde = mezclar(o.piel, '#5a3020', 0.4), linea = mezclar(o.pielElla, '#8a5040', 0.6);
  const sombra = mezclar(o.pielElla, '#b5705f', 0.3), luz = mezclar(o.pelo, '#ffffff', 0.18);
  const cara =
    `M-10 -42 L11 -42 C15.5 -35 17.2 -27 16.6 -20 C16.2 -17 15.2 -15.6 15.6 -13.4 C16.4 -10.4 21.6 -7.2 21.2 -4.6 C20.9 -2.6 18 -2 15.8 -2.4 ` +
    `C15.2 -1 ${L + 2.5} ${f(c - a - 5.6)} ${L + 3} ${f(c - a - 4.4)} C${L + 8.4} ${f(c - a - 5.8)} ${L + 9.4} ${f(c - a - 0.4)} ${f(L + 4.6)} ${f(c - a + 0.4)} ` +
    `L${f(L + 4.6)} ${f(c + a - 0.4)} C${L + 9.4} ${f(c + a + 0.4)} ${L + 8.4} ${f(c + a + 6.4)} ${f(L + 2.4)} ${f(c + a + 5.2)} ` +
    `C${f(L + 0.6)} ${f(c + a + 6)} ${L + 2} ${f(c + a + 8)} ${f(L + 1.4)} ${f(c + a + 10.4)} C${f(L + 0.4)} ${f(c + a + 14.4)} ${L - 6} ${f(c + a + 15.4)} ${L - 11} ${f(c + a + 13.4)} ` +
    `C${L - 15} ${f(c + a + 12)} ${L - 16} ${f(c + a + 14)} ${L - 16} ${f(c + a + 17)} L${L - 18} 42 L-36 42 L-36 -42Z`;
  const flequillo = 'M-8 -42 L12 -42 C16.6 -35 17.8 -28 17.2 -21.6 C15.4 -26 13 -27.6 11.2 -21.6 C10 -27.6 7 -29.4 4.8 -22.4 C3.6 -29.4 0.4 -31.4 -2 -24.4 C-4.6 -32 -8.6 -37 -8 -42Z';
  const ojo = 'M3.6 -11.4 C4.6 -18.6 11.4 -19.6 13.4 -16.4 L13 -8.6 C10 -7.2 5.6 -7.8 3.6 -11.4Z';
  let s = `<defs><clipPath id="${o.id}c"><path d="${cara}"/></clipPath><clipPath id="${o.id}o"><path d="${ojo}"/></clipPath>` +
    `<radialGradient id="${o.id}r"><stop offset="0" stop-color="#f0707c" stop-opacity="0.62"/><stop offset="1" stop-color="#f0707c" stop-opacity="0"/></radialGradient></defs>`;
  // él: su cuerpo al fondo y lo que queda afuera de su boca
  s += `<path d="M${f(raiz - 1)} -42 C${f(raiz - 4)} -14 ${f(raiz - 4)} 30 ${f(raiz + 1)} 42 L70 42 L70 -42Z" fill="${o.piel}" stroke="${borde}" stroke-width="0.6"/>`;
  s += `<g transform="translate(${f(raiz)} ${c}) scale(-1 1)">${vergaDeLado(LARGO, GRUESO, o.piel, borde, false, 0, 0)}</g>`;
  // su cara
  s += `<path d="${cara}" fill="${o.pielElla}" stroke="${linea}" stroke-width="0.7" stroke-linejoin="round"/>`;
  s += `<g clip-path="url(#${o.id}c)">` +
    // la sombra del flequillo en la frente, la de la quijada en el cuello y la del labio de abajo
    `<path d="${flequillo}" transform="translate(-0.6 2)" fill="${sombra}" opacity="0.6"/>` +
    `<path d="M${L - 17} ${f(c + a + 13)} C${L - 10} ${f(c + a + 15.6)} ${L - 4} ${f(c + a + 16.4)} ${L + 1} ${f(c + a + 13)} L${L - 2} ${f(c + a + 23)} C${L - 8} ${f(c + a + 22)} ${L - 13} ${f(c + a + 24)} ${L - 18} ${f(c + a + 30)}Z" fill="${sombra}" opacity="0.55"/>` +
    `<ellipse cx="${L + 1.6}" cy="${f(c + a + 7)}" rx="2.6" ry="1.2" fill="${sombra}" opacity="0.5"/>` +
    `<path d="M16 -12 C17 -8 19 -5 20.6 -4 C18.6 -3 16.6 -3 15.6 -4Z" fill="${sombra}" opacity="0.4"/></g>`;
  // el cachete: se abulta cuando le llega hondo
  s += `<path d="M${f(5 + lleno)} ${f(c - 4)} q${f(3.5 + lleno * 2.5)} 4.5 0.5 10" fill="none" stroke="${linea}" stroke-width="0.6" opacity="${f(0.22 + lleno * 0.4)}" stroke-linecap="round"/>`;
  // el pelo de atrás, encima de la nuca
  s += `<path d="M-42 -42 L-2 -42 C-10 -34 -16 -20 -17.6 -6 C-19 8 -24 26 -28 42 L-42 42Z" fill="${o.pelo}"/>`;
  s += `<path d="M-26 -36 C-30 -18 -31 4 -34 30" fill="none" stroke="${luz}" stroke-width="1.1" stroke-linecap="round" opacity="0.7"/>`;
  // el rubor
  s += `<ellipse cx="4" cy="-2.5" rx="9" ry="5.2" fill="url(#${o.id}r)"/>`;
  for (let i = 0; i < 3; i++) s += `<path d="M${f(1.5 + i * 2.8)} -4.4 l-1.3 3.6" stroke="#e0606e" stroke-width="0.5" opacity="0.6" stroke-linecap="round"/>`;
  // el ojo de perfil: una cuña con la pestaña gruesa arriba; lo mira a él y se entrecierra
  s += `<g transform="translate(1.6 -1.2)"><g transform="translate(8.5 -12.6) scale(1 ${f(1 - cierra)}) translate(-8.5 12.6)">` +
    `<path d="${ojo}" fill="#fff"/><g clip-path="url(#${o.id}o)">` +
    `<ellipse cx="10.6" cy="-13.8" rx="3" ry="4.7" fill="${o.ojos}"/><ellipse cx="10.9" cy="-12.4" rx="1.8" ry="2.6" fill="${mezclar(o.ojos, '#c98a55', 0.45)}"/>` +
    `<ellipse cx="10.8" cy="-14" rx="1" ry="1.5" fill="#1a0f0c"/><ellipse cx="11.5" cy="-16" rx="0.9" ry="1.2" fill="#fff"/><ellipse cx="9.8" cy="-11.2" rx="0.5" ry="0.6" fill="#fff" opacity="0.8"/>` +
    `<path d="M3 -17 L14 -17 L14 -20 L3 -20Z" fill="#231518" opacity="0.18"/></g>` +
    `<path d="M2.6 -10.6 C4 -19.6 11.6 -21 14 -16.8" fill="none" stroke="#231518" stroke-width="1.5" stroke-linecap="round"/>` +
    `<path d="M2.6 -10.6 l-1.7 -1.5 M3.2 -13 l-1.9 -1.1" stroke="#231518" stroke-width="0.8" stroke-linecap="round"/>` +
    `<path d="M5 -8.6 C8 -7.4 11 -7.6 13 -8.6" fill="none" stroke="${linea}" stroke-width="0.5" stroke-linecap="round"/></g></g>`;
  // la oreja, el mechón de adelante y el flequillo
  s += `<path d="M-14 -12 C-19.5 -14 -21 -4 -16.6 0.4 C-15 1.6 -13.6 0.4 -13.8 -1.4Z" fill="${o.pielElla}" stroke="${linea}" stroke-width="0.6"/>` +
    `<path d="M-15.4 -9 C-17.6 -8 -17.6 -4 -15.8 -2.4" fill="none" stroke="${linea}" stroke-width="0.5" stroke-linecap="round"/>`;
  s += `<path d="M-14 -42 C-7 -30 -6 -14 -7.6 0 C-8.4 9 -10 16 -12.4 22 C-13.4 10 -14.6 -6 -20 -24Z" fill="${o.pelo}"/>`;
  s += `<path d="${flequillo}" fill="${o.pelo}"/>`;
  s += `<path d="M-3 -40 C3 -37 7 -33 8.6 -27 M-11 -32 C-9 -22 -9 -10 -10.6 4" fill="none" stroke="${luz}" stroke-width="1" stroke-linecap="round"/>`;
  // los labios, llenos, estirados alrededor de él; con su brillo
  s += `<path d="M${f(L + 3.2)} ${f(c - a - 4.2)} C${f(L + 8.2)} ${f(c - a - 5.6)} ${f(L + 9.2)} ${f(c - a - 0.5)} ${f(L + 4.6)} ${f(c - a + 0.4)} C${f(L + 2.6)} ${f(c - a - 0.2)} ${f(L + 1.8)} ${f(c - a - 2.2)} ${f(L + 3.2)} ${f(c - a - 4.2)}Z" fill="${o.labios}"/>`;
  s += `<path d="M${f(L + 2.6)} ${f(c + a + 4.6)} C${f(L + 8.2)} ${f(c + a + 6.2)} ${f(L + 9.2)} ${f(c + a + 0.5)} ${f(L + 4.6)} ${f(c + a - 0.4)} C${f(L + 2.4)} ${f(c + a + 0.2)} ${f(L + 1.4)} ${f(c + a + 2.6)} ${f(L + 2.6)} ${f(c + a + 5)}Z" fill="${o.labios}"/>`;
  s += `<ellipse cx="${f(L + 6.2)}" cy="${f(c - a - 2.8)}" rx="1.2" ry="0.6" fill="#fff" opacity="0.65"/><ellipse cx="${f(L + 6.2)}" cy="${f(c + a + 3)}" rx="1.3" ry="0.65" fill="#fff" opacity="0.5"/>`;
  // lo mojado: él brilla donde ya pasó su boca
  if (dentro) s += `<path d="M${f(L + 8.4)} ${f(c - GRUESO / 2 + 1.6)} L${f(Math.min(38, L + 8 + h * 22))} ${f(c - GRUESO / 2 + 1.5)}" stroke="#fff" stroke-width="1" opacity="0.5" stroke-linecap="round"/>`;
  // la saliva o la leche: de la comisura, por la barbilla, hasta colgar y soltarse
  const barbilla: [number, number][] = [[L + 3, c + a + 4.4], [L + 1.8, c + a + 7.6], [L + 1.3, c + a + 10.8], [L - 0.6, c + a + 14.6]];
  if (leche) {
    s += `<ellipse cx="${f(L + 5.4)}" cy="${f(c - a + 0.5)}" rx="1.7" ry="1" fill="#fbfaf3"/><ellipse cx="${f(L + 5.4)}" cy="${f(c + a - 0.5)}" rx="1.9" ry="1.1" fill="#fbfaf3"/>`;
    s += escurrePorCamino(barbilla, { tipo: 'leche', grueso: 2.8, avance: 1, t: o.t, semilla: sem + 1, ritmo: 2.2, gota: 2, cuelga: 6, piso: 70 });
    s += escurrePorCamino([[L + 4.6, c + a + 5], [L + 4.2, c + a + 8], [L + 3.2, c + a + 11]], { tipo: 'leche', grueso: 2, avance: 1, t: o.t + 0.8, semilla: sem + 4, ritmo: 0, gota: 1.5, cuelga: 3, piso: 70 });
  } else if (dentro) {
    s += escurrePorCamino(barbilla, { tipo: 'agua', grueso: 2, avance: 1, t: o.t, semilla: sem + 2, ritmo: 2.8, gota: 1.4, cuelga: 2.4, piso: 70 });
  }
  // la lágrima cuando le llega hondo
  if (lleno > 0.3) s += escurrePorCamino([[13.6, -9.4], [13.2, -6], [12.6, -2.6], [11.8, 0.6]], { tipo: 'agua', grueso: 1.5, avance: Math.min(1, (lleno - 0.3) * 2.2), t: o.t, semilla: sem + 9, ritmo: 0, gota: 1, cuelga: 1, piso: 70 });
  return s;
}
