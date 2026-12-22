/**
 * Las escenas propias de la acción 1 (coger con otro, en cualquier situación).
 * Una por situación: su lugar en el cuarto, sus posturas y lo que se lee. `{n}` es él, `{p}` el otro.
 */
import { ACTOS } from '../../ajustes/ajustes';
import type { GuionEscena, PosturaPropia } from './escenas-tipos';

const P = ACTOS.momento.posturas;

/* ---------- 1.06 · En su oficina, encima de su escritorio ---------- */

const SENTADA_EN_EL_ESCRITORIO: PosturaPropia = {
  id: 'x-escritorio-sentada',
  icono: '🗄️',
  nombre: 'Sentada en su escritorio',
  ella: { ...P.cargada.ella, id: 'x-escritorio-sentada', nombre: 'Sentada en la orilla, echada hacia atrás', cara: 'gemido', inclinar: -30, cadera: 104, rodilla: 84, pie: 10, sep: 52, cab: 6, cabF: 22, pi: -58, pfi: -18, pd: -58, pfd: -18, di: 12, fi: 6, dd: 12, fd: 6 },
  el: { ...P.cargada.el, nombre: 'De pie entre sus piernas', cab: -10, inc: 0, inclinar: 4, pi: 42, pfi: 58, pd: 42, pfd: 58, pene: 95 },
  deEspaldas: false,
  apoyo: 0,
  mueve: 'el',
  reparto: 0.12,
  hondo: [0.25, 0.95],
  xElla: -22,
  xEl: 22,
  brazosEncima: true,
  donde: 'pecho',
  vista: { giro: 6, inclinar: -14 },
  alto: 74,
  sube: 1.25,
  gusta: 1.05,
  lineas: [
    'Te abre las piernas en la orilla del escritorio y entra de pie, con el pantalón en los tobillos. «Aquí se sienta él todo el día.»',
    'Cada empujón recorre el escritorio un centímetro y el teclado de {n} se va al piso. Ninguno de los dos se agacha.',
    'Te echas hacia atrás sobre las manos y aplastas sus reportes con las nalgas. La hoja de arriba se te pega a la piel.',
    'Te jala de las rodillas hasta la orilla y te la mete entera. La madera fría se te clava en el culo.',
    'Le rodeas la cintura con las piernas y su gafete te pega en las tetas con cada embestida.',
  ],
};

const DOBLADA_SOBRE_EL_ESCRITORIO: PosturaPropia = {
  id: 'x-escritorio-doblada',
  icono: '📎',
  nombre: 'Doblada sobre su escritorio',
  ella: { ...P.agachada.ella, id: 'x-escritorio-doblada', nombre: 'De pie, el pecho contra el escritorio', cara: 'gemido', inclinar: 74, cadera: 74, rodilla: 4, sep: 16, cabF: -34, pi: 164, pfi: 150, pd: 164, pfd: 150 },
  el: { ...P.agachada.el, nombre: 'De pie detrás, agarrándola de la cadera' },
  deEspaldas: true,
  apoyo: 0,
  mueve: 'el',
  reparto: 0.2,
  hondo: [0.25, 0.95],
  xElla: 14,
  xEl: 44,
  brazosEncima: true,
  donde: 'espalda',
  vista: { giro: 172, inclinar: 40 },
  alto: 0,
  sube: 1.35,
  gusta: 1,
  lineas: [
    'Te voltea y te dobla sobre el escritorio, con la mejilla contra el calendario de {n}. Te la mete desde atrás sin avisar.',
    'Tienes la foto de ustedes dos a un palmo de la cara. Él te agarra de la cadera y el portarretratos brinca con cada golpe.',
    'Te aferras a la orilla de enfrente y el escritorio pega contra la pared. «Shh… que hay gente en el pasillo.»',
    'Tus tetas se aplastan contra la madera y la taza tiembla junto a tu codo. «No le tires el café, cabrona.»',
    'Te jala del pelo para levantarte la cara. Por la persiana ves pasar a alguien con una carpeta.',
  ],
};

export const ESCENA_1_06: GuionEscena = {
  id: '1.06',
  cuarto: 'oficina',
  x: 0.672,
  abre: 'Barre los papeles con el brazo y te sienta en el escritorio de {n}. La taza de tu novio se tambalea junto a tu muslo, todavía tibia.',
  posturas: [SENTADA_EN_EL_ESCRITORIO, DOBLADA_SOBRE_EL_ESCRITORIO],
  frases: {
    0: [
      'Entra despacio, sin quitarle los ojos a la puerta de vidrio. «Si alguien abre, me corren.»',
      'Su verga te abre poco a poco y la silla de {n} rueda sola hasta la pared.',
      'Te muerde el cuello para no hacer ruido. Afuera suena un teléfono que nadie contesta.',
    ],
    1: [
      'Agarra ritmo y los cajones del escritorio empiezan a sonar. «¿Así te coge él? ¿Aquí?»',
      'Le clavas los talones en las nalgas para que no se salga. El monitor de {n} se prende solo con el golpeteo.',
      'Pasos en el pasillo. Se queda quieto adentro de ti, tapándote la boca, hasta que se alejan.',
    ],
    2: [
      'Ya no cuida el ruido: la piel le truena contra tus muslos y una pluma rueda hasta el piso.',
      'Le escurres por la orilla del escritorio y le mojas los reportes. «Mañana él va a firmar esto.»',
      '«Dilo. Di que conmigo te gusta más.» Te la deja hasta el fondo hasta que lo dices.',
    ],
    3: [
      'Pierde el ritmo y se agarra del monitor para no caerse. «Ya… ya casi… ¿dónde?»',
      'Le tiemblan las piernas contra el escritorio. «No aguanto, güey, no aguanto.»',
      'Te aprieta la cadera con las dos manos, con la frente sudada en tu hombro. «Me vengo… me vengo.»',
    ],
  },
  climax: [
    'Se viene mordiéndose el gemido, con la cara en tu cuello. Su gafete se te queda pegado entre las tetas, mojado de sudor.',
    'Se queda adentro, sin aire, viendo la puerta. Levanta la taza de {n}, le da un trago y te la pasa.',
  ],
};

export const ESCENAS_1: readonly GuionEscena[] = [ESCENA_1_06];
