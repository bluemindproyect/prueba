'use client';

import styles from './escena-auto.module.css';

interface Props {
  nombre: string;
  fase: 'trayecto' | 'detenida' | 'acercamiento';
  onDetener: () => void;
  onAcercarte: () => void;
  onContinuar: () => void;
}

/** Escena secundaria del traslado después de la discusión con Daniel. */
export function EscenaAuto({ nombre, fase, onDetener, onAcercarte, onContinuar }: Props) {
  return (
    <section className={styles.overlay} role="dialog" aria-modal="true" aria-label="En el auto">
      <div className={styles.scene}>
        <div className={styles.sky} />
        <div className={styles.road}><span /><span /><span /></div>
        <div className={styles.car} aria-hidden="true">
          <div className={styles.window}><i /><i /></div>
          <div className={styles.body} />
          <div className={styles.wheelOne} /><div className={styles.wheelTwo} />
          <div className={styles.lightOne} /><div className={styles.lightTwo} />
        </div>
        <div className={styles.copy}>
          <p className={styles.kicker}>Después de la discusión</p>
          {fase === 'trayecto' && <>
            <h2>De camino a casa</h2>
            <p>{nombre} sigue molesto por la discusión con Daniel. Te ofreciste a llevarlo para que pudiera tranquilizarse y hablar contigo lejos de él.</p>
            <p className={styles.hint}>El trayecto continúa. Puedes detenerte en un lugar apartado.</p>
            <button type="button" className={styles.primary} onClick={onDetener}>Detener el auto</button>
          </>}
          {fase === 'detenida' && <>
            <h2>Se quedan a solas</h2>
            <p>Apagas el motor. Por un momento ninguno dice nada. {nombre} mira hacia la calle y después se vuelve hacia ti.</p>
            <p className={styles.hint}>La discusión quedó atrás; ahora puedes decidir cómo acercarte.</p>
            <button type="button" className={styles.primary} onClick={onAcercarte}>Acercarte a {nombre}</button>
            <button type="button" className={styles.secondary} onClick={onContinuar}>Seguir llevándolo a casa</button>
          </>}
          {fase === 'acercamiento' && <>
            <h2>La conversación cambia</h2>
            <p>Te acercas y le preguntas si está bien. {nombre} deja de hablar de Daniel y empieza a prestarte atención a ti. La tensión entre ambos cambia el tono de la conversación.</p>
            <p className={styles.hint}>El encuentro queda abierto para continuar más adelante.</p>
            <button type="button" className={styles.primary} onClick={onContinuar}>Terminar el traslado</button>
          </>}
        </div>
      </div>
    </section>
  );
}
