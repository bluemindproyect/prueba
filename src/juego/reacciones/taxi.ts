import { ECONOMIA } from '../ajustes/ajustes';
import { TAXI_UI } from '../datos/textos-telefono-iphone';
import { pagar } from './dinero';
import type { Cobro } from './dinero';
import type { Estado } from './reacciones-del-mundo';
import { ir, minutosDeIr } from './reacciones-del-mundo';
import type { Fuente, Rng } from './sistemas-estado';

/**
 * EL TAXI (desde el teléfono)
 * Caminando a otra zona son 22 minutos y no cuesta nada. En taxi llegas en un tercio del tiempo,
 * pero se paga: con la tarjeta compartida deja boleto con el lugar al que fuiste.
 */

/** Solo vale la pena para ir a otra zona. */
export const hayTaxi = (e: Estado, lugarId: string): boolean => minutosDeIr(e, lugarId) >= 15;
export const minutosEnTaxi = (e: Estado, lugarId: string): number => Math.max(5, Math.round(minutosDeIr(e, lugarId) * 0.35));
export const cobroTaxi = (lugarId: string): Cobro => ({ concepto: TAXI_UI.concepto, monto: ECONOMIA.taxi, lugar: lugarId, nombre: TAXI_UI.nombre, tras: `taxi:${lugarId}` });

/** Pagas el taxi y llegas antes. Si no alcanza, te quedas donde estás. */
export function irEnTaxi(e: Estado, lugarId: string, fuente: Fuente, rng: Rng = Math.random): Estado {
  if (e.escena || lugarId === e.lugar) return e;
  if (!hayTaxi(e, lugarId)) return ir(e, lugarId);
  const [s, ok] = pagar(e, cobroTaxi(lugarId), fuente, rng);
  return ok ? ir(s, lugarId, minutosEnTaxi(e, lugarId)) : s;
}
