'use client';

import { useId } from 'react';
import { PAGO_UI } from '../../datos/textos-telefono-iphone';
import { CONJUNTOS } from '../../datos/textos-lenceria';
import { esCosaDeMochila } from '../../reacciones/arma-y-sotano';
import { fuentesPara } from '../../reacciones/dinero';
import type { Cobro } from '../../reacciones/dinero';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import type { Fuente } from '../../reacciones/sistemas-estado';
import { cn } from '@/lib/cn';
import { Cara, PISTOLA, pesos } from './comun';
import { DibujoTaxi, IconoCosa, IconoLenceria } from './cosas';
import { Glifo } from './iconos';
import styles from './telefono.module.css';

/** Lo que traes en cada forma de pago (para que se vea si alcanza). */
export function saldoDe(e: Estado, f: Fuente): number | null {
  if (f === 'tarjeta' || f === 'partir') return e.tarjeta.saldo;
  if (f === 'efectivo') return e.efectivo;
  if (f === 'cartera') return e.cartera.efectivo;
  return null;
}

/** Una tarjeta de plástico (64×42). */
function Plastico({ de, a, x = 4, y = 4, giro = 0, chip = '#e8c35a' }: { de: string; a: string; x?: number; y?: number; giro?: number; chip?: string }) {
  const id = `p${useId().replace(/:/g, '')}`;
  return (
    <g transform={`rotate(${giro} 32 22)`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={de} />
          <stop offset="1" stopColor={a} />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width="52" height="33" rx="4" fill={`url(#${id})`} />
      <rect x={x} y={y + 6} width="52" height="5" fill="#000" opacity="0.18" />
      <rect x={x + 6} y={y + 14} width="9" height="7" rx="1.5" fill={chip} />
      <path d={`M${x + 8} ${y + 17.5}h5M${x + 10.5} ${y + 14}v7`} stroke="#000" strokeOpacity="0.25" strokeWidth="0.6" />
      <rect x={x + 6} y={y + 25} width="26" height="2.4" rx="1.2" fill="#fff" opacity="0.6" />
      <circle cx={x + 42} cy={y + 26} r="4" fill="#ff5f57" opacity="0.85" />
      <circle cx={x + 46.5} cy={y + 26} r="4" fill="#ffbd2e" opacity="0.85" />
      <rect x={x} y={y} width="52" height="12" rx="4" fill="#fff" opacity="0.12" />
    </g>
  );
}

/** Billetes doblados. */
function Billetes({ color = '#7fc28f', sombra = '#3f8a57' }: { color?: string; sombra?: string }) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${6 + i * 3} ${14 - i * 4}) rotate(${-6 + i * 5} 24 12)`}>
          <rect width="46" height="24" rx="2" fill={color} stroke={sombra} strokeWidth="1" />
          <rect x="3" y="3" width="40" height="18" rx="1.5" fill="none" stroke={sombra} strokeOpacity="0.6" strokeWidth="0.8" />
          <circle cx="23" cy="12" r="5.5" fill={sombra} opacity="0.45" />
          <text x="23" y="14.6" textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">
            $
          </text>
        </g>
      ))}
    </>
  );
}

/** El dibujo de cada forma de pago. */
export function DibujoFuente({ f, size = 64 }: { f: Fuente; size?: number }) {
  let d = null;
  switch (f) {
    case 'tarjeta':
      d = <Plastico de="#3d8bff" a="#1747b8" />;
      break;
    case 'efectivo':
      d = <Billetes />;
      break;
    case 'cartera':
      d = (
        <>
          <g transform="translate(8 2) rotate(-8 20 10)">
            <rect width="34" height="18" rx="1.5" fill="#d9a3c0" stroke="#9c5a7d" strokeWidth="0.8" />
            <circle cx="17" cy="9" r="4" fill="#9c5a7d" opacity="0.4" />
          </g>
          <rect x="6" y="12" width="52" height="28" rx="5" fill="#6b4226" />
          <rect x="6" y="12" width="52" height="9" rx="4" fill="#8a5734" />
          <path d="M10 20.5h44" stroke="#c99a62" strokeWidth="0.8" strokeDasharray="2 1.6" />
          <path d="M10 37h44" stroke="#c99a62" strokeWidth="0.8" strokeDasharray="2 1.6" />
          <rect x="44" y="24" width="14" height="9" rx="3" fill="#4d2e18" />
          <circle cx="51" cy="28.5" r="1.6" fill="#e8c35a" />
        </>
      );
      break;
    case 'otro':
      d = <Plastico de="#2b2b30" a="#0c0c0e" chip="#d6b65a" />;
      break;
    case 'partir':
      d = (
        <>
          <Plastico de="#7ab8ff" a="#3366cc" giro={-10} y={2} />
          <Plastico de="#3d8bff" a="#1747b8" giro={8} y={7} />
          <path d="M32 2v40" stroke="#fff" strokeWidth="1.6" strokeDasharray="3 2.4" />
        </>
      );
      break;
    case 'favor':
      d = (
        <>
          <circle cx="32" cy="22" r="18" fill="#ff9f0a" />
          <g transform="translate(20 10)">
            <Glifo id="mano" size={24} />
          </g>
        </>
      );
      break;
  }
  return (
    <svg viewBox="0 0 64 44" width={size} height={(size * 44) / 64} aria-hidden style={{ display: 'block', flex: 'none' }}>
      {d}
    </svg>
  );
}

/**
 * Con qué pagas, dibujado: cada forma de pago es una tarjeta con su dibujo, lo que traes, lo
 * que cuesta y lo que deja (boleto, nada, que te deban…). Lo que no alcanza sale apagado.
 */
export function ElegirPago({ e, cobro, onPagar, onCancelar }: { e: Estado; cobro: Cobro; onPagar: (f: Fuente) => void; onCancelar?: () => void }) {
  return (
    <div className={styles.pagoRejilla}>
      {fuentesPara(e, cobro).map((x) => {
        const saldo = saldoDe(e, x.fuente);
        return (
          <button key={x.fuente} type="button" className={cn(styles.pagoFuente, !x.ok && styles.pagoNo)} disabled={!x.ok} onClick={() => onPagar(x.fuente)}>
            <DibujoFuente f={x.fuente} size={58} />
            <b>{PAGO_UI.nombre[x.fuente]}</b>
            <span className={styles.pagoMonto} style={{ color: x.ok ? '#34c759' : '#ff453a' }}>
              {pesos(x.monto)}
            </span>
            <small>{x.ok ? (saldo !== null ? PAGO_UI.tienes.replace('{m}', pesos(saldo)) : ' ') : PAGO_UI.noAlcanza}</small>
            <small className={styles.pagoPista}>{PAGO_UI.pista[x.fuente]}</small>
          </button>
        );
      })}
      {onCancelar && (
        <button type="button" className={styles.pagoCancelar} onClick={onCancelar}>
          {PAGO_UI.cancelar}
        </button>
      )}
    </div>
  );
}

/** El dibujo de lo que pagas, según lo que sigue después (`Cobro.tras`). */
export function DibujoCobro({ e, cobro, size = 56 }: { e: Estado; cobro: Cobro; size?: number }) {
  const [que, id] = (cobro.tras ?? '').split(':');
  if (que === 'mochila' && esCosaDeMochila(id)) return <IconoCosa que={id} size={size} />;
  if (que === 'lenceria') {
    const p = e.prendas.find((x) => x.id === id);
    const c = CONJUNTOS.find((x) => x.id === p?.conjunto) ?? CONJUNTOS[0];
    return <IconoLenceria color={c.color} encaje={c.encaje} size={size} />;
  }
  if (que === 'sicario') return <Cara piel="" pelo="" g={PISTOLA} size={size} />;
  if (que === 'taxi') return <DibujoTaxi size={size} />;
  return (
    <span className={styles.pagoRecibo} style={{ width: size, height: size }}>
      <Glifo id="tarjeta" size={size * 0.55} />
    </span>
  );
}

/** El panel completo: lo que pagas, dibujado, y con qué. */
export function PagoConDibujo({ e, cobro, onPagar, onCancelar }: { e: Estado; cobro: Cobro; onPagar: (f: Fuente) => void; onCancelar?: () => void }) {
  return (
    <>
      <div className={styles.pedido}>
        <DibujoCobro e={e} cobro={cobro} size={60} />
        <span>
          <b>{cobro.concepto}</b>
        </span>
        <span className={styles.cosaPrecio}>{pesos(cobro.monto)}</span>
      </div>
      <ElegirPago e={e} cobro={cobro} onPagar={onPagar} onCancelar={onCancelar} />
    </>
  );
}
