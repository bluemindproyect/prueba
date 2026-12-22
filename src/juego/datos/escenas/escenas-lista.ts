/**
 * Todas las escenas propias juntas, para buscarlas por el id de su situación.
 */
import { ESCENAS_1 } from './escenas-accion-1';
import type { GuionEscena } from './escenas-tipos';

export const ESCENAS: readonly GuionEscena[] = [...ESCENAS_1];

const POR_ID = new Map(ESCENAS.map((g) => [g.id, g]));

export const escenaDe = (id: string): GuionEscena | null => POR_ID.get(id) ?? null;
