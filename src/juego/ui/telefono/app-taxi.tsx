'use client';

import { useState } from 'react';
import { TAXI_UI } from '../../datos/textos-telefono-iphone';
import { lugaresDelMapa } from '../../reacciones/encierro';
import { lugarPorId, minutosDeIr, presentes, tramoEl } from '../../reacciones/reacciones-del-mundo';
import { animoDe } from '../../reacciones/telefono';
import { cobroTaxi, hayTaxi, minutosEnTaxi } from '../../reacciones/taxi';
import { cn } from '@/lib/cn';
import { CaraEl, con, pesos } from './comun';
import type { PropsApp } from './comun';
import { DibujoTaxi } from './cosas';
import { Insignia } from './iconos';
import { PagoConDibujo } from './pago';
import { InsigniaZona, nombreZona } from './zonas';
import styles from './telefono.module.css';

type Paso = 'donde' | 'como' | 'pago';
const PASOS: readonly Paso[] = ['donde', 'como', 'pago'];

/**
 * El taxi: escoges a dónde (cada zona con su edificio y, en cada cuarto, si está él o quién más),
 * luego cómo (caminando gratis o en taxi más rápido, que se paga) y te vas.
 */
export function AppTaxi({ e, viajar }: PropsApp) {
  const [paso, setPaso] = useState<Paso>('donde');
  const [destino, setDestino] = useState<string | null>(null);
  const todos = lugaresDelMapa(e);
  const zonas = [...new Set(todos.map((l) => l.zona))];
  const elEn = tramoEl(e).lugar;
  const dest = destino ? lugarPorId(e.ciclo, destino) : null;

  const elegir = (id: string) => {
    setDestino(id);
    setPaso('como');
  };
  const atras = () => setPaso(paso === 'pago' ? 'como' : 'donde');

  return (
    <>
      <div className={styles.cabeza}>
        {paso !== 'donde' && (
          <button type="button" className={styles.volver} onClick={atras}>
            {TAXI_UI.atras}
          </button>
        )}
      </div>
      <h2 className={styles.tituloApp}>{TAXI_UI.titulo}</h2>
      <div className={styles.cuerpo}>
        <div className={cn(styles.pasos, styles.pasosTaxi)}>
          {PASOS.map((p, i) => (
            <i key={p} className={cn(PASOS.indexOf(paso) >= i && styles.pasoOn)} />
          ))}
        </div>
        {!viajar && <p className={styles.avisoTaxi}>{TAXI_UI.noPuedes}</p>}

        {paso === 'donde' && (
          <>
            <p className={styles.seccion}>{TAXI_UI.aDonde}</p>
            {zonas.map((z) => {
              return (
                <div key={z} className={styles.zonaTaxi}>
                  <div className={styles.zonaTaxiCabeza}>
                    <InsigniaZona zona={z} />
                    <b>{nombreZona(e, z)}</b>
                  </div>
                  <div className={styles.cuartos}>
                    {todos
                      .filter((l) => l.zona === z)
                      .map((l) => {
                        const aqui = l.id === e.lugar;
                        const gente = presentes(e, l.id);
                        return (
                          <button key={l.id} type="button" className={cn(styles.cuarto, aqui && styles.cuartoAqui)} disabled={aqui || !viajar} onClick={() => elegir(l.id)}>
                            <span>{l.nombre}</span>
                            <span className={styles.pines}>
                              {aqui && <i className={styles.pinYo} title={TAXI_UI.aqui} />}
                              {elEn === l.id && <CaraEl animo={animoDe(e)} size={20} />}
                              {gente.slice(0, 3).map(({ p }) => (
                                <i key={p.id} className={styles.pinOtro} style={{ background: p.look.ropa }} title={p.nombre} />
                              ))}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              );
            })}
          </>
        )}

        {paso !== 'donde' && dest && (
          <div className={styles.destino}>
            <InsigniaZona zona={dest.zona} size={44} />
            <span>
              <b>{dest.nombre}</b>
              <small>{nombreZona(e, dest.zona)}</small>
            </span>
            {elEn === dest.id && (
              <span className={styles.elAhi}>
                <CaraEl animo={animoDe(e)} size={26} />
                {con(TAXI_UI.elAhi, e)}
              </span>
            )}
          </div>
        )}

        {paso === 'como' && dest && viajar && (
          <>
            <p className={styles.seccion}>{TAXI_UI.como}</p>
            <div className={styles.comoIr}>
              <button type="button" className={styles.modo} onClick={() => viajar(dest.id, null)}>
                <Insignia glifo="pasos" de="#8e8e93" a="#48484a" size={52} />
                <b>{TAXI_UI.caminando}</b>
                <span className={styles.modoMin}>{TAXI_UI.min.replace('{m}', String(minutosDeIr(e, dest.id)))}</span>
                <small>{TAXI_UI.gratis}</small>
              </button>
              {hayTaxi(e, dest.id) && (
                <button type="button" className={cn(styles.modo, styles.modoTaxi)} onClick={() => setPaso('pago')}>
                  <DibujoTaxi size={74} />
                  <b>{TAXI_UI.taxi}</b>
                  <span className={styles.modoMin}>{TAXI_UI.min.replace('{m}', String(minutosEnTaxi(e, dest.id)))}</span>
                  <small>{pesos(cobroTaxi(dest.id).monto)}</small>
                </button>
              )}
            </div>
          </>
        )}

        {paso === 'pago' && dest && viajar && (
          <div className={styles.checkout}>
            <PagoConDibujo e={e} cobro={cobroTaxi(dest.id)} onPagar={(f) => viajar(dest.id, f)} onCancelar={() => setPaso('como')} />
          </div>
        )}
      </div>
    </>
  );
}
