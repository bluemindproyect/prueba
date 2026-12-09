/**
 * LO QUE PASA EN EL ENCUENTRO (y lo que deja)
 * ===========================================
 * - DONDE_VIENE: dónde se viene él cuando ya va a terminar (lo eliges tú o lo decide él).
 * - VECES_EL / VECES_ELLA: lo que cambia de la segunda vez en adelante.
 * - PAUSA_EL: cuando ya se vino varias veces y le cuesta volver.
 * - LLAMADA_ACTO: {n} te llama a la mitad.
 * - PIERNAS: te tiemblan después.
 * `{n}` es él (Daniel) y `{p}` el otro.
 */

export type DondeViene = 'adentro' | 'boca' | 'cara' | 'tetas' | 'espalda';

export const DONDE_VIENE: Record<DondeViene, { ico: string; texto: string; lineas: readonly string[] }> = {
  adentro: {
    ico: '💦',
    texto: 'Adentro',
    lineas: [
      'Te agarra de las caderas y se te vacía hasta el fondo. Lo sientes latir adentro.',
      '«Adentro… adentro, ¿sí?» Empuja una vez más y te llena caliente.',
      'Se queda pegado a tus nalgas mientras se viene. Te escurre en cuanto se mueve.',
      'Gruñe contra tu cuello y te la deja toda adentro. «Uf… no te salgas.»',
      'Te aprieta los muslos y se viene sin sacarla. Sientes el calor regarse.',
    ],
  },
  boca: {
    ico: '👅',
    texto: 'En la boca',
    lineas: [
      'La saca y te jala del pelo hacia abajo. Se te viene en la boca abierta, espeso.',
      '«Abre… abre.» Te llena la lengua y te escurre por la barbilla.',
      'Te arrodillas justo a tiempo. El primer chorro te pega en el paladar.',
      'Se la jala frente a tu boca hasta que se vacía. Tragas y todavía gotea.',
      'Te la mete hasta la garganta para venirse. Toses y te sale por la comisura.',
    ],
  },
  cara: {
    ico: '😳',
    texto: 'En la cara',
    lineas: [
      'La saca y se viene en tu cara. Te cae en la mejilla y en el párpado.',
      '«Cierra los ojos.» Te salpica la frente y te escurre por la nariz.',
      'Te agarra de la quijada y te la deja en la cara. Te gotea de la barbilla al cuello.',
      'El chorro te pega en el labio y en el pelo. Él se ríe sin aire. «Perdón… no, no perdón.»',
      'Te embarra la boca y la mejilla. Sientes cómo se enfría y se pone pegajoso.',
    ],
  },
  tetas: {
    ico: '🍒',
    texto: 'En las tetas',
    lineas: [
      'La saca y se viene en tus tetas. Te escurre entre ellas hasta la panza.',
      'Te aprieta una teta con la mano y se vacía encima. Te deja el pezón blanco.',
      '«Júntalas.» Se viene en medio y te salpica hasta la clavícula.',
      'Te cae caliente entre las tetas y gotea por el costado. Él lo mira con la boca abierta.',
      'Se te viene encima de las tetas, a chorros. Te las embarra con la punta.',
    ],
  },
  espalda: {
    ico: '🍑',
    texto: 'En la espalda',
    lineas: [
      'La saca y se viene en tu espalda. Lo sientes caer caliente sobre la columna.',
      'Te sostiene de la cintura y te la deja en las nalgas. Te escurre a los muslos.',
      '«Quieta.» Se vacía en tu espalda baja y te embarra con la punta.',
      'Los chorros te llegan a los omóplatos. Te gotea por el costado.',
      'Se viene en tus nalgas con un gemido ronco. Te las abre para ver cómo escurre.',
    ],
  },
};

/** Cuando ya va a terminar: él pregunta dónde, y salen los botones. */
export const PREGUNTA_DONDE = {
  titulo: '¿Dónde se viene?',
  elDecide: 'Que él decida',
  pide: [
    '«Ya casi… ¿dónde la quieres?»',
    '«No aguanto… dime dónde.»',
    '«¿Adentro? Dime, rápido.»',
    '«Me vengo… ¿dónde?»',
    '«Ya, ya… ¿la saco?»',
  ],
} as const;

/** Él, de la segunda vez en adelante: [segunda, tercera, cuarta y más]. */
export const VECES_EL: readonly (readonly string[])[] = [
  [
    'Se viene otra vez y es más que la primera. No para de salir.',
    '«¿Otra vez?… no mames.» Le sale más espeso que antes.',
    'La segunda le dura más: chorro tras chorro, temblando.',
    'Se le doblan las piernas mientras se viene. Te deja el doble.',
    '«No sé de dónde salió eso.» Jadea con la frente en tu hombro.',
  ],
  [
    'Le cuesta. Cuando por fin se viene, es poquito y le duele. «Ay… ay, cabrón.»',
    'Se viene con los dientes apretados. Salen unas gotas nomás.',
    '«Ya casi no me queda nada.» Tiembla entero y se le escapa un hilo.',
    'Te aprieta la cadera hasta dejarte los dedos marcados. Sale poco y ralo.',
    'Gime como si le doliera. Se le va la fuerza de los brazos.',
  ],
  [
    'Se viene en seco. Le da el espasmo y no sale nada. «No mames… me vas a matar.»',
    'Tiembla, se le pone la cara roja y apenas gotea. Se deja caer sobre ti.',
    '«Ya… ya no puedo.» Le sale una gota y se le aflojan las rodillas.',
    'Le duele y aun así no te suelta. Se queda sin aire, con la verga latiendo vacía.',
    'Se viene con un quejido largo, sin nada. Se ríe de puro cansancio.',
  ],
];

/** Ya se vino y le cuesta volver: mientras, tú sigues. */
export const PAUSA_EL: readonly string[] = [
  '«Dame un minuto… nomás uno.» Respira con la boca abierta.',
  '«Espérate, está muy sensible.» Lo rozas y da un brinco.',
  'Se le baja tantito. Te frotas contra él hasta que se le vuelve a poner dura.',
  '«No te muevas así, que me duele… rico, pero me duele.»',
  'Se queda quieto adentro, recuperando el aire. Sientes cómo se le endurece otra vez.',
];

/** Tú, de la segunda vez en adelante: [segunda, tercera, cuarta y más]. */
export const VECES_ELLA: readonly (readonly string[])[] = [
  [
    'Te vienes otra vez, más rápido que la primera. Le mojas el abdomen a chorros.',
    '«¿Otra vez? Qué rico…» Te tiemblan los muslos contra sus caderas.',
    'La segunda te agarra sin aviso. Sueltas más que antes y te tapas la boca.',
    'Te vienes con la cara escondida en su cuello. Él siente el chorro y se para en seco. «Uf…»',
    'Lo aprietas y sueltas otra vez. Se oye cómo salpica.',
  ],
  [
    'Ya estás tan sensible que cualquier roce te hace venir. Tiemblas y no paras de escurrir.',
    'Con la voz rota le ruegas: «Ya no… ya no aguanto…» Y te vuelves a venir.',
    'Se te doblan las rodillas. Él te sostiene de la cintura mientras te empapas.',
    'Te vienes riéndote de puro gusto. Le dejas los muslos chorreando.',
    'Te sacude un temblor que no se te quita. Mojas todo lo que tienes debajo.',
  ],
  [
    'Te vienes casi sin aire, sin sonido. Nomás tiemblas y sueltas.',
    'Le jadeas: «Para… no, no pares…» Ya no sabes ni qué pides.',
    'Te da otro espasmo encima del anterior. Él se ríe bajito. «Estás empapadísima.»',
    'Las piernas ya no te responden. Te vienes colgada de su cuello.',
    'Lo aprietas tan fuerte que se le sale. Te corre un chorro que le llega a las rodillas.',
  ],
];

/**
 * {n} te llama a la mitad. Lo que dice él va en el teléfono (`dice*`); lo demás es lo que pasa
 * en el cuarto, y lo de entre «» sale en la burbuja de quien lo dice.
 */
export const LLAMADA_ACTO = {
  chip: '📱 {n} te llama',
  contestar: '📞 Contestar',
  dejar: '🔕 Dejarlo sonar',
  taparte: '🤫 Taparte la boca',
  destaparte: '🤫 Destaparte',
  quieto: '✋ Que se quede quieto',
  colgar: '📵 Colgar',
  voz: 'tu voz',
  enLinea: '📞 {n}',
  suena: [
    'Te vibra el teléfono en el piso. En la pantalla dice {n}.',
    'Suena tu celular. {p} lo ve antes que tú. «Es {n}.»',
    'Te vibra el teléfono junto a la cabeza. Es {n}.',
  ],
  contestas: [
    'Contestas con {p} todavía adentro. «¿Bueno?»',
    'Te pones el teléfono en la oreja, te muerdes el labio y le dices: «Hola, amor.»',
    'Contestas sin soltarle la cadera a {p}. «¿Qué pasó?»',
  ],
  dicePregunta: [
    '«¿Dónde andas? Te marqué hace rato.»',
    '«¿Estás bien? Te oigo agitada.»',
    '«¿Con quién estás?»',
    '«¿A qué hora llegas?»',
    '«¿Qué es ese ruido?»',
    '«Te extraño. ¿Ya cenaste?»',
  ],
  respondes: [
    'Le respondes: «En el gym, amor… ando en la caminadora.»',
    'Le respondes: «Con una amiga… ahorita te cuento.»',
    'Le respondes: «Nada, aquí… subí las escaleras corriendo.»',
    'Le respondes: «Al rato llego, no me esperes.»',
    'Le respondes: «Es la tele, nada.»',
  ],
  travieso: [
    '{p} empuja más hondo a propósito y te mira. Te tienes que tragar el gemido.',
    '{p} se ríe bajito y acelera. «Shh… contéstale bien.»',
    '{p} te besa el cuello mientras hablas. Se te quiebra la voz.',
    '{p} te agarra las nalgas y te la mete hasta el fondo, despacio, para ver qué haces.',
  ],
  quietoOtro: [
    '{p} se queda quieto adentro, aguantándose la risa.',
    '{p} se detiene, pero no la saca. Sientes cómo le late.',
  ],
  noSeQueda: '{p} niega con la cabeza y sigue. «Ni madres.»',
  seEscapa: [
    'Se te escapa un gemido con el teléfono en la oreja.',
    'Te muerdes la lengua tarde: se oyó.',
    'Se oye clarito la piel contra la piel.',
  ],
  diceOye: [
    '«¿Qué fue eso?»',
    '«¿Qué estás haciendo?»',
    '«¿Estás con alguien?»',
  ],
  tapada: 'Te tapas la boca con la mano. Lo que se te sale se oye ahogado.',
  teVienes: 'Te vienes con el teléfono en la oreja. No hay forma de callarlo. {n} cuelga sin decir nada.',
  diceAdios: [
    '«Bueno… te veo al rato.»',
    '«Ok. Cuídate.»',
  ],
  cuelga: '{n} cuelga. Te quedas con el teléfono caliente en la mano.',
  cuelgas: 'Le dices: «Se me va la señal, amor…» Y cuelgas.',
  dejaste: 'Dejas que suene hasta que se calla. Llamada perdida de {n}.',
  // después, en el mundo
  notaIgnoro: 'Tienes una llamada perdida de {n}. Te va a preguntar.',
  notaBien: 'Colgaste con {n}. No se dio cuenta de nada… o eso parece.',
  notaOyo: '{n} se quedó con algo en la cabeza después de la llamada.',
  notaOyoMucho: '{n} lo oyó todo. Lo sabes por cómo colgó.',
  evidenciaOyo: 'Se oía agitada al teléfono',
  evidenciaMucho: 'La oyó gemir por teléfono',
  evidenciaIgnoro: 'No contestó cuando le marcó',
  // el aviso del final, si se te oyó
  tituloOyo: 'Te oyó por teléfono',
  tituloOyoMucho: 'Lo oyó todo',
  fraseOyo: '{n} colgó con algo en la cabeza. No sabe qué oyó, pero lo oyó.',
  fraseOyoMucho: '{n} te oyó venirte con el teléfono en la oreja. No dijo nada. Colgó.',
} as const;

/** Después: te tiemblan las piernas. */
export const PIERNAS = {
  nota: 'Te tiemblan las piernas. Caminas despacio, agarrándote de lo que encuentras.',
  rastro: 'Te tiemblan las piernas ({m} min): si te cruzas con él, lo nota.',
  mirada: '{n} te ve caminar agarrada de la pared. «¿Y a ti qué te pasó?»',
  evidencia: 'Caminaba temblando',
} as const;

/** Lo que le queda en la cara y él te ve de cerca. */
export const CARA_MANCHADA = {
  rastro: 'Traes algo seco en la cara y en el pelo: báñate.',
  mirada: '{n} te quita algo seco de la ceja con el pulgar. Se lo queda mirando.',
  evidencia: 'Algo seco en la cara',
} as const;
