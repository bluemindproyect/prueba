import { DIAS_SEMANA, FECHA, INICIO_CALENDARIO, MESES } from '../datos/textos-telefono-iphone';
import { hora } from './reacciones-del-mundo';

/**
 * LAS FECHAS
 * ==========
 * El juego cuenta días (1, 2, 3…). Para el calendario y para decir "sale el jueves 4", el día 1
 * cae en `INICIO_CALENDARIO`. Todo en UTC para que la zona horaria no mueva nada.
 */

const DIA_MS = 86_400_000;
const BASE = Date.UTC(INICIO_CALENDARIO.anio, INICIO_CALENDARIO.mes, INICIO_CALENDARIO.dia);

/** La fecha de un día del juego. */
export const fechaDeDia = (dia: number): Date => new Date(BASE + (dia - 1) * DIA_MS);

/** El día del juego de una fecha. */
export const diaDeFecha = (anio: number, mes: number, d: number): number => Math.round((Date.UTC(anio, mes, d) - BASE) / DIA_MS) + 1;

/** Cuántos días tiene un mes. */
export const diasDelMes = (anio: number, mes: number): number => new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();

/** "hoy a las 15:00", "mañana a las 09:00" o "el jueves 4 de junio a las 15:00". */
export function cuando(t: number, ahora: number): string {
  const dia = Math.floor(t / 1440);
  const hoy = Math.floor(ahora / 1440);
  const h = hora(t % 1440);
  if (dia === hoy) return FECHA.hoy.replace('{h}', h);
  if (dia === hoy + 1) return FECHA.manana.replace('{h}', h);
  const f = fechaDeDia(dia);
  return FECHA.otro.replace('{d}', DIAS_SEMANA[f.getUTCDay()]).replace('{k}', String(f.getUTCDate())).replace('{m}', MESES[f.getUTCMonth()]).replace('{h}', h);
}
