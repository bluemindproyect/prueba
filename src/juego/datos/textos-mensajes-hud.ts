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

/* =====================================================================
   PREGUNTAS CON RESPUESTA
   Cada mensaje que te pregunta algo trae un tema. Mientras no contestes, la barra te
   ofrece "Contestarle" con respuestas para ESA pregunta, y la persona te responde algo
   que tenga que ver. `{n}` él, `{f}` cuándo sale ("el jueves 4 de junio a las 15:00").
   ===================================================================== */

export type Tema =
  | 'hijo'
  | 'comer'
  | 'cuidar'
  | 'hablar'
  | 'insiste'
  | 'supoPsiq'
  | 'supoCarcel'
  | 'cuandoSale'
  | 'visita'
  | 'comeAlla'
  | 'abogado'
  | 'culpa'
  | 'loco'
  | 'coma'
  | 'escierto';

export const TEMAS: Record<Tema, { responder: readonly string[]; devuelve: readonly string[] }> = {
  hijo: { responder: ['Está bien, suegra. Trabajando mucho.', 'Anda cansado, pero bien.', 'La verdad, lo veo raro últimamente.'], devuelve: ['Ay, qué bueno, mija.', 'Que no trabaje tanto, dile.'] },
  comer: { responder: ['Sí, suegra, ya comimos.', 'Todavía no, ahorita hago algo.', 'Él comió en la calle. Yo ahorita.'], devuelve: ['Así me gusta.', 'No se me malpasen, ¿eh?'] },
  cuidar: { responder: ['Claro que sí, suegra. Aquí lo cuido.', 'Usted tranquila, está en buenas manos.', 'Ya está grandecito, suegra.'], devuelve: ['Gracias, mija. Eres un ángel.', 'Ay, mija. Tú siempre tan linda.'] },
  hablar: { responder: ['Ahorita le digo que le marque.', 'Anda ocupado, al rato le habla.', 'Le paso su recado, suegra.'], devuelve: ['Gracias, mija.', 'Que no se le olvide, ¿eh?'] },
  insiste: { responder: ['Sí, suegra, todo bien. Andaba ocupada.', 'Perdón, no había visto el teléfono.', 'Todo bien. Al rato le escribo con calma.'], devuelve: ['Ay, me asustaste.', 'Bueno, mija. Cuídense.'] },
  supoPsiq: { responder: ['Le dio una crisis, suegra. Lo están atendiendo.', 'Ya no podía más. Es por su bien.', 'No sé qué le pasó. De repente se puso muy mal.'], devuelve: ['Ay, Diosito. Mi niño…', 'Avísame lo que necesites, mija.'] },
  supoCarcel: { responder: ['Fue un malentendido, suegra. Ya lo estoy arreglando.', 'Se puso agresivo. Tuve que llamar.', 'No sé bien. Se lo llevaron de la casa.'], devuelve: ['Mi hijo no es ningún delincuente…', 'Ay, mija. Qué vergüenza con los vecinos.'] },
  cuandoSale: { responder: ['Sale {f}, suegra.', 'Todavía no me dicen nada.', 'Dicen que va para largo.'], devuelve: ['Voy a prenderle una veladora.', 'Que sea pronto, Diosito.'] },
  visita: { responder: ['Sí, fui. Está tranquilo.', 'Sí, fui. Lo vi muy mal, suegra.', 'Todavía no he podido ir.'], devuelve: ['Llévale su cobija, que allá hace frío.', 'Dile que su mamá lo quiere.'] },
  comeAlla: { responder: ['Sí, suegra, le dan sus tres comidas.', 'Casi no come, la verdad.', 'No sé. No me dejan verlo comer.'], devuelve: ['Le voy a llevar su caldito.', 'Ay, mi niño tan flaquito.'] },
  abogado: { responder: ['Ya estoy viendo lo del abogado.', 'No hace falta, sale pronto.', 'Si puede ayudar con algo, se lo agradezco.'], devuelve: ['Yo junto lo que pueda, mija.', 'Tú dime y yo voy.'] },
  culpa: { responder: ['Nadie tiene la culpa, suegra.', 'Yo tampoco entiendo, de veras.', 'Ya andaba mal desde hace rato.'], devuelve: ['Ay, mija…', 'Es que no lo crié así.'] },
  loco: { responder: ['Anda muy estresado, suegra. Ya se le pasará.', 'No está bien. Dice cosas que no son.', 'Usted no le haga caso.'], devuelve: ['Lo voy a encomendar a la Virgen.', 'Ay, mija. Me preocupa.'] },
  coma: { responder: ['Sigue igual, suegra. Las máquinas respiran por él.', 'Los doctores no dicen nada.', 'Hay que tener fe.'], devuelve: ['Hay que tener fe, mija.', 'Mañana voy a verlo.'] },
  escierto: { responder: ['Sí, es cierto. Está muy mal.', 'Es un malentendido. Ya lo estamos arreglando.', 'No quiero hablar de eso.'], devuelve: ['Qué fuerte. Cualquier cosa me dices.', 'Ánimo. Aquí ando.', 'Ok. Perdón por preguntar.'] },
};

/** Lo que te pregunta su mamá según cómo esté él. */
export type SituacionMadre = 'normal' | 'psiquiatrico' | 'carcel' | 'loco' | 'coma';
export const PREGUNTAS_MADRE: Record<SituacionMadre, readonly { tema: Tema; texto: string }[]> = {
  normal: [
    { tema: 'hijo', texto: '¿Cómo está mi hijo, mija?' },
    { tema: 'comer', texto: '¿Ya comieron?' },
    { tema: 'cuidar', texto: 'Cuídamelo mucho, ¿eh?' },
    { tema: 'hablar', texto: 'Dile que me hable. No me contesta.' },
  ],
  psiquiatrico: [
    { tema: 'cuandoSale', texto: '¿Ya te dijeron cuándo sale mi hijo?' },
    { tema: 'visita', texto: '¿Fuiste a verlo hoy? ¿Cómo lo viste?' },
    { tema: 'comeAlla', texto: '¿Le están dando de comer bien allá?' },
    { tema: 'culpa', texto: 'Yo no entiendo qué le pasó a mi niño, mija.' },
  ],
  carcel: [
    { tema: 'cuandoSale', texto: '¿Cuándo lo sueltan, mija?' },
    { tema: 'visita', texto: '¿Ya fuiste a verlo? Dicen que ahí adentro es horrible.' },
    { tema: 'abogado', texto: '¿Ya tiene abogado? Yo junto algo de dinero.' },
    { tema: 'culpa', texto: 'Mi hijo no es ningún delincuente. ¿Qué pasó?' },
  ],
  loco: [
    { tema: 'loco', texto: 'Mi hijo me habló muy raro, mija. ¿Está bien?' },
    { tema: 'comer', texto: '¿Sí está comiendo? Lo oí muy flaco.' },
    { tema: 'hablar', texto: 'Dile que me hable. Me tiene con el Jesús en la boca.' },
  ],
  coma: [
    { tema: 'coma', texto: '¿Cómo sigue mi hijo? ¿Ya despertó?' },
    { tema: 'visita', texto: '¿Fuiste al hospital hoy?' },
  ],
};

/** Cuando su mamá se entera de que se lo llevaron. */
export const SUPO_MADRE = {
  psiquiatrico: { tema: 'supoPsiq', texto: 'Me dijeron que internaron a mi hijo. ¿Qué pasó, mija?' },
  carcel: { tema: 'supoCarcel', texto: 'Me dijeron que se llevaron a mi hijo detenido. ¿Es cierto?' },
} as const satisfies Record<'psiquiatrico' | 'carcel', { tema: Tema; texto: string }>;
export const INSISTE_MADRE = { tema: 'insiste', texto: '¿Mija? ¿Todo bien?' } as const satisfies { tema: Tema; texto: string };
