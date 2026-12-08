'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { mezclarExtras, piernasDe } from '../cuerpo3d/cuerpo-3d';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { AJUSTES } from '../ajustes/ajustes';
import type { AccionProbador, Ajustes, PasoProbador, PoseChicoAjuste } from '../ajustes/ajustes';
import { Cuerpo, ROPA_BIKINI, ROPA_CASUAL, ROPA_DESNUDA, ROPA_ESCENA } from '../chica/chica-cuerpo-ropa-y-poses';
import type { Pose, Ropa } from '../chica/chica-cuerpo-ropa-y-poses';
import { CuerpoChico } from '../chico/chico-cuerpo-y-poses';
import { ASPECTO_EL, ASPECTO_ELLA, Rostro } from '../caras/cara-dibujo';
import type { Aspecto } from '../caras/cara-dibujo';
import { X, parse, serializar } from '../caras/caras-lista-de-gestos';
import type { Extra, Gesto, Quien } from '../caras/caras-lista-de-gestos';
import { LOOK_EL } from '../datos/datos-lugares-personas-y-tiempos';
import { cn } from '@/lib/cn';
import { POSTURAS, VerActo } from './editor-ver-acto';
import { Manijas, puntosDe } from './manijas-articulaciones';
import styles from './editor-panel.module.css';

/**
 * EDITOR DE MONOS Y ACCIONES (/editor)
 * ====================================
 * Edita `ajustes/ajustes.json` con vista previa en vivo y lo guarda en el disco (solo con
 * `npm run dev`). La pestaña «Código» abre y guarda cualquier archivo de `src/juego`.
 * Cada guardado deja una copia del archivo anterior en `.respaldos/`.
 */

const ARCHIVO_AJUSTES = 'src/juego/ajustes/ajustes.json';
const aTexto = (a: Ajustes): string => `${JSON.stringify(a, null, 2)}\n`;
const clonar = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

type Pestana = 'acto' | 'monos' | 'actos' | 'secuencias' | 'gestos' | 'acciones' | 'codigo';
type Ruta = (string | number)[];

function leer(obj: unknown, ruta: Ruta): unknown {
  return ruta.reduce<unknown>((o, k) => (o == null ? undefined : (o as Record<string | number, unknown>)[k]), obj);
}
function escribir<T>(obj: T, ruta: Ruta, valor: unknown): T {
  const copia = clonar(obj);
  let o = copia as unknown as Record<string | number, unknown>;
  for (const k of ruta.slice(0, -1)) o = o[k] as Record<string | number, unknown>;
  o[ruta[ruta.length - 1]] = valor;
  return copia;
}

/* ---------- textos de ayuda ---------- */

const AYUDA: Record<string, string> = {
  di: 'Brazo izquierdo: hombro (0 colgando, 90 horizontal, 180 arriba)',
  fi: 'Antebrazo izquierdo (negativo = hacia adentro)',
  dd: 'Brazo derecho: hombro',
  fd: 'Antebrazo derecho',
  inc: 'Inclinación del cuerpo (+ adelante)',
  cab: 'Inclinación de la cabeza',
  sep: 'Separación de las piernas',
  rod: 'Rodillas hacia afuera (+) o adentro (−)',
  baja: 'Cuánto baja el cuerpo',
  flex: 'Cuánto baja: 0 de pie · 58 arrodillada derecha · 110 sentada sobre los talones',
  inclinar: 'Todo el cuerpo: −90 boca arriba, +90 boca abajo',
  pi: 'Brazo izquierdo hacia adelante (+) o atrás (−)',
  pfi: 'Antebrazo izquierdo hacia adelante',
  pd: 'Brazo derecho hacia adelante (+) o atrás (−)',
  pfd: 'Antebrazo derecho hacia adelante',
  dobla: 'Dobla el torso desde la cintura (+ adelante)',
  cabF: 'Cabeza hacia adelante (+) o atrás (−)',
  cadera: '3D directo: pierna hacia adelante. Si no lo tocas, sale de flex',
  rodilla: '3D directo: cuánto dobla la rodilla (175 = sentada en los talones)',
  pie: '3D directo: ángulo del pie',
  TERMINA_EN: 'Excitación (0–100) a la que él termina. 100 = al tope',
  SEPARACION_PERRITO: 'Distancia entre los dos de perrito (ella en cuatro, él detrás)',
  ACABA_TRAS: 'Segundos después de que él termina en que la escena se cierra sola (0 = tú decides)',
  ladear: 'Todo el cuerpo de lado: ±90 acostada de lado',
  SEPARACION: 'Distancia entre los dos (px)',
  Y_RODILLAS: 'Hundirla más (px). El cuerpo 3D ya se apoya solo en el piso: déjalo en 0',
  T_ABRIR: 'Segundos para abrir',
  T_CERRAR: 'Segundos para cerrar los brazos',
  T_PEGAR: 'Segundos para pegarse',
  T_MANTENER: 'Segundos que se quedan abrazados',
  T_MENEO: 'Segundos por cada meneo de cadera',
  T_SOLTAR: 'Segundos para soltarse',
  T_DESPUES: 'Segundos que dura la cara de después',
  NIVEL_PEGADO: 'Excitación (0–100) desde la que se pega con brazos al cuello',
  NIVEL_ESPALDAS: 'Excitación (0–100) desde la que se pone de espaldas',
  SOSPECHA_BAJA_NIVEL: 'Con esta sospecha o más, el abrazo baja un nivel',
  FUERZA_MINIMA: 'Fuerza del abrazo con sospecha 100 (0 a 1)',
  T_BAJAR: 'Segundos para arrodillarse',
  T_MAMAR: 'Periodo base del vaivén (s)',
  T_HUNDIR: 'Segundos para hundirse',
  T_SALIR: 'Segundos para salir a respirar',
  T_LIMPIAR: 'Segundos para limpiarse',
  T_TRAGAR: 'Segundos para tragar',
  NIVEL_HONDA: 'Excitación desde la que llega hondo',
  NIVEL_GARGANTA: 'Excitación desde la que llega a la garganta',
  TOPE: 'Excitación máxima a la que sube sola',
  GIRO: 'Ángulo de cámara (grados)',
  ELEV: 'Picado de la cámara (grados)',
  META_BASE: 'Carga para que él termine la primera vez (más alto = aguanta más)',
  META_PASO: 'Cuánto más hace falta por cada orgasmo',
  META_TOPE: 'Carga máxima necesaria',
  SUBIDA: 'Velocidad de subida al apretar',
  SUBIDA_PASO: 'Subida extra por orgasmo',
  CAIDA: 'Velocidad de bajada al soltar',
  CAIDA_PASO: 'Bajada extra por orgasmo',
  PISO: 'Fracción de la carga que nunca se pierde',
  CORRIDA_MIN: 'Segundos mínimos de la corrida',
  GIRO_M: 'Ángulo de cámara del minijuego',
  ELEV_M: 'Picado de cámara del minijuego',
  SEPARACION_M: 'Medio hueco entre los dos (px)',
  ritmo: 'Segundos por vaivén según el ritmo',
  fondo: 'Cuánto queda siempre metido (0 a 1)',
  mecer: 'Segundos por vaivén de la pareja',
  empuje: 'Velocidad del empuje de perrito (rad/s)',
  sube: 'Excitación que sube por segundo',
};

const ROPAS: { id: string; nombre: string; ropa: Ropa }[] = [
  { id: 'casual', nombre: 'Vestido', ropa: ROPA_CASUAL },
  { id: 'escena', nombre: 'Short y top', ropa: ROPA_ESCENA },
  { id: 'bikini', nombre: 'Bikini', ropa: ROPA_BIKINI },
  { id: 'desnuda', nombre: 'Desnuda', ropa: ROPA_DESNUDA },
];

const CAMPOS_ELLA: { k: keyof Pose; min: number; max: number; calc?: (p: Pose) => number }[] = [
  { k: 'di', min: -180, max: 180 },
  { k: 'fi', min: -180, max: 180 },
  { k: 'dd', min: -180, max: 180 },
  { k: 'fd', min: -180, max: 180 },
  { k: 'inc', min: -40, max: 40 },
  { k: 'cab', min: -30, max: 30 },
  { k: 'sep', min: 0, max: 45 },
  { k: 'rod', min: -20, max: 40 },
  { k: 'baja', min: 0, max: 120 },
  { k: 'flex', min: 0, max: 110 },
  { k: 'inclinar', min: -100, max: 100 },
  { k: 'ladear', min: -180, max: 180 },
  { k: 'pi', min: -90, max: 150 },
  { k: 'pfi', min: -120, max: 150 },
  { k: 'pd', min: -90, max: 150 },
  { k: 'pfd', min: -120, max: 150 },
  { k: 'dobla', min: -40, max: 90 },
  { k: 'cabF', min: -40, max: 50 },
  { k: 'cadera', min: -60, max: 130, calc: (p) => Math.round(piernasDe(p).cadera) },
  { k: 'rodilla', min: 0, max: 175, calc: (p) => Math.round(piernasDe(p).rodilla) },
  { k: 'pie', min: -60, max: 120, calc: (p) => Math.round(piernasDe(p).pie) },
];

const CAMPOS_EL: { k: string; nombre: string; min: number; max: number; ruta: Ruta; paso?: number; def?: number; calc?: (p: PoseChicoAjuste) => number; soloDesnudo?: boolean }[] = [
  { k: 'izq0', nombre: 'Brazo izq · hombro', min: -180, max: 180, ruta: ['izq', 0] },
  { k: 'izq1', nombre: 'Brazo izq · antebrazo', min: -180, max: 180, ruta: ['izq', 1] },
  { k: 'der0', nombre: 'Brazo der · hombro', min: -180, max: 180, ruta: ['der', 0] },
  { k: 'der1', nombre: 'Brazo der · antebrazo', min: -180, max: 180, ruta: ['der', 1] },
  { k: 'cab', nombre: 'Cabeza', min: -30, max: 30, ruta: ['cab'] },
  { k: 'inc', nombre: 'Inclinación', min: -20, max: 40, ruta: ['inc'] },
  { k: 'flex', nombre: 'Flexión de rodilla', min: 0, max: 110, ruta: ['flex'] },
  { k: 'sep', nombre: 'Separación de pies', min: 0, max: 45, ruta: ['sep'] },
  { k: 'baja', nombre: 'Baja el cuerpo', min: 0, max: 120, ruta: ['baja'] },
  { k: 'inclinar', nombre: 'Acostar (− boca arriba, + boca abajo)', min: -100, max: 100, ruta: ['inclinar'] },
  { k: 'ladear', nombre: 'Girar de lado (todo el cuerpo)', min: -180, max: 180, ruta: ['ladear'] },
  { k: 'pi', nombre: 'Brazo izq hacia adelante', min: -90, max: 150, ruta: ['pi'] },
  { k: 'pfi', nombre: 'Antebrazo izq hacia adelante', min: -120, max: 150, ruta: ['pfi'] },
  { k: 'pd', nombre: 'Brazo der hacia adelante', min: -90, max: 150, ruta: ['pd'] },
  { k: 'pfd', nombre: 'Antebrazo der hacia adelante', min: -120, max: 150, ruta: ['pfd'] },
  { k: 'dobla', nombre: 'Doblar el torso (adelante +)', min: -40, max: 90, ruta: ['dobla'] },
  { k: 'cabF', nombre: 'Cabeza adelante (asiente)', min: -40, max: 50, ruta: ['cabF'] },
  { k: 'cadera', nombre: 'Cadera (pierna adelante, 3D)', min: -60, max: 130, ruta: ['cadera'], calc: (p) => Math.round(piernasDe(p, 'el').cadera) },
  { k: 'rodilla', nombre: 'Rodilla (3D)', min: 0, max: 175, ruta: ['rodilla'], calc: (p) => Math.round(piernasDe(p, 'el').rodilla) },
  { k: 'pie', nombre: 'Pie (3D)', min: -60, max: 120, ruta: ['pie'], calc: (p) => Math.round(piernasDe(p, 'el').pie) },
  { k: 'pene', nombre: 'Pene: ángulo (0 colgando, 90 al frente, >90 arriba)', min: -30, max: 140, ruta: ['pene'], def: 9, soloDesnudo: true },
  { k: 'peneLado', nombre: 'Pene: hacia un lado', min: -70, max: 70, ruta: ['peneLado'], soloDesnudo: true },
  { k: 'peneLargo', nombre: 'Pene: largo', min: 0.5, max: 1.8, ruta: ['peneLargo'], paso: 0.05, def: 1, soloDesnudo: true },
];

const CAMPOS_GESTO: { k: keyof Gesto; nombre: string; min: number; max: number; paso: number }[] = [
  { k: 'a', nombre: 'Cejas: tristes ↔ enojadas', min: -1, max: 1, paso: 0.05 },
  { k: 'h', nombre: 'Cejas: bajas ↔ altas', min: -1, max: 1, paso: 0.05 },
  { k: 'as', nombre: 'Ceja derecha más alta', min: -1, max: 1, paso: 0.05 },
  { k: 'abre', nombre: 'Apertura de ojos', min: 0, max: 1.6, paso: 0.05 },
  { k: 'mx', nombre: 'Mirada ← →', min: -1, max: 1, paso: 0.05 },
  { k: 'my', nombre: 'Mirada ↑ ↓', min: -1, max: 1, paso: 0.05 },
  { k: 'k', nombre: 'Boca: triste ↔ sonrisa', min: -1, max: 1, paso: 0.05 },
  { k: 'open', nombre: 'Boca abierta', min: 0, max: 1, paso: 0.05 },
  { k: 'w', nombre: 'Ancho de boca', min: 0.4, max: 1.6, paso: 0.05 },
  { k: 'lado', nombre: 'Comisura derecha arriba', min: -1, max: 1, paso: 0.05 },
];
const FORMAS = ['Normal', 'Feliz (arco)', 'Cerrados', 'Entrecerrados'];
const EXTRAS: Extra[] = Object.values(X);
const ASPECTO_OTRO: Aspecto = { piel: '#e3b58e', pelo: '#2a1a12' };
const ASPECTO_DE: Record<Quien, Aspecto> = { el: ASPECTO_EL, ella: ASPECTO_ELLA, otro: ASPECTO_OTRO };
const QUIEN_NOMBRE: Record<Quien, string> = { el: 'Él', ella: 'Ella', otro: 'Los otros' };

/* ---------- piezas sueltas ---------- */

function Deslizador({ nombre, ayuda, valor, min, max, paso = 1, onCambio }: { nombre: string; ayuda?: string; valor: number; min: number; max: number; paso?: number; onCambio: (v: number) => void }) {
  return (
    <label className={styles.slider} title={ayuda}>
      <span className={styles.sliderNombre}>
        {nombre}
        {ayuda && <small>{ayuda}</small>}
      </span>
      <input type="range" min={min} max={max} step={paso} value={valor} onChange={(e) => onCambio(Number(e.target.value))} />
      <input type="number" className={styles.num} step={paso} value={valor} onChange={(e) => onCambio(Number(e.target.value))} />
    </label>
  );
}

function Numero({ valor, onCambio, paso = 0.01 }: { valor: number; onCambio: (v: number) => void; paso?: number }) {
  return <input type="number" className={styles.num} step={paso} value={valor} onChange={(e) => onCambio(Number(e.target.value))} />;
}

function Seccion({ titulo, children, extra }: { titulo: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <section className={styles.seccion}>
      <header className={styles.seccionCabeza}>
        <h3>{titulo}</h3>
        {extra}
      </header>
      {children}
    </section>
  );
}

/* ---------- mezcla de poses (para reproducir secuencias) ---------- */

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
    ...mezclarExtras(a, b, t),
    inclinar: lerp(a.inclinar ?? 0, b.inclinar ?? 0, t),
    ladear: lerp(a.ladear ?? 0, b.ladear ?? 0, t),
  };
}

/* ---------- listas de monos ---------- */

interface Entrada {
  quien: 'ella' | 'el';
  ruta: Ruta;
  grupo: string;
  /** las poses de los actos están amarradas al código: no se pueden borrar ni renombrar su clave */
  fija: boolean;
  clave: string;
}

function entradasDe(a: Ajustes): Entrada[] {
  const out: Entrada[] = a.ella.poses.map((p, i) => ({ quien: 'ella', ruta: ['ella', 'poses', i], grupo: 'Ella · poses sueltas', fija: false, clave: p.id }));
  out.push({ quien: 'el', ruta: ['el', 'parado'], grupo: 'Él · de pie', fija: true, clave: 'parado' });
  for (const [id, acto] of Object.entries(a.actos)) {
    for (const k of Object.keys(acto.ella)) out.push({ quien: 'ella', ruta: ['actos', id, 'ella', k], grupo: `Ella · ${acto.nombre}`, fija: true, clave: k });
    for (const k of Object.keys(acto.el)) out.push({ quien: 'el', ruta: ['actos', id, 'el', k], grupo: `Él · ${acto.nombre}`, fija: true, clave: k });
  }
  for (const k of Object.keys(a.actos.momento.reaccionesEl)) out.push({ quien: 'el', ruta: ['actos', 'momento', 'reaccionesEl', k], grupo: 'Él · cuando los descubre', fija: true, clave: k });
  return out;
}

/** Todas las referencias de pose de ella para las secuencias: `id` o `acto/CLAVE`. */
function refsElla(a: Ajustes): { ref: string; nombre: string }[] {
  const out = a.ella.poses.map((p) => ({ ref: p.id, nombre: p.nombre }));
  for (const [id, acto] of Object.entries(a.actos)) for (const [k, p] of Object.entries(acto.ella)) out.push({ ref: `${id}/${k}`, nombre: `${acto.nombre} · ${p.nombre}` });
  return out;
}
function poseDeRef(a: Ajustes, ref: string): Pose | undefined {
  const [acto, clave] = ref.split('/');
  if (clave) return (a.actos as unknown as Record<string, { ella: Record<string, Pose> } | undefined>)[acto]?.ella[clave];
  return a.ella.poses.find((p) => p.id === ref);
}

/* =====================================================================
   EL PANEL
   ===================================================================== */

export default function EditorPanel() {
  const [aj, setAj] = useState<Ajustes>(() => clonar(AJUSTES));
  const [guardado, setGuardado] = useState<string>(() => aTexto(AJUSTES));
  const [pestana, setPestana] = useState<Pestana>('acto');
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error' | 'info'; texto: string } | null>(null);
  const [soloLectura, setSoloLectura] = useState(false);
  const sucio = aTexto(aj) !== guardado;

  const avisar = (tipo: 'ok' | 'error' | 'info', texto: string) => setAviso({ tipo, texto });

  // Carga lo que hay en el disco (puede ser más nuevo que lo que trae el bundle).
  const recargar = useCallback(async () => {
    try {
      const r = await fetch(`/api/editor?archivo=${encodeURIComponent(ARCHIVO_AJUSTES)}`, { cache: 'no-store' });
      if (r.status === 403) {
        setSoloLectura(true);
        return;
      }
      const j = (await r.json()) as { contenido?: string; error?: string };
      if (!j.contenido) throw new Error(j.error ?? 'Sin contenido');
      const datos = JSON.parse(j.contenido) as Ajustes;
      setAj(datos);
      setGuardado(aTexto(datos));
    } catch (err) {
      avisar('error', `No se pudo leer ajustes.json: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, []);
  useEffect(() => {
    void recargar();
  }, [recargar]);

  const guardar = useCallback(async () => {
    const texto = aTexto(aj);
    try {
      const r = await fetch('/api/editor', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ archivo: ARCHIVO_AJUSTES, contenido: texto }) });
      const j = (await r.json()) as { ok?: boolean; error?: string };
      if (!r.ok || !j.ok) throw new Error(j.error ?? `Error ${r.status}`);
      setGuardado(texto);
      avisar('ok', 'Guardado en ajustes.json. El juego ya usa los cambios.');
    } catch (err) {
      avisar('error', `No se guardó: ${err instanceof Error ? err.message : String(err)}`);
    }
  }, [aj]);

  const descargar = () => {
    const url = URL.createObjectURL(new Blob([aTexto(aj)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ajustes.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Ctrl+S guarda los ajustes (en la pestaña de código guarda el archivo abierto).
  const guardarRef = useRef(guardar);
  guardarRef.current = guardar;
  const pestanaRef = useRef(pestana);
  pestanaRef.current = pestana;
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && pestanaRef.current !== 'codigo') {
        e.preventDefault();
        void guardarRef.current();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);

  // Avisa si cierras con cambios sin guardar.
  useEffect(() => {
    if (!sucio) return;
    const k = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', k);
    return () => window.removeEventListener('beforeunload', k);
  }, [sucio]);

  const poner = (ruta: Ruta, valor: unknown) => setAj((a) => escribir(a, ruta, valor));

  /* gestos ya armados con lo que estás editando */
  const gestos = useMemo(() => {
    const out: Gesto[] = [];
    for (const q of ['el', 'ella', 'otro'] as Quien[]) for (const fila of aj.gestos[q]) out.push(parse(q, fila));
    return out;
  }, [aj.gestos]);
  const gesto = useCallback((id: string | undefined, quien: Quien = 'ella'): Gesto => gestos.find((g) => g.id === id) ?? gestos.find((g) => g.quien === quien) ?? gestos[0], [gestos]);

  /* ---------- MONOS ---------- */
  const entradas = useMemo(() => entradasDe(aj), [aj]);
  const [selMono, setSelMono] = useState<string>(JSON.stringify(['ella', 'poses', 0]));
  const entrada = entradas.find((e) => JSON.stringify(e.ruta) === selMono) ?? entradas[0];
  const [ropaId, setRopaId] = useState('casual');
  const [desnudo, setDesnudo] = useState(false);
  const [gestoEl, setGestoEl] = useState('sereno');
  const [camara, setCamara] = useState(0);
  const [pareja, setPareja] = useState<string>('');
  const [filtro, setFiltro] = useState('');
  const [borrando, setBorrando] = useState(false);
  const [articulaciones, setArticulaciones] = useState(true);
  const ropa = ROPAS.find((r) => r.id === ropaId)?.ropa ?? ROPA_CASUAL;

  const elegirMono = (e: Entrada) => {
    setSelMono(JSON.stringify(e.ruta));
    setBorrando(false);
    // Si es de un acto, propone como pareja la primera pose del otro en el mismo acto.
    if (e.ruta[0] === 'actos' && e.ruta[2] !== 'reaccionesEl') {
      const otroLado = e.quien === 'ella' ? 'el' : 'ella';
      const acto = aj.actos[e.ruta[1] as keyof Ajustes['actos']];
      const claves = Object.keys(acto[otroLado]);
      const i = Math.min(claves.length - 1, Object.keys(acto[e.quien]).indexOf(e.clave));
      if (claves.length) setPareja(JSON.stringify(['actos', e.ruta[1], otroLado, claves[Math.max(0, i)]]));
    }
  };
  const irAMono = (ruta: Ruta) => {
    const e = entradas.find((x) => JSON.stringify(x.ruta) === JSON.stringify(ruta));
    if (e) elegirMono(e);
    setPestana('monos');
  };

  const nuevaPose = (base?: Pose) => {
    const p: Pose = base ? { ...clonar(base), id: `${base.id}2`, nombre: `${base.nombre} (copia)` } : { ...clonar(aj.ella.poses[0]), id: `pose${aj.ella.poses.length + 1}`, nombre: 'Pose nueva' };
    setAj((a) => ({ ...a, ella: { poses: [...a.ella.poses, p] } }));
    setSelMono(JSON.stringify(['ella', 'poses', aj.ella.poses.length]));
  };
  const borrarPose = (i: number) => {
    setAj((a) => ({ ...a, ella: { poses: a.ella.poses.filter((_, j) => j !== i) } }));
    setSelMono(JSON.stringify(['ella', 'poses', 0]));
    setBorrando(false);
  };

  /* ---------- SECUENCIAS ---------- */
  const [selSec, setSelSec] = useState(0);
  const [vistaSec, setVistaSec] = useState<{ pose: Pose; cara?: string } | null>(null);
  const [tocando, setTocando] = useState<number | null>(null);
  const [lento, setLento] = useState(false);
  const raf = useRef(0);
  const lentoRef = useRef(lento);
  lentoRef.current = lento;
  const parar = () => {
    cancelAnimationFrame(raf.current);
    setTocando(null);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const pasosResueltos = (s: AccionProbador): { pose: Pose; ir: number; quedarse: number; cara?: string }[] =>
    s.todas
      ? aj.ella.poses.map((p) => ({ pose: p, ir: 0.45, quedarse: 0.7 }))
      : s.pasos.map((p) => ({ pose: { ...(poseDeRef(aj, p.pose) ?? aj.ella.poses[0]), ...(p.cambios ?? {}) }, ir: p.ir, quedarse: p.quedarse, cara: p.cara }));

  const reproducir = (i: number) => {
    cancelAnimationFrame(raf.current);
    const s = aj.probador;
    const pasos = pasosResueltos(s[i]);
    if (!pasos.length) return;
    setTocando(i);
    let desde = vistaSec?.pose ?? aj.ella.poses[0];
    let n = 0;
    let t0 = performance.now();
    const cuadro = (ahora: number) => {
      const paso = pasos[n];
      const dt = (ahora - t0) / 1000 / (lentoRef.current ? 3 : 1);
      const k = paso.ir > 0 ? suave(dt / paso.ir) : 1;
      setVistaSec({ pose: mezclar(desde, paso.pose, k), cara: paso.cara ?? paso.pose.cara });
      if (dt >= paso.ir + paso.quedarse) {
        desde = paso.pose;
        n += 1;
        t0 = ahora;
        if (n >= pasos.length) {
          if (!s[i].repetir) {
            setTocando(null);
            return;
          }
          n = 0;
        }
      }
      raf.current = requestAnimationFrame(cuadro);
    };
    raf.current = requestAnimationFrame(cuadro);
  };

  /* ---------- GESTOS ---------- */
  const [quienG, setQuienG] = useState<Quien>('ella');
  const [selG, setSelG] = useState(0);
  const filaG = aj.gestos[quienG][selG] ?? aj.gestos[quienG][0];
  const gestoSel = filaG ? parse(quienG, filaG) : null;
  const ponerGesto = (g: Gesto) => setAj((a) => escribir(a, ['gestos', quienG, selG], serializar(g)));

  /* ---------- CÓDIGO ---------- */
  const [archivos, setArchivos] = useState<string[]>([]);
  const [archivo, setArchivo] = useState<string | null>(null);
  const [codigo, setCodigo] = useState('');
  const [codigoGuardado, setCodigoGuardado] = useState('');
  const codigoSucio = codigo !== codigoGuardado;

  useEffect(() => {
    if (pestana !== 'codigo' || archivos.length) return;
    fetch('/api/editor', { cache: 'no-store' })
      .then((r) => (r.status === 403 ? (setSoloLectura(true), { archivos: [] }) : r.json()))
      .then((j: { archivos?: string[] }) => setArchivos(j.archivos ?? []))
      .catch(() => avisar('error', 'No se pudo listar los archivos.'));
  }, [pestana, archivos.length]);

  const abrir = async (rel: string) => {
    if (codigoSucio && archivo && !window.confirm(`Hay cambios sin guardar en ${archivo}. ¿Descartarlos?`)) return;
    const r = await fetch(`/api/editor?archivo=${encodeURIComponent(rel)}`, { cache: 'no-store' });
    const j = (await r.json()) as { contenido?: string; error?: string };
    if (j.contenido === undefined) return avisar('error', j.error ?? 'No se pudo abrir.');
    setArchivo(rel);
    setCodigo(j.contenido);
    setCodigoGuardado(j.contenido);
  };

  const guardarCodigo = useCallback(async () => {
    if (!archivo) return;
    const r = await fetch('/api/editor', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ archivo, contenido: codigo }) });
    const j = (await r.json()) as { ok?: boolean; error?: string };
    if (!r.ok || !j.ok) return avisar('error', `No se guardó: ${j.error ?? r.status}`);
    setCodigoGuardado(codigo);
    avisar('ok', `Guardado ${archivo}. Si algo se rompe, el error sale en la pantalla del juego y hay copia en .respaldos/.`);
    if (archivo === ARCHIVO_AJUSTES) void recargar();
  }, [archivo, codigo, recargar]);

  const teclaCodigo = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      void guardarCodigo();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const t = e.currentTarget;
      const { selectionStart: a, selectionEnd: b } = t;
      const nuevo = `${codigo.slice(0, a)}  ${codigo.slice(b)}`;
      setCodigo(nuevo);
      requestAnimationFrame(() => {
        t.selectionStart = t.selectionEnd = a + 2;
      });
    }
  };

  /* =====================================================================
     RENDER
     ===================================================================== */

  const vistaMono = (() => {
    if (!entrada) return null;
    const valor = leer(aj, entrada.ruta);
    const otra = pareja ? (leer(aj, JSON.parse(pareja) as Ruta) as Pose | PoseChicoAjuste | undefined) : undefined;
    const ella = entrada.quien === 'ella' ? (valor as Pose) : (otra as Pose | undefined);
    const el = entrada.quien === 'el' ? (valor as PoseChicoAjuste) : (otra as PoseChicoAjuste | undefined);
    const dos = !!ella && !!el;
    // El recuadro crece si alguno está acostado o girado y se sale del marco normal.
    const caja = (() => {
      let [x0, y0, x1, y1] = dos ? [-40, 18, 280, 458] : [22, 18, 218, 458];
      const meter = (q: Record<string, [number, number]>, dx: number) => {
        for (const [x, y] of Object.values(q)) {
          x0 = Math.min(x0, x + dx - 50);
          x1 = Math.max(x1, x + dx + 50);
          y0 = Math.min(y0, y - 60);
        }
      };
      if (ella) meter(puntosDe('ella', ella, dos ? Math.max(camara, 40) : camara, 5), dos ? -46 : 0);
      if (el) meter(puntosDe('el', el, dos ? -Math.max(camara, 40) : camara, 5), dos ? 46 : 0);
      return `${x0} ${y0} ${x1 - x0} ${y1 - y0}`;
    })();
    const gEl = gesto(gestoEl, 'el');
    return (
      <svg viewBox={caja} className={styles.muneco} role="img" aria-label="Vista previa">
        <ellipse cx="120" cy="443" rx={dos ? 110 : 50} ry="6" fill="#000" fillOpacity="0.25" />
        {ella && (
          <g transform={dos ? 'translate(-46 0)' : undefined}>
            <Cuerpo g={gesto(ella.cara, 'ella')} ropa={ropa} pose={ella} giro={dos ? Math.max(camara, 40) : camara} />
          </g>
        )}
        {el && (
          <g transform={dos ? 'translate(46 0)' : undefined}>
            <CuerpoChico look={LOOK_EL} g={gEl} pose={el} desnudo={desnudo} giro={dos ? -Math.max(camara, 40) : camara} />
          </g>
        )}
        {/* manijas de las articulaciones del mono elegido, encima de todo */}
        {articulaciones && entrada.quien === 'ella' && ella && (
          <g transform={dos ? 'translate(-46 0)' : undefined}>
            <Manijas quien="ella" pose={ella} giro={dos ? Math.max(camara, 40) : camara} onCambio={(p) => poner(entrada.ruta, p)} />
          </g>
        )}
        {articulaciones && entrada.quien === 'el' && el && (
          <g transform={dos ? 'translate(46 0)' : undefined}>
            <Manijas quien="el" pose={el} giro={dos ? -Math.max(camara, 40) : camara} desnudo={desnudo} onCambio={(p) => poner(entrada.ruta, p)} />
          </g>
        )}
      </svg>
    );
  })();

  /** Botones para acostar o girar todo el cuerpo de la pose en `ruta`. */
  const Posturas = ({ ruta }: { ruta: Ruta }) => (
    <div className={styles.posturas}>
      Todo el cuerpo:
      {POSTURAS.map(([nombre, inc, lad]) => (
        <button key={nombre} type="button" onClick={() => setAj((a) => escribir(escribir(a, [...ruta, 'inclinar'], inc), [...ruta, 'ladear'], lad))}>
          {nombre}
        </button>
      ))}
      <button type="button" title="Borra cadera/rodilla/pie directos: la pierna vuelve a salir de flex" onClick={() => setAj((a) => ['cadera', 'rodilla', 'pie'].reduce((x, k) => escribir(x, [...ruta, k], undefined), a))}>
        ↺ Piernas según flex
      </button>
      <small>Para verlo acostado de perfil, gira la «Cámara».</small>
    </div>
  );

  const editorMono = (() => {
    if (!entrada) return null;
    const valor = leer(aj, entrada.ruta);
    if (entrada.quien === 'ella') {
      const p = valor as Pose;
      const i = entrada.ruta[0] === 'ella' ? (entrada.ruta[2] as number) : -1;
      return (
        <>
          <div className={styles.fila}>
            <label className={styles.campo}>
              <span>id</span>
              <input value={p.id} onChange={(e) => poner([...entrada.ruta, 'id'], e.target.value)} />
            </label>
            <label className={styles.campo}>
              <span>Nombre</span>
              <input value={p.nombre} onChange={(e) => poner([...entrada.ruta, 'nombre'], e.target.value)} />
            </label>
            <label className={styles.campo}>
              <span>Cara</span>
              <select value={p.cara} onChange={(e) => poner([...entrada.ruta, 'cara'], e.target.value)}>
                {gestos.map((g) => (
                  <option key={`${g.quien}-${g.id}`} value={g.id}>
                    {QUIEN_NOMBRE[g.quien]} · {g.nombre}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {CAMPOS_ELLA.map((c) => (
            <Deslizador key={c.k} nombre={c.k} ayuda={AYUDA[c.k]} valor={Number(p[c.k] ?? c.calc?.(p) ?? 0)} min={c.min} max={c.max} onCambio={(v) => poner([...entrada.ruta, c.k], v)} />
          ))}
          <Posturas ruta={entrada.ruta} />
          <div className={styles.botones}>
            <button type="button" onClick={() => nuevaPose(p)}>
              ⧉ Duplicar como pose suelta
            </button>
            {i >= 0 &&
              (borrando ? (
                <button type="button" className={styles.peligro} onClick={() => borrarPose(i)}>
                  ¿Seguro? Borrar «{p.nombre}»
                </button>
              ) : (
                <button type="button" onClick={() => setBorrando(true)}>
                  🗑 Borrar
                </button>
              ))}
          </div>
          {entrada.fija && <p className={styles.nota}>Esta pose la usa el código del acto con la clave <code>{entrada.clave}</code>: puedes cambiar sus valores, pero no borrarla.</p>}
          {i >= 0 && <p className={styles.nota}>Si cambias el <code>id</code>, revisa que nada lo use por nombre (secuencias, «poses fuertes» del momento, o el código).</p>}
        </>
      );
    }
    const p = valor as PoseChicoAjuste;
    return (
      <>
        <div className={styles.fila}>
          <label className={styles.campo}>
            <span>Nombre</span>
            <input value={p.nombre ?? ''} onChange={(e) => poner([...entrada.ruta, 'nombre'], e.target.value)} />
          </label>
        </div>
        {CAMPOS_EL.map((c) => (
          (!c.soloDesnudo || desnudo) && <Deslizador key={c.k} nombre={c.nombre} valor={Number(leer(p, c.ruta) ?? c.calc?.(p) ?? c.def ?? 0)} min={c.min} max={c.max} paso={c.paso} onCambio={(v) => poner([...entrada.ruta, ...c.ruta], v)} />
        ))}
        <Posturas ruta={entrada.ruta} />
        {!desnudo && <p className={styles.nota}>Marca «Él desnudo» (abajo de la vista) para ver y mover el pene.</p>}
        <p className={styles.nota}>
          El brazo «der» es el que mira hacia ella (el escenario voltea el dibujo). Clave en el código: <code>{entrada.clave}</code>.
        </p>
      </>
    );
  })();

  const grupos = useMemo(() => {
    const m = new Map<string, Entrada[]>();
    const f = filtro.trim().toLowerCase();
    for (const e of entradas) {
      const nombre = String((leer(aj, e.ruta) as { nombre?: string })?.nombre ?? e.clave);
      if (f && !`${e.grupo} ${nombre} ${e.clave}`.toLowerCase().includes(f)) continue;
      m.set(e.grupo, [...(m.get(e.grupo) ?? []), e]);
    }
    return [...m.entries()];
  }, [entradas, filtro, aj]);

  const secuencias = aj.probador;
  const sec = secuencias[selSec];
  const refs = useMemo(() => refsElla(aj), [aj]);

  return (
    <div className={styles.raiz}>
      <header className={styles.barra}>
        <h1 className={styles.titulo}>🛠 Editor de monos y acciones</h1>
        <nav className={styles.pestanas} role="tablist">
          {(
            [
              ['acto', '🎬 Ver acto'],
              ['monos', '🧍 Monos'],
              ['actos', '🔥 Actos íntimos'],
              ['secuencias', '▶ Secuencias'],
              ['gestos', '🙂 Gestos'],
              ['acciones', '🫧 Acciones'],
              ['codigo', '</> Código'],
            ] as const
          ).map(([id, txt]) => (
            <button key={id} type="button" role="tab" aria-selected={pestana === id} className={cn(styles.pestana, pestana === id && styles.pestanaOn)} onClick={() => setPestana(id)}>
              {txt}
            </button>
          ))}
        </nav>
        <div className={styles.acciones}>
          {pestana !== 'codigo' && (
            <>
              <span className={cn(styles.estado, sucio && styles.estadoSucio)}>{sucio ? '● Sin guardar' : '✓ Guardado'}</span>
              <button type="button" onClick={() => void recargar()} title="Volver a leer ajustes.json del disco">
                ↺ Recargar
              </button>
              <button type="button" onClick={descargar}>
                ⬇ JSON
              </button>
              <button type="button" className={styles.primario} disabled={!sucio || soloLectura} onClick={() => void guardar()} title="Ctrl+S">
                💾 Guardar
              </button>
            </>
          )}
          <a href="/" className={styles.volver}>
            ← Juego
          </a>
        </div>
      </header>

      {soloLectura && <p className={cn(styles.aviso, styles.avisoInfo)}>Modo solo lectura: el editor solo guarda en el disco con <code>npm run dev</code>. Aquí puedes probar y descargar el JSON.</p>}
      {aviso && (
        <p className={cn(styles.aviso, aviso.tipo === 'ok' ? styles.avisoOk : aviso.tipo === 'error' ? styles.avisoError : styles.avisoInfo)} onClick={() => setAviso(null)}>
          {aviso.texto}
        </p>
      )}

      {/* ---------------- VER ACTO ---------------- */}
      {pestana === 'acto' && (
        <VerActo
          aj={aj}
          gesto={(id, quien) => gesto(id, quien)}
          onActo={(acto, datos) => setAj((a) => escribir(a, ['actos', acto], datos))}
          onPoner={(ruta, valor) => setAj((a) => escribir(a, ruta, valor))}
        />
      )}

      {/* ---------------- MONOS ---------------- */}
      {pestana === 'monos' && (
        <div className={styles.tres}>
          <aside className={styles.lista}>
            <input className={styles.buscar} placeholder="Buscar pose…" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
            <button type="button" className={styles.nueva} onClick={() => nuevaPose()}>
              ＋ Pose nueva de ella
            </button>
            {grupos.map(([grupo, lista]) => (
              <div key={grupo}>
                <p className={styles.grupo}>{grupo}</p>
                {lista.map((e) => {
                  const k = JSON.stringify(e.ruta);
                  const nombre = String((leer(aj, e.ruta) as { nombre?: string })?.nombre ?? e.clave);
                  return (
                    <button key={k} type="button" className={cn(styles.item, k === selMono && styles.itemOn)} onClick={() => elegirMono(e)}>
                      {nombre}
                      <small>{e.clave}</small>
                    </button>
                  );
                })}
              </div>
            ))}
          </aside>
          <div className={styles.vista}>
            {vistaMono}
            <div className={styles.opciones}>
              <label>
                Ropa de ella
                <select value={ropaId} onChange={(e) => setRopaId(e.target.value)}>
                  {ROPAS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Cara de él
                <select value={gestoEl} onChange={(e) => setGestoEl(e.target.value)}>
                  {gestos
                    .filter((g) => g.quien !== 'ella')
                    .map((g) => (
                      <option key={`${g.quien}-${g.id}`} value={g.id}>
                        {g.nombre}
                      </option>
                    ))}
                </select>
              </label>
              <label className={styles.check}>
                <input type="checkbox" checked={desnudo} onChange={(e) => setDesnudo(e.target.checked)} /> Él desnudo
              </label>
              <label>
                Junto a
                <select value={pareja} onChange={(e) => setPareja(e.target.value)}>
                  <option value="">— nadie —</option>
                  {entradas
                    .filter((e) => e.quien !== entrada?.quien)
                    .map((e) => (
                      <option key={JSON.stringify(e.ruta)} value={JSON.stringify(e.ruta)}>
                        {e.grupo} · {String((leer(aj, e.ruta) as { nombre?: string })?.nombre ?? e.clave)}
                      </option>
                    ))}
                </select>
              </label>
              <label className={styles.check}>
                <input type="checkbox" checked={articulaciones} onChange={(e) => setArticulaciones(e.target.checked)} /> ✋ Articulaciones (arrástralas)
              </label>
              <Deslizador nombre="Cámara" valor={camara} min={-90} max={90} onCambio={setCamara} />
            </div>
          </div>
          <div className={styles.editor}>{editorMono}</div>
        </div>
      )}

      {/* ---------------- ACTOS ---------------- */}
      {pestana === 'actos' && (
        <div className={styles.columna}>
          {(Object.entries(aj.actos) as [keyof Ajustes['actos'], Ajustes['actos'][keyof Ajustes['actos']]][]).map(([id, acto]) => (
            <Seccion key={id} titulo={acto.nombre} extra={<code>actos.{id}</code>}>
              <label className={styles.campo}>
                <span>Descripción</span>
                <input value={acto.descripcion} onChange={(e) => poner(['actos', id, 'descripcion'], e.target.value)} />
              </label>
              <div className={styles.tabla}>
                {Object.entries(acto.variables).map(([k, v]) => (
                  <label key={k} className={styles.variable}>
                    <code>{k}</code>
                    <small>{AYUDA[k] ?? ''}</small>
                    <Numero valor={v} onCambio={(n) => poner(['actos', id, 'variables', k], n)} />
                  </label>
                ))}
              </div>
              {(['ritmo', 'fondo', 'mecer', 'empuje', 'sube'] as const).map((k) => {
                const r = (acto as unknown as Record<string, Record<string, number> | undefined>)[k];
                if (!r) return null;
                return (
                  <div key={k} className={styles.ritmos}>
                    <span>
                      <code>{k}</code> <small>{AYUDA[k]}</small>
                    </span>
                    {(['lento', 'firme', 'rapido'] as const).map((rt) => (
                      <label key={rt}>
                        {rt}
                        <Numero valor={r[rt]} onCambio={(n) => poner(['actos', id, k, rt], n)} />
                      </label>
                    ))}
                  </div>
                );
              })}
              {id === 'mamada' && (
                <div className={styles.ritmos}>
                  <span>
                    <code>caras</code> <small>Cara de ella según la profundidad</small>
                  </span>
                  {(['suave', 'honda', 'garganta'] as const).map((p) => (
                    <label key={p}>
                      {p}
                      <select value={aj.actos.mamada.caras[p]} onChange={(e) => poner(['actos', 'mamada', 'caras', p], e.target.value)}>
                        {gestos.filter((g) => g.quien === 'ella').map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.nombre}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              )}
              {id === 'momento' && (
                <>
                  <div className={styles.ritmos}>
                    <span>
                      <code>nombreRitmo</code> <small>Cómo se llama cada ritmo en pantalla</small>
                    </span>
                    {(['lento', 'firme', 'rapido'] as const).map((rt) => (
                      <label key={rt}>
                        {rt}
                        <input value={aj.actos.momento.nombreRitmo[rt]} onChange={(e) => poner(['actos', 'momento', 'nombreRitmo', rt], e.target.value)} />
                      </label>
                    ))}
                  </div>
                  <div className={styles.ritmos}>
                    <span>
                      <code>poseCerca / poseComoSiNada</code> <small>Poses de ella al acercarse y al disimular</small>
                    </span>
                    {(['poseCerca', 'poseComoSiNada'] as const).map((k) => (
                      <label key={k}>
                        {k}
                        <select value={aj.actos.momento[k]} onChange={(e) => poner(['actos', 'momento', k], e.target.value)}>
                          {aj.ella.poses.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nombre}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                  <p className={styles.sub}>
                    <code>posesFuertes</code> — posturas de pie que se van turnando cuando ya están desnudos (toca para poner/quitar):
                  </p>
                  <div className={styles.chips}>
                    {aj.ella.poses.map((p) => {
                      const on = aj.actos.momento.posesFuertes.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className={cn(styles.chip, on && styles.chipOn)}
                          onClick={() => poner(['actos', 'momento', 'posesFuertes'], on ? aj.actos.momento.posesFuertes.filter((x) => x !== p.id) : [...aj.actos.momento.posesFuertes, p.id])}
                        >
                          {p.nombre}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
              <p className={styles.sub}>Poses de este acto (toca para editarla con vista previa):</p>
              <div className={styles.chips}>
                {Object.entries(acto.ella).map(([k, p]) => (
                  <button key={k} type="button" className={styles.chip} onClick={() => irAMono(['actos', id, 'ella', k])}>
                    ♀ {p.nombre}
                  </button>
                ))}
                {Object.entries(acto.el).map(([k, p]) => (
                  <button key={k} type="button" className={styles.chip} onClick={() => irAMono(['actos', id, 'el', k])}>
                    ♂ {p.nombre}
                  </button>
                ))}
                {id === 'momento' &&
                  Object.entries(aj.actos.momento.reaccionesEl).map(([k, p]) => (
                    <button key={k} type="button" className={styles.chip} onClick={() => irAMono(['actos', 'momento', 'reaccionesEl', k])}>
                      ♂ {p.nombre} (reacción)
                    </button>
                  ))}
              </div>
            </Seccion>
          ))}
          <p className={styles.nota}>
            La lógica (cuándo pasa cada fase, cómo se mezclan las poses) está en <code>animaciones/</code>, <code>reacciones/</code> y <code>escenas/</code>: ábrela en la pestaña «Código».
          </p>
        </div>
      )}

      {/* ---------------- SECUENCIAS ---------------- */}
      {pestana === 'secuencias' && (
        <div className={styles.tres}>
          <aside className={styles.lista}>
            <p className={styles.grupo}>Secuencias del probador 🧪</p>
            {secuencias.map((s, i) => (
              <button key={`${s.id}-${i}`} type="button" className={cn(styles.item, i === selSec && styles.itemOn)} onClick={() => setSelSec(i)}>
                {s.ico} {s.nombre}
                <small>{s.id}</small>
              </button>
            ))}
            <button
              type="button"
              className={styles.nueva}
              onClick={() => {
                const nueva: AccionProbador = { id: `accion${secuencias.length + 1}`, ico: '✨', nombre: 'Acción nueva', pasos: [{ pose: aj.ella.poses[0].id, ir: 0.5, quedarse: 0.5 }] };
                poner(['probador'], [...secuencias, nueva]);
                setSelSec(secuencias.length);
              }}
            >
              ＋ Secuencia nueva
            </button>
          </aside>
          <div className={styles.vista}>
            <svg viewBox="22 18 196 440" className={styles.muneco} role="img" aria-label="Vista previa de la secuencia">
              <ellipse cx="120" cy="443" rx="50" ry="6" fill="#000" fillOpacity="0.25" />
              <Cuerpo g={gesto(vistaSec?.cara, 'ella')} ropa={ropa} pose={vistaSec?.pose ?? aj.ella.poses[0]} giro={camara} />
            </svg>
            <div className={styles.opciones}>
              <button type="button" className={styles.primario} onClick={() => (tocando === selSec ? parar() : reproducir(selSec))}>
                {tocando === selSec ? '■ Parar' : '▶ Reproducir'}
              </button>
              <label className={styles.check}>
                <input type="checkbox" checked={lento} onChange={(e) => setLento(e.target.checked)} /> Cámara lenta
              </label>
              <label>
                Ropa
                <select value={ropaId} onChange={(e) => setRopaId(e.target.value)}>
                  {ROPAS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
          <div className={styles.editor}>
            {sec && (
              <>
                <div className={styles.fila}>
                  <label className={styles.campo}>
                    <span>id</span>
                    <input value={sec.id} onChange={(e) => poner(['probador', selSec, 'id'], e.target.value)} />
                  </label>
                  <label className={styles.campo} style={{ maxWidth: 70 }}>
                    <span>Icono</span>
                    <input value={sec.ico} onChange={(e) => poner(['probador', selSec, 'ico'], e.target.value)} />
                  </label>
                  <label className={styles.campo}>
                    <span>Nombre</span>
                    <input value={sec.nombre} onChange={(e) => poner(['probador', selSec, 'nombre'], e.target.value)} />
                  </label>
                </div>
                <div className={styles.fila}>
                  <label className={styles.check}>
                    <input type="checkbox" checked={!!sec.repetir} onChange={(e) => poner(['probador', selSec, 'repetir'], e.target.checked)} /> Se repite
                  </label>
                  <label className={styles.check}>
                    <input type="checkbox" checked={!!sec.todas} onChange={(e) => poner(['probador', selSec, 'todas'], e.target.checked)} /> Recorrer todas las poses
                  </label>
                </div>
                {!sec.todas && (
                  <ol className={styles.pasos}>
                    {sec.pasos.map((p, j) => (
                      <PasoFila
                        key={j}
                        paso={p}
                        refs={refs}
                        gestosElla={gestos.filter((g) => g.quien === 'ella')}
                        onCambio={(nuevo) => poner(['probador', selSec, 'pasos', j], nuevo)}
                        onQuitar={() => poner(['probador', selSec, 'pasos'], sec.pasos.filter((_, x) => x !== j))}
                        onMover={(d) => {
                          const l = [...sec.pasos];
                          const k = j + d;
                          if (k < 0 || k >= l.length) return;
                          [l[j], l[k]] = [l[k], l[j]];
                          poner(['probador', selSec, 'pasos'], l);
                        }}
                        onVer={() => setVistaSec({ pose: { ...(poseDeRef(aj, p.pose) ?? aj.ella.poses[0]), ...(p.cambios ?? {}) }, cara: p.cara })}
                      />
                    ))}
                  </ol>
                )}
                <div className={styles.botones}>
                  {!sec.todas && (
                    <button type="button" onClick={() => poner(['probador', selSec, 'pasos'], [...sec.pasos, { ...(sec.pasos[sec.pasos.length - 1] ?? { pose: aj.ella.poses[0].id, ir: 0.5, quedarse: 0.5 }) }])}>
                      ＋ Paso
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.peligro}
                    onClick={() => {
                      parar();
                      poner(['probador'], secuencias.filter((_, x) => x !== selSec));
                      setSelSec(0);
                    }}
                  >
                    🗑 Borrar secuencia
                  </button>
                </div>
                <p className={styles.nota}>Estas secuencias salen en el botón 🧪 «Probar a ella» del juego. «ir» = segundos para llegar a la pose; «quedarse» = segundos quieta.</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* ---------------- GESTOS ---------------- */}
      {pestana === 'gestos' && (
        <div className={styles.tres}>
          <aside className={styles.lista}>
            <div className={styles.fila}>
              {(['ella', 'el', 'otro'] as Quien[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  className={cn(styles.chip, quienG === q && styles.chipOn)}
                  onClick={() => {
                    setQuienG(q);
                    setSelG(0);
                  }}
                >
                  {QUIEN_NOMBRE[q]}
                </button>
              ))}
            </div>
            <div className={styles.caras}>
              {aj.gestos[quienG].map((fila, i) => {
                const g = parse(quienG, fila);
                return (
                  <button key={`${g.id}-${i}`} type="button" className={cn(styles.cara, i === selG && styles.itemOn)} onClick={() => setSelG(i)} title={g.id}>
                    <Rostro g={g} aspecto={ASPECTO_DE[quienG]} size={44} />
                    <span>{g.nombre}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className={styles.nueva}
              onClick={() => {
                const base = gestoSel ?? parse(quienG, aj.gestos[quienG][0]);
                poner(['gestos', quienG], [...aj.gestos[quienG], serializar({ ...base, id: `${base.id}2`, nombre: `${base.nombre} (copia)` })]);
                setSelG(aj.gestos[quienG].length);
              }}
            >
              ⧉ Duplicar gesto
            </button>
          </aside>
          <div className={styles.vista}>{gestoSel && <Rostro g={gestoSel} aspecto={ASPECTO_DE[quienG]} size={260} />}</div>
          <div className={styles.editor}>
            {gestoSel && (
              <>
                <div className={styles.fila}>
                  <label className={styles.campo}>
                    <span>id</span>
                    <input value={gestoSel.id} onChange={(e) => ponerGesto({ ...gestoSel, id: e.target.value.replace(/\|/g, '') })} />
                  </label>
                  <label className={styles.campo}>
                    <span>Nombre</span>
                    <input value={gestoSel.nombre} onChange={(e) => ponerGesto({ ...gestoSel, nombre: e.target.value.replace(/\|/g, '') })} />
                  </label>
                  <label className={styles.campo}>
                    <span>Ojos</span>
                    <select value={gestoSel.forma} onChange={(e) => ponerGesto({ ...gestoSel, forma: Number(e.target.value) as Gesto['forma'] })}>
                      {FORMAS.map((f, i) => (
                        <option key={f} value={i}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {CAMPOS_GESTO.map((c) => (
                  <Deslizador key={c.k} nombre={c.nombre} valor={Number(gestoSel[c.k])} min={c.min} max={c.max} paso={c.paso} onCambio={(v) => ponerGesto({ ...gestoSel, [c.k]: v })} />
                ))}
                <div className={styles.chips}>
                  {EXTRAS.map((ex) => {
                    const on = gestoSel.extras.includes(ex);
                    return (
                      <button key={ex} type="button" className={cn(styles.chip, on && styles.chipOn)} onClick={() => ponerGesto({ ...gestoSel, extras: on ? gestoSel.extras.filter((x) => x !== ex) : [...gestoSel.extras, ex] })}>
                        {ex}
                      </button>
                    );
                  })}
                </div>
                <div className={styles.botones}>
                  <button
                    type="button"
                    className={styles.peligro}
                    onClick={() => {
                      poner(['gestos', quienG], aj.gestos[quienG].filter((_, i) => i !== selG));
                      setSelG(0);
                    }}
                  >
                    🗑 Borrar gesto
                  </button>
                </div>
                <p className={styles.nota}>
                  Fila guardada: <code>{filaG}</code>
                </p>
                {quienG === 'el' && <p className={styles.nota}>Los gestos de él por etapa (Confianza → Quiebre) se eligen por id en <code>caras/caras-lista-de-gestos.ts</code> → <code>GESTOS_EL_POR_ETAPA</code>.</p>}
              </>
            )}
          </div>
        </div>
      )}

      {/* ---------------- ACCIONES ---------------- */}
      {pestana === 'acciones' && (
        <div className={styles.columna}>
          <Seccion titulo="Acciones del menú y de la bolita">
            <p className={styles.nota}>
              Cambia icono, texto y nombre corto, o apágalas. En el texto puedes usar <code>{'{nombre}'}</code> (la persona) y en «esperar» <code>{'{minutos}'}</code>. Lo que hace cada una está en <code>juego-principal.tsx</code>.
            </p>
            <div className={styles.tablaAcciones}>
              <span>Activa</span>
              <span>id</span>
              <span>Icono</span>
              <span>Texto</span>
              <span>Corto</span>
              <span>Extra</span>
              {Object.entries(aj.acciones).map(([id, a]) => (
                <div key={id} className={styles.filaAccion}>
                  <input type="checkbox" checked={a.activa} onChange={(e) => poner(['acciones', id, 'activa'], e.target.checked)} />
                  <code>{id}</code>
                  <input className={styles.ico} value={a.ico} onChange={(e) => poner(['acciones', id, 'ico'], e.target.value)} />
                  <input value={a.texto} onChange={(e) => poner(['acciones', id, 'texto'], e.target.value)} />
                  <input value={a.corto} onChange={(e) => poner(['acciones', id, 'corto'], e.target.value)} />
                  {typeof a.minutos === 'number' ? (
                    <label>
                      min <Numero valor={a.minutos} paso={1} onCambio={(n) => poner(['acciones', id, 'minutos'], n)} />
                    </label>
                  ) : (
                    <span />
                  )}
                </div>
              ))}
            </div>
          </Seccion>
        </div>
      )}

      {/* ---------------- CÓDIGO ---------------- */}
      {pestana === 'codigo' && (
        <div className={styles.dos}>
          <aside className={styles.lista}>
            {archivos.length === 0 && <p className={styles.nota}>{soloLectura ? 'Solo disponible con npm run dev.' : 'Cargando…'}</p>}
            {archivos.map((f) => {
              const corto = f.replace('src/juego/', '');
              return (
                <button key={f} type="button" className={cn(styles.item, f === archivo && styles.itemOn)} onClick={() => void abrir(f)}>
                  {corto.split('/').pop()}
                  <small>{corto.includes('/') ? corto.slice(0, corto.lastIndexOf('/')) : 'juego'}</small>
                </button>
              );
            })}
          </aside>
          <div className={styles.codigo}>
            {archivo ? (
              <>
                <div className={styles.codigoBarra}>
                  <code>{archivo}</code>
                  <span className={cn(styles.estado, codigoSucio && styles.estadoSucio)}>{codigoSucio ? '● Sin guardar' : '✓ Guardado'}</span>
                  <button type="button" disabled={!codigoSucio} onClick={() => setCodigo(codigoGuardado)}>
                    ↶ Descartar
                  </button>
                  <button type="button" className={styles.primario} disabled={!codigoSucio} onClick={() => void guardarCodigo()} title="Ctrl+S">
                    💾 Guardar archivo
                  </button>
                </div>
                <textarea className={styles.textarea} value={codigo} spellCheck={false} onChange={(e) => setCodigo(e.target.value)} onKeyDown={teclaCodigo} />
              </>
            ) : (
              <p className={styles.nota}>
                Elige un archivo. Los más útiles: <code>ajustes/ajustes.json</code> (todo lo editable), <code>animaciones/</code> (coreografías), <code>reacciones/</code> (lógica) y <code>escenas/escena-momento-intimo.tsx</code>.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- un paso de una secuencia ---------- */

function PasoFila({
  paso,
  refs,
  gestosElla,
  onCambio,
  onQuitar,
  onMover,
  onVer,
}: {
  paso: PasoProbador;
  refs: { ref: string; nombre: string }[];
  gestosElla: Gesto[];
  onCambio: (p: PasoProbador) => void;
  onQuitar: () => void;
  onMover: (d: -1 | 1) => void;
  onVer: () => void;
}) {
  const [cambiosTxt, setCambiosTxt] = useState(paso.cambios ? JSON.stringify(paso.cambios) : '');
  const [malo, setMalo] = useState(false);
  return (
    <li className={styles.paso}>
      <select value={paso.pose} onChange={(e) => onCambio({ ...paso, pose: e.target.value })}>
        {!refs.some((r) => r.ref === paso.pose) && <option value={paso.pose}>⚠ {paso.pose} (no existe)</option>}
        {refs.map((r) => (
          <option key={r.ref} value={r.ref}>
            {r.nombre}
          </option>
        ))}
      </select>
      <label>
        ir <Numero valor={paso.ir} onCambio={(n) => onCambio({ ...paso, ir: n })} />
      </label>
      <label>
        quedarse <Numero valor={paso.quedarse} onCambio={(n) => onCambio({ ...paso, quedarse: n })} />
      </label>
      <select value={paso.cara ?? ''} onChange={(e) => onCambio({ ...paso, cara: e.target.value || undefined })}>
        <option value="">cara de la pose</option>
        {gestosElla.map((g) => (
          <option key={g.id} value={g.id}>
            {g.nombre}
          </option>
        ))}
      </select>
      <input
        className={cn(styles.cambios, malo && styles.malo)}
        placeholder='cambios, ej. {"fd":130}'
        value={cambiosTxt}
        onChange={(e) => {
          setCambiosTxt(e.target.value);
          if (!e.target.value.trim()) {
            setMalo(false);
            onCambio({ ...paso, cambios: undefined });
            return;
          }
          try {
            const v = JSON.parse(e.target.value) as Partial<Pose>;
            setMalo(false);
            onCambio({ ...paso, cambios: v });
          } catch {
            setMalo(true);
          }
        }}
      />
      <span className={styles.pasoBotones}>
        <button type="button" onClick={onVer} title="Ver esta pose">
          👁
        </button>
        <button type="button" onClick={() => onMover(-1)} title="Subir">
          ↑
        </button>
        <button type="button" onClick={() => onMover(1)} title="Bajar">
          ↓
        </button>
        <button type="button" onClick={onQuitar} title="Quitar">
          ✕
        </button>
      </span>
    </li>
  );
}
