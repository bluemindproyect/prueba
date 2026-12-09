'use client';

import { useId } from 'react';

/**
 * Los íconos dibujados de la casa (el baño): con su color, su brillo y su sombra, como los
 * dibujos del teléfono. Uno por cada control.
 */
export type Glifo = 'regadera' | 'pestillo' | 'espejo' | 'puerta' | 'voz' | 'jabon' | 'gotas';

export function GlifoCasa({ g, size = 24 }: { g: Glifo; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const id = (n: string) => `${n}${uid}`;
  const url = (n: string) => `url(#${id(n)})`;
  let d = null;
  switch (g) {
    case 'regadera':
      d = (
        <>
          <defs>
            <linearGradient id={id('metal')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#eef3f6" />
              <stop offset="1" stopColor="#8d9aa2" />
            </linearGradient>
          </defs>
          <path d="M26 4v6h-8" fill="none" stroke="#9aa7ad" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M8 14h16q0-6-8-6t-8 6z" fill={url('metal')} stroke="#5f6c72" strokeWidth="1" />
          {[9, 13, 16, 19, 23].map((x, i) => (
            <path key={x} d={`M${x} 16l${(i - 2) * 1.2} 10`} stroke="#5ab7ef" strokeWidth="1.6" strokeLinecap="round" />
          ))}
        </>
      );
      break;
    case 'pestillo':
      d = (
        <>
          <defs>
            <linearGradient id={id('oro')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffe08a" />
              <stop offset="1" stopColor="#a8761a" />
            </linearGradient>
          </defs>
          <rect x="4" y="11" width="18" height="10" rx="3" fill={url('oro')} stroke="#5a4316" strokeWidth="1" />
          <rect x="14" y="14" width="14" height="4" rx="2" fill="#5a4316" />
          <circle cx="10" cy="16" r="2" fill="#5a4316" />
          <rect x="6" y="12.5" width="7" height="1.6" rx="0.8" fill="#fff" opacity="0.5" />
        </>
      );
      break;
    case 'espejo':
      d = (
        <>
          <defs>
            <linearGradient id={id('vidrio')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#d9eef7" />
              <stop offset="1" stopColor="#7fb3c9" />
            </linearGradient>
          </defs>
          <rect x="6" y="3" width="20" height="26" rx="5" fill="#c9a24a" />
          <rect x="8.5" y="5.5" width="15" height="21" rx="3.5" fill={url('vidrio')} />
          <path d="M11 11l5-3M10.5 16l9-6" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
      break;
    case 'puerta':
      d = (
        <>
          <defs>
            <linearGradient id={id('madera')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#b67a45" />
              <stop offset="1" stopColor="#6b3f1d" />
            </linearGradient>
          </defs>
          <rect x="6" y="3" width="20" height="27" rx="1.5" fill="#3b2a20" />
          <path d="M8 5l12 2v21l-12 2z" fill={url('madera')} />
          <circle cx="17.5" cy="17" r="1.4" fill="#ffd76a" />
          <rect x="21" y="5" width="3" height="23" fill="#14100c" />
        </>
      );
      break;
    case 'voz':
      d = (
        <>
          <path d="M5 8q0-4 4-4h14q4 0 4 4v9q0 4-4 4h-9l-6 5v-5q-3 0-3-4z" fill="#f4f1ff" stroke="#b9aee0" strokeWidth="1" />
          <path d="M10 11h12M10 15h8" stroke="#7a6bc2" strokeWidth="2" strokeLinecap="round" />
        </>
      );
      break;
    case 'jabon':
      d = (
        <>
          <defs>
            <linearGradient id={id('jabon')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fbf8ff" />
              <stop offset="1" stopColor="#c9bdf0" />
            </linearGradient>
          </defs>
          <rect x="4" y="12" width="22" height="13" rx="6" fill={url('jabon')} stroke="#9e92cc" strokeWidth="1" />
          <rect x="8" y="14.5" width="10" height="3" rx="1.5" fill="#fff" opacity="0.8" />
          <circle cx="22" cy="9" r="3.2" fill="#fff" fillOpacity="0.5" stroke="#bfe6ff" />
          <circle cx="27" cy="6" r="2" fill="#fff" fillOpacity="0.5" stroke="#bfe6ff" />
          <circle cx="17" cy="7" r="1.6" fill="#fff" fillOpacity="0.5" stroke="#bfe6ff" />
        </>
      );
      break;
    case 'gotas':
      d = (
        <>
          <defs>
            <radialGradient id={id('gota')} cx="0.35" cy="0.35" r="0.8">
              <stop offset="0" stopColor="#ffd1e1" />
              <stop offset="1" stopColor="#ff4f8b" />
            </radialGradient>
          </defs>
          <path d="M12 4c5 7 7 10 7 13.5a7 7 0 0 1-14 0C5 14 7 11 12 4z" fill={url('gota')} />
          <path d="M23 13c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z" fill={url('gota')} opacity="0.85" />
          <ellipse cx="9.5" cy="16" rx="1.4" ry="2.4" fill="#fff" opacity="0.7" />
        </>
      );
      break;
  }
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden style={{ display: 'block', flex: 'none' }}>
      {d}
    </svg>
  );
}
