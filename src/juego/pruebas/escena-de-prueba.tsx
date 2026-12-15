'use client';
/**
 * ESCENA DE PRUEBA (página /pruebas)
 * ==================================
 * Él y ella como se ven en el juego, vestidos y de pie. Eliges qué hace ella y los dos se mueven:
 * primero la acción de ella y luego la reacción de él. Es una muestra aparte para probar ideas:
 * no guarda nada y el juego principal no la usa.
 *
 * Los movimientos (posturas, caras, tiempos) están en `acciones-de-prueba.ts`. Aquí solo se dibuja.
 */
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { PIEL, ROPA_CASUAL } from '../chica/chica-cuerpo-ropa-y-poses';
import { ELLA_3D, dibujarCuerpo3D, hombre3D, ropaDeElla } from '../cuerpo3d/cuerpo-3d';
import { LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import { ACCIONES, REPOSO, cuerpoDeEl, cuerpoDeElla, duracionDe, momentoEn, reaccionDesde } from './acciones-de-prueba';
import type { Accion, Figura, Momento } from './acciones-de-prueba';
import styles from './escena-de-prueba.module.css';

/* tamaño de la escena y de los muñecos dentro de ella */
const ANCHO = 360;
const ALTO = 300;
const PISO = 280;
const ESCALA = 0.6;
/** no dibujar más seguido que esto (ms): dibujar a los dos cuesta, y así el celular va holgado */
const ENTRE_CUADROS = 22;
/** cuánto sigue viva la escena al terminar la acción (s), para que se vea el temblor o la respiración del final */
const COLA = 2.5;

const EL = hombre3D(LOOK_EL);
const ROPA_EL = { arriba: LOOK_EL.ropa, abajo: LOOK_EL.pantalon, zapatos: '#3a2f2a' };
const ROPA_ELLA = ropaDeElla(ROPA_CASUAL, PIEL);

/** Dónde va cada muñeco: él mira a la derecha (dir 1) y ella a la izquierda (dir −1). */
function poner(f: Figura, dir: 1 | -1): string {
  const x = f.x - 120 * ESCALA * dir;
  const y = PISO - 437 * ESCALA + f.sube;
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(ESCALA * dir).toFixed(3)} ${ESCALA.toFixed(3)})`;
}

function dibujoDeEl(f: Figura, uid: string): string {
  return dibujarCuerpo3D(EL, cuerpoDeEl(f.postura), { gesto: f.cara, uid, giro: f.giro, ropaEl: ROPA_EL });
}

function dibujoDeElla(f: Figura, uid: string): string {
  return dibujarCuerpo3D(ELLA_3D, cuerpoDeElla(f.postura), { gesto: f.cara, uid, giro: f.giro, ropaElla: ROPA_ELLA });
}

export default function EscenaDePrueba() {
  const base = useId().replace(/[^a-zA-Z0-9]/g, '');
  const uidEl = `pe${base}`;
  const uidElla = `pa${base}`;

  const [elegida, setElegida] = useState<Accion | null>(null);
  const [seVeLaReaccion, setSeVeLaReaccion] = useState(false);

  const gEl = useRef<SVGGElement>(null);
  const gElla = useRef<SVGGElement>(null);
  const sombraEl = useRef<SVGEllipseElement>(null);
  const sombraElla = useRef<SVGEllipseElement>(null);
  /** cómo están los dos ahora mismo: de aquí arranca la siguiente acción */
  const ahora = useRef<Momento>(REPOSO);
  const cuadro = useRef(0);

  /* el primer dibujo (los dos parados) sale ya en la página, sin esperar al navegador */
  const inicio = useMemo(
    () => ({ el: dibujoDeEl(REPOSO.el, uidEl), ella: dibujoDeElla(REPOSO.ella, uidElla) }),
    [uidEl, uidElla],
  );

  const pintar = useCallback(
    (m: Momento) => {
      ahora.current = m;
      if (gEl.current) {
        gEl.current.innerHTML = dibujoDeEl(m.el, uidEl);
        gEl.current.setAttribute('transform', poner(m.el, 1));
      }
      if (gElla.current) {
        gElla.current.innerHTML = dibujoDeElla(m.ella, uidElla);
        gElla.current.setAttribute('transform', poner(m.ella, -1));
      }
      sombraEl.current?.setAttribute('cx', m.el.x.toFixed(1));
      sombraElla.current?.setAttribute('cx', m.ella.x.toFixed(1));
    },
    [uidEl, uidElla],
  );

  const hacer = useCallback(
    (a: Accion) => {
      cancelAnimationFrame(cuadro.current);
      setElegida(a);
      setSeVeLaReaccion(false);
      const desde = ahora.current;
      const total = duracionDe(a);
      const cuandoReacciona = reaccionDesde(a);

      /* quien pidió menos movimiento en su aparato ve el final de una vez */
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pintar(momentoEn(a, total, desde));
        setSeVeLaReaccion(true);
        return;
      }

      const arranque = performance.now();
      let ultimo = 0;
      let yaAviso = false;
      const paso = (t: number) => {
        const seg = (t - arranque) / 1000;
        if (t - ultimo >= ENTRE_CUADROS) {
          ultimo = t;
          pintar(momentoEn(a, seg, desde));
          if (!yaAviso && seg >= cuandoReacciona) {
            yaAviso = true;
            setSeVeLaReaccion(true);
          }
        }
        if (seg < total + COLA) cuadro.current = requestAnimationFrame(paso);
      };
      cuadro.current = requestAnimationFrame(paso);
    },
    [pintar],
  );

  useEffect(() => () => cancelAnimationFrame(cuadro.current), []);

  return (
    <div className={styles.pagina}>
      <main className={styles.centro}>
        <h1 className={styles.titulo}>Él y ella</h1>
        <p className={styles.ayuda}>Elige qué hace ella y mira cómo reacciona él.</p>

        <nav className={styles.pestanas} aria-label="Pruebas">
          <span className={`${styles.pestana} ${styles.activa}`} aria-current="page">Los dos</span>
          <a className={styles.pestana} href="/pruebas.html#menu">Menú en círculo</a>
          <a className={styles.pestana} href="/pruebas.html#movimiento">Movimiento</a>
        </nav>

        <section className={styles.tarjeta}>
          <svg className={styles.escena} viewBox={`0 0 ${ANCHO} ${ALTO}`} role="img" aria-label="Él a la izquierda y ella a la derecha">
            <rect x="0" y={PISO} width={ANCHO} height="1" fill="#E3E6E3" />
            <ellipse ref={sombraEl} cx={REPOSO.el.x} cy={PISO + 2} rx="30" ry="4" fill="#1B1F1C" opacity="0.06" />
            <ellipse ref={sombraElla} cx={REPOSO.ella.x} cy={PISO + 2} rx="26" ry="4" fill="#1B1F1C" opacity="0.06" />
            <g ref={gEl} transform={poner(REPOSO.el, 1)} dangerouslySetInnerHTML={{ __html: inicio.el }} />
            <g ref={gElla} transform={poner(REPOSO.ella, -1)} dangerouslySetInnerHTML={{ __html: inicio.ella }} />
          </svg>
          <p className={styles.nota} aria-live="polite">
            {elegida ? (seVeLaReaccion ? elegida.reaccion : ' ') : 'Toca una acción de abajo.'}
          </p>
        </section>

        <div className={styles.acciones}>
          {ACCIONES.map((a) => (
            <button
              key={a.id}
              type="button"
              className={`${styles.accion} ${elegida?.id === a.id ? styles.accionElegida : ''}`}
              onClick={() => hacer(a)}
            >
              {a.nombre}
            </button>
          ))}
        </div>

        {elegida && (
          <button type="button" className={styles.otraVez} onClick={() => hacer(elegida)}>
            Otra vez <span aria-hidden="true">→</span>
          </button>
        )}

        <p className={styles.ayuda}>Es una muestra aparte. El juego principal no cambió.</p>
      </main>
    </div>
  );
}
