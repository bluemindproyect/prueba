/**
 * TEXTOS DE LA GUÍA DEL PASEO
 * Lo que dice el tutorial de la pantalla principal: la primera vez que juegas, la primera vez que
 * alguien te sigue, la primera vez que puedes cerrar la puerta y la primera bolita de acciones.
 * Solo textos: cuándo salen lo decide `pantalla-principal/usar-guias-del-paseo.ts`.
 */
import type { PasoGuia } from '../ui/guia-tutorial';

export const GUIA_INICIO: readonly PasoGuia[] = [
  {
    el: '[data-tour="escena"]',
    titulo: 'Camina con el dedo',
    texto: 'Toca la pantalla o deja el dedo donde quieras ir, y ella camina hacia allá. En las orillas están las puertas.',
  },
  {
    el: '[data-tour="quien"]',
    titulo: 'Quién está cerca',
    texto: 'Cuando llegas junto a alguien, aquí sale su nombre. Los corazones sobre su cabeza dicen qué tan fácil te diría que sí.',
  },
  {
    el: '[data-tour="acciones"]',
    titulo: 'Qué puedes hacer',
    texto: 'Aquí están las cosas sueltas: ir a otro lugar, esperar o limpiar rastros. Cuando llegues junto a alguien sale una bolita sobre su cabeza con lo que puedes hacerle.',
  },
  {
    el: '[data-tour="reloj"]',
    titulo: 'El reloj',
    texto: 'El tiempo corre despacio: cuatro segundos son un minuto del juego. Él sigue su rutina: a ciertas horas está en casa, en el trabajo o en el gym.',
  },
  {
    el: '[data-tour="menu"]',
    titulo: 'Menú',
    texto: 'Aquí ves dónde está él, el mapa, cómo guardar tu partida y esta guía otra vez.',
  },
];

/** La primera vez que alguien te sigue. `{nombre}` es quien te sigue. */
export const GUIA_SIGUE = {
  el: '[data-tour="quien"]',
  titulo: 'Te sigue',
  texto: '{nombre} va contigo a donde camines. Llévalo a un lugar con 🔒 donde él no esté y ahí cierras la puerta.',
} as const;

/** La primera vez que puedes quedarte a solas. */
export const GUIA_CERRAR: PasoGuia = {
  el: '[data-tour="cerrar"]',
  titulo: 'Cierra la puerta',
  texto: 'Aquí nadie los ve y él no está. Tócalo para quedarte a solas. Si él llega, tú decides qué pasa.',
};

/** La primera vez que sale una bolita de acciones. */
export const GUIA_BOLITA: PasoGuia = {
  el: '[data-tour="bolita"]',
  titulo: 'La bolita de acciones',
  texto: 'Mantén apretada la bolita y se abren más. Sin soltar, arrastra hasta la que quieras y suéltala ahí para hacerla. También puedes tocarla una vez y luego tocar la opción.',
  lado: 'bottom',
};
