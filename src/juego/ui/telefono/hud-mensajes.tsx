'use client';

import { useState } from 'react';
import { HUD, NOMBRE_CATEGORIA } from '../../datos/textos-mensajes-hud';
import type { CategoriaHud } from '../../datos/textos-mensajes-hud';
import type { GrupoHud } from '../../reacciones/mensajes-hud';
import { cn } from '@/lib/cn';
import { Glifo, Insignia } from './iconos';
import type { Glifo as TipoGlifo } from './iconos';
import styles from './telefono.module.css';

/** El dibujo y el color de cada categoría. */
const LOOK: Record<CategoriaHud, { glifo: TipoGlifo; de: string; a: string }> = {
  carino: { glifo: 'corazon', de: '#ff6f91', a: '#d6245a' },
  excusa: { glifo: 'pluma', de: '#8ec5ff', a: '#2a6fd6' },
  caliente: { glifo: 'llama', de: '#ffb04a', a: '#e2401c' },
  cortante: { glifo: 'mano', de: '#a5adba', a: '#59606b' },
  foto: { glifo: 'camara', de: '#c7c7cc', a: '#6e6e73' },
  tiempo: { glifo: 'reloj', de: '#ffd65a', a: '#e29a00' },
  cubrir: { glifo: 'escudo', de: '#6fe3a0', a: '#1f9d55' },
  favores: { glifo: 'llave', de: '#ffe08a', a: '#c79100' },
  pide: { glifo: 'bolsa', de: '#ffb36b', a: '#d4660f' },
  mentir: { glifo: 'pluma', de: '#b89cff', a: '#5a3aa8' },
  rogar: { glifo: 'gota', de: '#8fd3ff', a: '#1d7fc4' },
  amenazar: { glifo: 'rayo', de: '#ff7a6b', a: '#b3170a' },
  coquetear: { glifo: 'llama', de: '#ff8fc7', a: '#c2185b' },
  responder: { glifo: 'burbuja', de: '#6fe37a', a: '#1fae3c' },
  hijo: { glifo: 'casa', de: '#ffcf8a', a: '#c77a1a' },
  encargo: { glifo: 'cruzLatina', de: '#5a5a5e', a: '#1c1c1e' },
  llamar: { glifo: 'auricular', de: '#6fe37a', a: '#1fae3c' },
  invitar: { glifo: 'casa', de: '#ff7eb3', a: '#c2185b' },
};

/**
 * La barra de categorías sobre el chat: tocas un ícono y salen las frases de esa categoría.
 * Tocar una frase la manda; tocar otra vez el ícono cierra la lista.
 */
export function HudMensajes({ grupos, onElegir, apagado, aviso }: { grupos: GrupoHud[]; onElegir: (cat: CategoriaHud, id: string) => void; apagado?: boolean; aviso?: string }) {
  const [abierta, setAbierta] = useState<CategoriaHud | null>(null);
  const grupo = grupos.find((g) => g.cat === abierta);
  if (!grupos.length) return <p className={styles.hudNada}>{HUD.nadaQueDecir}</p>;
  return (
    <div className={styles.hud}>
      {grupo && (
        <div className={styles.hudOpciones}>
          {grupo.opciones.map((o) => (
            <button
              key={o.id}
              type="button"
              className={styles.hudOpcion}
              disabled={o.off}
              onClick={() => {
                onElegir(grupo.cat, o.id);
                setAbierta(null);
              }}
            >
              <span>{o.texto}</span>
              {o.detalle && <small>{o.detalle}</small>}
            </button>
          ))}
        </div>
      )}
      {apagado && <p className={styles.hudNada}>{aviso ?? HUD.apagado}</p>}
      <div className={styles.hudBarra}>
        {grupos.map((g) => {
          const l = LOOK[g.cat];
          const todasOff = g.opciones.every((o) => o.off);
          return (
            <button key={g.cat} type="button" className={cn(styles.hudCat, abierta === g.cat && styles.hudCatOn, todasOff && styles.hudCatOff)} onClick={() => setAbierta(abierta === g.cat ? null : g.cat)}>
              <Insignia glifo={l.glifo} de={l.de} a={l.a} size={34} redondo />
              <span>{NOMBRE_CATEGORIA[g.cat]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** El lápiz de «mensaje nuevo» en la lista de conversaciones. */
export function LapizNuevo({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className={styles.lapiz} aria-label={HUD.nuevo} onClick={onClick}>
      <Glifo id="pluma" size={20} color="#0a84ff" />
    </button>
  );
}
