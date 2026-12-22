/**
 * Textos de la pantalla de los sistemas: el medallón de él, el teléfono y sus apps, la puerta,
 * la confrontación, la lencería en el dock y el momento con él. Sin lógica.
 * `{n}` es él, `{p}` el otro, `{c}` el contacto.
 */

export const CONFRONTACION = {
  titulo: '⚖️ Te confronta',
  texto: '{n} pone todo sobre la mesa: los boletos, las fotos, las horas. «Explícamelo.»',
  coartada: { texto: 'Sacar tus coartadas', detalle: 'Si tienes al menos una lista y no está seguro del todo, se cae su caso.' },
  negar: { texto: 'Negarlo todo', detalle: 'Se enfurece. Nada se borra.' },
  llorar: { texto: 'Llorar', detalle: 'Le baja un poco. Se le quiebra algo.' },
  nego: 'Lo niegas todo. {n} golpea la mesa y se encierra en el baño.',
  lloro: 'Lloras. {n} se queda parado sin saber qué hacer, y al final te abraza.',
  entra: '{n} entra al cuarto.',
} as const;

export const HUD = {
  medallon: 'Dónde está {n}',
  quedan: 'le quedan {m} min',
  sinMedallon: '{n} no está',
  fijo: 'Siempre igual',
  telefono: 'Tu teléfono',
  bateria: 'Batería',
  sinBateria: 'Sin batería',
  cargando: 'Cargando aquí',
  cargar: '🔌 Dejarlo cargando aquí',
  desconectar: '🔌 Desconectarlo',
  cerrar: 'Cerrar',
  nadaAun: 'Nada todavía.',
} as const;

export type AppTelefono = 'chat' | 'contactos' | 'galeria' | 'banco' | 'calendario' | 'caso';
export const APPS: Record<AppTelefono, { ico: string; nombre: string }> = {
  chat: { ico: '💬', nombre: 'Chat' },
  contactos: { ico: '👥', nombre: 'Contactos' },
  galeria: { ico: '🖼️', nombre: 'Galería' },
  banco: { ico: '💳', nombre: 'Banco' },
  calendario: { ico: '📅', nombre: 'Calendario' },
  caso: { ico: '🔎', nombre: 'Su caso' },
};

export const CHAT = {
  titulo: '{n}',
  noContestar: '🤐 No contestar',
  camara: 'Mandarle una foto',
  visto: 'Visto',
  sinMensajes: 'No te ha escrito.',
} as const;

export const CONTACTOS_UI = {
  vacio: 'Todavía no tienes contactos.',
  lealtad: 'Lealtad',
  vio: 'Vio: {a} con {p}',
  pide: 'Pide: {d}',
  cumplir: 'Darle lo que pide',
  mentir: 'Mentirle',
  favor: 'Cobrarle un favor',
  archivar: 'Archivar',
  coartadas: 'Coartadas',
  favoresDebes: 'Le debes {k} de 3',
  bloqueado: 'No te cubre',
  recarga: 'recargando',
  prestamo: 'Pedirle prestado ${m}',
  sicario: 'Contratar contra {c} · ${m}',
  sicarioActivo: 'El sicario va por {c}',
  cancelarSicario: 'Cancelarlo (devuelve la mitad)',
  muerto: '✝ Ya no está',
  candado: '🔒 Ya habló',
} as const;

export const GALERIA_UI = {
  vacia: 'No hay fotos.',
  galeria: 'Galería',
  oculto: 'Ocultas',
  papelera: 'Papelera',
  borrar: 'Borrar',
  ocultar: 'Ocultar',
  restaurar: 'Restaurar',
  vaciar: 'Vaciar papelera',
  fondo: 'Ponerte de fondo con él',
} as const;

export const BANCO_UI = {
  tarjeta: 'Tarjeta compartida',
  efectivo: 'Tu efectivo',
  disponible: '${s} de ${l}',
  boletos: 'Boletos',
  justificar: 'Contárselo',
  transferir: 'Transferirle',
  justificado: '✓ contado',
  deudas: 'Deudas',
  sinDeudas: 'No le debes a nadie.',
  pagarTodo: 'Pagar todo',
  pagarIntereses: 'Solo intereses',
  conFavores: 'Pagar con {k} favores',
  lenceria: 'Lencería',
  reponer: 'Reponer el {c} · $350',
} as const;

export const CALENDARIO_UI = {
  nuevo: 'Nuevo plan',
  con: 'Con',
  donde: 'Dónde',
  cuando: 'A las',
  dura: 'Dura',
  tipo: 'Tipo',
  crear: 'Apuntarlo',
  sinPlanes: 'No hay planes.',
  nadie: 'Nadie (solo tú)',
  cancelar: 'Cancelar',
  estado: { pendiente: 'Pendiente', abierto: 'Ahora', cumplido: 'Cumplido', fallado: 'Fallado', cancelado: 'Cancelado' },
} as const;

export const CASO_UI = {
  certeza: 'Qué tan seguro está',
  fichas: 'Lo que tiene',
  sinFichas: 'No tiene nada todavía.',
  rota: 'rota',
  rumores: 'Chismes que viajan',
  sinRumores: 'Ningún chisme en camino.',
  comprar: 'Comprar a quien lo trae',
  acelerar: 'Que se lo cuente ya',
  cierre: 'Provocar el cierre',
  cierreDetalle: 'Con una coartada lista y su certeza bajo 75, se le cae el caso.',
} as const;

export const PUERTA_UI = {
  titulo: '🚪 {n} está tocando',
  anillo: 'Paciencia',
  escalon: ['Toca', 'Golpea', 'Forcejea', 'Te llama', 'Cerrajero'],
} as const;

/** El acto con él (para el rastro del otro). */
export const CON_EL = {
  lugar: 'Con {n}',
  /** título de la pantalla de cómo terminó, en el acto con él */
  titulo: { completo: 'Con {n}', parado: 'Lo dejaste a medias', visto: 'Con {n}' },
} as const;

/** Menús que salen como situación: vestirte, el baño, la lencería. */
export const MENUS = {
  vestir: '👗 Vestirte',
  conEspejo: 'Aquí hay espejo: lo que quede mal lo vas a ver.',
  sinEspejo: 'Aquí no hay espejo.',
  bano: '🚿 El baño',
  vapor: 'Vapor {v}%',
  duchaAbierta: ' · la regadera está abierta',
  puertaEntreabierta: ' · la puerta entreabierta',
  quitarPestillo: 'Quitar el pestillo',
  cerrarDucha: 'Cerrar la regadera',
  cerrarPuerta: 'Cerrar la puerta',
  nada: 'Nada',
  lenceria: '👙 ¿Cuál te pones?',
  lenceriaTexto: 'Lo que tienes en el cajón y lo que dejaste aquí.',
  limpia: 'Limpia',
  manchada: 'Mancha {m}%',
  tiradaAqui: 'la dejaste aquí',
} as const;

/** Botones sueltos que faltaban en el teléfono. */
export const EXTRA_TEL = {
  rafaga: '📸 Ráfaga contra la pared',
  romper: 'Romperla',
  retirar: 'Que lo retire',
  version: 'Contarle tu versión a {n}',
  refinanciar: 'Pedirle a {c} para pagar',
  salidasEl: 'Lo de {n} (hoy y mañana)',
  sinSalidas: 'No sale a ningún lado.',
} as const;

/** El acto en el mismo cuarto: el panel de abajo (sin reloj; termina él cada vez que cruza el límite). */
export const ACTO_EN_ESCENA = {
  panel: 'El momento',
  excitacion: 'Lo cerca que está él',
  limite: 'Aquí termina él',
  veces: 'Terminó {k} veces',
  sostener: 'Mantén apretado',
  apretando: 'No pares…',
  sostenerDetalle: 'sube mientras lo sostienes; al cruzar la línea, se viene',
  terminar: 'Terminar',
  parar: 'Parar',
  pararDetalle: 'lo escondes',
  seguir: 'Seguir',
  seguirDetalle: 'él los ve',
  yaNo: 'ya no sigues',
  seFue: 'Se fue',
  loVio: 'Lo vio',
  arrodillarte: '🙇 Arrodillarte',
  levantarte: '⬆ Levantarte',
  intensidad: 'Intensidad',
  rayosX: '☢ Rayos X',
  acercar: '🎥 De cerca',
  acercarDetalle: 'la cámara encima de los dos',
  detalle: '🔍 Detalle',
  detalleDetalle: 'la entrada de cerca',
  etiquetaDetalle: 'La entrada de cerca',
  rayosXDetalle: 'ver por dentro',
  suVista: '👁 Su vista',
  suVistaDetalle: 'lo que ve él',
  cerrarVista: 'Cerrar su vista',
  etiquetaRayos: 'RAYOS X',
  etiquetaBoca: 'SU BOCA',
  etiquetaVista: 'LO QUE VE ÉL',
  deOtro: 'lo blanco es de {p}',
  postura: 'Postura',
  ritmo: 'Ritmo',
  medidorEl: 'él',
  medidorElla: 'tú',
  excitacionElla: 'Lo cerca que estás tú',
  vecesElla: 'Te viniste {k} veces',
  loVioChip: '😳 {n} lo vio',
  queHaces: '¿Qué le dices?',
} as const;

/** Las posturas del momento: icono y nombre del botón. Las poses viven en `ajustes.json` → `actos.momento.posturas`. */
export const NOMBRE_POSTURA = {
  perrito: ['🐾', 'Perrito'],
  misionero: ['🛏️', 'Misionero'],
  piernas: ['🦵', 'Piernas arriba'],
  encima: ['🏇', 'Tú encima'],
  reves: ['🔄', 'Al revés'],
  agachada: ['🍑', 'Agachada'],
  sentada: ['🪑', 'En sus piernas'],
  cargada: ['💪', 'Cargada'],
} as const;

/** La tarjeta de cómo terminó (se va sola). */
export const FIN_TOAST = { cerrar: 'Cerrar' } as const;
