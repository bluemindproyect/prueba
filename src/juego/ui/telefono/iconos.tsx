'use client';

import { useId } from 'react';
import type { ReactNode } from 'react';
import { APPS_TEL, MENSAJES_UI } from '../../datos/textos-telefono-iphone';
import type { AppId } from '../../datos/textos-telefono-iphone';
import type { Actividad } from '../../datos/datos-lugares-personas-y-tiempos';

/**
 * Los íconos del teléfono, dibujados (sin emojis): un cuadro redondeado con degradado y brillo,
 * y un dibujo blanco encima, como las apps de un teléfono de verdad.
 */

export type Glifo =
  | 'burbuja'
  | 'auricular'
  | 'colgar'
  | 'persona'
  | 'pareja'
  | 'paisaje'
  | 'camara'
  | 'tarjeta'
  | 'lupa'
  | 'engrane'
  | 'bolsa'
  | 'llave'
  | 'reloj'
  | 'casa'
  | 'escudo'
  | 'cruz'
  | 'cruzLatina'
  | 'ojo'
  | 'flecha'
  | 'candado'
  | 'enviar'
  | 'borrar'
  | 'ondas'
  | 'foco'
  | 'corazon'
  | 'telefono'
  | 'mano'
  | 'pluma'
  | 'girar'
  | 'rayo'
  | 'luna'
  | 'gota'
  | 'camisa'
  | 'monitor'
  | 'pesa'
  | 'coche'
  | 'tarro'
  | 'tele'
  | 'caja'
  | 'maletin'
  | 'copa'
  | 'pasos'
  | 'sillon'
  | 'llama'
  | 'mochila';

/** Un dibujo de 24×24, de un solo color (los recortes quedan transparentes). */
export function Glifo({ id, size = 22, color = '#fff' }: { id: Glifo; size?: number; color?: string }) {
  const p = { fill: color };
  const t = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  let d: ReactNode = null;
  switch (id) {
    case 'burbuja':
      d = <path {...p} d="M12 3.2c-5.4 0-9.8 3.6-9.8 8 0 2.5 1.4 4.7 3.6 6.2-.2 1.4-.9 2.7-2 3.6 2.2.1 4.1-.7 5.4-1.8 1 .3 1.9.4 2.8.4 5.4 0 9.8-3.6 9.8-8.2S17.4 3.2 12 3.2z" />;
      break;
    case 'auricular':
      d = <path {...p} d="M6.7 10.7c1.5 2.9 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1v3.5c0 .6-.4 1-1 1C10.7 21 3 13.3 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />;
      break;
    case 'colgar':
      d = <path {...p} transform="rotate(135 12 12)" d="M6.7 10.7c1.5 2.9 3.8 5.2 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1v3.5c0 .6-.4 1-1 1C10.7 21 3 13.3 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />;
      break;
    case 'persona':
      d = (
        <>
          <circle {...p} cx="12" cy="8.3" r="4.1" />
          <path {...p} d="M3.8 21c0-4.4 3.7-7.3 8.2-7.3s8.2 2.9 8.2 7.3z" />
        </>
      );
      break;
    case 'pareja':
      d = (
        <>
          <circle {...p} cx="8.3" cy="8.6" r="3.3" />
          <circle {...p} cx="16.2" cy="7.6" r="3.1" opacity="0.85" />
          <path {...p} d="M1.8 20.5c0-3.7 2.9-6.2 6.5-6.2s6.5 2.5 6.5 6.2z" />
          <path {...p} opacity="0.85" d="M15.5 20.5c0-2.4-.9-4.4-2.4-5.8.9-.6 2-.9 3.1-.9 3.4 0 6 2.4 6 5.7v1z" />
        </>
      );
      break;
    case 'paisaje':
      d = (
        <>
          <circle {...p} cx="16.6" cy="7.6" r="2.4" />
          <path {...p} d="M2 19.5l6.2-8.6 4.3 5.6 2.9-3.6 6.6 6.6z" />
        </>
      );
      break;
    case 'camara':
      d = <path {...p} fillRule="evenodd" d="M4.2 7.2h3.1l1.6-2.3c.2-.3.6-.5 1-.5h4.2c.4 0 .8.2 1 .5l1.6 2.3h3.1c1.2 0 2.2 1 2.2 2.2v8.9c0 1.2-1 2.2-2.2 2.2H4.2C3 20.5 2 19.5 2 18.3V9.4c0-1.2 1-2.2 2.2-2.2zM12 9.4a4.3 4.3 0 1 0 0 8.6 4.3 4.3 0 0 0 0-8.6zm0 2.2a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2z" />;
      break;
    case 'tarjeta':
      d = <path {...p} fillRule="evenodd" d="M3.5 5.5h17c.8 0 1.5.7 1.5 1.5v10c0 .8-.7 1.5-1.5 1.5h-17C2.7 18.5 2 17.8 2 17V7c0-.8.7-1.5 1.5-1.5zM2 8.6v2.4h20V8.6zM4.5 14.3v1.6h5v-1.6z" />;
      break;
    case 'lupa':
      d = (
        <>
          <path {...p} fillRule="evenodd" d="M10.2 2.8a7.4 7.4 0 1 1 0 14.8 7.4 7.4 0 0 1 0-14.8zm0 2.5a4.9 4.9 0 1 0 0 9.8 4.9 4.9 0 0 0 0-9.8z" />
          <path {...p} d="M15.4 16.9l1.8-1.8 4.9 4.9c.4.4.4 1 0 1.4l-.4.4c-.4.4-1 .4-1.4 0z" />
        </>
      );
      break;
    case 'engrane':
      d = (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} {...p} x="10.4" y="1.6" width="3.2" height="4.4" rx="0.8" transform={`rotate(${i * 45} 12 12)`} />
          ))}
          <path {...p} fillRule="evenodd" d="M12 4.6a7.4 7.4 0 1 1 0 14.8 7.4 7.4 0 0 1 0-14.8zm0 4.3a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2z" />
        </>
      );
      break;
    case 'bolsa':
      d = (
        <>
          <path {...p} d="M5.3 8h13.4l1.1 12.4c0 .5-.3.8-.8.8H5c-.5 0-.8-.3-.8-.8z" />
          <path {...t} d="M8.8 10V6.6a3.2 3.2 0 0 1 6.4 0V10" />
        </>
      );
      break;
    case 'llave':
      d = <path {...p} d="M20.6 6.2a5.2 5.2 0 0 1-6.8 5.4l-7.6 7.6a2 2 0 0 1-2.8-2.8l7.6-7.6a5.2 5.2 0 0 1 6.2-6.6l-2.9 2.9.6 2.7 2.7.6z" />;
      break;
    case 'reloj':
      d = (
        <>
          <circle {...t} cx="12" cy="12" r="8.6" />
          <path {...t} d="M12 7.2V12l3.4 2.2" />
        </>
      );
      break;
    case 'casa':
      d = <path {...p} d="M2.6 11.4L12 3.6l9.4 7.8c.3.3.1.8-.3.8h-1.6V20c0 .6-.4 1-1 1h-4v-5.6h-5V21h-4c-.6 0-1-.4-1-1v-7.8H2.9c-.4 0-.6-.5-.3-.8z" />;
      break;
    case 'escudo':
      d = <path {...p} d="M12 2l8 3.1v6.2c0 5-3.4 9.3-8 10.7-4.6-1.4-8-5.7-8-10.7V5.1z" />;
      break;
    case 'cruz':
      d = <path {...p} d="M9.4 2.8h5.2v6.6h6.6v5.2h-6.6v6.6H9.4v-6.6H2.8V9.4h6.6z" />;
      break;
    case 'cruzLatina':
      d = <path {...p} d="M10.6 2h2.8v5.2h4.4V10h-4.4v12h-2.8V10H6.2V7.2h4.4z" />;
      break;
    case 'ojo':
      d = (
        <>
          <path {...p} fillRule="evenodd" d="M12 5c5 0 8.7 3.6 10 7-1.3 3.4-5 7-10 7S3.3 15.4 2 12c1.3-3.4 5-7 10-7zm0 3.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6z" />
          <circle {...p} cx="12" cy="12" r="1.8" />
        </>
      );
      break;
    case 'flecha':
      d = <path {...t} d="M7 17L17 7M9 7h8v8" />;
      break;
    case 'candado':
      d = (
        <>
          <rect {...p} x="4.5" y="10" width="15" height="11" rx="2.2" />
          <path {...t} d="M8 10V7.4a4 4 0 0 1 8 0V10" />
        </>
      );
      break;
    case 'enviar':
      d = <path {...t} strokeWidth={2.6} d="M12 19V5M6 11l6-6 6 6" />;
      break;
    case 'borrar':
      d = <path {...p} fillRule="evenodd" d="M8.4 5h11.1c1.1 0 2 .9 2 2v10c0 1.1-.9 2-2 2H8.4c-.5 0-1-.2-1.4-.6l-4.6-5c-.5-.5-.5-1.3 0-1.8l4.6-5c.4-.4.9-.6 1.4-.6zm2.4 3.8l-1.1 1.1 2.1 2.1-2.1 2.1 1.1 1.1 2.1-2.1 2.1 2.1 1.1-1.1-2.1-2.1 2.1-2.1-1.1-1.1-2.1 2.1z" />;
      break;
    case 'ondas':
      d = <path {...t} d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />;
      break;
    case 'foco':
      d = (
        <>
          <path {...p} d="M12 2.6a6.6 6.6 0 0 1 3.9 11.9c-.6.5-.9 1.1-.9 1.8v.7H9v-.7c0-.7-.3-1.3-.9-1.8A6.6 6.6 0 0 1 12 2.6z" />
          <rect {...p} x="9" y="18" width="6" height="1.6" rx="0.6" />
          <rect {...p} x="10" y="20.4" width="4" height="1.4" rx="0.6" />
        </>
      );
      break;
    case 'corazon':
      d = <path {...p} d="M12 20.6l-1.3-1.2C5.6 14.8 2.4 11.9 2.4 8.3 2.4 5.4 4.7 3.2 7.5 3.2c1.7 0 3.3.8 4.5 2 1.2-1.2 2.8-2 4.5-2 2.8 0 5.1 2.2 5.1 5.1 0 3.6-3.2 6.5-8.3 11.1z" />;
      break;
    case 'telefono':
      d = (
        <>
          <rect {...t} x="6.5" y="2" width="11" height="20" rx="2.6" />
          <path {...t} d="M10.4 18.6h3.2" />
        </>
      );
      break;
    case 'mano':
      d = <path {...p} d="M8 21c-2.2-1.5-3.6-4-3.6-6.6V9.6c0-.8.6-1.4 1.4-1.4s1.4.6 1.4 1.4V12h.6V4.6c0-.8.6-1.4 1.4-1.4s1.4.6 1.4 1.4V11h.6V3.4c0-.8.6-1.4 1.4-1.4s1.4.6 1.4 1.4V11h.6V5c0-.8.6-1.4 1.4-1.4s1.4.6 1.4 1.4v9.4c0 3.6-2.6 6.6-6.2 6.6z" />;
      break;
    case 'pluma':
      d = <path {...p} d="M17.6 2.8l3.6 3.6-11.8 11.8-4.6 1 1-4.6zM3 21.2h18v1.4H3z" />;
      break;
    case 'girar':
      d = (
        <>
          <path {...t} d="M4.5 12a7.5 7.5 0 0 1 13-5.1M19.5 12a7.5 7.5 0 0 1-13 5.1" />
          <path {...p} d="M18.8 3.4v4.8H14zM5.2 20.6v-4.8H10z" />
        </>
      );
      break;
    case 'rayo':
      d = <path {...p} d="M13.4 2L4.6 13.2h6l-1 8.8 8.8-11.2h-6z" />;
      break;
    case 'luna':
      d = <path {...p} d="M14.6 2.6A9.6 9.6 0 1 0 21.4 15 7.6 7.6 0 0 1 14.6 2.6z" />;
      break;
    case 'gota':
      d = <path {...p} d="M12 2.4s6.8 7.4 6.8 12a6.8 6.8 0 0 1-13.6 0c0-4.6 6.8-12 6.8-12z" />;
      break;
    case 'camisa':
      d = <path {...p} d="M8.4 3l3.6 3 3.6-3 5.6 3.2-2 4.4-2.2-1V21H7V9.6l-2.2 1-2-4.4z" />;
      break;
    case 'monitor':
      d = (
        <>
          <path {...p} fillRule="evenodd" d="M3.4 3.6h17.2c.8 0 1.4.6 1.4 1.4v10.6c0 .8-.6 1.4-1.4 1.4H3.4c-.8 0-1.4-.6-1.4-1.4V5c0-.8.6-1.4 1.4-1.4zm1.1 2.4v8.6h15V6z" />
          <path {...p} d="M9 18.6h6l.8 2.4H8.2z" />
        </>
      );
      break;
    case 'pesa':
      d = (
        <>
          <rect {...p} x="2" y="8.4" width="3" height="7.2" rx="1" />
          <rect {...p} x="5.4" y="6.4" width="3" height="11.2" rx="1" />
          <rect {...p} x="15.6" y="6.4" width="3" height="11.2" rx="1" />
          <rect {...p} x="19" y="8.4" width="3" height="7.2" rx="1" />
          <rect {...p} x="8.4" y="10.8" width="7.2" height="2.4" />
        </>
      );
      break;
    case 'coche':
      d = <path {...p} fillRule="evenodd" d="M6.6 5.4h10.8c.6 0 1.1.4 1.3.9l1.7 4.9c1 .3 1.6 1.2 1.6 2.2v4.4c0 .6-.4 1-1 1h-1v1.4c0 .6-.4 1-1 1h-1.2c-.6 0-1-.4-1-1v-1.4H6.2v1.4c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1v-1.4H2c-.6 0-1-.4-1-1v-4.4c0-1 .7-1.9 1.6-2.2l1.7-4.9c.2-.5.7-.9 1.3-.9zm.6 2.2L6 11h12l-1.2-3.4zM5 13.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zm14 0a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z" />;
      break;
    case 'tarro':
      d = (
        <>
          <path {...p} d="M4.6 6.4h11v13.4c0 .7-.6 1.2-1.2 1.2H5.8c-.7 0-1.2-.5-1.2-1.2z" />
          <path {...t} strokeWidth={2.2} d="M15.6 9.4h2.2c1 0 1.8.8 1.8 1.8v3.4c0 1-.8 1.8-1.8 1.8h-2.2" />
          <path {...p} opacity="0.7" d="M4.2 3.8c1-1 2.6-1.2 3.6-.4 1-.9 2.6-.9 3.6 0 1.1-.6 2.6-.3 3.4.8.9.1 1.6.9 1.6 1.8H4.2z" />
        </>
      );
      break;
    case 'tele':
      d = (
        <>
          <path {...p} fillRule="evenodd" d="M3.2 6.6h17.6c.7 0 1.2.5 1.2 1.2v10.4c0 .7-.5 1.2-1.2 1.2H3.2c-.7 0-1.2-.5-1.2-1.2V7.8c0-.7.5-1.2 1.2-1.2zm1.4 2.4v7.8h14.8V9z" />
          <path {...t} d="M8.4 2.6L12 6.2l3.6-3.6" />
        </>
      );
      break;
    case 'caja':
      d = <path {...p} fillRule="evenodd" d="M3 5.6l3-2.6h12l3 2.6V20c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1zm2.6.4h12.8l-1-1H6.6zM9 9.6v1.8h6V9.6z" />;
      break;
    case 'maletin':
      d = <path {...p} fillRule="evenodd" d="M9 3.4h6c.8 0 1.4.6 1.4 1.4V6.6h3.8c.8 0 1.4.6 1.4 1.4v11c0 .8-.6 1.4-1.4 1.4H3.8c-.8 0-1.4-.6-1.4-1.4V8c0-.8.6-1.4 1.4-1.4h3.8V4.8c0-.8.6-1.4 1.4-1.4zm.4 1.8v1.4h5.2V5.2zM2.4 12v1.6h19.2V12z" />;
      break;
    case 'copa':
      d = <path {...p} d="M6 2.6h12c.1 4.4-1.8 8-5 8.8v6.8h3.4v2.2H7.6v-2.2H11v-6.8c-3.2-.8-5.1-4.4-5-8.8z" />;
      break;
    case 'pasos':
      d = (
        <>
          <ellipse {...p} cx="8" cy="8.4" rx="2.6" ry="4" transform="rotate(-12 8 8.4)" />
          <ellipse {...p} cx="7.4" cy="15" rx="1.8" ry="1.6" />
          <ellipse {...p} cx="16" cy="11.4" rx="2.6" ry="4" transform="rotate(12 16 11.4)" />
          <ellipse {...p} cx="16.6" cy="18" rx="1.8" ry="1.6" />
        </>
      );
      break;
    case 'llama':
      d = <path {...p} d="M12 2c.6 3-1.4 4.6-2.8 6.2C7.6 10 6.4 12 6.4 14.6A5.6 5.6 0 0 0 12 20.4a5.6 5.6 0 0 0 5.6-5.8c0-2.4-1.2-4-2.2-5.2-.2 1.4-.8 2.4-1.8 3 .4-3.6-.6-7.6-1.6-10.4z" />;
      break;
    case 'mochila':
      d = (
        <>
          <path {...t} strokeWidth={1.8} d="M9.5 6V4.6a2.5 2.5 0 0 1 5 0V6" />
          <path {...p} fillRule="evenodd" d="M8 6h8a4 4 0 0 1 4 4v9.5c0 .8-.7 1.5-1.5 1.5h-13C4.7 21 4 20.3 4 19.5V10a4 4 0 0 1 4-4zM7.5 13.2v4.5c0 .4.3.8.8.8h7.4c.4 0 .8-.4.8-.8v-4.5zM9 14.6h6v1.1H9z" />
        </>
      );
      break;
    case 'sillon':
      d = <path {...p} d="M6 5h12c1.1 0 2 .9 2 2v3.2c-1.3.2-2.2 1.3-2.2 2.6v1H6.2v-1c0-1.3-.9-2.4-2.2-2.6V7c0-1.1.9-2 2-2zM2 12.8c0-.9.8-1.6 1.7-1.6.9 0 1.7.7 1.7 1.6v2.8h13.2v-2.8c0-.9.8-1.6 1.7-1.6s1.7.7 1.7 1.6V18c0 .6-.4 1-1 1h-1v2h-2.2v-2H6.2v2H4v-2H3c-.6 0-1-.4-1-1z" />;
      break;
  }
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden style={{ display: 'block' }}>
      {d}
    </svg>
  );
}

/** El dibujo de cada app. */
const GLIFO_APP: Record<AppId, Glifo> = {
  mensajes: 'burbuja',
  llamar: 'auricular',
  contactos: 'persona',
  fotos: 'paisaje',
  camara: 'camara',
  cartera: 'tarjeta',
  calendario: 'reloj',
  caso: 'lupa',
  mochila: 'mochila',
  tienda: 'bolsa',
  taxi: 'coche',
  ajustes: 'engrane',
};

/** El ícono completo de una app. El del calendario muestra el día. */
export function IconoApp({ app, size = 58, dia = 1 }: { app: AppId; size?: number; dia?: number }) {
  const uid = useId().replace(/:/g, '');
  const { de, a } = APPS_TEL[app];
  const r = size * 0.225;
  const g = `g${uid}`;
  const b = `b${uid}`;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden style={{ display: 'block', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.28))' }}>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={de} />
          <stop offset="1" stopColor={a} />
        </linearGradient>
        <linearGradient id={b} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={size} height={size} rx={r} fill={`url(#${g})`} />
      {app === 'calendario' ? (
        <>
          <text x={size / 2} y={size * 0.3} textAnchor="middle" fontSize={size * 0.16} fontWeight="600" fill="#ff3b30" fontFamily="system-ui, sans-serif">
            {MENSAJES_UI.semana[dia % 7]}
          </text>
          <text x={size / 2} y={size * 0.78} textAnchor="middle" fontSize={size * 0.46} fontWeight="300" fill="#1c1c1e" fontFamily="system-ui, sans-serif">
            {((dia - 1) % 30) + 1}
          </text>
        </>
      ) : app === 'cartera' ? (
        <>
          <rect x={size * 0.16} y={size * 0.22} width={size * 0.68} height={size * 0.2} rx={size * 0.05} fill="#ff9f0a" />
          <rect x={size * 0.16} y={size * 0.34} width={size * 0.68} height={size * 0.2} rx={size * 0.05} fill="#34c759" />
          <rect x={size * 0.16} y={size * 0.46} width={size * 0.68} height={size * 0.2} rx={size * 0.05} fill="#0a84ff" />
          <rect x={size * 0.12} y={size * 0.56} width={size * 0.76} height={size * 0.26} rx={size * 0.07} fill="#d1d1d6" />
        </>
      ) : (
        <g transform={`translate(${size * 0.2} ${size * 0.2})`}>
          <Glifo id={GLIFO_APP[app]} size={size * 0.6} />
        </g>
      )}
      <rect width={size} height={size * 0.5} rx={r} fill={`url(#${b})`} />
    </svg>
  );
}

/** Un ícono chico (como los de los contactos fijos): cuadro de color con un dibujo. */
export function Insignia({ glifo, de, a, size = 40, redondo }: { glifo: Glifo; de: string; a: string; size?: number; redondo?: boolean }) {
  return (
    <span
      style={{
        width: size,
        height: size,
        flex: 'none',
        borderRadius: redondo ? '50%' : size * 0.24,
        background: `linear-gradient(180deg, ${de}, ${a})`,
        display: 'grid',
        placeItems: 'center',
        boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
      }}
    >
      <Glifo id={glifo} size={size * 0.58} />
    </span>
  );
}

/** El dibujo de lo que él está haciendo (para el círculo y su burbuja). */
export const GLIFO_ACTIVIDAD: Record<Actividad, Glifo> = {
  dormir: 'luna',
  banarse: 'gota',
  vestirse: 'camisa',
  trabajar: 'monitor',
  entrenar: 'pesa',
  manejar: 'coche',
  cerveza: 'tarro',
  series: 'tele',
  sotano: 'caja',
  casa: 'casa',
  tienda: 'bolsa',
  favor: 'llave',
  telefono: 'auricular',
  buscar: 'lupa',
  turno: 'maletin',
  viaje: 'maletin',
  fiesta: 'copa',
  caminar: 'pasos',
  ronda: 'ojo',
  encerrado: 'candado',
  hospital: 'cruz',
  sillon: 'sillon',
  madre: 'corazon',
};
