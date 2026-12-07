import type { Ritmo } from '../reacciones/reacciones-llamada';

/**
 * Lo que se ve y se dice en la intimidad. Sube con la excitación del teléfono (tramo 0 a 3) y
 * cambia con el ritmo que eliges. Frases cortas, en segunda persona, desde ella: con gemidos
 * escritos, con «qué rico», con lo que se dice cuando ya no se piensa.
 */

export type Rng = () => number;
export type Tramo = 0 | 1 | 2 | 3;

const LINEAS: Record<Tramo, Record<Ritmo, readonly string[]>> = {
  0: {
    lento: [
      'Le pegas la boca al cuello y respiras ahí, caliente. «Qué rico hueles.»',
      'Le bajas la camisa a besos y él suelta el aire de golpe. «Uf… qué rico.»',
      'Le metes la lengua en la boca y él te aprieta el culo con las dos manos. «Ah…»',
      'Le desabrochas el pantalón y se te escapa un gemido cuando lo notas duro.',
      'Él te desata el top y se queda mirándote las tetas, con la boca abierta. «Qué rico, por Dios.»',
    ],
    firme: [
      'Cierras la puerta y ya estás encima de él, comiéndole la boca.',
      'Le arrancas la camisa y se la tiras a la cara. «Tranquila, que hay tiempo.» «No hay.»',
      'Te empuja contra la pared, te levanta una pierna y se aprieta contra ti. «Ah… así, qué rico.»',
      'Le muerdes el cuello y él suelta un gemido bajo que te deja mojada.',
      'Te quita el top de un tirón y te chupa un pezón. «Ay… ¡ay!»',
    ],
    rapido: [
      'Cierras la puerta y ya se están comiendo la boca, sin aire.',
      'Se arrancan la ropa a tirones. Se oye la tela romperse y a los dos jadeando.',
      'Te sienta en el borde de la cama y te besa el vientre, bajando. «Qué rico, mierda.»',
      'Te desnuda sin cuidado, con las manos en todas partes, respirando fuerte.',
      'Le bajas el pantalón de un tirón y él gime. «Uy… despacio, que me muero.»',
    ],
  },
  1: {
    lento: [
      'Ya sin ropa, se recorren despacio. Piel contra piel, sin dejar un hueco.',
      'Él te besa el pecho y te sostiene la espalda. «No te vayas, qué rica estás.»',
      'Le pasas la mano por la verga y él se estremece entero. «Ay… así.»',
      'Se acuesta y te sube encima. «Ven… siéntate, así, qué rico.»',
      'Entra despacio y los dos se quedan quietos, temblando. «Ay… ay, Dios, qué rico.»',
    ],
    firme: [
      'Le quitas el pantalón y él te arranca lo último que te queda.',
      'Te pasa los dedos por delante y se los lame. «Estás empapada, ¿eh?»',
      'Te abre las piernas con la rodilla y se acomoda. «¿Sí?» «Sí, ya, métemela.»',
      'Entra de una vez y tú arqueas la espalda con un grito. «¡Ah… así!»',
      'Cada embestida te saca un suspiro. Ya no los tapas, qué rico.',
    ],
    rapido: [
      'Ya no queda ropa en el suelo y no se dan tiempo de nada.',
      'Te voltea y te la mete de golpe. «¡Ah! Así, así, no pares.»',
      'Entra hondo desde el primer empujón y se te corta la voz.',
      'La cama golpea la pared y a los dos les da igual.',
      'Se oyen los dos, sin cuidarse: gemidos, «qué rico», «más».',
    ],
  },
  2: {
    lento: [
      'Se mueven despacio pero hondo, sin dejar de mirarse.',
      'Él te la mete hasta el fondo y se queda ahí. «Qué rica estás, mi amor.»',
      'Te dice guarradas al oído y tú cierras los ojos con un gemido largo.',
      'Le clavas las uñas en la espalda y él no se queja: empuja más. «Ah… ¡más!»',
      'Se detiene dentro, respirando en tu cuello. «No pares… por favor, no pares.»',
    ],
    firme: [
      'El ritmo ya no es amable: la cama se queja y tú también. «Ah… ah…»',
      'Le pides más y él te agarra de la cadera con las dos manos. «¿Así? ¿Así, qué rico?»',
      'Te da fuerte, con la frente pegada a la tuya. «Sí… sí, así, no pares.»',
      'Ya no besas, solo respiras en su boca, gimiendo. «Qué rico, joder.»',
      'Se turnan: él arriba dándote, tú buscando su boca y su ritmo.',
    ],
    rapido: [
      'Ya solo se oye piel, respiración cortada y «joder, qué rico».',
      'Le empujas tú también, buscando el ritmo, sin vergüenza. «Dame… dame.»',
      'Él te levanta de la cintura y no afloja. «No aflojes, no aflojes.»',
      'Se te escapa un gemido largo y no lo tapas. «¡Ay… qué rico…!»',
      'Los dos están sudados, pegajosos, y no quieren parar.',
    ],
  },
  3: {
    lento: [
      'Nadie afloja. Los dos saben cómo va a terminar y se miran.',
      'Le tiemblan las piernas; no se detiene. «No pares, no pares, qué rico.»',
      'Te quedas sin aire y él lo nota: te besa para darte el suyo.',
      'Se miran como si se debieran algo. Y se lo deben.',
      'Un último empujón lento, hasta el fondo, y todo se aprieta. «Ay… ya…»',
    ],
    firme: [
      'Estás a punto y él lo siente en tu cuerpo. «Ya, mi amor, ya, dámelo.»',
      'Te aferras a sus hombros, ya sin uñas, con la voz rota. «¡Ah… ah…!»',
      'Te lo pide al oído, temblando: «ya, ya, ya, qué rico».',
      'Se le rompe el ritmo y los dos se apuran. «No pares, no pares, no pares.»',
      'Empuja más hondo, dos, tres veces, y se le escapa un gemido largo.',
    ],
    rapido: [
      'Ya casi, y los dos lo saben. «Dame, dame, dame, no pares.»',
      'El ritmo se vuelve irregular, desesperado, casi suplicando. «¡Ah! ¡Ah!»',
      'Se te corta la voz en mitad de un gemido. «Ay… ¡ay…!»',
      'Él aguanta la respiración, apretado contra ti, temblando.',
      'Un último empujón y los dos se quiebran con un grito. «¡Qué rico…!»',
    ],
  },
};

/** Cuando él anda cerca (la misma casa, el mismo hotel) y no se entera. */
const CERCA: readonly string[] = [
  'Él está cerca. Te tapas la boca para no oírte… y aun así se te escapa un gemido.',
  'Se oye su voz del otro lado de la puerta. Te pones más mojada, qué rico.',
  'Si abriera esa puerta ahora mismo, te vería la cara de qué rico y no te importaría.',
  'Un paso suyo en el pasillo y a ti se te acelera todo. «Ay, Dios…»',
  'Se oye correr el agua ahí al lado. Tú, con la boca abierta y la mano tapándotela.',
];

/** El final: llega solo cuando el termómetro se llena. */
export const CLIMAX: readonly string[] = [
  'Se quedan abrazados, sin aire, temblando. «Qué rico… qué rico…»',
  'Nadie dice nada. Solo las respiraciones, cada vez más lentas.',
  'Se quedan así, pegados, sin soltarse, con las piernas temblando.',
  'Los dos tiemblan y se ríen bajito, sin poder parar. «Ha sido… uf.»',
  'Un último espasmo y se dejan caer, uno sobre el otro, sin fuerzas.',
];

const pick = <T,>(l: readonly T[], rng: Rng): T => l[Math.floor(rng() * l.length) % l.length];

/** Una línea del tramo y el ritmo actuales. `evitar` es la que ya está en pantalla. */
// `_escena` queda para variar las líneas según el lugar.
export function lineaDe(tramo: Tramo, ritmo: Ritmo, rng: Rng = Math.random, evitar = '', _escena?: unknown): string {
  if (rng() < 0.22) {
    const cerca = pick(CERCA, rng);
    if (cerca !== evitar) return cerca;
  }
  const lista = LINEAS[tramo][ritmo];
  let t = pick(lista, rng);
  if (t === evitar) t = pick(lista, rng);
  return t;
}

export const climaxDe = (rng: Rng = Math.random): string => pick(CLIMAX, rng);

/** Cuánta ropa queda: se va sola con la excitación. */
export type RopaEscena = 'bikini' | 'topFuera' | 'desnuda';
export const ropaDe = (tramo: Tramo): RopaEscena => (tramo === 0 ? 'bikini' : tramo === 1 ? 'topFuera' : 'desnuda');