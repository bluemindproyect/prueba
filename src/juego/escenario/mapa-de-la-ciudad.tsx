'use client';

import type { CSSProperties } from 'react';
import type { Escena } from '../datos/datos-lugares-personas-y-tiempos';
import { CALLE_UI } from '../datos/exterior/textos-calle';
import { cn } from '@/lib/cn';
import styles from './mapa-de-la-ciudad.module.css';

/**
 * El mapa visual: cada zona (tu casa, su trabajo, el gym...) es una manzana de la ciudad con
 * sus cuartos dentro. Encima de cada cuarto salen pines: tú, él (♥) y quien esté ahí.
 * Tocas un cuarto para ir. Solo dibuja: lo que pasa al ir lo decide `juego-principal.tsx`.
 */

export interface PersonaEnMapa {
  id: string;
  nombre: string;
  color: string;
}

export interface LugarEnMapa {
  id: string;
  nombre: string;
  privado: boolean;
  escena: Escena;
  /** estás aquí */
  aqui: boolean;
  /** él está aquí */
  el: boolean;
  gente: readonly PersonaEnMapa[];
}

export interface ZonaEnMapa {
  id: string;
  /** clave de `ESTILO_ZONA` (icono y color): casa, trabajo, gym, hotel, coche o casa-otro */
  tipo: string;
  nombre: string;
  lugares: readonly LugarEnMapa[];
}

/** Dibujito de cada tipo de cuarto. */
const ICONO_CUARTO: Record<Escena, string> = {
  cama: '🛏️',
  bano: '🛁',
  sotano: '📦',
  oficina: '💼',
  archivo: '🗄️',
  gym: '🏋️',
  vestidor: '🚿',
  hotel: '🛎️',
  bar: '🍸',
  coche: '🚗',
  carcel: '⛓️',
  psiquiatrico: '✚',
  hospital: '🏥',
  velorio: '🕯️',
  callejon: '🗑️',
};

/** Edificio y color de cada zona. Las casas de los demás usan `casa-otro`. */
const ESTILO_ZONA: Record<string, { ico: string; color: string }> = {
  casa: { ico: '🏠', color: '#e88fb0' },
  trabajo: { ico: '🏢', color: '#86c8ea' },
  gym: { ico: '💪', color: '#9ad48a' },
  hotel: { ico: '🏨', color: '#f0b35a' },
  coche: { ico: '🚗', color: '#c9a0ff' },
  'casa-otro': { ico: '🏡', color: '#d9a07a' },
  carcel: { ico: '⛓️', color: '#9aa0a8' },
  psiquiatrico: { ico: '✚', color: '#7fd1c4' },
  hospital: { ico: '🏥', color: '#a8d8f0' },
  velorio: { ico: '🕯️', color: '#b9a3c9' },
  callejon: { ico: '🧱', color: '#b07a5a' },
};

const estiloDe = (zona: string) => ESTILO_ZONA[zona] ?? ESTILO_ZONA['casa-otro'];
const inicial = (n: string): string => n.trim().charAt(0).toUpperCase();

interface Props {
  zonas: readonly ZonaEnMapa[];
  nombreEl: string;
  /** zona donde estás ahora (para saber cuánto tardas en llegar) */
  zonaActual: string;
  onIr: (lugarId: string) => void;
  onCerrar: () => void;
  /** salir a caminar por la calle; sin esto no sale el botón (ya estás afuera) */
  onPasear?: () => void;
}

export function MapaDeLaCiudad({ zonas, nombreEl, zonaActual, onIr, onCerrar, onPasear }: Props) {
  return (
    <div className={styles.velo} onClick={onCerrar}>
      <div className={styles.panel} role="dialog" aria-label="Mapa: a dónde vas" onClick={(ev) => ev.stopPropagation()}>
        <header className={styles.cabeza}>
          <h2 className={styles.titulo}>🗺 ¿A dónde vas?</h2>
          <button type="button" className={styles.cerrar} onClick={onCerrar} aria-label="Cerrar el mapa">
            ✕
          </button>
        </header>

        <div className={styles.ciudad}>
          {onPasear && (
            <button type="button" className={styles.pasear} onClick={onPasear}>
              <span className={styles.edificio} aria-hidden>
                🌳
              </span>
              <span>
                <b>{CALLE_UI.pasear}</b>
                <small>{CALLE_UI.pasearDetalle}</small>
              </span>
            </button>
          )}
          {zonas.map((z) => {
            const { ico, color } = estiloDe(z.tipo);
            const aquiZona = z.id === zonaActual;
            return (
              <section key={z.id} className={cn(styles.manzana, aquiZona && styles.manzanaAqui)} style={{ '--zona': color } as CSSProperties}>
                <div className={styles.manzanaCabeza}>
                  <span className={styles.edificio} aria-hidden>
                    {ico}
                  </span>
                  <span className={styles.zonaNombre}>{z.nombre}</span>
                  <span className={styles.tiempo}>{aquiZona ? 'aquí' : '20 min'}</span>
                </div>
                <div className={styles.cuartos}>
                  {z.lugares.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      className={cn(styles.cuarto, l.aqui && styles.cuartoAqui)}
                      disabled={l.aqui}
                      onClick={() => onIr(l.id)}
                      aria-label={`${l.nombre}${l.privado ? ', privado' : ''}${l.aqui ? ', estás aquí' : ''}${l.el ? `, ${nombreEl} está aquí` : ''}`}
                    >
                      <span className={styles.cuartoIco} aria-hidden>
                        {ICONO_CUARTO[l.escena]}
                      </span>
                      <span className={styles.cuartoNombre}>{l.nombre}</span>
                      {l.privado && (
                        <span className={styles.candado} title="Se puede cerrar la puerta">
                          🔒
                        </span>
                      )}
                      {(l.aqui || l.el || l.gente.length > 0) && (
                        <span className={styles.pines}>
                          {l.aqui && (
                            <span className={cn(styles.pin, styles.pinTu)} title="Tú">
                              Tú
                            </span>
                          )}
                          {l.el && (
                            <span className={cn(styles.pin, styles.pinEl)} title={nombreEl}>
                              ♥
                            </span>
                          )}
                          {l.gente.map((p) => (
                            <span key={p.id} className={styles.pin} style={{ background: p.color }} title={p.nombre}>
                              {inicial(p.nombre)}
                            </span>
                          ))}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        <footer className={styles.leyenda}>
          <span>
            <i className={cn(styles.pin, styles.pinTu)}>Tú</i> tú
          </span>
          <span>
            <i className={cn(styles.pin, styles.pinEl)}>♥</i> {nombreEl}
          </span>
          <span>
            <i className={styles.pin} style={{ background: '#7a6a8c' }}>
              M
            </i>{' '}
            otras personas
          </span>
          <span>🔒 privado</span>
          <span>Mismo lugar: 4 min</span>
        </footer>
      </div>
    </div>
  );
}
