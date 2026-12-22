/**
 * SU CARA DE CERCA (la mamada)
 * ============================
 * El acercamiento del lente de la mamada, en estilo plano (sin contornos): su cabeza de perfil con el
 * pelo lacio y el mechón en punta delante de la oreja, la ceja gruesa, el ojo entrecerrado, la nariz
 * chica, los labios coral, la quijada con su sombra en el cuello y el hombro. Con él afuera saca la
 * lengua; cuando entra, la boca se abre en cuña alrededor de él (lo que pasa de la comisura lo tapa
 * el cachete). Lo que escurre son gotas en lágrima: cuelgan, crecen y se sueltan.
 * Se dibuja en un cuadro de −40 a 40; quien lo usa pone el marco redondo.
 */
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

const CORAL = '#e8736a', LENGUA = '#f0907f', GRUESO = 11.4, LARGO = 46;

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
  // la boca: el labio de arriba casi no se mueve; la quijada baja lo que haga falta
  const a = dentro ? GRUESO / 2 : 4.4;
  const yU = 4.6, yL = yU + a * 2, cP = yU + a;
  const lleno = Math.max(0, (h - 0.4) / 0.6), cierra = o.corrida ? 0.8 : Math.min(0.5, lleno * 0.5);
  const sombra = mezclar(o.pielElla, '#c98f6f', 0.45), raya = mezclar(o.pielElla, '#a8684c', 0.6);
  const cara =
    `M8.3 -32 L17.5 -29 C19 -25 19.2 -20 18.9 -16 C18.6 -13.8 18 -12.6 18.3 -11 C19.5 -8 22.6 -5 22.2 -3.2 C21.9 -1.6 20.4 -0.8 19.2 -0.9 ` +
    `C19 0 19 1 19.2 1.8 C19.8 2.8 19.4 ${f(yU - 0.4)} 18.6 ${f(yU)} L9.6 ${f(cP)} L13.4 ${f(yL + 0.4)} ` +
    `C13 ${f(yL + 3)} 10.4 ${f(yL + 4.4)} 8 ${f(yL + 4.9)} C6.4 ${f(yL + 5.7)} 5 ${f(yL + 5.8)} 4 ${f(yL + 5.3)} ` +
    `C-1 ${f(yL + 3)} -8 ${f(11 + (yL - 16) * 0.5)} -12.5 6.9 L-14 -6 L-14 -32Z`;
  let s = `<defs><clipPath id="${o.id}v"><path d="M18.6 ${f(yU - 0.2)} L9.6 ${f(cP)} L13.4 ${f(yL + 0.4)} L13.4 50 L70 50 L70 -50 L18.6 -50Z"/></clipPath>` +
    `<clipPath id="${o.id}o"><path d="M5 -12.2 C8 -14.6 12 -14.8 15 -13 C13 -10.6 8 -10 5 -12.2Z"/></clipPath></defs>`;
  // el pelo del otro lado, detrás de la cara
  s += `<path d="M8.3 -32 C14 -33 20 -31 23 -25 C25.6 -19 25.6 -8 25 0 C24.5 12 24 26 22.7 44 L11 44 C12.5 26 13.5 12 14 0 L17 -29Z" fill="${o.pelo}"/>`;
  // el hombro y el cuello, con la sombra de la quijada
  s += `<path d="M-36 13 C-31 9 -25 7.6 -20 7 L-10 4 L6 ${f(yL + 5)} C2 ${f(yL + 9)} -4 ${f(yL + 12)} -4.5 ${f(yL + 14)} C-3 ${f(yL + 18)} -1 39 0 44 L-36 44Z" fill="${o.pielElla}"/>`;
  s += `<path d="M-12.5 6.9 C-8 ${f(11 + (yL - 16) * 0.5)} -1 ${f(yL + 3)} 4 ${f(yL + 5.3)} L-4.4 ${f(yL + 7)} C-7 ${f(yL + 2)} -10 13 -12.5 6.9Z" fill="${sombra}"/>`;
  s += `<path d="M-29 26 C-20 25 -13 27 -12 33 C-11.6 36 -11.2 38 -10.8 41" fill="none" stroke="${raya}" stroke-width="0.5" stroke-linecap="round"/>`;
  // su cara
  s += `<path d="${cara}" fill="${o.pielElla}"/>`;
  // la boca por dentro, en la cuña
  s += `<path d="M18.6 ${f(yU)} L9.6 ${f(cP)} L13.4 ${f(yL + 0.4)}Z" fill="#7a2a36"/>`;
  if (!dentro) s += `<path d="M14.2 ${f(yU + 1.9)} L18.2 ${f(yU + 0.3)} L17.6 ${f(yU + 1.7)} Z" fill="#fff"/>`;
  if (dentro) s += `<path d="M9.6 ${f(cP)} L13.4 ${f(yL + 0.4)} C14.6 ${f(yL + 1)} 16 ${f(yL + 0.8)} 16.6 ${f(yL - 0.4)} L16.6 ${f(cP)}Z" fill="${LENGUA}"/>`;
  // él: plano, el glande coral y el tronco; lo que pasa de la comisura lo tapa el cachete
  const tip = 20.5 - h * 14, xb = tip + 9.5, r = GRUESO / 2;
  const tronco = mezclar(o.piel, '#d98f6a', 0.35), glande = mezclar(o.piel, '#f07f78', 0.62);
  s += `<g clip-path="url(#${o.id}v)"><g transform="rotate(-4 12 ${f(cP)})">` +
    `<path d="M${f(xb - 0.5)} ${f(cP - r)} L${f(tip + LARGO)} ${f(cP - r)} L${f(tip + LARGO)} ${f(cP + r)} L${f(xb - 0.5)} ${f(cP + r)}Z" fill="${tronco}"/>` +
    `<path d="M${f(xb)} ${f(cP + r * 0.45)} L${f(tip + LARGO)} ${f(cP + r * 0.45)} L${f(tip + LARGO)} ${f(cP + r)} L${f(xb)} ${f(cP + r)}Z" fill="${mezclar(tronco, '#8a4a34', 0.22)}"/>` +
    `<path d="M${f(tip + LARGO - 1.5)} -50 L80 -50 L80 50 L${f(tip + LARGO - 1.5)} 50Z" fill="${o.piel}"/>` +
    `<path d="M${f(xb)} ${f(cP - r - 0.5)} C${f(xb - 4.5)} ${f(cP - r - 0.6)} ${f(tip + 0.6)} ${f(cP - r * 0.8)} ${f(tip)} ${f(cP + 0.4)} C${f(tip + 0.6)} ${f(cP + r * 0.85)} ${f(xb - 4.5)} ${f(cP + r + 0.6)} ${f(xb)} ${f(cP + r + 0.5)} C${f(xb + 1.2)} ${f(cP + r * 0.4)} ${f(xb + 1.2)} ${f(cP - r * 0.4)} ${f(xb)} ${f(cP - r - 0.5)}Z" fill="${glande}"/>` +
    `<path d="M${f(xb + 0.2)} ${f(cP - r - 0.3)} C${f(xb + 1.5)} ${f(cP - r * 0.4)} ${f(xb + 1.5)} ${f(cP + r * 0.4)} ${f(xb + 0.2)} ${f(cP + r + 0.3)}" fill="none" stroke="${mezclar(glande, '#8a3a34', 0.4)}" stroke-width="0.6"/>` +
    (leche || dentro ? `<path d="M${f(Math.max(xb + 2, 20))} ${f(cP - r + 1.5)} L${f(Math.min(38, 22 + h * 14))} ${f(cP - r + 1.5)}" stroke="#fff" stroke-width="0.9" stroke-linecap="round" opacity="0.4"/>` : '') +
    `</g></g>`;
  // la lengua: con él afuera cuelga larga; con él adentro asoma debajo
  if (!dentro) {
    s += `<path d="M10.4 ${f(yL - 2.8)} C13 ${f(yL - 3.2)} 15.6 ${f(yL - 2)} 16 ${f(yL + 0.6)} C16.4 ${f(yL + 4.6)} 15.6 ${f(yL + 8.4)} 14 ${f(yL + 9)} C12.2 ${f(yL + 9.4)} 11.4 ${f(yL + 5.6)} 11.6 ${f(yL + 1.6)} C11.6 ${f(yL)} 11 ${f(yL - 1.4)} 10.4 ${f(yL - 2.8)}Z" fill="${LENGUA}"/>` +
      `<path d="M12.6 ${f(yL - 1.6)} C14 ${f(yL + 1)} 14.2 ${f(yL + 4.6)} 13.8 ${f(yL + 7.4)}" fill="none" stroke="${CORAL}" stroke-width="0.5" stroke-linecap="round"/>`;
  }
  // los labios coral: el de arriba montado sobre él, el de abajo en la orilla de la quijada
  s += `<path d="M19.2 1.8 C19.9 3 19.5 ${f(yU + 0.1)} 18.5 ${f(yU + 0.3)} C16.6 ${f(yU + 0.5)} 14.6 ${f(yU + 0.9)} 13.2 ${f(yU + 1.8)} C14.2 ${f(yU - 1.2)} 16.6 ${f(yU - 2.5)} 19.2 1.8Z" fill="${CORAL}"/>`;
  s += `<path d="M10.6 ${f(yL - 0.6)} C11.8 ${f(yL - 0.2)} 12.8 ${f(yL)} 13.6 ${f(yL + 0.3)} C13.6 ${f(yL + 1.8)} 12.6 ${f(yL + 2.6)} 11.4 ${f(yL + 2.2)} C10.6 ${f(yL + 1.8)} 10.2 ${f(yL + 0.6)} 10.6 ${f(yL - 0.6)}Z" fill="${CORAL}" opacity="${dentro ? 0 : 1}"/>`;
  // el rubor, redondo y plano
  s += `<circle cx="2.7" cy="-3.2" r="6.4" fill="#f58c84" opacity="0.6"/>`;
  // la nariz
  s += `<path d="M17.4 -2.2 q0.9 -1 1.8 -0.2" fill="none" stroke="${raya}" stroke-width="0.6" stroke-linecap="round"/>`;
  // el ojo entrecerrado: almendra, pestaña gruesa con su colita, el iris a medio tapar y el pliegue
  s += `<g transform="translate(10 -12.2) scale(1 ${f(1 - cierra)}) translate(-10 12.2)">` +
    `<path d="M5 -12.2 C8 -14.6 12 -14.8 15 -13 C13 -10.6 8 -10 5 -12.2Z" fill="#fff"/>` +
    `<g clip-path="url(#${o.id}o)"><circle cx="11.4" cy="-12.2" r="2.1" fill="${o.ojos}"/><circle cx="12" cy="-12.9" r="0.6" fill="#fff"/></g>` +
    `<path d="M3.6 -11.8 C7 -15.6 12.4 -15.8 15.4 -13.2 L16.6 -14.2 L15.6 -12.6 C12.6 -14.6 7.6 -14.2 3.6 -11.8Z" fill="#1d1216"/>` +
    `<path d="M6.4 -10.9 C9 -10 12 -10.2 14 -11.4" fill="none" stroke="${raya}" stroke-width="0.4" stroke-linecap="round"/></g>`;
  s += `<path d="M6.4 ${f(-15.6 + cierra)} C8.6 -16.9 11.4 -17 13.2 -16.2" fill="none" stroke="${raya}" stroke-width="0.45" stroke-linecap="round"/>`;
  // la ceja, gruesa y afilada
  s += `<path d="M3 ${f(-18 + cierra * 1.2)} C7 ${f(-21.8 + cierra)} 12 -22 16.2 -19.4 C12 -20.6 7.6 -20 3.4 ${f(-17.1 + cierra * 1.2)}Z" fill="#1d1216"/>`;
  // el pelo de este lado: de la raya baja pegado a la cara y termina en punta delante del cuello
  s += `<path d="M-44 -44 L30 -44 C26 -37 17 -33.4 8.3 -32 C2 -27 -4 -21 -6 -15 C-7.4 -10 -7.6 -6 -7.7 -5 C-9 2 -12 8 -16.2 12.3 L-28 3.2 C-28.6 16 -29.4 30 -30 44 L-44 44Z" fill="${o.pelo}"/>`;
  s += `<path d="M8.3 -32 C4.6 -27 1 -22.4 -3 -19.4" fill="none" stroke="${o.pelo}" stroke-width="0.6" stroke-linecap="round"/>`;
  // la oreja, asomando entre el pelo
  s += `<g transform="rotate(-8 -16.7 -9.6)"><ellipse cx="-16.7" cy="-9.6" rx="3.8" ry="6.2" fill="${o.pielElla}"/><path d="M-17.6 -13.4 C-14.6 -13 -14 -8 -15.6 -5.4 C-17.6 -6.4 -18.6 -10.6 -17.6 -13.4Z" fill="${sombra}"/></g>`;
  // la lágrima cuando le llega hondo
  if (lleno > 0.3) s += lagrima(14.6, -11.2, 5, 0.7, o.t, 3.1, sem, '#cfe9ff', 0.9);
  // lo que escurre: saliva mientras se la mama; leche cuando él se vino
  const col = leche ? '#ffffff' : '#eaf4fb', op = leche ? 1 : 0.8;
  if (leche) {
    // lo blanco embarrado debajo del labio y de él, de donde cuelgan las gotas
    s += `<path d="M8.6 ${f(yL + 3.2)} C11 ${f(yL + 2.6)} 13 ${f(yL + 1)} 14.5 ${f(yL + 0.3)} L19.6 ${f(yL - 0.2)} C20 ${f(yL + 0.8)} 19.4 ${f(yL + 1.1)} 18.6 ${f(yL + 1.1)} L15 ${f(yL + 1.4)} C13.4 ${f(yL + 2.2)} 11.4 ${f(yL + 4.2)} 9 ${f(yL + 4.6)} C8.2 ${f(yL + 4.6)} 8 ${f(yL + 3.6)} 8.6 ${f(yL + 3.2)}Z" fill="#fff"/>`;
    s += `<ellipse cx="5.6" cy="${f(yL + 5.4)}" rx="1.6" ry="0.8" fill="#fff"/>`;
    s += lagrima(5.8, yL + 5.4, 11, 1, o.t, 2.6, sem, col, op);
    s += lagrima(9.6, yL + 4.2, 7.5, 0.95, o.t, 2.1, sem + 0.37, col, op);
    s += lagrima(13, yL + 2.4, 5, 0.8, o.t, 3.3, sem + 0.52, col, op);
    s += lagrima(15.8, yL + 1.2, 8.5, 1, o.t, 2.9, sem + 0.61, col, op);
    s += lagrima(18.8, yL + 0.9, 4.6, 0.8, o.t, 1.8, sem + 0.83, col, op);
  } else if (dentro) {
    s += lagrima(5.8, yL + 5.6, 6, 0.75, o.t, 2.6, sem, col, op);
    s += lagrima(13.6, yL + 0.8, 4.5, 0.7, o.t, 2.1, sem + 0.37, col, op);
  }
  return s;
}
