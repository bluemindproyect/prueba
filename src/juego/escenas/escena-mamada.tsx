'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { cambiarModo, nivelDe, resultadoM, startMamada, tickMamada, zoomDe } from '../reacciones/reacciones-mamada';
import { HONDO_MAMADA, PAREJA_MAMADA, fondo, posesDe, profundidadDe, vaiven as vaivenM } from '../animaciones/animacion-mamada';
import { POSTURAS, aEscena, agarrar, capasDe, conVida, encajar, gestoVivo, posesDePostura, rebotes } from '../animaciones/animacion-posturas';
import type { Pulso } from '../animaciones/animacion-posturas';
import type { Estado, Modo, ResultadoM } from '../reacciones/reacciones-mamada';
import { LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import type { Look } from '../datos/datos-lugares-personas-y-tiempos';
import { gestoPorId } from '../caras/caras-lista-de-gestos';
import type { Gesto } from '../caras/caras-lista-de-gestos';
// Los dos cuerpos son 3D: se dibujan con una cámara en el marco de siempre (x = 120, piso = 438).
import { ELLA_3D, contacto3D, dibujarCapas3D, hombre3D, oscurecer, poseDeElla, poseDeEl, ropaDeElla } from '../cuerpo3d/cuerpo-3d';
import type { Capa3D, Pose3D } from '../cuerpo3d/cuerpo-3d';
import { VISTA_MAMADA, mamadaDeCerca } from './dibujo-mamada-de-cerca';
import { ROPA_DESNUDA } from '../chica/chica-cuerpo-ropa-y-poses';
import { ACTOS, variable } from '../ajustes/ajustes';
import { SEPARACION_M } from '../reacciones/reacciones-mamada';
import { manchasSvg } from '../cuerpo3d/manchas';
import type { DondeManchas } from '../cuerpo3d/manchas';
import { articulaciones3D } from '../cuerpo3d/cuerpo-3d';
import { cn } from '@/lib/cn';
import styles from './escena-mamada.module.css';

const PASO = 90;
const GIRO = 60;
/** La mamada se ve de perfil: así la boca queda en el borde de la cara y su muslo no tapa la verga. */
const GIRO_MAMADA = 84;
const ELEV = 8;

/** El piso del marco de los cuerpos, para `encajar` (aquí se dibujan sin escalar). */
const PISO_M = 437;
/** De perrito se usa la misma postura que en el momento a solas (ajustes.json → actos.momento.posturas.perrito). */
const PERRITO = POSTURAS.perrito;
/** En la mamada la que se mueve es ella. */
const MUEVE_ELLA = { mueve: 'ella' } as const;
/** Segundos de cada vaivén según el ritmo. */
const RITMO_M = ACTOS.mamada.ritmo;

const g = (id: string): Gesto => gestoPorId(id) ?? (gestoPorId('neutra') as Gesto);

interface Props {
  onProgreso?: (s: Estado) => void;
  onOrgasm?: (r: ResultadoM) => void;
  onFinish?: (r: ResultadoM) => void;
  pausada?: boolean;
  modoInicial?: Modo;
  /** Los colores de él. */
  look?: Look;
  /** 0 a 100: más alta, él termina antes y deja más */
  intensidad?: number;
}

export function Mamada({
  onProgreso,
  onOrgasm,
  onFinish,
  pausada = false,
  modoInicial = 'mamada',
  look = LOOK_EL,
  intensidad = 50,
}: Props) {
  const intRef = useRef(intensidad);
  intRef.current = intensidad;
  const [s, setS] = useState<Estado>(() => startMamada(modoInicial));
  const [aprietaUI, setAprietaUI] = useState(false);
  const sRef = useRef(s);
  const aprieta = useRef(false);
  const quieto = useRef(pausada);
  const visto = useRef(0);
  // Reloj propio para el vaivén y los id únicos de los degradados.
  const reloj = useRef(0);
  const uid = useRef(0);
  const centroP = useRef<number | null>(null);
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
        const n = tickMamada(p, aprieta.current, dt, intRef.current);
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
  // Dónde le dejó las manchas la primera vez que terminó (se quedan).
  const manchas = useRef<DondeManchas | null>(null);
  const manchasFuerza = 0.6 + intensidad / 100;
  if (s.orgasmos > 0 && !manchas.current) manchas.current = esPerrito ? 'espalda' : 'cara';
  const color = corrida ? '#e0457b' : nivel > 70 ? '#e88fb0' : '#86c8ea';

  // --- 3D ---
  const pjElla = ELLA_3D;
  const pjEl = hombre3D(look);
  // El vaivén va más rápido mientras aprietas; el fondo del ritmo lo pone el modo.
  const ritmoV = aprietaUI || corrida ? 'rapido' : 'firme';
  const vv = vaivenM(reloj.current, ritmoV);
  const env = fondo('firme') + (1 - fondo('firme')) * vv;
  const prof = corrida ? 'garganta' : profundidadDe(nivel);
  const poses = posesDe(prof, env);
  // El pulso: con él se mueven la espalda y la cabeza, cambia la cara y rebota lo que cuelga.
  const pulso: Pulso = { fase: (reloj.current / RITMO_M[ritmoV]) * Math.PI * 2 - Math.PI / 2, intensidad: Math.max(nivel, aprietaUI ? 70 : 35), t: reloj.current };
  const caraEl = corrida ? 'rendido' : esPerrito ? 'ojoscerrados' : 'embobado';
  const ropaElla = ropaDeElla(ROPA_DESNUDA, ELLA_3D.c.piel);
  // Medio hueco entre los dos (en unidades del cuerpo): perrito SEPARACION_M; mamada, la del acto.
  const sep = esPerrito ? SEPARACION_M : variable('mamada', 'SEPARACION', 40);
  const giroBase = esPerrito ? GIRO : GIRO_MAMADA;
  const giroElla = esPerrito ? GIRO + 180 : giroBase;
  const giroEl = -giroBase;
  const pareja = esPerrito ? PERRITO : PAREJA_MAMADA;

  // Las poses sueltas, con vida. En la mamada la que se mueve es ella; de perrito, él.
  const sueltaElla: Pose3D = esPerrito
    ? conVida(PERRITO, 'ella', posesDePostura(PERRITO).ella, pulso)
    : conVida(MUEVE_ELLA, 'ella', { ...poseDeElla(poses.ella), ...PAREJA_MAMADA.extra?.ella, apoyo: 0 }, pulso);
  const sueltoEl: Pose3D = esPerrito
    ? conVida(PERRITO, 'el', { ...posesDePostura(PERRITO).el, ereccion: 1 }, pulso)
    : conVida(MUEVE_ELLA, 'el', { ...poseDeEl({ ...poses.el, ereccion: 1 }), ...PAREJA_MAMADA.extra?.el }, pulso);
  // Que embonen: su boca (o su entrada) llega a la verga con lo hondo que pide el vaivén.
  const [h0, h1] = esPerrito ? PERRITO.hondo : HONDO_MAMADA[prof];
  const hondo = corrida ? h1 : h0 + (h1 - h0) * env;
  const encaja = (n: Pose3D) =>
    encajar({
      ella: { pj: pjElla, n, giro: giroElla, escala: 1 },
      el: { pj: pjEl, n: sueltoEl, giro: giroEl, escala: 1 },
      elev: ELEV,
      ellaX: 120 - sep,
      otroX: 120 + sep,
      hacia: esPerrito ? 'entrada' : 'boca',
      hondo,
      mueve: 'el',
      reparto: esPerrito ? PERRITO.reparto : 0,
      piso: PISO_M,
    });
  // En la mamada él no se mueve: ella se dobla desde la cintura sin despegar las rodillas.
  const puesta = { n: sueltaElla, enc: encaja(sueltaElla) };
  const enc = puesta.enc;
  const ellaX = enc.ellaX, otroX = enc.otroX;
  // La cámara de perrito sigue el punto donde se tocan, suavizada para que no tiemble con el vaivén.
  if (centroP.current == null || !esPerrito) centroP.current = enc.punto[0];
  else centroP.current += (enc.punto[0] - centroP.current) * 0.12;
  // Las manos: él le agarra la cabeza (o la cadera) y ella se sostiene de sus piernas.
  const manos = agarrar(pareja, { pj: pjElla, n: puesta.n, giro: giroElla, escala: 1, x: ellaX, sube: 0 }, { pj: pjEl, n: { ...sueltoEl, pene: enc.pene }, giro: giroEl, escala: 1, x: otroX, sube: 0 }, ELEV, PISO_M);
  const poseElla = manos.ella, poseEl = manos.el;
  const caraElla = esPerrito ? (corrida ? 'rendido' : 'jadeo') : (poses.ella.cara ?? 'ojoscerrados');
  // En la mamada lo mira hacia arriba; de perrito la cara sigue cada embestida.
  const gestoElla = esPerrito ? gestoVivo(g(caraElla), 'ella', pulso) : { ...g(caraElla), my: -0.7, mx: 0.5, abre: (reloj.current % 3.1 < 0.12 ? 0.05 : g(caraElla).abre) };
  const gestoEl = gestoVivo(g(caraEl), 'el', pulso);
  const cuelga = rebotes(pulso);
  const brillo = Math.min(1, nivel / 90 + s.orgasmos * 0.3);
  const capasElla = dibujarCapas3D(pjElla, poseElla, { gesto: gestoElla, uid: `me${uid.current}`, giro: giroElla, elev: ELEV, ropaElla, brillo, ...cuelga });
  const capasEl = dibujarCapas3D(pjEl, poseEl, { gesto: gestoEl, uid: `mh${uid.current}`, giro: giroEl, elev: ELEV, ropaEl: null, brillo });
  // La mamada no usa los muñecos: es una ilustración de cerca, de perfil.
  const deCerca = esPerrito
    ? ''
    : mamadaDeCerca({
        hondo,
        t: reloj.current,
        ella: pjElla.c,
        el: pjEl.c,
        calor: brillo,
        ojos: corrida || prof === 'garganta' ? 'cerrados' : prof === 'honda' ? 'entre' : 'mira',
        leche: corrida ? 0.85 : manchas.current ? 0.45 : 0,
        uid: `mc${uid.current}`,
      });

  const capa = ({ quien, capa: c }: { quien: 'ella' | 'el'; capa: Capa3D }) =>
    quien === 'ella' ? (
      <g key={`ella${c}`} transform={`translate(${ellaX - 120} 0)`}>
        <g dangerouslySetInnerHTML={{ __html: capasElla[c] }} />
        {c === 'centro' && manchas.current && <g dangerouslySetInnerHTML={{ __html: manchasSvg(articulaciones3D(pjElla, poseElla, giroElla, ELEV), manchas.current, 1, manchasFuerza) }} />}
      </g>
    ) : (
      <g key={`el${c}`} transform={`translate(${otroX - 120} 0)`} dangerouslySetInnerHTML={{ __html: capasEl[c] }} />
    );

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
          viewBox={esPerrito ? `${(centroP.current - 150).toFixed(1)} 210 220 240` : VISTA_MAMADA}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={corrida ? 'Se está viniendo' : esPerrito ? 'Él la empuja por detrás' : 'Ella se la chupa'}
        >
          {esPerrito ? (
            <>
              {/* el piso */}
              <path d="M-40 438 H320" stroke="#000" strokeOpacity="0.14" strokeWidth="2" />
              <ellipse cx={(ellaX + otroX) / 2} cy="438" rx="90" ry="7" fill="#000" opacity="0.12" />
              {/* Cada cuerpo por capas, intercaladas: lo de allá, el centro y lo de acá. */}
              {capasDe(pareja).map(capa)}
            </>
          ) : (
            <g dangerouslySetInnerHTML={{ __html: deCerca }} />
          )}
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