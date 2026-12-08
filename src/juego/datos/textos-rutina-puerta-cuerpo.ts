import type { Actividad } from './datos-lugares-personas-y-tiempos';

/**
 * Textos de la rutina de él (medallón, distracciones), de la puerta con seguro, del baño, del
 * ascensor y de vestirse. Sin lógica: la lógica vive en `reacciones/`.
 * `{n}` es él, `{p}` el otro.
 */

/** Lo que hace él entre dos tramos. */
export const HACE_HUECO = { maneja: 'va manejando', anda: 'anda por ahí' } as const;
/** Alguien que llegó por un plan tuyo. */
export const HACE_ESPERA = 'te está esperando';

/** El icono del medallón: sin palabras. */
export const ICONO_ACTIVIDAD: Record<Actividad, string> = {
  dormir: '💤',
  banarse: '🚿',
  vestirse: '👔',
  trabajar: '🖥️',
  entrenar: '🏋️',
  manejar: '🚗',
  cerveza: '🍺',
  series: '📺',
  sotano: '📦',
  casa: '🏠',
  tienda: '🛒',
  favor: '🧰',
  telefono: '📞',
  buscar: '👛',
  turno: '💼',
  viaje: '🧳',
  fiesta: '🥂',
  caminar: '🚶',
  ronda: '👀',
  encerrado: '⛓️',
  hospital: '🏥',
  sillon: '🛋️',
  madre: '👵',
};

/** El nombre corto de la actividad (solo al tocar el medallón). */
export const NOMBRE_ACTIVIDAD: Record<Actividad, string> = {
  dormir: 'Dormido',
  banarse: 'En la regadera',
  vestirse: 'Vistiéndose',
  trabajar: 'En su escritorio',
  entrenar: 'Entrenando',
  manejar: 'Manejando',
  cerveza: 'En el bar',
  series: 'Viendo series',
  sotano: 'En el sótano',
  casa: 'En casa',
  tienda: 'En la tienda',
  favor: 'Haciéndote un favor',
  telefono: 'Pegado al teléfono',
  buscar: 'Buscando algo',
  turno: 'En el turno',
  viaje: 'De viaje',
  fiesta: 'En la despedida',
  caminar: 'Caminando',
  ronda: 'Rondando el cuarto',
  encerrado: 'Encerrado',
  hospital: 'En el hospital',
  sillon: 'En el sillón',
  madre: 'Con su mamá',
};

export interface TextoDistraccion {
  ico: string;
  texto: string;
  /** el costo y el riesgo, en una línea */
  detalle: string;
  /** minutos que gana */
  min: number;
  /** lo que dice su rutina mientras dura */
  hace: string;
  act: Actividad;
  /** lo que se lee abajo al hacerlo */
  nota: string;
}

export const DISTRACCIONES: Record<'comprar' | 'favor' | 'llamar' | 'escribir' | 'tarde', TextoDistraccion> = {
  comprar: {
    ico: '🛒',
    texto: 'Mandarlo a comprar algo que se te antoja',
    detalle: 'Sale de donde está y te da aire. Cuesta dinero y deja cargo.',
    min: 25,
    hace: 'fue por un antojo tuyo a la tienda',
    act: 'tienda',
    nota: '«Amor, se me antojó un helado… ¿me traes uno?» Agarra las llaves sin pensarlo.',
  },
  favor: {
    ico: '🧰',
    texto: 'Pedirle un favor que lo aleje del cuarto',
    detalle: 'Rápido y limpio. Si lo repites, se cansa.',
    min: 12,
    hace: 'te está haciendo un favor en otro cuarto',
    act: 'favor',
    nota: '«¿Me buscas la caja de las fotos? Creo que está hasta abajo.» Va.',
  },
  llamar: {
    ico: '📞',
    texto: 'Llamarlo y entretenerlo hablando',
    detalle: 'No se mueve de donde está, pero deja de ver la hora.',
    min: 10,
    hace: 'habla contigo por teléfono y se le va el tiempo',
    act: 'telefono',
    nota: 'Le cuentas cualquier cosa. Él se ríe y se le olvida el reloj.',
  },
  escribir: {
    ico: '💬',
    texto: 'Escribirle y hacer que conteste',
    detalle: 'Lo engancha un rato. Después pregunta por qué ya no respondes.',
    min: 6,
    hace: 'te escribe con una sonrisa',
    act: 'telefono',
    nota: 'Le mandas un «¿qué haces?» con carita. Contesta en dos segundos.',
  },
  tarde: {
    ico: '⏳',
    texto: 'Dejar que se le haga tarde solo',
    detalle: 'Sin costo. Puede volver en cualquier momento.',
    min: 15,
    hace: 'se le hizo tarde',
    act: 'casa',
    nota: 'No haces nada. Se le está haciendo tarde solito.',
  },
};

/** Abusar de una distracción. */
export const DISTRACCION_GASTADA = 'Ya se lo pediste demasiadas veces. {n} se queda viéndote raro.';

/** Lo que te escribe durante su hueco: cada mensaje aprieta. */
export const MENSAJES_HUECO: readonly string[] = ['¿Ya vas a llegar?', '¿Dónde andas, amor?', '¿Ya casi?', 'Te estoy esperando 🙂', '¿Todo bien? No contestas.', '¿A qué hora llegas?'];

/** Llegó justo a tiempo o tarde a su hueco. */
export const HUECO = {
  justo: 'Te acomodas el pelo justo cuando {n} termina. Ni se enteró del rato que le robaste.',
  pasaste: 'Se te fue el tiempo. {n} terminó lo suyo y tú todavía no regresas.',
  volvio: '{n} volvió antes de lo previsto. Entra sin avisar y te encuentra con la excusa a medio armar.',
  /** lo que te escribe un rato después de que lo dejaste en visto a propósito */
  sinContestar: '¿Y ahora por qué ya no me contestas?',
} as const;

/** Las excusas a medio armar cuando vuelve antes. */
export const EXCUSAS_A_MEDIAS: readonly { id: string; texto: string }[] = [
  { id: 'sorpresa', texto: '«¡Ay, me asustaste! Te iba a preparar algo…»' },
  { id: 'banar', texto: '«Ya me iba a bañar.»' },
  { id: 'nada', texto: 'Quedarte callada y sonreír' },
];

/* ---------- la puerta con seguro ---------- */

export const PESTILLO = { abierta: 'Abierta', cerrada: 'Cerrada', seguro: 'Con seguro' } as const;

/** Lo que pasa del otro lado de la puerta, por escalón. */
export const ESCALONES_PUERTA: readonly string[] = [
  'Toca la puerta con los nudillos. «¿Amor?»',
  'Golpea más fuerte. La puerta vibra con cada golpe.',
  'Se enfada. Forcejea el picaporte y la puerta se sacude entera.',
  'Te llama al teléfono una y otra vez. La burbuja se pone roja.',
  'Llegó con un cerrajero. Se oyen dos voces y la cerradura que cede.',
];

export const MENTIRAS_PUERTA = {
  vistiendo: '«¡Me estoy vistiendo, ya voy!»',
  bano: '«¡Ando en el baño!»',
} as const;
export const MENTIRA_GASTADA = '«Ya no te creo nada. Abre.»';

export interface TextoOpcion {
  texto: string;
  detalle: string;
}

/** Qué hacer mientras toca. */
export const OPCIONES_PUERTA: Record<'seguir' | 'esconder' | 'abrirSucia' | 'abrirDesnuda' | 'abrirLimpia' | 'vistiendo' | 'bano' | 'esperar' | 'abrir', TextoOpcion> = {
  seguir: { texto: 'Seguir en el acto sin abrir', detalle: 'Máxima excitación. Máximo daño cuando entre.' },
  esconder: { texto: 'Esconderlo y no abrir todavía', detalle: 'Ganas tiempo, pero el cerrajero ya viene.' },
  abrirSucia: { texto: 'Esconderlo y abrir sin limpiarte', detalle: 'Las manchas hablan solas.' },
  abrirDesnuda: { texto: 'Esconderlo y abrir sin ropa', detalle: 'La desnudez habla sola.' },
  abrirLimpia: { texto: 'Esconderlo, limpiarte, recoger todo y abrir', detalle: 'La salida limpia. Tardas y él ya está furioso.' },
  vistiendo: { texto: `Mentirle: ${'«me estoy vistiendo»'}`, detalle: 'Baja su enojo y compra minutos. Cada mentira gasta paciencia.' },
  bano: { texto: `Mentirle: ${'«ando en el baño»'}`, detalle: 'Compra minutos. A la tercera ya no cree nada.' },
  esperar: { texto: 'Quedarte callada', detalle: 'Sigue tocando.' },
  abrir: { texto: 'Abrirle', detalle: 'Entra y mira todo.' },
};

/** Cuando entra. */
export const ENTRA = {
  grita: 'Entra gritando tu nombre, con la cara roja de rabia. «¿Qué está pasando aquí?»',
  cerrajero: 'La puerta cede. Entra él y, detrás, el cerrajero, que mira al piso.',
  mira: '{n} entra y mira todo: la cama, el piso, tu cara.',
  manchas: 'Te ve las manchas en la piel. No pregunta qué son.',
  desnuda: 'Le abres sin nada encima. Se le va el color de la cara.',
  rastro: 'Ve lo que no recogiste: {r}.',
  limpia: 'Todo está en su lugar. Él no encuentra nada… y eso lo enfurece más.',
} as const;

/** Sacártelo de encima cuando ya entró. */
export const SACARLO: Record<'tienda' | 'caminar' | 'quedarse' | 'tiendaSeguir' | 'sale', TextoOpcion> = {
  tienda: { texto: 'Mandarlo a la tienda por algo concreto', detalle: 'Se va. Vuelve con bolsa y con más preguntas.' },
  caminar: { texto: 'Proponerle salir a caminar o a comer', detalle: 'Te lo llevas, y el otro sale por detrás.' },
  quedarse: { texto: 'Dejarlo quedarse y aguantar', detalle: 'Ronda el cuarto. El otro sigue escondido ahí.' },
  tiendaSeguir: { texto: 'Mandarlo a la tienda y seguir con el otro', detalle: 'La jugada más cruel. Cuando vuelva, tendrá que tocar.' },
  sale: { texto: 'Que el otro salga ahora', detalle: 'Unos segundos en el pasillo: se cruzan o no.' },
};

export const CRUCE = {
  visto: '{n} y {p} se topan en el pasillo. Se miran un segundo eterno. {n} lo entiende todo.',
  libre: '{p} sale sin hacer ruido. {n} no se enteró de nada; solo le quedó la intriga.',
  vuelveBolsa: '{n} regresa con la bolsa de la tienda. Te mira más de la cuenta. «¿Qué hiciste mientras?»',
  caminar: 'Salen a caminar. Cuando vuelven, el cuarto está vacío y huele a nada.',
  ronda: '{n} se queda en el cuarto, abriendo cajones sin buscar nada. {p} no respira.',
  encuentra: '{n} abre el clóset. Ahí está {p}.',
} as const;

/* ---------- el cuerpo ---------- */

export const NOMBRE_ERROR: Record<'botones' | 'costura' | 'falta' | 'ajena', string> = {
  botones: 'Botones cruzados',
  costura: 'La blusa al revés',
  falta: 'Te falta una pieza',
  ajena: 'Una prenda que no es tuya',
};

/** Lo que nota él al mirarte. */
export const MIRADA_EL = {
  olor: '{n} se acerca para besarte y se detiene en tu cuello. Respira dos veces.',
  manchas: '{n} te mira una mancha en la piel. Frunce la boca y no dice nada.',
  botones: '{n} alarga la mano y te abotona bien, sin decir nada. Ese gesto tranquilo duele más que un grito.',
  costura: '{n} te mira la blusa. «Traes la costura por fuera.»',
  falta: '{n} te mira de arriba abajo. Algo te falta y los dos lo saben.',
  ajena: '{n} te toca la manga. «¿Y esto? No te queda.»',
  sudor: '{n} te ve sudada. «¿Corriste o qué?»',
} as const;

export interface ModoVestir {
  ico: string;
  texto: string;
  detalle: string;
  min: number;
}

export const MODOS_VESTIR: Record<'despacio' | 'rapido' | 'ayuda' | 'prendaSuya' | 'ropaOtro', ModoVestir> = {
  despacio: { ico: '🪞', texto: 'Vestirte despacio frente al espejo', detalle: 'Impecable, pero tardas y él espera.', min: 10 },
  rapido: { ico: '⚡', texto: 'Ponerte lo primero que encuentres', detalle: 'Rápido, con errores a la vista.', min: 2 },
  ayuda: { ico: '🤲', texto: 'Pedirle al otro que te abotone', detalle: 'Más rápido y más íntimo. Él se queda con la imagen.', min: 4 },
  prendaSuya: { ico: '👕', texto: 'Ponerte una prenda suya y taparla con la tuya', detalle: 'Calor. Se nota la talla.', min: 4 },
  ropaOtro: { ico: '🧥', texto: 'Salir con su ropa y decir que es tuya', detalle: 'Delator si la talla no coincide.', min: 2 },
};

export const PRENDAS: readonly string[] = ['Calzones', 'Brasier', 'Falda', 'Blusa', 'Zapatos'];

export const VESTIR_NOTA = {
  despacio: 'Te vistes frente al espejo, botón por botón. Impecable.',
  rapido: 'Te pones lo que encuentras, a tirones.',
  ayuda: '{p} te abotona la blusa despacio, con los dedos todavía calientes. Se queda mirándote.',
  prendaSuya: 'Te pones su playera debajo de la tuya. Huele a él.',
  ropaOtro: 'Sales con su sudadera puesta. «Es mía», ensayas.',
  sinEspejo: 'Aquí no hay espejo que sirva. Los errores los vas a ver después, cuando ya no se puedan corregir.',
  corregido: 'Te corriges frente al espejo.',
  calle: 'Afuera se te nota: {e}.',
} as const;

/* ---------- el baño ---------- */

export const BANO: Record<'pestillo' | 'ducha' | 'hueco' | 'entreabierta' | 'decir', TextoOpcion> = {
  pestillo: { texto: 'Echar el pestillo', detalle: 'Nadie entra. Él sabe que está echado y pregunta por qué.' },
  ducha: { texto: 'Abrir la regadera para el ruido', detalle: 'Tapa los jadeos y sube el vapor. Tarda en calentar.' },
  hueco: { texto: 'Limpiar un hueco en el espejo', detalle: 'Te ves. El hueco se nota desde afuera.' },
  entreabierta: { texto: 'Dejar la puerta entreabierta', detalle: 'Oyes lo que pasa, pero cualquiera entra.' },
  decir: { texto: 'Decir por la puerta que estás en el baño', detalle: 'Compra minutos y sube la intriga.' },
};

export const BANO_NOTA = {
  pestillo: 'El pestillo se echa con un golpe seco. La puerta deja de ceder.',
  quitar: 'Quitas el pestillo.',
  ducha: 'Abres la regadera. El agua tarda en calentar y luego el vapor lo llena todo.',
  cerrarDucha: 'Cierras la regadera. Se oye todo otra vez.',
  hueco: 'Pasas la mano por el espejo empañado y te ves: la cara roja, el pelo mojado.',
  entreabierta: 'Dejas la puerta entreabierta. Se oye el pasillo.',
  cerrar: 'Cierras la puerta.',
  decir: '«¡Estoy en el baño!» Del otro lado, un silencio que pregunta.',
  espejo: '{n} sale del pasillo y mira el espejo empañado antes que a ti.',
  preguntaPestillo: '{n} prueba la manija. «¿Por qué le echas seguro?»',
} as const;

/* ---------- el ascensor ---------- */

export const ASCENSOR = {
  titulo: '🛗 El ascensor',
  entra: 'Las puertas se cierran. Quedan unos segundos antes del siguiente piso.',
  camara: 'La luz roja de la cámara parpadea en la esquina.',
  llaman: 'Alguien llamó desde otro piso. El ascensor frena.',
  abren: 'Las puertas se abren. Hay gente.',
  recomponte: '¡Recomponte!',
  llega: 'Las puertas se abren en tu piso. El pasillo queda a la vista.',
  vistos: 'Te vieron. {t} se queda con la imagen.',
  nadie: 'Nadie se enteró.',
  tapada: 'La cámara quedó tapada. Un hueco de minutos sin imagen.',
} as const;

export const ASCENSOR_OPCIONES: Record<'acercarte' | 'parada' | 'tapar' | 'cabeza' | 'escalera' | 'ultimo', TextoOpcion> = {
  acercarte: { texto: 'Acercarte', detalle: 'Le metes la mano por debajo de la camisa.' },
  parada: { texto: 'Apretar el botón de parada', detalle: 'Ganas tiempo. Se sabe que alguien lo detuvo.' },
  tapar: { texto: 'Tapar la cámara', detalle: 'Sin registro, pero la cámara se ve tapada.' },
  cabeza: { texto: 'Bajar la cabeza y fingir', detalle: 'Nadie se entera. El encuentro se corta.' },
  escalera: { texto: 'Bajarte un piso antes', detalle: 'Sin cruces. Se pierde el momento.' },
  ultimo: { texto: 'Subir hasta el último piso', detalle: 'Trayecto largo y sin paradas. Luego hay que bajar.' },
};

/** Lo que pasa en el ascensor, de menos a más. */
export const ASCENSOR_LINEAS: readonly string[] = [
  'Le jalas la corbata y le comes la boca contra el espejo.',
  'Te mete la mano bajo la falda. Estás empapada y él lo nota.',
  'Le bajas el cierre y se la agarras. Está dura y caliente. «Aquí no…» «Aquí sí.»',
  'Te sube contra la pared, se te mete despacio y se queda quieto. «Ah… rápido, rápido.»',
];
