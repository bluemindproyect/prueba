/**
 * Los mensajes que le mandas a cada quien, por categorías (la barra de íconos sobre el chat).
 * Lo que escribes tú y lo que te contestan. Sin emojis: el teléfono dibuja sus íconos.
 */

/** Las categorías posibles; cada contacto ve solo las que le tocan. */
export type CategoriaHud =
  | 'carino'
  | 'excusa'
  | 'caliente'
  | 'cortante'
  | 'foto'
  | 'tiempo'
  | 'cubrir'
  | 'favores'
  | 'pide'
  | 'mentir'
  | 'rogar'
  | 'amenazar'
  | 'coquetear'
  | 'responder'
  | 'hijo'
  | 'encargo'
  | 'llamar'
  | 'invitar';

export const NOMBRE_CATEGORIA: Record<CategoriaHud, string> = {
  carino: 'Cariño',
  excusa: 'Excusas',
  caliente: 'Calentarlo',
  cortante: 'Cortante',
  foto: 'Foto',
  tiempo: 'Ganar tiempo',
  cubrir: 'Que te cubra',
  favores: 'Favores',
  pide: 'Lo que pide',
  mentir: 'Mentirle',
  rogar: 'Rogarle',
  amenazar: 'Amenazar',
  coquetear: 'Coquetear',
  responder: 'Contestarle',
  hijo: 'Su hijo',
  encargo: 'Encargo',
  llamar: 'Llamar',
  invitar: 'Invitarlo',
};

/* ---------- a él ---------- */

export type TonoEl = 'carino' | 'mentira' | 'caliente' | 'frio';

/** Lo que le escribes a él, por categoría. */
export const A_EL: Record<'carino' | 'excusa' | 'caliente' | 'cortante', readonly string[]> = {
  carino: ['Te extraño, amor.', 'Ya quiero verte.', '¿Cómo va tu día, guapo?', 'Eres lo mejor que me ha pasado.', 'Un beso enorme, mi vida.'],
  excusa: ['Ya casi llego, ando cerca.', 'Estoy con Vale, todo bien.', 'Se me acabó la pila, por eso no contestaba.', 'Hay un tráfico horrible.', 'Me quedé platicando con la vecina.'],
  caliente: ['No traigo nada debajo.', 'Ven a quitarme esto.', 'Me acordé de anoche y ya estoy mojada.', 'Quiero que me cojas en cuanto llegues.', 'Te tengo una sorpresa en la cama.'],
  cortante: ['Ahorita no puedo.', 'Luego hablamos.', 'Ok.', 'Ya, déjame en paz un rato.'],
};

/** Lo que te contesta él cuando lo calientas. */
export const EL_CALIENTE: readonly string[] = ['No me digas eso que estoy en la calle.', 'Ya me la paraste, cabrona.', 'Voy para allá. No te vistas.', 'Mándame foto o no te creo.'];
/** Lo que te contesta él cuando lo cortas. */
export const EL_FRIO: readonly string[] = ['¿Y ahora qué te hice?', 'Ok… ¿todo bien?', '¿Por qué tan seca?', 'Bueno, como quieras.'];
export const NO_CONTESTAR = 'No contestar';

/* ---------- a los contactos ---------- */

/** Lo que les escribes de cariño. */
export const A_CONTACTO_CARINO: readonly string[] = ['Gracias por todo, en serio.', 'Te debo una, ¿eh?', '¿Cómo estás? Hace mucho que no hablamos.'];
/** Coquetear (con quien ya estuviste o te trae ganas). */
export const A_CONTACTO_COQUETEO: readonly string[] = ['No dejo de pensar en lo del otro día.', 'Todavía huelo a ti.', '¿Cuándo me vuelves a agarrar así?', 'Me quedé con ganas.'];
/** Rogarle a un testigo. */
export const A_TESTIGO_RUEGO: readonly string[] = ['Por favor, no le digas nada.', 'Te lo pido de rodillas.', 'Dame chance, lo arreglo yo.'];
/** Amenazar a un testigo. */
export const A_TESTIGO_AMENAZA: readonly string[] = ['Si abres la boca, te va a ir mal.', 'Yo también sé cosas de ti.', 'Cuidadito con lo que dices.'];

/** Lo que dices al hacer cada cosa (va en el chat). */
export const DICHO = {
  cumplir: 'Ya, aquí está lo que pediste.',
  favor: 'Acuérdate que me debes una.',
  prestamo: '¿Me prestas ${m}? Te los regreso.',
  encargo: 'Tengo un nombre: {c}.',
  encargoEl: 'Tengo un nombre: {n}.',
  cancelar: 'Cancélalo.',
  preguntar: '¿Cómo va?',
  hijo: 'Señora, {n} la extraña mucho. ¿Por qué no le marca y se lo lleva a comer?',
} as const;

/** Lo que te contestan. */
export const CONTESTA = {
  carino: ['Ay, gracias. Aquí ando.', 'Tú también, eh.', 'Ya sabes que aquí estoy.'],
  coqueteo: ['Uf… no me digas eso aquí.', 'Cuando quieras. Tú nomás dime dónde.', 'Me la pusiste dura, cabrona.', 'Bórralo, que me van a ver el teléfono.'],
  cumplir: ['Así me gusta.', 'Ok. Por ahora.', 'Va. Pero no te acostumbres.'],
  favor: ['Ya sé, ya sé. Va.', 'Ok, te la debo.'],
  prestamo: ['Te los paso ahorita.', 'Ok, pero me los regresas.'],
  coartada: ['Va, yo te cubro.', 'Listo. Me debes una.', 'Ok, pero es la última.'],
  rogarBien: ['…Está bien. Por ahora.', 'Ok. Pero me debes una grande.'],
  rogarMal: ['Rogar no te va a servir.', 'Ya es tarde para eso.'],
  amenazaBien: ['…Ok. No digo nada.', 'Tranquila. No voy a decir nada.'],
  amenazaMal: ['¿Me estás amenazando? Ahorita mismo le digo.', 'Ja. A ver quién le cree a quién.'],
  mentir: ['Mmm… ok.', 'No te creo nada, pero va.'],
  mentirMal: ['Ajá. Y yo nací ayer.', 'No me hagas reír. Yo te vi.'],
  madreHijo: ['Ay, mi niño. Ahorita le marco.', 'Sí, mija, que venga. Le hago su caldito.'],
  encargo: ['ok'],
  cancelar: ['ok'],
  preguntar: ['Todavía.', 'Paciencia.', 'Ya mero.'],
  preguntarNada: ['¿Cuál?'],
  roommate: ['Jaja ok.', 'Va.', 'Saludos.'],
} as const;

/** Cuando alguien no contesta (está muerto o encerrado). */
export const SIN_RESPUESTA = 'No contesta.';

/** Los letreros del HUD de mensajes. */
export const HUD = {
  nuevo: 'Nuevo mensaje',
  para: 'Para:',
  nadaQueDecir: 'Ahorita no hay nada que decirle.',
  llamar: 'Llamar',
  apagado: 'Sin batería para escribir.',
} as const;

/** Invitarlo a coger: eliges el lugar, él dice que sí o que no, y llega ahí. `{l}` el lugar. */
export const INVITAR = {
  pide: ['Vente a {l}. Te quiero adentro ya.', 'Estoy en {l} y no traigo nada abajo. ¿Vienes?', 'Ven a {l}. Quiero tu verga en mi boca antes de que se haga tarde.'],
  detalle: 'Llega en unos 15 minutos',
  si: ['Voy volando. Ya se me paró nomás de leerte.', 'No me digas eso… ya voy para allá.', 'Dame 15 minutos y te la meto hasta el fondo.'],
  no: ['Uf, ahorita no puedo, no me hagas esto.', 'Ahorita me es imposible, pero guárdamela.'],
  llego: 'Ya estoy en {l}. Ábreme.',
  sigue: '{p} llegó y viene directo hacia ti.',
  titulo: '{p}',
} as const;
