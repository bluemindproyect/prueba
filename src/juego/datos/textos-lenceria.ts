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
export const NOMBRE_SITIO: Record<SitioLibre | 'puesta' | 'guardadaPorEl', string> = {
  puesta: 'puesta',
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
  mentir: { texto: '«Es mío, ya estaba así»', detalle: 'Funciona si no te toca. Si te toca, se cae.' },
  detener: { texto: 'Enojarte y apartarte', detalle: 'Lo dejas sin venirse. Se queda con la duda.' },
  gaslight: { texto: 'Subirle y decir que se lo imaginó', detalle: 'Más intensidad. Se lo cree.' },
  confundir: { texto: 'Cambiar de postura', detalle: 'Que no lo vea. La mancha sigue ahí.' },
  ignorar: { texto: 'Ignorarlo y seguir', detalle: 'Te va a preguntar al final.' },
};

/** Las líneas de la escena cuando él lo ve y cuando respondes. */
export const LINEAS_RESIDUO = {
  ve: '{n} se saca la verga y se la mira. Brilla de lado, con una película transparente y grumosa que no es tuya.',
  mira: 'Cada vez que la saca, {n} mira hacia abajo. El brillo se le corre hacia la base.',
  mentirBien: 'Le dices «es mío, amor, ya estaba así». Él asiente y te la vuelve a meter despacio.',
  mentirMal: 'Te mete la mano entre las piernas y la saca pegajosa. «Esto no es tuyo.»',
  detener: 'Te apartas de un empujón. «¿Qué insinúas, cabrón?» Se queda con la verga dura y sin venirse.',
  gaslight: 'Lo montas más rápido y le jadeas al oído: «Estás viendo cosas, papi.» Se le olvida en dos embestidas.',
  confundir: 'Te volteas en cuatro para que no se le vea al sacarla. Él te agarra de las caderas.',
  ignorar: 'Sigues como si nada. Él se limpia con la mano y el brillo se le extiende por toda la verga.',
  pregunta: '«¿Con quién estuviste hoy?» —te pregunta {n} al final, todavía jadeando.',
} as const;

/** Lo que queda en la nota al terminar con él. */
export const FIN_CON_EL = {
  completo: '{n} se queda dormido abrazándote. Huele a ti.',
  parado: '{n} se queda sentado en la orilla de la cama, duro y sin venirse, mirando la pared.',
  conRastro: '{n} se vino, pero no deja de mirarse la verga.',
  creyo: '{n} se ríe bajito y te besa el cuello. Se lo creyó.',
  sabe: 'Vio en su verga lo que dejó {p}',
} as const;
