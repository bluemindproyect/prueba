import type { Movimiento, MovId } from '../../exterior/contrato';

/**
 * MOVIMIENTOS DE LA GENTE DE AFUERA
 * =================================
 * Puros datos: cada movimiento es una lista de cuadros y `poseEn` (exterior/animador.ts) los une.
 * Grados y signos como en `Pose3D`. Lo que no se pone queda como en `parada`.
 *
 * - `di fi mi pi pfi pmi` es el brazo de la izquierda de quien mira de frente, o sea la mano DERECHA
 *   de la persona: con esa saluda, señala, toca la puerta y carga cosas. `dd fd md pd pfd pmd` es el otro.
 * - brazo, antebrazo y mano llevan cada uno su ángulo desde colgando (no se suman): `p…` hacia adelante,
 *   `d f` hacia afuera.
 * - `caderaDif` > 0 adelanta la pierna de la derecha de quien mira; `rodillaDif` > 0 dobla esa rodilla y
 *   < 0 dobla la otra.
 * - `pareja.distancia` va de centro a centro, frente a frente, con los dos empezando al mismo tiempo.
 */

/** A qué velocidad avanza quien hace el movimiento, en m/s, para que los pies no patinen. */
export const VELOCIDAD: Partial<Record<MovId, number>> = { caminar: 1.4, 'caminar-rapido': 2.1, correr: 3.4, 'irse-enojado': 1.8 };

export const MOVIMIENTOS: Record<MovId, Movimiento> = {
  /* ---------- de base ---------- */
  parada: {
    id: 'parada', nombre: 'Parada', dura: 4200, bucle: true,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.25, pose: { pelvis: 2, cintura: -2, cab: -1, pechoF: -2, hombros: 1, di: 12, dd: 12 } },
      { t: 0.5, pose: { pechoF: 1, cabezaGiro: 3 } },
      { t: 0.75, pose: { pelvis: -2, cintura: 2, cab: 1, pechoF: -2, cabezaGiro: -2, hombros: 1, di: 12, dd: 12 } },
    ],
  },
  caminar: {
    id: 'caminar', nombre: 'Caminar', dura: 860, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 1, cintura: -1, pecho: -1, inclinar: 4, cabezaF: -2, di: 15, fi: -1, mi: 0, pi: 21, pfi: 49, pmi: 55, dd: 18, fd: 9, md: 0, pd: -33, pfd: -11, pmd: -5, cadera: 20.2, rodilla: 5.1, abre: 2, caderaDif: 14.7, rodillaDif: -48.3 } },
      { t: 0.0625, pose: { pelvis: 1, cintura: -1, pecho: -1, cab: 1, inclinar: 4, cabezaF: -2, di: 15, fi: -1, mi: 0, pi: 20, pfi: 48, pmi: 54, dd: 18, fd: 9, md: 0, pd: -32, pfd: -10, pmd: -4, cadera: 13.1, rodilla: 5.1, abre: 2, caderaDif: 16.1, rodillaDif: -46 } },
      { t: 0.125, pose: { pelvis: 2, cintura: -2, pecho: -1, cab: 1, inclinar: 4, cabezaF: -3, di: 15, fi: 1, mi: 0, pi: 15, pfi: 42, pmi: 48, dd: 17, fd: 9, md: 0, pd: -27, pfd: -5, pmd: 1, cadera: 12.5, rodilla: 27.9, abre: 2, caderaDif: 21.4, rodillaDif: -17 } },
      { t: 0.1875, pose: { pelvis: 2, cintura: -2, pecho: -2, cab: 1, inclinar: 4, cabezaF: -4, di: 15, fi: 4, mi: 0, pi: 7, pfi: 32, pmi: 38, dd: 16, fd: 9, md: 0, pd: -19, pfd: 3, pmd: 9, cadera: 17.3, rodilla: 34.8, abre: 2, caderaDif: 13.5, rodillaDif: -22.4 } },
      { t: 0.25, pose: { pelvis: 2, cintura: -2, pecho: -2, cab: 1, inclinar: 4, cabezaF: -4, di: 15, fi: 8, mi: 0, pi: -3, pfi: 20, pmi: 26, dd: 15, fd: 9, md: 0, pd: -9, pfd: 13, pmd: 19, cadera: 24.9, rodilla: 37.2, abre: 2, caderaDif: 0.7, rodillaDif: -31.9 } },
      { t: 0.3125, pose: { pelvis: 2, cintura: -2, pecho: -1, cab: 1, inclinar: 4, cabezaF: -4, di: 16, fi: 9, mi: 0, pi: -13, pfi: 9, pmi: 15, dd: 15, fd: 6, md: 0, pd: 1, pfd: 25, pmd: 31, cadera: 32.2, rodilla: 41, abre: 2, caderaDif: -11.3, rodillaDif: -29.2 } },
      { t: 0.375, pose: { pelvis: 1, cintura: -1, pecho: -1, cab: 1, inclinar: 4, cabezaF: -3, di: 17, fi: 9, mi: 0, pi: -23, pfi: -1, pmi: 5, dd: 15, fd: 3, md: 0, pd: 11, pfd: 36, pmd: 42, cadera: 35.8, rodilla: 47, abre: 2, caderaDif: -18.9, rodillaDif: -11.9 } },
      { t: 0.4375, pose: { inclinar: 4, cabezaF: -2, di: 18, fi: 9, mi: 0, pi: -29, pfi: -7, pmi: -1, dd: 15, fd: 0, md: 0, pd: 17, pfd: 45, pmd: 51, cadera: 28.8, rodilla: 23.5, abre: 2, caderaDif: -16.8, rodillaDif: 28.1 } },
      { t: 0.5, pose: { pelvis: -1, cintura: 1, pecho: 1, inclinar: 4, cabezaF: -2, di: 18, fi: 9, mi: 0, pi: -33, pfi: -11, pmi: -5, dd: 15, fd: -1, md: 0, pd: 21, pfd: 49, pmd: 55, cadera: 20.2, rodilla: 5.1, abre: 2, caderaDif: -14.7, rodillaDif: 48.3 } },
      { t: 0.5625, pose: { pelvis: -1, cintura: 1, pecho: 1, cab: -1, inclinar: 4, cabezaF: -2, di: 18, fi: 9, mi: 0, pi: -32, pfi: -10, pmi: -4, dd: 15, fd: -1, md: 0, pd: 20, pfd: 48, pmd: 54, cadera: 13.1, rodilla: 5.1, abre: 2, caderaDif: -16.1, rodillaDif: 46 } },
      { t: 0.625, pose: { pelvis: -2, cintura: 2, pecho: 1, cab: -1, inclinar: 4, cabezaF: -3, di: 17, fi: 9, mi: 0, pi: -27, pfi: -5, pmi: 1, dd: 15, fd: 1, md: 0, pd: 15, pfd: 42, pmd: 48, cadera: 12.5, rodilla: 27.9, abre: 2, caderaDif: -21.4, rodillaDif: 17 } },
      { t: 0.6875, pose: { pelvis: -2, cintura: 2, pecho: 2, cab: -1, inclinar: 4, cabezaF: -4, di: 16, fi: 9, mi: 0, pi: -19, pfi: 3, pmi: 9, dd: 15, fd: 4, md: 0, pd: 7, pfd: 32, pmd: 38, cadera: 17.3, rodilla: 34.8, abre: 2, caderaDif: -13.5, rodillaDif: 22.4 } },
      { t: 0.75, pose: { pelvis: -2, cintura: 2, pecho: 2, cab: -1, inclinar: 4, cabezaF: -4, di: 15, fi: 9, mi: 0, pi: -9, pfi: 13, pmi: 19, dd: 15, fd: 8, md: 0, pd: -3, pfd: 20, pmd: 26, cadera: 24.9, rodilla: 37.2, abre: 2, caderaDif: -0.7, rodillaDif: 31.9 } },
      { t: 0.8125, pose: { pelvis: -2, cintura: 2, pecho: 1, cab: -1, inclinar: 4, cabezaF: -4, di: 15, fi: 6, mi: 0, pi: 1, pfi: 25, pmi: 31, dd: 16, fd: 9, md: 0, pd: -13, pfd: 9, pmd: 15, cadera: 32.2, rodilla: 41, abre: 2, caderaDif: 11.3, rodillaDif: 29.2 } },
      { t: 0.875, pose: { pelvis: -1, cintura: 1, pecho: 1, cab: -1, inclinar: 4, cabezaF: -3, di: 15, fi: 3, mi: 0, pi: 11, pfi: 36, pmi: 42, dd: 17, fd: 9, md: 0, pd: -23, pfd: -1, pmd: 5, cadera: 35.8, rodilla: 47, abre: 2, caderaDif: 18.9, rodillaDif: 11.9 } },
      { t: 0.9375, pose: { inclinar: 4, cabezaF: -2, di: 15, fi: 0, mi: 0, pi: 17, pfi: 45, pmi: 51, dd: 18, fd: 9, md: 0, pd: -29, pfd: -7, pmd: -1, cadera: 28.8, rodilla: 23.5, abre: 2, caderaDif: 16.8, rodillaDif: -28.1 } },
      { t: 1, pose: { pelvis: 1, cintura: -1, pecho: -1, inclinar: 4, cabezaF: -2, di: 15, fi: -1, mi: 0, pi: 21, pfi: 49, pmi: 55, dd: 18, fd: 9, md: 0, pd: -33, pfd: -11, pmd: -5, cadera: 20.2, rodilla: 5.1, abre: 2, caderaDif: 14.7, rodillaDif: -48.3 } },
    ],
  },
  correr: {
    id: 'correr', nombre: 'Correr', dura: 600, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 1, cintura: -1, pecho: -1, inclinar: 15, cabezaF: -9, di: 20, fi: 4, mi: 0, pi: 36, pfi: 156, pmi: 162, dd: 23, fd: 14, md: 0, pd: -56, pfd: 30, pmd: 36, cadera: 22.7, rodilla: 5.1, abre: 2, caderaDif: 20.3, rodillaDif: -64.5 } },
      { t: 0.0625, pose: { pelvis: 1, cintura: -1, pecho: -1, cab: 1, inclinar: 15, cabezaF: -10, di: 20, fi: 4, mi: 0, pi: 34, pfi: 154, pmi: 160, dd: 23, fd: 14, md: 0, pd: -54, pfd: 32, pmd: 38, cadera: 35.6, rodilla: 43.9, abre: 2, caderaDif: 15.8, rodillaDif: -51.3 } },
      { t: 0.125, pose: { pelvis: 2, cintura: -2, pecho: -1, cab: 1, inclinar: 15, cabezaF: -11, di: 20, fi: 6, mi: 0, pi: 26, pfi: 140, pmi: 146, dd: 22, fd: 14, md: 0, pd: -46, pfd: 40, pmd: 46, cadera: 45, rodilla: 58.2, abre: 2, caderaDif: 2, rodillaDif: -55.8 } },
      { t: 0.1875, pose: { pelvis: 2, cintura: -2, pecho: -2, cab: 1, inclinar: 15, cabezaF: -11, di: 20, fi: 9, mi: 0, pi: 13, pfi: 116, pmi: 122, dd: 21, fd: 14, md: 0, pd: -33, pfd: 53, pmd: 59, cadera: 53, rodilla: 61.4, abre: 2, caderaDif: -16.5, rodillaDif: -57.7 } },
      { t: 0.25, pose: { pelvis: 2, cintura: -2, pecho: -2, cab: 1, inclinar: 15, cabezaF: -12, di: 20, fi: 13, mi: 0, pi: -4, pfi: 86, pmi: 92, dd: 20, fd: 14, md: 0, pd: -16, pfd: 70, pmd: 76, cadera: 55.5, rodilla: 59.2, abre: 2, caderaDif: -32.1, rodillaDif: -49.7 } },
      { t: 0.3125, pose: { pelvis: 2, cintura: -2, pecho: -1, cab: 1, inclinar: 15, cabezaF: -11, di: 21, fi: 14, mi: 0, pi: -22, pfi: 64, pmi: 70, dd: 20, fd: 11, md: 0, pd: 2, pfd: 97, pmd: 103, cadera: 47.8, rodilla: 49.5, abre: 2, caderaDif: -40.6, rodillaDif: -36.2, alto: 0.027 } },
      { t: 0.375, pose: { pelvis: 1, cintura: -1, pecho: -1, cab: 1, inclinar: 15, cabezaF: -11, di: 22, fi: 14, mi: 0, pi: -38, pfi: 48, pmi: 54, dd: 20, fd: 8, md: 0, pd: 18, pfd: 126, pmd: 132, cadera: 33.9, rodilla: 35.6, abre: 2, caderaDif: -43.1, rodillaDif: -19.7, alto: 0.083 } },
      { t: 0.4375, pose: { inclinar: 15, cabezaF: -10, di: 23, fi: 14, mi: 0, pi: -50, pfi: 36, pmi: 42, dd: 20, fd: 5, md: 0, pd: 30, pfd: 146, pmd: 152, cadera: 24.1, rodilla: 19.6, abre: 2, caderaDif: -33.4, rodillaDif: 25.3, alto: 0.065 } },
      { t: 0.5, pose: { pelvis: -1, cintura: 1, pecho: 1, inclinar: 15, cabezaF: -9, di: 23, fi: 14, mi: 0, pi: -56, pfi: 30, pmi: 36, dd: 20, fd: 4, md: 0, pd: 36, pfd: 156, pmd: 162, cadera: 22.7, rodilla: 5.1, abre: 2, caderaDif: -20.3, rodillaDif: 64.5 } },
      { t: 0.5625, pose: { pelvis: -1, cintura: 1, pecho: 1, cab: -1, inclinar: 15, cabezaF: -10, di: 23, fi: 14, mi: 0, pi: -54, pfi: 32, pmi: 38, dd: 20, fd: 4, md: 0, pd: 34, pfd: 154, pmd: 160, cadera: 35.6, rodilla: 43.9, abre: 2, caderaDif: -15.8, rodillaDif: 51.3 } },
      { t: 0.625, pose: { pelvis: -2, cintura: 2, pecho: 1, cab: -1, inclinar: 15, cabezaF: -11, di: 22, fi: 14, mi: 0, pi: -46, pfi: 40, pmi: 46, dd: 20, fd: 6, md: 0, pd: 26, pfd: 140, pmd: 146, cadera: 45, rodilla: 58.2, abre: 2, caderaDif: -2, rodillaDif: 55.8 } },
      { t: 0.6875, pose: { pelvis: -2, cintura: 2, pecho: 2, cab: -1, inclinar: 15, cabezaF: -11, di: 21, fi: 14, mi: 0, pi: -33, pfi: 53, pmi: 59, dd: 20, fd: 9, md: 0, pd: 13, pfd: 116, pmd: 122, cadera: 53, rodilla: 61.4, abre: 2, caderaDif: 16.5, rodillaDif: 57.7 } },
      { t: 0.75, pose: { pelvis: -2, cintura: 2, pecho: 2, cab: -1, inclinar: 15, cabezaF: -12, di: 20, fi: 14, mi: 0, pi: -16, pfi: 70, pmi: 76, dd: 20, fd: 13, md: 0, pd: -4, pfd: 86, pmd: 92, cadera: 55.5, rodilla: 59.2, abre: 2, caderaDif: 32.1, rodillaDif: 49.7 } },
      { t: 0.8125, pose: { pelvis: -2, cintura: 2, pecho: 1, cab: -1, inclinar: 15, cabezaF: -11, di: 20, fi: 11, mi: 0, pi: 2, pfi: 97, pmi: 103, dd: 21, fd: 14, md: 0, pd: -22, pfd: 64, pmd: 70, cadera: 47.8, rodilla: 49.5, abre: 2, caderaDif: 40.6, rodillaDif: 36.2, alto: 0.027 } },
      { t: 0.875, pose: { pelvis: -1, cintura: 1, pecho: 1, cab: -1, inclinar: 15, cabezaF: -11, di: 20, fi: 8, mi: 0, pi: 18, pfi: 126, pmi: 132, dd: 22, fd: 14, md: 0, pd: -38, pfd: 48, pmd: 54, cadera: 33.9, rodilla: 35.6, abre: 2, caderaDif: 43.1, rodillaDif: 19.7, alto: 0.083 } },
      { t: 0.9375, pose: { inclinar: 15, cabezaF: -10, di: 20, fi: 5, mi: 0, pi: 30, pfi: 146, pmi: 152, dd: 23, fd: 14, md: 0, pd: -50, pfd: 36, pmd: 42, cadera: 24.1, rodilla: 19.6, abre: 2, caderaDif: 33.4, rodillaDif: -25.3, alto: 0.065 } },
      { t: 1, pose: { pelvis: 1, cintura: -1, pecho: -1, inclinar: 15, cabezaF: -9, di: 20, fi: 4, mi: 0, pi: 36, pfi: 156, pmi: 162, dd: 23, fd: 14, md: 0, pd: -56, pfd: 30, pmd: 36, cadera: 22.7, rodilla: 5.1, abre: 2, caderaDif: 20.3, rodillaDif: -64.5 } },
    ],
  },
  'caminar-rapido': {
    id: 'caminar-rapido', nombre: 'Caminar rápido', dura: 690, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 1, cintura: -1, pecho: -1, inclinar: 9, cabezaF: -5, di: 18, fi: 2, mi: 0, pi: 24, pfi: 98, pmi: 104, dd: 21, fd: 12, md: 0, pd: -36, pfd: 18, pmd: 24, cadera: 23.2, rodilla: 5.1, abre: 2, caderaDif: 20.7, rodillaDif: -49.2 } },
      { t: 0.0625, pose: { pelvis: 1, cintura: -1, pecho: -1, cab: 1, inclinar: 9, cabezaF: -6, di: 18, fi: 2, mi: 0, pi: 23, pfi: 97, pmi: 103, dd: 21, fd: 12, md: 0, pd: -35, pfd: 19, pmd: 25, cadera: 17.4, rodilla: 20.8, abre: 2, caderaDif: 26.9, rodillaDif: -22.9 } },
      { t: 0.125, pose: { pelvis: 2, cintura: -2, pecho: -1, cab: 1, inclinar: 9, cabezaF: -6, di: 18, fi: 4, mi: 0, pi: 18, pfi: 88, pmi: 94, dd: 20, fd: 12, md: 0, pd: -30, pfd: 24, pmd: 30, cadera: 20.6, rodilla: 38.5, abre: 2, caderaDif: 24.7, rodillaDif: -12.4 } },
      { t: 0.1875, pose: { pelvis: 2, cintura: -2, pecho: -2, cab: 1, inclinar: 9, cabezaF: -7, di: 18, mi: 0, pi: 9, pfi: 73, pmi: 79, dd: 19, fd: 12, md: 0, pd: -21, pfd: 33, pmd: 39, cadera: 28.3, rodilla: 45.4, abre: 2, caderaDif: 12.5, rodillaDif: -24.9 } },
      { t: 0.25, pose: { pelvis: 2, cintura: -2, pecho: -2, cab: 1, inclinar: 9, cabezaF: -8, di: 18, fi: 11, mi: 0, pfi: 54, pmi: 60, dd: 18, fd: 12, md: 0, pd: -10, pfd: 44, pmd: 50, cadera: 36.7, rodilla: 48, abre: 2, caderaDif: -2.7, rodillaDif: -32.4 } },
      { t: 0.3125, pose: { pelvis: 2, cintura: -2, pecho: -1, cab: 1, inclinar: 9, cabezaF: -7, di: 19, fi: 12, mi: 0, pi: -14, pfi: 40, pmi: 46, dd: 18, fd: 9, md: 0, pd: 2, pfd: 61, pmd: 67, cadera: 43.9, rodilla: 52.3, abre: 2, caderaDif: -16, rodillaDif: -26.1 } },
      { t: 0.375, pose: { pelvis: 1, cintura: -1, pecho: -1, cab: 1, inclinar: 9, cabezaF: -6, di: 20, fi: 12, mi: 0, pi: -24, pfi: 30, pmi: 36, dd: 18, fd: 6, md: 0, pd: 12, pfd: 79, pmd: 85, cadera: 44, rodilla: 56.4, abre: 2, caderaDif: -22.7, rodillaDif: -2.7 } },
      { t: 0.4375, pose: { inclinar: 9, cabezaF: -6, di: 21, fi: 12, mi: 0, pi: -32, pfi: 22, pmi: 28, dd: 18, fd: 3, md: 0, pd: 20, pfd: 92, pmd: 98, cadera: 32.9, rodilla: 17.2, abre: 2, caderaDif: -19.9, rodillaDif: 40.4 } },
      { t: 0.5, pose: { pelvis: -1, cintura: 1, pecho: 1, inclinar: 9, cabezaF: -5, di: 21, fi: 12, mi: 0, pi: -36, pfi: 18, pmi: 24, dd: 18, fd: 2, md: 0, pd: 24, pfd: 98, pmd: 104, cadera: 23.2, rodilla: 5.1, abre: 2, caderaDif: -20.7, rodillaDif: 49.2 } },
      { t: 0.5625, pose: { pelvis: -1, cintura: 1, pecho: 1, cab: -1, inclinar: 9, cabezaF: -6, di: 21, fi: 12, mi: 0, pi: -35, pfi: 19, pmi: 25, dd: 18, fd: 2, md: 0, pd: 23, pfd: 97, pmd: 103, cadera: 17.4, rodilla: 20.8, abre: 2, caderaDif: -26.9, rodillaDif: 22.9 } },
      { t: 0.625, pose: { pelvis: -2, cintura: 2, pecho: 1, cab: -1, inclinar: 9, cabezaF: -6, di: 20, fi: 12, mi: 0, pi: -30, pfi: 24, pmi: 30, dd: 18, fd: 4, md: 0, pd: 18, pfd: 88, pmd: 94, cadera: 20.6, rodilla: 38.5, abre: 2, caderaDif: -24.7, rodillaDif: 12.4 } },
      { t: 0.6875, pose: { pelvis: -2, cintura: 2, pecho: 2, cab: -1, inclinar: 9, cabezaF: -7, di: 19, fi: 12, mi: 0, pi: -21, pfi: 33, pmi: 39, dd: 18, md: 0, pd: 9, pfd: 73, pmd: 79, cadera: 28.3, rodilla: 45.4, abre: 2, caderaDif: -12.5, rodillaDif: 24.9 } },
      { t: 0.75, pose: { pelvis: -2, cintura: 2, pecho: 2, cab: -1, inclinar: 9, cabezaF: -8, di: 18, fi: 12, mi: 0, pi: -10, pfi: 44, pmi: 50, dd: 18, fd: 11, md: 0, pfd: 54, pmd: 60, cadera: 36.7, rodilla: 48, abre: 2, caderaDif: 2.7, rodillaDif: 32.4 } },
      { t: 0.8125, pose: { pelvis: -2, cintura: 2, pecho: 1, cab: -1, inclinar: 9, cabezaF: -7, di: 18, fi: 9, mi: 0, pi: 2, pfi: 61, pmi: 67, dd: 19, fd: 12, md: 0, pd: -14, pfd: 40, pmd: 46, cadera: 43.9, rodilla: 52.3, abre: 2, caderaDif: 16, rodillaDif: 26.1 } },
      { t: 0.875, pose: { pelvis: -1, cintura: 1, pecho: 1, cab: -1, inclinar: 9, cabezaF: -6, di: 18, fi: 6, mi: 0, pi: 12, pfi: 79, pmi: 85, dd: 20, fd: 12, md: 0, pd: -24, pfd: 30, pmd: 36, cadera: 44, rodilla: 56.4, abre: 2, caderaDif: 22.7, rodillaDif: 2.7 } },
      { t: 0.9375, pose: { inclinar: 9, cabezaF: -6, di: 18, fi: 3, mi: 0, pi: 20, pfi: 92, pmi: 98, dd: 21, fd: 12, md: 0, pd: -32, pfd: 22, pmd: 28, cadera: 32.9, rodilla: 17.2, abre: 2, caderaDif: 19.9, rodillaDif: -40.4 } },
      { t: 1, pose: { pelvis: 1, cintura: -1, pecho: -1, inclinar: 9, cabezaF: -5, di: 18, fi: 2, mi: 0, pi: 24, pfi: 98, pmi: 104, dd: 21, fd: 12, md: 0, pd: -36, pfd: 18, pmd: 24, cadera: 23.2, rodilla: 5.1, abre: 2, caderaDif: 20.7, rodillaDif: -49.2 } },
    ],
  },
  voltear: {
    id: 'voltear', nombre: 'Voltear a ver', dura: 1900, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.1, pose: { pecho: -2, cabezaGiro: -9, cabezaF: 4 } },
      { t: 0.3, pose: { cintura: 3, pecho: 3, cabezaGiro: 86, cabezaF: -5, di: 16, fi: 2, mi: 0, pi: 14, pfi: 34, pmi: 38, dd: 20, fd: 14, md: 0, pd: -20, pfd: -2, pmd: 2, caderaDif: -7 } },
      { t: 0.72, pose: { cintura: 3, pecho: 3, cabezaGiro: 84, cabezaF: -3, di: 15, fi: 2, mi: 0, pi: 12, pfi: 32, pmi: 36, dd: 19, fd: 13, md: 0, pd: -18, pfd: 0, pmd: 4, caderaDif: -7 } },
      { t: 1, pose: {} },
    ],
  },
  'mirar-alrededor': {
    id: 'mirar-alrededor', nombre: 'Mirar alrededor', dura: 3600, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.06, pose: { cabezaGiro: 8, cabezaF: 3 } },
      { t: 0.2, pose: { pelvis: -2, pecho: -3, cab: -4, cabezaGiro: -78, cabezaF: -6, di: 20, fi: 14, mi: 0, pi: -14, pfi: 8, pmi: 12, dd: 17, fd: 2, md: 0, pd: 10, pfd: 30, pmd: 34, caderaDif: 6 } },
      { t: 0.4, pose: { pelvis: -2, pecho: -3, cab: -3, cabezaGiro: -70, cabezaF: -3, di: 20, fi: 14, mi: 0, pi: -12, dd: 17, fd: 2, md: 0, pd: 10, pfd: 30, pmd: 34, caderaDif: 6 } },
      { t: 0.58, pose: { pelvis: 2, pecho: 3, cab: 4, cabezaGiro: 78, cabezaF: -6, di: 17, fi: 2, mi: 0, pi: 10, pfi: 30, pmi: 34, dd: 20, fd: 14, md: 0, pd: -14, pfd: 8, pmd: 12, caderaDif: -6 } },
      { t: 0.8, pose: { pelvis: 2, pecho: 3, cab: 3, cabezaGiro: 70, cabezaF: -8, di: 17, fi: 2, mi: 0, pi: 10, pfi: 30, pmi: 34, dd: 20, fd: 14, md: 0, pd: -12, caderaDif: -6 } },
      { t: 1, pose: {} },
    ],
  },
  esperar: {
    id: 'esperar', nombre: 'Esperar', dura: 6400, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 4, cintura: -5, cab: 3, dd: 39, fd: -36, md: 0, pd: -19, pfd: 18, pmd: 18, caderaDif: 8, rodillaDif: 10 } },
      { t: 0.18, pose: { pelvis: 4, cintura: -5, cabezaGiro: 58, cabezaF: -4, dd: 37, fd: -36, md: 0, pd: -18, pfd: 23, pmd: 23, caderaDif: 8, rodillaDif: 10 } },
      { t: 0.34, pose: { pelvis: 4, cintura: -5, cabezaGiro: 50, dd: 38, fd: -36, md: 0, pd: -19, pfd: 22, pmd: 22, caderaDif: 8, rodillaDif: 10 } },
      { t: 0.46, pose: { pelvis: -3, cintura: 4, pechoF: 5, cabezaGiro: -6, cabezaF: 24, di: 37, fi: -103, mi: 0, pi: 20, pfi: 15, pmi: 15, caderaDif: -4.8, rodillaDif: -6 } },
      { t: 0.62, pose: { pelvis: -3, cintura: 4, pechoF: 6, cabezaGiro: -8, cabezaF: 27, di: 37, fi: -103, mi: 0, pi: 20, pfi: 15, pmi: 15, caderaDif: -4.8, rodillaDif: -6 } },
      { t: 0.74, pose: { pelvis: -4, cintura: 5, cab: -4, cabezaGiro: -50, cabezaF: -9, hombros: 4, caderaDif: -8, rodillaDif: -10 } },
      { t: 0.86, pose: { pelvis: -4, cintura: 5, cab: -3, pechoF: 5, cabezaGiro: -42, cabezaF: 4, hombros: -2, caderaDif: -8, rodillaDif: -10 } },
    ],
  },
  sentarse: {
    id: 'sentarse', nombre: 'Sentarse', dura: 4600, bucle: true,
    cuadros: [
      { t: 0, pose: { cinturaF: 4, pechoF: 4, di: 22, fi: -52, mi: 0, pi: 15, pfi: 41, pmi: 41, dd: 22, fd: -52, md: 0, pd: 15, pfd: 41, pmd: 41, cadera: 86, rodilla: 84, pie: 2, abre: 6 } },
      { t: 0.3, pose: { cinturaF: 4, pechoF: 2, cabezaGiro: 20, hombros: 2, di: 21, fi: -48, mi: 0, pi: 16, pfi: 38, pmi: 38, dd: 21, fd: -48, md: 0, pd: 16, pfd: 38, pmd: 38, cadera: 86, rodilla: 84, pie: 2, abre: 6 } },
      { t: 0.55, pose: { cinturaF: 4, pechoF: 5, cabezaGiro: 16, cabezaF: 4, di: 25, fi: -52, mi: 0, pi: 18, pfi: 37, pmi: 37, dd: 25, fd: -52, md: 0, pd: 18, pfd: 37, pmd: 37, cadera: 86, rodilla: 84, pie: 2, abre: 6 } },
      { t: 0.8, pose: { cinturaF: 4, pechoF: 2, cabezaGiro: -18, hombros: 2, di: 24, fi: -48, mi: 0, pi: 19, pfi: 34, pmi: 34, dd: 24, fd: -48, md: 0, pd: 19, pfd: 34, pmd: 34, cadera: 86, rodilla: 84, pie: 2, abre: 6 } },
    ],
  },
  levantarse: {
    id: 'levantarse', nombre: 'Levantarse', dura: 1300, bucle: false,
    cuadros: [
      { t: 0, pose: { cinturaF: 4, pechoF: 4, di: 22, fi: -52, mi: 0, pi: 15, pfi: 41, pmi: 41, dd: 22, fd: -52, md: 0, pd: 15, pfd: 41, pmd: 41, cadera: 86, rodilla: 84, pie: 2, abre: 6 } },
      { t: 0.3, pose: { cinturaF: 22, pechoF: 18, cabezaF: -22, di: 30, fi: -91, mi: 0, pi: 18, pfi: 45, pmi: 45, dd: 30, fd: -91, md: 0, pd: 18, pfd: 45, pmd: 45, cadera: 88, rodilla: 100, pie: -8, abre: 6 } },
      { t: 0.55, pose: { cinturaF: 18, pechoF: 12, cabezaF: -14, di: 28, fi: 24, mi: 0, pi: -14, dd: 28, fd: 24, md: 0, pd: -14, cadera: 52, rodilla: 66, pie: -12, abre: 6 } },
      { t: 0.8, pose: { cinturaF: 2, di: 16, fi: 8, mi: 0, pi: 4, pfi: 18, pmi: 22, dd: 16, fd: 8, md: 0, pd: 4, pfd: 18, pmd: 22, cadera: 6, rodilla: 10, pie: -4 } },
      { t: 1, pose: {} },
    ],
  },
  esconderse: {
    id: 'esconderse', nombre: 'Esconderse', dura: 4200, bucle: true,
    cuadros: [
      { t: 0, pose: { cinturaF: 24, pechoF: 16, cabezaF: -26, hombros: 4, di: 31, fi: 78, mi: 0, pi: 26, pfi: 151, pmi: 151, dd: 40, fd: -109, md: 0, pd: 10, pfd: 23, pmd: 23, cadera: 104, rodilla: 138, pie: -34, abre: 9 } },
      { t: 0.22, pose: { cintura: 8, cab: 8, cinturaF: 16, pechoF: 16, cabezaGiro: 44, cabezaF: -30, hombros: 4, di: 32, fi: 92, mi: 0, pi: 30, pfi: 142, pmi: 142, dd: 40, fd: -109, md: 0, pd: 10, pfd: 23, pmd: 23, cadera: 98, rodilla: 130, pie: -32, abre: 9 } },
      { t: 0.45, pose: { cintura: 8, cab: 8, cinturaF: 16, pechoF: 16, cabezaGiro: 40, cabezaF: -30, hombros: 4, di: 30, fi: 92, mi: 0, pi: 32, pfi: 143, pmi: 143, dd: 40, fd: -109, md: 0, pd: 10, pfd: 23, pmd: 23, cadera: 98, rodilla: 130, pie: -32, abre: 9 } },
      { t: 0.56, pose: { cinturaF: 30, pechoF: 16, cabezaF: -8, hombros: 8, di: 34, fi: 78, mi: 0, pi: 25, pfi: 156, pmi: 156, dd: 42, fd: -104, md: 0, pd: 10, pfd: 23, pmd: 23, cadera: 104, rodilla: 138, pie: -34, abre: 9 } },
      { t: 0.78, pose: { cinturaF: 29, pechoF: 16, cabezaGiro: -30, cabezaF: -10, hombros: 7, di: 33, fi: 78, mi: 0, pi: 25, pfi: 155, pmi: 155, dd: 41, fd: -105, md: 0, pd: 10, pfd: 23, pmd: 23, cadera: 104, rodilla: 138, pie: -34, abre: 9 } },
    ],
  },
  /* ---------- sola ---------- */
  saludar: {
    id: 'saludar', nombre: 'Saludar', dura: 2100, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.1, pose: { pechoF: 3, di: 16, fi: 4, mi: 0, pi: -8, pfi: 26, pmi: 30 } },
      { t: 0.26, pose: { pelvis: -2, cintura: 4, pecho: 5, cab: -5, cabezaF: -7, di: 128, fi: 146, mi: -13, pi: 16, pfi: 12, pmi: 18, dd: 18, fd: 14, md: 0, pd: -6, pfd: 12, pmd: 16 } },
      { t: 0.38, pose: { pelvis: -2, cintura: 4, pecho: 5, cab: -5, cabezaF: -7, di: 128, fi: 188, mi: 16, pi: 16, pfi: 12, pmi: 18, dd: 18, fd: 14, md: 0, pd: -6, pfd: 12, pmd: 16 } },
      { t: 0.5, pose: { pelvis: -3, cintura: 4, pecho: 5, cab: -5, cabezaF: -7, di: 128, fi: 144, mi: -15, pi: 16, pfi: 12, pmi: 18, dd: 18, fd: 14, md: 0, pd: -6, pfd: 12, pmd: 16 } },
      { t: 0.62, pose: { pelvis: -2, cintura: 4, pecho: 5, cab: -5, cabezaF: -7, di: 128, fi: 188, mi: 16, pi: 16, pfi: 12, pmi: 18, dd: 18, fd: 14, md: 0, pd: -6, pfd: 12, pmd: 16 } },
      { t: 0.74, pose: { pelvis: -2, cintura: 4, pecho: 5, cab: -5, cabezaF: -7, di: 128, fi: 148, mi: -12, pi: 16, pfi: 12, pmi: 18, dd: 18, fd: 14, md: 0, pd: -6, pfd: 12, pmd: 16 } },
      { t: 1, pose: {} },
    ],
  },
  'saludar-discreta': {
    id: 'saludar-discreta', nombre: 'Saludar con discreción', dura: 1700, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.24, pose: { cab: -7, pechoF: 3, cabezaGiro: -8, cabezaF: 3, hombros: 2, di: 24, fi: 150, mi: 8, pi: 22, pfi: 30, pmi: 64 } },
      { t: 0.38, pose: { cab: -7, pechoF: 3, cabezaF: 3, hombros: 2, di: 24, fi: 176, mi: 14, pi: 22, pfi: 30, pmi: 64 } },
      { t: 0.52, pose: { cab: -7, pechoF: 3, cabezaF: 3, hombros: 2, di: 24, fi: 146, mi: -8, pi: 22, pfi: 30, pmi: 64 } },
      { t: 0.66, pose: { cab: -6, pechoF: 3, cabezaGiro: 8, cabezaF: 4, hombros: 2, di: 24, fi: 174, mi: 14, pi: 22, pfi: 30, pmi: 64 } },
      { t: 1, pose: {} },
    ],
  },
  asentir: {
    id: 'asentir', nombre: 'Decir que sí', dura: 1500, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.12, pose: { pechoF: -2, cabezaF: -9 } },
      { t: 0.3, pose: { pechoF: 6, cuelloF: 5, cabezaF: 25 } },
      { t: 0.45, pose: { pechoF: 1, cabezaF: -4 } },
      { t: 0.62, pose: { pechoF: 5, cuelloF: 4, cabezaF: 23 } },
      { t: 0.8, pose: { cabezaF: -2 } },
      { t: 1, pose: {} },
    ],
  },
  negar: {
    id: 'negar', nombre: 'Decir que no', dura: 1700, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.18, pose: { pecho: -3, pechoF: 3, cabezaGiro: -44, cabezaF: 5, di: 18, fi: 34, mi: 10, pi: 8, pfi: 34, pmi: 48, dd: 18, fd: 34, md: 10, pd: 8, pfd: 34, pmd: 48 } },
      { t: 0.36, pose: { pecho: 3, pechoF: 3, cabezaGiro: 44, cabezaF: 5, di: 18, fi: 34, mi: 10, pi: 8, pfi: 34, pmi: 48, dd: 18, fd: 34, md: 10, pd: 8, pfd: 34, pmd: 48 } },
      { t: 0.54, pose: { pecho: -2, pechoF: 3, cabezaGiro: -40, cabezaF: 5, di: 18, fi: 34, mi: 10, pi: 8, pfi: 34, pmi: 48, dd: 18, fd: 34, md: 10, pd: 8, pfd: 34, pmd: 48 } },
      { t: 0.72, pose: { pecho: 2, pechoF: 3, cabezaGiro: 34, cabezaF: 5, di: 18, fi: 34, mi: 10, pi: 8, pfi: 34, pmi: 48, dd: 18, fd: 34, md: 10, pd: 8, pfd: 34, pmd: 48 } },
      { t: 1, pose: {} },
    ],
  },
  encogerse: {
    id: 'encogerse', nombre: 'Encogerse de hombros', dura: 1900, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.12, pose: { pechoF: 5, cabezaF: 5, hombros: -3 } },
      { t: 0.32, pose: { cintura: -3, cab: 11, pechoF: -3, cabezaF: 3, hombros: 11, di: 24, fi: 62, mi: 16, pi: 4, pfi: 48, pmi: 68, dd: 24, fd: 62, md: 16, pd: 4, pfd: 48, pmd: 68 } },
      { t: 0.62, pose: { cintura: -3, cab: 8, pechoF: -3, cabezaF: 3, hombros: 10, di: 24, fi: 62, mi: 16, pi: 4, pfi: 48, pmi: 68, dd: 24, fd: 62, md: 16, pd: 4, pfd: 48, pmd: 68 } },
      { t: 0.8, pose: { pechoF: 4, hombros: -3, di: 16, fi: 16, mi: 0, pi: 2, pfi: 20, pmi: 24, dd: 16, fd: 16, md: 0, pd: 2, pfd: 20, pmd: 24 } },
      { t: 1, pose: {} },
    ],
  },
  reir: {
    id: 'reir', nombre: 'Reírse', dura: 2600, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.15, pose: { cinturaF: -7, pechoF: -10, cabezaF: -20, hombros: 5, di: 33, fi: -71, mi: 0, pi: 7, pfi: 12, pmi: 12, dd: 26, fd: 20, md: 0, pd: -14 } },
      { t: 0.3, pose: { cab: -3, cinturaF: 18, pechoF: 14, cabezaF: 2, hombros: 7, di: 35, fi: -76, mi: 0, pi: 11, pfi: 13, pmi: 13, dd: 26, fd: 22, md: 0, pd: -10, pfd: 22, pmd: 26, cadera: 7, rodilla: 12, pie: -5 } },
      { t: 0.41, pose: { cab: 3, cinturaF: 12, pechoF: 9, cabezaF: -10, hombros: 5, di: 34, fi: -77, mi: 0, pi: 8, pfi: 15, pmi: 15, dd: 26, fd: 22, md: 0, pd: -10, pfd: 22, pmd: 26, cadera: 7, rodilla: 12, pie: -5 } },
      { t: 0.52, pose: { cab: -3, cinturaF: 18, pechoF: 14, cabezaF: 4, hombros: 7, di: 35, fi: -76, mi: 0, pi: 11, pfi: 13, pmi: 13, dd: 26, fd: 22, md: 0, pd: -10, pfd: 22, pmd: 26, cadera: 7, rodilla: 12, pie: -5 } },
      { t: 0.63, pose: { cab: 3, cinturaF: 12, pechoF: 9, cabezaF: -10, hombros: 5, di: 34, fi: -77, mi: 0, pi: 8, pfi: 15, pmi: 15, dd: 26, fd: 22, md: 0, pd: -10, pfd: 22, pmd: 26, cadera: 7, rodilla: 12, pie: -5 } },
      { t: 0.74, pose: { cab: -1, cinturaF: 16, pechoF: 13, hombros: 6, di: 35, fi: -76, mi: 0, pi: 11, pfi: 13, pmi: 13, dd: 26, fd: 22, md: 0, pd: -10, pfd: 22, pmd: 26, cadera: 7, rodilla: 12, pie: -5 } },
      { t: 0.87, pose: { pechoF: -3, cabezaF: -8, di: 16, fi: 4, mi: 0, pi: 4, pfi: 24, pmi: 28 } },
      { t: 1, pose: {} },
    ],
  },
  'cruzar-brazos': {
    id: 'cruzar-brazos', nombre: 'Cruzar los brazos', dura: 5200, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 3, cintura: -4, cab: 4, pechoF: -3, hombros: 2, di: 9, fi: 78, mi: 0, pi: 23, pfi: 175, pmi: 175, dd: 7, fd: 70, md: 0, pd: 21, pfd: 171, pmd: 171, caderaDif: 8, rodillaDif: 10 } },
      { t: 0.3, pose: { pelvis: 3, cintura: -4, cab: 5, pechoF: -5, cabezaGiro: -14, cabezaF: 3, hombros: 2, di: 9, fi: 78, mi: 0, pi: 23, pfi: 175, pmi: 175, dd: 7, fd: 70, md: 0, pd: 21, pfd: 171, pmd: 171, caderaDif: 8, rodillaDif: 10 } },
      { t: 0.55, pose: { pelvis: 3, cintura: -4, cab: -3, pechoF: -3, cabezaGiro: 12, hombros: 2, di: 9, fi: 78, mi: 0, pi: 23, pfi: 175, pmi: 175, dd: 7, fd: 70, md: 0, pd: 21, pfd: 171, pmd: 171, caderaDif: 8, rodillaDif: 10 } },
      { t: 0.8, pose: { pelvis: 3, cintura: -4, cab: -4, pechoF: -5, cabezaGiro: 16, cabezaF: -4, hombros: 2, di: 9, fi: 78, mi: 0, pi: 23, pfi: 175, pmi: 175, dd: 7, fd: 70, md: 0, pd: 21, pfd: 171, pmd: 171, caderaDif: 8, rodillaDif: 10 } },
    ],
  },
  'manos-cintura': {
    id: 'manos-cintura', nombre: 'Manos en la cintura', dura: 4600, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 3, cintura: -4, cab: 3, pechoF: -5, di: 43, fi: -44, mi: 0, pi: -17, pfi: 22, pmi: 22, dd: 43, fd: -42, md: 0, pd: -14, pfd: 15, pmd: 15, caderaDif: 6.4, rodillaDif: 8 } },
      { t: 0.35, pose: { pelvis: 3, cintura: -4, cab: 5, pechoF: -7, cabezaGiro: -10, cabezaF: 3, hombros: 2, di: 42, fi: -42, mi: 0, pi: -16, pfi: 20, pmi: 20, dd: 42, fd: -40, md: 0, pd: -15, pfd: 14, caderaDif: 6.4, rodillaDif: 8 } },
      { t: 0.7, pose: { pelvis: 3, cintura: -4, cab: -3, pechoF: -4, cabezaGiro: 10, di: 43, fi: -43, mi: 0, pi: -17, pfi: 22, pmi: 22, dd: 42, fd: -41, md: 0, pd: -15, pfd: 17, pmd: 17, caderaDif: 6.4, rodillaDif: 8 } },
    ],
  },
  senalar: {
    id: 'senalar', nombre: 'Señalar', dura: 1900, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.15, pose: { pechoF: -4, cabezaF: -3, di: 34, fi: 10, mi: 0, pi: -16, pfi: 64, pmi: 68 } },
      { t: 0.32, pose: { inclinar: 4, pechoF: 5, cabezaF: -6, di: 16, fi: 10, mi: 0, pi: 88, pfi: 90, pmi: 92, dd: 22, fd: 16, md: 0, pd: -16, pfd: 2, pmd: 6, cadera: 4, caderaDif: -9 } },
      { t: 0.7, pose: { inclinar: 3, pechoF: 4, cabezaF: -5, di: 16, fi: 10, mi: 0, pi: 86, pfi: 88, pmi: 88, dd: 22, fd: 16, md: 0, pd: -14, pfd: 4, pmd: 8, cadera: 3, caderaDif: -9 } },
      { t: 1, pose: {} },
    ],
  },
  llamar: {
    id: 'llamar', nombre: 'Hablar por teléfono', dura: 5200, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: -3, cintura: 3, cab: -7, di: 102, fi: -121, mi: 0, pi: 26, pfi: -19, pmi: -19, dd: 18, fd: 14, md: 0, pd: -4, pfd: 14, pmd: 18, caderaDif: -6.4, rodillaDif: -8 } },
      { t: 0.22, pose: { pelvis: -3, cintura: 3, cab: -9, cabezaGiro: 14, cabezaF: 6, di: 96, fi: -124, mi: 0, pi: 35, pfi: -17, pmi: -17, dd: 26, fd: 40, md: 0, pd: 8, pfd: 56, pmd: 70, caderaDif: -6.4, rodillaDif: -8 } },
      { t: 0.36, pose: { pelvis: -3, cintura: 3, cab: -6, cabezaGiro: 20, di: 98, fi: -124, mi: 0, pi: 37, pfi: -18, pmi: -18, dd: 30, fd: 58, md: 0, pd: 14, pfd: 62, pmd: 76, caderaDif: -6.4, rodillaDif: -8 } },
      { t: 0.5, pose: { cab: -9, pechoF: 4, cabezaGiro: 8, cabezaF: 9, di: 94, fi: -126, mi: 0, pi: 38, pfi: -19, pmi: -19, dd: 24, fd: 30, md: 0, pd: 6, pfd: 48, pmd: 62, caderaDif: 4.8, rodillaDif: 6 } },
      { t: 0.75, pose: { cab: -7, pechoF: 5, cabezaGiro: -22, cabezaF: 12, di: 103, fi: -118, mi: 0, pi: 18, pfi: -18, pmi: -18, dd: 16, fd: 12, md: 0, pd: -4, pfd: 12, pmd: 16, caderaDif: 4.8, rodillaDif: 6 } },
    ],
  },
  'ver-telefono': {
    id: 'ver-telefono', nombre: 'Ver el teléfono', dura: 4400, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 3, cintura: -3, pechoF: 6, cuelloF: 6, cabezaGiro: -8, cabezaF: 27, di: 22, fi: 62, mi: 0, pi: 7, pfi: 147, pmi: 163, dd: 16, fd: 10, md: 0, pd: -4, pfd: 16, pmd: 20, caderaDif: 6.4, rodillaDif: 8 } },
      { t: 0.4, pose: { pelvis: 3, cintura: -3, cab: 3, pechoF: 7, cuelloF: 6, cabezaGiro: -8, cabezaF: 29, di: 22, fi: 62, mi: 0, pi: 7, pfi: 147, pmi: 163, dd: 16, fd: 10, md: 0, pd: -4, pfd: 18, pmd: 22, caderaDif: 6.4, rodillaDif: 8 } },
      { t: 0.6, pose: { pelvis: 2, cintura: -2, cab: -3, pechoF: 5, cuelloF: 6, cabezaGiro: -6, cabezaF: 25, hombros: 2, di: 23, fi: 64, mi: 0, pi: 6, pfi: 146, pmi: 162, dd: 17, fd: 10, md: 0, pfd: 20, pmd: 24, caderaDif: 6.4, rodillaDif: 8 } },
    ],
  },
  escribir: {
    id: 'escribir', nombre: 'Escribir un mensaje', dura: 1500, bucle: true,
    cuadros: [
      { t: 0, pose: { pechoF: 7, cuelloF: 6, cabezaF: 29, di: 22, fi: 64, mi: 0, pi: 5, pfi: 147, pmi: 157, dd: 20, fd: 64, md: 0, pd: 5, pfd: 147, pmd: 157, cadera: 2, rodilla: 4, pie: -2 } },
      { t: 0.2, pose: { pechoF: 7, cuelloF: 6, cabezaGiro: -3, cabezaF: 29, di: 21, fi: 63, mi: 0, pi: 7, pfi: 149, pmi: 159, dd: 21, fd: 65, md: 0, pd: 4, pfd: 146, pmd: 156, cadera: 2, rodilla: 4, pie: -2 } },
      { t: 0.4, pose: { pechoF: 7, cuelloF: 6, cabezaF: 29, di: 21, fi: 65, mi: 0, pi: 4, pfi: 146, pmi: 156, dd: 17, fd: 60, md: 0, pd: 6, pfd: 147, pmd: 157, cadera: 2, rodilla: 4, pie: -2 } },
      { t: 0.6, pose: { pechoF: 7, cuelloF: 6, cabezaGiro: 3, cabezaF: 29, di: 20, fi: 63, mi: 0, pi: 7, pfi: 148, pmi: 158, dd: 20, fd: 64, md: 0, pd: 5, pfd: 146, pmd: 156, cadera: 2, rodilla: 4, pie: -2 } },
      { t: 0.8, pose: { pechoF: 7, cuelloF: 6, cabezaF: 31, di: 21, fi: 64, mi: 0, pi: 5, pfi: 146, pmi: 156, dd: 19, fd: 62, md: 0, pd: 7, pfd: 148, pmd: 158, cadera: 2, rodilla: 4, pie: -2 } },
    ],
  },
  'taparse-boca': {
    id: 'taparse-boca', nombre: 'Taparse la boca', dura: 2400, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.12, pose: { pechoF: 3, cabezaF: 4, di: 18, fi: -10, mi: 0, pi: 12, pfi: 50, pmi: 54 } },
      { t: 0.27, pose: { inclinar: -4, pechoF: -6, cabezaF: 3, hombros: 7, di: 17, fi: -144, mi: 0, pi: 60, pfi: -17, pmi: -17, dd: 14, fd: -144, md: 0, pd: 56, pfd: -12, pmd: -12, cadera: -4, caderaDif: -8, rodillaDif: -10 } },
      { t: 0.72, pose: { cab: 4, inclinar: -4, pechoF: -3, cabezaF: 9, hombros: 7, di: 14, fi: -144, mi: 0, pi: 55, pfi: -14, pmi: -14, dd: 13, fd: -144, md: 0, pd: 52, pfd: -10, pmd: -10, cadera: -4, caderaDif: -8, rodillaDif: -10 } },
      { t: 1, pose: {} },
    ],
  },
  nerviosa: {
    id: 'nerviosa', nombre: 'Nerviosa', dura: 3600, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 4, cintura: -4, pechoF: 8, cabezaF: 10, hombros: 5, di: 27, fi: -91, mi: 0, pi: -1, pfi: 30, pmi: 30, dd: 25, fd: -94, md: 0, pd: -1, pfd: 33, pmd: 33, caderaDif: 8, rodillaDif: 10 } },
      { t: 0.18, pose: { pelvis: -3, cintura: 3, pechoF: 8, cabezaGiro: 46, cabezaF: -2, hombros: 5, di: 26, fi: -94, mi: 0, pi: 1, pfi: 28, pmi: 28, dd: 25, fd: -91, md: 0, pd: -3, pfd: 35, pmd: 35, caderaDif: 1.6, rodillaDif: 2 } },
      { t: 0.34, pose: { pelvis: -4, cintura: 4, pechoF: 8, cabezaGiro: 40, cabezaF: 2, hombros: 5, di: 28, fi: -90, mi: 0, pi: -3, pfi: 32, pmi: 32, dd: 24, fd: -95, md: 0, pd: 1, pfd: 31, pmd: 31, caderaDif: -8, rodillaDif: -10 } },
      { t: 0.52, pose: { pelvis: -3, cintura: 3, pechoF: 8, cabezaF: 17, hombros: 5, di: 27, fi: -94, mi: 0, pi: 1, pfi: 28, pmi: 28, dd: 25, fd: -92, md: 0, pfd: 34, pmd: 34, caderaDif: -6.4, rodillaDif: -8 } },
      { t: 0.68, pose: { pelvis: 4, cintura: -4, pechoF: 8, cabezaGiro: -44, cabezaF: -2, hombros: 5, di: 27, fi: -90, mi: 0, pfi: 31, pmi: 31, dd: 24, fd: -94, md: 0, pd: -1, pfd: 33, pmd: 33, caderaDif: 2.4, rodillaDif: 3 } },
      { t: 0.84, pose: { pelvis: 4, cintura: -4, pechoF: 8, cabezaGiro: -36, cabezaF: 4, hombros: 5, di: 27, fi: -93, mi: 0, pi: 1, pfi: 28, pmi: 28, dd: 25, fd: -91, md: 0, pfd: 35, pmd: 35, caderaDif: 8, rodillaDif: 10 } },
    ],
  },
  suspirar: {
    id: 'suspirar', nombre: 'Suspirar', dura: 2600, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.32, pose: { cinturaF: -3, pechoF: -10, cabezaF: -14, hombros: 9, di: 18, fi: 12, mi: 0, pi: -6, dd: 18, fd: 12, md: 0, pd: -6 } },
      { t: 0.4, pose: { cinturaF: -3, pechoF: -10, cabezaF: -13, hombros: 9, di: 18, fi: 12, mi: 0, pi: -6, dd: 18, fd: 12, md: 0, pd: -6 } },
      { t: 0.62, pose: { cinturaF: 7, pechoF: 13, cabezaF: 18, hombros: -6, di: 6, fi: 2, mi: 0, pi: 16, pfi: 18, pmi: 22, dd: 6, fd: 2, md: 0, pd: 16, pfd: 18, pmd: 22, cadera: 5, rodilla: 9, pie: -4 } },
      { t: 0.8, pose: { cab: 5, cinturaF: 6, pechoF: 11, cabezaF: 15, hombros: -5, di: 6, fi: 2, mi: 0, pi: 14, pfi: 17, pmi: 21, dd: 6, fd: 2, md: 0, pd: 14, pfd: 17, pmd: 21, cadera: 5, rodilla: 9, pie: -4 } },
      { t: 1, pose: {} },
    ],
  },
  'bajar-mirada': {
    id: 'bajar-mirada', nombre: 'Bajar la mirada', dura: 3000, bucle: true,
    cuadros: [
      { t: 0, pose: { pechoF: 9, cuelloF: 8, cabezaF: 32, hombros: 3, di: 8, fi: -41, mi: 0, pi: 10, pfi: 22, pmi: 22, dd: 10, fd: -40, md: 0, pd: 10, pfd: 24, pmd: 24, caderaDif: 5.6, rodillaDif: 7 } },
      { t: 0.35, pose: { cab: 5, pechoF: 10, cuelloF: 8, cabezaGiro: 16, cabezaF: 32, hombros: 3, di: 8, fi: -42, mi: 0, pi: 10, pfi: 23, pmi: 23, dd: 10, fd: -41, md: 0, pd: 12, pfd: 23, pmd: 23, caderaDif: 5.6, rodillaDif: 7 } },
      { t: 0.7, pose: { cab: -4, pechoF: 7, cuelloF: 8, cabezaGiro: -14, cabezaF: 32, hombros: 5, di: 6, fi: -38, mi: 0, pi: 10, pfi: 21, pmi: 21, dd: 8, fd: -37, md: 0, pd: 11, pfd: 21, pmd: 21, caderaDif: 5.6, rodillaDif: 7 } },
    ],
  },
  llorar: {
    id: 'llorar', nombre: 'Llorar', dura: 2300, bucle: true,
    cuadros: [
      { t: 0, pose: { cab: -1, cinturaF: 7, pechoF: 10, cabezaF: 9, hombros: 3, di: 22, fi: -138, mi: 318, pi: 80, pfi: -33, pmi: 18, dd: 22, fd: -138, md: 318, pd: 80, pfd: -33, pmd: 18, cadera: 8, rodilla: 15, pie: -7 } },
      { t: 0.13, pose: { cab: 2, cinturaF: 12, pechoF: 18, cabezaF: 11, hombros: 10, di: 18, fi: -136, mi: 316, pi: 72, pfi: -30, pmi: 18, dd: 20, fd: -136, md: 316, pd: 71, pfd: -29, pmd: 18, cadera: 8, rodilla: 15, pie: -7 } },
      { t: 0.26, pose: { cinturaF: 8, pechoF: 12, cabezaF: 9, hombros: 4, di: 21, fi: -137, mi: 317, pi: 78, pfi: -32, pmi: 18, dd: 21, fd: -137, md: 317, pd: 79, pfd: -33, pmd: 18, cadera: 8, rodilla: 15, pie: -7 } },
      { t: 0.39, pose: { cab: 2, cinturaF: 12, pechoF: 18, cabezaF: 11, hombros: 10, di: 18, fi: -136, mi: 316, pi: 72, pfi: -30, pmi: 18, dd: 20, fd: -135, md: 315, pd: 72, pfd: -30, pmd: 18, cadera: 8, rodilla: 15, pie: -7 } },
      { t: 0.55, pose: { cab: -1, cinturaF: 7, pechoF: 10, cabezaF: 9, hombros: 3, di: 22, fi: -138, mi: 318, pi: 80, pfi: -33, pmi: 18, dd: 22, fd: -138, md: 318, pd: 80, pfd: -33, pmd: 18, cadera: 8, rodilla: 15, pie: -7 } },
      { t: 0.78, pose: { cab: 1, cinturaF: 10, pechoF: 4, cabezaF: 4, hombros: 10, di: 22, fi: -136, mi: 316, pi: 77, pfi: -33, pmi: 18, dd: 21, fd: -136, md: 316, pd: 76, pfd: -33, pmd: 18, cadera: 8, rodilla: 15, pie: -7 } },
    ],
  },
  'acomodarse-pelo': {
    id: 'acomodarse-pelo', nombre: 'Acomodarse el pelo', dura: 2300, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.25, pose: { pelvis: -3, cintura: 3, cab: 9, cabezaGiro: 16, cabezaF: 7, di: 127, fi: -131, mi: 0, pi: 43, pfi: -13, pmi: -13, caderaDif: -5.6, rodillaDif: -7 } },
      { t: 0.45, pose: { pelvis: -3, cintura: 3, cab: 9, cabezaGiro: 16, cabezaF: 4, di: 109, fi: -122, mi: 0, pi: 26, pfi: -17, pmi: -17, caderaDif: -5.6, rodillaDif: -7 } },
      { t: 0.62, pose: { pelvis: -3, cintura: 3, cab: 7, cabezaGiro: 16, di: 104, fi: -109, mi: 0, pi: 6, pfi: -13, pmi: -13, caderaDif: -5.6, rodillaDif: -7 } },
      { t: 0.72, pose: { pelvis: -3, cintura: 3, cabezaGiro: 4, cabezaF: -4, di: 62, fi: -40, mi: 0, pi: 16, pfi: 62, pmi: 66, caderaDif: -5.6, rodillaDif: -7 } },
      { t: 0.84, pose: { pelvis: -3, cintura: 3, cab: -5, cabezaGiro: -12, cabezaF: -6, di: 24, fi: 6, mi: 0, pi: 4, pfi: 30, pmi: 34, caderaDif: -5.6, rodillaDif: -7 } },
      { t: 1, pose: {} },
    ],
  },
  sorpresa: {
    id: 'sorpresa', nombre: 'Sorprenderse', dura: 1700, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.09, pose: { pechoF: 7, cabezaF: 9, hombros: -2, cadera: 12, rodilla: 22, pie: -10 } },
      { t: 0.24, pose: { inclinar: -8, pechoF: -8, cabezaF: -8, hombros: 9, di: 48, fi: 138, mi: 16, pi: 18, pfi: 34, pmi: 50, dd: 48, fd: 138, md: 16, pd: 18, pfd: 34, pmd: 50, cadera: -8, alto: 0.05 } },
      { t: 0.36, pose: { inclinar: -7, pechoF: -6, cabezaF: -4, hombros: 8, di: 44, fi: 130, mi: 14, pi: 18, pfi: 36, pmi: 52, dd: 44, fd: 130, md: 14, pd: 18, pfd: 36, pmd: 52, cadera: -1, rodilla: 10, pie: -4 } },
      { t: 0.7, pose: { inclinar: -5, pechoF: -4, cabezaF: -2, hombros: 6, di: 38, fi: 112, mi: 12, pi: 14, pfi: 42, pmi: 58, dd: 38, fd: 112, md: 12, pd: 14, pfd: 42, pmd: 58, cadera: -5 } },
      { t: 1, pose: {} },
    ],
  },
  'mandar-callar': {
    id: 'mandar-callar', nombre: 'Mandar callar', dura: 2100, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.12, pose: { pechoF: -3, cabezaGiro: 20, di: 20, fi: -10, mi: 0, pi: 10, pfi: 50, pmi: 54 } },
      { t: 0.28, pose: { cab: -3, inclinar: 5, pechoF: 8, cabezaF: 3, hombros: 5, di: 29, fi: -140, mi: 0, pi: 59, pfi: -12, pmi: -18, cadera: 5, caderaDif: -7 } },
      { t: 0.45, pose: { cab: -3, inclinar: 5, pechoF: 8, cabezaF: 3, hombros: 5, di: 28, fi: -141, mi: 0, pi: 60, pfi: -12, pmi: -18, dd: 24, fd: 20, md: 0, pd: 26, pfd: 62, pmd: 76, cadera: 5, caderaDif: -7 } },
      { t: 0.57, pose: { cab: -3, inclinar: 5, pechoF: 10, cabezaF: 3, hombros: 5, di: 27, fi: -141, mi: 0, pi: 59, pfi: -12, pmi: -18, dd: 24, fd: 20, md: 0, pd: 20, pfd: 44, pmd: 68, cadera: 5, caderaDif: -7 } },
      { t: 0.7, pose: { cab: -3, inclinar: 5, pechoF: 8, cabezaF: 3, hombros: 5, di: 27, fi: -141, mi: 0, pi: 60, pfi: -12, pmi: -18, dd: 24, fd: 20, md: 0, pd: 26, pfd: 62, pmd: 76, cadera: 5, caderaDif: -7 } },
      { t: 1, pose: {} },
    ],
  },
  aplaudir: {
    id: 'aplaudir', nombre: 'Aplaudir', dura: 760, bucle: true,
    cuadros: [
      { t: 0, pose: { cab: 3, pechoF: -3, cabezaF: -4, hombros: 3, di: 14, fi: -117, mi: 107, pi: 18, pmi: 110, dd: 14, fd: -117, md: 107, pd: 18, pmd: 110 } },
      { t: 0.22, pose: { cab: 2, pechoF: -6, cabezaF: -6, hombros: 4, di: 31, fi: -112, mi: 102, pi: 6, pfi: 25, pmi: 110, dd: 31, fd: -112, md: 102, pd: 6, pfd: 25, pmd: 110 } },
      { t: 0.5, pose: { cab: -3, pechoF: -3, cabezaF: -4, hombros: 3, di: 13, fi: -118, mi: 108, pi: 17, pfi: 12, pmi: 110, dd: 13, fd: -118, md: 108, pd: 17, pfd: 12, pmd: 110 } },
      { t: 0.72, pose: { cab: -2, pechoF: -6, cabezaF: -6, hombros: 4, di: 32, fi: -112, mi: 102, pi: 6, pfi: 25, pmi: 110, dd: 32, fd: -112, md: 102, pd: 6, pfd: 25, pmd: 110 } },
    ],
  },
  'tomar-foto': {
    id: 'tomar-foto', nombre: 'Tomar una foto', dura: 2600, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.25, pose: { cinturaF: 4, pechoF: 1, cabezaF: -3, hombros: 4, di: 41, fi: -150, mi: 0, pi: 80, pfi: -9, pmi: -9, dd: 30, fd: -150, md: 0, pd: 82, pfd: -8, pmd: -8, cadera: 10, rodilla: 18, pie: -8, abre: 7 } },
      { t: 0.4, pose: { cinturaF: 4, pechoF: 5, cabezaF: -3, hombros: 4, di: 31, fi: -149, mi: 0, pi: 73, pfi: -7, pmi: -7, dd: 30, fd: -146, md: 0, pd: 75, pfd: -7, pmd: -7, cadera: 10, rodilla: 18, pie: -8, abre: 7 } },
      { t: 0.62, pose: { cab: -6, cinturaF: 4, pechoF: 8, cabezaF: -3, hombros: 4, di: 32, fi: -150, mi: 0, pi: 72, pfi: -6, pmi: -6, dd: 29, fd: -145, md: 0, pd: 77, pfd: -8, pmd: -8, cadera: 10, rodilla: 18, pie: -8, abre: 7 } },
      { t: 0.78, pose: { pechoF: 5, cabezaF: 22, di: 29, fi: -110, mi: 0, pi: 13, pfi: 23, pmi: 23, dd: 28, fd: -110, md: 0, pd: 15, pfd: 22, pmd: 22, cadera: 4, rodilla: 6 } },
      { t: 1, pose: {} },
    ],
  },
  /* ---------- entre dos (quien da y quien recibe) ---------- */
  abrazar: {
    id: 'abrazar', nombre: 'Abrazar', dura: 4200, bucle: false, pareja: { distancia: 0.34, hace: 'recibir-abrazo' },
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.12, pose: { pechoF: -4, cabezaF: -4, di: 70, fi: -58, mi: 0, pi: -10, pfi: 45, pmi: 45, dd: 70, fd: -58, md: 0, pd: -10, pfd: 45, pmd: 45, caderaDif: -8 } },
      { t: 0.26, pose: { pelvis: -3, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 3, cabezaF: 2, hombros: 3, di: 49, fi: -68, mi: 0, pi: 28, pfi: 50, pmi: 50, dd: 53, fd: -82, md: 0, pd: 27, pfd: 50, pmd: 50, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.38, pose: { pelvis: -3, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 7, cabezaF: 4, hombros: 5, di: 60, fi: -80, mi: 0, pi: 51, pfi: 37, pmi: 37, dd: 58, fd: -78, md: 0, pd: 56, pfd: 35, pmd: 35, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.54, pose: { pelvis: -1, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 6, cabezaF: 4, hombros: 3, di: 64, fi: -78, mi: 0, pi: 51, pfi: 37, pmi: 37, dd: 57, fd: -77, md: 0, pd: 58, pfd: 35, pmd: 35, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.7, pose: { pelvis: -4, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 6, cabezaF: 5, hombros: 4, di: 60, fi: -79, mi: 0, pi: 52, pfi: 37, pmi: 37, dd: 59, fd: -72, md: 0, pd: 57, pfd: 36, pmd: 36, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.79, pose: { pelvis: -3, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 2, cabezaF: 4, hombros: 3, di: 48, fi: -68, mi: 0, pi: 28, pfi: 50, pmi: 50, dd: 54, fd: -80, md: 0, pd: 28, pfd: 49, pmd: 49, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.9, pose: { pechoF: -3, cabezaF: 3, di: 67, fi: -60, mi: 0, pi: -12, pfi: 48, pmi: 48, dd: 67, fd: -60, md: 0, pd: -12, pfd: 48, pmd: 48 } },
      { t: 1, pose: {} },
    ],
  },
  'recibir-abrazo': {
    id: 'recibir-abrazo', nombre: 'Recibir un abrazo', dura: 4200, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.12, pose: { pechoF: -2, cabezaF: -5, hombros: 2, di: 67, fi: 72, mi: 0, pi: -12, pfi: 129, pmi: 129, dd: 67, fd: 72, md: 0, pd: -12, pfd: 129, pmd: 129 } },
      { t: 0.26, pose: { pelvis: -3, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 2, hombros: 5, di: 71, fi: 81, mi: 0, pi: 4, pfi: 124, pmi: 124, dd: 75, fd: 63, md: 0, pd: 40, pfd: 167, pmd: 167, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.38, pose: { pelvis: -3, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 6, cabezaF: 3, hombros: 7, di: 78, fi: 74, mi: 0, pi: 32, pfi: 147, pmi: 147, dd: 80, fd: 68, md: 0, pd: 69, pfd: 175, pmd: 175, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.54, pose: { pelvis: -4, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 5, cabezaF: 3, hombros: 6, di: 76, fi: 83, mi: 0, pi: 34, pfi: 143, pmi: 143, dd: 79, fd: 67, md: 0, pd: 72, pfd: 175, pmd: 175, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.7, pose: { pelvis: -2, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 5, cabezaF: 4, hombros: 6, di: 78, fi: 73, mi: 0, pi: 33, pfi: 146, pmi: 146, dd: 79, fd: 65, md: 0, pd: 72, pfd: 175, pmd: 175, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.79, pose: { pelvis: -3, cintura: 5, pecho: 8, cab: 7, inclinar: 3, cinturaF: 4, pechoF: 2, cabezaF: 4, hombros: 4, di: 74, fi: 85, mi: 0, pi: 6, pfi: 125, pmi: 125, dd: 73, fd: 56, md: 0, pd: 47, pfd: 171, pmd: 171, cadera: 5, rodilla: 7, pie: -3 } },
      { t: 0.9, pose: { pechoF: -3, cabezaF: 4, di: 72, fi: 76, mi: 0, pi: -10, pfi: 130, pmi: 130, dd: 64, fd: 65, md: 0, pd: -10, pfd: 130, pmd: 130 } },
      { t: 1, pose: {} },
    ],
  },
  'dar-mano': {
    id: 'dar-mano', nombre: 'Darse la mano', dura: 2500, bucle: false, pareja: { distancia: 0.8, hace: 'dar-mano' },
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.12, pose: { pechoF: -2, di: 20, fi: 8, mi: 0, pi: -10, pfi: 40, pmi: 44 } },
      { t: 0.3, pose: { inclinar: 5, pechoF: 4, cabezaF: -5, di: 15, fi: -75, mi: 0, pi: 30, pfi: 50, pmi: 50, cadera: 5, caderaDif: -9 } },
      { t: 0.4, pose: { inclinar: 5, pechoF: 4, cabezaF: 4, di: 19, fi: -93, mi: 0, pi: 30, pfi: 47, pmi: 47, cadera: 5, caderaDif: -9 } },
      { t: 0.5, pose: { inclinar: 5, pechoF: 4, cabezaF: -5, di: 12, fi: -60, mi: 0, pi: 34, pfi: 48, pmi: 48, cadera: 5, caderaDif: -9 } },
      { t: 0.6, pose: { inclinar: 5, pechoF: 4, cabezaF: 3, di: 20, fi: -90, mi: 0, pi: 31, pfi: 47, pmi: 47, cadera: 5, caderaDif: -9 } },
      { t: 0.7, pose: { inclinar: 5, pechoF: 4, cabezaF: -5, di: 16, fi: -68, mi: 0, pi: 33, pfi: 47, pmi: 47, cadera: 5, caderaDif: -9 } },
      { t: 1, pose: {} },
    ],
  },
  'beso-mejilla': {
    id: 'beso-mejilla', nombre: 'Beso en la mejilla', dura: 2200, bucle: false, pareja: { distancia: 0.46, hace: 'recibir-beso' },
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.14, pose: { pechoF: -2, cabezaF: -4, caderaDif: -6 } },
      { t: 0.36, pose: { cab: 18, inclinar: 7, cinturaF: 3, pechoF: 3, cabezaGiro: -16, cabezaF: -4, hombros: 3, di: 32, fi: 28, mi: 0, pi: 26, pfi: 155, pmi: 155, dd: 33, fd: -92, md: 0, pd: 27, pfd: 60, pmd: 60, cadera: 7, caderaDif: -6 } },
      { t: 0.6, pose: { cab: 19, inclinar: 8, cinturaF: 4, pechoF: 3, cabezaGiro: -24, cabezaF: -4, hombros: 3, di: 32, fi: 28, mi: 0, pi: 24, pfi: 160, pmi: 160, dd: 33, fd: -95, md: 0, pd: 25, pfd: 60, pmd: 60, cadera: 8, caderaDif: -6 } },
      { t: 0.8, pose: { cab: 3, cabezaF: -3 } },
      { t: 1, pose: {} },
    ],
  },
  'recibir-beso': {
    id: 'recibir-beso', nombre: 'Recibir un beso', dura: 2200, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.14, pose: { cabezaF: -3 } },
      { t: 0.36, pose: { cab: 14, inclinar: 5, cinturaF: 2, pechoF: 2, cabezaGiro: 22, cabezaF: -2, hombros: 2, dd: 24, fd: 6, md: 0, pd: -5, pfd: 111, pmd: 111, cadera: 5 } },
      { t: 0.6, pose: { cab: 16, inclinar: 6, cinturaF: 3, pechoF: 3, cabezaGiro: 30, hombros: 3, dd: 25, fd: 6, md: 0, pd: -8, pfd: 109, pmd: 109, cadera: 6 } },
      { t: 0.8, pose: { cab: -5, pechoF: -2, cabezaF: 4 } },
      { t: 1, pose: {} },
    ],
  },
  beso: {
    id: 'beso', nombre: 'Beso', dura: 3600, bucle: false, pareja: { distancia: 0.46, hace: 'beso' },
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.13, pose: { cab: 4, inclinar: 2, pechoF: -2, cabezaF: -3, di: 36, fi: 41, mi: 0, pi: 36, pfi: 127, pmi: 127, dd: 24, fd: -59, md: 0, pd: 28, pfd: 66, pmd: 66, cadera: 2 } },
      { t: 0.27, pose: { cintura: 2, pecho: 2, cab: 16, inclinar: 3, cinturaF: 3, pechoF: 3, cabezaGiro: 3, cabezaF: -6, hombros: 3, di: 48, fi: 29, mi: 0, pi: 30, pfi: 137, pmi: 137, dd: 32, fd: -73, md: 0, pd: 34, pfd: 67, pmd: 67, cadera: 6.2, rodilla: 5, pie: -2 } },
      { t: 0.4, pose: { cintura: 2, pecho: 2, cab: 17, inclinar: 4, cinturaF: 4, pechoF: 4, cabezaGiro: 3, cabezaF: -6, hombros: 3, di: 50, fi: 34, mi: 0, pi: 39, pfi: 138, pmi: 138, dd: 33, fd: -86, md: 0, pd: 44, pfd: 65, pmd: 65, cadera: 7, rodilla: 5, pie: -2 } },
      { t: 0.56, pose: { pelvis: 2, cintura: 2, pecho: 2, cab: 20, inclinar: 4, cinturaF: 4, pechoF: 4, cabezaGiro: 3, cabezaF: -6, hombros: 3, di: 50, fi: 31, mi: 0, pi: 34, pfi: 132, pmi: 132, dd: 32, fd: -93, md: 0, pd: 45, pfd: 63, pmd: 63, cadera: 7, rodilla: 5, pie: -2 } },
      { t: 0.7, pose: { pelvis: -2, cintura: 2, pecho: 2, cab: 17, inclinar: 4, cinturaF: 4, pechoF: 4, cabezaGiro: 3, cabezaF: -6, hombros: 3, di: 52, fi: 37, mi: 0, pi: 46, pfi: 143, pmi: 143, dd: 31, fd: -88, md: 0, pd: 43, pfd: 69, pmd: 69, cadera: 6.8, rodilla: 5, pie: -2 } },
      { t: 0.79, pose: { cintura: 2, pecho: 2, cab: 15, inclinar: 3, cinturaF: 3, pechoF: 3, cabezaGiro: 3, cabezaF: -6, hombros: 3, di: 51, fi: 33, mi: 0, pi: 32, pfi: 133, pmi: 133, dd: 32, fd: -77, md: 0, pd: 34, pfd: 68, pmd: 68, cadera: 5.6, rodilla: 5, pie: -2 } },
      { t: 0.89, pose: { cab: 5, inclinar: 1, pechoF: -1, cabezaF: 3, di: 37, fi: 40, mi: 0, pi: 39, pfi: 127, pmi: 127, dd: 27, fd: -61, md: 0, pd: 31, pfd: 64, pmd: 64, cadera: 1 } },
      { t: 1, pose: {} },
    ],
  },
  'tomar-del-brazo': {
    id: 'tomar-del-brazo', nombre: 'Tomar del brazo', dura: 3200, bucle: true, pareja: { distancia: 0.62, hace: 'parada' },
    cuadros: [
      { t: 0, pose: { inclinar: 5, pechoF: 4, cabezaF: -6, di: 28, fi: -30, mi: 0, pi: 57, pfi: 94, pmi: 94, dd: 17, fd: 10, md: 0, pd: -6, pfd: 24, pmd: 28, cadera: 5, caderaDif: -8 } },
      { t: 0.3, pose: { cintura: -3, cab: -6, inclinar: 5, pechoF: 1, cabezaF: -9, di: 27, fi: -30, mi: 0, pi: 57, pfi: 91, pmi: 91, dd: 17, fd: 10, md: 0, pd: -6, pfd: 24, pmd: 28, cadera: 5, caderaDif: -8 } },
      { t: 0.65, pose: { cab: 5, inclinar: 6, pechoF: 4, cabezaGiro: 6, cabezaF: -6, di: 25, fi: -28, mi: 0, pi: 56, pfi: 96, pmi: 96, dd: 17, fd: 10, md: 0, pd: -6, pfd: 24, pmd: 28, cadera: 6, caderaDif: -8 } },
    ],
  },
  'dar-objeto': {
    id: 'dar-objeto', nombre: 'Entregar algo', dura: 2400, bucle: false, pareja: { distancia: 0.9, hace: 'recibir-objeto' },
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.18, pose: { pechoF: -2, cabezaF: 12, di: 28, fi: -98, mi: 0, pi: -7, pfi: 43, pmi: 43, dd: 28, fd: -98, md: 0, pd: -7, pfd: 43, pmd: 43 } },
      { t: 0.42, pose: { inclinar: 6, pechoF: 6, cabezaF: -4, di: 25, fi: -97, mi: 0, pi: 18, pfi: 58, pmi: 58, dd: 20, fd: -98, md: 0, pd: 21, pfd: 56, pmd: 56, cadera: 6, caderaDif: -8 } },
      { t: 0.6, pose: { inclinar: 6, pechoF: 6, di: 25, fi: -97, mi: 0, pi: 18, pfi: 58, pmi: 58, dd: 20, fd: -98, md: 0, pd: 21, pfd: 56, pmd: 56, cadera: 6, caderaDif: -8 } },
      { t: 0.75, pose: { inclinar: 2, cabezaF: -3, di: 20, fi: 20, mi: 0, pi: 16, pfi: 52, pmi: 66, dd: 20, fd: 20, md: 0, pd: 16, pfd: 52, pmd: 66, cadera: 2 } },
      { t: 1, pose: {} },
    ],
  },
  'recibir-objeto': {
    id: 'recibir-objeto', nombre: 'Recibir algo', dura: 2400, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.18, pose: { cabezaF: 6, di: 14, fi: 10, mi: 0, pi: 2, pfi: 24, pmi: 28, dd: 14, fd: 10, md: 0, pd: 2, pfd: 24, pmd: 28 } },
      { t: 0.42, pose: { inclinar: 5, pechoF: 6, cabezaF: 10, di: 20, fi: -75, mi: 0, pi: 20, pfi: 69, pmi: 69, dd: 15, fd: 103, md: 0, pd: 22, pfd: 113, pmd: 113, cadera: 5, caderaDif: -6 } },
      { t: 0.6, pose: { inclinar: 4, pechoF: 5, cabezaF: 13, di: 19, fi: -76, mi: 0, pi: 17, pfi: 66, pmi: 66, dd: 17, fd: 103, md: 0, pd: 20, pfd: 117, pmd: 117, cadera: 4, caderaDif: -6 } },
      { t: 0.78, pose: { pechoF: -2, cabezaF: 18, di: 26, fi: -98, mi: 0, pi: -8, pfi: 45, pmi: 45, dd: 26, fd: 82, md: 0, pd: -9, pfd: 135, pmd: 135 } },
      { t: 1, pose: {} },
    ],
  },
  consolar: {
    id: 'consolar', nombre: 'Consolar', dura: 4600, bucle: true, pareja: { distancia: 0.66, hace: 'llorar' },
    cuadros: [
      { t: 0, pose: { cab: -9, inclinar: 6, cinturaF: 4, pechoF: 5, cabezaF: 4, di: 41, fi: 19, mi: 0, pi: 63, pfi: 121, pmi: 121, dd: 24, fd: 68, md: 0, pd: 74, pfd: 100, pmd: 100, cadera: 6, caderaDif: -7 } },
      { t: 0.25, pose: { cab: -11, inclinar: 6, cinturaF: 4, pechoF: 5, cabezaF: 4, di: 27, fi: 30, mi: 0, pi: 77, pfi: 94, pmi: 94, dd: 25, fd: 70, md: 0, pd: 75, pfd: 100, pmd: 100, cadera: 6, caderaDif: -7 } },
      { t: 0.5, pose: { cab: -7, inclinar: 6, cinturaF: 4, pechoF: 5, cabezaGiro: 5, cabezaF: 4, di: 40, fi: 18, mi: 0, pi: 63, pfi: 122, pmi: 122, dd: 26, fd: 72, md: 0, pd: 75, pfd: 100, pmd: 100, cadera: 6, caderaDif: -7 } },
      { t: 0.75, pose: { cab: -10, inclinar: 6, cinturaF: 4, pechoF: 5, cabezaF: 4, di: 27, fi: 30, mi: 0, pi: 77, pfi: 94, pmi: 94, dd: 25, fd: 70, md: 0, pd: 75, pfd: 100, pmd: 100, cadera: 6, caderaDif: -7 } },
    ],
  },
  apartarse: {
    id: 'apartarse', nombre: 'Apartarse', dura: 1700, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.1, pose: { pechoF: 4, cabezaF: 6, hombros: 4 } },
      { t: 0.27, pose: { inclinar: -11, pechoF: -6, cabezaGiro: -42, cabezaF: -2, hombros: 6, di: 24, fi: 60, mi: 0, pi: 44, pfi: 104, pmi: 146, dd: 24, fd: 60, md: 0, pd: 44, pfd: 104, pmd: 146, cadera: -11, caderaDif: 13, rodillaDif: 12 } },
      { t: 0.62, pose: { inclinar: -8, pechoF: -4, cabezaGiro: -34, cabezaF: -2, hombros: 5, di: 22, fi: 50, mi: 0, pi: 36, pfi: 92, pmi: 138, dd: 22, fd: 50, md: 0, pd: 36, pfd: 92, pmd: 138, cadera: -8, caderaDif: 11, rodillaDif: 10 } },
      { t: 1, pose: {} },
    ],
  },
  /* ---------- pleito ---------- */
  reclamar: {
    id: 'reclamar', nombre: 'Reclamar', dura: 2600, bucle: true, pareja: { distancia: 1.05, hace: 'discutir' },
    cuadros: [
      { t: 0, pose: { inclinar: 7, pechoF: 5, cabezaF: -6, di: 20, fi: 14, mi: 0, pi: 62, pfi: 84, pmi: 88, dd: 24, fd: 18, md: 0, pd: -14, pfd: 6, pmd: 10, cadera: 7, caderaDif: -8 } },
      { t: 0.14, pose: { inclinar: 9, pechoF: 8, cabezaF: -4, di: 18, fi: 12, mi: 0, pi: 58, pfi: 62, pmi: 64, dd: 24, fd: 18, md: 0, pd: -16, pfd: 4, pmd: 8, cadera: 9, caderaDif: -8 } },
      { t: 0.28, pose: { inclinar: 7, pechoF: 5, cabezaF: -7, di: 20, fi: 14, mi: 0, pi: 64, pfi: 88, pmi: 92, dd: 24, fd: 18, md: 0, pd: -14, pfd: 6, pmd: 10, cadera: 7, caderaDif: -8 } },
      { t: 0.42, pose: { inclinar: 9, pechoF: 8, cabezaF: -4, di: 18, fi: 12, mi: 0, pi: 58, pfi: 62, pmi: 64, dd: 26, fd: 22, md: 0, pd: -10, pfd: 14, pmd: 18, cadera: 9, caderaDif: -8 } },
      { t: 0.6, pose: { cab: 7, inclinar: 4, pechoF: -3, cabezaF: -9, hombros: 6, di: 38, fi: 70, mi: 10, pi: 22, pfi: 58, pmi: 74, dd: 38, fd: 70, md: 10, pd: 22, pfd: 58, pmd: 74, cadera: 4, caderaDif: -8 } },
      { t: 0.8, pose: { cab: -5, inclinar: 6, pechoF: 3, cabezaF: -3, hombros: 4, di: 32, fi: 50, mi: 10, pi: 26, pfi: 48, pmi: 66, dd: 32, fd: 50, md: 10, pd: 26, pfd: 48, pmd: 66, cadera: 6, caderaDif: -8 } },
    ],
  },
  discutir: {
    id: 'discutir', nombre: 'Discutir', dura: 3200, bucle: true, pareja: { distancia: 1.05, hace: 'discutir' },
    cuadros: [
      { t: 0, pose: { pelvis: 3, cintura: -3, cab: -4, inclinar: 4, pechoF: 2, cabezaF: -5, di: 34, fi: 60, mi: 8, pi: 20, pfi: 54, pmi: 72, dd: 20, fd: 16, md: 0, pd: -8, pfd: 16, pmd: 20, cadera: 4, caderaDif: 7 } },
      { t: 0.2, pose: { pelvis: 3, cintura: -3, cab: -6, inclinar: 6, pechoF: 6, cabezaF: -2, di: 26, fi: 26, mi: 0, pi: 26, pfi: 42, pmi: 60, dd: 20, fd: 16, md: 0, pd: -10, pfd: 14, pmd: 18, cadera: 6, caderaDif: 7 } },
      { t: 0.38, pose: { pelvis: -3, cintura: 3, cab: 5, inclinar: 3, pechoF: -2, cabezaF: -8, di: 20, fi: 16, mi: 0, pi: -8, pfi: 16, pmi: 20, dd: 36, fd: 66, md: 8, pd: 20, pfd: 58, pmd: 76, cadera: 3, caderaDif: 7 } },
      { t: 0.55, pose: { pelvis: -3, cintura: 3, cab: 6, inclinar: 5, pechoF: 5, cabezaGiro: -24, cabezaF: -2, di: 20, fi: 16, mi: 0, pi: -10, pfi: 14, pmi: 18, dd: 26, fd: 28, md: 0, pd: 26, pfd: 44, pmd: 62, cadera: 5, caderaDif: 7 } },
      { t: 0.76, pose: { inclinar: 2, pechoF: -4, cabezaGiro: 18, cabezaF: -9, hombros: 7, di: 34, fi: 74, mi: 10, pi: 10, pfi: 46, pmi: 64, dd: 34, fd: 74, md: 10, pd: 10, pfd: 46, pmd: 64, cadera: 2, caderaDif: 7 } },
    ],
  },
  gritar: {
    id: 'gritar', nombre: 'Gritar', dura: 2200, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.16, pose: { inclinar: -6, pechoF: -11, cabezaF: -6, hombros: 8, di: 30, fi: 20, mi: 0, pi: 4, pfi: 54, pmi: 58, dd: 30, fd: 20, md: 0, pd: 4, pfd: 54, pmd: 58, cadera: -6 } },
      { t: 0.32, pose: { inclinar: 12, cinturaF: 4, pechoF: 10, cuelloF: 8, cabezaF: -18, hombros: 7, di: 36, fi: 22, mi: 0, pi: -24, pfi: 2, pmi: 8, dd: 36, fd: 22, md: 0, pd: -24, pfd: 2, pmd: 8, cadera: 12, caderaDif: -12, rodillaDif: -14 } },
      { t: 0.42, pose: { inclinar: 10, cinturaF: 4, pechoF: 7, cuelloF: 8, cabezaF: -15, hombros: 7, di: 32, fi: 22, mi: 0, pi: -24, pfi: -4, pmi: 2, dd: 32, fd: 22, md: 0, pd: -24, pfd: -4, pmd: 2, cadera: 10, caderaDif: -12, rodillaDif: -14 } },
      { t: 0.52, pose: { inclinar: 12, cinturaF: 4, pechoF: 10, cuelloF: 8, cabezaF: -18, hombros: 7, di: 36, fi: 22, mi: 0, pi: -24, pfi: 2, pmi: 8, dd: 36, fd: 22, md: 0, pd: -24, pfd: 2, pmd: 8, cadera: 12, caderaDif: -12, rodillaDif: -14 } },
      { t: 0.62, pose: { inclinar: 10, cinturaF: 4, pechoF: 7, cuelloF: 8, cabezaF: -15, hombros: 7, di: 32, fi: 22, mi: 0, pi: -24, pfi: -4, pmi: 2, dd: 32, fd: 22, md: 0, pd: -24, pfd: -4, pmd: 2, cadera: 10, caderaDif: -12, rodillaDif: -14 } },
      { t: 0.72, pose: { inclinar: 12, cinturaF: 4, pechoF: 10, cuelloF: 8, cabezaF: -18, hombros: 7, di: 36, fi: 22, mi: 0, pi: -24, pfi: 1, pmi: 7, dd: 36, fd: 22, md: 0, pd: -24, pfd: 1, pmd: 7, cadera: 11.8, caderaDif: -12, rodillaDif: -14 } },
      { t: 0.86, pose: { inclinar: 4, pechoF: 9, cabezaF: 4, hombros: -2, di: 18, fi: 12, mi: 0, pi: 0, pfi: 14, pmi: 18, dd: 18, fd: 12, md: 0, pd: 0, pfd: 14, pmd: 18, cadera: 4 } },
      { t: 1, pose: {} },
    ],
  },
  suplicar: {
    id: 'suplicar', nombre: 'Suplicar', dura: 2400, bucle: true, pareja: { distancia: 0.9, hace: 'cruzar-brazos' },
    cuadros: [
      { t: 0, pose: { cinturaF: 8, pechoF: 9, cabezaF: -22, hombros: 6, di: 14, fi: 67, mi: -73, pi: 18, pfi: 166, pmi: 140, dd: 14, fd: 67, md: -73, pd: 18, pfd: 166, pmd: 140, cadera: 16, rodilla: 32, pie: -16 } },
      { t: 0.2, pose: { cab: 6, cinturaF: 15, pechoF: 14, cabezaF: -26, hombros: 6, di: 16, fi: 76, mi: -82, pi: 17, pfi: 166, pmi: 140, dd: 16, fd: 76, md: -82, pd: 17, pfd: 166, pmd: 140, cadera: 22, rodilla: 42, pie: -20 } },
      { t: 0.4, pose: { cab: 3, cinturaF: 9, pechoF: 10, cabezaF: -22, hombros: 6, di: 14, fi: 66, mi: -72, pi: 19, pfi: 168, pmi: 140, dd: 14, fd: 66, md: -72, pd: 19, pfd: 168, pmd: 140, cadera: 16.6, rodilla: 33, pie: -16 } },
      { t: 0.6, pose: { cab: -6, cinturaF: 15, pechoF: 14, cabezaF: -26, hombros: 6, di: 16, fi: 76, mi: -82, pi: 17, pfi: 166, pmi: 140, dd: 16, fd: 76, md: -82, pd: 17, pfd: 166, pmd: 140, cadera: 22, rodilla: 42, pie: -20 } },
      { t: 0.8, pose: { cab: -3, cinturaF: 9, pechoF: 10, cabezaF: -23, hombros: 6, di: 14, fi: 67, mi: -73, pi: 18, pfi: 168, pmi: 140, dd: 14, fd: 67, md: -73, pd: 18, pfd: 168, pmd: 140, cadera: 17.2, rodilla: 34, pie: -17 } },
    ],
  },
  disculparse: {
    id: 'disculparse', nombre: 'Disculparse', dura: 3000, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.2, pose: { pechoF: 5, cabezaF: 10, di: 23, fi: -114, mi: 0, pi: 21, pfi: 5, pmi: 5, dd: 20, fd: 24, md: 0, pd: 6, pfd: 36, pmd: 52 } },
      { t: 0.42, pose: { cinturaF: 17, pechoF: 13, cabezaF: 16, hombros: 3, di: 24, fi: -111, mi: 0, pi: 20, pfi: 6, pmi: 6, dd: 24, fd: 36, md: 10, pd: 10, pfd: 42, pmd: 60 } },
      { t: 0.58, pose: { cab: 7, cinturaF: 16, pechoF: 12, cabezaF: 13, hombros: 3, di: 24, fi: -111, mi: 0, pi: 20, pfi: 6, pmi: 6, dd: 24, fd: 36, md: 10, pd: 10, pfd: 42, pmd: 60 } },
      { t: 0.78, pose: { cab: 9, cinturaF: 3, pechoF: 2, cabezaF: -6, hombros: 6, di: 26, fi: 46, mi: 12, pi: 10, pfi: 48, pmi: 66, dd: 26, fd: 46, md: 12, pd: 10, pfd: 48, pmd: 66 } },
      { t: 1, pose: {} },
    ],
  },
  'dar-la-espalda': {
    id: 'dar-la-espalda', nombre: 'Dar la espalda', dura: 4400, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 4, cintura: -3, cab: -5, pechoF: 3, cabezaGiro: -72, cabezaF: -6, hombros: 5, di: 10, fi: -99, mi: 0, pi: 24, pfi: 4, pmi: 4, dd: 8, fd: 73, md: 0, pd: 21, pfd: 171, pmd: 171, caderaDif: 8.8, rodillaDif: 11 } },
      { t: 0.3, pose: { pelvis: 4, cintura: -3, cab: -5, pechoF: 7, cabezaGiro: -66, cabezaF: 9, hombros: 5, di: 10, fi: -99, mi: 0, pi: 24, pfi: 4, pmi: 4, dd: 8, fd: 73, md: 0, pd: 21, pfd: 171, pmd: 171, caderaDif: 8.8, rodillaDif: 11 } },
      { t: 0.6, pose: { pelvis: 4, cintura: -3, cab: -5, cabezaGiro: -78, cabezaF: -9, hombros: 8, fi: -97, mi: 0, pi: 23, pfi: 5, pmi: 5, dd: 9, fd: 76, md: 0, pd: 21, pfd: 171, pmd: 171, caderaDif: 8.8, rodillaDif: 11 } },
    ],
  },
  'irse-enojado': {
    id: 'irse-enojado', nombre: 'Irse enojado', dura: 760, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 1, cintura: -1, pecho: -1, inclinar: 11, pechoF: 3, cabezaF: -4, hombros: 5, di: 26, fi: 10, mi: 0, pi: 27, pfi: 58, pmi: 64, dd: 29, fd: 20, md: 0, pd: -39, pfd: -15, pmd: -9, cadera: 26.9, rodilla: 5.1, abre: 2, caderaDif: 18.3, rodillaDif: -51.3 } },
      { t: 0.0625, pose: { pelvis: 1, cintura: -1, pecho: -1, cab: 1, inclinar: 11, pechoF: 3, cabezaGiro: 2, cabezaF: -4, hombros: 5, di: 26, fi: 10, mi: 0, pi: 26, pfi: 57, pmi: 63, dd: 29, fd: 20, md: 0, pd: -38, pfd: -14, pmd: -8, cadera: 21.8, rodilla: 21.2, abre: 2, caderaDif: 24.5, rodillaDif: -28.4 } },
      { t: 0.125, pose: { pelvis: 2, cintura: -2, pecho: -1, cab: 1, inclinar: 11, pechoF: 3, cabezaGiro: 4, cabezaF: -4, hombros: 5, di: 26, fi: 12, mi: 0, pi: 20, pfi: 50, pmi: 56, dd: 28, fd: 20, md: 0, pd: -32, pfd: -8, pmd: -2, cadera: 22.1, rodilla: 36.3, abre: 2, caderaDif: 24.4, rodillaDif: -16.7 } },
      { t: 0.1875, pose: { pelvis: 2, cintura: -2, pecho: -2, cab: 1, inclinar: 11, pechoF: 3, cabezaGiro: 6, cabezaF: -4, hombros: 5, di: 26, fi: 15, mi: 0, pi: 10, pfi: 38, pmi: 44, dd: 27, fd: 20, md: 0, pd: -22, pfd: 2, pmd: 8, cadera: 28.4, rodilla: 41.3, abre: 2, caderaDif: 13, rodillaDif: -31.1 } },
      { t: 0.25, pose: { pelvis: 2, cintura: -2, pecho: -2, cab: 1, inclinar: 11, pechoF: 3, cabezaGiro: 6, cabezaF: -4, hombros: 5, di: 26, fi: 19, mi: 0, pfi: 23, pmi: 29, dd: 26, fd: 20, md: 0, pd: -10, pfd: 14, pmd: 20, cadera: 37, rodilla: 42.5, abre: 2, caderaDif: -2.5, rodillaDif: -42.6 } },
      { t: 0.3125, pose: { pelvis: 2, cintura: -2, pecho: -1, cab: 1, inclinar: 11, pechoF: 3, cabezaGiro: 6, cabezaF: -4, hombros: 5, di: 27, fi: 20, mi: 0, pi: -15, pfi: 9, pmi: 15, dd: 26, fd: 17, md: 0, pd: 3, pfd: 29, pmd: 35, cadera: 45.3, rodilla: 46.8, abre: 2, caderaDif: -16.3, rodillaDif: -37.5 } },
      { t: 0.375, pose: { pelvis: 1, cintura: -1, pecho: -1, cab: 1, inclinar: 11, pechoF: 3, cabezaGiro: 4, cabezaF: -4, hombros: 5, di: 28, fi: 20, mi: 0, pi: -26, pfi: -2, pmi: 4, dd: 26, fd: 14, md: 0, pd: 14, pfd: 43, pmd: 49, cadera: 47.4, rodilla: 52.8, abre: 2, caderaDif: -23.5, rodillaDif: -13.8 } },
      { t: 0.4375, pose: { inclinar: 11, pechoF: 3, cabezaGiro: 2, cabezaF: -4, hombros: 5, di: 29, fi: 20, mi: 0, pi: -35, pfi: -11, pmi: -5, dd: 26, fd: 11, md: 0, pd: 23, pfd: 53, pmd: 59, cadera: 38.5, rodilla: 29, abre: 2, caderaDif: -21.1, rodillaDif: 27.9 } },
      { t: 0.5, pose: { pelvis: -1, cintura: 1, pecho: 1, inclinar: 11, pechoF: 3, cabezaF: -4, hombros: 5, di: 29, fi: 20, mi: 0, pi: -39, pfi: -15, pmi: -9, dd: 26, fd: 10, md: 0, pd: 27, pfd: 58, pmd: 64, cadera: 26.9, rodilla: 5.1, abre: 2, caderaDif: -18.3, rodillaDif: 51.3 } },
      { t: 0.5625, pose: { pelvis: -1, cintura: 1, pecho: 1, cab: -1, inclinar: 11, pechoF: 3, cabezaGiro: -2, cabezaF: -4, hombros: 5, di: 29, fi: 20, mi: 0, pi: -38, pfi: -14, pmi: -8, dd: 26, fd: 10, md: 0, pd: 26, pfd: 57, pmd: 63, cadera: 21.8, rodilla: 21.2, abre: 2, caderaDif: -24.5, rodillaDif: 28.4 } },
      { t: 0.625, pose: { pelvis: -2, cintura: 2, pecho: 1, cab: -1, inclinar: 11, pechoF: 3, cabezaGiro: -4, cabezaF: -4, hombros: 5, di: 28, fi: 20, mi: 0, pi: -32, pfi: -8, pmi: -2, dd: 26, fd: 12, md: 0, pd: 20, pfd: 50, pmd: 56, cadera: 22.1, rodilla: 36.3, abre: 2, caderaDif: -24.4, rodillaDif: 16.7 } },
      { t: 0.6875, pose: { pelvis: -2, cintura: 2, pecho: 2, cab: -1, inclinar: 11, pechoF: 3, cabezaGiro: -6, cabezaF: -4, hombros: 5, di: 27, fi: 20, mi: 0, pi: -22, pfi: 2, pmi: 8, dd: 26, fd: 15, md: 0, pd: 10, pfd: 38, pmd: 44, cadera: 28.4, rodilla: 41.3, abre: 2, caderaDif: -13, rodillaDif: 31.1 } },
      { t: 0.75, pose: { pelvis: -2, cintura: 2, pecho: 2, cab: -1, inclinar: 11, pechoF: 3, cabezaGiro: -6, cabezaF: -4, hombros: 5, di: 26, fi: 20, mi: 0, pi: -10, pfi: 14, pmi: 20, dd: 26, fd: 19, md: 0, pfd: 23, pmd: 29, cadera: 37, rodilla: 42.5, abre: 2, caderaDif: 2.5, rodillaDif: 42.6 } },
      { t: 0.8125, pose: { pelvis: -2, cintura: 2, pecho: 1, cab: -1, inclinar: 11, pechoF: 3, cabezaGiro: -6, cabezaF: -4, hombros: 5, di: 26, fi: 17, mi: 0, pi: 3, pfi: 29, pmi: 35, dd: 27, fd: 20, md: 0, pd: -15, pfd: 9, pmd: 15, cadera: 45.3, rodilla: 46.8, abre: 2, caderaDif: 16.3, rodillaDif: 37.5 } },
      { t: 0.875, pose: { pelvis: -1, cintura: 1, pecho: 1, cab: -1, inclinar: 11, pechoF: 3, cabezaGiro: -4, cabezaF: -4, hombros: 5, di: 26, fi: 14, mi: 0, pi: 14, pfi: 43, pmi: 49, dd: 28, fd: 20, md: 0, pd: -26, pfd: -2, pmd: 4, cadera: 47.4, rodilla: 52.8, abre: 2, caderaDif: 23.5, rodillaDif: 13.8 } },
      { t: 0.9375, pose: { inclinar: 11, pechoF: 3, cabezaGiro: -2, cabezaF: -4, hombros: 5, di: 26, fi: 11, mi: 0, pi: 23, pfi: 53, pmi: 59, dd: 29, fd: 20, md: 0, pd: -35, pfd: -11, pmd: -5, cadera: 38.5, rodilla: 29, abre: 2, caderaDif: 21.1, rodillaDif: -27.9 } },
      { t: 1, pose: { pelvis: 1, cintura: -1, pecho: -1, inclinar: 11, pechoF: 3, cabezaF: -4, hombros: 5, di: 26, fi: 10, mi: 0, pi: 27, pfi: 58, pmi: 64, dd: 29, fd: 20, md: 0, pd: -39, pfd: -15, pmd: -9, cadera: 26.9, rodilla: 5.1, abre: 2, caderaDif: 18.3, rodillaDif: -51.3 } },
    ],
  },
  /* ---------- cosas de la calle ---------- */
  'tocar-puerta': {
    id: 'tocar-puerta', nombre: 'Tocar la puerta', dura: 2300, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.17, pose: { inclinar: 3, pechoF: 3, cabezaF: -3, di: 25, fi: -122, mi: 272, pi: 40, pfi: -13, pmi: 60, cadera: 3, caderaDif: -5 } },
      { t: 0.26, pose: { inclinar: 3, pechoF: 5, cabezaF: -3, di: 31, fi: -122, mi: 272, pi: 39, pfi: 3, pmi: 60, cadera: 3, caderaDif: -5 } },
      { t: 0.35, pose: { inclinar: 3, pechoF: 3, cabezaF: -3, di: 27, fi: -122, mi: 272, pi: 40, pfi: -11, pmi: 60, cadera: 3, caderaDif: -5 } },
      { t: 0.44, pose: { inclinar: 3, pechoF: 5, cabezaF: -3, di: 29, fi: -123, mi: 273, pi: 39, pfi: 4, pmi: 60, cadera: 3, caderaDif: -5 } },
      { t: 0.53, pose: { inclinar: 3, pechoF: 3, cabezaF: -3, di: 25, fi: -125, mi: 275, pi: 38, pfi: -9, pmi: 60, cadera: 3, caderaDif: -5 } },
      { t: 0.62, pose: { inclinar: 3, pechoF: 5, cabezaF: -3, di: 29, fi: -124, mi: 274, pi: 39, pfi: 4, pmi: 60, cadera: 3, caderaDif: -5 } },
      { t: 0.76, pose: { cab: -8, cabezaGiro: 14, cabezaF: 4, di: 18, fi: 6, mi: 0, pi: 10, pfi: 42, pmi: 46 } },
      { t: 1, pose: { cab: -4, cabezaF: 2 } },
    ],
  },
  'abrir-puerta': {
    id: 'abrir-puerta', nombre: 'Abrir la puerta', dura: 2000, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.22, pose: { inclinar: 4, pechoF: 5, cabezaF: 12, di: 21, fi: -74, mi: 0, pi: 27, pfi: 67, pmi: 67, dd: 16, fd: 12, md: 0, pd: -8, cadera: 4, caderaDif: -6 } },
      { t: 0.38, pose: { pecho: -4, inclinar: 4, pechoF: 5, cabezaF: 12, di: 20, fi: -53, mi: 0, pi: 31, pfi: 67, pmi: 67, dd: 16, fd: 12, md: 0, pd: -8, cadera: 4, caderaDif: -6 } },
      { t: 0.64, pose: { inclinar: 12, pechoF: 6, cabezaF: -8, di: 9, fi: -12, mi: 0, pi: 47, pfi: 108, pmi: 108, dd: 24, fd: 18, md: 0, pd: -18, pfd: 6, pmd: 10, cadera: 12, caderaDif: -15, rodillaDif: -8 } },
      { t: 0.82, pose: { inclinar: 5, pechoF: 2, cabezaF: -4, di: 26, fi: 16, mi: 0, pi: 24, pfi: 34, pmi: 38, dd: 18, fd: 12, md: 0, pd: 2, pfd: 18, pmd: 22, cadera: 5, caderaDif: 9 } },
      { t: 1, pose: {} },
    ],
  },
  'bajar-coche': {
    id: 'bajar-coche', nombre: 'Bajarse del coche', dura: 2400, bucle: false,
    cuadros: [
      { t: 0, pose: { cinturaF: -4, pechoF: 4, di: 28, fi: 63, mi: 0, pi: 12, pfi: 144, pmi: 144, dd: 28, fd: 63, md: 0, pd: 12, pfd: 144, pmd: 144, cadera: 94, rodilla: 78, pie: 8, abre: 5 } },
      { t: 0.2, pose: { cintura: 9, pecho: 8, cinturaF: 8, pechoF: 12, cabezaGiro: 52, cabezaF: 10, di: 18, fi: 8, mi: 0, pi: 20, pfi: 60, pmi: 64, dd: 52, fd: 48, md: 0, pd: 10, pfd: 30, pmd: 34, cadera: 94, rodilla: 78, pie: 8, abre: 5 } },
      { t: 0.42, pose: { cintura: 8, cinturaF: 28, pechoF: 20, cabezaGiro: 20, cabezaF: -10, di: 24, fi: 14, mi: 0, pi: 24, pfi: 34, pmi: 38, dd: 58, fd: 40, md: 0, pd: -6, cadera: 82, rodilla: 98, pie: -12, abre: 15 } },
      { t: 0.64, pose: { cinturaF: 16, pechoF: 11, cabezaF: -14, di: 26, fi: 18, mi: 0, pi: -10, pfi: 12, pmi: 16, dd: 44, fd: 30, md: 0, pd: -10, cadera: 34, rodilla: 46, pie: -10, abre: 10 } },
      { t: 0.82, pose: { pechoF: -6, cabezaGiro: -26, cabezaF: -8, hombros: 3, di: 20, fi: 14, mi: 0, pi: -8, dd: 24, fd: 18, md: 0, pd: -10, pfd: 8, pmd: 12 } },
      { t: 1, pose: {} },
    ],
  },
  'subir-coche': {
    id: 'subir-coche', nombre: 'Subirse al coche', dura: 2200, bucle: false,
    cuadros: [
      { t: 0, pose: {} },
      { t: 0.18, pose: { pechoF: 3, cabezaGiro: 22, cabezaF: 14, di: 18, fi: 12, mi: 0, pi: 2, pfi: 18, pmi: 22, dd: 44, fd: 30, md: 0, pd: 24, pfd: 50, pmd: 54 } },
      { t: 0.42, pose: { cintura: 7, cinturaF: 24, pechoF: 18, cabezaF: 6, di: 24, fi: 12, mi: 0, pi: 14, pfi: 30, pmi: 34, dd: 56, fd: 40, md: 0, pd: 10, pfd: 34, pmd: 38, cadera: 42, rodilla: 54, pie: -11, abre: 8 } },
      { t: 0.68, pose: { cintura: 4, cinturaF: 16, pechoF: 12, cabezaF: 4, di: 20, fi: 8, mi: 0, pi: 20, pfi: 50, pmi: 54, dd: 34, fd: 20, md: 0, pd: 20, pfd: 50, pmd: 54, cadera: 90, rodilla: 92, pie: -1, abre: 7 } },
      { t: 0.86, pose: { cinturaF: -4, pechoF: 4, di: 28, fi: 63, mi: 0, pi: 12, pfi: 144, pmi: 144, dd: 28, fd: 63, md: 0, pd: 12, pfd: 144, pmd: 144, cadera: 94, rodilla: 78, pie: 8, abre: 5 } },
      { t: 1, pose: { cinturaF: -4, pechoF: 4, cabezaGiro: 8, di: 29, fi: 65, mi: 0, pi: 13, pfi: 144, pmi: 144, dd: 29, fd: 65, md: 0, pd: 13, pfd: 144, pmd: 144, cadera: 94, rodilla: 78, pie: 8, abre: 5 } },
    ],
  },
  'cargar-bolsa': {
    id: 'cargar-bolsa', nombre: 'Cargar una bolsa', dura: 3800, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: -3, cintura: 4, pecho: 5, cab: 3, pechoF: 3, hombros: 1, mi: 0, pi: 0, pfi: 5, pmi: 5, dd: 34, fd: 26, md: 0, pd: -4, pfd: 16, pmd: 20, caderaDif: -6.4, rodillaDif: -8 } },
      { t: 0.3, pose: { pelvis: -3, cintura: 4, pecho: 7, cab: 3, pechoF: 3, cabezaGiro: 14, cabezaF: 4, hombros: 1, mi: 0, pi: 0, pfi: 5, pmi: 5, dd: 34, fd: 26, md: 0, pd: -4, pfd: 16, pmd: 20, caderaDif: -6.4, rodillaDif: -8 } },
      { t: 0.52, pose: { pelvis: -3, cintura: 4, pecho: 6, cab: 3, pechoF: 3, cabezaGiro: -18, cabezaF: 14, hombros: 1, mi: 0, pi: 0, pfi: 5, pmi: 5, dd: 34, fd: 26, md: 0, pd: -4, pfd: 16, pmd: 20, caderaDif: -6.4, rodillaDif: -8 } },
      { t: 0.64, pose: { pelvis: -3, cintura: 4, pecho: -1, cab: 3, cinturaF: -3, pechoF: 3, cabezaF: 4, hombros: 7, di: 14, fi: 5, mi: 0, pi: 8, pfi: 30, pmi: 30, dd: 34, fd: 26, md: 0, pd: -4, pfd: 16, pmd: 20, caderaDif: -6.4, rodillaDif: -8 } },
      { t: 0.76, pose: { pelvis: -3, cintura: 4, pecho: 6, cab: 3, pechoF: 3, hombros: 1, mi: 0, pi: 0, pfi: 5, pmi: 5, dd: 34, fd: 26, md: 0, pd: -4, pfd: 16, pmd: 20, caderaDif: -6.4, rodillaDif: -8 } },
    ],
  },
  barrer: {
    id: 'barrer', nombre: 'Barrer', dura: 1700, bucle: true,
    cuadros: [
      { t: 0, pose: { pelvis: 3, cintura: -6, pecho: -5, cinturaF: 12, pechoF: 9, cabezaGiro: -14, cabezaF: 16, di: 33, fi: -78, mi: 0, pi: -7, pfi: 53, pmi: 53, dd: 30, fd: -113, md: 0, pd: 10, pfd: 15, pmd: 15, cadera: 7, rodilla: 13, pie: -6, caderaDif: 5 } },
      { t: 0.32, pose: { pelvis: -1, cintura: 1, pecho: 1, cinturaF: 12, pechoF: 9, cabezaGiro: 3, cabezaF: 16, di: 23, fi: -86, mi: 0, pi: 10, pfi: 39, pmi: 39, dd: 34, fd: -111, md: 0, pd: 8, pfd: 17, pmd: 17, cadera: 7, rodilla: 13, pie: -6, caderaDif: -1 } },
      { t: 0.5, pose: { pelvis: -3, cintura: 6, pecho: 5, cinturaF: 12, pechoF: 9, cabezaGiro: 14, cabezaF: 16, di: 15, fi: -88, mi: 0, pi: 14, pfi: 31, pmi: 31, dd: 36, fd: -110, md: 0, pd: 6, pfd: 19, pmd: 19, cadera: 7, rodilla: 13, pie: -6, caderaDif: -5 } },
      { t: 0.72, pose: { pelvis: -1, cintura: 2, pecho: 2, cinturaF: 9, pechoF: 9, cabezaGiro: 6, cabezaF: 16, di: 28, fi: -84, mi: 0, pi: 9, pfi: 30, pmi: 30, dd: 35, fd: -111, md: 0, pd: 8, pfd: 18, pmd: 18, cadera: 7, rodilla: 13, pie: -6, caderaDif: -2 } },
      { t: 0.88, pose: { pelvis: 2, cintura: -4, pecho: -4, cinturaF: 9, pechoF: 9, cabezaGiro: -10, cabezaF: 16, di: 40, fi: -76, mi: 0, pi: 0, pfi: 37, pmi: 37, dd: 32, fd: -112, md: 0, pd: 9, pfd: 16, pmd: 16, cadera: 7, rodilla: 13, pie: -6, caderaDif: 3.5 } },
    ],
  },
  regar: {
    id: 'regar', nombre: 'Regar', dura: 4400, bucle: true,
    cuadros: [
      { t: 0, pose: { cintura: -3, pechoF: 3, cabezaGiro: -26, cabezaF: 13, di: 24, fi: -113, mi: 127, pi: -17, pfi: 64, pmi: 62, dd: 44, fd: -42, md: 0, pd: -13, pfd: 18, pmd: 18, caderaDif: 5.6, rodillaDif: 7 } },
      { t: 0.5, pose: { pelvis: 2, cintura: 3, pechoF: 3, cabezaGiro: 28, cabezaF: 13, di: 18, fi: -109, mi: 95, pi: -3, pfi: 40, pmi: 62, dd: 46, fd: -43, md: 0, pd: -15, pfd: 19, pmd: 19, caderaDif: 5.6, rodillaDif: 7 } },
    ],
  },
  recargarse: {
    id: 'recargarse', nombre: 'Recargarse', dura: 5600, bucle: true,
    cuadros: [
      { t: 0, pose: { inclinar: -11, pechoF: 7, cabezaF: 6, di: 9, fi: -104, mi: 0, pi: 24, pfi: 4, pmi: 4, dd: 6, fd: -112, md: 0, pd: 21, pfd: 9, pmd: 9, cadera: 14, rodilla: 2, pie: -3, caderaDif: 14, rodillaDif: 66 } },
      { t: 0.3, pose: { inclinar: -11, pechoF: 7, cabezaGiro: 44, cabezaF: 3, di: 9, fi: -104, mi: 0, pi: 24, pfi: 4, pmi: 4, dd: 6, fd: -112, md: 0, pd: 21, pfd: 9, pmd: 9, cadera: 14, rodilla: 2, pie: -3, caderaDif: 14, rodillaDif: 66 } },
      { t: 0.5, pose: { inclinar: -11, pechoF: 5, cabezaGiro: 38, cabezaF: 4, di: 9, fi: -104, mi: 0, pi: 24, pfi: 4, pmi: 4, dd: 6, fd: -112, md: 0, pd: 21, pfd: 9, pmd: 9, cadera: 14, rodilla: 2, pie: -3, caderaDif: 14, rodillaDif: 66 } },
      { t: 0.72, pose: { inclinar: -11, pechoF: 7, cabezaGiro: -30, cabezaF: 12, di: 9, fi: -104, mi: 0, pi: 24, pfi: 4, pmi: 4, dd: 6, fd: -112, md: 0, pd: 21, pfd: 9, pmd: 9, cadera: 14, rodilla: 2, pie: -3, caderaDif: 14, rodillaDif: 66 } },
      { t: 0.86, pose: { inclinar: -11, pechoF: 9, cabezaGiro: -10, cabezaF: 20, di: 9, fi: -104, mi: 0, pi: 24, pfi: 4, pmi: 4, dd: 6, fd: -112, md: 0, pd: 21, pfd: 9, pmd: 9, cadera: 14, rodilla: 2, pie: -3, caderaDif: 14, rodillaDif: 66 } },
    ],
  },
};
