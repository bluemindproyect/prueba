'use client';

import { Rostro } from '../../caras/cara-dibujo';
import { gestoPorId, GESTOS } from '../../caras/caras-lista-de-gestos';
import { LOOK_EL } from '../../datos/datos-lugares-personas-y-tiempos';
import { MENSAJES_UI } from '../../datos/textos-telefono-iphone';
import type { AppId } from '../../datos/textos-telefono-iphone';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import type { Animo, Contacto, Fuente } from '../../reacciones/sistemas-estado';
import { cn } from '@/lib/cn';
import styles from './telefono.module.css';

/** Cambiar el estado desde una app. */
export type Hacer = (f: (s: Estado) => Estado) => Estado;
/** Lo que recibe cada app. */
export interface PropsApp {
  e: Estado;
  hacer: Hacer;
  abrir: (app: AppId, sub?: string) => void;
  sub: string | null;
  setSub: (sub: string | null) => void;
  /** irte a otro lugar (caminando o en taxi pagado con `taxi`); no viene si ahora no te puedes ir */
  viajar?: (lugarId: string, taxi: Fuente | null) => void;
  /** Invitar a una persona desde su ficha de Contactos. */
  invitar?: (personaId: string) => void;
  /** Registra una interacción en eventos_juego y permite auditar la evolución romántica. */
  registrar?: (tipo: string, datos: Record<string, unknown>) => void;
  /** Fuerza el guardado del estado actual en partidas.estado (Supabase). */
  guardarYa?: (estado?: Estado) => void;
}

export const pesos = (n: number): string => `$${Math.round(n).toLocaleString('es-MX')}`;
export const con = (t: string, e: Estado): string => t.replaceAll('{n}', e.nombre);

/** La cara de él según su ánimo. */
const GESTO_ANIMO: Record<Animo, string> = { azul: 'sereno', verde: 'feliz', ambar: 'inquieto', naranja: 'ansioso', rojo: 'furioso', gris: 'triste' };

const gesto = (id: string) => gestoPorId(id) ?? GESTOS[0];

/** Un retrato redondo. */
/** Quién se dibuja como mujer en tu lista (tu amiga y la mamá de él). */
const MUJERES: ReadonlySet<string> = new Set(['amiga', 'madre']);
export const esMujer = (id: string): boolean => MUJERES.has(id);

/** El sicario no tiene cara: en su lugar va una pistola. */
export const PISTOLA = 'pistola';

/** La pistola del sicario, blanca sobre gris oscuro. */
function Pistola({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      <rect width="40" height="40" fill="#2c2c2e" />
      <path
        d="M7 14 h22 a2 2 0 0 1 2 2 v1 h2 v3 h-2 v1 a1.5 1.5 0 0 1 -1.5 1.5 H19 l-1.2 2 h-2.6 l-1.8 7.2 a1.2 1.2 0 0 1 -1.2 0.9 H9.2 a1 1 0 0 1 -1 -1.2 L10.6 23 H8.5 A1.5 1.5 0 0 1 7 21.5 Z"
        fill="#f2f2f7"
      />
      <path d="M16.2 22.5 q1.6 2.6 3.6 0" stroke="#2c2c2e" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <rect x="8.5" y="15.5" width="20" height="1.4" rx="0.7" fill="#8e8e93" />
    </svg>
  );
}

export function Cara({ piel, pelo, g, size = 40, gris, aro, mujer }: { piel: string; pelo: string; g: string; size?: number; gris?: boolean; aro?: string; mujer?: boolean }) {
  if (g === PISTOLA)
    return (
      <span className={styles.cara} style={{ width: size, height: size }}>
        <Pistola size={size} />
      </span>
    );
  const cara = (
    <span className={cn(styles.cara, gris && styles.caraGris)} style={{ width: size, height: size }}>
      <Rostro g={gesto(g)} aspecto={mujer ? { piel, pelo, largo: true, estilo: 'ondas' } : { piel, pelo }} size={size * 1.18} />
    </span>
  );
  if (!aro) return cara;
  return (
    <span className={styles.aro} style={{ background: aro }}>
      {cara}
    </span>
  );
}

/** La cara de él con el gesto de su ánimo. */
export const CaraEl = ({ animo, size, gris, aro }: { animo: Animo; size?: number; gris?: boolean; aro?: string }) => <Cara piel={LOOK_EL.piel} pelo={LOOK_EL.pelo} g={GESTO_ANIMO[animo]} size={size} gris={gris} aro={aro} />;

/** El gesto de un contacto: contento si le cumples, tenso si se le acaba la paciencia. Los que ya no están, sonriendo. */
export function gestoContacto(c: Contacto): string {
  if (c.muerto) return 'feliz';
  if (c.candado) return 'desden';
  if (c.tipo === 'sicario') return PISTOLA;
  if (c.lealtad > 60) return 'feliz';
  if (c.lealtad > 30) return 'inquieto';
  return 'furioso';
}

/** «Hoy», «Ayer» o «Día n». */
export function diaDe(e: Estado, en: number): string {
  const d = Math.floor(en / 1440);
  if (d === e.dia) return MENSAJES_UI.hoy;
  if (d === e.dia - 1) return MENSAJES_UI.ayer;
  return MENSAJES_UI.dia.replace('{d}', String(d));
}

/** El interruptor de iPhone. */
export const Interruptor = ({ on }: { on: boolean }) => <span className={cn(styles.interruptor, on && styles.interruptorOn)} aria-hidden />;

/** Color de un temporizador según lo que queda. */
export const colorQueda = (k: number): string => (k > 0.6 ? '#34c759' : k > 0.3 ? '#ff9f0a' : '#ff3b30');
