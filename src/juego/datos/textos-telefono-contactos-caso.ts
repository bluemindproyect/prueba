import type { Rol } from './datos-lugares-personas-y-tiempos';

/**
 * Textos del teléfono: el chat con él, la galería, la lista de contactos, el sicario, el tablero
 * de él (el caso), la red de chismes y el menú de coartadas. Sin lógica.
 * `{n}` es él, `{p}` el otro, `{c}` el contacto.
 */

/* ---------- la burbuja y el chat ---------- */

export const NOMBRE_ANIMO = { azul: 'Confía', verde: 'Tierno', ambar: 'Duda', naranja: 'Celos', rojo: 'Rabia', gris: 'Triste' } as const;
export const COLOR_ANIMO = { azul: '#4f8fe0', verde: '#45b36b', ambar: '#e0a23a', naranja: '#e86a2a', rojo: '#d8323c', gris: '#8a8a96' } as const;

/** Los mensajes que puedes mandar sin escribir. */
export const PREDEFINIDOS: readonly { id: string; texto: string; tono: 'carino' | 'corto' | 'mentira' }[] = [
  { id: 'carino', texto: 'Te extraño, amor ❤️', tono: 'carino' },
  { id: 'casa', texto: 'Ya casi llego, ando cerca', tono: 'mentira' },
  { id: 'ocupada', texto: 'Ando ocupada, al rato te marco', tono: 'corto' },
  { id: 'amiga', texto: 'Estoy con una amiga, todo bien', tono: 'mentira' },
  { id: 'beso', texto: 'Un beso 😘', tono: 'carino' },
];

export const CAMARA = {
  frontal: { ico: '🤳', texto: 'Selfie frontal', detalle: 'Solo tu cara. Segura, pero puede pedir más.' },
  conOtro: { ico: '📸', texto: 'Selfie con el otro al fondo', detalle: 'Lo rompe todo.' },
  sabana: { ico: '🛏️', texto: 'Foto de la sábana', detalle: 'Ambigua: puede leerla como que estás en casa.' },
  techo: { ico: '💡', texto: 'Foto del techo', detalle: 'Ambigua. No dice nada… o dice mucho.' },
  nada: { ico: '🤐', texto: 'No mandar nada', detalle: 'Él escribe solo. El silencio también habla.' },
} as const;

/** Lo que contesta él. */
export const RESPUESTAS = {
  amor: ['Qué bonita estás 😍 Te amo.', 'Me alegraste el día, amor.', 'Eres lo mejor que me ha pasado.'],
  salir: ['¿Y si salimos al rato? Te invito a cenar.', 'Ponte guapa, te llevo por unos tacos.'],
  viene: ['¿Sabes qué? Ya me voy para allá.', 'Aguántame, ya voy contigo.'],
  pideMas: ['¿Y una de cuerpo completo? 😏', '¿Dónde estás? Mándame otra.'],
  dano: ['¿Quién es ese?', '¿Dónde estás?', 'Contéstame.', 'No me hagas esto.', 'Te estoy viendo, ¿eh? Explícame.'],
  ambigua: ['¿Estás en casa?', 'Mmm… ¿y eso?', '¿Ya te vas a dormir?'],
  corto: ['Ok.', 'Va.', 'Bueno.'],
  reclamo: ['Me dejaste en visto {k} veces hoy.', '¿Por qué no me contestabas?', 'Te escribí y nada. ¿Qué pasó?'],
  encolados: '{k} mensajes de {n} llegan todos juntos.',
  bateria: '🔋 Sin batería. Los mensajes se quedan en fila.',
  silencio: 'No le contestas. Él sigue escribiendo solo.',
} as const;

/** Lo que te escribe según cómo está. */
export const MENSAJES_EL: Record<'azul' | 'verde' | 'ambar' | 'naranja' | 'rojo' | 'gris', readonly string[]> = {
  azul: ['¿Qué haces, amor?', 'Te extraño un chingo.', '¿Comiste?'],
  verde: ['Pensé en ti todo el día 🥹', 'Hoy te traigo algo rico.', 'Te amo, ¿sabías?'],
  ambar: ['¿Dónde andas?', '¿Todo bien? Andas rara.', '¿Con quién estás?'],
  naranja: ['¿Con quién estás? Dime la verdad.', 'Te vi en línea y no me contestas.', '¿Por qué tardas tanto?'],
  rojo: ['CONTÉSTAME.', '¿Dónde chingados estás?', 'No me vengas con mamadas.'],
  gris: ['Ya no sé qué hacer.', '¿Todavía me quieres?', 'Te espero despierto.'],
};

/** Lo que suelta el otro de Daniel cuando él contesta con amor (y tú en pleno acto). */
export const DESPRECIOS_OTRO: readonly string[] = [
  '«¿Te escribe «te amo» ahorita? Pobre güey.» Te la mete más hondo, riéndose.',
  '«Dile que también lo quieres.» Te aprieta las nalgas mientras lees.',
  '«Ese pendejo no sabe ni dónde estás parada.» Te muerde el cuello.',
];

export const NOMBRE_FOTO: Record<'frontal' | 'conOtro' | 'sabana' | 'techo' | 'pared' | 'pulsera' | 'casa' | 'demanda', string> = {
  frontal: 'Selfie',
  conOtro: 'Selfie con alguien',
  sabana: 'Sábana',
  techo: 'Techo',
  pared: 'Pared',
  pulsera: 'Pulsera del gym',
  casa: 'La casa vacía',
  demanda: 'Foto para un contacto',
};

export const GALERIA = {
  borrar: 'La borras. Se va a la papelera.',
  ocultar: 'La mueves al álbum oculto.',
  fondo: 'Pones una foto tuya de fondo. Tapa la última… no las demás.',
  rafaga: 'Te sacas tres fotos seguidas. La buena queda enterrada.',
  vaciar: 'Vacías la papelera. Ya no hay vuelta atrás.',
  restaurar: 'La sacas de la papelera.',
  revisa: '{n} agarra tu teléfono y desliza la galería sin pedir permiso.',
  encuentra: '{n} abre una foto. Ve la hora y el lugar en los datos.',
  sabana: '{n} se queda viendo la sábana. «Esa no es nuestra sábana.»',
  nada: '{n} desliza, desliza… y te devuelve el teléfono. No encontró nada.',
} as const;

/* ---------- contactos ---------- */

export const BIO_TESTIGO: Record<string, string> = {
  gym: 'Entrena a la misma hora que tú. Se sabe los horarios de todos.',
  trabajo: 'Trabaja con él. Nunca se pierde un chisme de la oficina.',
  hotel: 'Anda seguido por el hotel. Reconoce caras.',
  casa: 'Vive cerca. Ve quién entra y quién sale.',
  otro: 'Te vio. Eso es todo lo que importa.',
};

export const NOMBRES_ROOMMATES: readonly string[] = ['Memo', 'Karla', 'Pato', 'Dani', 'Rocío', 'Chuy'];
export const BIO_ROOMMATE = 'Vive con {p}. Te vio entrar y salir. Su versión pesa más que la tuya.';

/** La amiga que solo vive en tu teléfono (no sale en el mapa). */
export const AMIGA = { id: 'amiga', nombre: 'Vale', bio: 'Tu amiga de siempre. Te cubre si se lo pides bonito, pero lleva la cuenta.', piel: '#e8b48f', pelo: '#5a2a1a' } as const;

export const BIO_CONOCIDO: Partial<Record<Rol, string>> = {
  hermano: 'El hermano de {n}. Lo quiere como a nadie.',
  amigo: 'El mejor amigo de {n}. Lo cuida como perro.',
  companero: 'Trabaja con {n}. Callado, pero ve todo.',
  tuamigo: 'Tu mejor amigo. Te presta lo que sea.',
  ex: 'Tu ex. Todavía te contesta en dos segundos.',
};

export const NOMBRE_DEMANDA = { foto: 'Una foto', favor: 'Un favor', dinero: 'Dinero', beso: 'Un beso', noche: 'Una noche' } as const;
export const FRASE_DEMANDA: Record<'foto' | 'favor' | 'dinero' | 'beso' | 'noche', readonly string[]> = {
  foto: ['«Mándame una foto, de esas que no le mandas a él.»', '«Una foto y me olvido de lo que vi.»'],
  favor: ['«Necesito que me hagas un paro. Hoy.»', '«Llévame a un lado. Tú sabes que me debes.»'],
  dinero: ['«Ando corto. Con {m} me quedo callado.»', '«{m} y ni me acuerdo de nada.»'],
  beso: ['«Un beso. Uno nomás. Aquí.»', '«Dame un beso y estamos a mano.»'],
  noche: ['«Una noche conmigo. Completa.»', '«Quiero lo mismo que le diste a él. Una noche.»'],
};

export const RESPUESTAS_CONTACTO = {
  cumplir: 'Cumples. {c} sonríe y te da más tiempo. La próxima va a pedir más.',
  foto: 'Le mandas la foto. Ahora vive en su galería.',
  mentira: '«No sé de qué hablas.» {c} lo piensa.',
  mentiraMal: '«¿Me crees pendejo? Yo te vi.» {c} te tiene menos paciencia.',
  favor: 'Le recuerdas lo que te debe. {c} aprieta los dientes y te da más tiempo.',
  favorNo: '{c} ya no te debe nada que valga.',
  ignorar: 'Lo archivas. El reloj de {c} sigue corriendo.',
  congelado: 'Cumples, pero ya no sirve de nada: el sicario ya tiene su nombre.',
  candado: '{c} ya habló. Lo que sabe va en camino a {n}.',
  prestar: '{c} te presta {m}. «Me lo pagas cuando puedas.»',
  noPresta: '{c} no te puede prestar tanto.',
} as const;

/** Mentiras predefinidas a un testigo. */
export const MENTIRAS_CONTACTO: readonly { id: string; texto: string; cuadra: string }[] = [
  { id: 'primo', texto: '«Era mi primo.»', cuadra: 'familia' },
  { id: 'nada', texto: '«No pasó nada, viste mal.»', cuadra: 'nada' },
  { id: 'trabajo', texto: '«Era por trabajo.»', cuadra: 'trabajo' },
];

/* ---------- el sicario ---------- */

export const SICARIO = {
  id: 'sicario',
  nombre: 'R.',
  bio: 'Un número que te pasó alguien. No pregunta, cobra.',
  cargo: 'Servicios R. S.A.',
  asignado: 'Le das un nombre. R. contesta con un solo «ok».',
  ejecutado: 'El renglón de {c} se apaga. Su mono se queda sonriendo en gris.',
  cancelado: 'Cancelas. R. te regresa la mitad y no dice nada más.',
  sinDinero: 'No te alcanza.',
  favor: 'R. acepta un favor en lugar de dinero. Ahora te tiene en su lista.',
  ausencia: '¿Has sabido algo de {p}? No contesta desde ayer.',
  sinPrueba: '{n} se queda con lo que le contaron, pero ya nadie lo puede confirmar.',
  /** el renglón de él en la lista de objetivos */
  aEl: 'A {n}',
  aElDetalle: 'Su chat se queda donde está. Apagado.',
} as const;

/* ---------- el caso (tablero de él) ---------- */

export const ICONO_EVIDENCIA = { boleto: '🧾', rastro: '🧺', foto: '🖼️', testimonio: '🗣️', hora: '⏰', cruce: '👁️', falsa: '📅', prenda: '👙' } as const;
export const NOMBRE_EVIDENCIA = { boleto: 'Boleto', rastro: 'Rastro', foto: 'Foto', testimonio: 'Testimonio', hora: 'Hora contradicha', cruce: 'Cruce', falsa: 'Coartada', prenda: 'Prenda' } as const;
export const PESO_EVIDENCIA = { boleto: 12, rastro: 10, foto: 20, testimonio: 25, hora: 15, cruce: 30, falsa: -12, prenda: 15 } as const;

export const UMBRALES_CASO: readonly { desde: number; nombre: string; texto: string }[] = [
  { desde: 25, nombre: 'Sospecha', texto: '{n} empieza a juntar cosas.' },
  { desde: 50, nombre: 'Duda sostenida', texto: '{n} te va a preguntar algo todos los días.' },
  { desde: 75, nombre: 'Casi', texto: '{n} vigila la puerta.' },
  { desde: 100, nombre: 'Caso cerrado', texto: '{n} tiene todo. Te va a confrontar.' },
];

export const PREGUNTAS_DIARIAS: readonly string[] = ['¿Dónde estuviste ayer en la tarde?', '¿Qué es ese cargo de la tarjeta?', '¿Quién te escribe tanto?', '¿Por qué llegaste tan tarde?'];

export const CASO = {
  romper: 'Rompes la prueba. Una ficha menos en su tablero.',
  falsa: 'Metes tu coartada: el plan compartido justifica el lugar.',
  comprar: 'Le pagas a {c} para que se retracte. Lo hace, a regañadientes.',
  enfria: 'Pasaron tres días sin nada nuevo. {n} se enfría un poco.',
  confronta: '{n} pone todo sobre la mesa: los boletos, las fotos, las horas. «Explícamelo.»',
  coartadaBien: 'Tienes cada coartada lista. {n} se queda sin piso y te pide perdón.',
  coartadaMal: 'Tus coartadas no alcanzan. {n} lo sabe todo.',
  contradice: 'Le llegaron dos versiones distintas del mismo rato. Ya no sabe a quién creer.',
} as const;

/* ---------- la red de chismes ---------- */

export const RED = {
  adorno: 'Dicen que te vieron con alguien por ahí…',
  llega: 'A {n} le llega un chisme: {t}',
  sembrar: 'Siembras tu versión con {c}. Va a viajar antes que la otra.',
  comprar: 'Le pagas a {c} para que no lo pase. La cadena se corta ahí.',
  acelerar: 'Le pides a {c} que se lo cuente ya. Tú decides cuándo.',
  muere: 'El chisme se murió con {c}.',
  retiene: '{c} se lo guarda. Te quiere demasiado para contarlo.',
} as const;

/* ---------- coartadas ---------- */

export interface Coartada {
  id: string;
  /** a quién se le pide: el contacto 'amiga' o un rol de persona */
  requiere: readonly (Rol | 'amiga')[];
  ico: string;
  texto: string;
  detalle: string;
  efecto: { confianza?: number; sospecha?: number; tramo?: number; fuera?: boolean };
  recargaH: number;
}

export const COARTADAS: readonly Coartada[] = [
  { id: 'fotoAmiga', requiere: ['amiga'], ico: '🤳', texto: '«Mándame una foto tuya»', detalle: 'Se la reenvías a {n} y cree que estás con ella.', efecto: { confianza: 10, sospecha: -8 }, recargaH: 4 },
  { id: 'cubreSalida', requiere: ['amiga'], ico: '🙋‍♀️', texto: '«Di que estoy contigo»', detalle: 'Cubre la salida entera.', efecto: { sospecha: -14, confianza: 6 }, recargaH: 8 },
  { id: 'escribele', requiere: ['amiga'], ico: '💬', texto: '«Escríbele tú primero»', detalle: 'Él se queda tranquilo sin que tú hables.', efecto: { confianza: 8 }, recargaH: 6 },
  { id: 'distraelo', requiere: ['hermano'], ico: '🧠', texto: '«Distráelo»', detalle: 'Lo entretiene con algo importante y te deja el hueco.', efecto: { tramo: 40, sospecha: -6 }, recargaH: 6 },
  { id: 'partido', requiere: ['hermano'], ico: '⚽', texto: '«Invítalo a ver el partido»', detalle: 'Se lo lleva fuera de la casa.', efecto: { tramo: 90, fuera: true }, recargaH: 12 },
  { id: 'cuentale', requiere: ['hermano'], ico: '📞', texto: '«Dile que te cuente algo»', detalle: 'Lo engancha al teléfono y deja de ver la hora.', efecto: { tramo: 25 }, recargaH: 3 },
  { id: 'checa', requiere: ['companero'], ico: '🪪', texto: '«Checa por mí»', detalle: 'El registro queda limpio.', efecto: { sospecha: -10 }, recargaH: 24 },
  { id: 'junta', requiere: ['companero'], ico: '📋', texto: '«Di que sigo en la junta»', detalle: 'Justifica la ausencia en horario laboral.', efecto: { sospecha: -12 }, recargaH: 24 },
];

export const COBROS: Record<'amiga' | 'hermano' | 'companero', { texto: string; meta?: number; detalle: string }> = {
  amiga: { texto: '«Me debes tres. Quiero una noche de fiesta contigo, y pagas tú.»', detalle: 'Una salida de noche con ella, pagada por ti.' },
  hermano: { texto: '«Van tres. Ahora me toca a mí: hazme venir tres veces.»', meta: 3, detalle: 'Un encuentro con meta: que se venga tres veces.' },
  companero: { texto: '«Tres favores. Vente a mi casa hoy y quédate hasta tarde.»', detalle: 'Ir a su casa y quedarte hasta tarde.' },
};

export const COARTADA_NOTA = {
  usada: '{c} te cubre. Le debes un favor más.',
  debil: 'Ya la usaste hace nada. Funciona a medias.',
  bloqueado: '{c} no te va a cubrir hasta que le pagues lo que le debes.',
  cobro: '{c} viene a cobrar.',
  negado: 'Le dices que no a {c}. Su lealtad se cae y ya no te cubre.',
  pagado: 'Le pagas a {c}. Estamos a mano.',
  metaBien: 'Se vino {k} veces. {c} queda servido: estás a mano.',
  metaMal: 'Se vino {k} de {m}. «Esto no cuenta completo.»',
  hermanoListo: '{c} te espera en su cuarto. Ya sabes a qué.',
  companeroListo: 'Quedaste de ir a casa de {c} hoy en la noche.',
  amigaListo: 'Salen de fiesta. Pagas tú.',
} as const;
