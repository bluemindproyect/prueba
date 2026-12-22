/**
 * SU CARA DE CERCA (la mamada)
 * ============================
 * El acercamiento del lente de la mamada. La cara (pelo, perfil, oreja, ojo, ceja, cuello y hombro)
 * son los trazos de `cara-de-cerca-trazos.ts`, sacados a medida de la ilustración de referencia.
 * Aquí se arma por capas y se mueve: él entra y sale por su boca (hasta el fondo queda como en la
 * ilustración), con él afuera ella saca la lengua, el ojo se entrecierra y lo que escurre son gotas
 * en lágrima que cuelgan, crecen y se sueltan.
 * Se dibuja en un cuadro de −40 a 40; quien lo usa pone el marco redondo.
 */
import { IRIS, LABIO, OJO_BLANCO, OJO_LINEAS, OJO_OSCURO, PELO, PELO_ATRAS, PIEL, SOMBRA } from './cara-de-cerca-trazos';
import { mezclar } from './verga-2d';

const f = (n: number): string => n.toFixed(1);
const suave = (v: number): number => { const x = Math.max(0, Math.min(1, v)); return x * x * (3 - 2 * x); };

export interface CaraDeCerca {
  /** para que los recortes no choquen con otros dibujos */
  id: string;
  /** 0 a 1: cuánto le entró */
  hondo: number;
  /** segundos: mueve las gotas */
  t: number;
  piel: string;
  pielElla: string;
  pelo: string;
  ojos: string;
  /** él se está viniendo en su boca */
  corrida: boolean;
  /** ya se vino: le queda blanco y le escurre */
  queda: boolean;
  /** desfasa las gotas para que no caigan siempre igual */
  semilla?: number;
}

const CORAL = '#d1725e', ROSA = '#f7977f';
/** cuánto se sale él (en medidas del lente) cuando apenas toca sus labios */
const SALE = 12.6;

/** Una gota en lágrima que cuelga de (x, y): cuello delgado y bola abajo; crece y se suelta. */
function lagrima(x: number, y: number, largoMax: number, w: number, t: number, periodo: number, fase: number, color: string, op: number): string {
  const p = (((t / periodo + fase) % 1) + 1) % 1, CUELGA = 0.72;
  const largo = p < CUELGA ? largoMax * (0.4 + 0.6 * suave(p / CUELGA)) : largoMax * (0.4 + 0.25 * (1 - suave((p - CUELGA) / 0.12)));
  const yb = y + largo - w;
  let s = `<path d="M${f(x - w * 0.45)} ${f(y)} C${f(x - w * 0.3)} ${f(y + largo * 0.5)} ${f(x - w)} ${f(yb - w * 1.3)} ${f(x - w)} ${f(yb)} A${f(w)} ${f(w)} 0 1 0 ${f(x + w)} ${f(yb)} C${f(x + w)} ${f(yb - w * 1.3)} ${f(x + w * 0.3)} ${f(y + largo * 0.5)} ${f(x + w * 0.45)} ${f(y)}Z" fill="${color}" fill-opacity="${op}"/>`;
  if (p >= CUELGA) {
    // la gota suelta: cae cada vez más rápido y se alarga
    const q = (p - CUELGA) / (1 - CUELGA), yy = y + largoMax + 46 * q * q;
    s += `<path d="M${f(x)} ${f(yy - w * (1.6 + q * 2))} C${f(x + w * 0.5)} ${f(yy - w)} ${f(x + w)} ${f(yy - w * 0.4)} ${f(x + w)} ${f(yy)} A${f(w)} ${f(w)} 0 1 1 ${f(x - w)} ${f(yy)} C${f(x - w)} ${f(yy - w * 0.4)} ${f(x - w * 0.5)} ${f(yy - w)} ${f(x)} ${f(yy - w * (1.6 + q * 2))}Z" fill="${color}" fill-opacity="${op}"/>`;
  }
  return s;
}

export function caraDeCercaSvg(o: CaraDeCerca): string {
  const h = Math.max(0, Math.min(1, o.hondo));
  const dentro = h > 0.02, leche = o.corrida || o.queda, sem = (o.semilla ?? 0) * 0.137;
  const lleno = Math.max(0, (h - 0.4) / 0.6), cierra = o.corrida ? 0.8 : Math.min(0.45, lleno * 0.45);
  const sombra = mezclar(o.pielElla, '#c98f6f', 0.45), raya = mezclar(o.pielElla, '#a8684c', 0.55);
  const tronco = mezclar(o.piel, '#d98f6a', 0.35), glande = mezclar(o.piel, '#f07f78', 0.62);
  const sale = (1 - h) * SALE;
  const p = (d: string, fill: string, mas = ''): string => `<path d="${d}" fill="${fill}" fill-rule="evenodd"${mas}/>`;
  // el pelo del otro lado, detrás de todo
  let s = p(PELO_ATRAS, o.pelo);
  // la boca por dentro (se ve por el hueco de la cara cuando él no la llena)
  s += `<path d="M19.6 3.4 C14 2.6 8.4 4.4 7.6 9.4 C7.8 13.4 9.4 17.4 12.6 19 C15.4 19 17.6 17 19.6 14.8Z" fill="#7a2a36"/>`;
  if (!dentro) s += `<path d="M13.6 5.6 L18.6 3.9 L18 5.4 L14.4 6.6Z" fill="#fff"/>`;
  // él: entra y sale por su eje; hasta el fondo queda como en la ilustración
  s += `<g transform="translate(${f(sale)} 0)"><path d="M19.8 3.8 L70 3.8 L70 14 L19.8 14Z" fill="${tronco}"/>` +
    `<path d="M20.4 11.8 L70 11.8 L70 14 L20.4 14Z" fill="${mezclar(tronco, '#8a4a34', 0.2)}"/>` +
    `<path d="M20.3 3.3 C15 2.9 9 4.4 8.3 9.2 C9 13.6 15 15.2 20.3 14.6 C21.3 11 21.3 7 20.3 3.3Z" fill="${glande}"/>` +
    `<path d="M20.4 3.5 C21.4 7 21.4 11 20.4 14.4" fill="none" stroke="${mezclar(glande, '#8a3a34', 0.4)}" stroke-width="0.5"/>` +
    (dentro || leche ? `<path d="M23 5.2 L${f(31 + h * 6)} 5.2" stroke="#fff" stroke-width="0.8" stroke-linecap="round" opacity="0.4"/>` : '') + `</g>`;
  // su cara, la sombra del cuello y de la oreja, y el pelo
  s += p(PIEL, o.pielElla) + p(SOMBRA, sombra) + p(PELO, o.pelo);
  // el ojo: se entrecierra cuando le llega hondo
  s += `<g transform="translate(10.7 -12.4) scale(1 ${f(1 - cierra)}) translate(-10.7 12.4)">${p(OJO_BLANCO, '#fff')}${p(IRIS, o.ojos)}${p(OJO_LINEAS, raya)}${p(OJO_OSCURO, '#1d1216')}</g>`;
  // el labio de arriba, montado sobre él
  s += p(LABIO, CORAL);
  // la lengua: con él adentro asoma por debajo; con él afuera cuelga larga
  if (dentro) s += `<path d="M9.6 13.6 C11.4 14.8 13.6 15 15 14.4 C15.4 16.8 14.2 19 12.6 19.2 C10.8 19.2 9.4 16.6 9.6 13.6Z" fill="${ROSA}"/>`;
  else {
    s += `<path d="M9.4 12.6 C12 12 14.8 13.2 15.4 15.8 C16 19.8 15.4 23.8 13.8 24.6 C12 25.2 11 21.4 11 17.4 C11 15.6 10.2 14 9.4 12.6Z" fill="${ROSA}"/>` +
      `<path d="M12 14 C13.4 16.6 13.8 20 13.4 23" fill="none" stroke="${CORAL}" stroke-width="0.5" stroke-linecap="round"/>`;
  }
  // la lágrima cuando le llega hondo
  if (lleno > 0.3) s += lagrima(13.6, -10.4, 5, 0.65, o.t, 3.1, sem, '#cfe9ff', 0.9);
  // lo que escurre, donde escurre en la ilustración: saliva mientras se la mama; leche cuando él se vino
  if (leche && dentro) {
    s += `<path d="M8.6 15.2 C12 16.6 16 16.6 ${f(20 + sale * 0.4)} 15.4 L${f(20 + sale * 0.4)} 16.6 C16 18 12 18 8.6 16.8Z" fill="#fff"/>`;
    s += lagrima(6.5, 19.2, 14.2, 1.15, o.t, 2.7, sem, '#fff', 1);
    s += lagrima(10.4, 16, 10.6, 1, o.t, 2.2, sem + 0.37, '#fff', 1);
    s += lagrima(15.4, 16.6, 11.4, 1.2, o.t, 3.1, sem + 0.61, '#fff', 1);
    s += lagrima(19.3, 16.2, 6, 0.95, o.t, 1.9, sem + 0.83, '#fff', 1);
  } else if (leche) {
    s += `<path d="M11.4 19 C12.6 21 13.6 23 13.4 24.4 C12.4 24.8 11.6 22 11.4 19Z" fill="#fff"/>`;
    s += lagrima(12.4, 24, 9, 1.1, o.t, 2.6, sem, '#fff', 1);
    s += lagrima(14.3, 23.4, 5, 0.8, o.t, 1.9, sem + 0.4, '#fff', 1);
    s += lagrima(6.5, 19.2, 6, 0.8, o.t, 3.2, sem + 0.7, '#fff', 1);
  } else if (dentro) {
    s += lagrima(6.5, 19.2, 7, 0.8, o.t, 2.7, sem, '#eaf4fb', 0.85);
    s += lagrima(14.6, 16.4, 5.5, 0.75, o.t, 2.2, sem + 0.37, '#eaf4fb', 0.85);
  }
  return s;
}
