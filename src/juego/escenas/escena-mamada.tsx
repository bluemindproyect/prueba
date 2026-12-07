'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { cambiarModo, nivelDe, resultadoM, startMamada, tickMamada, zoomDe } from '../reacciones/reacciones-mamada';
import { fondo, posesDe, profundidadDe, vaiven as vaivenM } from '../animaciones/animacion-mamada';
import type { Estado, Modo, ResultadoM } from '../reacciones/reacciones-mamada';
import { POSES } from '../chica/chica-cuerpo-ropa-y-poses';
import type { Pose } from '../chica/chica-cuerpo-ropa-y-poses';
import type { PoseChico } from '../chico/chico-cuerpo-y-poses';
import { LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import type { Look } from '../datos/datos-lugares-personas-y-tiempos';
import { gestoPorId } from '../caras/caras-lista-de-gestos';
import type { Gesto } from '../caras/caras-lista-de-gestos';
// Los dos cuerpos son 3D: se dibujan con una cámara en el marco de siempre (x = 120, piso = 438).
import { ELLA_3D, hombre3D, poseDeElla, poseDeEl, ropaDeElla, dibujarCuerpo3D } from '../cuerpo3d/cuerpo-3d';
import { ROPA_DESNUDA } from '../chica/chica-cuerpo-ropa-y-poses';
import { cn } from '@/lib/cn';
import styles from './escena-mamada.module.css';

const PASO = 90;
const GIRO = 60;
const ELEV = 8;

/** De perrito: ella doblada, él encima de su cadera. */
const PERRO_ELLA: Pose = { ...POSES[0], id: 'perro', nombre: 'De perrito', di: 44, fi: 20, dd: 44, fd: 20, inc: -32, cab: -14, sep: 26, rod: 30, flex: 62, cara: 'ojoscerrados' };
const PERRO_EL: PoseChico = { izq: [56, 78], der: [56, 78], cab: 14, inc: 22 };

const lerp = (a: number, b: number, k: number): number => a + (b - a) * Math.max(0, Math.min(1, k));

const g = (id: string): Gesto => gestoPorId(id) ?? (gestoPorId('neutra') as Gesto);

interface Props {
  onProgreso?: (s: Estado) => void;
  onOrgasm?: (r: ResultadoM) => void;
  onFinish?: (r: ResultadoM) => void;
  pausada?: boolean;
  modoInicial?: Modo;
  /** Los colores de él. */
  look?: Look;
}

export function Mamada({
  onProgreso,
  onOrgasm,
  onFinish,
  pausada = false,
  modoInicial = 'mamada',
  look = LOOK_EL,
}: Props) {
  const [s, setS] = useState<Estado>(() => startMamada(modoInicial));
  const [aprietaUI, setAprietaUI] = useState(false);
  const sRef = useRef(s);
  const aprieta = useRef(false);
  const quieto = useRef(pausada);
  const visto = useRef(0);
  // Reloj propio para el vaivén y los id únicos de los degradados.
  const reloj = useRef(0);
  const uid = useRef(0);
  uid.current += 1;
  const cbs = useRef({ onProgreso, onOrgasm, onFinish });
  cbs.current = { onProgreso, onOrgasm, onFinish };

  useEffect(() => {
    quieto.current = pausada;
  }, [pausada]);

  useEffect(() => {
    let prev = performance.now();
    const id = window.setInterval(() => {
      const ahora = performance.now();
      const dt = Math.min(0.3, (ahora - prev) / 1000);
      prev = ahora;
      if (document.hidden || quieto.current) return;
      reloj.current += dt;
      setS((p) => {
        const n = tickMamada(p, aprieta.current, dt);
        sRef.current = n;
        return n;
      });
    }, PASO);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    cbs.current.onProgreso?.(s);
  }, [s]);

  useEffect(() => {
    if (s.orgasmos <= visto.current) return;
    visto.current = s.orgasmos;
    const r = resultadoM(sRef.current);
    cbs.current.onOrgasm?.(r);
    cbs.current.onFinish?.(r);
  }, [s.orgasmos]);

  const bajar = useCallback(() => {
    aprieta.current = true;
    setAprietaUI(true);
  }, []);

  const subir = useCallback(() => {
    aprieta.current = false;
    setAprietaUI(false);
  }, []);

  const cambiar = useCallback(
    (modo: Modo) => {
      aprieta.current = false;
      setAprietaUI(false);
      setS((p) => {
        const n = cambiarModo(p, modo);
        sRef.current = n;
        return n;
      });
    },
    [],
  );

  useEffect(() => {
    const kd = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (!e.repeat) bajar();
      } else if (e.code === 'KeyP') {
        e.preventDefault();
        cambiar(sRef.current.modo === 'mamada' ? 'perrito' : 'mamada');
      }
    };
    const ku = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowRight') subir();
    };
    const fuera = () => subir();

    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', fuera);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', fuera);
    };
  }, [bajar, subir, cambiar]);

  const nivel = nivelDe(s);
  const z = zoomDe(s);
  const corrida = s.fase === 'corrida';
  const esPerrito = s.modo === 'perrito';
  const color = corrida ? '#e0457b' : nivel > 70 ? '#e88fb0' : '#86c8ea';

  // --- 3D ---
  const pjElla = ELLA_3D;
  const pjEl = hombre3D(look);
  // El vaivén va más rápido mientras aprietas; el fondo del ritmo lo pone el modo.
  const vv = vaivenM(reloj.current, aprietaUI || corrida ? 'rapido' : 'firme');
  const env = fondo('firme') + (1 - fondo('firme')) * vv;
  const prof = corrida ? 'garganta' : profundidadDe(nivel);
  const poses = posesDe(prof, env);
  const poseElla = esPerrito
    ? { ...poseDeElla(PERRO_ELLA), apoyo: 1, cab: -14 + env * 4 }
    : { ...poseDeElla(poses.ella), apoyo: 0.85 };
  const poseEl = esPerrito
    ? { ...poseDeEl(PERRO_EL), inc: 22 + env * 5 }
    : poseDeEl(poses.el);
  const caraElla = esPerrito ? (corrida ? 'rendido' : 'ojoscerrados') : (poses.ella.cara ?? 'ojoscerrados');
  const caraEl = corrida ? 'rendido' : esPerrito ? 'ojoscerrados' : 'embobado';
  const ropaElla = ropaDeElla(ROPA_DESNUDA, ELLA_3D.c.piel);
  // Al empujar se acerca; ella se echa un poco hacia delante.
  const empuje = esPerrito ? env * 5 : env * 2;
  const ellaX = 120 - 21 - (esPerrito ? empuje * 0.4 : 0);
  const otroX = 120 + 21 - empuje;

  return (
    <div className={styles.panel} role="dialog" aria-label="La mamada">
      <div className={styles.tabs}>
        <button
          type="button"
          className={cn(styles.tab, !esPerrito && styles.tabOn)}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => cambiar('mamada')}
        >
          Mamar
        </button>
        <button
          type="button"
          className={cn(styles.tab, esPerrito && styles.tabOn)}
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => cambiar('perrito')}
        >
          Perrito
        </button>
      </div>

      <div
        className={styles.marco}
        style={{
          transform: `scale(${1 + z})`,
          transformOrigin: esPerrito ? '58% 66%' : '60% 58%',
        }}
      >
        <svg
          viewBox={esPerrito ? '10 210 220 240' : '52 92 136 356'}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={corrida ? 'Se está viniendo' : esPerrito ? 'Él la empuja por detrás' : 'Ella se la chupa'}
        >
          {/* el piso */}
          <path d="M-40 438 H320" stroke="#000" strokeOpacity="0.14" strokeWidth="2" />
          <ellipse cx={(ellaX + otroX) / 2} cy="438" rx="66" ry="7" fill="#000" opacity="0.12" />
          {/* Ella primero: su cabeza tiene que taparle a él. */}
          <g transform={`translate(${ellaX - 120} 0)`}>
            <g
              dangerouslySetInnerHTML={{
                __html: dibujarCuerpo3D(pjElla, poseElla, {
                  gesto: g(caraElla),
                  uid: `me${uid.current}`,
                  giro: GIRO,
                  elev: ELEV,
                  ropaElla,
                }),
              }}
            />
          </g>
          <g transform={`translate(${otroX - 120} 0)`}>
            <g
              dangerouslySetInnerHTML={{
                __html: dibujarCuerpo3D(pjEl, poseEl, {
                  gesto: g(caraEl),
                  uid: `mh${uid.current}`,
                  giro: -GIRO,
                  elev: ELEV,
                  ropaEl: null,
                }),
              }}
            />
          </g>
        </svg>
      </div>

      <p className={styles.kick}>
        {corrida ? 'Se está viniendo' : esPerrito ? 'Aprieta para empujar' : 'Aprieta para mamarla'}
      </p>

      <div
        className={styles.barra}
        role="meter"
        aria-label="Lo cerca que está"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(nivel)}
      >
        <i style={{ height: `${nivel}%`, background: `linear-gradient(0deg, #86c8ea, ${color})` }} />
        <b style={{ bottom: '100%' }} />
        <em style={{ bottom: '78%' }} />
      </div>

      <p className={styles.chorros} aria-live="polite">
        {Math.floor(s.chorros)} chorros · {s.orgasmos} {s.orgasmos === 1 ? 'vez' : 'veces'}
      </p>

      <button
        type="button"
        draggable={false}
        className={cn(styles.boton, aprietaUI && styles.botonOn, corrida && styles.botonCorrida)}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          bajar();
        }}
        onPointerUp={subir}
        onPointerCancel={subir}
        onLostPointerCapture={subir}
        onContextMenu={(e) => e.preventDefault()}
      >
        {corrida ? 'Sigue, no pares' : esPerrito ? 'Empujar' : 'Mamar'}
        <small>{corrida ? 'suelta para acabar' : 'mantén apretado'}</small>
      </button>

      <p className={styles.zoom} aria-hidden>
        {z > 0 ? `zoom ${Math.round(z * 100)}%` : ''}
      </p>
    </div>
  );
}