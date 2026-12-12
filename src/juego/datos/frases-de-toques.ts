import type { Rng } from './frases-del-momento';

/**
 * Lo que se lee cuando tocas un punto del cuerpo en plena postura.
 *   - Tocas TU cuerpo: le llevas la mano a él hasta ahí (pelo, cuello, teta, cintura, cadera, nalga, muslo).
 *   - Tocas el cuerpo de ÉL: tu mano va ahí (cara, nuca, hombro, pecho, cadera, nalga, muslo).
 * Segunda persona, presente, desde ella. Una imagen física por línea.
 */

export type IdToque =
  | 'pelo' | 'cuello' | 'teta' | 'cintura' | 'cadera' | 'nalga' | 'muslo'
  | 'caraEl' | 'nucaEl' | 'hombroEl' | 'pechoEl' | 'caderaEl' | 'nalgaEl' | 'musloEl';

export const FRASES_DE_TOQUE: Record<IdToque, readonly string[]> = {
  pelo: [
    'Le pones la mano en tu pelo y él cierra el puño. Te jala la cabeza hacia atrás. «Así te quería ver.»',
    'Te enreda el pelo en los dedos y tira. Se te arquea la espalda y te entra más hondo. «¡Ay!»',
    'Te jala del pelo con cada empujón, como rienda. «No agaches la cara.»',
    'Te suelta el pelo un segundo y lo vuelve a agarrar más cerca de la nuca. «Quieta.»',
  ],
  cuello: [
    'Le llevas la mano a tu cuello y aprieta apenas, con el pulgar bajo tu quijada. «¿Así?» «Más.»',
    'Te rodea la garganta con la mano caliente y sientes tu pulso contra su palma.',
    'Te sostiene del cuello mientras te la mete. Te sale el gemido ronco. «Ah…»',
    'Afloja los dedos y te acaricia la garganta con el pulgar. «Respira, chula.»',
  ],
  teta: [
    'Le pones la mano en tu teta y te la aprieta entera. Te pellizca el pezón. «¡Ay… sí!»',
    'Te amasa la teta sin dejar de moverse y el pezón se te pone duro entre sus dedos.',
    'Te jala el pezón hasta que arde y lo suelta. «Qué ricas las tienes, cabrona.»',
    'Te pesa la teta en la palma y te pasa el pulgar por el pezón, despacio. «Uf…»',
  ],
  cintura: [
    'Le acomodas la mano en tu cintura y te aprieta con los dedos abiertos. «Aquí te tengo.»',
    'Te agarra de la cintura y te jala contra su verga. Se oye el golpe de piel.',
    'Su mano te resbala por el sudor de la cintura y vuelve a apretarte. «No te me vayas.»',
    'Te clava los dedos arriba de la cadera y te mueve a su ritmo. «Así, así.»',
  ],
  cadera: [
    'Le pones la mano en tu cadera y te la encaja hasta el fondo de un jalón. «¡Ah!»',
    'Te agarra de la cadera y ya no te deja escapar ni un centímetro. «Toda, tómala toda.»',
    'Te hunde el pulgar en el hueso de la cadera y empuja más fuerte. Te tiemblan los muslos.',
    'Te jala de la cadera contra él y se queda adentro un segundo, pulsando. «Uf… qué rico.»',
  ],
  nalga: [
    'Le llevas la mano a tu nalga y te suelta una nalgada que te arde. «¡Ay, cabrón!»',
    'La palma te truena en el culo y te deja la piel caliente. «Otra.» Te da otra.',
    'Te aprieta la nalga con toda la mano y te la abre para ver cómo entra. «Mira nomás.»',
    'Te soba donde te pegó y luego te vuelve a dar, más fuerte. Se te escapa el gemido.',
  ],
  muslo: [
    'Le pones la mano en tu muslo y te abre más la pierna. Te entra distinto. «Uy…»',
    'Te aprieta el muslo por dentro, donde ya estás mojada, y sube los dedos despacio.',
    'Te agarra del muslo y te lo levanta. Cada empujón te pega más adentro. «¡Ahí!»',
    'Te clava los dedos en el muslo y sientes cómo te tiembla la pierna en su mano.',
  ],
  caraEl: [
    'Le agarras la cara y lo obligas a mirarte mientras te la mete. «Mírame, güey.»',
    'Le metes el pulgar en la boca y te lo chupa sin dejar de empujar. «Mmm…»',
    'Le tapas la boca con la mano y sientes su jadeo caliente contra la palma.',
    'Le aprietas la quijada y le das un beso mojado. Gime dentro de tu boca.',
  ],
  nucaEl: [
    'Lo agarras de la nuca y te lo jalas encima. Su sudor te cae en las tetas.',
    'Le clavas las uñas en la nuca y él gruñe. «Ay… cabrona.» Empuja más fuerte.',
    'Le enredas los dedos en el pelo de la nuca y lo pegas a tu cuello. «Muérdeme.»',
    'Lo sostienes de la nuca, frente con frente, respirándole en la boca. «No pares.»',
  ],
  hombroEl: [
    'Te cuelgas de su hombro y sientes el músculo duro, mojado de sudor.',
    'Le clavas las uñas en el hombro cada vez que llega al fondo. «¡Ay!» «Aguántate.»',
    'Te agarras de su hombro para empujarte contra él. «Más… más adentro.»',
    'Le muerdes el hombro y le dejas los dientes marcados. Él se ríe sin aire.',
  ],
  pechoEl: [
    'Le pones la mano en el pecho y sientes cómo le golpea el corazón. «Me traes loco.»',
    'Le pellizcas un pezón y brinca adentro de ti. «¡Uy! No hagas eso.» Lo haces otra vez.',
    'Le arañas el pecho de arriba abajo y le dejas cuatro rayas rojas. «Ah… cabrona.»',
    'Lo empujas del pecho para marcarle el ritmo. «Despacio. Yo te digo cuándo.»',
  ],
  caderaEl: [
    'Lo agarras de la cadera y te lo jalas adentro, hasta el fondo. «¡Así!»',
    'Le marcas el ritmo con la mano en su cadera. Él obedece un rato y luego se acelera.',
    'Le clavas los dedos en la cadera y no lo dejas salir. «Quédate ahí.» «Me vengo, güey.»',
    'Lo jalas de la cadera contra ti y se oye el golpe mojado. «Uf… otra vez.»',
  ],
  nalgaEl: [
    'Le agarras la nalga y lo empujas más adentro. Se le aprieta el culo en tu mano.',
    'Le sueltas una nalgada y se ríe. «¿Ah, sí?» Te la devuelve con un empujón seco.',
    'Le clavas las uñas en la nalga y él pierde el ritmo. «Ay… me vas a hacer acabar.»',
    'Le aprietas la nalga con cada embestida, marcándole qué tan hondo lo quieres.',
  ],
  musloEl: [
    'Le pasas la mano por el muslo y lo sientes duro, temblando del esfuerzo.',
    'Le arañas el muslo por dentro, cerca de los huevos, y se le corta la respiración. «Uy…»',
    'Te apoyas en su muslo para moverte más fuerte. «Así… no te muevas tú.»',
    'Le aprietas el muslo y sientes el sudor resbalar bajo tus dedos. «Qué rico estás.»',
  ],
};

export function fraseDeToque(id: IdToque, rng: Rng = Math.random, evitar = ''): string {
  const l = FRASES_DE_TOQUE[id].filter((x) => x !== evitar);
  return l[Math.floor(rng() * l.length) % l.length];
}

/** El letrero del botón que prende y apaga los puntos para tocar. */
export const TOCAR = {
  boton: 'Tocar',
  detalle: 'Toca un punto de tu cuerpo o del suyo y la mano va ahí.',
} as const;
