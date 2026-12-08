import type { Estado } from './reacciones-del-mundo';
import { PRIORIDAD, nuevoId } from './sistemas-estado';
import type { Evento, TipoEvento } from './sistemas-estado';

/**
 * La cola de eventos. Todo lo que dispara un sistema pasa por aquí con su prioridad:
 * cerrajero 100 · confrontación 95 · cruce 90 · entrada de él 80 · pago de favor 70 ·
 * cobro 65 · testigo 60 · mensaje 40 · rastro 20 · ambiente 10.
 *
 * - Al encolar, un evento de más prioridad cancela los temporizadores (eventos cancelables)
 *   de menor prioridad del mismo cuarto.
 * - Al resolver, si dos eventos vencen a la vez en el mismo cuarto, gana el de más prioridad
 *   y el otro se reprograma un minuto después: no se descarta.
 * - Un evento resuelto no se vuelve a encolar.
 */

export function encolar(e: Estado, tipo: TipoEvento, en: number, lugar: string | null, datos: Evento['datos'] = {}, opciones: { cancelable?: boolean; prioridad?: number } = {}): Estado {
  const [s, id] = nuevoId(e, 'ev');
  const prioridad = opciones.prioridad ?? PRIORIDAD[tipo];
  const ev: Evento = { id, tipo, prioridad, en, lugar, datos, cancelable: opciones.cancelable ?? (tipo === 'toque' || tipo === 'ambiente') };
  // Cancela los temporizadores menores del mismo cuarto.
  const cola = lugar ? s.cola.filter((x) => !(x.lugar === lugar && x.cancelable && x.prioridad < prioridad)) : s.cola;
  return { ...s, cola: [...cola, ev] };
}

/** Quita de la cola los eventos que cumplan `f` (por ejemplo, los toques al abrir). */
export const cancelar = (e: Estado, f: (ev: Evento) => boolean): Estado => ({ ...e, cola: e.cola.filter((x) => !f(x)) });

export const hayEnCola = (e: Estado, f: (ev: Evento) => boolean): boolean => e.cola.some(f);

/**
 * Paso 8: resuelve lo que ya venció. Por cuarto (o 'global' si no tiene), solo pasa el de más
 * prioridad; los demás se reprograman al minuto siguiente.
 */
export function resolverCola(e: Estado, ahora: number, resolver: (s: Estado, ev: Evento) => Estado): Estado {
  const vencidos = e.cola.filter((x) => x.en <= ahora && !e.resueltos.includes(x.id)).sort((a, b) => b.prioridad - a.prioridad || a.en - b.en);
  if (!vencidos.length) return e;
  const ganan = new Map<string, Evento>();
  for (const ev of vencidos) {
    const k = ev.lugar ?? 'global';
    if (!ganan.has(k)) ganan.set(k, ev);
  }
  const ids = new Set([...ganan.values()].map((x) => x.id));
  // Los que perdieron se reprograman; los que ganan salen de la cola antes de resolverse.
  let s: Estado = {
    ...e,
    cola: e.cola.filter((x) => !ids.has(x.id)).map((x) => (x.en <= ahora && !ids.has(x.id) ? { ...x, en: ahora + 1 } : x)),
    resueltos: [...e.resueltos, ...ids].slice(-200),
  };
  for (const ev of ganan.values()) s = resolver(s, ev);
  return s;
}
