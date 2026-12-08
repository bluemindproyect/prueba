/**
 * Textos del encierro (policía y psiquiátrico), del estado loco, de la muerte (el hilo que se
 * queda y el velorio) y de su mamá. Sin lógica: la lógica vive en `reacciones/encierro.ts` y
 * `reacciones/finales.ts`. `{n}` es él, `{c}` un contacto, `{p}` el otro, `{h}` una hora,
 * `{t}` un tiempo, `{l}` un lugar.
 */

/* ---------- los números ---------- */

export type Numero = 'policia' | 'psiquiatrico';

/** Lo que se marca en el teclado para llegar a cada uno. */
export const NUMEROS: Record<Numero, string> = { policia: '911', psiquiatrico: '5550134' };

export const FIJOS: Record<Numero, { nombre: string; ico: string; bio: string; voz: string }> = {
  policia: { nombre: 'Policía', ico: '🛡️', bio: 'Contesta una voz seca. No pregunta dos veces.', voz: 'Voz seca' },
  psiquiatrico: { nombre: 'Psiquiátrico San Rafael', ico: '✚', bio: 'Contesta una voz cansada, con ruido de pasillo.', voz: 'Voz cansada' },
};

/** Lo que dice la voz en cada paso de la llamada. */
export const VOZ: Record<Numero, { contesta: string; persona: string; cargo: string; tiempo: string; repite: string; noEs: string; nada: string; ya: string }> = {
  policia: {
    contesta: '«Policía. ¿Cuál es su emergencia?»',
    persona: '«¿A quién quiere reportar?»',
    cargo: '«¿Qué está haciendo?»',
    tiempo: '«¿Cuánto tiempo, más o menos? El juez decide, pero dígame.»',
    repite: '«{p}, por {c}, {t}. Va una patrulla. Llega en veinte minutos.» Cuelga.',
    noEs: '«Contra esa persona no hay nada. No ocupe la línea.»',
    nada: '«Señora, si no hay emergencia, no ocupe la línea.» Cuelga.',
    ya: '«Ya lo tenemos, señora.» Cuelga.',
  },
  psiquiatrico: {
    contesta: '«San Rafael, buenas…» Se oye un pasillo largo y una puerta que no cierra.',
    persona: '«¿Para quién es el internamiento?»',
    cargo: '«¿Qué tiene?»',
    tiempo: '«¿Por cuánto tiempo lo dejamos?»',
    repite: '«{p}, por {c}, {t}. Sale la ambulancia. Cuarenta minutos.» Cuelga.',
    noEs: '«Tiene que ser alguien de su casa, señora. Su pareja.»',
    nada: '«Él está bien, señora. No internamos a alguien que está bien.» Cuelga.',
    ya: '«Ya está aquí con nosotros, señora.» Cuelga.',
  },
};

export interface Cargo {
  id: string;
  texto: string;
  detalle: string;
  /** 1 leve · 2 medio · 3 grave: sube el mínimo de la barra */
  peso: 1 | 2 | 3;
}

/** La policía pregunta por el delito. */
export const DELITOS: readonly Cargo[] = [
  { id: 'escandalo', texto: 'Escándalo', detalle: 'Grita en la calle y avienta cosas.', peso: 1 },
  { id: 'agresiones', texto: 'Agresiones', detalle: 'Te puso la mano encima.', peso: 3 },
  { id: 'orden', texto: 'Alterar el orden', detalle: 'Los vecinos ya se quejaron.', peso: 2 },
  { id: 'vagancia', texto: 'Vagancia', detalle: 'No trabaja. Ronda la cuadra todo el día.', peso: 1 },
  { id: 'resistencia', texto: 'Resistencia a la autoridad', detalle: 'Se va a poner al brinco con ellos.', peso: 3 },
];

/** El psiquiátrico pregunta por el motivo. */
export const MOTIVOS: readonly Cargo[] = [
  { id: 'brote', texto: 'Brote', detalle: 'Habla solo. Ve cosas que no están.', peso: 3 },
  { id: 'insomnio', texto: 'Insomnio', detalle: 'Lleva noches sin dormir.', peso: 1 },
  { id: 'crisis', texto: 'Crisis', detalle: 'Llora y grita al mismo tiempo.', peso: 2 },
  { id: 'desorientacion', texto: 'Desorientación', detalle: 'No sabe ni en qué día vive.', peso: 2 },
  { id: 'riesgo', texto: 'Riesgo para sí mismo', detalle: 'Dijo que ya no quiere estar.', peso: 3 },
];

export const LLAMADA = {
  acusarA: 'Acusar a:',
  delito: 'Delito',
  motivo: 'Motivo',
  tiempo: 'Tiempo',
  dias: '= {d} días de juego',
  minimo: 'mínimo {h}',
  firmaAviso: 'Más de 30 días: necesita la firma de su familia.',
  pedirFirma: 'Pedir la firma a su mamá',
  firmado: 'Firmado: {c}',
  sinFirma: 'Sin firma, el máximo son 30 días.',
  confirmar: 'Confirmar',
  atras: 'Atrás',
  colgar: 'Colgar',
  llamando: 'llamando…',
  marcar: 'Marcar',
  noExiste: 'El número que marcaste no existe.',
  enCurso: 'En curso',
} as const;

export const ENCIERRO = {
  llegaPolicia: 'La patrulla se estaciona. Dos policías se llevan a {n} con las manos atrás.',
  llegaAmbulancia: 'Llega la ambulancia. Dos enfermeros le ponen la camisa a {n} y se lo llevan.',
  multa: 'Multa de la policía',
  dia: 'San Rafael · un día',
  circulo: 'La gente de {n} se entera el mismo día. {c} te escribe.',
  circuloMensaje: '¿Es cierto lo de {n}?',
  madre: 'Su mamá lo cuenta bajando la voz, como si fuera culpa suya.',
  incoherente: 'Lo que dijiste no cuadra con lo que vieron. Lo van a soltar antes.',
  saleCarcel: '{n} sale de la cárcel. Sin afeitar, con la ropa arrugada y las manos sucias. Mira todo lo que se mueve.',
  salePsiq: '{n} sale de San Rafael. Dócil, callado. Ya no revisa nada.',
  sinVisitas: 'En la cárcel no hay visitas. Lo ves de lejos, sentado en el suelo con los demás.',
  visita: 'Lo sacan a la sala con la camisa puesta y las manos atadas por delante. Te mira como si fueras su salvación.',
  firma: 'Su mamá firma con la mano temblando. Se queda con una llave de la casa.',
  pesadilla: '{n} despierta gritando. Otra pesadilla del encierro.',
  secuelaBaja: '{n} durmió de corrido por primera vez en días.',
  yaVienen: 'Ya vienen por él.',
  enCasaSola: 'La casa es tuya. No hay medallón, no hay puerta que cuidar.',
  pobrecito: 'Por dentro, un segundo, te da lástima. Pobrecito. Se te pasa.',
} as const;

/** El panel de la visita en el psiquiátrico. */
export const VISITA = {
  titulo: '✚ La visita',
  dosis: { texto: 'Pedir que le suban la dosis', detalle: 'Se queja, y tú decides cómo.' },
  alterar: { texto: 'Que le cambien la realidad', detalle: 'Lucidez −15. Confunde lo que vio.' },
  sedar: { texto: 'Que lo seden', detalle: 'Lucidez −25. Dócil.' },
  calmar: { texto: 'Ponerle la mano en el brazo', detalle: '«Ya, ya, amor.» Por dentro te ríes.' },
  llevar: { texto: 'Llevarle algo suyo', detalle: 'Se aferra. Te ve como su salvadora.' },
  prometer: { texto: 'Prometerle que lo sacas pronto', detalle: 'Se calma. Queda la deuda.' },
  irme: { texto: 'Irte sin decir nada', detalle: 'Más aire. Se siente abandonado.' },
  alterado: 'La enfermera asiente y anota. A los diez minutos {n} te pregunta quién eres.',
  sedado: 'Le ponen la inyección. {n} se va apagando con los ojos abiertos.',
  llevado: 'Le das su sudadera. {n} la abraza como niño. «Tú sí me quieres.»',
  prometido: '«Te saco pronto, amor.» {n} se calma. Te lo va a cobrar.',
  ido: 'Te vas sin despedirte. {n} te sigue con los ojos hasta la puerta.',
} as const;

/** Lo que dice con la dosis alta (globo encima de él). */
export const QUEJAS_DOSIS: readonly string[] = ['Ya me quiero ir.', 'Me duele la cabeza.', 'Sácame de aquí.', 'No me dejes.', 'Esto me pone raro, amor.', 'Ya no siento las manos.'];

/** Calmarlo: lo que dice tu boca y lo que hace tu cara por dentro. */
export const CALMAR: readonly string[] = ['«Ya, ya, amor. Aquí estoy.»', '«Respira. Ya casi te sacan.»', '«Todo va a estar bien, ¿sí?»'];
export const RISA: readonly string[] = ['Por dentro te ríes.', 'Te muerdes el cachete para no reírte.', 'Qué fácil es.'];

/* ---------- el estado loco ---------- */

export const LOCO = {
  llega: '{n} ya no está bien. Habla solo, revisa la puerta, te acusa de todo. En tu teléfono ya están la policía y el psiquiátrico.',
  deprimido: '{n} se apagó. No se levanta, no come, te cree todo lo que le dices.',
  /** apuntan a algo que sí pasó */
  aciertos: ['Te vi con {p}. No me digas que no.', 'Hueles a {p}. Siempre hueles a {p}.', '¿Qué fuiste a hacer a {l}?', '{p} me ve raro. Ya sé por qué.'],
  /** invento puro, con el mismo tono */
  inventos: ['Los vecinos me graban por la ventana.', '¿Le pusiste algo a mi café?', 'Te vi con {x} en el súper. No lo niegues.', 'Alguien entra a la casa cuando duermo.', 'Me cambiaste las fotos de lugar.'],
  falsos: ['el del gas', 'el vecino de enfrente', 'tu jefe', 'un güey de lentes'],
  razon: 'Le das la razón. Se le baja la rabia y se queda quieto, respirando.',
  mentira: 'Le mientes. Te mira largo y no dice nada.',
  mentiraAcierto: 'Le mientes en algo que sí pasó. Lo sabe, y lo anota.',
  silencio: 'No le contestas. Escribe tres veces más.',
  publica: '{n} lo grita delante de {t}.',
  sinPrueba: 'Acusación sin prueba',
} as const;

export const RESPUESTA_QUEJA = { razon: 'Darle la razón', mentira: 'Mentirle', silencio: 'No contestar' } as const;
/** Lo que le escribes al contestarle una queja. */
export const TEXTO_QUEJA = { razon: 'Tienes razón, amor. Perdóname.', mentira: 'Eso no pasó. Estás imaginando cosas.' } as const;

/* ---------- la muerte: el hilo que se queda y el velorio ---------- */

export const MUERTE = {
  el: 'R. contesta con un solo «ok». El chat de {n} se queda donde estaba, con la fecha de la última vez.',
  velorioAviso: 'El velorio de {c} es a las {h}. Dura cuatro horas.',
  fuiste: 'Fuiste al velorio de {c}. Te abrazan, te consuelan. Nadie sospecha de ti.',
  noFuiste: 'No fuiste al velorio de {c}. La gente lo nota y el rumor corre.',
  mensaje: 'Mandas un mensaje a la familia en lugar de ir. Menos que ir, más que nada.',
  alVacio: 'Le escribes. Una palomita. Nunca dos.',
  releer: 'Relees el hilo. Te quedas con una hora: {h}.',
  yaReleido: 'Ya lo releíste todo. No hay nada nuevo.',
  sinConfirmar: '(sin confirmar)',
  ultima: 'La última vez: {f}',
  vacio: 'Nadie contesta.',
  velorioTitulo: '🕯️ El velorio de {c}',
  velorioTexto: 'El ataúd, las sillas, las coronas. Te ven entrar.',
  quedarme: 'Quedarte un rato',
  irVelorio: 'Ir al velorio',
  noIr: 'No ir y mandar un mensaje',
  rumor: 'Dicen que no fuiste al velorio de {c}',
} as const;

/* ---------- su mamá ---------- */

export const MADRE = {
  id: 'madre',
  nombre: 'Doña Rosa',
  bio: 'La mamá de {n}. Te adora, y lo vigila todo.',
  piel: '#e2b48e',
  pelo: '#b9b3ad',
  mandar: '«Ve a ver a tu mamá, amor. Hace mucho que no la visitas.» {n} sonríe y agarra las llaves.',
  boton: 'Que {n} vaya a verla',
  detalle: 'Se va dos horas. Ella queda encantada.',
  hace: 'está con su mamá',
  vuelve: ['{n} vuelve con un táper de mole de su mamá. Habla de ella todo el camino.', '{n} regresa con una bolsa de dulces de su mamá. «Te mandó saludos.»'],
  mensajes: ['¿Cómo está mi hijo, mija?', '¿Ya comieron?', 'Cuídamelo mucho, ¿eh?', 'Dile que me hable.'],
  respuestas: ['Todo bien, suegra 🙂', 'Ya comimos, gracias', 'Aquí lo cuido', 'Le digo que le hable'],
  insiste: '¿Mija? ¿Todo bien?',
  llave: 'Tiene llave de la casa.',
  carino: 'Cariño',
  noAhora: '{n} no puede ir ahorita.',
} as const;

/* ---------- huecos y distracciones (para el teléfono) ---------- */

export const GANAR_TIEMPO = {
  titulo: 'Ganar tiempo',
  noSePuede: 'Ahorita no se puede.',
  sinBateria: 'Sin batería.',
} as const;
