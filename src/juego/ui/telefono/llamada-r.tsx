'use client';

import { useState } from 'react';
import { LLAMADA_R, MOCHILA_UI } from '../../datos/textos-arma-y-sotano';
import { TARJETA } from '../../datos/textos-salidas';
import { SICARIO } from '../../datos/textos-telefono-contactos-caso';
import type { AppId } from '../../datos/textos-telefono-iphone';
import { cobroDeCosa, comprarConR, COSAS, cuantas, sePuedePedir } from '../../reacciones/arma-y-sotano';
import type { Cosa } from '../../reacciones/arma-y-sotano';
import { fuentesPara } from '../../reacciones/dinero';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import type { Fuente } from '../../reacciones/sistemas-estado';
import { cn } from '@/lib/cn';
import { Cara, PISTOLA, pesos } from './comun';
import type { Hacer } from './comun';
import { IconoCosa } from './cosas';
import { Glifo } from './iconos';
import styles from './telefono.module.css';

type Paso = 'pedido' | 'pago' | 'fin';
const PASOS: Paso[] = ['pedido', 'pago', 'fin'];

export const esCosa = (x: string | undefined | null): x is Cosa => !!x && (COSAS as readonly string[]).includes(x);

/** Lo que traes en cada forma de pago (para que se vea si alcanza). */
function saldoDe(e: Estado, f: Fuente): number | null {
  if (f === 'tarjeta' || f === 'partir') return e.tarjeta.saldo;
  if (f === 'efectivo') return e.efectivo;
  if (f === 'cartera') return e.cartera.efectivo;
  return null;
}

/**
 * La llamada a R., igual que la del psiquiátrico: eliges qué le pides (dibujos, con precio y lo
 * que ya traes), con qué le pagas, y te dice dónde recogerlo. Lo pagado cae en la mochila.
 */
export function LlamadaR({ e, hacer, inicial, abrir, onColgar }: { e: Estado; hacer: Hacer; inicial?: string | null; abrir: (a: AppId, s?: string) => void; onColgar: () => void }) {
  const pre = esCosa(inicial) && sePuedePedir(e, inicial) ? inicial : null;
  const [paso, setPaso] = useState<Paso>(pre ? 'pago' : 'pedido');
  const [que, setQue] = useState<Cosa | null>(pre);
  const [dicho, setDicho] = useState<string | null>(null);
  const cobro = que ? cobroDeCosa(que) : null;

  const voz = dicho ?? (paso === 'pedido' ? LLAMADA_R.contesta : paso === 'pago' && que && cobro ? LLAMADA_R.vozPago.replace('{c}', MOCHILA_UI.nombre[que]).replace('{m}', pesos(cobro.monto)) : '');

  const elegir = (x: Cosa) => {
    if (!sePuedePedir(e, x)) {
      setDicho(x === 'arma' ? LLAMADA_R.vozYaTienes : LLAMADA_R.vozSinPistola);
      return;
    }
    setQue(x);
    setDicho(null);
    setPaso('pago');
  };
  const pagarCon = (f: Fuente) => {
    if (!que) return;
    hacer((s) => comprarConR(s, que, f));
    setDicho(que === 'arma' || que === 'balas' ? LLAMADA_R.vozLocker : LLAMADA_R.vozTienda);
    setPaso('fin');
  };
  const otra = () => {
    setQue(null);
    setDicho(null);
    setPaso('pedido');
  };

  return (
    <div className={styles.llamada}>
      <div className={styles.rCara}>
        <Cara piel="" pelo="" g={PISTOLA} size={68} />
      </div>
      <h3 className={styles.llamadaQuien}>{SICARIO.nombre}</h3>
      <span className={styles.llamadaSub}>{LLAMADA_R.numero}</span>
      <div className={styles.pasos}>
        {PASOS.map((p, i) => (
          <i key={p} className={cn(PASOS.indexOf(paso) >= i && styles.pasoOn)} />
        ))}
      </div>
      {voz && <div className={styles.voz}>{voz}</div>}

      {paso === 'pedido' && (
        <>
          <span className={styles.nota}>{LLAMADA_R.quePides}</span>
          <div className={styles.cosas}>
            {COSAS.map((x) => {
              const ok = sePuedePedir(e, x);
              const n = cuantas(e, x);
              return (
                <button key={x} type="button" className={cn(styles.cosa, !ok && styles.cosaOff)} onClick={() => elegir(x)}>
                  <IconoCosa que={x} size={54} />
                  {n > 0 && <span className={styles.cosaN}>{x === 'arma' ? '✓' : n}</span>}
                  <b>{MOCHILA_UI.nombre[x]}</b>
                  <small>{ok ? LLAMADA_R.trae[x] : x === 'arma' ? LLAMADA_R.yaTienes : LLAMADA_R.sinPistola}</small>
                  <span className={styles.cosaPrecio}>{pesos(cobroDeCosa(x).monto)}</span>
                </button>
              );
            })}
          </div>
        </>
      )}

      {paso === 'pago' && que && cobro && (
        <>
          <div className={styles.pedido}>
            <IconoCosa que={que} size={64} />
            <span>
              <b>{MOCHILA_UI.nombre[que]}</b>
              <small>{LLAMADA_R.trae[que]}</small>
            </span>
            <span className={styles.cosaPrecio}>{pesos(cobro.monto)}</span>
          </div>
          <span className={styles.nota}>{LLAMADA_R.conQue}</span>
          {fuentesPara(e, cobro).map((f) => {
            const saldo = saldoDe(e, f.fuente);
            return (
              <button key={f.fuente} type="button" className={styles.opcion} disabled={!f.ok} onClick={() => pagarCon(f.fuente)}>
                <span>
                  <b>{TARJETA.fuente[f.fuente]}</b>
                  {saldo !== null && <small>{LLAMADA_R.tienes.replace('{m}', pesos(saldo))}</small>}
                </span>
                <span className={styles.peso} style={{ color: f.ok ? '#34c759' : '#ff3b30' }}>
                  {pesos(f.monto)}
                </span>
              </button>
            );
          })}
        </>
      )}

      {paso === 'fin' && que && (
        <>
          <div className={styles.entregado}>
            <IconoCosa que={que} size={96} />
            <span className={styles.palomita}>✓</span>
          </div>
          <button type="button" className={styles.opcion} onClick={() => abrir('mochila')}>
            <Glifo id="mochila" size={22} />
            <span>
              <b>{LLAMADA_R.verMochila}</b>
            </span>
          </button>
          <button type="button" className={styles.opcion} onClick={otra}>
            <Glifo id="auricular" size={20} />
            <span>
              <b>{LLAMADA_R.otraCosa}</b>
            </span>
          </button>
        </>
      )}

      <div className={styles.abajoLlamada}>
        {paso === 'pago' ? (
          <button type="button" className={cn(styles.redondo, styles.redondoGris)} onClick={otra}>
            {LLAMADA_R.atras}
          </button>
        ) : (
          <span style={{ width: 64 }} />
        )}
        <button type="button" className={cn(styles.redondo, styles.rojo)} onClick={onColgar} aria-label={LLAMADA_R.colgar}>
          <Glifo id="colgar" size={30} />
        </button>
        <span style={{ width: 64 }} />
      </div>
    </div>
  );
}
