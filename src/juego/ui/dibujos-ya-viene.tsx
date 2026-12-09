'use client';

import { useId } from 'react';
import type { AccionYaViene } from '../datos/textos-te-cacha';

/**
 * Lo que alcanzas a hacer cuando él ya viene, dibujado a color (64×64), con el mismo trazo que
 * las cosas de la mochila: el clóset con alguien adentro, la blusa en su gancho, la cama
 * revuelta, la ropa en el piso, el peine, la ventana abierta, la toalla y el seguro.
 */
export function IconoYaViene({ que, size = 56 }: { que: AccionYaViene | 'seguir'; size?: number }) {
  const uid = useId().replace(/:/g, '');
  const id = (n: string) => `${n}${uid}`;
  const url = (n: string) => `url(#${id(n)})`;
  let d = null;
  switch (que) {
    case 'esconder':
      d = (
        <>
          <defs>
            <linearGradient id={id('madera')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#b67a45" />
              <stop offset="1" stopColor="#6b3f1d" />
            </linearGradient>
            <linearGradient id={id('hueco')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#050506" />
              <stop offset="1" stopColor="#24180f" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="58" rx="22" ry="3" fill="#000" opacity="0.28" />
          <rect x="11" y="6" width="42" height="51" rx="2.5" fill={url('madera')} />
          <rect x="13.5" y="9" width="18" height="45" rx="1.2" fill="#8d5528" />
          <rect x="31.5" y="9" width="19" height="45" fill={url('hueco')} />
          {/* La puerta entreabierta */}
          <path d="M38 8.5 52 11v43l-14 2.5z" fill="#9c6130" />
          <path d="M39.5 11 50.5 13v38l-11 2z" fill="none" stroke="#6b3f1d" strokeWidth="1" />
          <circle cx="41" cy="32" r="1.2" fill="#e8c27a" />
          <circle cx="29" cy="32" r="1.2" fill="#e8c27a" />
          {/* Él, en lo oscuro: los ojos y una mano */}
          <ellipse cx="33.6" cy="24" rx="1.5" ry="1" fill="#fff" />
          <ellipse cx="36.6" cy="24" rx="1.5" ry="1" fill="#fff" />
          <circle cx="34" cy="24.1" r="0.55" fill="#111" />
          <circle cx="37" cy="24.1" r="0.55" fill="#111" />
          <path d="M36.8 36q1.8-0.4 2.2 1.4l-0.2 3" fill="none" stroke="#c99a74" strokeWidth="2" strokeLinecap="round" />
          <rect x="14.5" y="10" width="2" height="42" rx="1" fill="#fff" opacity="0.18" />
        </>
      );
      break;
    case 'vestirte':
      d = (
        <>
          <defs>
            <linearGradient id={id('tela')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ff9db4" />
              <stop offset="1" stopColor="#c23b62" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="58" rx="20" ry="3" fill="#000" opacity="0.25" />
          <path d="M32 6.5a3.2 3.2 0 1 1 3.2 3.2q-1.6 0-1.6 1.8v2" fill="none" stroke="#b9bcc4" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M33.6 13.5 12 23.5h40z" fill="none" stroke="#b9bcc4" strokeWidth="2" strokeLinejoin="round" />
          <path d="M17 23q-6 3-9 11l6 3.5 3-5.5V55h30V32l3 5.5 6-3.5q-3-8-9-11-5 4-15 4t-15-4z" fill={url('tela')} />
          <path d="M24.5 23.5q7.5 6 15 0" fill="none" stroke="#7d1c3a" strokeWidth="1.6" />
          {[32, 39, 46].map((y) => (
            <circle key={y} cx="32" cy={y} r="1.3" fill="#fff" opacity="0.85" />
          ))}
          <path d="M20 30q-1.5 10 0 21" fill="none" stroke="#fff" strokeOpacity="0.3" strokeWidth="2.4" strokeLinecap="round" />
        </>
      );
      break;
    case 'cama':
      d = (
        <>
          <defs>
            <linearGradient id={id('cabecera')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#8d5a33" />
              <stop offset="1" stopColor="#4e2f17" />
            </linearGradient>
            <linearGradient id={id('sabana')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="1" stopColor="#c9d2e3" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="27" ry="3" fill="#000" opacity="0.28" />
          <rect x="5" y="16" width="9" height="38" rx="2" fill={url('cabecera')} />
          <rect x="7" y="38" width="52" height="13" rx="2" fill="#6b4224" />
          <rect x="12" y="25" width="15" height="9" rx="4" fill="#f4f6fa" stroke="#c4cad6" strokeWidth="0.8" />
          {/* Las sábanas revueltas */}
          <path d="M12 38q4-9 13-8 6 1 10-4 5-5 11 0 6 4 11 1l2 11H12z" fill={url('sabana')} />
          <path d="M22 34q5 1 8-2M38 30q3 4 8 3M28 37q6-2 12 0" fill="none" stroke="#9aa6bd" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M44 38q3-3 7-2" fill="none" stroke="#9aa6bd" strokeWidth="1.1" strokeLinecap="round" />
          <rect x="54" y="38" width="5" height="16" rx="1.5" fill={url('cabecera')} />
          <ellipse cx="36" cy="33" rx="3" ry="1.4" fill="#d9c58f" opacity="0.6" />
        </>
      );
      break;
    case 'ropa':
      d = (
        <>
          <defs>
            <linearGradient id={id('mezclilla')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#5b84c4" />
              <stop offset="1" stopColor="#253f6e" />
            </linearGradient>
            <linearGradient id={id('encaje')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ff4d6d" />
              <stop offset="1" stopColor="#a3122f" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="56" rx="27" ry="4" fill="#000" opacity="0.28" />
          {/* El pantalón de él, tirado */}
          <path d="M6 46q6-12 22-14l18 1q-2 6-10 8l-6 1 8 6q-6 5-12 3l-6-5-8 6q-6-1-6-6z" fill={url('mezclilla')} />
          <path d="M28 32l1 9" stroke="#1a2d52" strokeWidth="1" />
          <rect x="24" y="31" width="14" height="3" rx="1" fill="#8a5a2b" transform="rotate(4 31 32)" />
          {/* Tu brasier encima */}
          <path d="M30 22q5-6 11-1 6-5 11 1-1 7-6 8-4 1-5-3-1 4-5 3-5-1-6-8z" fill={url('encaje')} />
          <path d="M30 22q-4 2-7 6M52 22q4 1 6 5" fill="none" stroke="#a3122f" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M35 21q2 3 5 2M46 21q2 3 4 2" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
          <circle cx="41" cy="22" r="1" fill="#ffd1dc" />
        </>
      );
      break;
    case 'pelo':
      d = (
        <>
          <defs>
            <linearGradient id={id('espejo')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#e9f3ff" />
              <stop offset="1" stopColor="#8fa7c4" />
            </linearGradient>
            <linearGradient id={id('peine')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#ffd36b" />
              <stop offset="1" stopColor="#c48a12" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="58" rx="20" ry="3" fill="#000" opacity="0.25" />
          <ellipse cx="25" cy="25" rx="16" ry="19" fill="#6b4224" />
          <ellipse cx="25" cy="25" rx="13" ry="16" fill={url('espejo')} />
          <path d="M16 16q4-6 10-6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
          <rect x="22" y="43" width="6" height="12" rx="2" fill="#6b4224" />
          {/* El peine */}
          <g transform="rotate(-30 46 40)">
            <rect x="32" y="35" width="28" height="6" rx="2" fill={url('peine')} />
            {Array.from({ length: 11 }, (_, i) => (
              <rect key={i} x={33.5 + i * 2.4} y="40" width="1.3" height="8" rx="0.6" fill="#c48a12" />
            ))}
          </g>
        </>
      );
      break;
    case 'ventana':
      d = (
        <>
          <defs>
            <linearGradient id={id('cielo')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7fc4ff" />
              <stop offset="1" stopColor="#d9efff" />
            </linearGradient>
            <linearGradient id={id('cortina')} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#f6e7c9" />
              <stop offset="1" stopColor="#d4b98b" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="58" rx="22" ry="3" fill="#000" opacity="0.25" />
          <rect x="10" y="8" width="44" height="46" rx="2" fill="#f3f3f5" />
          <rect x="14" y="12" width="36" height="38" fill={url('cielo')} />
          <circle cx="42" cy="20" r="4" fill="#fff6c2" />
          <path d="M18 30q3-3 7 0 3-3 6 0" fill="#fff" />
          {/* Las hojas abiertas */}
          <path d="M14 12 6 16v32l8 2z" fill="#e4e4ea" stroke="#b9bcc4" strokeWidth="0.8" />
          <path d="M50 12l8 4v32l-8 2z" fill="#e4e4ea" stroke="#b9bcc4" strokeWidth="0.8" />
          {/* La cortina que vuela */}
          <path d="M14 12q10 6 6 16t8 20l-14 2z" fill={url('cortina')} opacity="0.95" />
          {/* El aire */}
          <path d="M26 24q8-3 16 0M28 33q9-3 18 1M24 42q8-2 14 1" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
        </>
      );
      break;
    case 'limpiar':
      d = (
        <>
          <defs>
            <linearGradient id={id('toalla')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#9ee6f0" />
              <stop offset="1" stopColor="#2a9bb0" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="57" rx="22" ry="3" fill="#000" opacity="0.25" />
          <path d="M12 22q20-6 40 0v30q-20 6-40 0z" fill={url('toalla')} />
          <path d="M12 26q20-6 40 0" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.4" />
          <path d="M12 46q20-6 40 0" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.4" />
          <path d="M18 30q14-3 28 0" fill="none" stroke="#1e7486" strokeOpacity="0.5" strokeWidth="1" />
          {/* Gotas */}
          {[
            [24, 10],
            [34, 6],
            [44, 12],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y}q3 4 0 6q-3-2 0-6z`} fill="#bfefff" stroke="#5fc3d6" strokeWidth="0.6" />
          ))}
        </>
      );
      break;
    case 'seguro':
      d = (
        <>
          <defs>
            <linearGradient id={id('oro')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffe08a" />
              <stop offset="0.5" stopColor="#d6a32e" />
              <stop offset="1" stopColor="#8a5f10" />
            </linearGradient>
          </defs>
          <ellipse cx="32" cy="58" rx="18" ry="3" fill="#000" opacity="0.25" />
          <path d="M21 28v-7a11 11 0 0 1 22 0v7" fill="none" stroke="#b9bcc4" strokeWidth="5" />
          <path d="M21 28v-7a11 11 0 0 1 22 0v7" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="1.4" />
          <rect x="14" y="27" width="36" height="28" rx="5" fill={url('oro')} />
          <circle cx="32" cy="39" r="3.6" fill="#4a3408" />
          <rect x="30.6" y="40" width="2.8" height="8" rx="1.2" fill="#4a3408" />
          <rect x="17" y="30" width="3" height="22" rx="1.5" fill="#fff" opacity="0.35" />
        </>
      );
      break;
    case 'seguir':
      // La cama con los dos adentro, la cobija moviéndose y un corazón: no paran.
      d = (
        <>
          <defs>
            <linearGradient id={id('cabecera')} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a8703f" />
              <stop offset="1" stopColor="#5a3417" />
            </linearGradient>
            <linearGradient id={id('cobija')} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ff6b8b" />
              <stop offset="1" stopColor="#b5174a" />
            </linearGradient>
            <radialGradient id={id('corazon')} cx="0.35" cy="0.3" r="0.8">
              <stop offset="0" stopColor="#ff9ab0" />
              <stop offset="1" stopColor="#e0144c" />
            </radialGradient>
          </defs>
          <ellipse cx="32" cy="58" rx="26" ry="3" fill="#000" opacity="0.25" />
          <rect x="7" y="22" width="50" height="16" rx="5" fill={url('cabecera')} />
          <rect x="10" y="25" width="44" height="2" rx="1" fill="#fff" opacity="0.18" />
          <rect x="8" y="50" width="3" height="7" rx="1" fill="#4a2a12" />
          <rect x="53" y="50" width="3" height="7" rx="1" fill="#4a2a12" />
          <rect x="5" y="38" width="54" height="13" rx="4" fill="#f3efe9" />
          <ellipse cx="21" cy="36" rx="9" ry="4" fill="#fff" />
          <ellipse cx="42" cy="36" rx="9" ry="4" fill="#fff" />
          {/* ella: pelo largo suelto sobre la almohada */}
          <path d="M14 36c-1-7 3-11 8-11s8 4 7 10c-2-2-4-3-7-3s-6 2-8 4z" fill="#3b2418" />
          <circle cx="22" cy="32" r="4.6" fill="#f0c3a0" />
          <path d="M17.6 31c1-4 7-5 9-1-2-1-6-1-9 1z" fill="#3b2418" />
          {/* él: pelo corto, la cara hacia ella */}
          <circle cx="40" cy="32" r="4.6" fill="#c98f63" />
          <path d="M35.6 31c0-4 8-5 9 0-3-1.5-6-1.5-9 0z" fill="#1e1410" />
          {/* la cobija, con bultos */}
          <path d="M6 41c6-4 12-3 17-1s9 3 14 0 12-4 21 1v8c0 2-1 3-3 3H9c-2 0-3-1-3-3z" fill={url('cobija')} />
          <path d="M10 44c4-2 8-2 11-1" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.4" strokeLinecap="round" />
          {/* se mueve */}
          <path d="M2 34c-1.5 2-1.5 5 0 7M61 34c1.5 2 1.5 5 0 7" fill="none" stroke="#ffd1dc" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M32 18c-3-3-8-1-6 3 1 2 4 4 6 6 2-2 5-4 6-6 2-4-3-6-6-3z" fill={url('corazon')} />
          <circle cx="29.6" cy="18.6" r="1" fill="#fff" opacity="0.7" />
        </>
      );
      break;
  }
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden style={{ display: 'block', flex: 'none' }}>
      {d}
    </svg>
  );
}

/** La puerta del cuarto con la luz por debajo y la sombra de sus pies: viene él. */
export function PuertaConPasos({ size = 96, cerca }: { size?: number; cerca: number }) {
  const uid = useId().replace(/:/g, '');
  const madera = `madera${uid}`;
  // Los pies se acercan conforme se acaba el tiempo (cerca de 0 a 1).
  const ancho = 6 + cerca * 6;
  return (
    <svg viewBox="0 0 96 96" width={size} height={size} aria-hidden style={{ display: 'block' }}>
      <defs>
        <linearGradient id={madera} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a8703f" />
          <stop offset="1" stopColor="#5a3417" />
        </linearGradient>
      </defs>
      <rect x="20" y="6" width="56" height="82" rx="3" fill={`url(#${madera})`} />
      <rect x="26" y="12" width="44" height="30" rx="2" fill="none" stroke="#4a2a10" strokeWidth="1.4" opacity="0.6" />
      <rect x="26" y="48" width="44" height="32" rx="2" fill="none" stroke="#4a2a10" strokeWidth="1.4" opacity="0.6" />
      <circle cx="66" cy="50" r="2.6" fill="#e8c27a" />
      {/* La luz de afuera y sus pies */}
      <rect x="20" y="87" width="56" height="3" fill="#ffe7a8" />
      <rect x={40 - ancho} y="87" width={ancho} height="3" fill="#1a1208" />
      <rect x="56" y="87" width={ancho} height="3" fill="#1a1208" />
    </svg>
  );
}
