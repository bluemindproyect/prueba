import type { Rng } from './frases-del-momento';

/**
 * Lo que se lee al cambiar de postura y lo que pasa cuando él se viene adentro o en tu boca.
 * Segunda persona, presente, desde ella. Una imagen física por línea.
 */

export type PosturaTexto = 'perrito' | 'misionero' | 'piernas' | 'encima' | 'reves' | 'agachada' | 'sentada' | 'cargada';

const ENTRA: Record<PosturaTexto, readonly string[]> = {
  perrito: [
    'Te pones en cuatro y él te abre las nalgas con las dos manos. «Qué culo, no mames.»',
    'Te la mete desde atrás de un solo empujón y se te doblan los codos. «¡Ay!»',
    'Te agarra de la cadera y te jala contra él, hasta el fondo. «Así, quietecita.»',
    'Se oye la piel chocar contra tus nalgas, una y otra vez. «Ah… ah…»',
    'Te jala del pelo para levantarte la cara mientras te embiste. «Mírate, bien abierta.»',
  ],
  misionero: [
    'Te acuestas en el piso y él se arrodilla entre tus piernas, con la verga dura en la mano.',
    'Te la pasa por los labios, mojada, antes de empujar. «¿La quieres?» «Métemela ya.»',
    'Entra despacio y te abres para él, con los talones en su espalda. «Uf… qué apretada.»',
    'Se inclina sobre ti y te come las tetas sin dejar de moverse. «Ay, sí…»',
    'Le clavas las uñas en los brazos cada vez que llega al fondo.',
  ],
  piernas: [
    'Te sube las piernas a su pecho y te agarra de los tobillos. «Así te la siento toda.»',
    'Con las piernas juntas y arriba, cada empujón te pega más hondo. «¡Ay, cabrón!»',
    'Te besa un tobillo y te la mete hasta que le tocas los huevos con las nalgas.',
    'Te tiemblan las piernas en sus hombros y él no afloja. «Aguanta, que ya casi.»',
    'Lo ves arrodillado, sudando, mirando cómo te entra. «Qué rico se ve.»',
  ],
  encima: [
    'Lo acuestas en el piso, te le subes encima y te sientas en su verga despacio.',
    'Le pones las manos en el pecho y subes y bajas a tu ritmo. «Ah… así me gusta.»',
    'Te ve rebotar con la boca abierta y te agarra las tetas. «No pares, no pares.»',
    'Te dejas caer hasta el fondo y te quedas ahí, moviendo la cadera en círculos.',
    'Él empuja desde abajo, sin aire. «Me vas a matar, güey.»',
  ],
  reves: [
    'Te le subes de espaldas y te la acomodas, mirando hacia sus pies.',
    'Te agarra las nalgas y las abre para ver cómo entra. «Qué vista, Dios.»',
    'Bajas despacio, arqueada, hasta sentirlo todo. «Uf… qué dura está.»',
    'Rebotas sobre él y te da una nalgada que suena en todo el cuarto. «¡Ay!»',
    'Te echas hacia atrás, con las manos en sus rodillas, y te mueves sin pena.',
  ],
  agachada: [
    'Te agachas con las manos en las rodillas y él se te pega por detrás.',
    'Te la mete de pie, agarrándote de la cadera, y te jala hacia él. «Aguanta.»',
    'Se te cuelga el pelo hasta el piso y te tiemblan las piernas con cada empujón.',
    'Te da una nalgada y te agarra más fuerte. «Así, bien abierta.»',
    'Tus nalgas rebotan contra él y se oye cada golpe. «Ah… ah… ¡ah!»',
  ],
  sentada: [
    'Él se sienta en el piso y tú te le montas encima, de frente, con las piernas a los lados.',
    'Te abrazas a su cuello y bajas hasta que te llena. «Así… pegadita.»',
    'Te mueves despacio sobre su regazo, frente con frente, respirándole en la boca.',
    'Te agarra las nalgas y te sube y te baja a su ritmo. «Qué rica estás.»',
    'Le muerdes el hombro para no gritar. «Mmm… ¡mmm!»',
  ],
  cargada: [
    'Te levanta del culo y le enredas las piernas en la cintura.',
    'Te carga en el aire y te deja caer sobre la verga. «¡Ay, Dios!»',
    'Te sostiene con los brazos temblando y te embiste parado. «No te sueltes.»',
    'Rebotas colgada de su cuello y te entra hasta el fondo en cada bajada.',
    'Te aprieta contra él, sudados los dos. «Pesas nada, chiquita.»',
  ],
};

/** Él se viene adentro: se ve por rayos X. */
const ADENTRO: readonly string[] = [
  'Se queda hasta el fondo y lo sientes pulsar. Te llena caliente. «Ah… ah… toma.»',
  'Te agarra fuerte y se viene adentro, temblando. «Perdón… no aguanté.»',
  'Lo sientes chorrear dentro de ti, una y otra vez. «Ay… cuánta.»',
  'Se te vacía adentro con un gemido ronco. Te escurre por los muslos.',
  'Empuja una última vez y se queda quieto, llenándote. «No te muevas.»',
];

/** Se viene en tu boca: te escurre blanco por la barbilla. */
const EN_LA_BOCA: readonly string[] = [
  'Te agarra de la cabeza y se viene en tu boca. Te escurre blanco por la barbilla.',
  'Sientes el chorro caliente en la lengua y no alcanzas a tragar todo. «Ah… ¡ah!»',
  'Se te desborda por la comisura y te gotea al pecho. «Trágatela, así.»',
  'Te la saca a medias y te llena la boca. Te escurre espeso por los labios.',
];

const pick = <T,>(xs: readonly T[], rng: Rng): T => xs[Math.floor(rng() * xs.length) % xs.length];

export const lineaDePostura = (p: PosturaTexto, rng: Rng = Math.random, evitar = ''): string => {
  const t = pick(ENTRA[p], rng);
  return t === evitar ? pick(ENTRA[p], rng) : t;
};
export const lineaAdentro = (rng: Rng = Math.random): string => pick(ADENTRO, rng);
export const lineaEnLaBoca = (rng: Rng = Math.random): string => pick(EN_LA_BOCA, rng);

/** Cuando te vienes tú: lo aprietas, tiemblas y lo empapas. */
const CLIMAX_ELLA: readonly string[] = [
  'Te vienes apretándolo adentro, con las piernas temblando. Le empapas los muslos y las sábanas.',
  'Se te escapa un chorro caliente alrededor de su verga. «¡Ay, no pares… no pares!»',
  'Te corres con la boca abierta y sin aire. Lo mojas hasta los huevos.',
  'Lo aprietas tan fuerte que él se queja. «Uf… me estás exprimiendo.» Escurres por sus muslos.',
  'Gimes contra su hombro mientras te vienes. Él siente cómo lo empapas y se ríe bajito.',
];

export function climaxElla(rng: Rng = Math.random, evitar = ''): string {
  const l = CLIMAX_ELLA.filter((x) => x !== evitar);
  return l[Math.floor(rng() * l.length) % l.length];
}
