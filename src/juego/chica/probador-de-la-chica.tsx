'use client';

import { useEffect, useRef, useState } from 'react';
import { CaritaElla, Cuerpo, POSES, ROPA_BIKINI, ROPA_CASUAL, ROPA_DESNUDA, ROPA_ESCENA } from './chica-cuerpo-ropa-y-poses';
import type { Pose, Ropa } from './chica-cuerpo-ropa-y-poses';
import { gestoPorId, gestosDe } from '../caras/caras-lista-de-gestos';
import type { Gesto } from '../caras/caras-lista-de-gestos';
import { ELLA_ABRAZA, ELLA_ABRE, ELLA_ESPALDAS, ELLA_PEGADA } from '../animaciones/animacion-abrazo';
import { ELLA_AGACHA, ELLA_BAJA, ELLA_HONDO, ELLA_MAMA, ELLA_SALE, ELLA_TRAGA } from '../animaciones/animacion-mamada';
import { cn } from '@/lib/cn';
import styles from './probador-de-la-chica.module.css';

/**
 * PROBADOR DE ELLA: una ventana para ver a la muñeca con cualquier gesto, pose, ropa o acción
 * animada, sin tener que jugar hasta ese momento. Sirve para revisar lo que cambies en
 * `chica-cuerpo-ropa-y-poses.tsx`, `caras-lista-de-gestos.ts` o `animaciones/`.
 *
 * Para agregar una acción nueva al probador: suma una entrada a `ACCIONES` (lista de pasos).
 */

const PARADA = POSES[0];

/* ---------- ropa ---------- */

const ROPAS: readonly { id: string; nombre: string; ropa: Ropa }[] = [
  { id: 'casual', nombre: 'Vestido', ropa: ROPA_CASUAL },
  { id: 'escena', nombre: 'Short y top', ropa: ROPA_ESCENA },
  { id: 'bikini', nombre: 'Bikini', ropa: ROPA_BIKINI },
  { id: 'desnuda', nombre: 'Desnuda', ropa: ROPA_DESNUDA },
];

/* ---------- poses de las animaciones (además de POSES) ---------- */

const POSES_ANIMACION: readonly { pose: Pose; de: string }[] = [
  { pose: ELLA_ABRE, de: 'abrazo' },
  { pose: ELLA_ABRAZA, de: 'abrazo' },
  { pose: ELLA_PEGADA, de: 'abrazo' },
  { pose: ELLA_ESPALDAS, de: 'abrazo' },
  { pose: ELLA_BAJA, de: 'mamada' },
  { pose: ELLA_AGACHA, de: 'mamada' },
  { pose: ELLA_MAMA, de: 'mamada' },
  { pose: ELLA_HONDO, de: 'mamada' },
  { pose: ELLA_SALE, de: 'mamada' },
  { pose: ELLA_TRAGA, de: 'mamada' },
];

/* ---------- acciones: secuencias de poses ---------- */

interface Paso {
  pose: Pose;
  /** segundos que tarda en llegar a esta pose */
  ir: number;
  /** segundos que se queda quieta en ella */
  quedarse: number;
  /** cara de este paso (si no, la de la pose) */
  cara?: string;
}

interface Accion {
  id: string;
  ico: string;
  nombre: string;
  pasos: readonly Paso[];
  /** se repite hasta que elijas otra cosa */
  repetir?: boolean;
}

const pose = (id: string): Pose => POSES.find((p) => p.id === id) ?? PARADA;

const ACCIONES: readonly Accion[] = [
  {
    id: 'saludar',
    ico: '👋',
    nombre: 'Saludar',
    pasos: [
      { pose: pose('saluda'), ir: 0.4, quedarse: 0.3 },
      { pose: { ...pose('saluda'), fd: 130 }, ir: 0.25, quedarse: 0 },
      { pose: pose('saluda'), ir: 0.25, quedarse: 0 },
      { pose: { ...pose('saluda'), fd: 130 }, ir: 0.25, quedarse: 0 },
      { pose: pose('saluda'), ir: 0.25, quedarse: 0.5 },
      { pose: PARADA, ir: 0.5, quedarse: 0 },
    ],
  },
  {
    id: 'abrazar',
    ico: '🤍',
    nombre: 'Abrazar',
    pasos: [
      { pose: ELLA_ABRE, ir: 0.5, quedarse: 0.2 },
      { pose: ELLA_ABRAZA, ir: 0.7, quedarse: 1.2 },
      { pose: ELLA_PEGADA, ir: 0.5, quedarse: 1.2 },
      { pose: ELLA_ESPALDAS, ir: 0.7, quedarse: 1.2 },
      { pose: PARADA, ir: 0.8, quedarse: 0, cara: 'dulce' },
    ],
  },
  {
    id: 'seducir',
    ico: '💋',
    nombre: 'Seducir',
    pasos: [
      { pose: pose('cadera'), ir: 0.5, quedarse: 0.8 },
      { pose: pose('pelo'), ir: 0.5, quedarse: 0.8 },
      { pose: pose('deseo'), ir: 0.5, quedarse: 1 },
      { pose: PARADA, ir: 0.6, quedarse: 0, cara: 'seduccion' },
    ],
  },
  {
    id: 'arrodillarse',
    ico: '🧎‍♀️',
    nombre: 'Arrodillarse',
    pasos: [
      { pose: ELLA_BAJA, ir: 0.7, quedarse: 0.2 },
      { pose: ELLA_AGACHA, ir: 0.5, quedarse: 0.4 },
      { pose: ELLA_MAMA, ir: 0.5, quedarse: 0.6 },
      { pose: ELLA_HONDO, ir: 0.5, quedarse: 0.6 },
      { pose: ELLA_SALE, ir: 0.6, quedarse: 0.6 },
      { pose: ELLA_TRAGA, ir: 0.6, quedarse: 0.8 },
      { pose: PARADA, ir: 0.9, quedarse: 0 },
    ],
  },
  {
    id: 'vaiven',
    ico: '🔁',
    nombre: 'Vaivén (repite)',
    repetir: true,
    pasos: [
      { pose: ELLA_MAMA, ir: 0.45, quedarse: 0 },
      { pose: ELLA_HONDO, ir: 0.45, quedarse: 0 },
    ],
  },
  {
    id: 'ejercicio',
    ico: '🏋️',
    nombre: 'Ejercicio',
    pasos: [
      { pose: pose('estira'), ir: 0.6, quedarse: 0.4 },
      { pose: pose('sentadilla'), ir: 0.7, quedarse: 0.3 },
      { pose: pose('estira'), ir: 0.7, quedarse: 0.2 },
      { pose: pose('sentadilla'), ir: 0.7, quedarse: 0.3 },
      { pose: pose('agitada'), ir: 0.6, quedarse: 0.8 },
      { pose: pose('apoyada'), ir: 0.6, quedarse: 0.8 },
      { pose: PARADA, ir: 0.6, quedarse: 0 },
    ],
  },
  {
    id: 'desfile',
    ico: '🎞',
    nombre: 'Todas las poses',
    pasos: POSES.map((p) => ({ pose: p, ir: 0.45, quedarse: 0.7 })),
  },
];

/* ---------- mezcla de poses (incluye rodillas) ---------- */

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const suave = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

function mezclar(a: Pose, b: Pose, t: number): Pose {
  return {
    ...b,
    di: lerp(a.di, b.di, t),
    fi: lerp(a.fi, b.fi, t),
    dd: lerp(a.dd, b.dd, t),
    fd: lerp(a.fd, b.fd, t),
    inc: lerp(a.inc, b.inc, t),
    cab: lerp(a.cab, b.cab, t),
    sep: lerp(a.sep ?? 0, b.sep ?? 0, t),
    rod: lerp(a.rod ?? 0, b.rod ?? 0, t),
    baja: lerp(a.baja ?? 0, b.baja ?? 0, t),
    flex: lerp(a.flex ?? 0, b.flex ?? 0, t),
  };
}

const NEUTRA = (): Gesto => (gestoPorId('neutra') ?? gestosDe('ella')[0]) as Gesto;

type Pestana = 'gestos' | 'poses' | 'acciones' | 'ropa';

export function ProbadorDeLaChica({ onCerrar }: { onCerrar: () => void }) {
  const gestosElla = gestosDe('ella');
  const [pestana, setPestana] = useState<Pestana>('acciones');
  const [g, setG] = useState<Gesto>(NEUTRA);
  const [poseVista, setPoseVista] = useState<Pose>(PARADA);
  const [destino, setDestino] = useState<string>(PARADA.id);
  const [ropaId, setRopaId] = useState('casual');
  const [mojada, setMojada] = useState(false);
  const [despeinada, setDespeinada] = useState(false);
  const [caraDePose, setCaraDePose] = useState(true);
  const [accion, setAccion] = useState<string | null>(null);
  const [lento, setLento] = useState(false);

  const poseRef = useRef(poseVista);
  poseRef.current = poseVista;
  const raf = useRef(0);
  const caraDePoseRef = useRef(caraDePose);
  caraDePoseRef.current = caraDePose;
  const lentoRef = useRef(lento);
  lentoRef.current = lento;

  const parar = () => {
    cancelAnimationFrame(raf.current);
    setAccion(null);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // Esc cierra.
  useEffect(() => {
    const k = (ev: KeyboardEvent) => ev.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onCerrar]);

  /** Recorre una lista de pasos, mezclando de una pose a la siguiente. */
  const reproducir = (pasos: readonly Paso[], repetir = false, id: string | null = null) => {
    cancelAnimationFrame(raf.current);
    setAccion(id);
    let i = 0;
    let desde = poseRef.current;
    let t0 = performance.now();
    const ponerCara = (p: Paso) => {
      if (!caraDePoseRef.current) return;
      const c = gestoPorId(p.cara ?? p.pose.cara);
      if (c) setG(c);
    };
    ponerCara(pasos[0]);
    setDestino(pasos[0].pose.id);
    const cuadro = (ahora: number) => {
      const paso = pasos[i];
      const k = lentoRef.current ? 3 : 1;
      const dt = (ahora - t0) / 1000 / k;
      if (dt < paso.ir) {
        setPoseVista(mezclar(desde, paso.pose, suave(dt / Math.max(0.01, paso.ir))));
      } else {
        setPoseVista(paso.pose);
        if (dt >= paso.ir + paso.quedarse) {
          i += 1;
          if (i >= pasos.length) {
            if (!repetir) {
              setAccion(null);
              return;
            }
            i = 0;
          }
          desde = paso.pose;
          t0 = ahora;
          ponerCara(pasos[i]);
          setDestino(pasos[i].pose.id);
        }
      }
      raf.current = requestAnimationFrame(cuadro);
    };
    raf.current = requestAnimationFrame(cuadro);
  };

  const irAPose = (p: Pose) => reproducir([{ pose: p, ir: 0.4, quedarse: 0 }]);

  const alAzar = () => {
    parar();
    const todas = [...POSES, ...POSES_ANIMACION.map((x) => x.pose)];
    const p = todas[Math.floor(Math.random() * todas.length)];
    setG(gestosElla[Math.floor(Math.random() * gestosElla.length)]);
    setCaraDePose(false);
    caraDePoseRef.current = false;
    irAPose(p);
  };

  const ropa = ROPAS.find((r) => r.id === ropaId)?.ropa ?? ROPA_CASUAL;

  return (
    <div className={styles.velo} onClick={onCerrar}>
      <div className={styles.panel} role="dialog" aria-label="Probar a ella" onClick={(ev) => ev.stopPropagation()}>
        <header className={styles.cabeza}>
          <h2 className={styles.titulo}>🧪 Probar a ella</h2>
          <button type="button" className={styles.cerrar} onClick={onCerrar} aria-label="Cerrar">
            ✕
          </button>
        </header>

        <div className={styles.cuerpo}>
          {/* La muñeca */}
          <div className={styles.vista}>
            <svg viewBox="22 18 196 440" className={styles.muneca} role="img" aria-label={`${poseVista.nombre}: ${g.nombre}`}>
              <ellipse cx="120" cy="443" rx="50" ry="6" fill="#000" fillOpacity="0.25" />
              <Cuerpo g={g} ropa={ropa} pose={poseVista} mojada={mojada} despeinada={despeinada} />
            </svg>
            <dl className={styles.ficha}>
              <div>
                <dt>Pose</dt>
                <dd>
                  {poseVista.nombre} <code>{destino}</code>
                </dd>
              </div>
              <div>
                <dt>Gesto</dt>
                <dd>
                  {g.nombre} <code>{g.id}</code>
                </dd>
              </div>
            </dl>
          </div>

          {/* Los controles */}
          <div className={styles.controles}>
            <nav className={styles.pestanas} role="tablist">
              {(
                [
                  ['acciones', '▶ Acciones'],
                  ['poses', '🧍‍♀️ Poses'],
                  ['gestos', '🙂 Gestos'],
                  ['ropa', '👗 Ropa'],
                ] as const
              ).map(([id, txt]) => (
                <button key={id} type="button" role="tab" aria-selected={pestana === id} className={cn(styles.pestana, pestana === id && styles.pestanaOn)} onClick={() => setPestana(id)}>
                  {txt}
                </button>
              ))}
            </nav>

            <div className={styles.lista}>
              {pestana === 'acciones' && (
                <div className={styles.rejilla}>
                  {ACCIONES.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      className={cn(styles.boton, accion === a.id && styles.botonOn)}
                      onClick={() => (accion === a.id ? parar() : reproducir(a.pasos, a.repetir, a.id))}
                    >
                      <span className={styles.botonIco}>{accion === a.id ? '■' : a.ico}</span>
                      {a.nombre}
                    </button>
                  ))}
                </div>
              )}

              {pestana === 'poses' && (
                <>
                  <p className={styles.sub}>Poses normales</p>
                  <div className={styles.rejilla}>
                    {POSES.map((p) => (
                      <button key={p.id} type="button" className={cn(styles.boton, destino === p.id && styles.botonOn)} onClick={() => irAPose(p)}>
                        {p.nombre}
                      </button>
                    ))}
                  </div>
                  <p className={styles.sub}>Poses de las animaciones</p>
                  <div className={styles.rejilla}>
                    {POSES_ANIMACION.map(({ pose: p, de }) => (
                      <button key={p.id} type="button" className={cn(styles.boton, destino === p.id && styles.botonOn)} onClick={() => irAPose(p)}>
                        {p.nombre}
                        <small className={styles.de}>{de}</small>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {pestana === 'gestos' && (
                <div className={styles.rejillaCaras}>
                  {gestosElla.map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      className={cn(styles.cara, g.id === x.id && styles.botonOn)}
                      onClick={() => {
                        setCaraDePose(false);
                        setG(x);
                      }}
                      title={x.id}
                    >
                      <CaritaElla g={x} size={48} ropa={ropa} />
                      <span>{x.nombre}</span>
                    </button>
                  ))}
                </div>
              )}

              {pestana === 'ropa' && (
                <>
                  <div className={styles.rejilla}>
                    {ROPAS.map((r) => (
                      <button key={r.id} type="button" className={cn(styles.boton, ropaId === r.id && styles.botonOn)} onClick={() => setRopaId(r.id)}>
                        {r.nombre}
                      </button>
                    ))}
                  </div>
                  <label className={styles.check}>
                    <input type="checkbox" checked={mojada} onChange={(ev) => setMojada(ev.target.checked)} /> Pelo mojado
                  </label>
                  <label className={styles.check}>
                    <input type="checkbox" checked={despeinada} onChange={(ev) => setDespeinada(ev.target.checked)} /> Despeinada
                  </label>
                </>
              )}
            </div>

            <div className={styles.pie}>
              <label className={styles.check}>
                <input type="checkbox" checked={caraDePose} onChange={(ev) => setCaraDePose(ev.target.checked)} /> Cara de la pose
              </label>
              <label className={styles.check}>
                <input type="checkbox" checked={lento} onChange={(ev) => setLento(ev.target.checked)} /> Cámara lenta
              </label>
              <button type="button" className={styles.boton} onClick={alAzar}>
                🎲 Al azar
              </button>
              <button
                type="button"
                className={styles.boton}
                onClick={() => {
                  parar();
                  setG(NEUTRA());
                  irAPose(PARADA);
                }}
              >
                ↺ Reiniciar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
