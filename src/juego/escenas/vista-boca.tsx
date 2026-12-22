'use client';

import { mezclar, vergaDeLado } from '../cuerpo3d/verga-2d';
import { ACTO_EN_ESCENA } from '../datos/textos-pantalla-sistemas';

/**
 * LA BOCA POR DENTRO
 * ==================
 * Un lente como el de rayos X, pero sobre su cara de perfil en la mamada: a través de ella se ven los labios, los
 * dientes, el paladar, la lengua, la campanilla y la garganta. Él entra por la derecha según lo hondo;
 * la lengua se aplasta y lo lame, y cuando se viene se le llena y se lo traga.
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
  const punta = LABIOS - 4 - h * 40;
  const raiz = punta + LARGO;
  const dentro = h > 0.02;
  // la boca se abre lo que él ocupa; sin él, apenas
  const abre = dentro ? GRUESO / 2 + 1.2 : 2.2;
  const carne = '#c8475c', fondo = '#7a1f33', encia = '#e58a96', lengua = '#e8707f';
  const borde = mezclar(piel, '#5a3020', 0.4);
  // la lengua: aplastada debajo de él, con la punta que sube y lame
  const lame = Math.sin(t * 5.2) * 1.4 + Math.sin(t * 2.3) * 0.8;
  const yL = abre + 0.6;
  const lenguaD = `M-20 ${f(yL + 9)} C-18 ${f(yL + 1)} -8 ${f(yL - 0.4)} 4 ${f(yL)} C10 ${f(yL + 0.2)} ${f(15 + lame * 0.3)} ${f(yL - 1.2 - lame)} ${f(18 + lame * 0.4)} ${f(yL - 0.2 - lame)} C${f(20 + lame * 0.4)} ${f(yL + 2)} 14 ${f(yL + 7)} 4 ${f(yL + 9.5)} C-6 ${f(yL + 12)} -16 ${f(yL + 13)} -20 ${f(yL + 9)}Z`;
  // la garganta: baja hacia atrás; se abre cuando él llega al fondo
  const traga = h > 0.55 ? (h - 0.55) / 0.45 : 0;
  const gA = 4.2 + traga * 2.2;
  return (
    <g pointerEvents="none" aria-label={ACTO_EN_ESCENA.etiquetaBoca}>
      <defs>
        <clipPath id="bcLente"><circle r={R} /></clipPath>
        <radialGradient id="bcVidrio"><stop offset="0.72" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.5" /></radialGradient>
        <linearGradient id="bcCav" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor={carne} /><stop offset="1" stopColor={fondo} /></linearGradient>
      </defs>
      <circle r={R + 1.6} fill="#0f0a14" stroke="#7fe3ff" strokeWidth="1.4" />
      <g clipPath="url(#bcLente)">
        {/* su cara de perfil, como en una radiografía: la piel, el pelo, el ojo y la nariz; la boca se ve a través */}
        <rect x={-R} y={-R} width={R * 2} height={R * 2} fill="#16101c" />
        <path d={`M-40 -40 L13 -40 C18 -31 19.5 -24 20.5 -19 C22 -16 27 -13.5 28.5 -10.5 C29 -8 25 -7 22.6 -6.6 L${LABIOS + 1.6} ${f(-abre - 4)} L${LABIOS + 1.6} ${f(abre + 4.4)} C${LABIOS - 1} ${f(abre + 8)} ${LABIOS + 1.5} ${f(abre + 11)} ${LABIOS} ${f(abre + 15)} C${LABIOS - 2} ${f(abre + 21)} 12 ${f(abre + 22)} 6 ${f(abre + 21)} C-2 ${f(abre + 19.5)} -8 ${f(abre + 18)} -11 ${f(abre + 20)} L-12 40 L-40 40Z`} fill={pielElla} stroke={mezclar(pielElla, '#7a4a3a', 0.5)} strokeWidth="0.7" strokeLinejoin="round" />
        <ellipse cx="6" cy="-9" rx="6.5" ry="4" fill="#ee7f86" opacity="0.4" />
        <path d="M9.5 -24.5 q3.6 -2.6 7.4 -0.6" fill="none" stroke={pelo} strokeWidth="1.1" strokeLinecap="round" />
        <path d={corrida ? 'M9.5 -19.5 q3.4 2.6 7 0.2' : 'M9.5 -19.8 q3.5 -3.2 7 0 q-3.5 2.6 -7 0Z'} fill={corrida ? 'none' : '#3a2418'} stroke="#3a2418" strokeWidth="0.9" strokeLinecap="round" />
        <path d="M-40 -40 L15 -40 C9 -36 2 -33 -4 -24 C-11 -12 -17 6 -18 40 L-40 40Z" fill={pelo} opacity="0.55" />
        <path d="M2 -40 C6 -32 5 -20 3 -8" fill="none" stroke={pelo} strokeWidth="2.6" strokeLinecap="round" opacity="0.5" />
        {/* el hueco de la boca y la garganta que baja */}
        <path d={`M${LABIOS} ${f(-abre - 1)} C8 ${f(-abre - 4.5)} -10 ${f(-abre - 5)} -20 ${f(-abre - 2)} C-27 ${f(-abre + 1)} -29 8 -29 ${f(12)} L-31 44 L${f(-31 + gA * 2)} 44 L${f(-29 + gA * 2)} 14 C${f(-28 + gA * 2)} ${f(yL + 6)} -22 ${f(yL + 9)} -18 ${f(yL + 8)} L${LABIOS} ${f(abre + 1)}Z`} fill="url(#bcCav)" />
        {/* el paladar arrugado y la campanilla */}
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${12 - i * 6} ${f(-abre - 2.6 - Math.sin(i * 0.8) * 1.2)} q-2 1.4 -4 0.2`} fill="none" stroke={encia} strokeWidth="0.7" opacity="0.6" strokeLinecap="round" />)}
        <path d={`M-18 ${f(-abre - 3)} q-3 ${f(3 + traga * -2)} -1.2 ${f(6 - traga * 3)} q2 -0.6 2.4 -5.4Z`} fill={encia} />
        {/* la lengua */}
        <path d={lenguaD} fill={lengua} stroke="#b94a5c" strokeWidth="0.5" />
        <path d={`M-12 ${f(yL + 2.2)} C-4 ${f(yL + 1.2)} 6 ${f(yL + 1.4)} 13 ${f(yL + 0.8 - lame * 0.6)}`} fill="none" stroke="#fff" strokeWidth="0.7" opacity="0.4" strokeLinecap="round" />
        {/* él */}
        <g transform={`translate(${f(raiz)} ${f(-0.6)}) scale(-1 1)`} dangerouslySetInnerHTML={{ __html: vergaDeLado(LARGO, GRUESO, piel, borde, true) }} />
        {/* la saliva: hilos entre él y la lengua, y lo que le escurre por la barbilla */}
        {dentro && [0, 1, 2].map((i) => { const x = punta + 6 + i * 7 + azar(i) * 3; return x < LABIOS - 1 ? <path key={i} d={`M${f(x)} ${f(GRUESO / 2 - 0.4)} q${f(Math.sin(t * 3 + i) * 0.8)} ${f(1.2)} 0 ${f(yL - GRUESO / 2 + 1)}`} fill="none" stroke="#e9f6ff" strokeWidth="0.5" opacity="0.7" /> : null; })}
        {/* las encías y los dientes, arriba y abajo */}
        <path d={`M${LABIOS - 1} ${f(-abre - 3.4)} q-5 -1.6 -10 -0.6 l0 2 q5 -0.8 10 0.4Z`} fill={encia} />
        <path d={`M${LABIOS - 1} ${f(abre + 3.6)} q-5 1.6 -9 0.8 l0 -2 q4.6 0.6 9 -0.6Z`} fill={encia} />
        {[0, 1, 2, 3].map((i) => <rect key={`a${i}`} x={f(LABIOS - 3.6 - i * 2.5)} y={f(-abre - 2.2)} width="2.2" height={f(i === 0 ? 3.2 : 2.6)} rx="0.9" fill="#fbf8f0" stroke="#d9cfbf" strokeWidth="0.25" />)}
        {[0, 1, 2, 3].map((i) => <rect key={`b${i}`} x={f(LABIOS - 3.4 - i * 2.3)} y={f(abre - 0.2)} width="2" height="2.4" rx="0.8" fill="#fbf8f0" stroke="#d9cfbf" strokeWidth="0.25" />)}
        {/* los labios, abrazándolo */}
        <path d={`M${LABIOS - 1.5} ${f(-abre - 4.5)} C${LABIOS + 4} ${f(-abre - 6)} ${LABIOS + 6} ${f(-abre - 1.5)} ${LABIOS + 2.4} ${f(-abre + 0.6)} C${LABIOS} ${f(-abre + 0.4)} ${LABIOS - 1.5} ${f(-abre - 1.5)} ${LABIOS - 1.5} ${f(-abre - 4.5)}Z`} fill={labios} />
        <path d={`M${LABIOS - 1.5} ${f(abre + 5)} C${LABIOS + 4} ${f(abre + 7)} ${LABIOS + 6.4} ${f(abre + 1.8)} ${LABIOS + 2.4} ${f(abre - 0.4)} C${LABIOS} ${f(abre - 0.2)} ${LABIOS - 1.5} ${f(abre + 1.6)} ${LABIOS - 1.5} ${f(abre + 5)}Z`} fill={labios} />
        <ellipse cx={LABIOS + 3} cy={f(-abre - 2.6)} rx="1.1" ry="0.5" fill="#fff" opacity="0.5" />
        {/* cuando se viene: chorros disparejos hacia la garganta, se junta en la lengua y se lo traga */}
        {corrida && [0, 1, 2].map((i) => {
          const u = t / (0.4 + 0.08 * i) + i * 0.4, n = Math.floor(u), p = u % 1, lg = 8 + 12 * azar(n * 3 + i), dy = (azar(n * 7 + i) - 0.3) * 8;
          return <path key={i} d={`M${f(punta - 1 - lg * p * 0.3)} ${f(dy * p * 0.3)} Q${f(punta - 1 - lg * p * 0.7)} ${f(dy * p * 1.2)} ${f(punta - 1 - lg * p)} ${f(dy * p)}`} fill="none" stroke="#fff" strokeWidth={f((1.1 + 1.5 * azar(n + i * 5)) * (1 - p * 0.6))} strokeLinecap="round" opacity={f(1 - p * p)} />;
        })}
        {(corrida || queda) && (
          <>
            <path d={`M-18 ${f(yL + 1.5)} C-10 ${f(yL - 0.6 + Math.sin(t * 2) * 0.5)} 0 ${f(yL + 0.2)} ${f(8 + azar(3) * 4)} ${f(yL + 0.6)} C0 ${f(yL + 2.6)} -10 ${f(yL + 3.2 + Math.sin(t * 1.4) * 0.5)} -18 ${f(yL + 1.5)}Z`} fill="#f6f3e6" opacity="0.92" />
            {(() => { const p = (t / 1.5) % 1; return <ellipse cx={f(-29 + gA)} cy={f(14 + p * 30)} rx={f(1.6 + gA * 0.2)} ry={f(2.6 + p * 2)} fill="#f6f3e6" opacity={f(0.9 - p * 0.5)} />; })()}
            {queda && (() => { const n = Math.floor(t / 2.1), p = (t / 2.1) % 1, lg = 6 + 8 * azar(n); return <path d={`M${LABIOS + 2} ${f(abre + 3)} q${f(1 + azar(n + 2) * 2)} ${f(lg * p * 0.5)} ${f(azar(n + 4) * 1.5)} ${f(lg * p)}`} fill="none" stroke="#f6f3e6" strokeWidth={f(1.5 - p * 0.5)} strokeLinecap="round" opacity="0.9" />; })()}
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
