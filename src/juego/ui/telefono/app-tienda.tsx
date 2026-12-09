'use client';

import { useState } from 'react';
import { CONJUNTOS, PRECIO_LENCERIA } from '../../datos/textos-lenceria';
import { TIENDA_UI } from '../../datos/textos-telefono-iphone';
import { cobroDeCosa } from '../../reacciones/arma-y-sotano';
import type { Cobro } from '../../reacciones/dinero';
import { cobroLenceria } from '../../reacciones/lenceria';
import { pagarYSeguir } from '../../reacciones/motor-tick';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import type { Fuente } from '../../reacciones/sistemas-estado';
import { cn } from '@/lib/cn';
import { con, pesos } from './comun';
import type { PropsApp } from './comun';
import { IconoCosa, IconoLenceria } from './cosas';
import { PagoConDibujo } from './pago';
import styles from './telefono.module.css';

type Mandado = 'bolsas' | 'pastillas';
const MANDADOS: readonly Mandado[] = ['bolsas', 'pastillas'];
type Item = { tipo: 'lenceria'; id: string } | { tipo: 'mandado'; que: Mandado };
type Paso = 'lista' | 'pago' | 'listo';
const PASOS: readonly Paso[] = ['lista', 'pago', 'listo'];

function cobroDeItem(e: Estado, it: Item): Cobro | null {
  if (it.tipo === 'mandado') return { ...cobroDeCosa(it.que), tras: `mochila:${it.que}` };
  const p = e.prendas.find((x) => x.id === it.id);
  return p ? cobroLenceria(e, p) : null;
}

/** El primer nombre corto del conjunto («conjunto negro de encaje» → «Negro»). */
const corto = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1);

/**
 * La tienda del teléfono, por pasos: escoges lo que quieres viendo el dibujo (y dónde quedó cada
 * conjunto: si te lo guardó él, aquí lo repones), pagas con las tarjetas dibujadas y te llega.
 */
export function AppTienda({ e, hacer, abrir }: PropsApp) {
  const [paso, setPaso] = useState<Paso>('lista');
  const [item, setItem] = useState<Item | null>(null);
  const cobro = item ? cobroDeItem(e, item) : null;

  const elegir = (it: Item) => {
    setItem(it);
    setPaso('pago');
  };
  const pagar = (f: Fuente) => {
    if (!cobro) return;
    hacer((s) => pagarYSeguir(s, cobro, f));
    setPaso('listo');
  };
  const volver = () => {
    setItem(null);
    setPaso('lista');
  };

  const dibujoItem = (it: Item, size: number) => {
    if (it.tipo === 'mandado') return <IconoCosa que={it.que} size={size} />;
    const p = e.prendas.find((x) => x.id === it.id);
    const c = CONJUNTOS.find((x) => x.id === p?.conjunto) ?? CONJUNTOS[0];
    return <IconoLenceria color={c.color} encaje={c.encaje} size={size} />;
  };

  return (
    <>
      <div className={styles.cabeza}>
        {paso !== 'lista' && (
          <button type="button" className={styles.volver} onClick={volver}>
            {TIENDA_UI.atras}
          </button>
        )}
      </div>
      <h2 className={styles.tituloApp}>{TIENDA_UI.titulo}</h2>
      <div className={styles.cuerpo}>
        <div className={cn(styles.pasos, styles.pasosClaro)}>
          {PASOS.map((p, i) => (
            <i key={p} className={cn(PASOS.indexOf(paso) >= i && styles.pasoOn)} />
          ))}
        </div>

        {paso === 'lista' && (
          <>
            <p className={styles.seccion}>{TIENDA_UI.lenceria}</p>
            <div className={styles.vitrina}>
              {e.prendas.map((p) => {
                const c = CONJUNTOS.find((x) => x.id === p.conjunto) ?? CONJUNTOS[0];
                const perdida = p.sitio === 'guardadaPorEl';
                return (
                  <button key={p.id} type="button" className={cn(styles.producto, !perdida && styles.productoTengo)} disabled={!perdida} onClick={() => elegir({ tipo: 'lenceria', id: p.id })}>
                    <IconoLenceria color={c.color} encaje={c.encaje} size={58} />
                    <b>{corto(c.id)}</b>
                    <span className={cn(styles.chip, perdida && styles.chipRojo)}>{con(TIENDA_UI.donde[p.sitio], e)}</span>
                    {perdida ? <span className={styles.comprar}>{`${TIENDA_UI.reponer} ${pesos(PRECIO_LENCERIA)}`}</span> : <small>{TIENDA_UI.laTienes}</small>}
                  </button>
                );
              })}
            </div>

            <p className={styles.seccion}>{TIENDA_UI.mandados}</p>
            <div className={cn(styles.vitrina, styles.vitrinaDos)}>
              {MANDADOS.map((m) => (
                <button key={m} type="button" className={styles.producto} onClick={() => elegir({ tipo: 'mandado', que: m })}>
                  <IconoCosa que={m} size={58} />
                  {e.mochila[m] > 0 && <span className={styles.cosaN}>{e.mochila[m]}</span>}
                  <b>{TIENDA_UI.nombre[m]}</b>
                  <small>{TIENDA_UI.trae[m]}</small>
                  <span className={styles.comprar}>{pesos(cobroDeCosa(m).monto)}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {paso === 'pago' && cobro && (
          <div className={styles.checkout}>
            <span className={styles.nota}>{TIENDA_UI.carrito}</span>
            <PagoConDibujo e={e} cobro={cobro} onPagar={pagar} onCancelar={volver} />
          </div>
        )}

        {paso === 'listo' && item && (
          <div className={styles.listo}>
            <div className={styles.entregado}>
              {dibujoItem(item, 110)}
              <span className={styles.palomita}>✓</span>
            </div>
            <b>{TIENDA_UI.enCamino}</b>
            <p>{item.tipo === 'lenceria' ? TIENDA_UI.llega.lenceria : TIENDA_UI.llega[item.que]}</p>
            <div className={styles.botones} style={{ justifyContent: 'center' }}>
              <button type="button" className={cn(styles.boton, styles.botonLleno)} onClick={volver}>
                {TIENDA_UI.seguir}
              </button>
              {item.tipo === 'mandado' && (
                <button type="button" className={styles.boton} onClick={() => abrir('mochila')}>
                  {TIENDA_UI.verMochila}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
