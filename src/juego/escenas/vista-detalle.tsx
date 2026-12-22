'use client';

import { useRef } from 'react';
import { embarrado, mezclar, troncoDeLado, vergaDeLado } from '../cuerpo3d/verga-2d';
import { ACTO_EN_ESCENA } from '../datos/textos-pantalla-sistemas';
import styles from '../juego-principal.module.css';

/**
 * EL DETALLE
 * ==========
 * Un recuadro, como viñeta, con la entrada de ella de cerca y desde afuera: los labios gorditos a
 * los lados, la verga de él que llega de abajo a la derecha y se mete según lo hondo (lo que entró
 * ya no se ve), los labios de adentro que la abrazan en la orilla, lo mojado, lo que escurre cuando
 * él ya se vino y lo de ella cuando se viene. Cuando la tiene toda adentro se le ven a él el vello
 * y los huevos pegados a ella.
 */

const f = (n: number): string => n.toFixed(1);

const W = 150;
const H = 110;
/** la entrada */
const O: readonly [number, number] = [68, 50];
/** hacia dónde sale la verga (de la entrada hacia él) */
const D = (() => {
  const x = 0.55, y = 0.83, l = Math.hypot(x, y);
  return [x / l, y / l] as const;
})();
const N = [-D[1], D[0]] as const;
/** lo largo de la verga en el recuadro y cuánto le cabe adentro */
const LARGO = 64;
const ADENTRO = 50;
const GRUESO = 22;
/** el acercamiento: el recuadro enseña solo la vulva y lo que la rodea, centrado un poco arriba de la entrada */
const ZOOM = 1.7;
const VISTA = `${f(O[0] - W / ZOOM / 2)} ${f(O[1] - 4 - H / ZOOM / 2)} ${f(W / ZOOM)} ${f(H / ZOOM)}`;

interface Props {
  /** 0 la punta en la entrada, 1 hasta el fondo */
  hondo: number;
  /** la piel de él y la de ella */
  piel: string;
  pielElla: string;
  pelo: string;
  /** cuántas veces se vino él adentro */
  leche: number;
  /** se está viniendo ahorita */
  espasmo: boolean;
  /** ella se está viniendo */
  ellaViene: boolean;
  /** cuántas veces se vino ella (lo mojado) */
  mojada: number;
  /** lo blanco de otro que se le embarra a él (0 a 1) */
  embarra: number;
}

export function Detalle({ hondo, piel, pielElla, leche, espasmo, ellaViene, mojada, embarra }: Props) {
  const h = Math.max(0, Math.min(1, hondo));
  const dentro = h > 0.03;
  // Con cada embestida los labios de adentro se meten con él (al entrar) o salen arrastrados (al sacarla).
  const antes = useRef(h);
  const tiraRef = useRef(0);
  const dh = h - antes.current;
  antes.current = h;
  tiraRef.current += (Math.max(-1, Math.min(1, dh * 40)) - tiraRef.current) * 0.35;
  const tira = dentro ? tiraRef.current : 0;
  // Cuando ella se viene, la entrada aprieta en pulsos.
  const late = ellaViene ? 0.5 + 0.5 * Math.sin(Date.now() / 60) : 0;
  const vis = LARGO - ADENTRO * h; // lo que queda afuera
  const raiz: [number, number] = [O[0] + D[0] * vis, O[1] + D[1] * vis];
  const ang = (Math.atan2(-D[1], -D[0]) * 180) / Math.PI;
  const r = GRUESO / 2;
  // la entrada: cerrada es una rendija; abierta abraza la verga (un poco más si apenas entra el glande)
  const abre = dentro ? (1 + 0.12 * Math.max(0, 1 - h / 0.3)) * (1 - 0.07 * late) : 0;
  const rx = dentro ? r * 0.96 * abre : 2.2;
  const ry = dentro ? r * 1.1 * abre : 13;
  const moja = Math.min(1, 0.35 + mojada * 0.25);
  const lleno = Math.min(1, leche * 0.34);
  const labio = mezclar(pielElla, '#e08a8a', 0.3 + moja * 0.15);
  // los labios de adentro se hinchan con lo mojada que está, y salen o se meten con él
  const hincha = moja * 1.6;
  const sale = dentro ? Math.max(0, -tira) : 0, mete = dentro ? Math.max(0, tira) : 0;
  const labioSombra = mezclar(pielElla, '#a0505a', 0.45);
  const adentroColor = '#d14a63';
  const tinta = '#6b3a36';
  // la orilla de atrás de la entrada (la que le queda encima a la verga): del lado contrario a él
  const orilla: string[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const px = Math.cos(a) * rx, py = Math.sin(a) * ry;
    if (px * D[0] + py * D[1] <= 0.5) orilla.push(`${f(O[0] + px)} ${f(O[1] + py)}`);
  }
  // el corte por donde entra: todo lo que pasa del lado de ella se esconde
  const lejos = 200;
  const corte = [
    [O[0] + N[0] * lejos, O[1] + N[1] * lejos],
    [O[0] + N[0] * lejos + D[0] * lejos, O[1] + N[1] * lejos + D[1] * lejos],
    [O[0] - N[0] * lejos + D[0] * lejos, O[1] - N[1] * lejos + D[1] * lejos],
    [O[0] - N[0] * lejos, O[1] - N[1] * lejos],
  ].map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');
  const baseEl: [number, number] = [O[0] + D[0] * (vis + 40), O[1] + D[1] * (vis + 40)];
  return (
    <svg viewBox={VISTA} aria-label={ACTO_EN_ESCENA.etiquetaDetalle} role="img" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="dtPiel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={mezclar(pielElla, '#ffffff', 0.25)} />
          <stop offset="1" stopColor={mezclar(pielElla, '#c98a7a', 0.3)} />
        </linearGradient>
        <radialGradient id="dtBulto" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor={mezclar(pielElla, '#ffffff', 0.35)} />
          <stop offset="1" stopColor={pielElla} />
        </radialGradient>
        <radialGradient id="dtMusloI" cx="0.35" cy="0.4" r="0.75">
          <stop offset="0" stopColor={mezclar(pielElla, '#ffffff', 0.38)} />
          <stop offset="0.7" stopColor={pielElla} />
          <stop offset="1" stopColor={mezclar(pielElla, '#c98a7a', 0.35)} />
        </radialGradient>
        <radialGradient id="dtMusloD" cx="0.65" cy="0.35" r="0.75">
          <stop offset="0" stopColor={mezclar(pielElla, '#ffffff', 0.35)} />
          <stop offset="0.7" stopColor={pielElla} />
          <stop offset="1" stopColor={mezclar(pielElla, '#c98a7a', 0.35)} />
        </radialGradient>
        {(['I', 'D'] as const).map((l) => (
          <linearGradient key={l} id={`dtLabio${l}`} x1={l === 'I' ? '0' : '1'} y1="0" x2={l === 'I' ? '1' : '0'} y2="0">
            <stop offset="0" stopColor={mezclar(pielElla, '#ffffff', 0.15)} />
            <stop offset="0.6" stopColor={mezclar(pielElla, '#e8a0a0', 0.3)} />
            <stop offset="1" stopColor={labio} />
          </linearGradient>
        ))}
        <linearGradient id="dtPetalo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e98592" />
          <stop offset="0.5" stopColor="#dc6c7c" />
          <stop offset="1" stopColor="#c9566a" />
        </linearGradient>
        <radialGradient id="dtHoyo" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor="#3e0814" />
          <stop offset="0.7" stopColor="#6e1426" />
          <stop offset="1" stopColor="#a82a40" />
        </radialGradient>
        <filter id="dtBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id="dtBlurS" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        {/* los reflejos: apenas difuminados, para que se vean mojados y no dibujados */}
        <filter id="dtBrillo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="0.35" />
        </filter>
        {/* texturas: el grano de la piel y los pliegues finitos de los labios de adentro */}
        <filter id="dtGrano" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.3 0 0 0 0 0.3 0 0 0 0 0.3 0 0 0 1.3 -0.55" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <filter id="dtPliegue" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.3 1.5" numOctaves="2" seed="9" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.25 0 0 0 0 0.25 0 0 0 0 0.25 0 0 0 1.5 -0.63" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <radialGradient id="dtEl" cx="0.3" cy="0.3" r="0.8">
          <stop offset="0" stopColor={mezclar(piel, '#ffffff', 0.18)} />
          <stop offset="0.75" stopColor={piel} />
          <stop offset="1" stopColor={mezclar(piel, '#5a3a3a', 0.25)} />
        </radialGradient>
        <radialGradient id="dtHuevo" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor={mezclar(piel, '#ffffff', 0.1)} />
          <stop offset="1" stopColor={mezclar(piel, '#7a4a44', 0.3)} />
        </radialGradient>
        {/* lo que se ve de la verga: de su lado y, por la entrada, lo que va entrando */}
        <clipPath id="dtCorte">
          <path d={`M${corte}Z`} />
          <ellipse cx={O[0]} cy={O[1]} rx={f(rx)} ry={f(ry)} />
        </clipPath>
        {/* el tronco redondo: oscuro en las orillas, claro arriba */}
        <linearGradient id="dtCil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1010" stopOpacity="0.45" />
          <stop offset="0.28" stopColor="#ffffff" stopOpacity="0.12" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="0.85" stopColor="#2a1010" stopOpacity="0.25" />
          <stop offset="1" stopColor="#2a1010" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      {/* ella: la piel, los muslos a los lados y el pliegue donde se juntan con la entrepierna */}
      <rect width={W} height={H} fill="url(#dtPiel)" />
      <ellipse cx={O[0]} cy={O[1] + 6} rx="34" ry="50" fill={mezclar(pielElla, '#d98b86', 0.3)} filter="url(#dtBlur)" opacity="0.75" />
      <path d="M-5 -5 L38 -5 C53 24 51 70 33 115 L-5 115 Z" fill="url(#dtMusloI)" />
      <path d="M155 -5 L101 -5 C87 22 89 70 113 115 L155 115 Z" fill="url(#dtMusloD)" />
      {/* la sombra suave del pliegue y la línea fina encima */}
      <path d="M38 -5 C53 24 51 70 33 115" fill="none" stroke={tinta} strokeWidth="7" opacity="0.22" filter="url(#dtBlur)" />
      <path d="M101 -5 C87 22 89 70 113 115" fill="none" stroke={tinta} strokeWidth="7" opacity="0.2" filter="url(#dtBlur)" />
      <path d="M38 -5 C53 24 51 70 33 115" fill="none" stroke={tinta} strokeWidth="0.6" opacity="0.3" strokeLinecap="round" />
      <path d="M101 -5 C87 22 89 70 113 115" fill="none" stroke={tinta} strokeWidth="0.6" opacity="0.28" strokeLinecap="round" />
      {/* el rubor y los brillos de la piel */}
      <ellipse cx="30" cy="66" rx="16" ry="11" fill="#f0848f" opacity="0.22" filter="url(#dtBlur)" />
      <ellipse cx="114" cy="60" rx="14" ry="10" fill="#f0848f" opacity="0.2" filter="url(#dtBlur)" />
      <ellipse cx="16" cy="26" rx="15" ry="6" fill="#fff" opacity="0.4" filter="url(#dtBlurS)" transform="rotate(-28 16 26)" />
      <ellipse cx="132" cy="20" rx="13" ry="5" fill="#fff" opacity="0.35" filter="url(#dtBlurS)" transform="rotate(26 132 20)" />
      <ellipse cx={O[0]} cy={O[1] - 38} rx="16" ry="6" fill="#fff" opacity="0.28" filter="url(#dtBlurS)" />
      {/* la sombra que hace la entrepierna alrededor de la entrada */}
      <ellipse cx={O[0]} cy={O[1] + 4} rx={f(rx + 16)} ry={f(ry + 24)} fill={tinta} opacity="0.16" filter="url(#dtBlur)" />
      {/* los labios de afuera, gorditos: piel por fuera, rosados por dentro */}
      {[-1, 1].map((sg) => {
        const d = `M${O[0]} ${O[1] - 30} C${O[0] + sg * (rx + 17)} ${O[1] - 27} ${O[0] + sg * (rx + 19)} ${O[1] + 19} ${O[0] + sg * 1} ${O[1] + 31} C${O[0] + sg * (rx + 5)} ${O[1] + 14} ${O[0] + sg * (rx + 4)} ${O[1] - 14} ${O[0]} ${O[1] - 30} Z`;
        return (
          <g key={sg}>
            <path d={d} fill={tinta} opacity="0.25" filter="url(#dtBlurS)" transform={`translate(${sg * 1.2} 1.5)`} />
            <path d={d} fill={`url(#dtLabio${sg < 0 ? 'I' : 'D'})`} />
            <path d={d} fill="#000" filter="url(#dtGrano)" opacity="0.12" />
            <path d={`M${O[0] + sg * 1} ${O[1] + 31} C${O[0] + sg * (rx + 5)} ${O[1] + 14} ${O[0] + sg * (rx + 4)} ${O[1] - 14} ${O[0]} ${O[1] - 30}`} fill="none" stroke={tinta} strokeWidth="2.4" opacity="0.22" filter="url(#dtBlurS)" />
            <ellipse cx={f(O[0] + sg * (rx + 11))} cy={O[1] - 10} rx="2" ry="5.5" fill="#fff" opacity={f(0.18 + moja * 0.12)} filter="url(#dtBlurS)" />
          </g>
        );
      })}
      {/* los labios de adentro: rosas, arrugaditos en la orilla, abiertos alrededor de la entrada */}
      {[-1, 1].map((sg) => {
        const x0 = O[0] + sg * 0.5, xa = O[0] + sg * (rx + 1.2), xb = O[0] + sg * (rx + 5.5 + hincha + sale * 2.2 - mete * 1.6);
        const d =
          `M${f(x0)} ${O[1] - 24} C${f(O[0] + sg * 4)} ${O[1] - 22} ${f(xb)} ${f(O[1] - ry * 0.8)} ${f(xb)} ${f(O[1] - ry * 0.3)} ` +
          `q${f(sg * 1.6)} 2.2 ${f(sg * 0.2)} 4.2 q${f(sg * 1.8)} 2.3 ${f(sg * 0.1)} 4.6 q${f(sg * 1.6)} 2.4 ${f(-sg * 0.4)} 4.6 ` +
          `C${f(xb - sg * 1)} ${f(O[1] + ry + 4)} ${f(O[0] + sg * 3)} ${O[1] + 24} ${f(x0)} ${O[1] + 26} ` +
          `C${f(xa)} ${f(O[1] + ry * 0.9)} ${f(xa)} ${f(O[1] - ry * 0.9)} ${f(x0)} ${O[1] - 24} Z`;
        return (
          <g key={sg}>
            <path d={d} fill="url(#dtPetalo)" stroke="#a8455a" strokeWidth="0.4" strokeOpacity="0.45" strokeLinejoin="round" />
            <path d={d} fill="#000" filter="url(#dtPliegue)" opacity="0.16" />
            <path d={`M${f(xb - sg * 1.4)} ${f(O[1] - ry * 0.55)} q${f(sg * 1.5)} 4.5 0 9.5 q${f(sg * 0.5)} -4.5 0 -9.5Z`} fill="#fff" opacity={f(0.25 + moja * 0.35)} filter="url(#dtBrillo)" />
          </g>
        );
      })}
      {/* el capuchón y el clítoris asomando */}
      <path d={`M${O[0] - 6} ${O[1] - 21} Q${O[0]} ${O[1] - 31} ${O[0] + 6} ${O[1] - 21} Q${O[0]} ${O[1] - 25} ${O[0] - 6} ${O[1] - 21} Z`} fill={mezclar(labio, '#ffffff', 0.1)} stroke={tinta} strokeWidth="0.4" strokeOpacity="0.3" opacity="0.9" />
      <ellipse cx={O[0]} cy={O[1] - 20} rx={f(2.1 + moja * 0.6)} ry={f(1.8 + moja * 0.5)} fill="#e0607a" />
      <circle cx={O[0] - 0.7} cy={O[1] - 20.8} r="0.55" fill="#fff" opacity="0.65" filter="url(#dtBrillo)" />
      {/* la entrada: el borde rosa que se estira y lo oscuro de adentro */}
      <ellipse cx={O[0]} cy={O[1]} rx={f(rx + 2.6)} ry={f(ry + 2.4)} fill="#d8606f" stroke="#a8455a" strokeWidth="0.4" strokeOpacity="0.5" />
      <ellipse cx={O[0]} cy={O[1]} rx={f(rx)} ry={f(ry)} fill="url(#dtHoyo)" />
      {!dentro && <path d={`M${O[0]} ${O[1] - ry + 2} L${O[0]} ${O[1] + ry - 2}`} stroke="#3e0a16" strokeWidth="1.2" strokeLinecap="round" />}
      {/* el perineo hacia abajo */}
      <path d={`M${O[0]} ${O[1] + 31} C${O[0] - 1} ${O[1] + 42} ${O[0] + 1} ${O[1] + 52} ${O[0]} ${O[1] + 64}`} fill="none" stroke={tinta} strokeWidth="0.7" opacity="0.45" />
      {/* lo mojado: gotitas y brillos en los labios */}
      {[[-1, -8, 2.6], [1, 3, 2.2], [-1, 13, 1.8], [1, -15, 1.6], [-1, 2, 1.4]].map(([sg, dy, t], i) => (
        <g key={i} opacity={f(0.35 + 0.55 * moja)}>
          <ellipse cx={f(O[0] + sg * (rx + 4.5))} cy={f(O[1] + dy)} rx={f(t * 0.25)} ry={f(t * 0.75)} fill="#fff" opacity="0.6" filter="url(#dtBrillo)" />
        </g>
      ))}
      {moja > 0.5 && <path d={`M${f(O[0] + 1)} ${f(O[1] + ry + 2)} q-1 ${f(6 * moja)} 0.6 ${f(12 * moja)}`} fill="none" stroke="#e8f4ff" strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />}
      {/* la verga: sale de él, abajo a la derecha, y se mete; lo que entró ya no se ve */}
      <g clipPath="url(#dtCorte)">
        <g transform={`translate(${f(raiz[0])} ${f(raiz[1])}) rotate(${f(ang)})`}>
          <g dangerouslySetInnerHTML={{ __html: vergaDeLado(LARGO, GRUESO, piel, mezclar(piel, '#3a2020', 0.4), false, 0) }} />
          {/* el tronco sigue hasta salir del recuadro y tapa la orilla de la raíz: así no se ve cortado
              (la base es más ancha que r: mide como 1.2 r arriba y abajo) */}
          <path d={`M-70 ${f(-r * 1.24)} L7 ${f(-r * 1.13)} L7 ${f(r * 1.17)} L-70 ${f(r * 1.22)}Z`} fill={piel} />
          <path d={`M-70 ${f(-r * 1.24)} L7 ${f(-r * 1.13)} M-70 ${f(r * 1.22)} L7 ${f(r * 1.17)}`} stroke={mezclar(piel, '#3a2020', 0.4)} strokeWidth="0.9" />
          {/* lo redondo: la sombra de las orillas y la luz de arriba, recortadas justo a la forma del tronco */}
          <clipPath id="dtTronco">
            <path d={troncoDeLado(LARGO, GRUESO)} />
            <path d={`M-70 ${f(-r * 1.24)} L7 ${f(-r * 1.13)} L7 ${f(r * 1.17)} L-70 ${f(r * 1.22)}Z`} />
          </clipPath>
          <rect x="-70" y={f(-r * 1.3)} width={f(LARGO + 70)} height={f(r * 2.6)} fill="url(#dtCil)" clipPath="url(#dtTronco)" />
        </g>
        {/* brillo mojado sobre el tronco */}
        <path d={`M${f(raiz[0] + N[0] * r * 0.45)} ${f(raiz[1] + N[1] * r * 0.45)} L${f(O[0] + N[0] * r * 0.45 + D[0] * 2)} ${f(O[1] + N[1] * r * 0.45 + D[1] * 2)}`} stroke="#fff" strokeWidth="0.9" strokeLinecap="round" strokeDasharray="9 4 3 5" opacity={f(0.15 + 0.3 * moja)} filter="url(#dtBrillo)" />
        {embarra > 0.01 && <g dangerouslySetInnerHTML={{ __html: embarrado([O[0], O[1]], raiz, GRUESO, embarra) }} />}
        {/* la sombra que le hacen los labios en la orilla */}
        {dentro && <ellipse cx={f(O[0] + D[0] * 4)} cy={f(O[1] + D[1] * 4)} rx={f(rx + 2)} ry={f(ry * 0.7)} fill={tinta} opacity="0.35" filter="url(#dtBlurS)" />}
      </g>
      {/* los labios de adentro que la abrazan del lado de ella */}
      {dentro && orilla.length > 1 && (
        <>
          <g transform={`translate(${f(D[0] * (sale * 2.4 - mete * 1.2))} ${f(D[1] * (sale * 2.4 - mete * 1.2))})`}>
            <path d={`M${orilla.join(' L')}`} fill="none" stroke="#a8455a" strokeWidth={f(2.6 + sale * 1.2)} strokeOpacity="0.3" filter="url(#dtBrillo)" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M${orilla.join(' L')}`} fill="none" stroke="#dc6c7c" strokeWidth={f(1.9 + sale * 1)} strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M${orilla.join(' L')}`} fill="none" stroke="#fff" strokeWidth="0.5" strokeLinecap="round" strokeDasharray="5 3 2 4" opacity={f(0.25 + moja * 0.3)} filter="url(#dtBrillo)" transform="translate(-0.6 -0.8)" />
          </g>
        </>
      )}
      {/* él ya se vino adentro: le sale blanco alrededor y escurre hacia abajo */}
      {lleno > 0 && (
        <>
          <ellipse cx={f(O[0] + D[0] * 1.5)} cy={f(O[1] + D[1] * 1.5)} rx={f(rx + 1.5)} ry={f(ry + 1.2)} fill="none" stroke="#fbfaf3" strokeWidth={f(1.4 + lleno * 2.2)} strokeDasharray={`${f(4 + lleno * 6)} 3`} opacity="0.9" />
          <path d={`M${f(O[0] - rx * 0.4)} ${f(O[1] + ry)} q-1.5 ${f(6 + lleno * 6)} 0.5 ${f(10 + lleno * 14)}`} fill="none" stroke="#fbfaf3" strokeWidth={f(1.6 + lleno * 1.4)} strokeLinecap="round" />
          <ellipse cx={f(O[0] - rx * 0.4 + 0.5)} cy={f(O[1] + ry + 11 + lleno * 14)} rx={f(1.6 + lleno)} ry={f(2.2 + lleno * 1.2)} fill="#fbfaf3" />
        </>
      )}
      {espasmo &&
        [0, 1, 2].map((i) => (
          <ellipse key={i} cx={f(O[0] - D[0] * 2)} cy={f(O[1] - D[1] * 2)} rx="3" ry="2.2" fill="#fff" className={styles.gotaDetalle} style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      {/* lo de ella cuando se viene: le sale por la orilla */}
      {ellaViene &&
        [-1, 1].flatMap((sg) =>
          [0, 1, 2].map((i) => (
            <ellipse key={`${sg}${i}`} cx={f(O[0] + sg * (rx + 2))} cy={f(O[1] + ry * 0.6)} rx="1.8" ry="2.6" fill="#dff1ff" className={styles.gotaDetalle} style={{ animationDelay: `${i * 0.18 + (sg > 0 ? 0.09 : 0)}s` }} />
          )),
        )}
      {/* él: el pubis entra por la esquina, con su vello, y los huevos cuelgan pegados a ella */}
      {vis < 46 && (
        <g opacity={f(Math.min(1, (46 - vis) / 6))}>
          <ellipse cx={f(baseEl[0])} cy={f(baseEl[1])} rx="52" ry="40" transform={`rotate(${f(ang + 90)} ${f(baseEl[0])} ${f(baseEl[1])})`} fill={tinta} opacity="0.3" filter="url(#dtBlur)" />
          <ellipse cx={f(baseEl[0] + D[0] * 3)} cy={f(baseEl[1] + D[1] * 3)} rx="50" ry="38" transform={`rotate(${f(ang + 90)} ${f(baseEl[0])} ${f(baseEl[1])})`} fill="url(#dtEl)" />
          {/* los huevos, colgando de la raíz hacia abajo */}
          {[1, -1].map((sg) => {
            const hx = raiz[0] + N[0] * sg * 6.5 - 2, hy = raiz[1] + 13 + (sg > 0 ? 2.5 : 0);
            return (
              <g key={sg}>
                <ellipse cx={f(hx + 1)} cy={f(hy + 1.5)} rx="10" ry="11.5" fill={tinta} opacity="0.3" filter="url(#dtBlurS)" />
                <ellipse cx={f(hx)} cy={f(hy)} rx="9.5" ry="11" fill="url(#dtHuevo)" />
                <ellipse cx={f(hx - 3)} cy={f(hy - 4)} rx="2.6" ry="1.6" fill="#fff" opacity="0.3" filter="url(#dtBlurS)" />
              </g>
            );
          })}
        </g>
      )}
    </svg>
  );
}
