'use client';

import { Rostro } from '../../caras/cara-dibujo';
import { gestoPorId, GESTOS } from '../../caras/caras-lista-de-gestos';
import { LOOK_EL } from '../../datos/datos-lugares-personas-y-tiempos';
import { MENSAJES_UI } from '../../datos/textos-telefono-iphone';
import type { AppId } from '../../datos/textos-telefono-iphone';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import type { Animo, Contacto } from '../../reacciones/sistemas-estado';
import { cn } from '@/lib/cn';
import styles from './telefono.module.css';

/** Cambiar el estado desde una app. */
export type Hacer = (f: (s: Estado) => Estado) => void;
/** Lo que recibe cada app. */
export interface PropsApp {
  e: Estado;
  hacer: Hacer;
  abrir: (app: AppId, sub?: string) => void;
  sub: string | null;
  setSub: (sub: string | null) => void;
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

export function Cara({ piel, pelo, g, size = 40, gris, aro, mujer }: { piel: string; pelo: string; g: string; size?: number; gris?: boolean; aro?: string; mujer?: boolean }) {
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
  if (c.tipo === 'sicario') return 'miradafija';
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
