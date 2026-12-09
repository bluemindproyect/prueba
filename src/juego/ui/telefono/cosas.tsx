'use client';

import { useId } from 'react';
import type { Cosa } from '../../reacciones/arma-y-sotano';

/**
 * Lo que va en la mochila, dibujado a color (64×64): la pistola, la caja de balas, el rollo de
 * bolsas negras y el frasco de pastillas. `apagado` lo deja como silueta gris (el hueco vacío).
 */
export function IconoCosa({ que, size = 56, apagado }: { que: Cosa; size?: number; apagado?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const id = (n: string) => `${n}${uid}`;
  const url = (n: string) => `url(#${id(n)})`;
  let d = null;
  switch (que) {
    case 'arma':
      d = (
        <>
          <defs>
            <linearGradient id={id('corredera')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#6a6e78" />
              <stop offset="0.5" stopColor="#3a3d44" />
              <stop offset="1" stopColor="#1e1f23" />
            </linearGradient>
            <linearGradient id={id('mango')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4a3a30" />
              <stop offset="1" stopColor="#1f1712" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="56" rx="22" ry="3" fill="#000" opacity="0.25" />
          <path d="M12 29H51v3.4a1.6 1.6 0 0 1-1.6 1.6H27.5L23.4 51.6A2 2 0 0 1 21.5 53H11.4a2 2 0 0 1-2-2.4L13 34.5z" fill={url('mango')} />
          <path d="M27.5 33.5q0 7.5 7 7.5h1.6q2.2 0 2.2-2.2V33.5" fill="none" stroke="#25262b" strokeWidth="2.4" />
          <path d="M31.2 33.8q0.2 3.8 2.2 4.8" fill="none" stroke="#8a8f99" strokeWidth="1.6" strokeLinecap="round" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={14.6 + (i % 2) * 3.2 - Math.floor(i / 2) * 1.1} cy={38 + Math.floor(i / 2) * 4.2} r="0.8" fill="#000" opacity="0.45" />
          ))}
          <rect x="8" y="17.5" width="45" height="12" rx="2.2" fill={url('corredera')} />
          <rect x="52" y="20" width="4.5" height="6.5" rx="1" fill="#2a2b30" />
          <rect x="10" y="18.6" width="41" height="1.6" rx="0.8" fill="#fff" opacity="0.35" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={11 + i * 2.2} y="21" width="1" height="7" rx="0.5" fill="#15161a" opacity="0.7" />
          ))}
          <rect x="30" y="20.5" width="9" height="3.6" rx="0.8" fill="#15161a" />
          <circle cx="49.5" cy="19.8" r="1" fill="#d0d4da" />
        </>
      );
      break;
    case 'balas':
      d = (
        <>
          <defs>
            <linearGradient id={id('laton')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f7dc8a" />
              <stop offset="0.45" stopColor="#d6a845" />
              <stop offset="1" stopColor="#8f6520" />
            </linearGradient>
            <linearGradient id={id('punta')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f2b08a" />
              <stop offset="0.5" stopColor="#c7703f" />
              <stop offset="1" stopColor="#7d3d1d" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="24" ry="3" fill="#000" opacity="0.25" />
          {[11, 27, 43].map((x, i) => (
            <g key={x} transform={`translate(0 ${i === 1 ? -3 : 0})`}>
              <path d={`M${x} 30v-5q0-9 5-13.5q5 4.5 5 13.5v5z`} fill={url('punta')} />
              <rect x={x} y="29" width="10" height="26" rx="1.2" fill={url('laton')} />
              <rect x={x - 0.6} y="52" width="11.2" height="3.4" rx="1" fill="#9a7024" />
              <rect x={x + 1.6} y="31" width="1.6" height="19" rx="0.8" fill="#fff" opacity="0.45" />
              <rect x={x + 1.4} y="19" width="1.3" height="8" rx="0.6" fill="#fff" opacity="0.35" />
            </g>
          ))}
        </>
      );
      break;
    case 'bolsas':
      d = (
        <>
          <defs>
            <radialGradient id={id('plastico')} cx="0.35" cy="0.35" r="0.8">
              <stop offset="0" stopColor="#55565e" />
              <stop offset="0.55" stopColor="#202126" />
              <stop offset="1" stopColor="#0a0a0c" />
            </radialGradient>
          </defs>
          <ellipse cx="32" cy="58" rx="22" ry="3" fill="#000" opacity="0.3" />
          <path d="M14 27q-7 14-2.5 25.5Q15 58 32 58t20.5-5.5Q57 41 50 27q-6-5-18-5t-18 5z" fill={url('plastico')} />
          <path d="M26.5 22.5q5.5-3.5 11 0l-1.6 4h-7.8z" fill="#18181c" />
          <path d="M28 17q-7-6.5-10.5 0.5 4 4 10.5 1.5z" fill="#26272c" />
          <path d="M36 17q7-6.5 10.5 0.5-4 4-10.5 1.5z" fill="#26272c" />
          <ellipse cx="31.8" cy="19" rx="3.6" ry="2.6" fill="#141417" />
          <path d="M19 33q-3 8-1 15" fill="none" stroke="#fff" strokeOpacity="0.22" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 30q4 3 3 9M40 31q-3 4-2 10M30 44q4 2 9 0" fill="none" stroke="#000" strokeOpacity="0.45" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M43 36q2 5 1 9" fill="none" stroke="#fff" strokeOpacity="0.12" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
      break;
    case 'pastillas':
      d = (
        <>
          <defs>
            <linearGradient id={id('ambar')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f6b34e" />
              <stop offset="0.5" stopColor="#d27b16" />
              <stop offset="1" stopColor="#8a4706" />
            </linearGradient>
            <linearGradient id={id('tapa')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#cfd2d8" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57.5" rx="22" ry="3" fill="#000" opacity="0.25" />
          <rect x="15" y="18" width="28" height="38" rx="4.5" fill={url('ambar')} opacity="0.95" />
          {[
            [20, 50],
            [27, 51],
            [34, 50],
            [24, 45.5],
            [31, 46],
            [37.5, 45],
          ].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="3.2" ry="2.1" fill="#fff6e8" opacity="0.55" />
          ))}
          <rect x="18" y="21" width="3" height="31" rx="1.5" fill="#fff" opacity="0.4" />
          <rect x="13.5" y="9" width="31" height="10.5" rx="2" fill={url('tapa')} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={i} x={16 + i * 3.4} y="10.5" width="1.2" height="7.5" rx="0.6" fill="#a9adb5" />
          ))}
          <g transform="rotate(-25 50 52)">
            <rect x="44" y="49" width="13" height="6" rx="3" fill="#fbfbfd" stroke="#c9ccd2" strokeWidth="0.8" />
            <line x1="50.5" y1="49.4" x2="50.5" y2="54.6" stroke="#c9ccd2" strokeWidth="0.8" />
          </g>
          <ellipse cx="54" cy="44" rx="3.6" ry="2.4" fill="#fbfbfd" stroke="#c9ccd2" strokeWidth="0.8" />
        </>
      );
      break;
  }
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden style={{ display: 'block', flex: 'none', ...(apagado ? { filter: 'grayscale(1) brightness(1.5)', opacity: 0.3 } : null) }}>
      {d}
    </svg>
  );
}
