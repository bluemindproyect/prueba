/**
 * Textos de la lencería (la puesta, la mancha, el sitio y el hallazgo) y del encuentro con él el
 * mismo día, cuando trae el rastro del otro. Sin lógica: la lógica vive en
 * `reacciones/lenceria.ts`. `{n}` es él, `{p}` el otro, `{c}` el conjunto, `{s}` el sitio.
 */

export interface Conjunto {
  id: string;
  nombre: string;
  /** color de la tela */
  color: string;
  /** color del encaje de las orillas */
  encaje: string;
}

/** Los conjuntos del cajón. */
export const CONJUNTOS: readonly Conjunto[] = [
  { id: 'negro', nombre: 'conjunto negro de encaje', color: '#24202a', encaje: '#6b5d74' },
  { id: 'rojo', nombre: 'conjunto rojo', color: '#b3203a', encaje: '#e8687f' },
  { id: 'blanco', nombre: 'conjunto blanco de tirantes finos', color: '#f1ece6', encaje: '#cbbfb2' },
];

/** Lo que cuesta reponer un conjunto (deja boleto). */
export const PRECIO_LENCERIA = 350;

export type SitioLibre = 'piso' | 'cama' | 'buro' | 'bano' | 'armario';

/** Dónde la puedes dejar al quitártela. */
export const SITIOS_PRENDA: Record<SitioLibre, { texto: string; detalle: string }> = {
  piso: { texto: 'Dejarla en el piso', detalle: 'Donde estás parada. Queda a la vista de quien entre.' },
  cama: { texto: 'Aventarla a la cama', detalle: 'Hecha bola entre las sábanas.' },
  buro: { texto: 'Dejarla en el buró', detalle: 'A la altura de los ojos.' },
  bano: { texto: 'Colgarla en el baño', detalle: 'Se moja y se mezcla con la toalla.' },
  armario: { texto: 'Guardarla en el cajón', detalle: 'Doblada. Nadie la ve.' },
};

/** El sitio en una frase corta. */
export const NOMBRE_SITIO: Record<SitioLibre | 'puesta' | 'guardadaPorEl' | 'bolsa', string> = {
  puesta: 'puesta',
  bolsa: 'una bolsa negra',
  armario: 'el cajón',
  piso: 'el piso',
  cama: 'la cama',
  buro: 'el buró',
  bano: 'el baño',
  guardadaPorEl: 'el bolsillo de {n}',
};

export const LENCERIA = {
  quitar: '¿Dónde la dejas?',
  puesta: 'Te pones el {c}. Recién bañada, la tela está limpia y huele a jabón.',
  puestaSucia: 'Te pones el {c} sin bañarte. La tela se te pega donde todavía estás mojada de {p}.',
  mancha: 'La tela ya tiene una sombra húmeda en la entrepierna. Se nota en el borde.',
  atraviesa: 'La mancha atravesó el {c}: ya se ve en la ropa de encima.',
  seca: 'El {c} se secó tieso donde estaba mojado. La mancha cambió de color.',
  dejada: 'Te quitas el {c} y lo dejas en {s}. La mancha queda hacia arriba.',
  dejadaLimpia: 'Te quitas el {c} y lo dejas en {s}.',
  guardada: 'Doblas el {c} y lo guardas en el cajón.',
  tirada: 'El {c} quedó en el piso del cuarto, con la mancha hacia arriba.',
  recogida: 'Recoges el {c} de {s} antes de que alguien lo vea.',
  lavada: 'Metes la lencería a la lavadora. La mancha baja, pero no se quita del todo.',
  nadaQueLavar: 'No hay nada que lavar.',
  hallazgo: '{n} levanta tu {c} de {s} con dos dedos y lo sostiene lejos. Lo huele. Se lo guarda en el bolsillo sin decir nada.',
  hallazgoBuro: '{n} ve tu {c} en el buró, a la altura de los ojos. Lo levanta con dos dedos, lo huele y se lo guarda en el bolsillo.',
  ficha: 'Tu {c} con la mancha, en {s}',
  perdida: 'El {c} ya no está en tu cajón. Lo tiene {n}.',
  comprar: 'Comprar otro {c}',
  comprada: 'Compras otro {c}. El cargo sale en la tarjeta.',
  noPrivado: 'Aquí no te puedes cambiar: busca un lugar con 🔒.',
} as const;

/* ---------- el encuentro con él, el mismo día ---------- */

export type RespuestaResiduo = 'mentir' | 'detener' | 'gaslight' | 'confundir' | 'ignorar';

/** Lo que puedes hacer cuando él ve el rastro del otro. */
export const RESPUESTAS_RESIDUO: Record<RespuestaResiduo, { texto: string; detalle: string }> = {
  mentir: { texto: 'Mentirle', detalle: 'Eliges la excusa. Entre más blanca la trae, menos te cree.' },
  detener: { texto: 'Enojarte y apartarte', detalle: 'Lo dejas sin venirse. Se queda con la duda.' },
  gaslight: { texto: 'Subirle y decir que se lo imaginó', detalle: 'Más intensidad. Se lo cree.' },
  confundir: { texto: 'Cambiar de postura', detalle: 'Que no lo vea. La mancha sigue ahí.' },
  ignorar: { texto: 'Ignorarlo y seguir', detalle: 'Te va a preguntar al final.' },
};

/** Las líneas de la escena cuando él lo ve y cuando respondes. */
export const LINEAS_RESIDUO = {
  ve: '{n} se la saca y se la mira. La trae blanca, embarrada de una leche que no es suya.',
  mira: 'Cada vez que la saca, {n} mira hacia abajo. Lo blanco ya le llega a la base.',
  mentirBien: 'Le dices «es mío, amor, ya estaba así». Él asiente y te la vuelve a meter despacio.',
  mentirMal: 'Te mete la mano entre las piernas y la saca pegajosa. «Esto no es tuyo.»',
  detener: 'Te apartas de un empujón. «¿Qué insinúas, cabrón?» Se queda con la verga dura y sin venirse.',
  gaslight: 'Le jalas la cara hacia la tuya y le jadeas en la boca: «Estás viendo cosas, papi. Cógeme.» Se le olvida en dos embestidas.',
  confundir: 'Te volteas en cuatro para que no se le vea al sacarla. Él te agarra de las caderas.',
  ignorar: 'Sigues como si nada. Él se limpia con la mano y lo blanco se le embarra en los dedos.',
  pregunta: '«¿Con quién estuviste hoy?» —te pregunta {n} al final, todavía jadeando.',
} as const;

/**
 * Lo que dice y hace él mientras sabe (lo vio y no le has cerrado la boca): primero no entiende,
 * luego le gana la tristeza o el enojo. Nada de calentura en su boca hasta que se calme.
 */
export const LINEAS_SABE = {
  confusion: [
    '{n} se queda quieto, con la verga blanca en la mano. «¿Qué… qué es esto?»',
    'Se talla la punta con el pulgar y se queda viendo el hilo blanco. «Esto no es mío.»',
    'Te mira a ti y luego a su verga. Abre la boca y no le sale nada.',
  ],
  tristeza: [
    'Se le llenan los ojos de agua. «¿Con quién, eh? Dime nomás con quién.»',
    'Te la vuelve a meter despacio, como si no quisiera saber. Le tiembla la barbilla.',
    '«Yo pensé que…» No termina. Sigue empujando con la vista clavada en la almohada.',
    'Se le corta la respiración en tu cuello y no es de gusto. «¿Por qué me haces esto?»',
  ],
  enojo: [
    '«¿De quién es esta leche, cabrón?» Te aprieta la cadera hasta que te duele.',
    'Te la mete de golpe, con rabia, sin verte a la cara. «Dime quién fue.»',
    'Aprieta la mandíbula y te jala del pelo. «Ahorita me lo vas a decir todo.»',
    '«Vienes llena de otro y te me abres así.» Sigue, más duro y más feo, sin besarte.',
  ],
  /** se viene sabiendo */
  termina: [
    'Se viene adentro con la mandíbula apretada, sin decir tu nombre.',
    'Se vacía en ti y se aparta en seguida, mirándose la verga blanca.',
    'Termina con un gemido que parece llanto y se queda con la frente en tu hombro.',
  ],
} as const;

/** Una línea de él mientras sabe, que no sea la que ya está en pantalla. */
export function lineaSabe(clave: keyof typeof LINEAS_SABE, rng: () => number = Math.random, evitar = ''): string {
  const l = LINEAS_SABE[clave].filter((x) => !evitar.includes(x.slice(4, 30)));
  return l[Math.floor(rng() * l.length) % l.length];
}

/** Las excusas para cuando él ve el rastro. `cree`: qué tanto se la traga de entrada (0 a 1). */
export type IdExcusa = 'mio' | 'lubricante' | 'crema' | 'ovulo' | 'tuyo';

export const EXCUSAS_RESIDUO: Record<IdExcusa, { texto: string; detalle: string; cree: number; bien: string; mal: string }> = {
  mio: {
    texto: '«Es mío, amor, así me pongo»',
    detalle: 'Si casi no se ve, pasa.',
    cree: 0.7,
    bien: 'Le dices «es mío, amor, así me pongo contigo». Se le afloja la cara y te la mete de un empujón, hasta el fondo.',
    mal: 'Se la talla con el pulgar y se queda viendo el hilo blanco. «Esto no es tuyo, no mames.»',
  },
  lubricante: {
    texto: '«Es el lubricante nuevo»',
    detalle: 'Creíble si no lo huele.',
    cree: 0.62,
    bien: '«Me puse del lubricante que compré, ¿te gusta?» Él se ríe y te agarra las nalgas para seguir.',
    mal: 'Se lleva los dedos a la nariz. «Esto no huele a lubricante.» Se le baja la sonrisa.',
  },
  crema: {
    texto: '«Es la crema de hace rato»',
    detalle: 'La crema no se hace grumos.',
    cree: 0.5,
    bien: '«Me puse crema al salir de bañarme.» Él suelta el aire y vuelve a empujar, ya sin mirar, más rápido.',
    mal: '«¿Crema?» Te abre con dos dedos y sale más. «La crema no se hace bolitas.»',
  },
  ovulo: {
    texto: '«Es el óvulo de la gine»',
    detalle: 'Suena médico; no sabe qué contestar.',
    cree: 0.58,
    bien: '«Es el óvulo que me mandó la ginecóloga, se deshace así.» Se pone rojo, te pide perdón y te coge más duro, como para compensar.',
    mal: '«¿Desde cuándo vas a la gine?» Se queda quieto adentro de ti, contando con los dedos.',
  },
  tuyo: {
    texto: '«Es tuyo, de anoche»',
    detalle: 'Si anda celoso, se cae seguro.',
    cree: 0.42,
    bien: '«Es tuyo, de anoche, me dejaste llena.» Él se infla de orgullo y te embiste más duro.',
    mal: '«Anoche no te toqué.» Te lo dice sin gritar, con la verga blanca todavía adentro.',
  },
};

/** Lo que piensas tú mientras él se embarra de lo del otro: desprecio por él y gusto en el cuerpo. */
export const PENSAMIENTOS_RESIDUO = {
  /** se le va poniendo blanca y él no se da cuenta */
  mancha: [
    'Te estás embarrando la verga con la leche de {p} y ni cuenta te das, pendejo… Uf, qué rico.',
    'Cada vez que la sacas sale más blanca. Es de {p}, mi amor, y me encanta.',
    'Ahí va, empujándome adentro lo que dejó {p}. Me mojo nomás de pensarlo.',
    'Ni la siente. {p} me dejó llena y tú nomás vienes a revolver.',
    'Mírate, todo contento con la verga sucia de otro. Qué rico se siente así.',
  ],
  /** ya lo vio y aun así sigue */
  lovio: [
    'Lo viste y aun así no la sacas. Así de poquito eres, {n}. Y así me gusta.',
    'Se le nota en la cara que sabe. Y sigue empujando, el muy pendejo… Ay, qué rico.',
    'Ándale, cógeme con lo de {p} adentro. Es lo único que sabes hacer bien.',
    'Te tiembla la boca y te tiembla la verga. Yo nomás me aprieto para sentirlo más.',
  ],
  /** se tragó la excusa */
  cree: [
    'Se la tragó entera. Qué fácil eres, {n}… y qué rico me coges cuando no sabes nada.',
    'Me cree todo. Y yo con la leche de {p} chorreándome por dentro de los muslos.',
    'Pobrecito. Le miento en la cara y me la mete más duro. Me encanta.',
    'Ni lo dudó. Si supiera de quién es lo blanco que trae, se moría. Uf.',
  ],
  /** se vino adentro encima de lo del otro */
  adentro: [
    'Ahora traigo la de los dos adentro. La de {p} llegó primero, {n}.',
    'Te viniste encima de lo de {p}. Ni para eso fuiste el primero, cabrón… y aun así me gustó.',
    'Se me revuelven las dos leches. Siento cómo me escurre caliente y me río por dentro.',
  ],
} as const;

export type MomentoPensamiento = keyof typeof PENSAMIENTOS_RESIDUO;

/** Escoge un pensamiento que no sea el que ya está en pantalla. */
export function pensamientoDe(clave: MomentoPensamiento, rng: () => number = Math.random, evitar = ''): string {
  const l = PENSAMIENTOS_RESIDUO[clave].filter((x) => x !== evitar);
  return l[Math.floor(rng() * l.length) % l.length];
}

/** Los rótulos del panel de excusas. */
export const PANEL_EXCUSAS = { titulo: '¿Qué le dices?', volver: '← Otra cosa', cree: 'Se la creyó', noCree: 'No te creyó' } as const;

/** Lo que queda en la nota al terminar con él. */
export const FIN_CON_EL = {
  completo: '{n} se queda dormido abrazándote. Huele a ti.',
  parado: '{n} se queda sentado en la orilla de la cama, duro y sin venirse, mirando la pared.',
  conRastro: '{n} se vino, pero no deja de mirarse la verga.',
  creyo: '{n} se ríe bajito y te besa el cuello. Se lo creyó.',
  sabe: 'Vio en su verga lo que dejó {p}',
  embarrado: '{n} se limpia la verga con la sábana y se queda viendo la mancha blanca. No dice nada.',
} as const;
