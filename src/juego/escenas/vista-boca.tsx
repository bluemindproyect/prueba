'use client';

import { mezclar, vergaDeLado } from '../cuerpo3d/verga-2d';
import { ACTO_EN_ESCENA } from '../datos/textos-pantalla-sistemas';

/**
 * LA BOCA POR DENTRO
 * ==================
 * Un lente con su cara de cerca y de perfil en la mamada: el ojo, el rubor, los labios estirados
 * alrededor de él, la saliva en la barbilla. Él entra por la derecha según lo hondo (lo que entró lo
 * tapa su cara) y cuando se viene se le sale por las comisuras.
 */

const f = (n: number): string => n.toFixed(1);
/** «Azar» fijo: mismo número de entrada, mismo resultado (0 a 1). */
const azar = (n: number): number => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

interface Props {
  /** 0 a 1: cuánto le entró */
  hondo: number;
  /** el color de la piel de él y de ella */
  piel: string;
  pielElla: string;
  /** el color de sus labios */
  labios: string;
  /** el color de su pelo */
  pelo: string;
  /** él se está viniendo en su boca */
  corrida: boolean;
  /** ya se vino: le queda blanco adentro y le escurre */
  queda: boolean;
}

const R = 40;
/** dónde están los labios y cuánto mide él en el lente */
const LABIOS = 21;
const LARGO = 46;
const GRUESO = 10.5;

export function BocaPorDentro({ hondo, piel, pielElla, labios, pelo, corrida, queda }: Props) {
  const h = Math.max(0, Math.min(1, hondo));
  const t = Date.now() / 1000;
  const dentro = h > 0.02;
  // él se desliza: entre más hondo, menos queda afuera; lo que entró lo tapa su cara
  const raiz = LABIOS + 3 + (1 - h) * (LARGO - 8) + 6;
  const abre = dentro ? GRUESO / 2 + 0.6 : 1.2;
  const borde = mezclar(piel, '#5a3020', 0.4), linea = mezclar(pielElla, '#7a4a3a', 0.55);
  // cuando le llega hondo se le llenan los cachetes y entrecierra los ojos
  const lleno = Math.max(0, (h - 0.35) / 0.65), cierra = corrida ? 1 : Math.min(1, lleno * 0.8);
  const gota = (x: number, y: number, n: number, color: string, per: number) => { const k = Math.floor(t / per + n), p = (t / per + n) % 1, lg = 5 + 9 * azar(k + n * 3); return <path key={`${n}${color}`} d={`M${f(x)} ${f(y)} q${f((azar(k) - 0.5) * 2.4)} ${f(lg * p * 0.5)} ${f((azar(k + 1) - 0.5) * 2)} ${f(lg * p)}`} fill="none" stroke={color} strokeWidth={f(1.5 - p * 0.6)} strokeLinecap="round" opacity={f(0.95 - p * 0.4)} />; };
  return (
    <g pointerEvents="none" aria-label={ACTO_EN_ESCENA.etiquetaBoca}>
      <defs>
        <clipPath id="bcLente"><circle r={R} /></clipPath>
        <radialGradient id="bcVidrio"><stop offset="0.78" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.4" /></radialGradient>
      </defs>
      <circle r={R + 1.6} fill="#0f0a14" stroke="#7fe3ff" strokeWidth="1.4" />
      <g clipPath="url(#bcLente)">
        <rect x={-R} y={-R} width={R * 2} height={R * 2} fill="#2a2f45" />
        {/* él: lo que queda afuera de su boca */}
        <g transform={`translate(${f(raiz)} 0.4) scale(-1 1)`} dangerouslySetInnerHTML={{ __html: vergaDeLado(LARGO, GRUESO, piel, borde, false) }} />
        {dentro && <path d={`M${LABIOS + 5} ${f(-GRUESO / 2 + 1.4)} L${f(Math.min(38, raiz - 6))} ${f(-GRUESO / 2 + 1.2)}`} stroke="#fff" strokeWidth="0.9" opacity="0.45" strokeLinecap="round" />}
        {/* su pelo de atrás */}
        <path d="M-40 -40 L18 -40 C6 -30 -6 -14 -10 6 C-12 20 -14 32 -12 40 L-40 40Z" fill={pelo} />
        {/* su cara de perfil: frente, nariz, los labios adelantados que lo rodean, barbilla y cuello */}
        <path d={`M-22 -40 L12 -40 C17 -32 18.5 -25 19.5 -20 C21 -17 25.5 -14 26.5 -11 C27 -8.6 23.5 -7.6 21.6 -7.2 C${LABIOS + 1} ${f(-abre - 6)} ${LABIOS + 4.6} ${f(-abre - 4.4)} ${LABIOS + 4.4} ${f(-abre - 0.4)} L${LABIOS + 4.4} ${f(abre + 0.6)} C${LABIOS + 4.6} ${f(abre + 4.6)} ${LABIOS} ${f(abre + 6)} ${LABIOS - 0.4} ${f(abre + 9)} C${LABIOS + 1} ${f(abre + 13)} ${LABIOS - 3} ${f(abre + 17)} 10 ${f(abre + 17.4)} C2 ${f(abre + 17)} -4 ${f(abre + 14)} -8 ${f(abre + 16)} L-9 40 L-30 40 C-26 10 -26 -20 -22 -40Z`} fill={pielElla} stroke={linea} strokeWidth="0.7" strokeLinejoin="round" />
        {/* el cachete: se hunde al chupar y se abulta cuando le llega hondo */}
        <path d={`M8 ${f(2 - lleno * 2)} q${f(4 + lleno * 2)} ${f(3 + lleno * 3)} ${f(1)} ${f(9 + lleno * 2)}`} fill="none" stroke={linea} strokeWidth="0.7" opacity="0.55" strokeLinecap="round" />
        {/* el rubor, con sus rayitas */}
        <ellipse cx="6" cy="-7" rx="8.5" ry="4.6" fill="#ee7f86" opacity="0.5" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${2.5 + i * 3.4} -9.4 l-1.6 4.6`} stroke="#d85f6c" strokeWidth="0.6" opacity="0.7" strokeLinecap="round" />)}
        {/* el ojo, grande: lo mira hacia arriba; se entrecierra cuando le llega hondo */}
        <g transform={`translate(11 -20.5) scale(1 ${f(1 - cierra * 0.7)})`}>
          <path d="M-5 0 C-3.6 -5 3.6 -5.4 5.6 -1 C3.6 3.6 -3.4 3.8 -5 0Z" fill="#fff" />
          <ellipse cx="1.2" cy="-0.9" rx="2.9" ry="3.3" fill="#3a2418" />
          <ellipse cx="2.1" cy="-2" rx="0.9" ry="1.1" fill="#fff" />
          <path d="M-5.4 -0.6 C-3.6 -5.6 3.8 -6 6.2 -1.4" fill="none" stroke="#2a1a18" strokeWidth="1.3" strokeLinecap="round" />
        </g>
        <path d={`M5.5 ${f(-28.5 + cierra * 1.2)} q5 ${f(-2.6 + cierra * 2)} 10.5 -0.4`} fill="none" stroke={pelo} strokeWidth="1.1" strokeLinecap="round" />
        {/* la oreja y el pelo de adelante */}
        <ellipse cx="-13" cy="-12" rx="3.4" ry="5" fill={pielElla} stroke={linea} strokeWidth="0.6" />
        <path d="M-24 -40 L16 -40 C12 -33 5 -30 2 -24 C0 -14 -2 -4 -6 4 C-8 -8 -12 -22 -24 -40Z" fill={pelo} />
        <path d="M-6 -40 C-2 -30 -10 -8 -16 14 C-20 26 -24 34 -22 40 L-40 40 L-40 -40Z" fill={pelo} />
        {/* los labios, estirados alrededor de él */}
        <path d={`M${LABIOS + 1} ${f(-abre - 3.6)} C${LABIOS + 4.6} ${f(-abre - 4.6)} ${LABIOS + 6.4} ${f(-abre - 1.6)} ${LABIOS + 4.6} ${f(-abre + 0.5)} C${LABIOS + 3} ${f(-abre + 0.3)} ${LABIOS + 1.4} ${f(-abre - 1)} ${LABIOS + 1} ${f(-abre - 3.6)}Z`} fill={labios} />
        <path d={`M${LABIOS + 0.6} ${f(abre + 4)} C${LABIOS + 4.6} ${f(abre + 5.4)} ${LABIOS + 6.6} ${f(abre + 1.8)} ${LABIOS + 4.6} ${f(abre - 0.3)} C${LABIOS + 3} ${f(abre - 0.1)} ${LABIOS + 1.2} ${f(abre + 1.4)} ${LABIOS + 0.6} ${f(abre + 4)}Z`} fill={labios} />
        <ellipse cx={LABIOS + 4.2} cy={f(-abre - 2)} rx="1" ry="0.5" fill="#fff" opacity="0.55" />
        {/* la saliva que le escurre por la barbilla, y las lágrimas cuando le llega hondo */}
        {dentro && [0, 1].map((i) => gota(LABIOS + 2.4 - i * 2.6, abre + 4.5, i, '#e9f6ff', 1.7 + i * 0.6))}
        {lleno > 0.3 && gota(15.5, -17, 5, '#bfe4ff', 2.3)}
        {/* cuando se viene: se le sale por las comisuras y le chorrea la barbilla */}
        {(corrida || queda) && (
          <>
            <path d={`M${LABIOS + 4.4} ${f(-abre + 0.4)} q${f(1 + Math.sin(t * 3) * 0.6)} ${f(abre)} 0 ${f(abre * 2 - 0.6)}`} fill="none" stroke="#f6f3e6" strokeWidth="1.6" strokeLinecap="round" />
            {[0, 1, 2].map((i) => gota(LABIOS + 3.6 - i * 2.2, abre + 3.6, 7 + i, '#f6f3e6', 1.3 + i * 0.5))}
          </>
        )}
        <circle r={R} fill="url(#bcVidrio)" />
      </g>
      <text y={R + 13} textAnchor="middle" fontSize="7.5" fill="#7fe3ff" letterSpacing="1.6" fontWeight="700">
        {ACTO_EN_ESCENA.etiquetaBoca}
      </text>
    </g>
  );
}
