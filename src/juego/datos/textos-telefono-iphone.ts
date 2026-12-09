/**
 * Textos del teléfono con pantalla de inicio: las apps, el widget de él, el teclado, la cámara,
 * los ajustes y el calendario con sus salidas. Lo que ya existía (chat, contactos, banco, caso)
 * sigue en `textos-pantalla-sistemas.ts` y `textos-telefono-contactos-caso.ts`.
 */

export type AppId = 'mensajes' | 'llamar' | 'contactos' | 'fotos' | 'camara' | 'cartera' | 'calendario' | 'caso' | 'mochila' | 'tienda' | 'taxi' | 'ajustes';

/** Cada app: su nombre bajo el icono y los dos colores del degradado (el dibujo está en `ui/telefono/iconos.tsx`). */
export const APPS_TEL: Record<AppId, { nombre: string; de: string; a: string }> = {
  mensajes: { nombre: 'Mensajes', de: '#6cf08a', a: '#16a63c' },
  llamar: { nombre: 'Teléfono', de: '#5fe07e', a: '#139a3a' },
  contactos: { nombre: 'Contactos', de: '#ffb36b', a: '#e8642a' },
  fotos: { nombre: 'Fotos', de: '#ffd36e', a: '#ff5e7e' },
  camara: { nombre: 'Cámara', de: '#8d939e', a: '#3b3f47' },
  cartera: { nombre: 'Cartera', de: '#3a3a42', a: '#0c0c10' },
  calendario: { nombre: 'Calendario', de: '#ffffff', a: '#eceef2' },
  caso: { nombre: 'Su caso', de: '#ff7a6b', a: '#b8202a' },
  mochila: { nombre: 'Mochila', de: '#c99a62', a: '#6e4520' },
  tienda: { nombre: 'Tienda', de: '#ff9ec0', a: '#d6336c' },
  taxi: { nombre: 'Taxi', de: '#ffe066', a: '#f0a500' },
  ajustes: { nombre: 'Ajustes', de: '#b4b9c2', a: '#5f646e' },
};

/** Lo que va en la cuadrícula y lo que va en la barra de abajo. */
export const INICIO: readonly AppId[] = ['contactos', 'calendario', 'cartera', 'caso', 'mochila', 'tienda', 'taxi', 'ajustes'];
export const DOCK: readonly AppId[] = ['llamar', 'mensajes', 'camara', 'fotos'];

export const TEL = {
  inicio: 'Inicio',
  atras: '‹ Atrás',
  cerrar: 'Cerrar el teléfono',
  barra: 'Volver al inicio',
  apagado: 'Sin batería',
  apagadoTexto: 'La pantalla no prende. Hay que cargarlo.',
  lejos: 'Tu teléfono no está aquí',
  lejosTexto: 'Lo dejaste cargando en otro lado.',
  cargando: 'Cargando',
} as const;

/** El widget de él en la pantalla de inicio. */
export const WIDGET = {
  titulo: '{n} ahora',
  fuera: '{n} ya no está',
  encerrado: '{n} está encerrado',
  quedan: 'le quedan {m} min',
  minutos: 'min',
  fijo: 'siempre igual',
  ganar: 'Ganar tiempo',
  usado: 'ya lo usaste {k} {v}',
  vez: 'vez',
  veces: 'veces',
} as const;

/** La app de mensajes. */
export const MENSAJES_UI = {
  titulo: 'Mensajes',
  vacio: 'No hay conversaciones.',
  vacioChat: 'Nada todavía.',
  ultima: 'últ. vez {f}',
  enLinea: 'en línea',
  apagado: 'sin batería: no le llegan',
  verFicha: 'Ver ficha',
  sinPalabras: 'No hay nada que contestarle.',
  releer: 'Releer el hilo',
  escribirle: 'Escribirle de todos modos',
  queja: 'Contestarle',
  foto: 'Foto',
  noContestar: 'No contestar',
  semana: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
  hoy: 'Hoy',
  ayer: 'Ayer',
  dia: 'Día {d}',
} as const;

/** La app del teléfono: el teclado y los fijos. */
export const LLAMAR_UI = {
  teclado: 'Teclado',
  fijos: 'Favoritos',
  llamar: 'Llamar',
  borrar: 'Borrar',
  enLlamada: 'En llamada',
  quien: 'Él',
  otro: 'Otra persona',
  confirmaTexto: '{p} · {c} · {t}',
  dias: '{d} días',
  horas: '{h} h',
  inco: 'Puede que no cuadre con lo que vean.',
  urgente: 'Llamar',
} as const;

export const TECLAS: readonly { n: string; l: string }[] = [
  { n: '1', l: '' },
  { n: '2', l: 'ABC' },
  { n: '3', l: 'DEF' },
  { n: '4', l: 'GHI' },
  { n: '5', l: 'JKL' },
  { n: '6', l: 'MNO' },
  { n: '7', l: 'PQRS' },
  { n: '8', l: 'TUV' },
  { n: '9', l: 'WXYZ' },
  { n: '*', l: '' },
  { n: '0', l: '+' },
  { n: '#', l: '' },
];

/** La lista de contactos. */
export const CONTACTOS_TEL = {
  titulo: 'Contactos',
  fijos: 'Números',
  urgentes: 'Te están esperando',
  demas: 'Todos',
  idos: 'Ya no están',
  vio: 'Te vio',
  ficha: 'Ficha',
  mensaje: 'Mensaje',
  llamar: 'Llamar',
  lealtad: 'Lealtad',
  quedan: '{h} h',
  minutos: '{m} min',
  objetivos: '¿A quién?',
  muerto: 'Ya no está',
  candado: 'Ya habló',
} as const;

/** La cámara. */
export const CAMARA_UI = {
  frontal: 'Frontal',
  trasera: 'Trasera',
  disparar: 'Tomar y mandarle',
  sinCamara: 'Muy poca batería para la cámara.',
  aQuien: 'Se la mandas a {n}',
} as const;

/** Las fotos. */
export const FOTOS_UI = {
  titulo: 'Fotos',
  rafaga: 'Ráfaga contra la pared',
  elegir: 'Toca una foto para ver qué hacer con ella.',
  enviada: 'Ya la vio {n}',
  conAlguien: 'Sale alguien más',
  desnuda: 'Sales desnuda',
  mancha: 'Se ve una mancha',
} as const;

/** La cartera. */
export const CARTERA_UI = {
  titulo: 'Cartera',
  dia: 'Día {d}',
  contado: 'ya se lo contaste',
  intereses: '{d} días · intereses {m}',
  disponible: 'disponible',
  limite: 'de {l}',
  suCartera: 'Su cartera (en tu mano)',
  vio: 'lo vio {n}',
  sinVer: 'no lo ha visto',
  transferencia: 'transferencia',
  contarlo: 'Contárselo',
  transferir: 'Transferirle',
  pagar: 'Pagar',
  comoPagas: '¿Cómo la pagas?',
  todo: 'Todo',
  soloIntereses: 'Solo intereses',
  favores: 'Con {k} favores',
  favoresDetalle: 'te cobra en persona',
  pedirle: 'Pedirle a {c}',
  pedirleDetalle: 'le quedas debiendo a {c}',
  cancelar: 'Mejor no',
  faltaLenceria: 'Te falta lencería: repónla en la Tienda',
} as const;

/** Su caso. */
export const CASO_TEL = {
  titulo: 'Su caso',
  exacto: '{p}% exacto · {s} saltos',
  detenido: 'detenido',
} as const;

/** El calendario: el interruptor y las salidas de él. */
export const CALENDARIO_TEL = {
  compartido: 'Compartido',
  privado: 'Privado',
  compartidoTexto: 'Lo que ve {n}: le dice dónde vas a estar.',
  privadoTexto: 'Solo tú: tus encuentros y las salidas de {n}.',
  salida: '{n} sale',
  hoy: 'Hoy',
  manana: 'Mañana',
  cae: 'Cae en una salida de {n}',
  noCae: 'Ya no cae en una salida de {n}',
  sinNada: 'Nada en el día.',
  nuevoPlan: 'Nuevo plan',
  conQuien: '¿Con quién?',
  sola: 'Sola',
  solaDetalle: 'nomás tú',
  queLeDices: '¿Qué le pones a {n}?',
  donde: '¿Dónde?',
  cuando: '¿A qué hora?',
  cuanto: '¿Cuánto dura?',
  resumen: '¿Lo apuntas?',
  apuntar: 'Apuntarlo',
  ocupado: '{p} no puede a esa hora',
  fuera: '{n} fuera',
  enCasa: '{n} en casa',
  atras: '‹ Atrás',
  otro: 'Apuntar otro',
  /** lo que puede durar un plan */
  duraciones: [
    { m: 60, t: '1 h' },
    { m: 90, t: '1½ h' },
    { m: 120, t: '2 h' },
    { m: 180, t: '3 h' },
    { m: 240, t: '4 h' },
  ],
  mes: '{m} {a}',
  anterior: 'Mes anterior',
  siguiente: 'Mes siguiente',
  hoyBoton: 'Hoy',
  sale: '{n} sale',
  internado: 'Internado en San Rafael',
  preso: 'Preso',
  saleDe: '{n} sale de {l}',
  pasado: 'Ese día ya pasó.',
  leyenda: { salida: 'Él fuera', plan: 'Tus planes', encierro: 'Encerrado', sale: 'Sale' },
} as const;

/** Los ajustes. */
export const AJUSTES_UI = {
  titulo: 'Ajustes',
  bateria: 'Batería',
  cargar: 'Dejarlo cargando aquí',
  desconectar: 'Desconectarlo y llevártelo',
  medallon: 'El círculo de {n}',
  esquina: 'Esquina',
  esquinas: { ai: 'Arriba izquierda', ad: 'Arriba derecha', bi: 'Abajo izquierda', bd: 'Abajo derecha' },
  punto: 'Solo un punto',
  sonido: 'Sonido del círculo',
  si: 'Sí',
  no: 'No',
} as const;

/** El círculo de él (medallón) y su burbuja de chat. */
export const CIRCULO = {
  etiqueta: 'Dónde está {n}',
  quedan: 'Le quedan {m} min',
  fijo: 'Siempre igual',
  punto: 'Tócalo para volver a ver el círculo',
  burbuja: 'Chat con {n}',
} as const;

/** El pago dibujado: cómo se llama cada forma de pagar y qué deja. */
export const PAGO_UI = {
  nombre: { tarjeta: 'Tarjeta compartida', efectivo: 'Tu efectivo', cartera: 'Su efectivo', otro: 'Tarjeta del otro', partir: 'Partir en dos', favor: 'Con un favor' },
  pista: {
    tarjeta: 'le llega el boleto',
    efectivo: 'no deja nada',
    cartera: 'puede contar lo que falta',
    otro: 'si te ve, pregunta',
    partir: 'dos boletos chiquitos',
    favor: 'le quedas debiendo',
  },
  tienes: 'tienes {m}',
  noAlcanza: 'no alcanza',
  cancelar: 'Mejor no',
} as const;

/** La app Tienda: lencería, farmacia y abarrotes a domicilio. */
export const TIENDA_UI = {
  titulo: 'Tienda',
  lenceria: 'Lencería',
  mandados: 'Farmacia y abarrotes',
  reponer: 'Reponer',
  laTienes: 'ya la tienes',
  /** dónde está cada conjunto ahora */
  donde: { armario: 'en el cajón', puesta: 'la traes puesta', piso: 'tirada en el piso', cama: 'en la cama', buro: 'en el buró', bano: 'en el baño', guardadaPorEl: 'la tiene {n}', bolsa: 'en una bolsa negra' },
  carrito: 'Tu pedido',
  conQue: '¿Con qué pagas?',
  enCamino: 'Pedido entregado',
  llega: {
    lenceria: 'Llega en una caja sin logo y va directo al cajón.',
    bolsas: 'Un rollo de diez bolsas negras, de las gruesas. Ya está en tu mochila.',
    pastillas: 'Un frasco sin etiqueta con cuatro pastillas. Ya está en tu mochila.',
  },
  nombre: { bolsas: 'Bolsas negras', pastillas: 'Pastillas para dormir' },
  trae: { bolsas: 'rollo de 10', pastillas: 'frasco de 4' },
  seguir: 'Seguir comprando',
  verMochila: 'Ver mochila',
  atras: '‹ Atrás',
} as const;

/** La app Taxi: a dónde vas y cómo. */
export const TAXI_UI = {
  titulo: 'Taxi',
  aDonde: '¿A dónde vas?',
  como: '¿Cómo te vas?',
  aqui: 'aquí estás',
  elAhi: '{n} está ahí',
  caminando: 'Caminando',
  taxi: 'Taxi',
  gratis: 'gratis',
  min: '{m} min',
  noPuedes: 'Ahora no te puedes ir: hay alguien contigo.',
  /** lo que dice el boleto del viaje */
  concepto: 'Viaje en taxi',
  nombre: 'Taxi Express',
  atras: '‹ Atrás',
} as const;

/** Las fechas: el día 1 del juego cae en esta fecha (un lunes). */
export const INICIO_CALENDARIO = { anio: 2026, mes: 5, dia: 1 } as const;
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'] as const;
/** En el orden de `getUTCDay` (domingo primero). */
export const DIAS_SEMANA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] as const;
/** Las columnas del calendario (lunes primero). */
export const DIAS_CORTOS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'] as const;
export const FECHA = {
  hoy: 'hoy a las {h}',
  manana: 'mañana a las {h}',
  otro: 'el {d} {k} de {m} a las {h}',
} as const;

/** Su chat cuando está encerrado: no tiene su teléfono. `{f}` la fecha en que sale. */
export const CHAT_ENCERRADO = {
  carcel: 'Preso · sale {f}',
  psiquiatrico: 'Internado · sale {f}',
  aviso: 'Le quitaron el teléfono. No le llega nada.',
} as const;
