/**
 * Todas las situaciones juntas. Los textos y lo que hace cada una están en los archivos
 * `situaciones-accion-*.ts` y `situaciones-otras.ts`; aquí solo se unen y se buscan.
 */
import { SITUACIONES_1 } from './situaciones-accion-1';
import { SITUACIONES_10_19 } from './situaciones-accion-10-19';
import { SITUACIONES_3_5_9 } from './situaciones-accion-3-5-9';
import { SITUACIONES_OTRAS } from './situaciones-otras';
import type { SituacionNeg } from './situaciones-tipos';

export const SITUACIONES: readonly SituacionNeg[] = [...SITUACIONES_1, ...SITUACIONES_3_5_9, ...SITUACIONES_10_19, ...SITUACIONES_OTRAS];

const POR_ID = new Map(SITUACIONES.map((s) => [s.id, s]));

export const situacionPorId = (id: string): SituacionNeg | undefined => POR_ID.get(id);
