'use client';

import { MOCHILA_UI } from '../../datos/textos-arma-y-sotano';
import { COSAS, cuantas, embolsarRopa, hayRopaManchada, sePuedePedir } from '../../reacciones/arma-y-sotano';
import type { Cosa } from '../../reacciones/arma-y-sotano';
import { cn } from '@/lib/cn';
import type { PropsApp } from './comun';
import { IconoCosa } from './cosas';
import { Glifo, Insignia } from './iconos';
import styles from './telefono.module.css';

/** Las balas que traes, una por una (hasta doce; las demás, en número). */
function Balas({ n }: { n: number }) {
  const ver = Math.min(n, 12);
  return (
    <span className={styles.tiraBalas} aria-hidden>
      {Array.from({ length: ver }, (_, i) => (
        <i key={i} />
      ))}
      {n > ver && <b>+{n - ver}</b>}
    </span>
  );
}

/**
 * La mochila por dentro: cuatro bolsillos con lo que traes dibujado. El bolsillo vacío se ve
 * como silueta y al tocarlo marca a R. con eso ya escogido.
 */
export function AppMochila({ e, hacer, abrir }: PropsApp) {
  const ropa = hayRopaManchada(e);
  const pedir = (x: Cosa) => abrir('llamar', sePuedePedir(e, x) ? `r:${x}` : 'r');

  return (
    <>
      <div className={styles.cabeza} />
      <h2 className={styles.tituloApp}>{MOCHILA_UI.titulo}</h2>
      <div className={styles.cuerpo}>
        <div className={styles.lona}>
          <div className={styles.bolsillos}>
            {COSAS.map((x) => {
              const n = cuantas(e, x);
              const vacio = n === 0;
              return (
                <button key={x} type="button" className={cn(styles.bolsillo, vacio && styles.bolsilloVacio)} onClick={() => pedir(x)} aria-label={MOCHILA_UI.nombre[x]}>
                  <IconoCosa que={x} size={64} apagado={vacio} />
                  {!vacio && x !== 'arma' && <span className={styles.cuantos}>×{n}</span>}
                  {x === 'arma' && !vacio && e.mochila.balas === 0 && <span className={cn(styles.cuantos, styles.cuantosRojo)}>{MOCHILA_UI.vacia}</span>}
                  {x === 'balas' && n > 0 && <Balas n={n} />}
                  <small className={styles.bolsilloNombre}>{MOCHILA_UI.nombre[x]}</small>
                  <span className={styles.bolsilloPedir}>
                    <Glifo id="auricular" size={11} />
                    {vacio ? MOCHILA_UI.vacio : MOCHILA_UI.mas}
                  </span>
                </button>
              );
            })}
          </div>
          <div className={styles.siempre}>
            <span>
              <Insignia glifo="telefono" de="#5a5d66" a="#1c1d21" size={34} />
              <small>{MOCHILA_UI.telefono}</small>
            </span>
            <span>
              <Insignia glifo="llave" de="#f0cf6a" a="#a87a1c" size={34} />
              <small>{MOCHILA_UI.llaves}</small>
            </span>
          </div>
        </div>

        {ropa && (
          <button type="button" className={cn(styles.embolsar, e.mochila.bolsas < 1 && styles.cosaOff)} disabled={e.mochila.bolsas < 1} onClick={() => hacer(embolsarRopa)}>
            <span className={styles.embolsarDibujo}>
              <Insignia glifo="camisa" de="#ff8fa3" a="#c23b57" size={40} />
              <Glifo id="flecha" size={18} color="#6e6e73" />
              <IconoCosa que="bolsas" size={44} />
            </span>
            <span>
              <b>{MOCHILA_UI.embolsar}</b>
              <small>{MOCHILA_UI.embolsarDetalle}</small>
            </span>
          </button>
        )}

        <button type="button" className={styles.llamarR} onClick={() => abrir('llamar', 'r')}>
          <Glifo id="auricular" size={20} />
          {MOCHILA_UI.llamarR}
        </button>
      </div>
    </>
  );
}
