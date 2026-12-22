import type { Condicion, Papel, Reaccion } from './contrato';
import type { Rasgo, Rol } from '../datos/datos-lugares-personas-y-tiempos';

/** Lo que se sabe en el momento de decidir cómo reacciona alguien. */
export interface Momento {
  etapa: number;
  /** minutos del día */
  reloj: number;
  /** quien va contigo; null si vas sola */
  con: Papel | null;
  cercania?: Condicion['cercania'];
  teVe?: boolean;
  rasgo?: Rasgo;
  rol?: Rol;
  yaPaso: ReadonlySet<string>;
}

/** Todo lo que pide la condición tiene que cumplirse. Un horario puede cruzar la medianoche. */
export function seCumple(c: Condicion | undefined, m: Momento): boolean {
  if (!c) return true;
  if (c.etapaMin !== undefined && m.etapa < c.etapaMin) return false;
  if (c.etapaMax !== undefined && m.etapa > c.etapaMax) return false;
  const desde = c.desde ?? 0, hasta = c.hasta ?? 1440;
  if (desde <= hasta ? m.reloj < desde || m.reloj > hasta : m.reloj < desde && m.reloj > hasta) return false;
  if (c.con === 'sola' ? m.con !== null : c.con === 'alguien' ? m.con === null : c.con !== undefined && m.con !== c.con) return false;
  if (c.cercania !== undefined && m.cercania !== c.cercania) return false;
  if (c.teVe !== undefined && (m.teVe ?? false) !== c.teVe) return false;
  if (c.rasgo !== undefined && m.rasgo !== c.rasgo) return false;
  if (c.rol !== undefined && m.rol !== c.rol) return false;
  if (c.yaPaso !== undefined && !m.yaPaso.has(c.yaPaso)) return false;
  return !(c.noHaPasado !== undefined && m.yaPaso.has(c.noHaPasado));
}

/** La primera reacción que se cumple. La última no tiene condición, así que siempre hay una. */
export const elegirReaccion = (casos: readonly Reaccion[], m: Momento): Reaccion => casos.find((r) => seCumple(r.si, m)) ?? casos[casos.length - 1];
