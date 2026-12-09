'use client';

import { ZONAS } from '../../datos/datos-lugares-personas-y-tiempos';
import { personas } from '../../reacciones/reacciones-del-mundo';
import type { Estado } from '../../reacciones/reacciones-del-mundo';
import { Insignia } from './iconos';
import type { Glifo } from './iconos';

/** El edificio de cada zona: su dibujo y su color (Taxi, Calendario). */
const LOOK_ZONA: Record<string, { glifo: Glifo; de: string; a: string }> = {
  casa: { glifo: 'casa', de: '#ff9ec0', a: '#d6336c' },
  trabajo: { glifo: 'maletin', de: '#86c8ea', a: '#2a7bb8' },
  gym: { glifo: 'pesa', de: '#9ad48a', a: '#3f9a35' },
  hotel: { glifo: 'llave', de: '#f0b35a', a: '#c27a12' },
  coche: { glifo: 'coche', de: '#c9a0ff', a: '#7a4fd0' },
  'casa-otro': { glifo: 'casa', de: '#d9a07a', a: '#9a5a30' },
  carcel: { glifo: 'candado', de: '#9aa0a8', a: '#5a6068' },
  psiquiatrico: { glifo: 'cruz', de: '#7fd1c4', a: '#2a9a8a' },
  hospital: { glifo: 'cruz', de: '#a8d8f0', a: '#3a8ac0' },
  velorio: { glifo: 'llama', de: '#b9a3c9', a: '#6a4f8a' },
  callejon: { glifo: 'pasos', de: '#b07a5a', a: '#6a4028' },
};

export const lookZona = (z: string) => LOOK_ZONA[z] ?? LOOK_ZONA[z.startsWith('casa-') ? 'casa-otro' : 'casa'];

export function InsigniaZona({ zona, size = 34 }: { zona: string; size?: number }) {
  const l = lookZona(zona);
  return <Insignia glifo={l.glifo} de={l.de} a={l.a} size={size} />;
}

/** «Tu casa», «El hotel», «Casa de Bruno»… */
export function nombreZona(e: Estado, z: string): string {
  if (ZONAS[z]) return ZONAS[z];
  const p = personas(e.ciclo).find((x) => `casa-${x.id}` === z);
  return p ? `Casa de ${p.nombre}` : z;
}
